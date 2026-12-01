/* Anatomical front/back muscle map with glowing working muscles */
(function(){
const SIL="M0 28C4 28 6 30 6 34L6 38C10 40 17 40 23 42C30 44 33 48 34 55C36 64 37 72 39 80C41 88 42 96 42 104C42 110 41 114 39 116C37 117 35 115 35 111C34 104 32 97 30 90C29 85 28 80 27 76C26 82 26 90 25 98C24 104 24 108 25 114C27 124 27 136 25 148C24 160 22 170 22 180C22 192 23 206 22 218C22 224 23 229 21 232C17 234 12 234 11 231C11 224 12 214 11 204C10 192 9 180 8 170C7 160 5 150 4 140C3 132 2 126 0 124Z";
const F={neck:["M2.5 30L6 32L6 38L2.5 39Z"],
 shoulders:["M20 42C27 41 33 46 34 55C33 60 30 62 28 62C27 56 24 50 19 46Z"],
 chest:["M1.5 44C8 42 16 43 20 46C24 50 26 56 25 61C20 66 10 67 2.5 64C1 58 1 50 1.5 44Z"],
 biceps:["M28 63C31 62 34 66 35 72C36 79 35 85 33 87C30 86 28 80 27 74C27 69 27 65 28 63Z"],
 forearms:["M33 89C36 89 39 94 40 100C41 106 41 111 39 113C37 111 35 106 33 100C32 96 32 92 33 89Z"],
 abdominals:["M1.2 67h7v8h-7z","M1.2 77h7v8.5h-7z","M1.2 87.5h7v9h-7z","M1.2 98.5L8.2 98.5C8.2 106 6.5 112 1.2 116Z","M10.5 66C15 68 20 72 23 80C24 90 23 100 21 108C17 104 13 98 10.5 92Z"],
 quadriceps:["M6 124C11 118 19 118 23 122C26 132 25 146 22 158C20 166 17 170 13 170C10 166 8 156 7 146C6 138 5 130 6 124Z"],
 adductors:["M1.5 126C4 124 6 126 7 132C8 142 9 152 8 160C6 156 3 146 1.5 138Z"],
 abductors:["M23.5 113C25.5 116 26 121 25 126C23.5 123 22.5 118 23.5 113Z"],
 calves:["M13 182C17 180 21 184 22 192C23 202 22 212 20 218C17 214 15 206 14 198C13 192 12 186 13 182Z"]};
const B={traps:["M0 30C4 30 6 33 7 37C12 40 18 41 21 43C16 48 10 54 4 62C2 64 0 64 0 64Z"],
 neck:["M0 29L4 29L5 35L0 37Z"],
 shoulders:F.shoulders,
 triceps:["M28 62C32 62 35 67 35 74C35 80 34 85 32 87C29 84 27 77 27 70C27 66 27 64 28 62Z"],
 forearms:F.forearms,
 lats:["M8 58C14 52 22 50 26 56C26 66 24 76 22 86C20 92 17 98 12 102C10 92 9 80 8 70Z"],
 'middle back':["M1.5 45C6 46 10 48 13 52C10 58 6 62 1.5 64Z"],
 'lower back':["M1.2 92C4 92 7 94 8 98L8 111C5 113 2 113 1.2 111Z"],
 glutes:["M1.5 114C8 110 18 110 23 116C26 124 24 132 18 136C12 138 6 136 1.5 132Z"],
 abductors:["M23 112C25.5 114 26.5 120 25.5 127C23.5 124 22 118 23 112Z"],
 hamstrings:["M5 138C10 136 18 136 22 140C24 150 23 160 20 168C17 172 13 172 10 168C7 160 5 150 5 138Z"],
 adductors:["M1.5 136C4 136 5 140 5 146C4 150 3 150 1.5 146Z"],
 calves:["M11 176C16 172 22 176 23 186C24 196 22 206 19 210C15 208 12 200 11 192C10 186 10 180 11 176Z"]};
const BACKSET=['traps','lats','middle back','lower back','glutes','hamstrings','triceps','abductors'];
function viewFor(prim){let b=0,f=0;for(const m of prim){if(BACKSET.includes(m))b++;else if(F[m])f++}if(prim.includes('calves')&&!f)b++;return b>f?'back':'front'}
let uid=0;
function svg(view,prim,sec,opts={}){const K=Object.assign({p1:'#9a84ff',p2:'#6247e0',pl:'#5a40d6',pg:'#a08bff',s:'#f6a9c4',sl:'#ea86ab',n:'#e6e0f3',nl:'#cfc5e6',b2:'#e2dbf2',bl:'#c4b9e0'},window.ACOL||{});const M=view==='back'?B:F;const id='an'+(++uid);
 const cls=m=>prim.includes(m)?'p':sec.includes(m)?'s':'n';
 const half=Object.entries(M).map(([m,ps])=>ps.map(d=>`<path d="${d}" class="${cls(m)}"/>`).join('')).join('');
 const lab=opts.labels?Object.entries(M).filter(([m])=>prim.includes(m)).slice(0,2).map(([m,ps],k)=>{const nums=ps[0].match(/-?\d+(\.\d+)?/g).map(Number);let sx=0,sy=0,n=0;for(let i=0;i+1<nums.length;i+=2){sx+=nums[i];sy+=nums[i+1];n++}const cx=sx/n,cy=sy/n;
   const t=opts.labels[m]||m;const fs=8.5,w=t.length*fs*.6+10,lx=-46+w/2,ly=cy+(k?14:0);return `<line x1="${-cx}" y1="${cy}" x2="${lx+w/2-2}" y2="${ly}" class="ln"/><circle cx="${-cx}" cy="${cy}" r="1.8" class="dot"/><rect x="${lx-w/2}" y="${ly-7}" width="${w}" height="14" rx="7" class="tg"/><text x="${lx}" y="${ly+3}" text-anchor="middle" class="tt">${t}</text>`}).join(''):'';
 return `<svg viewBox="-50 -2 100 240" class="anat" role="img" aria-label="${view==='back'?'מבט מאחור':'מבט מלפנים'}"><defs><radialGradient id="${id}g" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${K.b2}"/></radialGradient><linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K.p1}"/><stop offset="1" stop-color="${K.p2}"/></linearGradient><filter id="${id}f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
 <style>.anat .b{fill:url(#${id}g);stroke:${K.bl};stroke-width:.8}.anat .n{fill:${K.n};stroke:${K.nl};stroke-width:.6}.anat .s{fill:${K.s};stroke:${K.sl};stroke-width:.6}.anat .p{fill:url(#${id}p);stroke:${K.pl};stroke-width:.6}.anat .gl .p{fill:${K.pg};stroke:none;filter:url(#${id}f);animation:anpulse 1.6s ease-in-out infinite}.anat .gl :not(.p){display:none}.anat .ln{stroke:#6a52e6;stroke-width:.8}.anat .dot{fill:#6a52e6}.anat .tg{fill:#6a52e6}.anat .tt{fill:#fff;font:700 8.5px Plex,Heebo,sans-serif}@keyframes anpulse{0%,100%{opacity:.35}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.anat .gl .p{animation:none;opacity:.7}}</style>
 <ellipse cx="0" cy="16" rx="9" ry="11" class="b"/><path d="${SIL}" class="b"/><path d="${SIL}" class="b" transform="scale(-1,1)"/>
 <g class="gl">${half}</g><g class="gl" transform="scale(-1,1)">${half}</g><g>${half}</g><g transform="scale(-1,1)">${half}</g>${lab}</svg>`}
window.Anatomy={svg,viewFor};
})();
