// Smart Workout – rest-timer push server (Cloudflare Worker + Durable Object alarms).
// Sends a Web Push to the user's phone (and Apple Watch) when the rest ends.
// VAPID keys are created automatically on first use and kept in Durable Object storage.
import { DurableObject } from "cloudflare:workers";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const ub64u = (s) => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}

// RFC 8291 (aes128gcm) payload encryption
export async function encryptPayload(sub, text) {
  const uaPub = ub64u(sub.keys.p256dh), auth = ub64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(enc.encode(text), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

async function vapidHeader(endpoint, keys) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://orso-digital.github.io/smart-workout/" })));
  const jwk = { ...keys.jwk }; delete jwk.key_ops; delete jwk.ext;
  const k = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(h + "." + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${keys.pub}`;
}

export class Timer extends DurableObject {
  async keys() {
    let k = await this.ctx.storage.get("vapid");
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
      k = { jwk: await crypto.subtle.exportKey("jwk", p.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", p.publicKey)) };
      await this.ctx.storage.put("vapid", k);
    }
    return k;
  }
  async fetch(req) {
    const path = new URL(req.url).pathname;
    if (path === "/keys") return json(await this.keys());
    const b = await req.json().catch(() => ({}));
    if (path === "/sub") { if (!b.sub || !b.sub.endpoint) return json({ error: "bad sub" }, 400); await this.ctx.storage.put("sub", b.sub); return json({ ok: true }); }
    if (path === "/schedule") {
      const delay = Math.max(1, Math.min(3600, Number(b.delay) || 0));
      await this.ctx.storage.put("msg", { title: String(b.title || "Smart Workout").slice(0, 120), body: String(b.body || "").slice(0, 300) });
      await this.ctx.storage.setAlarm(Date.now() + delay * 1000);
      return json({ ok: true });
    }
    if (path === "/cancel") { await this.ctx.storage.deleteAlarm(); return json({ ok: true }); }
    if (path === "/test") { const r = await this.send({ title: "Smart Workout", body: "ההתראות עובדות ✓" }); return json(r); }
    return json({ error: "not found" }, 404);
  }
  async send(msg) {
    const sub = await this.ctx.storage.get("sub");
    if (!sub) return { ok: false, error: "no subscription" };
    const keys = await this.env.TIMER.get(this.env.TIMER.idFromName("__vapid")).fetch("https://x/keys").then((r) => r.json());
    const body = await encryptPayload(sub, JSON.stringify(msg));
    let r;
    try {
      r = await fetch(sub.endpoint, {
        method: "POST",
        headers: { Authorization: await vapidHeader(sub.endpoint, keys), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "120", Urgency: "high" },
        body,
      });
    } catch (e) { return { ok: false, error: String(e) }; }
    if (r.status === 404 || r.status === 410) await this.ctx.storage.delete("sub");
    return { ok: r.ok, status: r.status, text: r.ok ? "" : (await r.text()).slice(0, 300) };
  }
  async alarm() {
    const msg = await this.ctx.storage.get("msg");
    if (msg) await this.send(msg);
  }
}

// ---- Gemini proxy: the API key stays on the server (secret GEMINI_KEY), the site never sees it ----
const ORIGINS = /^https:\/\/orso-digital\.github\.io$|^http:\/\/localhost(:\d+)?$/;
async function ai(req, env, path) {
  const origin = req.headers.get("Origin") || "";
  if (!ORIGINS.test(origin)) return json({ error: "origin" }, 403);
  if (!env.GEMINI_KEY) return json({ error: { message: "GEMINI_KEY secret is not set on the server" } }, 500);
  const G = "https://generativelanguage.googleapis.com/v1beta/models";
  if (path === "/ai/models") {
    const r = await fetch(G + "?pageSize=200", { headers: { "x-goog-api-key": env.GEMINI_KEY } });
    const j = await r.json().catch(() => ({}));
    const names = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", ""));
    return json({ models: names }, r.ok ? 200 : r.status);
  }
  if (path === "/ai/generate" && req.method === "POST") {
    const len = +req.headers.get("Content-Length") || 0;
    if (len > 15e6) return json({ error: { message: "too large" } }, 413);
    let b; try { b = await req.json(); } catch (e) { return json({ error: { message: "bad json" } }, 400); }
    const model = String(b.model || "");
    if (!/^gemini-[\d.]+-flash(-lite)?$/.test(model)) return json({ error: { message: "bad model" } }, 400);
    const r = await fetch(`${G}/${model}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body: JSON.stringify(b.body || {}) });
    return new Response(await r.text(), { status: r.status, headers: { ...CORS, "Content-Type": "application/json" } });
  }
  return json({ error: "not found" }, 404);
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const path = new URL(req.url).pathname;
    if (path.startsWith("/ai/")) return ai(req, env, path);
    if (path === "/vapid") {
      const k = await env.TIMER.get(env.TIMER.idFromName("__vapid")).fetch("https://x/keys").then((r) => r.json());
      return json({ key: k.pub });
    }
    if (req.method !== "POST" || !["/sub", "/schedule", "/cancel", "/test"].includes(path)) return json({ ok: true, service: "smart-workout-push" });
    const text = await req.text();
    let b = {}; try { b = JSON.parse(text); } catch (e) {}
    const id = String(b.id || "");
    if (!/^[a-z0-9-]{8,64}$/.test(id) || id === "__vapid") return json({ error: "bad id" }, 400);
    return env.TIMER.get(env.TIMER.idFromName(id)).fetch("https://x" + path, { method: "POST", body: text });
  },
};
