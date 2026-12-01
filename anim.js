/* Smooth exercise animation: a 2D rigged figure, pose keyframes per movement pattern, working muscles glow. */
(function(){
const LEN={to:56,ne:8,hd:10.5,ua:30,fa:27,th:40,sh:39,ft:13};
const DEFS='<defs><linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece7f8"/><stop offset="1" stop-color="#d9d0ef"/></linearGradient><linearGradient id="bodyF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4ddf4"/><stop offset="1" stop-color="#c7bce3"/></linearGradient><radialGradient id="headG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ddd5f0"/></radialGradient><filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>';
const R=Math.PI/180,dir=a=>[Math.cos(a*R),Math.sin(a*R)];
const add=(p,v,l)=>[p[0]+v[0]*l,p[1]+v[1]*l];
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/R;
function ik(B,T,L1,L2,s){const dx=T[0]-B[0],dy=T[1]-B[1];let d=Math.hypot(dx,dy);const base=Math.atan2(dy,dx);d=Math.min(Math.max(d,Math.abs(L1-L2)+.5),L1+L2-.3);
 const a=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))));const j=[B[0]+L1*Math.cos(base+s*a),B[1]+L1*Math.sin(base+s*a)];const e=[B[0]+d*Math.cos(base),B[1]+d*Math.sin(base)];
 const v=[e[0]-j[0],e[1]-j[1]],n=Math.hypot(...v)||1;return[j,[j[0]+v[0]/n*L2,j[1]+v[1]/n*L2]]}
function lerp(a,b,p){if(typeof a==='number'&&typeof b==='number')return a+(b-a)*p;if(Array.isArray(a))return a.map((v,i)=>lerp(v,b?b[i]:v,p));if(a&&typeof a==='object'){const ka=Object.keys(a).filter(k=>'tarrt'.includes(k)&&['t','a','r','rt'].includes(k)).sort().join(),kb=Object.keys(b||{}).filter(k=>['t','a','r','rt'].includes(k)).sort().join();if(b&&ka!==kb)return p<.5?a:b;const o={};for(const k in a)o[k]=k in (b||{})?lerp(a[k],b[k],p):a[k];return o}return a}
function limb(base,spec,to,L1,L2){const l1=spec.l1||L1,l2=spec.l2||L2;
 if(spec.t)return ik(base,spec.t,l1,l2,spec.s||1);
 if(spec.rt)return ik(base,[base[0]+spec.rt[0],base[1]+spec.rt[1]],l1,l2,spec.s||1);
 let a=spec.a||spec.r;const off=spec.r?to-90:0;const j=add(base,dir(a[0]+off),l1);return[j,add(j,dir(a[1]+off),l2)]}
function solve(P){const to=P.to;let hip,sho;const tl=LEN.to+(P.tl||0);
 if(P.sho){sho=P.sho;hip=add(sho,dir(to),-tl)}else{hip=P.hip;sho=add(hip,dir(to),tl)}
 const neck=add(sho,dir(to+(P.hd||0)),LEN.ne),head=add(sho,dir(to+(P.hd||0)),LEN.ne+LEN.hd);
 const L=limb(hip,P.L,to,LEN.th,LEN.sh),L2=limb(hip,P.L2||P.L,to,LEN.th,LEN.sh);
 const A=limb(sho,P.A,to,LEN.ua,LEN.fa),A2=limb(sho,P.A2||P.A,to,LEN.ua,LEN.fa);
 return{to,hip,sho,neck,head,L,L2,A,A2}}

/* ---------- patterns (world coords, y up, ground y=18) ---------- */
const G=18;
const stand=(o={})=>Object.assign({hip:[157,97],to:90,L:{t:[161,G+4],s:1},A:{a:[-93,-90]}},o);
const seat=(o={})=>Object.assign({hip:[150,64],to:92,L:{t:[194,G+4],s:1},A:{a:[-93,-90]}},o);
const lie=(o={})=>Object.assign({hip:[170,57],to:180,L:{t:[214,G+4],s:1},A:{a:[90,90]}},o);
const BENCH={bench:[[78,46],[192,46]]};
const P={
 squat:{A:stand({to:88,A:{r:[200,58]}}),B:stand({hip:[128,57],to:50,A:{r:[200,58]}}),hands:'back'},
 squatDB:{A:stand({to:88}),B:stand({hip:[128,57],to:52,A:{a:[-93,-90]}})},
 squatBW:{A:stand({to:88,A:{a:[-90,-90]}}),B:stand({hip:[128,57],to:55,A:{a:[0,0]}})},
 hinge:{A:stand({to:88}),B:stand({hip:[133,90],to:20,L:{t:[161,G+4],s:1},A:{a:[-90,-90]}})},
 lunge:{A:stand({hip:[151,93],L:{t:[178,G+4],s:1},L2:{t:[126,G+4],s:1}}),B:stand({hip:[148,57],to:88,L:{t:[178,G+4],s:1},L2:{t:[126,G+4],s:1}})},
 bench:{A:lie({A:{t:[118,112],s:-1}}),B:lie({A:{t:[121,66],s:-1,l1:20,l2:26}}),props:BENCH},
 incline:{A:{hip:[176,52],to:150,L:{t:[214,G+4],s:1},A:{t:[140,134],s:-1}},B:{hip:[176,52],to:150,L:{t:[214,G+4],s:1},A:{t:[132,86],s:-1,l1:20,l2:26}},props:{bench:[[120,74],[176,42],[200,42]]}},
 decline:{A:{hip:[180,66],to:200,L:{t:[222,58],s:1},A:{t:[132,104],s:-1}},B:{hip:[180,66],to:200,L:{t:[222,58],s:1},A:{t:[130,58],s:-1,l1:20,l2:26}},props:{bench:[[118,40],[178,58],[214,52]]}},
 fly:{A:lie({A:{t:[116,111],s:-1}}),B:lie({A:{t:[104,62],s:-1,l1:24,l2:24}}),props:BENCH},
 pullover:{A:lie({A:{a:[95,95]}}),B:lie({A:{a:[178,176]}}),props:BENCH},
 skull:{A:lie({A:{a:[95,95]}}),B:lie({A:{a:[95,178]}}),props:BENCH},
 ohp:{A:stand({A:{t:[160,206],s:-1}}),B:stand({A:{t:[167,158],s:-1,l1:22,l2:26}})},
 ohpSeat:{A:seat({A:{t:[153,176],s:-1}}),B:seat({A:{t:[160,126],s:-1,l1:22,l2:26}}),props:{seat:1,back:1}},
 lateral:{A:stand({A:{a:[-92,-86]}}),B:stand({A:{a:[-4,0],l1:14,l2:12}})},
 front:{A:stand({A:{a:[-92,-86]}}),B:stand({A:{a:[2,6]}})},
 upright:{A:stand({A:{t:[159,97],s:1,l1:24}}),B:stand({A:{t:[167,144],s:1,l1:24}})},
 shrug:{A:stand(),B:stand({tl:6})},
 curl:{A:stand({A:{a:[-96,-92]}}),B:stand({A:{a:[-96,78]}})},
 preacher:{A:seat({to:80,A:{a:[-40,-40]}}),B:seat({to:80,A:{a:[-40,92]}}),props:{pad:1}},
 wrist:{A:seat({to:85,A:{a:[-60,-5]}}),B:seat({to:85,A:{a:[-60,28]}})},
 pushdown:{A:stand({to:82,A:{a:[-100,40]}}),B:stand({to:82,A:{a:[-100,-88]}}),anchor:[198,204]},
 triOver:{A:stand({A:{a:[100,104]}}),B:stand({A:{a:[100,-120]}})},
 kickback:{A:stand({hip:[133,90],to:25,A:{a:[-160,-90]}}),B:stand({hip:[133,90],to:25,A:{a:[-160,-160]}})},
 pulldown:{A:seat({to:96,A:{t:[150,176],s:-1}}),B:seat({to:96,A:{t:[158,128],s:-1,l1:20,l2:26}}),anchor:[150,214],props:{seat:1,kneepad:1}},
 pullup:{A:{hip:[153,94],to:90,L:{a:[-98,-128]},A:{t:[158,201],s:-1}},B:{hip:[152,130],to:88,L:{a:[-98,-128]},A:{t:[158,201],s:-1,l1:20,l2:26}},props:{bar:[[118,201],[198,201]],noground:1}},
 dip:{A:{hip:[166,104],to:96,L:{a:[-100,-138]},A:{t:[174,108],s:-1}},B:{hip:[166,76],to:78,L:{a:[-100,-138]},A:{t:[174,108],s:-1,l1:22,l2:27}},props:{bar:[[150,108],[200,108]],noground:1}},
 rowSeat:{A:{hip:[118,42],to:104,L:{t:[200,40],s:1},A:{t:[160,82],s:-1}},B:{hip:[118,42],to:92,L:{t:[200,40],s:1},A:{t:[136,74],s:-1,l1:24}},anchor:[238,44],props:{seat:[[96,30],[140,30]],foot:[200,40]}},
 rowBent:{A:stand({hip:[133,90],to:22,A:{t:[186,56],s:-1}}),B:stand({hip:[133,90],to:22,A:{t:[176,82],s:-1,l1:24}})},
 facepull:{A:stand({A:{t:[204,150],s:1}}),B:stand({A:{t:[168,160],s:1,l1:22}}),anchor:[226,152]},
 rearfly:{A:stand({hip:[133,90],to:24,A:{a:[-90,-86]}}),B:stand({hip:[133,90],to:24,A:{a:[-2,2],l1:12,l2:10}})},
 crunch:{A:{hip:[172,27],to:178,L:{t:[214,G+2],s:1},A:{r:[74,-110]}},B:{hip:[172,27],to:140,L:{t:[214,G+2],s:1},A:{r:[74,-110]}},props:{mat:1}},
 situp:{A:{hip:[172,27],to:178,L:{t:[214,G+2],s:1},A:{r:[74,-110]}},B:{hip:[172,27],to:100,L:{t:[214,G+2],s:1},A:{r:[74,-110]}},props:{mat:1}},
 legraise:{A:{hip:[160,27],to:182,L:{a:[2,2]},A:{a:[-30,-10]}},B:{hip:[160,27],to:182,L:{a:[82,82]},A:{a:[-30,-10]}},props:{mat:1}},
 hangraise:{A:{hip:[153,96],to:90,L:{a:[-92,-92]},A:{t:[155,201],s:-1}},B:{hip:[153,96],to:90,L:{a:[2,0]},A:{t:[155,201],s:-1}},props:{bar:[[118,201],[198,201]],noground:1}},
 plank:{A:{hip:[153,39],to:172,L:{t:[230,G+3],s:1},A:{a:[-89,178]},prone:1},B:{hip:[153,41],to:172,L:{t:[230,G+3],s:1},A:{a:[-89,178]}},props:{mat:1},T:4.2},
 pushup:{A:{hip:[155,53],to:155,L:{t:[226,G+3],s:1},A:{t:[104,G+3],s:1}},B:{hip:[157,32],to:172,L:{t:[226,G+3],s:1},A:{t:[104,G+3],s:1}}},
 bridge:{A:{sho:[100,25],to:180,L:{t:[196,G+3],s:1},A:{a:[-5,-2]}},B:{sho:[100,25],to:205,L:{t:[196,G+3],s:1},A:{a:[-25,-5]}},props:{mat:1}},
 thrust:{A:{sho:[106,56],to:155,L:{t:[196,G+3],s:1},A:{a:[-40,-5]}},B:{sho:[106,56],to:181,L:{t:[196,G+3],s:1},A:{a:[-50,-5]}},props:{bench:[[56,46],[112,46]]},hands:'hip'},
 calf:{A:stand({hip:[157,97],L:{t:[161,G+4],s:1}}),B:stand({hip:[157,106],L:{t:[161,G+13],s:1}}),toe:[174,G]},
 legext:{A:seat({to:100,L:{a:[0,-96]}}),B:seat({to:100,L:{a:[0,-8]}}),props:{seat:1,back:1,shin:1}},
 legcurl:{A:{hip:[150,57],to:180,L:{a:[0,0]},A:{a:[-150,-120]},prone:1},B:{hip:[150,57],to:180,L:{a:[0,98]},A:{a:[-150,-120]}},props:{bench:[[80,46],[200,46]]}},
 legcurlSeat:{A:seat({to:100,L:{a:[0,-6]}}),B:seat({to:100,L:{a:[0,-100]}}),props:{seat:1,back:1}},
 legpress:{A:{hip:[118,56],to:128,L:{t:[196,98],s:1},A:{a:[-60,-20]}},B:{hip:[118,56],to:128,L:{t:[170,82],s:1},A:{a:[-60,-20]}},props:{sled:1}},
 abduct:{A:stand(),B:stand({L2:{a:[-50,-50]}})},
 jump:{A:stand({hip:[130,60],to:55,A:{a:[-125,-112]}}),B:stand({hip:[160,128],to:90,L:{t:[164,G+36],s:1},A:{a:[96,98]}})},
 olympic:{A:stand({hip:[131,62],to:42,A:{t:[173,44],s:-1}}),B:stand({A:{t:[161,206],s:-1}})},
 swing:{A:stand({hip:[134,88],to:28,A:{a:[-112,-112]}}),B:stand({A:{a:[-4,-4]}})},
 run:{A:stand({to:84,L:{a:[-62,-128]},A:{a:[-55,30]}}),B:stand({to:84,L:{a:[-118,-100]},A:{a:[-128,-80]}}),alt:1,T:1.1,noAnchor:1},
 bike:{A:seat({to:72,L:{t:[184,44],s:1},A:{a:[-20,-20]}}),B:seat({to:72,L:{t:[204,28],s:1},A:{a:[-20,-20]}}),alt:1,T:1.2,props:{seat:1}},
 stretch:{A:stand({A:{a:[94,94]}}),B:stand({to:80,A:{a:[104,104]}}),T:4.5},
 neck:{A:stand(),B:stand({hd:-28}),T:4}
};
const KW=[
 [/smr|foam/,'stretch'],[/treadmill|running|jogging|walking|sprint|skipping|rope jump|stairmaster|step mill|elliptical|trail|carioca|skating|butt kick/,'run'],[/bicycl|recumbent|air bike/,'bike'],[/rowing, stationary/,'rowSeat'],
 [/push-?up|pushups|clock push|plyo push|drop push/,'pushup'],[/hanging leg|hanging pike|knee\/hip raise|knee raise on parallel/,'hangraise'],[/pull-?up|pullups|chin-?up|chin$|chins|muscle up|rope climb/,'pullup'],[/\bdips?\b|dip machine|bench dip/,'dip'],
 [/pulldown|pull-down/,'pulldown'],[/pullover/,'pullover'],[/calf/,'calf'],[/leg press/,'legpress'],[/leg extension/,'legext'],[/seated leg curl|seated band hamstring/,'legcurlSeat'],[/leg curl|hamstring curl|glute ham|ham raise|ball leg curl/,'legcurl'],
 [/hip thrust/,'thrust'],[/bridge|hip lift|hip raise|butt lift|pelvic tilt/,'bridge'],[/swing/,'swing'],[/clean|snatch|jerk|thruster|get-up/,'olympic'],[/deadlift|good morning|rack pull|hyperextension|back extension|pull through|stiff|superman/,'hinge'],
 [/lunge|split squat|step-?up|step up/,'lunge'],[/jump|hop|bound|leap|box skip/,'jump'],[/squat|hack/,'squat'],
 [/rear delt|reverse fly|reverse machine fly|back flyes|bent over .*lateral|rear lateral/,'rearfly'],[/fly|flye|crossover|butterfly|iron cross|cable cross/,'fly'],
 [/skull|lying triceps|lying .*triceps|tate press|jm press|lying close-grip .*triceps/,'skull'],[/kickback/,'kickback'],[/overhead triceps|triceps overhead|overhead extension|tricep extension|triceps extension|french/,'triOver'],[/pushdown|push-down|press-down/,'pushdown'],
 [/incline.*(press|bench)|(press|bench).*incline/,'incline'],[/decline.*(press|bench)/,'decline'],[/bench press|chest press|floor press|board press|pin press|bench .*press|guillotine|svend/,'bench'],
 [/upright row/,'upright'],[/face pull/,'facepull'],[/shrug/,'shrug'],[/seated .*row|cable row|low pulley row|machine row|leverage .*row|high row|iso row|elevated cable rows|rowing/,'rowSeat'],[/row/,'rowBent'],
 [/seated .*press|machine shoulder|leverage shoulder|seated .*military/,'ohpSeat'],[/shoulder press|military|overhead press|push press|arnold|press behind|bradford|see-saw|kettlebell .*press|neck press|bent press|landmine/,'ohp'],
 [/lateral|side raise|deltoid raise|scaption|side laterals/,'lateral'],[/front .*raise|front plate|raise .*above head/,'front'],
 [/wrist|finger curl|reverse plate curl|wrist roller/,'wrist'],[/preacher|spider curl|concentration/,'preacher'],[/curl/,'curl'],
 [/sit-?up|v-up|jackknife/,'situp'],[/crunch|twist|wood chop|pallof|toe touch|heel touch|cable lift|russian|side bend|oblique|landmine 180|windmill/,'crunch'],[/leg raise|leg lift|flutter|scissor|pike|tuck|leg pull-in|knee tuck|dead bug|bottoms up|mountain/,'legraise'],
 [/plank|side bridge|vacuum|bear crawl|spider crawl|inchworm/,'plank'],[/abductor|adductor|abduction|adduction|monster walk|side leg|groin/,'abduct'],[/neck/,'neck']];
const BYMUS={chest:'bench',lats:'pulldown','middle back':'rowSeat','lower back':'hinge',traps:'shrug',shoulders:'ohp',biceps:'curl',triceps:'pushdown',forearms:'wrist',abdominals:'crunch',quadriceps:'squat',hamstrings:'legcurl',glutes:'bridge',calves:'calf',adductors:'abduct',abductors:'abduct',neck:'neck'};
function patternFor(x){const n=x.n.toLowerCase();if(x.c==='stretching')return 'stretch';
 for(const [r,p] of KW)if(r.test(n)){if(p==='squat'&&!/barbell|smith|machine|e-z/.test(x.e+' '+n))return x.e==='body only'?'squatBW':'squatDB';return p}if(x.c==='cardio')return 'run';return BYMUS[x.p[0]]||'stretch'}

/* ---------- muscle overlays ---------- */
function seg(a,b,t1,t2,off,n){const v=[b[0]-a[0],b[1]-a[1]];const L=Math.hypot(...v)||1;const u=[v[0]/L,v[1]/L];const nn=[-u[1]*n,u[0]*n];
 return[[a[0]+v[0]*t1+nn[0]*off,a[1]+v[1]*t1+nn[1]*off],[a[0]+v[0]*t2+nn[0]*off,a[1]+v[1]*t2+nn[1]*off]]}
function muscleShapes(S,m,prone){const f=prone?-1:1;const out=[];
 const T=(a,b,t1,t2,off,w1,w2,n)=>{const[p,q]=seg(a,b,t1,t2,off,n*f);out.push(['t',p,q,w1,w2])};
 const tor=[S.hip,S.sho],ua=[S.sho,S.A[0]],fa=[S.A[0],S.A[1]],th=[S.hip,S.L[0]],sh=[S.L[0],S.L[1]];
 switch(m){
  case 'chest':T(...tor,.6,.9,7.5,10,13,-1);break;
  case 'abdominals':T(...tor,.1,.58,7,8,8.5,-1);break;
  case 'lats':T(...tor,.38,.86,-7,8,13,-1);break;
  case 'middle back':T(...tor,.64,.9,-9,7,9,-1);break;
  case 'lower back':T(...tor,.06,.42,-8,7,7,-1);break;
  case 'traps':T(...tor,.84,1.06,-6,9,6,-1);break;
  case 'neck':out.push(['t',S.sho,S.neck,8,7]);break;
  case 'shoulders':out.push(['c',add(S.sho,dir(S.to),-3),8.5]);break;
  case 'biceps':T(...ua,.14,.8,2.6,6.5,5.5,1);break;
  case 'triceps':T(...ua,.12,.8,-2.6,6.5,5.5,1);break;
  case 'forearms':T(...fa,.04,.62,0,7.5,5.5,1);break;
  case 'glutes':{const[p]=seg(S.hip,S.sho,0,0,-8,-f);out.push(['c',p,11]);break}
  case 'quadriceps':T(...th,.08,.86,3.2,12.5,8,1);break;
  case 'hamstrings':T(...th,.14,.86,-3.4,11,7.5,1);break;
  case 'adductors':case 'abductors':T(...th,.06,.5,0,9,6,1);break;
  case 'calves':T(...sh,.06,.55,-2.6,9,6,1);break}
 return out}

/* ---------- render ---------- */
const H=226,Y=y=>H-y,pt=p=>`${p[0].toFixed(1)},${Y(p[1]).toFixed(1)}`;
const line=(a,b,w,c,o=1)=>`<line x1="${a[0].toFixed(1)}" y1="${Y(a[1]).toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${Y(b[1]).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const circ=(p,r,c,o=1)=>`<circle cx="${p[0].toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${r}" fill="${c}" opacity="${o}"/>`;
function taper(a,b,w1,w2,c){const v=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...v)||1,n=[-v[1]/L,v[0]/L];
 const P=[[a[0]+n[0]*w1/2,a[1]+n[1]*w1/2],[b[0]+n[0]*w2/2,b[1]+n[1]*w2/2],[b[0]-n[0]*w2/2,b[1]-n[1]*w2/2],[a[0]-n[0]*w1/2,a[1]-n[1]*w1/2]];
 return `<polygon points="${P.map(pt).join(' ')}" fill="${c}"/>`+circ(a,w1/2,c)+circ(b,w2/2,c)}
const C={near:'#f2eff9',far:'#dcd5ee',line:'#bdb3dc',skin:'#f5f2fb',eq:'#6f6690',eq2:'#a59dc0',bench:'#cfc8e3',p:'#6a52e6',s:'#f07fa8',ground:'#e6e0f4'};
const OT=(a,b,w1,w2,c)=>taper(a,b,w1+2.6,w2+2.6,C.line)+taper(a,b,w1,w2,c===C.near?'url(#bodyG)':c===C.far?'url(#bodyF)':c);
function draw(pat,eq,prim,sec,p,glow,labels,vb){const def=P[pat];let S0=lerp(def.A,def.B,p);let S1;
 if(def.alt){S1=lerp(def.A,def.B,1-p);S0.L2=S1.L;S0.A2=S1.A}
 const S=solve(S0);const prone=def.A.prone;let o='';const pr=def.props||{};
 if(!pr.noground)o+=`<rect x="-400" y="${Y(G)}" width="1200" height="${G+400}" fill="${C.ground}"/>`;
 if(pr.mat)o+=`<rect x="70" y="${Y(G+3)}" width="170" height="4" rx="2" fill="${C.bench}"/>`;
 const anchor=def.anchor&&(eq==='cable'||eq==='bands'||eq==='machine'&&/pulldown|pushdown|facepull|rowSeat/.test(pat))?def.anchor:null;
 if(anchor){o+=`<rect x="${anchor[0]+8}" y="-300" width="6" height="${H-G+300}" fill="${C.eq2}" rx="2"/>`+circ([anchor[0],anchor[1]],5,C.eq)}
 if(pr.bench){const b=pr.bench;o+=`<polyline points="${b.map(pt).join(' ')}" fill="none" stroke="${C.bench}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;const mid=b[Math.floor(b.length/2)];o+=line([mid[0],mid[1]],[mid[0],G],5,C.bench)+line([b[0][0]+8,b[0][1]],[b[0][0]+8,G],5,C.bench)}
 if(pr.seat){const s=Array.isArray(pr.seat)?pr.seat:[[S.hip[0]-16,S.hip[1]-9],[S.hip[0]+18,S.hip[1]-9]];o+=line(s[0],s[1],8,C.bench)+line([(s[0][0]+s[1][0])/2,s[0][1]],[(s[0][0]+s[1][0])/2,G],5,C.bench)}
 if(pr.back){const b0=add(S.hip,dir(S.to),-2),b1=add(S.hip,dir(S.to),48);o+=line([b0[0]-11,b0[1]],[b1[0]-11,b1[1]],8,C.bench)}
 if(pr.pad)o+=line([S.sho[0]+6,S.sho[1]-14],[S.sho[0]+30,S.sho[1]-38],10,C.bench);
 if(pr.kneepad)o+=line([S.L[0][0]-6,S.L[0][1]+9],[S.L[0][0]+8,S.L[0][1]+9],7,C.bench);
 if(pr.shin)o+=circ(add(S.L[1],dir(ang(S.L[0],S.L[1])+90),5),5.5,C.bench);
 if(pr.sled){const d=ang(S.hip,S.L[1]);const f=S.L[1];o+=line(add(f,dir(d+90),16),add(f,dir(d-90),16),6,C.eq2);o+=`<polygon points="${pt([88,40])} ${pt([138,40])} ${pt([110,96])} ${pt([86,92])}" fill="${C.bench}"/>`;o+=line([110,40],[110,G],5,C.bench)}
 if(pr.foot)o+=line([pr.foot[0]+5,pr.foot[1]+12],[pr.foot[0]+5,G],6,C.eq2);
 if(pr.bar)o+=line(pr.bar[0],pr.bar[1],6,C.eq);
 const toe=def.toe;
 const leg=(L,col)=>{const ft=toe?[toe[0],toe[1]+2]:add(L[1],dir(ang(L[0],L[1])+(prone?-90:90)),LEN.ft);return OT(L[1],ft,7.5,6,col)+OT(L[0],L[1],12.5,8.5,col)+OT(S.hip,L[0],19,13,col)};
 const arm=(A,col)=>OT(A[0],A[1],9.5,7,col)+OT(S.sho,A[0],12,9.5,col)+circ(A[1],5.6,C.line)+circ(A[1],4.4,col);
 // far side
 o+=`<g transform="translate(-2.5,-2.5)">`+leg(S.L2,C.far)+arm(S.A2,C.far)+`</g>`;
 // torso + head
 o+=OT(S.sho,S.neck,9,8,C.near)+OT(S.hip,S.sho,23,28,C.near)+circ(S.head,LEN.hd+1.3,C.line)+circ(S.head,LEN.hd,'url(#headG)');
 o+=leg(S.L,C.near);
 // muscles (before near arm so arm sits on top of torso muscles)
 const shp=(s,col)=>s[0]==='t'?taper(s[1],s[2],s[3],s[4],col):circ(s[1],s[2],col);
 const mus=(list,col,op)=>{const sh=list.flatMap(m=>muscleShapes(S,m,prone));if(!sh.length)return'';return (col===C.p?`<g filter="url(#mglow)" opacity="${(.45+.55*glow).toFixed(2)}">${sh.map(s=>shp(s,'#8f78ff')).join('')}</g>`:'')+`<g opacity="${op.toFixed(2)}">${sh.map(s=>shp(s,col)).join('')}</g>`};
 const armM=['biceps','triceps','forearms'];
 o+=mus(sec.filter(m=>!armM.includes(m)),C.s,.75)+mus(prim.filter(m=>!armM.includes(m)),C.p,.82+.18*glow);
 o+=arm(S.A,C.near);
 o+=mus(sec.filter(m=>armM.includes(m)),C.s,.75)+mus(prim.filter(m=>armM.includes(m)),C.p,.82+.18*glow);
 // cable
 if(anchor)o+=line(anchor,S.A[1],1.6,C.eq);
 // implement in hands
 const h=def.hands==='hip'?add(S.hip,[0,1],8):S.A[1];
 if(eq==='barbell'||eq==='e-z curl bar'||eq==='other'&&def.hands==='hip')o+=circ(h,13.5,C.eq,.9)+circ(h,4,'#fff',.8);
 else if(eq==='dumbbell')o+=circ(h,6.5,C.eq)+circ(h,2,'#fff',.8);
 else if(eq==='kettlebells')o+=circ([h[0],h[1]-7],7.5,C.eq)+line([h[0]-3,h[1]],[h[0]+3,h[1]],3,C.eq);
 else if(eq==='medicine ball'||eq==='exercise ball')o+=circ(h,eq==='exercise ball'?14:8,eq==='exercise ball'?'#bfe3f6':C.eq2);
 else if(eq==='bands')o+=line(h,[h[0]-4,G],1.8,C.s);
 else if(eq==='machine'&&!anchor&&/curl|preacher|pushdown|ohp|lateral|front|bench|fly|incline|decline|rowBent|upright|shrug/.test(pat))o+=circ(h,5,C.eq);
 if(labels&&vb){const used=[];prim.slice(0,2).forEach((m,k)=>{const sh=muscleShapes(S,m,prone);if(!sh.length||!labels[m])return;const s0=sh[0];const c=s0[0]==='t'?[(s0[1][0]+s0[2][0])/2,(s0[1][1]+s0[2][1])/2]:s0[1];
  const cx=vb[0]+vb[2]/2,cy=H-(vb[1]+vb[3]/2);let dx=c[0]-cx,dy=c[1]-cy;const L=Math.hypot(dx,dy)||1;let lx=c[0]+dx/L*vb[2]*.22,ly=c[1]+dy/L*vb[3]*.22+(k?-14:0);
  const fs=vb[3]*.062,tw=labels[m].length*fs*.56+fs*1.4,th=fs*1.75;lx=Math.min(Math.max(lx,vb[0]+tw/2+4),vb[0]+vb[2]-tw/2-4);ly=Math.min(Math.max(ly,H-(vb[1]+vb[3])+th),H-vb[1]-th*1.6);
  for(const u of used)if(Math.abs(u-ly)<th*1.2)ly=u-th*1.4;used.push(ly);
  o+=line(c,[lx,ly],1.4,C.p,.9)+circ(c,2.6,C.p)+`<rect x="${(lx-tw/2).toFixed(1)}" y="${(Y(ly)-th/2).toFixed(1)}" width="${tw.toFixed(1)}" height="${th.toFixed(1)}" rx="${(th/2).toFixed(1)}" fill="${C.p}"/><text x="${lx.toFixed(1)}" y="${(Y(ly)+fs*.36).toFixed(1)}" font-size="${fs.toFixed(1)}" font-weight="700" fill="#fff" text-anchor="middle" font-family="Heebo,sans-serif" direction="rtl">${labels[m]}</text>`})}
 return o}

function bbox(pat,want=1.5,pad=16){const def=P[pat];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const inc=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
 for(const q of [0,.25,.5,.75,1]){let S0=lerp(def.A,def.B,q);if(def.alt){const S1=lerp(def.A,def.B,1-q);S0.L2=S1.L;S0.A2=S1.A}const S=solve(S0);[S.hip,S.sho,S.head,...S.L,...S.L2,...S.A,...S.A2].forEach(inc);inc([S.head[0],S.head[1]+12]);}
 const pr=def.props||{};if(pr.bench)pr.bench.forEach(inc);if(pr.bar)pr.bar.forEach(inc);if(def.anchor)inc(def.anchor);if(!pr.noground)inc([x0,G-4]);
 x0-=pad;x1+=pad;y0-=pad;y1+=pad;let w=x1-x0,h=y1-y0;if(w/h<want){const nw=h*want;x0-=(nw-w)/2;w=nw}else{const nh=w/want;y0-=(nh-h)/2;h=nh}
 return [x0,H-(y0+h),w,h]}
function mount(el,x,labels){const pat=patternFor(x);const def=P[pat];const T=(def.T||2.8)*1000;let raf=0,t0=performance.now(),paused=false,pausedAt=0,seen=true;
 const r=el.getBoundingClientRect();const vb=bbox(pat,r.width&&r.height?r.width/r.height:1.5);
 el.innerHTML=`<svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block" role="img" aria-label="הדגמה מונפשת"><defs><linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ece7f8"/><stop offset="1" stop-color="#d9d0ef"/></linearGradient><linearGradient id="bodyF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4ddf4"/><stop offset="1" stop-color="#c7bce3"/></linearGradient><radialGradient id="headG" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ddd5f0"/></radialGradient><filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><linearGradient id="abg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f4ff"/><stop offset=".55" stop-color="#eef6fc"/><stop offset="1" stop-color="#f1faf5"/></linearGradient></defs><rect x="-400" y="-400" width="1200" height="1200" fill="url(#abg)"/><g class="fig"></g></svg>`;
 const g=el.querySelector('.fig');const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const frame=now=>{const t=((paused?pausedAt:now)-t0)%T/T;const p=(1-Math.cos(2*Math.PI*t))/2;const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  g.innerHTML=draw(pat,x.e,x.p,x.s,def.alt?p:e,p,labels,vb);if(!paused&&seen)raf=requestAnimationFrame(frame)};
 const io=new IntersectionObserver(es=>{seen=es[0].isIntersecting;cancelAnimationFrame(raf);if(seen&&!paused)raf=requestAnimationFrame(frame)});io.observe(el);
 if(reduce){paused=true;pausedAt=t0+T*.5}
 frame(performance.now());
 return{toggle(){paused=!paused;if(paused){pausedAt=performance.now();cancelAnimationFrame(raf)}else{t0+=performance.now()-pausedAt;raf=requestAnimationFrame(frame)}return paused},stop(){cancelAnimationFrame(raf);io.disconnect()},pattern:pat}}
function thumb(x,want=1.4){const pat=patternFor(x);const vb=bbox(pat,want,4);return `<svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block" aria-hidden="true">${DEFS}<rect x="-400" y="-400" width="1200" height="1200" fill="#f4f1fc"/>${draw(pat,x.e,x.p,x.s,.85,1)}</svg>`}
window.ExAnim={mount,patternFor,draw,P,bbox,thumb};
})();
