// WANDERING PRINCE — v0.7.0: prince skills Z/X/C/V (Extreme), daily boon (today's YYMMDD), prince stats panel (S)
// Loaded before game.js: everything here runs only when called, so game.js globals (G, SAVE, damage…) are ready by then.
'use strict';

/* ================= skills: data ================= */
// Extreme only. Skills unlock by chapter: stages 1–10 → Z, 11–20 → Z X, 21–30 → Z X C, 31–40 → all four.
// Numbers follow the design sheet, adjusted to this game's tempo: the prince's basic hit (P.dmg) is the 100% base.
const SK = [
 {k:'Z', code:'KeyZ', id:'slash',   col:'#FFC247', col2:'#FFF1B8', cd:8,  from:1},
 {k:'X', code:'KeyX', id:'dash',    col:'#35AFFF', col2:'#C7F2FF', cd:8,  from:11},
 {k:'C', code:'KeyC', id:'bless',   col:'#B65CFF', col2:'#F4D7FF', cd:18, from:21},
 {k:'V', code:'KeyV', id:'phoenix', col:'#FF7028', col2:'#FFD36A', cd:24, from:31},
];
const SK_Z = {m:1.5, hits:3, gap:.13, speed:960, range:480, pierce:5, fall:.2};  // 3 golden crescents, 150% each (450% to the first foe); each pierces 5 foes, −20% per foe already cut
const SK_X = {m:1.2, dist:330, dur:.24, endR:125};                  // dash 120% on the way + 120% shockwave at the end; untouchable while dashing
const SK_C = {m:.5, r:250, stun:1.5, atk:.5, dur:8};                // stun 1.5 s (boss 0.4 s, rival 0.8 s), prince attack +50% for 8 s
const SK_V = {m:2, pulses:3, gap:.32, r:300, boss:.6};              // leap, land: 3 fire pulses × 200% (boss ×0.6); untouchable in the air
function skOn(){ return !!(G&&isX(G.dk)&&!(SIM&&Q.get('sk')==='0')); }
function skCount(s,dk){ if((dk||(G&&G.dk))==='impossible') return 4; return Math.min(4,Math.floor((s-1)/10)+1); }
function skUnlocked(i){ return skOn()&&i<skCount(G.s); }
function skInit(){ G.sk={cd:[0,0,0,0],flash:[0,0,0,0],bless:0,dash:null,leap:null,waves:[],pulses:[],ghosts:[],fx:[],casts:0,hits:0,dim:0,dimT:0,dimA:0}; if(!SIM&&skOn()) skPrebake(); skHud(true); skLearnCheck(); }
function skBusy(){ return !!(G&&G.sk&&(G.sk.dash||G.sk.leap)); }
function princeAtkMul(){ return G&&G.sk&&G.sk.bless>0?1+SK_C.atk:1; }
function princeCrit(){ return G.buffs.crit>0||Math.random()<.12+.02*(G.up.fang||0); }
function skHit(P,f,m,o){ G.sk.hits++; return damage(P,f,P.dmg*m*princeAtkMul()*G.tr.arts,Object.assign({crit:princeCrit(),prince:1},o)); }
function skFx(f){ if(SIM) return; f.t=0; G.sk.fx.push(f); if(G.sk.fx.length>90) G.sk.fx.shift(); }

/* ================= skills: casting ================= */
function skCast(i){
 if(!G||G.over||MODE!=='battle'||G.paused||!G.sk) return false;
 if(!skUnlocked(i)) return false;
 const P=G.prince, S=G.sk;
 if(P.dead||P.stun>0||skBusy()||S.cd[i]>0){ if(!SIM) SFX.deny(); return false; }
 S.cd[i]=SK[i].cd*G.tr.cd; S.flash[i]=.4; if(i===1||i===3) P.root=0;   // v0.8.0: dash and leap break a hold
  S.casts++;
 [skZ,skX,skC,skV][i](P);
 if(!SIM) skDim([.24,.3,.62,1.1][i],[.26,.3,.42,.5][i]);   // v0.7.1: the field dims for a moment so the skill stands out
 return true;
}
function skZ(P){
 const S=G.sk; for(let n=0;n<SK_Z.hits;n++) S.waves.push({t:-n*SK_Z.gap,launched:false,x:0,y:0,dir:P.dir,d:0,hit:new Set(),n});
 const sw=PRINCE_SWINGS.find(s=>s.k==='slash')||PRINCE_SWINGS[0]; P.swing={d:sw,t:0,done:true};
 if(!SIM){ skFx({type:'zcharge',x:P.x+P.dir*34,y:P.y-44,dur:.22}); SFX.skZ(); }
}
function skX(P){
 const inp=BOT?{mx:P.dir,my:0}:princeInput(); let dx=inp.mx, dy=inp.my; if(!dx&&!dy) dx=P.dir;
 const l=Math.hypot(dx,dy)||1; dx/=l; dy/=l; if(dx) P.dir=dx>0?1:-1;
 G.sk.dash={t:0,sx:P.x,sy:P.y,dx,dy,hit:new Set(),gt:0}; P.swing=null; P.healing=false;
 if(!SIM){ skFx({type:'xcharge',x:P.x,y:P.y,dur:.35}); SFX.skX(); }
}
function skC(P){
 const S=G.sk; S.bless=SK_C.dur;
 for(const f of foesInEllipse(P,P.x,P.y,SK_C.r,false)){ skHit(P,f,SK_C.m,{col:'#d9a6ff'}); if(f.dead) continue; const st=f.rival?.8:(f.boss?.4:SK_C.stun); f.stun=Math.max(f.stun||0,st); f.stunP=true; f.anim=null; }
 if(!SIM){ skFx({type:'crune',x:P.x,y:P.y,dur:1.6}); skFx({type:'cwave',x:P.x,y:P.y,dur:.55}); skFx({type:'ccrown',dur:1.9}); skFx({type:'cpillar',x:P.x,y:P.y,dur:.8});
  for(let i=0;i<30;i++){ const a=Math.random()*TAU, r=rnd(30,SK_C.r); addPart(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r*.34,rnd(0,30),0,0,rnd(40,120),1.1,i%3?'#d9a6ff':'#fff0ff',rnd(2,3.4),'ember'); }
  G.shake=Math.max(G.shake,8); G.flashS=Math.max(G.flashS||0,.1); G.flashC='#b65cff'; SFX.skC(); }
}
function skV(P){ G.sk.leap={t:0,x:P.x,y:P.y,landed:false}; P.swing=null; P.healing=false; if(!SIM) SFX.skVWing(); }
function skPulse(x,y,n){
 const P=G.prince, r=SK_V.r*(n?.82:1);
 for(const f of foesInEllipse(P,x,y,r,false)) skHit(P,f,SK_V.m*(f.boss?SK_V.boss:1),{kb:n?40:90,stun:.35,col:'#ffb347'});
 if(SIM) return;
 skFx({type:'vring',x,y,r,dur:n?.75:1.05,n}); skFx({type:'vflash',x,y,dur:n?.2:.32,n});
 if(!n){ skFx({type:'vscorch',x,y,dur:3.2}); skFx({type:'vbird',x,y,dur:1.5}); skFx({type:'vblast',x,y,dur:.75}); G.flashS=Math.max(G.flashS||0,.16); G.flashC='#ff9a40'; G.hitstop=Math.max(G.hitstop||0,.06); }
 for(let i=0;i<(n?18:44);i++){ const a=Math.random()*TAU; addPart(x+Math.cos(a)*rnd(10,r*.7),y+Math.sin(a)*rnd(5,r*.24),rnd(0,20),Math.cos(a)*rnd(60,260),Math.sin(a)*rnd(20,80),rnd(90,300),rnd(.6,1.1),i%3?'#ffb347':(i%2?'#fff0b0':'#ff5a28'),rnd(2,4),'ember'); }
 G.shake=Math.max(G.shake,n?7:15); SFX.skVBoom(n);
}

/* ================= skills: update (called from step) ================= */
function skTick(dt){
 const S=G.sk; if(!S) return; const P=G.prince;
 for(let i=0;i<4;i++){ if(S.cd[i]>0) S.cd[i]=Math.max(0,S.cd[i]-dt); if(S.flash[i]>0) S.flash[i]-=dt; }
 if(S.bless>0){ S.bless=Math.max(0,S.bless-dt); if(!SIM&&!P.dead&&FRAME%5===0) addPart(P.x+rnd(-18,18),P.y,rnd(10,50),rnd(-10,10),0,rnd(30,70),.9,Math.random()<.5?'#d9a6ff':'#fff0ff',rnd(1.6,2.6),'ember'); }
 // Z crescents
 for(const w of S.waves){
  if(!w.launched){ w.t+=dt; if(w.t<0) continue; w.launched=true; w.t=0; w.x=P.x+w.dir*30; w.y=P.y; if(!SIM&&w.n) SFX.skZ(.7); continue; }
  w.t+=dt; const v=SK_Z.speed*dt; w.x+=w.dir*v; w.d+=v;
  for(const e of G.enemies){ if(w.hit.size>=SK_Z.pierce) break; if(w.hit.has(e)) continue; if(Math.abs(e.x-w.x)<42+e.rad&&Math.abs(e.y-w.y)<48+e.rad*.35+(e.fly?14:0)){ const m=SK_Z.m*(1-SK_Z.fall*w.hit.size); w.hit.add(e); skHit(P,e,m,{kb:28,stun:.15,col:'#ffd76a'}); if(!SIM){ skFx({type:'zstar',x:e.x,y:e.y-hgt(e.def)*.5,dur:.28}); G.hitstop=Math.min(.03,(G.hitstop||0)+.008); } } }
  if(!SIM&&FRAME%2===0) addPart(w.x-w.dir*20,w.y,rnd(20,60),-w.dir*rnd(20,80),rnd(-20,20),rnd(-20,40),.45,Math.random()<.5?'#ffc247':'#fff1b8',rnd(1.5,2.8),'ember');
  if(w.d>=SK_Z.range) w.dead=true;
 }
 if(S.waves.length) S.waves=S.waves.filter(w=>!w.dead);
 // X dash
 const D=S.dash;
 if(D){ D.t+=dt; const k=Math.min(1,D.t/SK_X.dur), e=1-(1-k)*(1-k);
  P.x=clamp(D.sx+D.dx*SK_X.dist*e,20,WORLD-40); P.y=clamp(D.sy+D.dy*SK_X.dist*.55*e,LANE_TOP,LANE_BOT); P.moving=true; P.walkPh+=dt*20;
  for(const f of G.enemies){ if(D.hit.has(f)) continue; if(Math.abs(f.x-P.x)<38+f.rad&&Math.abs(f.y-P.y)<34+f.rad*.35){ D.hit.add(f); skHit(P,f,SK_X.m,{kb:50,stun:.2,col:'#9adfff'}); if(!SIM) skFx({type:'zstar',x:f.x,y:f.y-hgt(f.def)*.5,dur:.22,col:'#9adfff'}); } }
  D.gt-=dt; if(D.gt<=0&&!SIM){ D.gt=.022; S.ghosts.push({x:P.x,y:P.y,dir:P.dir,t:0}); }
  if(k>=1){ S.dash=null; for(const f of foesInEllipse(P,P.x,P.y,SK_X.endR,false)) skHit(P,f,SK_X.m,{kb:70,stun:.3,col:'#9adfff'});
   if(!SIM){ skFx({type:'xtrail',sx:D.sx,sy:D.sy,ex:P.x,ey:P.y,dur:.45}); skFx({type:'xburst',x:P.x,y:P.y,dur:.55,dir:P.dir}); G.shake=Math.max(G.shake,7); SFX.skXHit();
    for(let i=0;i<22;i++){ const a=Math.random()*TAU; addPart(P.x,P.y,rnd(20,50),Math.cos(a)*rnd(120,320),Math.sin(a)*rnd(30,90),rnd(20,140),.5,i%2?'#35afff':'#c7f2ff',rnd(1.6,2.6),'spark'); } } }
 }
 if(S.ghosts.length){ for(const g of S.ghosts) g.t+=dt; S.ghosts=S.ghosts.filter(g=>g.t<.32); }
 // V leap: wings (0–.25) · rise (.25–.55) · hang · dive (.62–.76) · land
 const V=S.leap;
 if(V){ V.t+=dt; const t=V.t;
  P.lift=t<.25?0:(t<.55?90*Math.sin((t-.25)/.3*Math.PI/2):(t<.62?90:(t<.76?90*(1-(t-.62)/.14):0)));
  P.moving=false;
  if(!SIM&&t>.2&&t<.7&&FRAME%2===0) for(let i=0;i<3;i++) addPart(P.x+rnd(-40,40),P.y,P.lift+rnd(0,40),rnd(-40,40),rnd(-10,10),rnd(60,160),rnd(.5,.9),Math.random()<.5?'#ffb347':'#ffe27a',rnd(1.8,3),'ember');
  if(t>=.76&&!V.landed){ V.landed=true; P.lift=0; for(let n=0;n<SK_V.pulses;n++) S.pulses.push({t:-n*SK_V.gap,x:P.x,y:P.y,n}); }
  if(t>=1.15){ S.leap=null; P.lift=0; }
 }
 for(const p of S.pulses){ p.t+=dt; if(p.t>=0&&!p.done){ p.done=true; skPulse(p.x,p.y,p.n); } }
 if(S.pulses.length) S.pulses=S.pulses.filter(p=>!p.done);
 for(const f of S.fx) f.t+=dt; if(S.fx.length) S.fx=S.fx.filter(f=>f.t<f.dur);
 if(S.dim>0) S.dim=Math.max(0,S.dim-dt);
}

/* ================= skills: baked art (v0.7.1) ================= */
// The big effect pictures are drawn once — with real blur bloom where the browser has canvas filters — and reused every frame,
// so the effects can be larger and glow like the art book without per-frame cost.
const SKB={}; let SKB_F=null;
function skCan(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function skRng(s){ let x=s*2654435761>>>0||1; return ()=>{ x^=x<<13; x^=x>>>17; x^=x<<5; return ((x>>>0)%100000)/100000; }; }
// real test: blur one dot and look for colour beside it (a property that merely reads back is not enough)
function skFilterOK(){ try{ if(typeof Q!=='undefined'&&Q.get('bloom')==='0') return false; const c=skCan(9,9), t=c.getContext('2d',{willReadFrequently:true}); if(!('filter' in t)) return false;
 t.filter='blur(2px)'; t.fillStyle='#fff'; t.fillRect(4,4,1,1); return t.getImageData(1,4,1,1).data[3]>0; }catch(e){ return false; } }
function skBake(key,w,h,fn,bloom){
 if(SKB[key]) return SKB[key];
 if(SKB_F===null) SKB_F=skFilterOK();
 const c=skCan(w,h), g=c.getContext('2d'); g.save(); fn(g); g.restore();
 if(!bloom) return SKB[key]=c;
 const o=skCan(w,h), q=o.getContext('2d');
 if(SKB_F){ for(const [r,a] of bloom){ q.filter=`blur(${r}px)`; q.globalAlpha=a; q.drawImage(c,0,0); } q.filter='none'; }
 else for(const [r,a] of bloom){   // no canvas filter (e.g. older iPhone Safari): blur by shrinking and stretching back
  const k=Math.max(2,Math.round(r*.55)), sw=Math.max(1,Math.round(w/k)), sh=Math.max(1,Math.round(h/k)), sm=skCan(sw,sh), sg=sm.getContext('2d');
  sg.imageSmoothingEnabled=true; sg.imageSmoothingQuality='high'; sg.drawImage(c,0,0,sw,sh);
  q.imageSmoothingEnabled=true; q.imageSmoothingQuality='high'; q.globalAlpha=a; q.drawImage(sm,0,0,w,h); }
 q.globalAlpha=1; q.globalCompositeOperation='lighter'; q.drawImage(c,0,0);
 return SKB[key]=o;
}
function drawStar4(g,x,y,r,a,col){ g.save(); g.translate(x,y); g.fillStyle=rgba(col,a); g.beginPath(); for(let i=0;i<8;i++){ const rr2=i%2?r*.22:r, an=i*Math.PI/4; g.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2); } g.closePath(); g.fill(); g.restore(); }
// Z: golden crescent wave (arc centre at 190,190; the blade bulges to the right)
function sprCres(){ return skBake('cres',380,380,g=>{ const R=130, r=skRng(7); g.translate(190,190); g.globalCompositeOperation='lighter';
 let gr=g.createLinearGradient(-R*.7,0,R*1.06,0); gr.addColorStop(0,'rgba(255,194,71,0)'); gr.addColorStop(.55,'rgba(255,194,71,.16)'); gr.addColorStop(1,'rgba(255,241,184,.3)');
 g.fillStyle=gr; g.beginPath(); g.arc(0,0,R*1.06,-1.36,1.36); g.arc(-R*.62,0,R*1.03,1.3,-1.3,true); g.closePath(); g.fill();
 gr=g.createLinearGradient(R*.2,0,R,0); gr.addColorStop(0,'rgba(230,130,20,0)'); gr.addColorStop(.45,'rgba(255,170,40,.75)'); gr.addColorStop(.85,'rgba(255,206,100,.85)'); gr.addColorStop(1,'rgba(255,240,200,.95)');
 g.fillStyle=gr; g.beginPath(); g.arc(0,0,R,-1.25,1.25); g.arc(-R*.38,0,R*.95,1.15,-1.15,true); g.closePath(); g.fill();
 g.lineCap='round';
 for(let i=0;i<11;i++){ const off=R*(.04+.3*r()), rad=off+R*(.62+.36*r()), sp=.5+.6*r(); g.strokeStyle=`rgba(255,${200+r()*55|0},${130+r()*110|0},${(.3+.5*r()).toFixed(2)})`; g.lineWidth=1.4+r()*3.6; g.beginPath(); g.arc(-off,0,rad,-sp,sp); g.stroke(); }
 g.strokeStyle='rgba(255,255,255,.96)'; g.lineWidth=5.5; g.beginPath(); g.arc(0,0,R-3,-1.12,1.12); g.stroke();
 g.strokeStyle='rgba(255,248,215,.7)'; g.lineWidth=2; g.beginPath(); g.arc(0,0,R-13,-1,1); g.stroke();
 for(let i=0;i<80;i++){ const an=(r()-.5)*2.5, d=R*(.3+.65*r()), x=Math.cos(an)*d-R*.3*r(), y=Math.sin(an)*d; g.fillStyle=`rgba(255,${210+r()*45|0},${120+r()*130|0},${(.35+.65*r()).toFixed(2)})`; g.beginPath(); g.arc(x,y,.8+r()*2.5,0,TAU); g.fill(); }
 for(const [x,y,s] of [[R*.33,-R*.94,15],[R*.33,R*.94,11],[R*.99,0,22],[R*.62,-R*.56,9],[R*.55,R*.62,7]]) drawStar4(g,x,y,s,.95,'#ffffff');
},[[16,.55],[6,.5]]); }
// hit flash (gold for Z, blue for X)
function sprHit(col){ return skBake('hit'+col,220,220,g=>{ const r=skRng(3); g.translate(110,110); g.globalCompositeOperation='lighter';
 g.strokeStyle=rgba(col,.8); g.lineWidth=4; g.beginPath(); g.arc(0,0,58,0,TAU); g.stroke();
 g.lineCap='round'; for(let i=0;i<12;i++){ const an=i*TAU/12+r()*.3, r1=24+r()*10, r2=70+r()*28; g.strokeStyle=i%2?'rgba(255,255,255,.9)':rgba(col,.9); g.lineWidth=1.5+r()*2; line(g,Math.cos(an)*r1,Math.sin(an)*r1,Math.cos(an)*r2,Math.sin(an)*r2); }
 drawStar4(g,0,0,62,.9,col); drawStar4(g,0,0,40,1,'#ffffff');
 for(let i=0;i<16;i++){ const an=r()*TAU, d=30+r()*60; g.fillStyle=i%2?'#ffffff':col; g.beginPath(); g.arc(Math.cos(an)*d,Math.sin(an)*d,1+r()*2,0,TAU); g.fill(); }
},[[12,.9],[4,.6]]); }
// X: dash streak (tip at 620,90, fading to the left)
function sprStreak(){ return skBake('streak',640,180,g=>{ const r=skRng(11), T=620, C=90; g.globalCompositeOperation='lighter';
 const layer=(w,c0,c1,a)=>{ const gr=g.createLinearGradient(20,0,T,0); gr.addColorStop(0,rgba(c0,0)); gr.addColorStop(.55,rgba(c0,a*.6)); gr.addColorStop(.92,rgba(c1,a)); gr.addColorStop(1,rgba('#ffffff',a)); g.fillStyle=gr;
  g.beginPath(); g.moveTo(20,C); g.quadraticCurveTo(T*.55,C-w,T-60,C-w*.55); g.lineTo(T,C); g.lineTo(T-60,C+w*.55); g.quadraticCurveTo(T*.55,C+w,20,C); g.closePath(); g.fill(); };
 layer(64,'#1a6cff','#35afff',.55); layer(40,'#35afff','#9adfff',.8); layer(16,'#9adfff','#ffffff',.95);
 g.lineCap='round'; for(let i=0;i<24;i++){ const y=C+(r()-.5)*112, x0=40+r()*300, x1=x0+120+r()*220; g.strokeStyle=r()<.4?'rgba(255,255,255,.7)':'rgba(140,220,255,.6)'; g.lineWidth=1+r()*2.2; line(g,x0,y,Math.min(T-40,x1),C+(y-C)*.6); }
 for(let i=0;i<54;i++){ const x=40+r()*560, y=C+(r()-.5)*120*(x/640); g.fillStyle=r()<.5?'#e8fbff':'#5cc8ff'; g.beginPath(); g.arc(x,y,.8+r()*2,0,TAU); g.fill(); }
},[[14,.85],[5,.7]]); }
// X: blue energy wrapped around the prince (feet at 120,250)
function sprAura(){ return skBake('aura',220,280,g=>{ const r=skRng(5), cx=120, cy=170; g.globalCompositeOperation='lighter';
 for(let i=0;i<50;i++){ const an=r()*TAU, ex=cx+Math.cos(an)*34, ey=cy+Math.sin(an)*80, len=30+r()*64, dx=-len*(.6+.4*r()), dy=-len*(.3+.5*r()), w=6+r()*8;
  const gr=g.createLinearGradient(ex,ey,ex+dx,ey+dy); gr.addColorStop(0,'rgba(200,240,255,.75)'); gr.addColorStop(.4,'rgba(53,175,255,.55)'); gr.addColorStop(1,'rgba(20,90,255,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(ex,ey-w); g.quadraticCurveTo(ex+dx*.5,ey+dy*.5-w,ex+dx,ey+dy); g.quadraticCurveTo(ex+dx*.5,ey+dy*.5+w,ex,ey+w); g.closePath(); g.fill(); }
 g.strokeStyle='rgba(200,245,255,.6)'; g.lineWidth=3; g.beginPath(); g.ellipse(cx,cy,36,84,0,0,TAU); g.stroke();
 drawStar4(g,cx+4,cy-96,14,.9,'#e8fbff');
},[[10,.9],[4,.6]]); }
// X: shockwave at the end of the dash (centre 130,170, shards burst to the right)
function sprXBurst(){ return skBake('xb',340,340,g=>{ const r=skRng(9); g.translate(130,170); g.globalCompositeOperation='lighter';
 for(let i=0;i<28;i++){ const an=(r()-.5)*1.8, len=70+r()*130, w=4+r()*7, x=Math.cos(an)*len, y=Math.sin(an)*len, nx=-Math.sin(an)*w, ny=Math.cos(an)*w;
  const gr=g.createLinearGradient(0,0,x,y); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(.5,'rgba(120,210,255,.75)'); gr.addColorStop(1,'rgba(53,175,255,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(nx*.4,ny*.4); g.lineTo(x*.45+nx,y*.45+ny); g.lineTo(x,y); g.lineTo(x*.45-nx,y*.45-ny); g.lineTo(-nx*.4,-ny*.4); g.closePath(); g.fill(); }
 g.strokeStyle='rgba(180,235,255,.8)'; g.lineWidth=5; g.beginPath(); g.arc(0,0,80,0,TAU); g.stroke();
 const rg=g.createRadialGradient(0,0,0,0,0,70); rg.addColorStop(0,'rgba(255,255,255,1)'); rg.addColorStop(.4,'rgba(150,225,255,.7)'); rg.addColorStop(1,'rgba(53,175,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,0,70,0,TAU); g.fill();
},[[14,.9],[5,.6]]); }
// C: royal magic circle, seen from above (outer rings + glyphs / inner hexagram + crown emblem); squashed onto the ground when drawn
function sprRuneO(){ return skBake('runeO',620,620,g=>{ const R=262; g.translate(310,310); g.globalCompositeOperation='lighter';
 const ring=(rad,w,c)=>{ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.arc(0,0,rad,0,TAU); g.stroke(); };
 const rg=g.createRadialGradient(0,0,0,0,0,R); rg.addColorStop(0,'rgba(244,215,255,.24)'); rg.addColorStop(.7,'rgba(182,92,255,.13)'); rg.addColorStop(1,'rgba(182,92,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,0,R,0,TAU); g.fill();
 ring(R,6,'rgba(217,166,255,.95)'); ring(R-6,1.5,'rgba(255,240,255,.8)'); ring(R-46,3,'rgba(217,166,255,.9)'); ring(R-52,1.2,'rgba(244,215,255,.7)');
 g.lineCap='round'; g.lineJoin='round'; g.strokeStyle='rgba(244,215,255,.92)'; g.lineWidth=2.6;
 for(let i=0;i<28;i++){ g.save(); g.rotate(i*TAU/28); g.translate(0,-(R-26)); const t=(i*7)%5; g.beginPath();
  if(t===0){ g.moveTo(-6,-8); g.lineTo(0,8); g.lineTo(6,-8); } else if(t===1){ g.moveTo(-7,0); g.lineTo(7,0); g.moveTo(0,-8); g.lineTo(0,8); } else if(t===2){ g.arc(0,0,6,0,Math.PI*1.4); } else if(t===3){ g.moveTo(-6,8); g.lineTo(-6,-8); g.lineTo(6,-2); g.lineTo(-6,2); } else { g.moveTo(-6,-6); g.lineTo(6,6); g.moveTo(6,-6); g.lineTo(-6,6); }
  g.stroke(); g.restore(); }
 g.lineWidth=2; g.strokeStyle='rgba(244,215,255,.7)'; for(let i=0;i<72;i++){ const an=i*TAU/72, r1=R-52, r2=i%6?R-60:R-72; line(g,Math.cos(an)*r1,Math.sin(an)*r1,Math.cos(an)*r2,Math.sin(an)*r2); }
},[[14,.9],[5,.7]]); }
function sprRuneI(){ return skBake('runeI',560,560,g=>{ const H=172; g.translate(280,280); g.globalCompositeOperation='lighter';
 const rg=g.createRadialGradient(0,0,0,0,0,96); rg.addColorStop(0,'rgba(255,240,255,.6)'); rg.addColorStop(1,'rgba(182,92,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,0,96,0,TAU); g.fill();
 g.strokeStyle='rgba(232,194,255,.95)'; g.lineWidth=3; g.lineJoin='round'; g.beginPath(); g.arc(0,0,H+4,0,TAU); g.stroke();
 for(const off of [0,Math.PI]){ g.beginPath(); for(let i=0;i<=3;i++){ const an=off-Math.PI/2+i*TAU/3; g.lineTo(Math.cos(an)*H,Math.sin(an)*H); } g.stroke(); }
 g.lineWidth=1.6; g.beginPath(); g.arc(0,0,H*.5,0,TAU); g.stroke();
 g.fillStyle='rgba(244,215,255,.95)'; for(let i=0;i<12;i++){ g.save(); g.rotate(i*TAU/12); g.translate(0,-200); g.beginPath(); g.moveTo(0,-11); g.lineTo(7,0); g.lineTo(0,11); g.lineTo(-7,0); g.closePath(); g.fill(); g.restore(); }
 g.fillStyle='rgba(255,236,170,.95)'; g.beginPath(); g.moveTo(-36,20); g.lineTo(-42,-18); g.lineTo(-20,0); g.lineTo(0,-30); g.lineTo(20,0); g.lineTo(42,-18); g.lineTo(36,20); g.closePath(); g.fill();
},[[12,.9],[4,.6]]); }
// C: big floating crown with violet back-light (crown centre 150,175)
function sprCrown(){ return skBake('crown',300,300,g=>{ g.save(); g.translate(150,160); g.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){ const an=-Math.PI/2+(i-6.5)*.2, L=110+((i*37)%40), gr=g.createLinearGradient(0,0,Math.cos(an)*L,Math.sin(an)*L); gr.addColorStop(0,'rgba(244,215,255,.55)'); gr.addColorStop(1,'rgba(182,92,255,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(an-.05)*L,Math.sin(an-.05)*L); g.lineTo(Math.cos(an+.05)*L,Math.sin(an+.05)*L); g.closePath(); g.fill(); }
 const rg=g.createRadialGradient(0,-10,0,0,-10,120); rg.addColorStop(0,'rgba(255,240,255,.6)'); rg.addColorStop(.5,'rgba(182,92,255,.3)'); rg.addColorStop(1,'rgba(182,92,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,-10,120,0,TAU); g.fill();
 g.restore(); drawCrown(g,150,178,3,1,false);
 g.globalCompositeOperation='lighter'; for(const [x,y,s] of [[58,92,12],[242,100,10],[150,42,14],[88,232,8],[214,226,9]]) drawStar4(g,x,y,s,.95,'#f4d7ff');
},[[10,.6]]); }
// C: pillar of violet light (base at 100,690)
function sprPillar(){ return skBake('pillar',200,700,g=>{ const r=skRng(17); g.globalCompositeOperation='lighter';
 let gr=g.createLinearGradient(0,20,0,690); gr.addColorStop(0,'rgba(182,92,255,0)'); gr.addColorStop(.55,'rgba(200,140,255,.35)'); gr.addColorStop(1,'rgba(255,240,255,.72)');
 g.fillStyle=gr; g.beginPath(); g.moveTo(72,20); g.lineTo(128,20); g.lineTo(162,690); g.lineTo(38,690); g.closePath(); g.fill();
 gr=g.createLinearGradient(0,40,0,690); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(255,255,255,.85)'); g.fillStyle=gr; g.fillRect(90,40,20,650);
 g.lineCap='round'; for(let i=0;i<16;i++){ const x=60+r()*80, y0=200+r()*460, l=60+r()*160; g.strokeStyle=`rgba(244,215,255,${(.25+.4*r()).toFixed(2)})`; g.lineWidth=1+r()*2.5; line(g,x,y0,x+(r()-.5)*10,y0-l); }
 for(let i=0;i<32;i++) drawStar4(g,40+r()*120,60+r()*620,2+r()*5,.5+.5*r(),'#f4d7ff');
},[[12,.9],[4,.6]]); }
// V: one flame wing, shoulder at 50,270 (mirrored for the left wing)
function sprWing(){ return skBake('wing',400,400,g=>{ const r=skRng(19); g.translate(50,270); g.globalCompositeOperation='lighter';
 drawFeatherWing(g,1,0,1,290);
 for(let i=0;i<40;i++){ const an=-(-.3+r()*1.1), d=60+r()*230; g.fillStyle=r()<.5?'rgba(255,220,120,.9)':'rgba(255,110,40,.8)'; g.beginPath(); g.arc(Math.cos(an)*d,Math.sin(an)*d,1+r()*2.2,0,TAU); g.fill(); }
},[[14,.85],[5,.6]]); }
// V: rising phoenix (centre 280,300)
function sprPhoenix(){ return skBake('phx',560,560,g=>{ const r=skRng(21); g.translate(280,300); g.globalCompositeOperation='lighter';
 let rg=g.createRadialGradient(0,-20,0,0,-20,240); rg.addColorStop(0,'rgba(255,211,106,.45)'); rg.addColorStop(1,'rgba(255,112,40,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,-20,240,0,TAU); g.fill();
 for(const sd of [1,-1]){ g.save(); g.translate(sd*6,-40); g.scale(sd,1); g.rotate(-.25); drawFeatherWing(g,1,1,1,240); g.restore(); }
 for(let i=-3;i<=3;i++){ const ex=i*34, ey=200-Math.abs(i)*14, gr=g.createLinearGradient(0,30,ex,ey); gr.addColorStop(0,'rgba(255,243,192,.9)'); gr.addColorStop(.5,'rgba(255,140,50,.7)'); gr.addColorStop(1,'rgba(200,32,12,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(-6,30); g.quadraticCurveTo(ex*.3-10,ey*.6,ex,ey); g.quadraticCurveTo(ex*.3+10,ey*.6,6,30); g.closePath(); g.fill(); }
 const gr=g.createLinearGradient(0,-120,0,60); gr.addColorStop(0,'#fff8d8'); gr.addColorStop(.5,'rgba(255,211,106,.95)'); gr.addColorStop(1,'rgba(255,112,40,.4)'); g.fillStyle=gr;
 g.beginPath(); g.moveTo(0,-118); g.quadraticCurveTo(18,-96,16,-60); g.quadraticCurveTo(22,0,0,60); g.quadraticCurveTo(-22,0,-16,-60); g.quadraticCurveTo(-18,-96,0,-118); g.fill();
 g.fillStyle='rgba(255,248,216,.95)'; g.beginPath(); g.moveTo(0,-116); g.quadraticCurveTo(-10,-150,-26,-158); g.quadraticCurveTo(-8,-140,4,-120); g.fill(); g.beginPath(); g.moveTo(10,-112); g.lineTo(26,-106); g.lineTo(10,-102); g.fill();
 for(let i=0;i<64;i++){ const an=r()*TAU, d=60+r()*190; g.fillStyle=r()<.5?'rgba(255,200,90,.9)':'rgba(255,120,40,.8)'; g.beginPath(); g.arc(Math.cos(an)*d,Math.sin(an)*d*.8-30,.8+r()*2.4,0,TAU); g.fill(); }
},[[20,.85],[7,.8]]); }
// V: ring of fire seen from above (radius 240 at 300,300)
function sprFRing(){ return skBake('fring',600,600,g=>{ const r=skRng(25), R=240; g.translate(300,300); g.globalCompositeOperation='lighter';
 const rg=g.createRadialGradient(0,0,R*.6,0,0,R*1.1); rg.addColorStop(0,'rgba(255,112,40,0)'); rg.addColorStop(.5,'rgba(255,150,60,.35)'); rg.addColorStop(.64,'rgba(255,225,160,.7)'); rg.addColorStop(.78,'rgba(255,100,30,.35)'); rg.addColorStop(1,'rgba(200,40,10,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,0,R*1.1,0,TAU); g.fill();
 for(let i=0;i<64;i++){ const an=i*TAU/64+r()*.05, len=18+r()*34, w=.05+r()*.03, x0=Math.cos(an-w)*R, y0=Math.sin(an-w)*R, x1=Math.cos(an+w)*R, y1=Math.sin(an+w)*R, tx=Math.cos(an+(r()-.5)*.1)*(R+len), ty=Math.sin(an)*(R+len);
  const gr=g.createLinearGradient(Math.cos(an)*R,Math.sin(an)*R,tx,ty); gr.addColorStop(0,'rgba(255,230,150,.9)'); gr.addColorStop(.5,'rgba(255,140,50,.7)'); gr.addColorStop(1,'rgba(220,40,10,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+tx)/2,(y0+ty)/2,tx,ty); g.quadraticCurveTo((x1+tx)/2,(y1+ty)/2,x1,y1); g.closePath(); g.fill(); }
 g.strokeStyle='rgba(255,250,220,.9)'; g.lineWidth=4; g.beginPath(); g.arc(0,0,R*.97,0,TAU); g.stroke();
 for(let i=0;i<80;i++){ const an=r()*TAU, d=R*(.7+.45*r()); g.fillStyle=r()<.5?'rgba(255,220,120,.9)':'rgba(255,110,40,.8)'; g.beginPath(); g.arc(Math.cos(an)*d,Math.sin(an)*d,1+r()*2.5,0,TAU); g.fill(); }
},[[14,.9],[5,.6]]); }
// V: fire blast on landing (ground point 260,330)
function sprBlast(){ return skBake('blast',520,380,g=>{ const r=skRng(29), cx=260, by=330; g.globalCompositeOperation='lighter';
 let rg=g.createRadialGradient(cx,by,0,cx,by,250); rg.addColorStop(0,'rgba(255,255,230,.9)'); rg.addColorStop(.3,'rgba(255,190,80,.5)'); rg.addColorStop(1,'rgba(255,90,30,0)');
 g.save(); g.translate(cx,by); g.scale(1,.18); g.translate(-cx,-by); g.fillStyle=rg; g.beginPath(); g.arc(cx,by,250,0,TAU); g.fill(); g.restore();
 for(let i=0;i<36;i++){ const an=-Math.PI*(.08+.84*r()), d=40+r()*150, x=cx+Math.cos(an)*d*1.2, y=by+Math.sin(an)*d, rad=26+r()*46; rg=g.createRadialGradient(x,y,0,x,y,rad); rg.addColorStop(0,d<90?'rgba(255,225,160,.45)':'rgba(255,150,60,.4)'); rg.addColorStop(1,'rgba(255,80,20,0)'); g.fillStyle=rg; g.beginPath(); g.arc(x,y,rad,0,TAU); g.fill(); }
 for(let i=0;i<11;i++){ const u=(i/10-.5)*2+(r()-.5)*.12, x=cx+u*125, h=(70+r()*120)*(1-.6*Math.abs(u)), w=7+r()*9, gr=g.createLinearGradient(x,by,x,by-h); gr.addColorStop(0,'rgba(255,230,160,.5)'); gr.addColorStop(.5,'rgba(255,130,45,.38)'); gr.addColorStop(1,'rgba(220,40,10,0)'); g.fillStyle=gr;
  g.beginPath(); g.moveTo(x-w,by); g.quadraticCurveTo(x-w*.4,by-h*.5,x+(r()-.5)*20,by-h); g.quadraticCurveTo(x+w*.4,by-h*.5,x+w,by); g.closePath(); g.fill(); }
 rg=g.createRadialGradient(cx,by-30,0,cx,by-30,90); rg.addColorStop(0,'rgba(255,250,230,.85)'); rg.addColorStop(.5,'rgba(255,200,110,.4)'); rg.addColorStop(1,'rgba(255,150,50,0)'); g.fillStyle=rg; g.beginPath(); g.arc(cx,by-30,70,0,TAU); g.fill();
 for(let i=0;i<50;i++){ const an=-Math.PI*r(), d=60+r()*200; g.fillStyle=r()<.5?'#ffe08a':'#ff7a30'; g.beginPath(); g.arc(cx+Math.cos(an)*d*1.2,by+Math.sin(an)*d,1+r()*2.6,0,TAU); g.fill(); }
},[[16,.9],[6,.6]]); }
// only the skills open on this stage are drawn ahead (phones: less wait at the start); the rest draw on first use
function skPrebake(n){ const t0=performance.now(); n=n||skCount(G.s);
 sprCres(); sprHit('#ffe27a');
 if(n>1){ sprStreak(); sprAura(); sprXBurst(); sprHit('#9adfff'); }
 if(n>2){ sprRuneO(); sprRuneI(); sprCrown(); sprPillar(); }
 if(n>3){ sprWing(); sprPhoenix(); sprFRing(); sprBlast(); }
 SKB.ms=Math.round(performance.now()-t0); }
// draw a baked sprite: (ax,ay) is its anchor inside the picture
function skSpr(g,c,x,y,ax,ay,sx,sy,a,rot){ g.save(); g.translate(x,y); if(rot) g.rotate(rot); g.scale(sx,sy); g.globalAlpha=a; g.drawImage(c,-ax,-ay); g.restore(); }

/* ================= skills: drawing ================= */
// a blue silhouette of the prince for dash afterimages (drawn once, reused)
let SK_GHOST=null;
function skGhostSprite(){
 if(SK_GHOST) return SK_GHOST; const c=document.createElement('canvas'); c.width=180; c.height=200; const g=c.getContext('2d');
 const P=G.prince; g.translate(80,180); const s=bodyScale(P.def)*WS; g.scale(s,s);
 drawBody(g,P.def,poseOf('thrust',.5,'royal',null),1.2,true,{time:0,enemy:false,dist:0});
 g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-in'; const gr=g.createLinearGradient(0,0,0,200); gr.addColorStop(0,'#e8fbff'); gr.addColorStop(1,'#35afff'); g.fillStyle=gr; g.fillRect(0,0,180,200);
 return SK_GHOST=c;
}
function drawCrown(g,x,y,s,a,glow){
 g.save(); g.translate(x,y); g.scale(s,s); g.globalAlpha=a;
 if(glow){ g.globalCompositeOperation='lighter'; drawGlow(g,0,-8,70,'#b65cff',.8*a); drawGlow(g,0,-8,36,'#ffe9a8',.6*a); g.globalCompositeOperation='source-over'; g.globalAlpha=a; }
 const gr=g.createLinearGradient(0,-34,0,10); gr.addColorStop(0,'#fff6c8'); gr.addColorStop(.5,'#f6c84a'); gr.addColorStop(1,'#a8701a');
 g.fillStyle=gr; g.strokeStyle='#5a3a08'; g.lineWidth=1.6;
 g.beginPath(); g.moveTo(-30,8); g.lineTo(-34,-22); g.lineTo(-18,-8); g.lineTo(-10,-30); g.lineTo(0,-12); g.lineTo(10,-30); g.lineTo(18,-8); g.lineTo(34,-22); g.lineTo(30,8); g.closePath(); g.fill(); g.stroke();
 g.fillStyle='#e8b830'; g.fillRect(-30,2,60,8); g.strokeRect(-30,2,60,8);
 for(const [px,py] of [[-34,-22],[-10,-30],[10,-30],[34,-22]]){ g.fillStyle='#fff6d8'; circ(g,px,py,3.4); }
 g.fillStyle='#c84cff'; circ(g,0,-4,4.4); g.fillStyle='#ff4a6a'; circ(g,-18,5,2.6); circ(g,18,5,2.6); g.fillStyle='#4ad8ff'; circ(g,-7,6,2); circ(g,7,6,2);
 g.restore();
}
function drawFeatherWing(g,side,flap,a,len){
 // one flame wing spread sideways: 8 feather blades from the shoulder (lower ones droop), long primaries outside,
 // white-gold at the root fading to red tips, plus a bright leading edge
 const LEN=[.5,.66,.82,.95,1,.97,.88,.74], up=.18+flap*.32;
 for(let i=0;i<8;i++){ const ang=-(-.42+i*.15+up), L=len*LEN[i];
  const tx=Math.cos(ang)*L*side, ty=Math.sin(ang)*L, w=(9+i*.9)*len/150;
  const gr=g.createLinearGradient(0,0,tx,ty); gr.addColorStop(0,rgba('#fff3c0',.95*a)); gr.addColorStop(.3,rgba('#ffd36a',.85*a)); gr.addColorStop(.72,rgba('#ff7028',.7*a)); gr.addColorStop(1,rgba('#c8200c',0));
  g.fillStyle=gr; const nx=Math.sin(ang)*side, ny=-Math.cos(ang);
  g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(tx*.5+nx*w,ty*.5+ny*w,tx,ty); g.quadraticCurveTo(tx*.55-nx*w*.5,ty*.55-ny*w*.5,0,5); g.closePath(); g.fill(); }
 const e0=-(.63+up), ex=Math.cos(e0)*len*.95*side, ey=Math.sin(e0)*len*.95;
 g.strokeStyle=rgba('#fff6d0',.45*a); g.lineWidth=2.4*len/150; g.lineCap='round'; g.beginPath(); g.moveTo(0,-4); g.quadraticCurveTo(ex*.45,ey*.9-18*len/150,ex,ey); g.stroke();
}
function drawPhoenix(g,x,y,s,a){ const c=sprPhoenix(); skSpr(g,c,x,y,280,300,s*.42,s*.42,a); }
// ground layer: drawn under the units (focus dim, rune circle, scorch, fire rings, wings, dash streak, aura, afterimages)
function skDrawGround(g){
 const S=G&&G.sk; if(!S) return; const P=G.prince;
 if(S.dim>0){ const a=S.dimA*Math.min(1,S.dim/.25,(S.dimT-S.dim)/.07); g.fillStyle=`rgba(6,3,14,${Math.max(0,a).toFixed(3)})`; g.fillRect(G.camX-80,-80,VW+160,VH+160); }
 for(const f of S.fx){ const k=f.t/f.dur;
  if(f.type==='vscorch'){ g.fillStyle=`rgba(20,8,4,${(.5*(1-k)).toFixed(3)})`; ell(g,f.x,f.y,SK_V.r*.55,SK_V.r*.17); g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba('#ff6a20',.35*(1-k)); g.lineWidth=2; g.beginPath(); g.ellipse(f.x,f.y,SK_V.r*.5,SK_V.r*.15,0,0,TAU); g.stroke(); g.restore(); }
 }
 g.save(); g.globalCompositeOperation='lighter';
 for(const f of S.fx){ const k=f.t/f.dur;
  if(f.type==='crune'){
   const grow=1-Math.pow(1-Math.min(1,f.t/.3),3), fade=f.t>f.dur-.6?(f.dur-f.t)/.6:1, R=SK_C.r*(.2+.85*grow), rot=G.t*.7, sc=R/262;
   g.save(); g.translate(f.x,f.y); g.scale(1,.34); g.globalAlpha=fade;
   g.save(); g.rotate(rot); g.scale(sc,sc); g.drawImage(sprRuneO(),-310,-310); g.restore();
   g.save(); g.rotate(-rot*1.5); g.scale(sc,sc); g.drawImage(sprRuneI(),-280,-280); g.restore();
   if(f.t<.25){ g.globalAlpha=(1-f.t/.25); g.scale(sc*1.1,sc*1.1); g.drawImage(sprRuneO(),-310,-310); }
   g.restore(); g.globalAlpha=1; }
  else if(f.type==='cwave'){ const r=SK_C.r*(.3+1.1*k); g.strokeStyle=rgba('#e0b8ff',.85*(1-k)); g.lineWidth=9*(1-k)+1; g.beginPath(); g.ellipse(f.x,f.y,r,r*.34,0,0,TAU); g.stroke(); }
  else if(f.type==='vring'){ const grow=Math.min(1,f.t/.28), r=f.r*(.12+.9*(1-Math.pow(1-grow,2))), fade=k<.45?1:Math.max(0,(1-k)/.55);
   g.save(); g.translate(f.x,f.y); g.scale(1,.32); g.globalAlpha=fade; const sc=r/240; g.scale(sc,sc); g.drawImage(sprFRing(),-300,-300); g.restore(); g.globalAlpha=1;
   const N=f.n?18:28; for(let i=0;i<N;i++){ const an=i*TAU/N, fx=f.x+Math.cos(an)*r, fy=f.y+Math.sin(an)*r*.32, h=(f.n?34:62)*fade*(.6+.4*Math.sin(i*2.7+G.t*22)), w=8;
    const fg=g.createLinearGradient(fx,fy,fx,fy-h); fg.addColorStop(0,rgba('#fff0b0',.85*fade)); fg.addColorStop(.4,rgba('#ffb347',.75*fade)); fg.addColorStop(1,rgba('#ff3a10',0));
    g.fillStyle=fg; g.beginPath(); g.moveTo(fx-w,fy); g.quadraticCurveTo(fx-w*.6,fy-h*.5,fx+Math.sin(G.t*14+i)*3,fy-h); g.quadraticCurveTo(fx+w*.6,fy-h*.5,fx+w,fy); g.closePath(); g.fill(); } }
  else if(f.type==='xcharge'){ drawGlow(g,f.x,f.y-30,80*(1-k*.5),'#35afff',.85*(1-k)); g.strokeStyle=rgba('#c7f2ff',.85*(1-k)); g.lineWidth=3; g.beginPath(); g.ellipse(f.x,f.y,30+k*50,(30+k*50)*.3,0,0,TAU); g.stroke(); }
  else if(f.type==='xtrail'){ drawDashStreak(g,f.sx,f.sy,f.ex,f.ey,Math.pow(1-k,1.4)); }
 }
 const D=S.dash; if(D) drawDashStreak(g,D.sx,D.sy,P.x,P.y,1);
 if(S.ghosts.length){ const spr=skGhostSprite(); for(const gh of S.ghosts){ const a=.6*(1-gh.t/.32), s=depthScale(gh.y); g.save(); g.translate(gh.x,gh.y); g.scale(gh.dir*s,s); g.globalAlpha=a; g.drawImage(spr,-80,-180); g.restore(); } g.globalAlpha=1; }
 if(D) skAura(g,P,1);
 // phoenix wings behind the prince
 const V=S.leap; if(V||S.wingFade>0){ if(V) S.wingFade=.35; else S.wingFade-=1/60;
  const t=V?V.t:1.2, a=V?Math.min(1,t/.16):Math.max(0,S.wingFade/.35), flap=Math.sin(G.t*14)*(V&&t<.76?1:.3), cy=P.y-(P.lift||0)-46*depthScale(P.y)*WS/1.2;
  const sc=depthScale(P.y)*(V?.6+.4*Math.min(1,t/.25):1)*.66, ws=sprWing();
  drawGlow(g,P.x,cy,190*sc/.66,'#ff7028',.4*a);
  for(const sd of [1,-1]) skSpr(g,ws,P.x,cy,50,270,sd*sc,sc,a,-sd*flap*.3);
  g.globalAlpha=1; drawGlow(g,P.x,cy,50,'#fff3c0',.6*a); }
 if(S.bless>0&&!P.dead){ const p=.5+.5*Math.sin(G.t*6), a=Math.min(1,S.bless/1.2); g.strokeStyle=rgba('#d29bff',(.4+.25*p)*a); g.lineWidth=3; g.beginPath(); g.ellipse(P.x,P.y,32+p*5,(32+p*5)*.32,0,0,TAU); g.stroke(); }
 g.restore();
}
function skAura(g,P,a){ const s=(hgt(P.def)*depthScale(P.y)+40)/170, fl=.9+.1*Math.sin(G.t*40); skSpr(g,sprAura(),P.x,P.y-(P.lift||0),120,250,P.dir*s,s*fl,a); g.globalAlpha=1; }
function drawDashStreak(g,sx,sy,ex,ey,a){
 const dx=ex-sx, dy=ey-sy, L=Math.hypot(dx,dy); if(L<8) return; const an=Math.atan2(dy,dx);
 skSpr(g,sprStreak(),sx,sy-34,20,90,(L+70)/600,.62,a,an); g.globalAlpha=1;
}
// air layer: drawn over the units (crescents, hit flashes, crown, bursts, pillar, phoenix)
function skDrawAir(g){
 const S=G&&G.sk; if(!S) return; const P=G.prince;
 g.save(); g.globalCompositeOperation='lighter';
 const cs=sprCres();
 for(const w of S.waves){ if(!w.launched) continue; const a=w.d>SK_Z.range-110?Math.max(0,(SK_Z.range-w.d)/110):Math.min(1,w.t/.04), s=depthScale(w.y)*.62*(.82+.18*Math.min(1,w.d/90)), y=w.y-56;
  drawGlow(g,w.x+w.dir*40,y,110*s/.62,'#ffc247',.3*a);
  for(let i=1;i>=0;i--) skSpr(g,cs,w.x-w.dir*i*56,y,190,190,w.dir*s*(1-i*.08),s*(1-i*.08),a*[.9,.16][i]);
  g.globalAlpha=1; }
 for(const f of S.fx){ const k=f.t/f.dur;
  if(f.type==='zcharge'){ drawGlow(g,f.x,f.y,70*(1-k*.4),'#fff1b8',.95*(1-k)); drawStar4(g,f.x,f.y,40*(1-k*.5),.95*(1-k),'#ffffff'); }
  else if(f.type==='zstar'){ const c=f.col||'#ffe27a', s=.32+.42*Math.sqrt(k); skSpr(g,sprHit(c),f.x,f.y,110,110,s,s,Math.pow(1-k,.8),k*.9); g.globalAlpha=1; }
  else if(f.type==='xburst'){ const s=(.45+.65*Math.sqrt(k))*depthScale(f.y), dir=f.dir||1; skSpr(g,sprXBurst(),f.x,f.y-34,130,170,dir*s,s,Math.pow(1-k,.7)); g.globalAlpha=1;
   const r=SK_X.endR*(.3+1*k); g.strokeStyle=rgba('#c7f2ff',.9*(1-k)); g.lineWidth=6*(1-k)+1; g.beginPath(); g.ellipse(f.x,f.y,r,r*.34,0,0,TAU); g.stroke(); }
  else if(f.type==='cpillar'){ const sx=(.75-k*.45), al=k<.15?k/.15:(1-k)/.85; skSpr(g,sprPillar(),f.x,f.y+6,100,690,sx,.66,Math.max(0,al)); g.globalAlpha=1; }
  else if(f.type==='vflash'){ drawGlow(g,f.x,f.y-20,(f.n?120:220)*(.6+.4*k),'#ffb347',(f.n?.45:.7)*(1-k)); drawGlow(g,f.x,f.y-20,(f.n?40:80),'#ffffff',(f.n?.5:.85)*(1-k)); }
  else if(f.type==='vblast'){ const s=(.55+.55*Math.sqrt(k))*depthScale(f.y); skSpr(g,sprBlast(),f.x,f.y,260,330,s,s*(1+.15*k),.8*Math.pow(1-k,1.3)); g.globalAlpha=1; }
  else if(f.type==='vbird'){ const ease=1-Math.pow(1-k,2), a=k<.2?k/.2:(1-k)/.8; skSpr(g,sprPhoenix(),f.x,f.y-70-ease*190,280,300,(.42+.38*ease)*depthScale(f.y),(.42+.38*ease)*depthScale(f.y),Math.max(0,a)); g.globalAlpha=1; }
 }
 if(S.dash) skAura(g,P,.35);
 // crown above the prince (cast) + small crown while the blessing lasts
 g.globalCompositeOperation='source-over';
 const hy=P.y-(P.lift||0)-hgt(P.def)*depthScale(P.y)-26;
 for(const f of S.fx) if(f.type==='ccrown'){ const s=f.t<.22?1-Math.pow(1-f.t/.22,3):1, rise=f.t>1.3?(f.t-1.3)*90:0, a=f.t>1.3?Math.max(0,1-(f.t-1.3)/.6):1, cs2=.5*s*(1+.06*Math.max(0,1-f.t/.3));
  skSpr(g,sprCrown(),P.x,hy-44-rise-Math.sin(f.t*4)*3,150,178,cs2,cs2,a); g.globalAlpha=1;
  g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<6;i++){ const an=G.t*2+i*TAU/6; drawStar4(g,P.x+Math.cos(an)*62,hy-48-rise+Math.sin(an)*18,8+4*Math.sin(G.t*9+i),a*.9,'#f4d7ff'); } g.restore(); }
 if(S.bless>0&&!P.dead&&!S.fx.some(f=>f.type==='ccrown')) drawCrown(g,P.x,hy-6+Math.sin(G.t*3)*2,.42,Math.min(1,S.bless/1.2)*(.75+.25*Math.sin(G.t*5)),true);
 g.restore();
}
function skDim(t,a){ const S=G.sk; if(S.dim>0&&S.dimA>a) return; S.dim=S.dimT=t; S.dimA=a; }

/* ================= skills: HUD (Z X C V slots) ================= */
const SK_ICON={};
function skIcon(i,size){
 if(typeof SK_ART!=='undefined'&&SK_ART[i]) return SK_ART[i];   // v0.7.1: art-book icons
 const key=i+'|'+size; if(SK_ICON[key]) return SK_ICON[key];
 const c=document.createElement('canvas'); c.width=c.height=size; const g=c.getContext('2d'), s=size/96, d=SK[i];
 g.scale(s,s);
 const bg=g.createRadialGradient(48,44,6,48,48,62); bg.addColorStop(0,rgba(d.col,.55)); bg.addColorStop(.6,'rgba(30,14,10,.9)'); bg.addColorStop(1,'#0c0606'); g.fillStyle=bg; rr(g,2,2,92,92,14); g.fill();
 g.globalCompositeOperation='lighter';
 if(i===0){ drawGlow(g,52,48,46,d.col,.7); g.save(); g.translate(40,50); g.rotate(-.5); const gr=g.createLinearGradient(-10,0,34,0); gr.addColorStop(0,rgba(d.col,0)); gr.addColorStop(.6,rgba(d.col,.95)); gr.addColorStop(1,'#ffffff'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,34,-1.25,1.25); g.arc(-14,0,31,1.18,-1.18,true); g.closePath(); g.fill(); g.restore();
  for(const [x,y,r] of [[70,24,6],[24,70,4],[76,62,3.4]]) drawStar4(g,x,y,r*1.6,.9,'#fff1b8'); }
 else if(i===1){ drawGlow(g,50,50,46,d.col,.7); for(let k=0;k<3;k++){ g.fillStyle=rgba(k?d.col:'#e8fbff',k?.8-k*.2:.95); g.beginPath(); g.moveTo(20+k*-8,30+k*4); g.lineTo(62-k*10,48); g.lineTo(20+k*-8,66-k*4); g.lineTo(34-k*8,48); g.closePath(); g.fill(); }
  g.fillStyle='#ffffff'; g.beginPath(); g.moveTo(52,34); g.lineTo(82,48); g.lineTo(52,62); g.lineTo(60,48); g.closePath(); g.fill(); g.strokeStyle=rgba(d.col2,.9); g.lineWidth=2; for(const y of [30,48,66]) line(g,8,y,24,y); }
 else if(i===2){ drawGlow(g,48,56,48,d.col,.75); g.strokeStyle=rgba('#e0b8ff',.95); g.lineWidth=2.4; g.beginPath(); g.ellipse(48,70,34,10,0,0,TAU); g.stroke(); g.beginPath(); g.ellipse(48,70,22,6,0,0,TAU); g.stroke(); g.globalCompositeOperation='source-over'; drawCrown(g,48,46,.85,1,false); }
 else { g.globalCompositeOperation='source-over'; g.save(); g.beginPath(); rr(g,2,2,92,92,14); g.clip(); drawPhoenix(g,48,52,.36,1); g.restore(); }
 g.globalCompositeOperation='source-over'; g.strokeStyle=d.col; g.lineWidth=3; rr(g,3.5,3.5,89,89,13); g.stroke();
 return SK_ICON[key]=c.toDataURL();
}
let SKB_KEY='';
function skHud(rebuild){
 const bar=$('skBar'); if(!bar) return;
 const on=MODE==='battle'&&skOn()&&!SIM; bar.style.display=on?'flex':'none'; if(!on){ SKB_KEY=''; return; }
 if(rebuild||!bar.children.length){ bar.innerHTML=SK.map((d,i)=>`<div class="sk" data-n="${i}" style="--c:${d.col}"><img src="${skIcon(i,96)}" alt=""><i class="cdv"></i><b class="cdn"></b><kbd>${d.k}</kbd><span class="lk"></span></div>`).join('');
  for(const el of bar.children) el.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); audInit(); skCast(+el.dataset.n); }); SKB_KEY=''; }
 const S=G.sk; if(!S) return; const n=skCount(G.s); let key='';
 for(let i=0;i<4;i++) key+=(i<n?1:0)+':'+Math.ceil(S.cd[i]*10)+':'+(S.flash[i]>0?1:0)+'|';
 if(key===SKB_KEY) return; SKB_KEY=key;
 [...bar.children].forEach((el,i)=>{ const lock=i>=n, cd=S.cd[i], max=SK[i].cd*G.tr.cd;
  el.classList.toggle('lock',lock); el.classList.toggle('ready',!lock&&cd<=0); el.classList.toggle('fl',S.flash[i]>0);
  el.style.setProperty('--p',lock?100:Math.round(cd/max*100));
  el.querySelector('.cdn').textContent=!lock&&cd>0?(cd<1?cd.toFixed(1):Math.ceil(cd)):'';
  el.querySelector('.lk').textContent=lock?L('skFrom',SK[i].from):''; });
}

/* ================= skills: "new skill learned" notice ================= */
let SKL_Q=[], SKL_T=null;
function skLearnCheck(){
 if(SIM||!skOn()) return; const n=skCount(G.s), seen=SAVE.skSeen||0; if(n<=seen) return;
 for(let i=seen;i<n;i++) SKL_Q.push(i); SAVE.skSeen=n; persist(); if(!SKL_T) skLearnNext();
}
function skLearnHide(){ SKL_Q.length=0; if(SKL_T){ clearTimeout(SKL_T); SKL_T=null; } const el=$('skLearn'); if(el) el.classList.remove('on'); }
function skLearnNext(){
 const el=$('skLearn'); if(!el) return; const i=SKL_Q.shift(); if(i==null){ el.classList.remove('on'); SKL_T=null; return; }
 el.innerHTML=`<div class="crownT">♛</div><h4>${L('skLearn')}</h4><div class="row1"><img src="${skIcon(i,96)}" alt=""><div><b style="color:${SK[i].col}">${L('sk_'+SK[i].k)}</b><small>${L('skd_'+SK[i].k)}</small><em>${L('skKey',SK[i].k)}</em></div></div>`;
 el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); SFX.skLearn();
 SKL_T=setTimeout(()=>{ el.classList.remove('on'); SKL_T=setTimeout(skLearnNext,350); },2900);
}

/* ================= bot use of skills (sims, ?bot=1) ================= */
function skBot(){
 if(!skOn()||!G.sk) return; const P=G.prince, S=G.sk; if(P.dead||skBusy()) return; const n=skCount(G.s);
 const ahead=G.enemies.filter(e=>{ const dx=(e.x-P.x)*P.dir; return dx>-10&&dx<SK_Z.range-40&&Math.abs(e.y-P.y)<70; }).length;
 const near=r=>foesInEllipse(P,P.x,P.y,r,false);
 if(n>3&&S.cd[3]<=0&&(near(SK_V.r*.8).length>=4||near(200).some(e=>e.boss||e.rival))){ skCast(3); return; }
 if(n>2&&S.cd[2]<=0&&near(SK_C.r*.8).length>=3){ skCast(2); return; }
 if(S.cd[0]<=0&&ahead>=2){ skCast(0); return; }
 if(n>1&&S.cd[1]<=0&&P.hp<P.mhp*.35&&near(120).length>=2){ const d=P.dir; P.dir=-1; skCast(1); P.dir=d; }
}

/* ================= daily boon: type today's date (YYMMDD), once a day, 20 real minutes ================= */
const DAILY_MS=20*60*1000;
function ymd(d){ d=d||new Date(); return String(d.getFullYear()%100).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0'); }
function dailyBoon(){
 if(SIM){ const q=Q.get('daily'); return q==='atk'||q==='def'?{k:q,p:.15}:null; }
 const d=SAVE.daily; if(d&&d.until>Date.now()) return {k:d.kind,p:d.pct/100,left:(d.until-Date.now())/1000};
 return null;
}
function dailyClaim(code,kind){
 const t=ymd(); const d=SAVE.daily||(SAVE.daily={last:'',streak:0,until:0,kind:'atk',pct:15});
 if(d.last===t) return {ok:false,msg:L('dailyDone')};
 if(String(code||'').replace(/\D/g,'')!==t) return {ok:false,msg:L('dailyWrong')};
 const y=new Date(); y.setDate(y.getDate()-1);
 d.streak=d.last===ymd(y)?(d.streak||0)+1:1; d.last=t; d.kind=kind==='def'?'def':'atk'; d.pct=d.streak>=7?20:15; d.until=Date.now()+DAILY_MS; persist();
 return {ok:true};
}
let DAILY_OPEN=false, dailyPick='atk', dailyTimer=null;
function goDaily(){ DAILY_OPEN=true; buildDaily(); $('dailyOv').classList.add('on'); setTimeout(()=>{ const i=$('dailyIn'); if(i) i.focus(); },50); clearInterval(dailyTimer); dailyTimer=setInterval(()=>{ if(DAILY_OPEN) buildDaily(true); },1000); }
function closeDaily(){ DAILY_OPEN=false; $('dailyOv').classList.remove('on'); clearInterval(dailyTimer); const b=$('tDaily'); if(b) b.classList.toggle('glow',!(SAVE.daily&&SAVE.daily.last===ymd())); }
function buildDaily(tick){
 const d=SAVE.daily, b=dailyBoon(), done=d&&d.last===ymd();
 const left=b&&b.left!=null?`${Math.floor(b.left/60)}:${String(Math.floor(b.left%60)).padStart(2,'0')}`:'';
 const st=$('dailyState'); if(st) st.innerHTML=b?L('dailyActive',L(b.k==='def'?'dailyDef':'dailyAtk',Math.round(b.p*100)),left):(done?L('dailyUsed'):'');
 if(tick) return;
 const streak=d?d.streak||0:0;
 $('dailyBody').innerHTML=`<p>${L('dailyPrompt')}</p><p class="ex">${L('dailyEx',ymd())}</p>
  <div class="pick"><button class="btn sm${dailyPick==='atk'?' on':''}" data-k="atk">⚔ ${L('dailyAtk',streak>=6?20:15)}</button><button class="btn sm${dailyPick==='def'?' on':''}" data-k="def">⛨ ${L('dailyDef',streak>=6?20:15)}</button></div>
  <div class="inRow"><input id="dailyIn" type="text" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="YYMMDD"${done?' disabled':''}><button class="btn sm gold" id="dailyGo"${done?' disabled':''}>${L('dailyClaim')}</button></div>
  <div id="dailyMsg"></div><div id="dailyState"></div><p class="note">${L('dailyNote',streak)}</p>`;
 $('dailyBody').querySelectorAll('.pick button').forEach(btn=>btn.onclick=()=>{ dailyPick=btn.dataset.k; SFX.click(); buildDaily(); });
 const go=()=>{ const r=dailyClaim($('dailyIn').value,dailyPick); if(r.ok){ SFX.boxOpen(); buildDaily(); $('dailyMsg').textContent=L('dailyOk'); } else { SFX.deny(); $('dailyMsg').textContent=r.msg; } };
 $('dailyGo').onclick=go; $('dailyIn').onkeydown=e=>{ e.stopPropagation(); if(e.key==='Enter') go(); if(e.key==='Escape') closeDaily(); };
 buildDaily(true);
}

/* ================= prince stats panel (S) ================= */
let STATS_OPEN=false;
function statsCtx(){
 if(G&&(MODE==='battle'||MODE==='result')) return {dk:G.dk,s:G.s,live:true};
 const dk=SAVE.diff; let s=(MODE==='brief'&&typeof briefS!=='undefined'&&briefS)||(MODE==='map'&&typeof mapSel!=='undefined'&&mapSel)||PR(dk).unlocked||1;
 return {dk,s:Math.min(40,s),live:false};
}
function princeStats(){
 const c=statsCtx(), up=upEff(c.dk), P=c.live?G.prince:null;
 const T=trFor(c.dk), mhp=P?P.mhp:Math.round(Math.round(480*(1+.15*up.vigor)*(1+c.s*.02))*T.will), hp=P?P.hp:mhp, atk=P?P.dmg:26*(1+.12*up.blade)*(1+c.s*.025)*T.edge;
 const db=dailyBoon(), bless=c.live&&G.sk&&G.sk.bless>0;
 const crit=c.live&&G.buffs.crit>0?100:(12+2*(up.fang||0));
 const atkM=(bless?1+SK_C.atk:1)*(db&&db.k==='atk'?1+db.p:1)*(c.live&&G.buffs.fury>0?1.2:1);
 const defT=1-(1-.2)*T.ward*(db&&db.k==='def'?1-db.p:1)*(c.live&&G.buffs.guard>0?.8:1);
 const spd=178*(c.live&&G.buffs.gale>0?2:1), heal=HEAL_PER_G*(1+.15*up.mend);
 const surgeM=(itemOn('sunCrown')?1.15:1)*(1+.03*(up.might||0));
 return {c,mhp,hp,atk,atkM,crit,defT,spd,heal,surgeM,db,bless,up};
}
function goStats(){ STATS_OPEN=true; buildStats(); $('statsOv').classList.add('on'); SFX.click(); }
function closeStats(){ STATS_OPEN=false; $('statsOv').classList.remove('on'); }
function buildStats(){
 const s=princeStats(), c=s.c, pct=v=>Math.round(v*100)+'%';
 const row=(k,v,n)=>`<tr><th>${L(k)}</th><td>${v}</td><td class="n">${n||''}</td></tr>`;
 const atkTxt=Math.round(s.atk)+(s.atkM>1.001?` <span class="up">→ ${Math.round(s.atk*s.atkM)}</span>`:'');
 let html=`<div class="ctx">${L('st_ctx',L('diff_'+c.dk),c.s)}${c.live?' · '+L('st_live'):''}</div><table class="stT">`
  +row('st_hp',`${Math.round(s.hp)} / ${s.mhp}`,L('st_hpN',s.up.vigor))
  +row('st_atk',atkTxt,L('st_atkN'))
  +row('st_crit',s.crit+'%',L('st_critN'))
  +row('st_def',pct(s.defT),L('st_defN'))
  +row('st_spd',Math.round(s.spd),L('st_spdN'))
  +row('st_heal',L('st_healV',+s.heal.toFixed(1)),L('st_healN'))
  +row('st_surge','×'+s.surgeM.toFixed(2),L('st_surgeN'))+'</table>';
 const bf=[]; if(s.db) bf.push(L(s.db.k==='def'?'dailyDef':'dailyAtk',Math.round(s.db.p*100))+(s.db.left!=null?` (${Math.ceil(s.db.left/60)}${L('st_min')})`:'')); if(s.bless) bf.push(L('sk_C')+' +50%');
 if(c.live) for(const k of ['fury','guard','crit','gale']) if(G.buffs[k]>0) bf.push(L('bf_'+k));
 html+=`<h5>${L('st_buffs')}</h5><p>${bf.length?bf.join('  ·  '):L('st_none')}</p>`;
 const n=isX(c.dk)?skCount(c.s,c.dk):0;
 html+=`<h5>${L('st_skills')}</h5>`+(!isX(c.dk)?`<p>${L('st_skX')}</p>`:`<div class="stSk">`+SK.map((d,i)=>`<div class="${i<n?'':'off'}"><img src="${skIcon(i,64)}" alt=""><b style="color:${d.col}">${d.k} · ${L('sk_'+d.k)}</b><small>${L('skd_'+d.k)}</small><em>${i<n?L('st_cd',+(d.cd*trFor(c.dk).cd).toFixed(1)):L('skFrom',d.from)}</em></div>`).join('')+`</div>`);
 $('statsBody').innerHTML=html;
}
