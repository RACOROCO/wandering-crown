// WANDERING PRINCE — v0.8.0 art of the Army of Death (Impossible): 12 soldiers, 2 minions, 4 chapter bosses, the Death Archfiend
// Every body is a paper-puppet: each part is painted once (faceted, low-poly shading like the operator's boss art book) and then only moved.
// Loaded after skills.js (uses skBake / skCan / skRng / skSpr) and before game.js.
'use strict';

/* ================= palette & painting helpers ================= */
const DC={ob:'#1d1826',ob2:'#2b2438',ob3:'#3b324c',ob4:'#54476c',bone:'#cfc4ae',bone2:'#8f846f',iron:'#4a4658',gold:'#d9a94c',gold2:'#8a6424',ivory:'#e6dfd0',linen:'#7d7488',soul:'#a64dff',soul2:'#dcb0ff',hell:'#ff3b24',hell2:'#ff9a6a',mag:'#ff4ad0',mag2:'#ffb8f0',eclipse:'#e8e7ff',giant:'#766b83',skin:'#6f6880'};
function poly(g,a,c){ if(c) g.fillStyle=c; g.beginPath(); g.moveTo(a[0],a[1]); for(let i=2;i<a.length;i+=2) g.lineTo(a[i],a[i+1]); g.closePath(); g.fill(); }
function polyS(g,a,c,w){ g.strokeStyle=c; g.lineWidth=w; g.lineJoin='round'; g.beginPath(); g.moveTo(a[0],a[1]); for(let i=2;i<a.length;i+=2) g.lineTo(a[i],a[i+1]); g.closePath(); g.stroke(); }
// black armour catches a violet-grey light instead of washing out to white (like the art book); bone, gold and cloth keep the normal shading
const DKS={};
function dkShade(col,f){ if(f<=0) return shade(col,f*1.12); const k=col+f; if(DKS[k]) return DKS[k]; const n=parseInt(col.slice(1),16), r=n>>16, gg=(n>>8)&255, b=n&255, lum=r*.3+gg*.59+b*.11; if(lum>104) return DKS[k]=shade(col,f*.8); const q=f*.62, m=(v,h)=>Math.round(v+(h-v)*q); return DKS[k]=`rgb(${m(r,150)},${m(gg,134)},${m(b,186)})`; }
// faceted plate: a fan of triangles around (cx,cy), each shaded by the way it faces (light from the upper left), with a thin rim light
function fac(g,a,cx,cy,col,amt,rim){
 amt=amt==null?.3:amt; const n=a.length/2; poly(g,a,col);
 for(let i=0;i<n;i++){ const x0=a[i*2],y0=a[i*2+1],j=(i+1)%n,x1=a[j*2],y1=a[j*2+1]; let mx=(x0+x1)/2-cx,my=(y0+y1)/2-cy; const l=Math.hypot(mx,my)||1; mx/=l; my/=l;
  const d=mx*-.42+my*-.9, f=Math.round((d*amt+((i*37)%7-3)*.018)*25)/25; poly(g,[cx,cy,x0,y0,x1,y1],dkShade(col,Math.max(-.85,Math.min(.85,f)))); }
 if(rim) polyS(g,a,rim,.6);
}
function glowDot(g,x,y,r,col,a){ g.save(); g.globalCompositeOperation='lighter'; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,`rgba(255,255,255,${a==null?1:a})`); gr.addColorStop(.28,rgba(col,(a==null?1:a)*.9)); gr.addColorStop(1,rgba(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); g.restore(); }
// angry slit eye with a glow
function eye(g,x,y,s,col,rot){ glowDot(g,x,y,s*2.6,col,.75); g.save(); g.translate(x,y); g.rotate(rot||0); poly(g,[-s,-s*.25,s*1.1,-s*.05,s*.4,s*.5,-s*.6,s*.35],col); poly(g,[-s*.5,-s*.1,s*.7,0,s*.2,s*.25],'#ffffff'); g.restore(); }
function crackL(g,a,col,w){ g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round'; g.lineJoin='round'; for(const [k,al] of [[3.4,.22],[1.6,.6],[.6,1]]){ g.strokeStyle=k<1?`rgba(255,240,255,${al})`:rgba(col,al); g.lineWidth=w*k; g.beginPath(); g.moveTo(a[0],a[1]); for(let i=2;i<a.length;i+=2) g.lineTo(a[i],a[i+1]); g.stroke(); } g.restore(); }
// light that climbs from below (the soul fire the army stands in)
function underLight(g,x,y,w,h,col,a){ g.save(); g.globalCompositeOperation='source-atop'; const gr=g.createLinearGradient(0,y+h,0,y+h*.35); gr.addColorStop(0,rgba(col,a)); gr.addColorStop(1,rgba(col,0)); g.fillStyle=gr; g.fillRect(x,y,w,h); g.restore(); }
function chainL(g,x0,y0,x1,y1,sag,col,s){ const n=Math.max(3,Math.round(Math.hypot(x1-x0,y1-y0)/(s*2.1))); for(let i=0;i<=n;i++){ const k=i/n, x=x0+(x1-x0)*k, y=y0+(y1-y0)*k+Math.sin(k*Math.PI)*sag; g.save(); g.translate(x,y); g.rotate(Math.atan2(y1-y0,x1-x0)+(i%2?1.2:0)); g.strokeStyle=col; g.lineWidth=s*.42; g.beginPath(); g.ellipse(0,0,s*1.15,s*.62,0,0,TAU); g.stroke(); g.restore(); } }

/* ================= puppet parts ================= */
const DKP={}; let DKK=3;
function dkP(g,key,x0,y0,w,h,fn){ let c=DKP[key]; if(!c){ const k=DKK; c=DKP[key]=skCan(Math.ceil(w*k),Math.ceil(h*k)); const q=c.getContext('2d'); q.scale(k,k); q.translate(-x0,-y0); q.lineJoin='round'; fn(q); if(typeof pbLit==='function') c=DKP[key]=pbLit(c,k,{env:PB_NEUTRAL(),flip:true,b:.6,a:.8}); } g.drawImage(c,x0,y0,w,h); }   // v0.9.0: every part is lit once
// draw a part turned around a joint
function dkJ(g,x,y,rot,fn,sx,sy){ g.save(); g.translate(x,y); if(rot) g.rotate(rot); if(sx) g.scale(sx,sy||sx); fn(g); g.restore(); }

/* ================= flames & auras ================= */
// angular flame tongue, foot at 60,190
function sprFlame(col,v){ return skBake('flm'+col+v,120,200,g=>{ const r=skRng(31+v*17); g.globalCompositeOperation='lighter';
 const S=[[[60,192, 26,150, 36,112, 18,78, 44,92, 40,40, 66,8, 70,58, 92,46, 84,96, 104,88, 92,150],[60,190, 42,152, 50,118, 44,96, 60,104, 62,52, 74,100, 84,110, 76,152]],
  [[60,192, 30,158, 20,116, 42,124, 30,66, 58,84, 78,14, 76,76, 102,70, 86,120, 98,150],[60,190, 44,156, 44,124, 58,120, 72,66, 72,118, 82,128, 78,156]],
  [[60,192, 24,154, 40,130, 24,96, 50,104, 56,26, 74,80, 90,40, 88,104, 106,116, 90,156],[60,190, 44,158, 54,130, 50,112, 62,112, 66,70, 78,120, 80,158]]][v%3];
 let gr=g.createLinearGradient(0,192,0,10); gr.addColorStop(0,rgba(col,.85)); gr.addColorStop(.5,rgba(col,.62)); gr.addColorStop(1,rgba(col,.06)); poly(g,S[0],gr);
 gr=g.createLinearGradient(0,192,0,50); gr.addColorStop(0,'rgba(255,225,255,.4)'); gr.addColorStop(.6,rgba(col,.45)); gr.addColorStop(1,rgba(col,0)); poly(g,S[1],gr);
 for(let i=0;i<9;i++){ const x=30+r()*62,y=14+r()*130,s=1.6+r()*4; poly(g,[x,y-s*1.6,x+s*.7,y,x,y+s,x-s*.7,y],rgba(col,.75)); }
},[[9,.6],[3,.3]]); }
// n tongues licking up along a base line of half-width w; h = height in local units
function dkFlames(g,x,y,w,h,col,t,n,a){ g.save(); g.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){ const u=n>1?i/(n-1)*2-1:0, q=((t*(.9+(i%3)*.17)+i*.37)%1+1)%1, al=Math.sin(q*Math.PI)*(a==null?1:a), hh=h*(.55+.55*q)*(1-.35*Math.abs(u)), s=hh/190; if(al<.03) continue;
  skSpr(g,sprFlame(col,i%3),x+u*w+Math.sin(t*2+i*2.1)*w*.06,y+2,60,190,s*(i%2?-1:1)*1.05,s,al*.8); }
 g.restore(); }
// soft coloured light behind a figure so black armour reads on the field
function dkHalo(g,x,y,r,col,a){ g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,x,y,r,col,a); g.restore(); }
function drawGlowA(g,x,y,r,col,a){ const k=g.globalAlpha; g.globalAlpha=k*a; g.drawImage(sprSoft(col),x-r,y-r,r*2,r*2); g.globalAlpha=k; }
function sprSoft(col){ return skBake('soft'+col,96,96,g=>{ const gr=g.createRadialGradient(48,48,0,48,48,48); gr.addColorStop(0,rgba(col,.9)); gr.addColorStop(.45,rgba(col,.38)); gr.addColorStop(1,rgba(col,0)); g.fillStyle=gr; g.fillRect(0,0,96,96); }); }

/* ================= soldiers: humanoid puppet ================= */
const DKW={   // weapons, hand at 0,0, pointing right
 spear(g){ dkP(g,'w_spear',-18,-9,74,18,q=>{ q.strokeStyle='#2a2230'; q.lineWidth=2.6; line(q,-16,0,42,0); q.strokeStyle='#6a5c7c'; q.lineWidth=.8; line(q,-16,-.7,42,-.7); q.fillStyle=DC.linen; q.fillRect(30,-2,6,4); poly(q,[36,1,33,8,38,3],DC.linen); fac(q,[40,-4,47,-2.6,54,0,47,2.6,40,4,43,0],45,0,'#9a8fb0',.4); glowDot(q,48,0,8,DC.soul,.8); }); },
 hammer(g){ dkP(g,'w_hammer',-6,-13,38,26,q=>{ q.strokeStyle='#2e2432'; q.lineWidth=3; line(q,-5,0,18,0); fac(q,[14,-9,26,-9,30,-5,30,5,26,9,14,9],22,0,'#6e6880',.35,'#1a1422'); q.strokeStyle='#38304a'; q.lineWidth=1.4; line(q,22,-5,22,5); line(q,18.5,-1.5,25.5,-1.5); }); },
 cleaver(g){ dkP(g,'w_cleaver',-6,-9,34,18,q=>{ q.strokeStyle='#4a2a3a'; q.lineWidth=2.8; line(q,-5,0,5,0); fac(q,[4,-2,8,-7,24,-6,27,1,20,3.5,5,3],15,-1,'#8d86a0',.45,'#1a1422'); poly(q,[6,3,20,3.4,27,1,21,1.4,7,1.6],'#e6d8f4'); q.fillStyle='#1a1422'; circ(q,22,-3,1.3); }); },
 lance(g){ dkP(g,'w_lance',-14,-9,84,18,q=>{ q.strokeStyle='#2a2230'; q.lineWidth=3; line(q,-12,0,10,0); fac(q,[6,-6,10,0,6,6,58,1,68,0,58,-1],22,0,'#574b70',.4,'#1a1422'); crackL(q,[14,0,60,0],DC.soul,.8); }); },
 staff(g,p){ dkP(g,'w_bell',-14,-15,52,30,q=>{ q.strokeStyle='#2a2030'; q.lineWidth=2.6; line(q,-12,0,28,0); q.strokeStyle=DC.gold; q.lineWidth=2; q.beginPath(); q.arc(30,0,6,-2.4,1.6); q.stroke(); });
  g.save(); g.translate(31,6); g.rotate(1.45+Math.sin((p.glow||0)*18)*.5*(p.glow||0)); dkP(g,'w_bellb',-7,-3,14,18,q=>{ fac(q,[-2,-2,2,-2,4,5,6.4,11,-6.4,11,-4,5],0,5,DC.gold,.45,'#3a2408'); q.fillStyle='#2a1808'; q.fillRect(-1,11,2,3); }); g.restore();
  if(p.glow>.05){ g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,31,8,18+10*p.glow,DC.soul,.9*p.glow); g.restore(); } },
 scythe(g){ dkP(g,'w_scy',-20,-34,72,46,q=>{ q.strokeStyle='#241c2c'; q.lineWidth=2.8; line(q,-18,0,40,0); q.strokeStyle='#6a5c7c'; q.lineWidth=.8; line(q,-18,-.8,40,-.8); fac(q,[36,3,44,2,46,-6,40,-18,26,-27,6,-31,22,-20,32,-8],36,-14,'#a59cb8',.4,'#1a1422'); crackL(q,[42,-8,34,-20,14,-29],DC.soul,.7); }); },
 great(g,p,L){ const c=(L&&L.fire)||DC.soul; dkP(g,'w_great'+c,-14,-12,80,24,q=>{ q.strokeStyle='#30242e'; q.lineWidth=3.6; line(q,-11,0,4,0); fac(q,[2,-9,6,-9,8,-2,8,2,6,9,2,9],5,0,DC.gold,.45,'#3a2408'); fac(q,[7,-4.6,50,-5.6,62,0,50,4.6,7,4],30,0,'#4a4260',.45,'#120e18'); crackL(q,[12,0,28,-.8,40,.6,54,-.2],c,.9); }); },
 halberd(g){ dkP(g,'w_halb',-26,-16,92,32,q=>{ q.strokeStyle='#241c2c'; q.lineWidth=3.4; line(q,-24,0,48,0); fac(q,[36,-3,42,-13,54,-12,50,-2],45,-8,'#8f86a6',.4,'#1a1422'); poly(q,[38,2,44,10,48,2],'#6b6280'); fac(q,[47,-3,64,0,47,3],53,0,'#b6acc8',.4); glowDot(q,56,0,8,DC.soul,.7); }); },
};
const DKT={   // torsos (y -42 … -18)
 pike(q){ fac(q,[-6,-41,6,-41,7.5,-33,5,-20,-5,-20,-7,-32],0,-31,DC.linen,.3); q.strokeStyle='#4a4258'; q.lineWidth=1.1; for(let i=0;i<6;i++) line(q,-7,-38+i*3.4,7,-40+i*3.8); fac(q,[-9,-42,-1,-43,1,-37,-8,-35],-4,-40,DC.iron,.45,'#1a1422'); glowDot(q,2,-33,5,DC.soul,.5); q.fillStyle='#2a2234'; q.fillRect(-5.5,-23,11,3); },
 coffin(q){ fac(q,[-8,-42,8,-42,9.5,-33,7,-20,-7,-20,-9,-32],0,-31,DC.iron,.42,'#15111c'); fac(q,[-11,-43,-2,-44,0,-37,-10,-34],-6,-40,'#5e5872',.4,'#15111c'); q.fillStyle=DC.gold2; q.fillRect(-7,-24,14,2.6); crackL(q,[-2,-38,0,-34,-1,-29],DC.soul,.7); },
 archer(q){ fac(q,[-6,-41,6,-41,6,-31,4,-20,-4,-20,-6,-31],0,-31,DC.ob2,.35); glowDot(q,1,-33,7,DC.soul,.85); q.strokeStyle=DC.bone; q.lineWidth=1.5; for(let i=0;i<4;i++){ q.beginPath(); q.moveTo(-4.6,-38+i*4); q.quadraticCurveTo(0,-35.4+i*4,5,-38.4+i*4); q.stroke(); } q.fillStyle='#4b3a5e'; q.fillRect(-5,-23,10,3); },
 headless(q){ fac(q,[-8,-42,8,-42,10,-34,6,-20,-6,-20,-9,-33],0,-32,DC.skin,.35,'#231c2c'); q.strokeStyle='#2a2032'; q.lineWidth=1; line(q,-5,-36,5,-28); for(let i=0;i<4;i++) line(q,-4+i*2.6,-37+i*2,-5.4+i*2.6,-33.4+i*2); fac(q,[-6,-45,6,-45,7.4,-40,-7,-40],0,-42,DC.iron,.5,'#15111c'); q.fillStyle='#4a1f3a'; q.fillRect(-7,-24,14,4); q.fillStyle=DC.bone; circ(q,3,-22,2); q.fillStyle='#1a1422'; circ(q,3.6,-22.3,.7); },
 bell(q){ fac(q,[-6,-42,6,-42,7,-32,6,-20,-6,-20,-7,-32],0,-31,DC.ob3,.35); poly(q,[-2,-42,3,-42,4,-20,-2,-20],'#8f86a0'); fac(q,[-10,-43,-2,-45,8,-44,10,-37,0,-34,-9,-36],0,-40,'#4a3e60',.4); q.fillStyle=DC.gold; q.fillRect(-6,-24,12,2); },
 thrower(q){ fac(q,[-7,-40,5,-41,7,-32,5,-20,-5,-20,-8,-30],-1,-30,'#554a66',.4); q.fillStyle='#2a2036'; q.fillRect(-6,-24,12,3.4); q.strokeStyle=DC.bone2; q.lineWidth=1.3; for(let i=0;i<3;i++) line(q,-3,-37+i*4,4,-36+i*4); },
 rider(q){ fac(q,[-7,-42,7,-42,8.5,-32,6,-20,-6,-20,-8,-32],0,-31,DC.ob3,.45,'#120e18'); fac(q,[-10,-44,0,-45,2,-37,-9,-34],-4,-40,'#4d4368',.45,'#120e18'); crackL(q,[-1,-39,2,-34,0,-28],DC.soul,.7); q.fillStyle=DC.gold2; q.fillRect(-6,-23.6,12,2.4); },
};
const DKH={   // heads around 1,-47
 pike(q){ fac(q,[-8,-50,-3,-57,5,-56,8,-49,4,-41,-7,-40],0,-48,DC.ob3,.35); fac(q,[-3,-52,5,-53,8,-47,5,-41,-1,-41],3,-47,DC.linen,.3); q.strokeStyle='#453c54'; q.lineWidth=1; line(q,-3,-49,8,-50); line(q,-2,-45,7,-44); line(q,0,-53,6,-51); eye(q,4.8,-47.4,1.9,DC.soul,.1); },
 coffin(q){ fac(q,[-6,-54,1,-57,8,-54,8.4,-42,1,-39.6,-6,-42],1,-48,'#56506a',.45,'#15111c'); q.fillStyle='#0b080f'; q.fillRect(1.6,-50.6,6.4,2.2); q.fillRect(4,-50,1.6,7); glowDot(q,5.4,-49.5,5.4,DC.soul,.95); q.fillStyle=DC.gold2; q.fillRect(-6,-54.4,14,1.6); },
 archer(q){ fac(q,[-9,-46,-6,-55,2,-59,8,-52,6,-46,4,-40,-7,-39],-1,-49,DC.ob3,.4); poly(q,[-1,-53,6,-52,7,-46,4,-41,-1,-42],'#0d0a12'); fac(q,[1,-50,6.4,-49.6,6.8,-45,4,-42,1,-43.4],4,-46,DC.bone,.3); eye(q,4.6,-47.6,1.7,DC.soul,.05); q.fillStyle='#15111c'; q.fillRect(2.4,-43.8,3.6,.8); },
 bell(q){ fac(q,[-8,-42,-7,-54,-2,-70,3,-70,8,-54,8,-42,0,-38],0,-52,DC.ob2,.45,'#120e18'); poly(q,[-1.4,-68,2.4,-68,4,-55,-2,-55],DC.gold2); poly(q,[0,-65,1.4,-65,1.4,-58,0,-58],'#1d1826'); poly(q,[-3,-54,7,-54,7.4,-44,2,-40,-3,-44],'#08060c'); eye(q,1.2,-48.4,1.6,DC.soul,.15); eye(q,5.6,-48.8,1.6,DC.soul,-.1); q.strokeStyle='rgba(180,165,200,.55)'; q.lineWidth=.7; for(let i=0;i<5;i++) line(q,-2+i*2.2,-45,-2.4+i*2.3,-38); },
 thrower(q){ fac(q,[-6,-52,1,-56,7,-52,8,-46,4,-40,-4,-41],1,-48,DC.bone,.38,'#2a2230'); poly(q,[-4,-53,-9,-61,-1,-55],'#6b6076'); poly(q,[4,-54,8,-62,7,-52],'#6b6076'); poly(q,[2,-50,7,-49.4,6,-46,2.4,-46.4],'#0b080f'); eye(q,4.6,-48,1.5,DC.soul,.1); q.fillStyle='#0b080f'; q.fillRect(2,-43.6,4.6,1.4); q.fillStyle=DC.bone; for(let i=0;i<3;i++) q.fillRect(2.6+i*1.4,-43.6,.6,1.4); },
 rider(q){ fac(q,[-6,-52,1,-57,8,-52,9,-44,2,-40,-6,-42],1,-48,DC.ob3,.5,'#120e18'); poly(q,[1,-49.6,9,-48.6,8.6,-46.6,1,-47],'#08060c'); eye(q,6,-48,1.8,DC.soul,.05); poly(q,[-4,-54,-15,-62,-2,-57],'#6a5c88'); poly(q,[1,-56,-6,-68,4,-56],'#6a5c88'); },
};
function dkLeg(g,rot,bone){ dkJ(g,0,-20,rot,g=>dkP(g,'leg'+(bone?1:0),-6,-3,16,25,q=>{ if(bone){ q.strokeStyle=DC.bone; q.lineWidth=2.4; line(q,0,0,1.4,10); line(q,1.4,10,0,18); q.fillStyle=DC.bone; circ(q,1.4,10,1.9); poly(q,[-2,17,5.5,18.4,5.5,20,-2,20],DC.bone); }
  else { fac(q,[-3.2,-1,3.2,-1,3.4,8,-2,9],0,3,DC.ob2,.35); fac(q,[-2.6,8,3.8,7,3.2,18,-1.8,18],1,12,DC.ob4,.4); poly(q,[-2.4,17,6.6,17.8,6.6,20,-2.4,20],'#15111c'); } })); }
const DKCAPE={pike:'#4a4258',coffin:'#2b2438',archer:'#3b324c',headless:'#4a1f3a',bell:null,thrower:null,rider:'#33284a'};
function drawDkHuman(g,L,p,ph,moving,o){
 o=o||{}; const v=L.v, t=o.time||0; g.save(); g.translate(p.lean||0,p.dy||0);
 if(p.spin){ let c=Math.cos(p.spin); if(Math.abs(c)<.18) c=c<0?-.18:.18; g.scale(c,1); }
 if(moving) g.translate(0,-Math.abs(Math.sin(ph))*1.6);
 const cape=DKCAPE[v];
 if(cape) dkJ(g,-2,-39,(moving?.16+Math.sin(ph*2)*.09:.05+Math.sin(t*1.7)*.05),g=>dkP(g,'cape_'+v,-26,-3,32,42,q=>{ fac(q,[4,-1,-5,-2,-13,14,-20,30,-15,27,-14,36,-9,29,-6,37,-2,28,3,32],-7,14,cape,.4); underLight(q,-26,-3,32,42,DC.soul,.35); }));
 if(!o.rider){
  if(v==='bell'){ const sw=moving?Math.sin(ph)*.1:Math.sin(t*1.5)*.03; g.save(); g.translate(0,-22); g.transform(1,0,sw,1,0,0); dkP(g,'robe_bell',-14,-3,28,28,q=>{ fac(q,[-6,-2,6,-2,9,10,12,20,8,17,6,23,2,18,-2,23,-5,18,-9,22,-9,8],0,8,DC.ob2,.4); poly(q,[-2,-2,3,-2,5,18,2,21,-2,18],'#8f86a0'); underLight(q,-14,-3,28,28,DC.soul,.45); }); g.restore(); }
  else { const s=moving?Math.sin(ph):.12; dkLeg(g,-s*.5,v==='archer'||v==='thrower'); dkLeg(g,s*.5,v==='archer'||v==='thrower'); }
 }
 // back arm
 g.strokeStyle=v==='archer'||v==='thrower'?DC.bone2:DC.ob; g.lineWidth=v==='headless'?4.4:3.4; g.lineCap='round';
 if(v==='headless'){ const b=1.5-(p.a-1.15)*.5, bx=-2+Math.cos(b)*11, by=-36+Math.sin(b)*11; g.strokeStyle='#4b4458'; line(g,-3,-36,bx,by); dkJ(g,bx,by,b*.5+.1,g=>DKW.cleaver(g)); }
 else if(L.sh!=='coffin') line(g,-2,-36,-5,-25);
 dkP(g,'torso_'+v,-13,-47,26,30,DKT[v]);
 if(DKH[v]) dkJ(g,1,-42,(p.head||0)*-.25,g=>{ g.translate(-1,42); dkP(g,'head_'+v,-17,-72,34,35,DKH[v]); });
 else dkFlames(g,0,-43,3.6,24+4*Math.sin(t*9),DC.soul,t*1.6+ph*.05,5,.95);   // the Headless Reaver's soul fire
 // weapon arm
 const a=p.a, hx=2+Math.cos(a)*11+(p.ext||0), hy=-35+Math.sin(a)*11, w=L.wpn;
 if(w==='bow'){ g.save(); g.translate(hx,hy); g.rotate(a); dkP(g,'w_ribbow',-12,-20,24,40,q=>{ q.strokeStyle=DC.bone2; q.lineWidth=3; q.beginPath(); q.arc(-7,0,15,-1.15,1.15); q.stroke(); q.strokeStyle=DC.bone; q.lineWidth=1.6; q.beginPath(); q.arc(-7,0,15.4,-1.15,1.15); q.stroke(); for(const s of [-1,1]) for(let i=0;i<3;i++){ const an=s*(.35+i*.3); line(q,-7+Math.cos(an)*15,Math.sin(an)*15,-7+Math.cos(an)*19.5,Math.sin(an)*19); } });
  const d=(p.draw||0)*10; g.strokeStyle=rgba(DC.soul2,.85); g.lineWidth=.9; g.beginPath(); g.moveTo(-1,-13.6); g.lineTo(-d-1,0); g.lineTo(-1,13.6); g.stroke(); if(p.draw>.05){ g.strokeStyle=DC.soul2; g.lineWidth=1.6; line(g,-d-1,0,12,0); drawGlowA(g,12,0,8,DC.soul,p.draw); } g.restore(); }
 else if(w==='sling'){ if(p.a<.8||p.a>1.7||!o.enemyAct) dkSkull(g,hx+2,hy-3,.42,t,1); }
 else { let wa=POLE[w]?(a-REST[w])*.45-.06:(w==='staff'?-1.45+(a-REST.staff)*.35:a*.55-.45); g.save(); g.translate(hx,hy); g.rotate(wa); (DKW[{spear:'spear',mace:'hammer',axe:'cleaver',lance:'lance',staff:'staff'}[w]]||DKW.spear)(g,p,L); g.restore(); }
 g.lineCap='round'; g.strokeStyle='#120e18'; g.lineWidth=v==='archer'||v==='thrower'?3:5; line(g,2,-35,hx,hy); g.strokeStyle=v==='archer'||v==='thrower'?DC.bone:v==='headless'?DC.skin:v==='pike'?DC.linen:DC.ob4; g.lineWidth=v==='archer'||v==='thrower'?2:3.4; line(g,2,-35,hx,hy); circ(g,hx,hy,0); g.fillStyle=g.strokeStyle; circ(g,hx,hy,2.2);
 if(L.sh==='coffin'){ g.save(); g.translate(9+(p.sext||0),-26); dkP(g,'coffinlid',-12,-27,24,54,q=>{ const A=[-5,-25,5,-25,10,-12,6.5,25,-6.5,25,-10,-12]; fac(q,A,0,-6,'#4a3644',.42,'#130e14'); q.save(); q.scale(.78,.86); fac(q,A,0,-6,'#5d4454',.3); q.restore(); q.fillStyle=DC.gold; q.fillRect(-1.3,-19,2.6,30); q.fillRect(-5.5,-11,11,2.6); q.fillStyle=DC.bone; for(const [x,y] of [[-4,-22.6],[4,-22.6],[-8,-12],[8,-12],[-5,22],[5,22]]) circ(q,x,y,1); crackL(q,[4,2,1.5,8,4,14,2,20],DC.soul,.6); underLight(q,-12,-27,24,54,DC.soul,.25); }); g.restore(); }
 g.restore();
}
// burning skull (projectile, thrower's hand, bone wagon)
function sprSkull(){ return skBake('skull',84,84,g=>{ g.translate(42,44); g.save(); g.scale(1.1,1.1); fac(g,[-18,-12,-8,-24,8,-24,19,-12,18,2,10,8,9,18,-7,18,-9,8,-18,3],0,-6,DC.bone,.35,'#2a2230'); poly(g,[-12,-8,-3,-6,-4,3,-11,3],'#0b080f'); poly(g,[4,-6,14,-8,14,2,6,3],'#0b080f'); poly(g,[-1,4,3,4,1,9],'#0b080f'); g.fillStyle='#0b080f'; for(let i=0;i<4;i++) g.fillRect(-5+i*3.6,12,1.2,6); eye(g,-7,-2,4,DC.soul,.2); eye(g,9.4,-2.4,4,DC.soul,-.2); g.restore(); },[[5,.4]]); }
function dkSkull(g,x,y,s,t,fl){ g.save(); g.translate(x,y); if(fl) dkFlames(g,0,10*s,12*s,62*s,DC.soul,t*1.7,4,.95); g.drawImage(sprSkull(),-42*s,-44*s,84*s,84*s); g.restore(); }

/* ================= soldiers: the others ================= */
// 1 Gravecrawler — a ghoul on all fours
function drawDkGhoul(g,L,p,ph,moving,o){ const t=o.time||0, s=moving?Math.sin(ph*1.2):Math.sin(t*2)*.12; g.save(); g.translate(p.lean||0,(p.dy||0)-(moving?Math.abs(Math.cos(ph*1.2))*2:0));
 const arm=(k,x,rot,dk)=>dkJ(g,x,-22,rot,g=>dkP(g,'gh_arm'+dk,-7,-3,18,28,q=>{ const c=dk?'#3b3448':'#5d5470'; fac(q,[-3,-2,3,-2,4,9,0,11,-3,9],0,3,c,.4); fac(q,[-1.6,9,3.8,8,3,18,0,19],1,13,c,.4); q.fillStyle=DC.bone; for(let i=0;i<4;i++) poly(q,[-1+i*1.7,17,1+i*1.7,17,3+i*2.2,24],DC.bone); }));
 const leg=(rot,dk)=>dkJ(g,-13,-17,rot,g=>dkP(g,'gh_leg'+dk,-9,-3,18,22,q=>{ const c=dk?'#322b3e':'#4f4760'; fac(q,[-4,-2,4,-2,6,6,-1,9],0,3,c,.4); fac(q,[1,6,5,7,0,16,-3,14],1,10,c,.4); poly(q,[-3,14,6,15.4,6,17,-3,17],DC.bone2); }));
 leg(-s*.5,1); arm(0,8,s*.6-.1,1);
 dkP(g,'gh_body',-22,-38,44,32,q=>{ fac(q,[-19,-16,-16,-26,-6,-34,6,-35,15,-29,13,-18,2,-13,-12,-12],-2,-24,'#5a516c',.42); q.strokeStyle=DC.bone; q.lineWidth=1.4; for(let i=0;i<5;i++) poly(q,[-15+i*5.4,-25-i*2.2+(i>3?3:0),-13.6+i*5.4,-32-i*1.6+(i>3?4:0),-11+i*5.4,-27-i*1.9+(i>3?3:0)],DC.bone); q.strokeStyle='rgba(207,196,174,.6)'; for(let i=0;i<4;i++){ q.beginPath(); q.arc(-4+i*4,-22,6,.3,1.7); q.stroke(); } underLight(q,-22,-38,44,32,DC.soul,.35); });
 leg(s*.5,0);
 dkJ(g,14,-29,.12+(p.head||0)*-.3-(p.sext||0)*.01,g=>{ dkP(g,'gh_head',-8,-13,28,25,q=>{ fac(q,[-5,-6,1,-10,9,-8,16,-1,12,3,0,4,-5,1],3,-3,'#837a92',.4); poly(q,[-3,-7,-8,-13,1,-9],'#5a516c'); eye(q,7,-3.4,2,DC.soul,.15); poly(q,[2,3,14,3,10,8,2,7],'#0f0b14'); for(let i=0;i<4;i++) poly(q,[4+i*2.6,2.6,5.2+i*2.6,6,6.2+i*2.6,2.6],DC.ivory); });
  dkJ(g,1,4,.12+Math.max(0,(p.ext||0)+(p.sext||0))*.02,g=>dkP(g,'gh_jaw',-2,-1,16,8,q=>fac(q,[-1,0,12,1,9,5,1,5],5,2,'#6a6080',.4))); });
 arm(1,11,(p.a!=null?(1.1-p.a)*-.62:0)-s*.6-(p.ext||0)*.04,0);
 g.restore(); }
// 7 Nightmare Lancer — a bone horse with a mane of soul fire
function drawDkRider(g,L,p,ph,moving,o){ const t=o.time||0, gal=moving?ph*1.35:0; g.save(); g.translate(p.lean||0,p.dy||0); if(p.rear){ g.translate(-18,-4); g.rotate(-p.rear*.42); g.translate(18,4); }
 const leg=(x,ofs,dk,hind)=>dkJ(g,x,-28,moving?Math.sin(gal+ofs)*.5:(hind?.05:-.04),g=>dkP(g,'nm_leg'+dk+(hind?1:0),-9,-4,18,34,q=>{ const c=dk?'#2a2336':'#443a56'; fac(q,[-4.6,-3,4.6,-3,3,11,-2,12],0,3,c,.45); q.strokeStyle=dk?DC.bone2:DC.bone; q.lineWidth=2.4; line(q,.6,11,hind?-3:1.6,20); line(q,hind?-3:1.6,20,0,26); q.fillStyle=q.strokeStyle; circ(q,hind?-3:1.6,20,1.7); poly(q,[-3,25,4,25,5,28,-3,28],'#15111c'); }));
 leg(16,0,1,0); leg(-18,Math.PI*.5,1,1);
 dkFlames(g,-27,-26,5,34,DC.soul,t*1.3,4,.9);   // tail
 dkP(g,'nm_body',-32,-46,64,32,q=>{ glowDot(q,-2,-28,16,DC.soul,.8); q.strokeStyle=DC.bone; q.lineWidth=2; for(let i=0;i<6;i++){ q.beginPath(); q.arc(-12+i*5,-31,9.5,.35,1.9); q.stroke(); } fac(q,[-27,-30,-23,-40,-8,-41,12,-42,24,-38,25,-28,14,-30,-6,-31,-20,-24],-2,-36,DC.ob3,.5,'#120e18'); fac(q,[-17,-42,11,-43,14,-25,6,-28,2,-21,-4,-27,-10,-20,-19,-26],-2,-34,'#3a2c58',.4); q.fillStyle=DC.gold2; q.fillRect(-17,-41.6,28,1.8); });
 leg(12,Math.PI,0,0); leg(-21,Math.PI*1.5,0,1);
 // neck & skull
 dkP(g,'nm_neck',8,-62,34,38,q=>fac(q,[12,-40,24,-58,33,-56,31,-44,24,-28,14,-28],22,-43,DC.ob3,.5,'#120e18'));
 for(let i=0;i<4;i++) dkFlames(g,14+i*4.6,-39-i*5.4,2.4,24,DC.soul,t*1.5+i*.3,2,.85);
 dkJ(g,31,-54,.55,g=>dkP(g,'nm_head',-10,-13,32,24,q=>{ fac(q,[-7,-6,2,-8,14,-4,19,0,17,4,4,5,-6,4],3,-1,DC.bone,.4,'#2a2230'); poly(q,[-6,-6,-5,-12,-1,-7],DC.bone2); eye(q,3,-2.6,2.1,DC.soul,.2); q.fillStyle='#0b080f'; circ(q,15.4,-.6,1.1); for(let i=0;i<5;i++) q.fillRect(5+i*2.4,2.8,.8,2.6); }));
 g.restore();
 g.save(); g.translate((p.lean||0)-3,(p.dy||0)-37); if(p.rear) g.rotate(-p.rear*.25); drawDkHuman(g,L,Object.assign({},p,{lean:0,dy:0,spin:0}),ph,false,Object.assign({},o,{rider:1})); g.restore(); }
// 9 Tomb Hulk — a stitched giant with a gravestone chained to its back
function drawDkHulk(g,L,p,ph,moving,o){ const s=moving?Math.sin(ph):0, t=o.time||0; g.save(); g.translate(p.lean||0,p.dy||0);
 const leg=(x,r,dk)=>dkJ(g,x,-32,r,g=>dkP(g,'hk_leg'+dk,-11,-4,24,38,q=>{ const c=dk?'#3b3448':'#575069'; fac(q,[-8,-3,8,-3,9,12,7,30,-6,30,-9,12],0,10,c,.4); q.fillStyle='#231b2c'; q.fillRect(-8,24,17,3); poly(q,[-7,29,10,29,12,32,-7,32],'#1a1422'); }));
 leg(-8+s*3,-s*.22,1); leg(9-s*3,s*.22,0);
 dkP(g,'hk_stone',-46,-104,44,72,q=>{ fac(q,[-40,-44,-42,-84,-36,-97,-24,-101,-12,-96,-7,-84,-8,-42],-24,-72,'#6b6480',.4,'#1a1422'); q.strokeStyle='#352d44'; q.lineWidth=2.4; line(q,-25,-92,-25,-68); line(q,-33,-84,-17,-84); crackL(q,[-36,-60,-30,-66,-28,-56,-20,-60],DC.soul,.8); });
 dkJ(g,-15,-70,.28+s*.1,g=>dkP(g,'hk_arm1',-9,-4,20,46,q=>{ fac(q,[-7,-2,7,-2,8,18,5,36,-5,36,-8,18],0,14,'#3f384d',.4); fac(q,[-7,32,7,32,8,41,-6,42],0,37,'#4d455c',.4); }));
 dkP(g,'hk_body',-30,-84,60,58,q=>{ fac(q,[-22,-66,-12,-79,8,-81,23,-72,25,-52,18,-30,-14,-29,-24,-46],0,-55,DC.skin,.4,'#231c2c'); fac(q,[-8,-56,8,-58,18,-46,13,-32,-6,-31],5,-44,'#857d95',.25); q.strokeStyle='#2a2032'; q.lineWidth=1.3; line(q,-14,-72,6,-48); for(let i=0;i<6;i++) line(q,-13+i*3.6,-74+i*4.4,-16+i*3.6,-68+i*4.4); line(q,20,-62,8,-34); for(let i=0;i<5;i++) line(q,20-i*2.4,-60+i*5,24-i*2.4,-57+i*5); chainL(q,-22,-62,24,-46,6,'#2b2436',2.6); q.fillStyle='#33253a'; q.fillRect(-18,-35,37,6); q.fillStyle=DC.bone; circ(q,4,-32,4); q.fillStyle='#120e18'; circ(q,3,-33,1.1); circ(q,6,-33,1.1); underLight(q,-30,-84,60,58,DC.soul,.25); });
 dkJ(g,15,-76,(p.head||0)*-.2,g=>dkP(g,'hk_head',-10,-13,24,22,q=>{ fac(q,[-7,-6,0,-11,9,-8,11,1,5,7,-5,6],2,-2,'#7f778f',.4,'#231c2c'); eye(q,6,-3,1.8,DC.soul,.1); q.strokeStyle='#2a2032'; q.lineWidth=1; line(q,2,3,10,2.4); for(let i=0;i<4;i++) line(q,3+i*2,1.4,3+i*2,4.4); fac(q,[-8,-6,1,-12,3,-6,-6,-2],-3,-7,DC.iron,.4,'#15111c'); }));
 dkJ(g,16,-68,p.a-Math.PI/2,g=>{ dkP(g,'hk_arm0',-10,-5,22,46,q=>{ fac(q,[-9,-3,8,-4,9,14,7,32,-6,32,-9,14],0,12,DC.skin,.42,'#231c2c'); fac(q,[-9,28,9,28,10,38,-8,39],0,33,'#7f778f',.4,'#231c2c'); q.fillStyle=DC.iron; q.fillRect(-8,24,17,4); });
  g.translate(0,34); g.rotate(-1.2); dkP(g,'hk_club',-6,-13,52,28,q=>{ q.strokeStyle='#2e2432'; q.lineWidth=5; line(q,-4,0,22,0); fac(q,[18,-10,36,-11,44,-6,44,6,36,11,18,10],30,0,'#6b6480',.42,'#1a1422'); q.strokeStyle='#352d44'; q.lineWidth=2; line(q,32,-6,32,6); line(q,26,-1.6,40,-1.6); }); });
 g.restore(); }
// 10 Ossuary Mortar — a hearse whose skull spits burning bones
function drawDkHearse(g,L,p,ph,moving,o){ const t=o.time||0, rot=(o.dist||0)/8, r=(p.cat||0); g.save(); g.translate((p.ext||0)+(p.lean||0)-r*3,0);
 const wheel=x=>dkJ(g,x,-10,rot,g=>dkP(g,'hs_wheel',-11,-11,22,22,q=>{ q.strokeStyle='#120e18'; q.lineWidth=3.4; q.beginPath(); q.arc(0,0,8.8,0,TAU); q.stroke(); q.strokeStyle=DC.bone2; q.lineWidth=1.5; q.beginPath(); q.arc(0,0,9.6,0,TAU); q.stroke(); q.strokeStyle=DC.bone; q.lineWidth=1.7; for(let i=0;i<4;i++){ const a=i*Math.PI/4; line(q,-Math.cos(a)*8,-Math.sin(a)*8,Math.cos(a)*8,Math.sin(a)*8); } q.fillStyle=DC.gold; circ(q,0,0,2.2); }));
 dkP(g,'hs_car',-36,-56,66,46,q=>{ fac(q,[-31,-18,-34,-30,-26,-34,24,-34,28,-26,22,-16],-4,-25,'#33283e',.45,'#120e18'); q.fillStyle=DC.gold2; q.fillRect(-30,-33.6,55,2); fac(q,[-30,-34,-30,-48,-22,-54,-12,-54,-8,-34],-20,-44,'#43344f',.45,'#120e18'); poly(q,[-26,-36,-26,-46,-20,-50,-15,-46,-15,-36],'#0d0912'); glowDot(q,-20,-41,9,DC.soul,.8); for(let i=0;i<3;i++){ q.fillStyle=DC.bone; circ(q,-24+i*10,-24,3.4); q.fillStyle='#120e18'; circ(q,-25+i*10,-24.6,.9); circ(q,-22.6+i*10,-24.6,.9); } });
 dkJ(g,9,-36,-.62-r*.35,g=>{ const s=.52+.05*r; g.save(); g.scale(s,s); g.drawImage(sprBigSkull(0),-70,-74,150,150); g.restore(); dkJ(g,-4,9,-.1+(.25+r*.55),g=>{ g.scale(s,s); g.drawImage(sprBigSkull(1),-34,-12,100,56); }); if(r<.6) drawGlowA(g,16,4,12+6*Math.sin(t*6),DC.soul,.85); });
 wheel(-20); wheel(16);
 g.strokeStyle='#2a2230'; g.lineWidth=2; line(g,-31,-44,-37,-58); g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,-38,-56+Math.sin(t*3),11,DC.soul,.8); g.restore(); fac(g,[-41,-60,-35,-60,-34,-52,-42,-52],-38,-56,DC.gold2,.4);
 g.restore(); }
function sprBigSkull(j){ return j?skBake('bskj',100,56,g=>{ fac(g,[6,8,90,14,82,34,60,46,22,40,4,22],44,24,DC.bone2,.4,'#2a2230'); for(let i=0;i<6;i++) poly(g,[26+i*10,14,31+i*10,2,35+i*10,15],DC.ivory); }):skBake('bsk',150,150,g=>{ fac(g,[18,60,28,24,60,8,98,14,122,40,136,70,128,92,96,100,40,98,20,82],72,54,DC.bone,.4,'#2a2230'); poly(g,[74,46,102,44,110,64,92,76,76,66],'#0b080f'); eye(g,92,60,9,DC.soul,.1); poly(g,[118,70,128,68,127,80,120,80],'#0b080f'); for(let i=0;i<6;i++) poly(g,[62+i*11,96,67+i*11,112,72+i*11,95],DC.ivory); crackL(g,[44,16,50,32,42,44,48,58],DC.soul,1); poly(g,[30,26,6,10,46,14],'#6b6076'); }); }
// 11 Wailing Reaper — a hovering mourner with a soul scythe
function drawDkReaper(g,L,p,ph,moving,o){ const t=o.time||0; g.save(); g.translate(p.lean||0,-14+(o.hov0?0:Math.sin(t*2.5+ph*.1)*4)+(p.dy||0));
 dkHalo(g,2,-30,34,DC.soul,.32);
 g.save(); g.transform(1,0,Math.sin(t*2)*.06-(moving?.12:0),1,0,-26*.0); dkP(g,'rp_gown',-28,-48,46,62,q=>{ fac(q,[-7,-45,9,-45,12,-28,15,-6,9,-10,8,4,3,-6,-1,11,-6,-4,-11,8,-14,-6,-23,4,-16,-20],-1,-22,'#3a3150',.45); poly(q,[-1,-40,5,-40,7,-10,3,-3,-1,-10],'#6d6284'); underLight(q,-28,-48,46,62,DC.soul,.6); }); g.restore();
 // hair / veil streaming back
 for(let i=0;i<4;i++){ g.strokeStyle=['#b9aeca','#94889f','#d8cfe2','#a498b4'][i]; g.lineWidth=1.7; g.lineCap='round'; g.beginPath(); g.moveTo(-2,-55+i*2); g.quadraticCurveTo(-13-i*2,-54+i*4+Math.sin(t*4+i)*3,-21-i*2,-44+i*6+Math.sin(t*4+i+1)*4); g.stroke(); }
 dkP(g,'rp_head',-12,-68,28,30,q=>{ fac(q,[-8,-44,-8,-57,0,-65,9,-59,10,-47,3,-41],0,-52,'#322a44',.45); fac(q,[0,-57,7,-57,8.6,-51,5,-43,1,-46],4.4,-51,DC.ivory,.22); poly(q,[1.4,-53.6,4,-53,3.4,-50,1.6,-50.6],'#0b080f'); poly(q,[5.4,-53,8,-53.6,7.4,-50.4,5.6,-50],'#0b080f'); eye(q,2.8,-51.8,1.1,DC.soul); eye(q,6.6,-51.8,1.1,DC.soul); poly(q,[3.4,-48,6.4,-48,5.6,-44,4,-44.4],'#0b080f'); });
 const a=p.a, hx=2+Math.cos(a)*12+(p.ext||0), hy=-36+Math.sin(a)*12; g.save(); g.translate(hx,hy); g.rotate(a*.55-.95); DKW.scythe(g); g.restore();
 g.lineCap='round'; g.strokeStyle='#241c32'; g.lineWidth=6; line(g,0,-38,hx,hy); g.strokeStyle='#4a3f60'; g.lineWidth=3.6; line(g,0,-38,hx,hy); g.fillStyle=DC.bone; circ(g,hx,hy,2.4);
 g.restore(); }
// 12 Death Marshal (and the giant bone soldier Morgath raises)
function drawDkMarshal(g,L,p,ph,moving,o){ const s=moving?Math.sin(ph):0, t=o.time||0, B=L.v==='giant', K=B?'gs':'mr'; g.save(); g.translate(p.lean||0,p.dy||0); if(p.spin){ let c=Math.cos(p.spin); if(Math.abs(c)<.18) c=c<0?-.18:.18; g.scale(c,1); }
 if(!B) dkJ(g,-8,-74,.1+(moving?.1+Math.sin(ph*2)*.05:Math.sin(t*1.5)*.03),g=>dkP(g,'mr_cape',-42,-4,54,78,q=>{ fac(q,[8,-2,-8,-3,-20,22,-34,54,-26,50,-26,66,-18,56,-13,72,-6,56,1,66,7,40],-9,28,'#33213f',.42); underLight(q,-42,-4,54,78,DC.soul,.4); }));
 const leg=(x,r,dk)=>dkJ(g,x,-38,r,g=>dkP(g,K+'_leg'+dk,-12,-4,28,44,q=>{ const c=B?(dk?'#5c5468':'#7a7088'):(dk?'#241d2e':'#3a3148'); fac(q,[-7,-3,7,-3,8,14,-6,15],0,5,c,.45); fac(q,[-7,13,9,12,8,32,-5,34],1,22,shade2(c),.45,'#120e18'); poly(q,[-6,32,12,33,14,38,-6,38],'#15111c'); fac(q,[-6,10,3,6,10,12,2,18],2,12,B?DC.bone:DC.gold2,.4); }));
 leg(-7,-s*.42,1);
 dkJ(g,-13,-66,.5+s*.15,g=>dkP(g,K+'_arm1',-9,-4,20,38,q=>{ fac(q,[-6,-3,6,-3,7,14,4,30,-5,30,-7,14],0,12,B?'#5c5468':'#2b2336',.45,'#120e18'); }));
 leg(8,s*.42,0);
 dkP(g,K+'_body',-28,-88,56,60,q=>{ const c=B?'#6b6278':DC.ob3; fac(q,[-17,-70,-8,-77,10,-77,19,-69,15,-50,12,-34,-12,-34,-15,-50],1,-56,c,.5,'#120e18');
  if(B){ glowDot(q,2,-58,15,DC.soul,.95); q.strokeStyle=DC.bone; q.lineWidth=2.6; for(let i=0;i<4;i++){ q.beginPath(); q.moveTo(-12,-68+i*7); q.quadraticCurveTo(2,-62+i*7,15,-69+i*7); q.stroke(); } }
  else { fac(q,[-8,-72,2,-60,12,-72,10,-48,2,-40,-6,-48],2,-57,'#4d4266',.4); poly(q,[-1,-70,5,-70,2,-60],DC.gold); crackL(q,[2,-58,0,-52,4,-47,2,-42],DC.soul,1); }
  fac(q,[-25,-68,-20,-80,-6,-81,-3,-70,-12,-62],-14,-72,B?DC.bone2:'#4a3f60',.5,'#120e18'); fac(q,[8,-80,20,-81,26,-70,18,-63,6,-70],16,-73,B?DC.bone2:'#4a3f60',.5,'#120e18'); poly(q,[-22,-78,-27,-90,-15,-81],B?DC.bone:DC.gold2); poly(q,[18,-81,25,-91,23,-76],B?DC.bone:DC.gold2);
  q.fillStyle=B?'#3a3044':'#2c1d30'; q.fillRect(-13,-40,27,7); fac(q,[-3,-42,6,-42,8,-36,2,-30,-5,-36],1.5,-37,DC.gold,.4,'#3a2408'); underLight(q,-28,-88,56,60,DC.soul,.22); });
 dkJ(g,3,-78,(p.head||0)*-.2,g=>{ if(!B) dkFlames(g,0,-8,4,26,DC.soul,t*1.3,3,.7); dkP(g,K+'_head',-20,-32,42,40,q=>{ if(B){ fac(q,[-8,4,-9,-8,-3,-18,2,-30,6,-17,10,-8,10,4],1,-6,'#7a7090',.5,'#120e18'); fac(q,[1,-8,9,-8,10,-1,6,6,1,4],5,-2,DC.bone,.3); poly(q,[3,-6,8.6,-5.6,8,-2,3.6,-2],'#0b080f'); eye(q,6,-4,2,DC.soul); }
   else { fac(q,[-9,4,-10,-8,-3,-15,7,-14,12,-6,11,4,3,8],1,-4,'#40364f',.5,'#120e18'); poly(q,[1,-6,12,-5,11.6,-1,2,-2],'#08060c'); eye(q,8,-3.6,2.4,DC.soul,.05); poly(q,[3,0,10,0,8,6,3,6],'#5c5072'); for(const [x,d] of [[-6,-1],[6,1]]){ fac(q,[x-2,-11,x+3,-13,x+d*9,-20,x+d*11,-30,x+d*3,-22],x+d*3,-18,DC.bone2,.4,'#231c2c'); } q.fillStyle=DC.gold; q.fillRect(-8,-12,18,2); } }); });
 const a=p.a, sx=12, sy=-66, al=21, hx=sx+Math.cos(a)*al+(p.ext||0), hy=sy+Math.sin(a)*al; g.save(); g.translate(hx,hy); g.rotate(a*.55-.45); g.scale(1.12,1.12); (B?DKW.halberd:DKW.great)(g,p,L); g.restore();
 g.lineCap='round'; g.strokeStyle='#120e18'; g.lineWidth=10; line(g,sx,sy,hx,hy); g.strokeStyle=B?'#8b8199':'#4a3f60'; g.lineWidth=7; line(g,sx,sy,hx,hy); g.fillStyle=B?DC.bone:DC.gold2; circ(g,hx,hy,4);
 g.restore(); }
function shade2(c){ const n=parseInt(c.slice(1),16), f=v=>Math.min(255,Math.round(v*1.25)).toString(16).padStart(2,'0'); return '#'+f(n>>16)+f((n>>8)&255)+f(n&255); }
// hell whelp — the small hounds that pour out of the Hell Gate
function drawDkHound(g,L,p,ph,moving,o){ const t=o.time||0, gal=moving?ph*1.4:0; g.save(); g.translate(p.lean||0,p.dy||0);
 const leg=(x,ofs,dk,hind)=>dkJ(g,x,-20,moving?Math.sin(gal+ofs)*.6:0,g=>dkP(g,'hd_leg'+dk+(hind?1:0),-7,-3,15,25,q=>{ const c=dk?'#231a22':'#3a2a34'; fac(q,[-4,-2,4,-2,3,8,-2,9],0,3,c,.45); fac(q,hind?[-1,7,3,8,-1,18,-4,17]:[-2,8,3,8,3,18,-1,18],0,12,c,.45); poly(q,[-3,17,6,18,6,20,-3,20],'#15101a'); q.fillStyle=DC.hell2; q.fillRect(5,18.6,1.6,1.4); }));
 leg(13,0,1,0); leg(-14,2,1,1); dkFlames(g,-19,-22,3,22,DC.hell,t*1.4,3,.9);
 dkP(g,'hd_body',-24,-34,46,24,q=>{ fac(q,[-20,-20,-17,-28,0,-30,14,-31,19,-23,14,-14,0,-16,-14,-14],0,-23,'#33242e',.5,'#120a10'); crackL(q,[-10,-22,-4,-25,2,-20,8,-24],DC.hell,.7); });
 leg(10,Math.PI,0,0); leg(-16,Math.PI+2,0,1);
 for(let i=0;i<3;i++) dkFlames(g,2+i*6,-28,3,20,DC.hell,t*1.5+i*.3,2,.85);
 dkJ(g,18,-28,.1,g=>{ g.scale(.36,.36); dkWolfHead(g,'r',.35+(p.ext||p.lean>4?.5:0)); });
 g.restore(); }

/* ================= boss 1: Cerberus of the Hell Gate ================= */
// wolf head, neck joint at 0,0, facing right (about 60 long); kinds: b = bone mask (centre), r = red fire, v = violet wraith
function dkWolfHead(g,k,jaw){ const c={b:DC.hell,r:DC.hell,v:DC.soul}[k];
 dkJ(g,14,8,.1+jaw*.55,g=>dkP(g,'wf_jaw'+k,-8,-6,52,28,q=>{ fac(q,[-6,-3,10,2,36,4,40,8,30,14,8,13,-4,8],14,6,'#2a222e',.45,'#0f0a12'); poly(q,[4,2,34,4,30,8,8,8],c==DC.soul?'#5a1a8a':'#8a1420'); for(let i=0;i<5;i++) poly(q,[9+i*6,4+i*.4,11.5+i*6,-3+i*.6,14+i*6,5+i*.4],DC.ivory); }));
 dkP(g,'wf_head'+k,-20,-42,76,56,q=>{ fac(q,[-14,2,-16,-12,-6,-24,8,-24,22,-15,44,-7,50,0,47,7,18,9,2,10],8,-8,'#2f2734',.55,'#0f0a12');
  fac(q,[-6,-22,-12,-40,4,-27],-5,-29,'#2a222e',.5,'#0f0a12'); fac(q,[4,-23,4,-39,14,-20],7,-27,'#3a303f',.5,'#0f0a12'); poly(q,[-6,-25,-9,-34,0,-27],c==DC.soul?'#5a2a8a':'#7a1a20');
  if(k==='b'){ fac(q,[6,-20,22,-14,44,-6,48,-1,30,-3,14,-7],26,-9,DC.bone,.38,'#3a2e30'); }
  else fac(q,[10,-17,24,-13,42,-6,30,-5,14,-8],24,-10,'#43384a',.45);
  poly(q,[43,-5,51,-1,47,3],'#0b070d'); poly(q,[14,8,46,6,40,9,18,11],c==DC.soul?'#4a1578':'#7a101c');
  for(let i=0;i<5;i++) poly(q,[20+i*5.6,6,22.5+i*5.6,13+(i===4?3:0),25+i*5.6,6],DC.ivory);
  eye(q,15,-9.5,4.2,k==='b'?'#ff8a3a':c,.3); crackL(q,[-8,-4,0,-10,-2,-16],c,.8); }); }
function drawCerberus(g,L,S){ const t=S.t, k=S.k||0, act=S.act, mv=S.mv, gal=S.ph*.9, ph2=S.phase>0;
 let jaw=[.18+.1*Math.sin(t*2.2),.22+.1*Math.sin(t*2.6+1),.2+.1*Math.sin(t*2.4+2)], hr=[0,0,0], hx=[0,0,0], cr=0, lean=0, core=.45+.25*Math.sin(t*4);
 if(act==='bite'){ const q=[.2,.43,.66]; for(let i=0;i<3;i++){ const d=kf([[0,0],[q[i]-.1,-1],[q[i],1],[q[i]+.14,0],[1,0]],k); hx[i]=d*15; hr[i]=d>0?d*.16:d*-.22; jaw[i]=d<0?1:(d>.5?0:.35); } lean=kf([[0,0],[.15,-6],[.7,10],[1,0]],k); }
 else if(act==='roar'||act==='gate'){ const d=kf([[0,0],[.4,.5],[.52,1],[.86,1],[1,0]],k); for(let i=0;i<3;i++){ hr[i]=-.42*d+(d>.9?Math.sin(t*60+i)*.02:0); jaw[i]=.2+.95*d; } cr=k<.45?6*Math.sin(k/.45*Math.PI/2):6*(1-(k-.45)/.55); core=1; }
 else if(act==='breath'){ const d=kf([[0,0],[.3,1],[.8,1],[1,0]],k); hr[1]=k<.3?-.35*d:.12*d+Math.sin(t*3)*.1; jaw[1]=.2+.9*d; hr[0]=-.12*d; hr[2]=.1*d; core=k>.3?1.3:.4; lean=k<.3?-8*d:4; }
 else if(act==='dash'){ const d=kf([[0,0],[.38,-1],[.46,1],[.8,1],[1,0]],k); lean=d<0?d*14:d*10; cr=d<0?-d*16:0; for(let i=0;i<3;i++){ hr[i]=d<0?.12:-.05; jaw[i]=d>0?.9:.25; } }
 if(S.expose) core=1.5+.3*Math.sin(t*14);
 g.save(); g.translate(lean,cr+(mv?-Math.abs(Math.sin(gal))*2.5:Math.sin(t*2)*1));
 dkHalo(g,0,-70,130,DC.hell,.34); dkFlames(g,-6,2,76,82,DC.hell,t*.9,11,.62);
 const leg=(x,y,ofs,dk,hind)=>{ let r=mv?Math.sin(gal+ofs)*.34:0; if(act==='dash'&&k>.42&&k<.82) r=Math.sin(t*22+ofs)*.6; dkJ(g,x,y,r,g=>dkP(g,'cb_leg'+(dk?1:0)+(hind?1:0),-26,-20,56,96,q=>{ const c=dk?'#201922':'#322834';
   if(hind){ fac(q,[-18,-16,14,-14,16,12,4,30,-12,28,-20,8],-2,4,c,.5,'#0f0a12'); fac(q,[-8,26,6,26,2,42,-8,60,-15,54,-10,40],-5,42,c,.5,'#0f0a12'); fac(q,[-15,54,-4,56,10,62,14,70,-14,70],-2,63,shade2(c),.5,'#0f0a12'); crackL(q,[-8,0,0,8,-4,18],DC.hell,1); }
   else { fac(q,[-14,-16,14,-16,15,12,8,28,-8,28,-15,8],0,4,c,.5,'#0f0a12'); fac(q,[-8,26,9,26,8,54,-6,54],0,38,c,.5,'#0f0a12'); fac(q,[-10,52,9,52,19,62,20,70,-10,70],3,62,shade2(c),.5,'#0f0a12'); crackL(q,[-4,-6,4,2,-2,12,3,20],DC.hell,1); fac(q,[-9,40,10,39,10,46,-8,47],0,43,DC.iron,.5,'#0f0a12'); chainL(q,-6,47,-10,58,0,'#4a4456',2.6); }
   for(let i=0;i<3;i++) poly(q,[(hind?2:7)+i*5,66,(hind?6:11)+i*5,66,(hind?7:13)+i*5.4,73],DC.hell2); glowDot(q,hind?6:12,70,12,DC.hell,.5); })); };
 leg(48,-72,0,1,0); leg(-44,-74,Math.PI*.6,1,1);
 // blade-like tail and spine
 dkJ(g,-68,-104,.1+Math.sin(t*2.4)*.12+(mv?Math.sin(gal)*.06:0),g=>{ dkP(g,'cb_tail',-56,-14,62,50,q=>{ fac(q,[4,-6,-14,-9,-32,4,-52,28,-34,16,-16,9,4,8],-14,2,'#2a212c',.5,'#0f0a12'); }); dkFlames(g,-40,18,8,44,DC.hell,t*1.4,4,.9); });
 dkP(g,'cb_body',-88,-152,166,112,q=>{ fac(q,[-74,-96,-62,-114,-34,-120,-8,-130,22,-134,50,-122,62,-98,56,-72,30,-58,0,-66,-34,-66,-60,-62,-76,-76],0,-96,'#2c232e',.55,'#0f0a12');
  fac(q,[-10,-126,24,-132,48,-118,40,-96,10,-92,-14,-104],16,-112,'#3a2f3c',.45); fac(q,[-70,-98,-50,-112,-32,-104,-36,-78,-60,-70],-52,-92,'#382d3a',.45);
  for(let i=0;i<6;i++){ const x=-58+i*18, y=-112-i*3.6; fac(q,[x-7,y+5,x-3,y-20-(i%2)*7,x+7,y+2],x-1,y-4,i%2?'#4a4456':'#5a5266',.5,'#0f0a12'); }
  crackL(q,[-60,-86,-48,-94,-40,-84,-26,-92],DC.hell,1.3); crackL(q,[-8,-74,4,-80,0,-92,12,-98],DC.hell,1.3); crackL(q,[30,-70,38,-82,32,-92],DC.hell,1.1);
  q.strokeStyle='#5a4a50'; q.lineWidth=3; for(let i=0;i<4;i++){ q.beginPath(); q.arc(-6+i*9,-86,17,.5,1.9); q.stroke(); }
  chainL(q,-30,-120,14,-58,8,'#6a5f70',4.6); chainL(q,4,-130,44,-72,10,'#6a5f70',4.6); underLight(q,-88,-152,166,112,DC.hell,.38); });
 dkFlames(g,-16,-112,44,ph2?66:46,DC.hell,t*1.4,ph2?9:7,.85);   // fire along the spine
 // burning heart core behind the ribs
 g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,8,-82,30*Math.min(1.5,core)+8,DC.hell,Math.min(1,.55*core)); drawGlowA(g,8,-82,13*Math.min(1.6,core),'#ffd0a0',Math.min(1,.8*core)); g.restore();
 leg(-54,-72,Math.PI*1.6,0,1);
 const head=(i,nx,ny,x,y,s,kd)=>{ const X=x+hx[i], Y=y+Math.sin(t*2.1+i*1.7)*1.6; dkFlames(g,(nx+X)/2-4,(ny+Y)/2+4,12*s,56*s,kd==='v'?DC.soul:DC.hell,t*1.2+i*.3,5,.95);
  g.save(); fac(g,[nx-16,ny-10,X-6,Y-17*s,X+5,Y+10*s,nx+8,ny+16],(nx+X)/2,(ny+Y)/2,i===2?'#372c38':'#28202b',.45,'#0f0a12'); g.restore();
  dkFlames(g,X-10*s,Y-8*s,12*s,62*s,kd==='v'?DC.soul:DC.hell,t*1.3+i*.4,4,.95); dkJ(g,X,Y,hr[i],g=>dkWolfHead(g,kd,jaw[i]),s); };
 head(0,40,-112,58,-138,1.04,'v');   // right wraith head (far)
 leg(36,-70,Math.PI,0,0);
 head(1,46,-104,80,-108,1.2,'b');    // centre bone head
 dkP(g,'cb_collar',10,-116,56,62,q=>{ const A=[[18,-108],[30,-98],[40,-84],[46,-68]]; for(let i=0;i<A.length;i++){ const [x,y]=A[i]; fac(q,[x-8,y-5,x+3,y-9,x+9,y+2,x,y+9,x-8,y+5],x,y,DC.bone2,.45,'#2a2022'); poly(q,[x+4,y-2,x+17,y-3+i*2,x+5,y+5],DC.bone); } });
 head(2,38,-80,64,-74,1.12,'r');      // left fire head (near)
 g.restore(); }

/* ================= boss 2: Morgath, the Dark Wizard ================= */
function drawMorgath(g,L,S){ const t=S.t, k=S.k||0, act=S.act; let aL=-.5+Math.sin(t*1.6)*.06, aR=.12+Math.sin(t*1.4+1)*.05, glow=.55+.2*Math.sin(t*3), rise=0;
 const up=kf([[0,0],[.3,1],[.75,1],[1,0]],k);
 if(act==='meteor'){ aL=-.5-1.0*up; aR=.12-1.15*up; glow=1.3; rise=8*up; } else if(act==='apoc'){ aL=-.5-.7*up; aR=.12+.5*up; glow=1.5; rise=16*up; }
 else if(act==='summon'){ aL=-.5+.95*up; aR=.12-.8*up; glow=1.3; } else if(act==='bind'){ aL=-.5+.55*up; aR=.12-.3*up; glow=1.2; } else if(act==='burst'){ aL=-.5-.9*up; aR=.12-.9*up; glow=1.4; rise=6*up; }
 else if(act==='orb'){ const d=kf([[0,0],[.35,-1],[.55,1],[1,0]],k); aL=-.5+.6*d; glow=1; }
 dkHalo(g,0,-82,140,DC.soul,.4); dkFlames(g,0,2,62,92,DC.soul,t*.85,11,.75);
 g.save(); g.translate(0,-12-rise+Math.sin(t*1.8)*4);
 // three broken rune rings turning behind him
 g.save(); g.translate(0,-84); g.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ g.save(); g.rotate(-.35+i*.35); g.scale(1,.3+.06*i); g.rotate(t*(i%2?-.8:.6)*(S.phase+1)*.7+i); const s=(.36+i*.09); g.globalAlpha=.5+.25*glow*.5; g.scale(s,s); g.drawImage(sprBrokenRing(),-170,-170); g.restore(); } g.restore();
 // chains trailing
 for(const [x,s] of [[-30,1],[32,-1]]) dkJ(g,x,-70,s*(.6+Math.sin(t*1.3+x)*.12),g=>dkP(g,'mg_chain',-6,-4,12,62,q=>{ chainL(q,0,0,0,44,0,'#3a3048',3.6); fac(q,[-4,46,4,46,0,57],0,49,'#5a4e6c',.4); }));
 // cloak
 dkJ(g,0,-112,Math.sin(t*1.2)*.02,g=>{ dkP(g,'mg_cloak',-66,-10,132,126,q=>{ fac(q,[-14,-4,-28,8,-34,44,-48,80,-60,96,-46,94,-50,110,-34,98,-28,114,-16,98,0,112,14,98,26,115,32,98,50,109,45,93,61,94,48,78,34,44,28,8,14,-4],0,44,'#241c32',.55,'#0d0a14');
   for(const m of [1,-1]){ q.save(); q.scale(m,1); poly(q,[14,2,24,10,36,60,40,92,28,96,20,50],'#352a4a'); poly(q,[24,10,28,12,42,60,52,90,40,92,34,50],'#1a1426'); q.restore(); } underLight(q,-66,-10,132,126,DC.soul,.55); });
  dkP(g,'mg_gown',-28,-4,56,112,q=>{ fac(q,[-11,0,11,0,16,40,24,92,14,84,6,102,0,84,-8,102,-14,84,-24,92,-16,40],0,38,'#9c90ae',.42,'#2a2236'); poly(q,[-4,6,4,6,7,60,0,86,-7,60],'#c3b8d2'); q.strokeStyle='#6d6280'; q.lineWidth=1.2; line(q,-10,34,-16,86); line(q,10,34,16,86); fac(q,[-13,28,13,28,14,36,0,40,-14,36],0,33,'#2a2030',.4); fac(q,[-6,25,6,25,8,33,0,42,-8,33],0,32,DC.gold,.5,'#3a2408'); glowDot(q,0,33,5,DC.soul,.9); underLight(q,-28,-4,56,112,DC.soul,.4); }); });
 const arm=(sx,rot,fl,draw)=>dkJ(g,sx,-106,0,g=>{ g.scale(fl,1); g.rotate(rot); dkP(g,'mg_arm',-8,-14,58,36,q=>{ fac(q,[-4,-8,16,-7,38,-5,34,14,24,20,14,12,-4,9],12,0,'#2c2340',.5,'#0d0a14'); fac(q,[31,-6,40,-6,39,8,33,13],35,1,'#a89cba',.4,'#2a2236'); fac(q,[38,-4,46,-5,50,0,45,5,38,4],43,0,'#120e18',.6); }); draw(g); });
 // book of ends
 g.save(); g.translate(56,-34+Math.sin(t*2)*4); g.rotate(-.15); g.globalCompositeOperation='lighter'; drawGlowA(g,0,-6,30,DC.soul,.6); g.globalCompositeOperation='source-over'; dkP(g,'mg_book',-18,-16,36,28,q=>{ fac(q,[-16,2,0,7,16,2,14,8,0,12,-14,8],0,7,'#30243c',.4); poly(q,[-15,1,-2,5,0,-6,-12,-12],'#d9b8ff'); poly(q,[15,1,2,5,0,-6,12,-12],'#f0dcff'); glowDot(q,0,-4,16,DC.soul,.6); }); g.restore();
 arm(-20,aL,-1,g=>{ g.translate(48,-2); g.rotate(-aL); g.scale(-1,1); const s=.9+.15*glow; g.save(); g.translate(0,-22); g.rotate(t*.8); dkP(g,'mg_orbc',-20,-20,40,40,q=>{ for(let i=0;i<3;i++){ q.save(); q.rotate(i*TAU/3); fac(q,[4,-15,14,-11,17,0,11,-6],11,-9,'#5a4a78',.5,'#1a1226'); q.restore(); } }); g.restore(); g.globalCompositeOperation='lighter'; drawGlowA(g,0,-22,26*s,DC.soul,.9); drawGlowA(g,0,-22,12*s,'#ffd8ff',1); });
 dkP(g,'mg_collar',-36,-132,72,40,q=>{ for(const m of [1,-1]){ q.save(); q.scale(m,1); fac(q,[0,-102,6,-114,22,-124,33,-119,25,-108,30,-100,16,-96,4,-94],16,-108,'#3a2e54',.55,'#0d0a14'); poly(q,[5,-111,20,-121,14,-108,4,-98],'#a89cba'); q.restore(); } });
 dkP(g,'mg_head',-40,-178,80,74,q=>{ fac(q,[-12,-128,-9,-140,9,-140,12,-128,7,-112,0,-106,-7,-112],0,-124,'#0b0810',.5); fac(q,[-15,-120,-13,-141,-6,-143,-8,-124,-4,-108],-11,-126,'#5c4c7c',.45); fac(q,[15,-120,13,-141,6,-143,8,-124,4,-108],11,-126,'#5c4c7c',.45);
  eye(q,-4.4,-127,4,DC.soul,.55); q.save(); q.translate(9,0); q.scale(-1,1); q.translate(-0,0); eye(q,4.6,-127,4,DC.soul,.55); q.restore();
  fac(q,[-38,-136,-22,-143,0,-146,22,-143,38,-137,20,-134,0,-131,-20,-134],0,-139,'#2a2140',.55,'#0d0a14'); fac(q,[-15,-143,-10,-158,-2,-168,4,-177,16,-174,10,-166,14,-154,16,-143,0,-139],1,-154,'#33284c',.6,'#0d0a14'); poly(q,[-15,-143,16,-143,15.4,-147.6,-13.6,-147.6],DC.gold2); fac(q,[-4,-149,4,-149,5,-143,0,-140,-5,-143],0,-145,DC.gold,.5); q.fillStyle='#c84cff'; circ(q,0,-145,1.6); });
 arm(20,aR,1,g=>{ g.translate(45,0); g.rotate(-aR+.04); dkP(g,'mg_staff',-22,-66,44,142,q=>{ q.strokeStyle='#1a1424'; q.lineWidth=5; line(q,0,-28,0,72); q.strokeStyle='#54466e'; q.lineWidth=1.6; line(q,-1,-28,-1,72); fac(q,[-4,-26,4,-26,6,-18,-6,-18],0,-22,DC.gold2,.4); for(const m of [1,-1]){ q.save(); q.scale(m,1); fac(q,[1,-26,12,-32,19,-46,14,-64,12,-48,6,-38],12,-44,'#7d6f96',.5,'#1a1226'); q.restore(); } fac(q,[-4,-60,0,-66,4,-60,0,-54],0,-60,'#7d6f96',.5); }); g.globalCompositeOperation='lighter'; drawGlowA(g,0,-44,22*(.85+.2*glow),DC.soul,.95); drawGlowA(g,0,-44,10*(.8+.3*glow),'#ffd8ff',1); });
 g.restore(); }
function sprBrokenRing(){ return skBake('brring',340,340,g=>{ g.translate(170,170); g.globalCompositeOperation='lighter'; g.lineCap='butt'; for(const [a,b] of [[.1,1.7],[2.0,3.5],[3.9,4.8],[5.0,6.1]]){ g.strokeStyle='rgba(190,120,255,.95)'; g.lineWidth=7; g.beginPath(); g.arc(0,0,146,a,b); g.stroke(); g.strokeStyle='rgba(240,215,255,.85)'; g.lineWidth=2; g.beginPath(); g.arc(0,0,128,a,b); g.stroke(); for(let x=a+.12;x<b-.05;x+=.19){ g.save(); g.rotate(x); g.translate(137,0); g.lineWidth=2.4; g.beginPath(); g.moveTo(-5,-5); g.lineTo(5,0); g.lineTo(-5,5); g.stroke(); g.restore(); } } },[[8,.9],[3,.6]]); }

/* ================= boss 3: Varganon, the Colossus of Ruin ================= */
function drawVarganon(g,L,S){ const t=S.t, k=S.k||0, act=S.act, s=S.mv?Math.sin(S.ph*.55):0; let aN=.12+Math.sin(t*1.3)*.03+s*.12, aF=-.12-Math.sin(t*1.3)*.03-s*.12, lean=0, dy=0, core=.6+.25*Math.sin(t*2.6), hr=0, spread=0;
 if(act==='slam'||act==='fist'){ aN=kf([[0,.12],[.42,-2.75],[.56,-.62],[.8,-.5],[1,.12]],k); lean=kf([[0,0],[.42,-10],[.56,16],[.8,12],[1,0]],k); dy=kf([[0,0],[.42,-8],[.56,8],[.8,6],[1,0]],k); core=1.2; }
 else if(act==='tomb'||act==='funeral'){ aF=kf([[0,-.12],[.35,-2.6],[.75,-2.5],[1,-.12]],k); aN=kf([[0,.12],[.35,-2.2],[.75,-2.1],[1,.12]],k); hr=-.15; core=1.3; }
 else if(act==='grav'){ aF=kf([[0,-.12],[.4,-2.4],[.58,-1.1],[1,-.12]],k); lean=kf([[0,0],[.4,-7],[.58,9],[1,0]],k); core=1.1; }
 else if(act==='harvest'){ const d=kf([[0,0],[.15,1],[.88,1],[1,0]],k); aN=.12+.75*d; aF=-.12-.9*d; dy=6*d; core=1.6+.3*Math.sin(t*12); spread=d; }
 if(S.stagger){ dy=14; hr=.35; aN=.25; aF=-.05; core=.25; lean=8; }
 dkHalo(g,0,-90,170,DC.soul,.42); dkFlames(g,0,4,96,130,DC.soul,t*.75,13,.7);
 // grave fragments hovering around him
 for(let i=0;i<(S.phase>0?6:3);i++){ const an=t*.35+i*TAU/6, x=Math.cos(an)*126, y=-150+Math.sin(an)*34-i*4; dkDebris(g,x,y,i,t); }
 g.save(); g.translate(lean,dy+(S.mv?-Math.abs(s)*3:Math.sin(t*1.3)*1.4));
 const leg=(x,r,dk)=>dkJ(g,x,-66,r,g=>dkP(g,'vg_leg'+dk,-24,-10,54,80,q=>{ const c=dk?'#272231':'#3a3446'; fac(q,[-15,-8,14,-8,18,14,8,30,-12,28,-18,10],0,9,c,.5,'#0f0c14'); fac(q,[-14,26,12,26,16,40,14,56,-14,58,-18,42],0,40,shade2(c),.5,'#0f0c14'); fac(q,[-18,54,14,54,24,62,25,68,-19,68],2,61,c,.5,'#0f0c14'); fac(q,[-10,20,2,14,14,22,4,34,-8,32],2,24,'#5c556c',.45,'#0f0c14'); crackL(q,[-6,-2,2,6,-4,14],DC.soul,1); underLight(q,-24,-10,54,80,DC.soul,.4); }));
 leg(-22,-s*.3-.05,1); leg(24,s*.3+.06,0);
 // far arm
 dkJ(g,48,-142,aF,g=>{ dkP(g,'vg_armF',-18,-14,46,112,q=>{ fac(q,[-12,-10,12,-10,16,14,10,40,-8,40,-14,14],0,12,'#2f2a3a',.5,'#0f0c14'); fac(q,[-10,38,12,38,18,56,14,72,-10,72,-14,54],2,55,'#474057',.5,'#0f0c14'); fac(q,[-12,60,17,60,17,67,-12,67],2,63,DC.gold2,.45); fac(q,[-11,70,14,70,17,84,10,94,-6,94,-13,84],2,81,'#332d40',.55,'#0f0c14'); for(let i=0;i<3;i++) line2(q,-4+i*6,82,-4+i*6,94); crackL(q,[-2,0,4,12,-2,24],DC.soul,1.2); }); if(act==='grav'&&k<.58){ g.translate(2,112); g.scale(.42*Math.min(1,k/.35),.42*Math.min(1,k/.35)); g.drawImage(sprMoon(),-120,-120); } });
 dkP(g,'vg_pelvis',-42,-92,84,46,q=>{ fac(q,[-34,-86,34,-86,30,-66,16,-52,0,-46,-16,-52,-30,-66],0,-70,'#2c2636',.5,'#0f0c14'); fac(q,[-37,-90,37,-90,36,-79,-36,-79],0,-84,'#4b4258',.45,'#0f0c14'); fac(q,[-9,-92,11,-92,13,-77,-9,-77],1,-84,DC.bone2,.5,'#2a2022'); poly(q,[-4,-88,7,-88,7,-81,-4,-81],'#1a1522'); });
 dkP(g,'vg_torso',-74,-178,150,98,q=>{ fac(q,[-52,-152,-30,-166,4,-168,34,-164,56,-150,52,-122,34,-88,-30,-88,-50,-120],0,-128,'#352f42',.55,'#0f0c14'); fac(q,[-40,-150,-4,-156,-4,-116,-26,-104,-44,-122],-22,-134,'#4a4359',.5,'#0f0c14'); fac(q,[4,-156,42,-150,46,-124,28,-104,4,-116],24,-134,'#413a50',.5,'#0f0c14');
   for(let i=0;i<3;i++) fac(q,[-20+i*2,-104+i*6,-1,-108+i*6,20-i*2,-104+i*6,16-i*2,-98+i*6,-16+i*2,-98+i*6],0,-102+i*6,'#4f475f',.4); crackL(q,[-34,-146,-26,-132,-32,-120,-20,-110],DC.soul,1.6); crackL(q,[36,-146,28,-134,34,-122,22,-112],DC.soul,1.6); crackL(q,[-6,-164,0,-152,-4,-146],DC.soul,1.3); underLight(q,-74,-178,150,98,DC.soul,.3); });
 // upside-down heart core
 g.save(); g.translate(0,-130); dkP(g,'vg_core',-16,-20,32,38,q=>{ poly(q,[0,-18,12,2,11,11,4,14,0,8,-4,14,-11,11,-12,2],'#12081c'); glowDot(q,0,1,15,DC.soul,1); poly(q,[0,-14,8,2,7,8,3,10,0,5,-3,10,-7,8,-8,2],'#c98aff'); poly(q,[0,-9,4,2,0,3,-4,2],'#ffffff'); }); g.globalCompositeOperation='lighter'; drawGlowA(g,0,0,34*core,DC.soul,Math.min(1,.7*core)); if(spread) drawGlowA(g,0,0,70,DC.soul2,.5*spread); g.restore();
 // head: grille helm and pale crown
 dkJ(g,26,-162,hr,g=>dkP(g,'vg_head',-24,-52,50,66,q=>{ fac(q,[-15,-20,-10,-31,8,-32,17,-22,18,-4,10,9,-6,9,-15,-2],1,-12,'#4a4359',.55,'#0f0c14'); fac(q,[-3,-20,16,-20,18,-5,11,9,1,8,-4,-4],8,-7,'#6d657f',.5,'#1a1522'); poly(q,[-1,-17,7,-14,6,-10,0,-12],'#08060c'); poly(q,[17,-17,10,-14,10,-10,17,-12],'#08060c'); eye(q,3.4,-13.4,2.6,DC.soul,.3); eye(q,13.4,-13.4,2.4,DC.soul,-.1); q.fillStyle='#1a1522'; for(let i=0;i<4;i++) q.fillRect(2+i*3.4,-4,1.4,9);
   fac(q,[-14,-27,-17,-46,-8,-36,-4,-51,3,-37,9,-50,12,-35,20,-44,18,-26,2,-23],2,-32,'#d8c8e8',.45,'#4a3a5a'); glowDot(q,3,-29,5,DC.soul,.9); crackL(q,[-4,-48,-2,-40],DC.soul,.7); }));
 // spiked shoulder plates
 dkP(g,'vg_paul',-92,-200,180,74,q=>{ fac(q,[-86,-142,-84,-164,-70,-196,-56,-172,-44,-190,-34,-166,-28,-146,-44,-134,-70,-130],-56,-158,'#4d465c',.6,'#0f0c14'); fac(q,[-80,-146,-58,-162,-36,-150,-44,-138,-68,-134],-58,-148,'#635b76',.45); fac(q,[40,-166,54,-186,64,-168,76,-172,76,-150,66,-138,44,-146],58,-160,'#413a50',.6,'#0f0c14'); crackL(q,[-70,-180,-64,-164,-70,-152],DC.soul,1.2); });
 // near arm: the tombstone gauntlet
 dkJ(g,-54,-146,aN,g=>dkP(g,'vg_armN',-40,-16,80,146,q=>{ fac(q,[-16,-12,14,-12,20,12,14,40,-12,40,-20,12],0,12,'#3a3446',.55,'#0f0c14'); fac(q,[-24,36,22,36,30,58,28,84,-26,86,-32,60],0,62,'#4b445a',.55,'#0f0c14'); fac(q,[-30,44,28,42,31,52,-32,54],0,48,'#2a2534',.4); fac(q,[-31,66,30,64,31,75,-31,77],0,70,DC.gold2,.45,'#2a1c0a'); fac(q,[-9,60,8,60,12,70,0,82,-12,70],0,69,DC.bone,.5,'#2a2022'); fac(q,[-28,84,28,82,34,100,30,120,12,128,-18,128,-34,116,-36,98],0,104,'#3b3548',.6,'#0f0c14'); for(let i=0;i<4;i++) fac(q,[-30+i*15,110,-17+i*15,109,-18+i*15,126,-28+i*15,125],-23+i*15,117,'#575068',.5,'#0f0c14'); fac(q,[-12,90,10,90,16,102,0,110,-16,102],0,99,'#6d657f',.5,'#1a1522'); crackL(q,[-22,92,-28,104,-20,112],DC.soul,1.4); crackL(q,[20,90,26,102,18,112],DC.soul,1.4); chainL(q,-22,34,20,34,6,'#5a5266',4); underLight(q,-40,-16,80,146,DC.soul,.42); }));
 g.restore(); }
function line2(q,a,b,c,d){ q.strokeStyle='#14101c'; q.lineWidth=1.6; line(q,a,b,c,d); }
function dkDebris(g,x,y,i,t){ g.save(); g.translate(x,y); g.rotate(Math.sin(t*.8+i)*.25+(i%2?.2:-.2)); dkP(g,'deb'+i%3,-16,-20,32,40,q=>{ if(i%3===0){ fac(q,[-10,16,-11,-8,-6,-16,6,-16,11,-8,10,16],0,0,'#5c556c',.5,'#120e18'); q.strokeStyle='#2a2434'; q.lineWidth=2; line(q,0,-10,0,6); line(q,-5,-5,5,-5); } else if(i%3===1) fac(q,[-12,10,-14,-2,-4,-12,8,-10,13,2,6,12],0,0,'#4a4359',.6,'#120e18'); else { q.strokeStyle='#5c556c'; q.lineWidth=5; q.beginPath(); q.arc(0,8,11,Math.PI,TAU*.93); q.stroke(); q.strokeStyle='#8a81a0'; q.lineWidth=1.4; q.beginPath(); q.arc(0,8,12.6,Math.PI,TAU*.93); q.stroke(); } }); g.restore(); }

/* ================= boss 4: Azrakael, Monarch of the End ================= */
function twScythe(g,c){ dkP(g,'tw_sc',-60,-60,110,130,q=>{ q.strokeStyle='#120d1a'; q.lineWidth=6; line(q,0,-46,0,64); q.strokeStyle='#6a2a40'; q.lineWidth=2; line(q,0,-46,0,64); fac(q,[4,-52,-20,-54,-42,-36,-54,6,-36,-24,-14,-36,4,-36],-20,-40,'#d3cbe0',.5,'#2a2236'); underLight(q,-60,-60,110,130,c,.7); glowDot(q,0,-46,12,c,.9); }); }
function drawAzrakael(g,L,S){ const t=S.t, k=S.k||0, act=S.act; let aS=-.12+Math.sin(t*1.3)*.03, rS=0, aP=.5+Math.sin(t*1.5)*.05, rise=0, lean=0, glow=.7+.2*Math.sin(t*2.5), halo=1; const tw=!!L.tw, C0=tw?TW:DC.soul, K=tw?'zt_':'az_';
 const up=kf([[0,0],[.28,1],[.8,1],[1,0]],k);
 if(act==='reap'){ const q=(k*3)%1, n=Math.min(2,Math.floor(k*3)); const d=kf([[0,0],[.4,-1],[.62,1],[1,0]],q); aS=n===1?-.12+d*1.1:-.12+d*1.35; rS=n===1?d*1.5:d*1.9; lean=d*9; if(k>=1) aS=-.12; }
 else if(act==='eclipse'){ aP=.5-1.9*up; glow=1.4; rise=10*up; } else if(act==='cage'){ aP=.5-.75*up; glow=1.2; } else if(act==='army'){ aS=-.12-.5*up; rise=6*up; glow=1.3; }
 else if(act==='chalice'){ aP=.5-1.2*up; glow=1.5; rise=8*up; } else if(act==='scythe'){ aS=-.12-.9*up; rS=kf([[0,0],[.7,-1.3],[.84,1.7],[1,0]],k); rise=26*up; glow=1.7; } else if(act==='recall'){ aP=.5-1.6*up; aS=-.12-.5*up; rise=14*up; glow=1.6; } else if(act==='rays'){ aP=.5-.62*up; glow=1.7; rise=16*up; } else if(act==='end'||act==='judge'||act==='rmeteor'||act==='last'){ aP=.5-2.0*up; aS=-.12-.75*up; rise=34*up; glow=1.8; halo=1+.25*up; }
 if(tw){ const q=1+.03*Math.sin(t*3); g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,0,-128,190*q,C0,.55); g.restore(); g.save(); g.globalAlpha*=.92; g.drawImage(sprMoon(),-105*q,-128-105*q,210*q,210*q); g.restore(); for(let i=0;i<4;i++){ const a=t*.7+i*TAU/4, x=Math.cos(a)*112, y=-104+Math.sin(a)*34; g.save(); g.globalAlpha*=.55+.35*Math.sin(a); g.translate(x,y); g.rotate(a*2.2); g.scale(.42,.42); twScythe(g,C0); g.restore(); } }
 dkHalo(g,0,-100,180,C0,.44); dkFlames(g,0,4,86,120,C0,t*.8,13,.8);
 g.save(); g.translate(lean,-8-rise+Math.sin(t*1.5)*3.5);
 if(S.phase>0||tw) for(const m of [-1,1]) for(let i=0;i<(tw?4:3);i++) dkJ(g,m*12,-132+i*13,0,g=>{ const wz=tw?1.3-i*.08:1; g.scale(m*wz,wz); g.rotate(-.62+i*.42+Math.sin(t*1.7+i*.6)*.09); dkP(g,K+'wing',-6,-26,124,52,q=>{ fac(q,[-2,-5,30,-18,66,-22,116,-10,84,-7,96,4,68,0,74,14,48,5,48,19,28,8,2,8],36,-5,'#211930',.65,'#0b0812'); q.strokeStyle='#5a4a7a'; q.lineWidth=1.6; line(q,0,0,66,-20); line(q,66,-20,112,-10); line(q,40,-14,70,10); underLight(q,-6,-26,124,52,C0,.6); }); });
 // spiked halo — a broken eclipse ring
 g.save(); g.translate(0,-150); g.rotate(Math.sin(t*.5)*.06); g.scale(halo,halo); g.globalCompositeOperation='lighter'; drawGlowA(g,0,0,62,C0,.55*glow); g.globalCompositeOperation='source-over'; dkP(g,K+'halo',-62,-62,124,124,q=>{ q.strokeStyle='#4a3a20'; q.lineWidth=7; q.beginPath(); q.arc(0,0,42,-Math.PI*1.22,Math.PI*.22); q.stroke(); q.strokeStyle='#e8d8b4'; q.lineWidth=4.4; q.beginPath(); q.arc(0,0,42,-Math.PI*1.22,Math.PI*.22); q.stroke(); q.strokeStyle='#fff6e0'; q.lineWidth=1.2; q.beginPath(); q.arc(0,0,43.6,-Math.PI*1.2,Math.PI*.1); q.stroke(); for(let i=0;i<9;i++){ q.save(); q.rotate(-Math.PI/2+(i-4)*.52); const l=i===4?19:12; fac(q,[42,-3.4,42+l,0,42,3.4,37,0],44,0,'#e8d8b4',.45,'#4a3a20'); q.restore(); } }); g.restore();
 // cloak
 const sw=Math.sin(t*1.1)*.02; g.save(); g.translate(0,-126); g.transform(1,0,sw,1,0,0);
 dkP(g,K+'cloak',-88,-10,176,146,q=>{ fac(q,[-16,-4,-34,8,-44,44,-58,86,-82,118,-60,112,-66,130,-44,118,-38,134,-22,118,-8,133,4,118,20,135,30,118,48,130,48,114,74,120,58,86,44,44,34,8,16,-4],0,46,'#1f182b',.6,'#0b0812'); for(const m of [1,-1]){ q.save(); q.scale(m,1); poly(q,[14,2,28,12,42,58,52,104,38,112,26,56],'#30263f'); poly(q,[28,12,33,12,50,58,68,110,52,104,42,58],'#171120'); poly(q,[8,10,14,4,26,60,30,114,20,116,14,60],'#261d34'); q.restore(); } underLight(q,-88,-10,176,146,C0,.6); if(tw) for(const a of [[-30,20,-42,44,-36,66,-52,92],[24,18,34,40,30,62,46,88,40,108],[-14,60,-22,84,-16,104],[12,40,18,72,8,98]]) crackL(q,a,C0,1.5); });
 dkP(g,K+'sash',-24,-2,48,118,q=>{ fac(q,[-14,0,14,0,12,24,18,60,12,54,14,88,6,74,2,112,-3,76,-9,92,-10,56,-18,62,-12,24],0,30,'#cfc6b6',.42,'#3a3040'); poly(q,[-7,4,7,4,4,40,1,80,-4,40],'#efe8da'); q.strokeStyle='#8a7f92'; q.lineWidth=1.2; line(q,-8,24,-6,60); line(q,8,24,8,62); fac(q,[-15,8,0,18,15,8,13,16,0,28,-13,16],0,18,DC.gold,.45,'#3a2408'); fac(q,[-5,14,5,14,5,22,0,28,-5,22],0,19,'#8a4ad8',.5); underLight(q,-24,-2,48,118,C0,.4); }); g.restore();
 // pointing arm (viewer right) with the black chalice
 dkJ(g,34,-114,aP,g=>{ dkP(g,K+'armP',-12,-14,72,40,q=>{ fac(q,[-8,-9,16,-9,40,-6,38,8,30,20,18,12,-6,11],12,0,'#292036',.55,'#0b0812'); fac(q,[34,-7,46,-6,45,7,36,9],40,0,'#cfc6b6',.4,'#3a3040'); fac(q,[44,-5,54,-6,60,-1,50,1,57,4,46,6],50,0,'#15101c',.7); }); if(act==='chalice'){ g.translate(56,-6); g.rotate(-aP); dkP(g,K+'cup',-14,-24,28,34,q=>{ fac(q,[-11,-20,11,-20,8,-8,2,-3,3,4,8,8,-8,8,-3,4,-2,-3,-8,-8],0,-10,'#33283f',.6,DC.gold2); glowDot(q,0,-20,14,C0,1); }); } });
 // shoulders / collar
 dkP(g,K+'collar',-66,-160,132,62,q=>{ for(const m of [1,-1]){ q.save(); q.scale(m,1); fac(q,[2,-124,14,-138,30,-140,58,-152,50,-136,64,-130,50,-122,54,-110,34,-108,12,-106],30,-124,'#33283f',.62,'#0b0812'); fac(q,[4,-122,14,-134,26,-132,22,-116,8,-108],15,-122,'#4a3b5c',.5); q.restore(); } fac(q,[-13,-118,0,-108,13,-118,9,-108,0,-98,-9,-108],0,-108,'#cfc6b6',.4,'#3a3040'); });
 // hooded skull mask and crown
 dkP(g,K+'head',-28,-194,56,84,q=>{ fac(q,[-17,-120,-19,-144,-12,-160,0,-166,12,-160,19,-144,17,-120,0,-112],0,-140,'#241b31',.6,'#0b0812'); poly(q,[-12,-124,-13,-146,0,-156,13,-146,12,-124,0,-114],'#07050a'); fac(q,[-10,-148,0,-153,10,-148,10,-136,6,-126,4,-117,0,-113,-4,-117,-6,-126,-10,-136],0,-136,'#e2dccf',.32,'#3a3040'); poly(q,[-8,-143,-1.5,-138,-2,-134,-8,-137],'#07050a'); poly(q,[8,-143,1.5,-138,2,-134,8,-137],'#07050a'); poly(q,[-1.2,-133,1.2,-133,2,-114,-2,-114],'#07050a'); eye(q,-4.6,-138.4,2.6,C0,.55); eye(q,4.6,-138.2,2.4,C0,-.55); q.strokeStyle='#8a7f92'; q.lineWidth=.9; line(q,-6,-126,-3,-119); line(q,6,-126,3,-119);
   fac(q,[-15,-154,-17,-174,-9,-165,-6,-181,0,-168,6,-181,9,-165,17,-174,15,-154,0,-150],0,-161,DC.gold,.55,'#4a3008'); q.fillStyle='#c84cff'; circ(q,0,-159,2.6); q.fillStyle='#fff0c0'; circ(q,-6,-181,1.6); circ(q,6,-181,1.6); if(tw){ crackL(q,[-2,-152,3,-142,-1,-134,5,-124],C0,1); poly(q,[10,-150,16,-142,12,-128,4,-120,9,-134],'#07050a'); } });
 // scythe arm (viewer left), scythe held upright
 dkJ(g,-36,-114,aS,g=>{ g.scale(-1,1); dkP(g,K+'armS',-12,-14,60,40,q=>{ fac(q,[-8,-9,16,-9,38,-6,36,8,28,20,16,12,-6,11],10,0,'#292036',.55,'#0b0812'); fac(q,[32,-7,44,-6,43,7,34,9],38,0,'#cfc6b6',.4,'#3a3040'); }); g.scale(-1,1); g.translate(-46,0); g.rotate(-aS*.6+rS); DKK=4; dkP(g,K+'scythe',-54,-96,104,222,q=>{ q.strokeStyle='#120d1a'; q.lineWidth=6.4; line(q,0,-72,0,122); q.strokeStyle='#4c4062'; q.lineWidth=2; line(q,-1.4,-72,-1.4,122); for(const y of [-40,10,60]) fac(q,[-4.6,y,4.6,y,4.6,y+7,-4.6,y+7],0,y+3,DC.gold2,.4); fac(q,[-6,-60,6,-60,9,-74,0,-94,-9,-74],0,-74,'#54486a',.6,'#0b0812'); fac(q,[5,-78,24,-84,42,-72,26,-74,8,-66],18,-76,'#8c82a0',.5,'#1a1424'); fac(q,[-4,-82,-22,-84,-40,-66,-49,-36,-50,-4,-42,-34,-30,-54,-14,-64,-4,-64],-28,-64,'#d3cbe0',.5,'#2a2236'); poly(q,[-22,-84,-40,-66,-49,-36,-50,-4,-45,-36,-36,-62],'#ffffff'); glowDot(q,0,-72,12,C0,.9); });
  g.fillStyle='#15101c'; circ(g,0,0,6.4); });
 g.restore(); }

/* ================= the Death Archfiend (rival of the prince) ================= */
function drawArchfiend(g,L,p,S){ const t=S.t, mv=S.mv, act=S.act, k=S.k||0; let rise=0, hair=1; if(act==='hands'||act==='doom'){ rise=kf([[0,0],[.3,1],[.8,1],[1,0]],k)*(act==='doom'?22:5); }
 dkHalo(g,0,-52,74,DC.mag,.38); dkFlames(g,0,2,34,S.rage?62:46,DC.mag,t*1.05,8,S.rage?.95:.7);
 g.save(); g.translate(p.lean||0,(p.dy||0)-rise-(mv?Math.abs(Math.sin(S.ph))*2:0)); if(p.spin){ let c=Math.cos(p.spin); if(Math.abs(c)<.18) c=c<0?-.18:.18; g.scale(c,1); }
 dkJ(g,-4,-72,.1+(mv?.13+Math.sin(S.ph*2)*.05:Math.sin(t*1.5)*.04),g=>dkP(g,'af_cape',-54,-6,66,84,q=>{ fac(q,[8,-3,-10,-5,-24,18,-38,46,-50,62,-34,58,-38,74,-24,62,-18,76,-8,60,-2,72,8,54],-12,26,'#2a1428',.6,'#0d060e'); poly(q,[-8,2,-20,30,-30,54,-20,52,-8,30],'#4a1f46'); underLight(q,-54,-6,66,84,DC.mag,.55); }));
 const s=mv?Math.sin(S.ph):.1, leg=(x,r,dk)=>dkJ(g,x,-34,r,g=>dkP(g,'af_leg'+dk,-10,-4,24,40,q=>{ const c=dk?'#1f1522':'#34263a'; fac(q,[-6,-3,6,-3,7,13,-5,14],0,4,c,.5,'#0d060e'); fac(q,[-5,12,8,11,6,29,-4,30],1,20,shade2(c),.5,'#0d060e'); poly(q,[-5,28,11,30,13,34,-5,34],'#120a14'); fac(q,[-5,9,3,5,9,11,2,17],2,11,DC.gold2,.45); }));
 leg(-5,-s*.45,1); leg(6,s*.45,0);
 dkP(g,'af_robe',-20,-44,40,34,q=>{ fac(q,[-12,-42,12,-42,15,-26,17,-14,10,-18,8,-11,2,-18,-3,-12,-8,-18,-16,-12,-14,-28],0,-28,'#33203a',.5,'#0d060e'); poly(q,[-3,-42,5,-42,6,-20,1,-14,-3,-20],'#8a7a6c'); });
 dkJ(g,-10,-64,.55+s*.12+(act==='hands'?-1.7*Math.sin(Math.min(1,k*3)*Math.PI/2)*(k<.8?1:(1-k)*5):0),g=>dkP(g,'af_arm1',-8,-4,18,38,q=>{ fac(q,[-5,-3,5,-3,6,13,3,24,-4,24,-6,12],0,10,'#241729',.5,'#0d060e'); fac(q,[-3,23,4,23,7,33,2,31,0,35,-3,30,-6,32],0,27,DC.bone2,.4); }));
 dkP(g,'af_body',-30,-88,60,56,q=>{ fac(q,[-13,-70,-6,-76,8,-76,15,-69,12,-52,10,-38,-10,-38,-13,-52],0,-58,'#33263c',.55,'#0d060e'); q.strokeStyle='#a8977f'; q.lineWidth=1.8; for(let i=0;i<4;i++){ q.beginPath(); q.moveTo(-8,-67+i*5.6); q.quadraticCurveTo(1,-62+i*5.6,10,-68+i*5.6); q.stroke(); } glowDot(q,2,-58,10,DC.mag,.85);
  // mantle of thorns and fur
  fac(q,[-26,-66,-22,-79,-10,-84,8,-84,22,-79,27,-66,16,-70,10,-64,2,-71,-6,-64,-14,-70],0,-75,'#4a3040',.6,'#0d060e'); for(const [x,y,h] of [[-24,-76,14],[-16,-81,17],[17,-81,17],[24,-75,14]]) fac(q,[x-4,y+4,x+(x<0?-6:6),y-h,x+4,y+3],x,y-2,'#6b5262',.55,'#0d060e'); q.fillStyle='#2a1a22'; q.fillRect(-11,-44,23,5); fac(q,[-3,-46,6,-46,7,-39,1.5,-34,-4,-39],1.5,-41,DC.gold,.45,'#3a2408'); underLight(q,-30,-88,60,56,DC.mag,.25); });
 // long white hair
 const w=mv?1.6:1; for(let i=0;i<8;i++){ g.strokeStyle=['#efe9f2','#c3b8c8','#ddd4e2','#a99db0'][i%4]; g.lineWidth=2.3-i*.12; g.lineCap='round'; const b=Math.sin(t*3+i*.8)*3*w; g.beginPath(); g.moveTo(-3-i*.5,-94+i*1.6); g.quadraticCurveTo(-13-i*1.7*w,-88+i*3+b*.5,-15-i*2.5*w,-66+i*3.4+b); g.stroke(); }
 dkJ(g,2,-82,(p.head||0)*-.2,g=>dkP(g,'af_head',-16,-54,34,64,q=>{ fac(q,[-8,-3,-9,-14,-2,-21,8,-19,11,-10,8,-1,5,6,0,6],1,-8,'#c9bba9',.42,'#2a1a22'); poly(q,[1,-13,9.6,-12,8.6,-7.4,2.4,-8],'#0d060e'); eye(q,6,-10,2.6,DC.mag,.12); poly(q,[9,-7,11.4,-4,8.6,-3.4],'#0d060e'); poly(q,[2,-2.4,9,-3,7,3,3,3],'#1a0c16'); for(let i=0;i<3;i++) poly(q,[3+i*1.8,-2.6,3.9+i*1.8,.4,4.8+i*1.8,-2.8],DC.ivory); q.strokeStyle='#e9e2ec'; q.lineWidth=1.2; line(q,3,5,2,12); line(q,5,5,5.4,14);
   // three tall golden spires
   for(const [x,h,ww] of [[-6,26,3.4],[1.5,36,4],[9,26,3.4]]) fac(q,[x-ww,-15,x-ww*.7,-20-h*.4,x,-18-h,x+ww*.7,-20-h*.4,x+ww,-15],x,-24,DC.gold,.6,'#4a2e08'); fac(q,[-10,-14,-10,-20,13,-20,12,-13,1,-11],1,-16,'#b98730',.5,'#4a2e08'); q.fillStyle=DC.mag; circ(q,1.4,-16,1.9); }));
 const a=p.a, sx=9, sy=-65, al=19, hx=sx+Math.cos(a)*al+(p.ext||0), hy=sy+Math.sin(a)*al; g.save(); g.translate(hx,hy); g.rotate(a*.55-.45);
 dkP(g,'af_sword',-14,-14,86,28,q=>{ q.strokeStyle='#30202a'; q.lineWidth=3.6; line(q,-12,0,4,0); fac(q,[1,-11,6,-8,8,0,6,8,1,11,3,0],5,0,DC.gold,.5,'#3a2408'); fac(q,[7,-4,18,-6,24,-9,30,-5,42,-7,48,-10,52,-4,68,0,52,4,30,5,7,4],32,-1,DC.bone,.45,'#2a1a22'); crackL(q,[10,0,26,-.6,40,.8,60,0],DC.mag,1); }); g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<4;i++) drawGlowA(g,18+i*13,-2,11+2*Math.sin(t*12+i*2),DC.mag,.5); g.restore(); g.restore();
 g.lineCap='round'; g.strokeStyle='#0d060e'; g.lineWidth=8.4; line(g,sx,sy,hx,hy); g.strokeStyle='#4a3550'; g.lineWidth=5.6; line(g,sx,sy,hx,hy); g.fillStyle=DC.bone; circ(g,hx,hy,3.2);
 g.restore(); }

/* ================= body dispatch (called by art.js drawBody for the 'dk…' bodies) ================= */
const DK_BODY={dkh:{r:10,h:58},dkg:{r:11,h:38},dkr:{r:20,h:88},dkk:{r:20,h:100},dkm:{r:22,h:62},dkw:{r:12,h:78},dkn:{r:17,h:108},dkd:{r:15,h:46},cerb:{r:34,h:158},morg:{r:22,h:178},varg:{r:38,h:206},azra:{r:26,h:196},fiend:{r:15,h:118}};
function drawDkBody(g,def,p,ph,moving,o){ const L=def.look; o=o||{}; DKK=3;
 switch(def.body){
  case 'dkh': drawDkHuman(g,L,p,ph,moving,o); return; case 'dkg': drawDkGhoul(g,L,p,ph,moving,o); return; case 'dkr': drawDkRider(g,L,p,ph,moving,o); return; case 'dkk': drawDkHulk(g,L,p,ph,moving,o); return;
  case 'dkm': drawDkHearse(g,L,p,ph,moving,o); return; case 'dkw': drawDkReaper(g,L,p,ph,moving,o); return; case 'dkn': drawDkMarshal(g,L,p,ph,moving,o); return; case 'dkd': drawDkHound(g,L,p,ph,moving,o); return; }
 const u=o.u, S={t:o.time||0,ph,mv:moving,act:u&&u.act?u.act.id:null,k:u&&u.act?Math.min(1,u.act.t/u.act.dur):0,phase:u?u.phase||0:0,expose:u&&u.expose>0,stagger:u&&u.stagger>0,rage:u&&u.rage};
 DKK=def.body==='fiend'?4:3.4;
 if(def.body==='cerb') drawCerberus(g,L,S); else if(def.body==='morg') drawMorgath(g,L,S); else if(def.body==='varg') drawVarganon(g,L,S); else if(def.body==='azra') drawAzrakael(g,L,S); else if(def.body==='fiend') drawArchfiend(g,L,p,S);
}

/* ================= baked effect pictures of the bosses' skills ================= */
// black moon with a white-violet corona (centre 120,120)
function sprMoon(){ return skBake('moon',240,240,g=>{ g.translate(120,120); g.globalCompositeOperation='lighter'; const r=skRng(41); let gr=g.createRadialGradient(0,0,48,0,0,116); gr.addColorStop(0,'rgba(240,215,255,.95)'); gr.addColorStop(.22,'rgba(190,110,255,.65)'); gr.addColorStop(1,'rgba(120,40,255,0)'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,116,0,TAU); g.fill();
 for(let i=0;i<22;i++){ const an=r()*TAU, l=66+r()*40; poly(g,[Math.cos(an-.07)*56,Math.sin(an-.07)*56,Math.cos(an)*l,Math.sin(an)*l,Math.cos(an+.07)*56,Math.sin(an+.07)*56],'rgba(214,160,255,.55)'); }
 g.globalCompositeOperation='source-over'; g.fillStyle='#07040c'; g.beginPath(); g.arc(0,0,56,0,TAU); g.fill(); fac(g,[-34,-30,0,-48,34,-32,48,0,34,34,0,50,-36,32,-50,0],-4,-6,'#150d22',.5); g.strokeStyle='#ffffff'; g.lineWidth=4; g.beginPath(); g.arc(0,0,56,0,TAU); g.stroke(); g.strokeStyle='rgba(200,130,255,.9)'; g.lineWidth=8; g.globalCompositeOperation='lighter'; g.beginPath(); g.arc(0,0,60,0,TAU); g.stroke(); }); }
// ground burst of angular shards and flame (ground point 200,280)
function sprShard(col){ return skBake('shard'+col,400,310,g=>{ const r=skRng(43), cx=200, by=280; g.globalCompositeOperation='lighter'; g.save(); g.translate(cx,by); g.scale(1,.2); const rg=g.createRadialGradient(0,0,0,0,0,190); rg.addColorStop(0,'rgba(255,255,255,.95)'); rg.addColorStop(.35,rgba(col,.8)); rg.addColorStop(1,rgba(col,0)); g.fillStyle=rg; g.beginPath(); g.arc(0,0,190,0,TAU); g.fill(); g.restore();
 for(let i=0;i<30;i++){ const an=-Math.PI*(.05+.9*(i+.5)/30)+(r()-.5)*.08, up=Math.sin(-an), l=(70+r()*130)*(.45+.7*up), w=8+r()*13, ex=cx+Math.cos(an)*l*1.12, ey=by+Math.sin(an)*l, bx=cx+Math.cos(an)*14, nx=-Math.sin(an)*w, ny=Math.cos(an)*w, mx=cx+Math.cos(an)*l*.42, my=by+Math.sin(an)*l*.42; const gr=g.createLinearGradient(cx,by,ex,ey); gr.addColorStop(0,'rgba(255,250,255,.8)'); gr.addColorStop(.4,rgba(col,.62)); gr.addColorStop(1,rgba(col,.06)); poly(g,[bx,by,mx+nx,my+ny,ex,ey,mx-nx*.7,my-ny*.7],gr); poly(g,[bx,by,mx+nx,my+ny,ex,ey],rgba(col,.2)); }
 for(let i=0;i<40;i++){ const an=-Math.PI*r(), l=60+r()*150, x=cx+Math.cos(an)*l*1.15, y=by+Math.sin(an)*l, s=2+r()*6; poly(g,[x,y-s,x+s*.8,y+s*.2,x-s*.3,y+s],i%3?rgba(col,.9):'rgba(255,240,255,.95)'); } },[[13,.8],[4,.5]]); }
// tall judgement pillar with a ring of light around its head (ground point 160,740)
function sprJudge(col){ return skBake('judge'+col,320,760,g=>{ const r=skRng(47); g.globalCompositeOperation='lighter'; let gr=g.createLinearGradient(90,0,230,0); gr.addColorStop(0,rgba(col,0)); gr.addColorStop(.3,rgba(col,.55)); gr.addColorStop(.5,'rgba(255,245,255,.95)'); gr.addColorStop(.7,rgba(col,.55)); gr.addColorStop(1,rgba(col,0)); poly(g,[104,0,216,0,226,740,94,740],gr); g.fillStyle='rgba(255,255,255,.75)'; g.fillRect(148,0,24,740);
 for(let i=0;i<34;i++){ const x=100+r()*120,y=40+r()*640,h=30+r()*130; poly(g,[x,y,x+3+r()*4,y+h*.5,x,y+h,x-3-r()*3,y+h*.5],`rgba(255,235,255,${(.2+.5*r()).toFixed(2)})`); }
 for(const [y,rx,a] of [[70,150,.95],[84,112,.7],[740-18,140,.8]]){ g.strokeStyle=rgba(col,a); g.lineWidth=10; g.beginPath(); g.ellipse(160,y,rx,rx*.17,0,0,TAU); g.stroke(); g.strokeStyle=`rgba(255,240,255,${a})`; g.lineWidth=2.6; g.beginPath(); g.ellipse(160,y,rx,rx*.17,0,0,TAU); g.stroke(); }
 for(let i=0;i<16;i++){ const s=i%2?1:-1, x=160+s*(20+r()*96), h=60+r()*120; poly(g,[x-9,738,x+s*18,738-h,x+10,738],rgba(col,.55)); } },[[14,.8],[4,.5]]); }
// falling soul meteor, head at 70,330 (falls down-left)
function sprDMeteor(col){ return skBake('dmet'+col,300,380,g=>{ const r=skRng(53); g.globalCompositeOperation='lighter'; const hx=70,hy=310, tx=270,ty=20; let gr=g.createLinearGradient(hx,hy,tx,ty); gr.addColorStop(0,'rgba(255,245,255,.95)'); gr.addColorStop(.25,rgba(col,.8)); gr.addColorStop(1,rgba(col,0)); poly(g,[hx-34,hy-2,hx-6,hy+30,hx+34,hy+8,170,190,tx,ty,140,150,hx-10,hy-40],gr);
 for(let i=0;i<14;i++){ const k=.1+r()*.75, x=hx+(tx-hx)*k+(r()-.5)*70*(1-k*.4), y=hy+(ty-hy)*k+(r()-.5)*50, l=24+r()*60; poly(g,[x,y,x+l*.45,y-l*.9,x+7,y+3],rgba(col,.55)); }
 gr=g.createRadialGradient(hx,hy,0,hx,hy,56); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.4,rgba(col,.85)); gr.addColorStop(1,rgba(col,0)); g.fillStyle=gr; g.beginPath(); g.arc(hx,hy,56,0,TAU); g.fill(); g.globalCompositeOperation='source-over'; fac(g,[hx-20,hy-6,hx-6,hy-20,hx+14,hy-14,hx+21,hy+4,hx+7,hy+20,hx-14,hy+14],hx,hy,'#3a2a50',.6,'#ffffff'); g.globalCompositeOperation='lighter'; crackL(g,[hx-12,hy+4,hx-2,hy-6,hx+4,hy+4,hx+13,hy-3],col,1.6); },[[12,.75],[4,.5]]); }
// occult circle seen from above (radius 240 at 280,280)
function sprDRune(col){ return skBake('drune'+col,560,560,g=>{ g.translate(280,280); g.globalCompositeOperation='lighter'; const R=240, ring=(a,w,c)=>{ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.arc(0,0,a,0,TAU); g.stroke(); }; const rg=g.createRadialGradient(0,0,20,0,0,R); rg.addColorStop(0,rgba(col,.32)); rg.addColorStop(.8,rgba(col,.14)); rg.addColorStop(1,rgba(col,0)); g.fillStyle=rg; g.beginPath(); g.arc(0,0,R,0,TAU); g.fill();
 ring(R,7,rgba(col,1)); ring(R-9,2,'rgba(255,240,255,.9)'); ring(R-44,4,rgba(col,.95)); ring(96,4,rgba(col,.95)); ring(88,1.6,'rgba(255,240,255,.8)'); g.lineJoin='round'; g.strokeStyle='rgba(255,235,255,.85)'; g.lineWidth=3;
 for(const o of [0,TAU/14]){ g.beginPath(); for(let i=0;i<=7;i++){ const an=o+i*3*TAU/7-Math.PI/2; g.lineTo(Math.cos(an)*(R-46),Math.sin(an)*(R-46)); } if(o){ g.strokeStyle=rgba(col,.7); g.lineWidth=2; } g.stroke(); }
 g.strokeStyle='rgba(255,235,255,.9)'; g.lineWidth=3; for(let i=0;i<14;i++){ g.save(); g.rotate(i*TAU/14); g.translate(0,-(R-26)); g.beginPath(); const k=(i*5)%4; if(k===0){ g.arc(0,-3,7,.6,Math.PI-.6,true); g.moveTo(-4,6); g.lineTo(-4,11); g.moveTo(4,6); g.lineTo(4,11); g.moveTo(0,5); g.lineTo(0,10); } else if(k===1){ g.moveTo(-8,8); g.lineTo(0,-10); g.lineTo(8,8); g.moveTo(-5,2); g.lineTo(5,2); } else if(k===2){ g.moveTo(0,-11); g.lineTo(0,11); g.moveTo(-7,-4); g.lineTo(7,-4); g.moveTo(-5,7); g.lineTo(5,7); } else { g.moveTo(-7,-9); g.lineTo(7,-9); g.lineTo(-7,9); g.lineTo(7,9); } g.stroke(); g.restore(); } },[[12,.9],[4,.6]]); }
// soul cage (foot centre 110,300)
function sprCage(){ return skBake('cage',220,330,g=>{ g.save(); g.globalCompositeOperation='lighter'; const rg=g.createRadialGradient(110,190,0,110,190,110); rg.addColorStop(0,'rgba(200,130,255,.55)'); rg.addColorStop(1,'rgba(140,60,255,0)'); g.fillStyle=rg; g.fillRect(0,80,220,220); g.restore(); const bar='#231a33', hi='#a98ad0'; const el=(y,rx,w)=>{ g.strokeStyle=bar; g.lineWidth=w; g.beginPath(); g.ellipse(110,y,rx,rx*.24,0,0,TAU); g.stroke(); g.strokeStyle=hi; g.lineWidth=w*.25; g.beginPath(); g.ellipse(110,y-w*.2,rx,rx*.24,0,0,TAU); g.stroke(); };
 el(288,78,11); el(130,78,9); el(206,79,6); for(let i=0;i<9;i++){ const an=i/8*Math.PI, x=110+Math.cos(an)*78, yo=Math.sin(an)*18; g.strokeStyle=bar; g.lineWidth=7; line(g,x,130+yo,x,288+yo); g.strokeStyle=hi; g.lineWidth=1.6; line(g,x-1.6,130+yo,x-1.6,288+yo); g.strokeStyle=bar; g.lineWidth=6; g.beginPath(); g.moveTo(x,130+yo); g.quadraticCurveTo(x,70,110,50); g.stroke(); g.strokeStyle=hi; g.lineWidth=1.4; g.stroke(); poly(g,[x-5,292+yo,x+5,292+yo,x,308+yo],bar); }
 fac(g,[98,50,110,22,122,50,110,60],110,46,'#6a5490',.5,'#ffffff'); chainL(g,110,22,110,0,0,bar,6); glowDot(g,110,190,46,'#a64dff',.55); },[[7,.5]]); }
// tombstone that falls from the sky (foot centre 60,150)
function sprTomb(){ return skBake('tomb',120,160,g=>{ fac(g,[18,150,14,54,26,24,60,10,94,24,106,54,102,150],58,82,'#5c556c',.5,'#120e18'); g.save(); g.translate(60,84); g.scale(.78,.78); g.translate(-60,-84); fac(g,[18,150,14,54,26,24,60,10,94,24,106,54,102,150],58,82,'#474056',.4); g.restore(); g.strokeStyle='#241e30'; g.lineWidth=8; line(g,60,40,60,104); line(g,38,60,82,60); crackL(g,[30,132,44,116,40,98,54,84],'#a64dff',2); crackL(g,[92,126,80,112,86,96],'#a64dff',2); },[[5,.35]]); }
// dead hand reaching out of the ground (wrist at 50,150)
function sprHand(col){ return skBake('hand'+col,100,170,g=>{ const B=DC.bone; const f=(x0,y0,x1,y1,x2,y2,w)=>{ g.strokeStyle='#2a2230'; g.lineWidth=w+3; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.strokeStyle=B; g.lineWidth=w; g.stroke(); g.fillStyle='#fff6e4'; circ(g,x1,y1,w*.55); }; fac(g,[40,160,42,104,30,84,40,70,64,70,72,86,60,104,62,160],51,100,DC.bone2,.45,'#2a2230'); f(36,80,18,58,22,36,6); f(43,72,34,40,40,12,6.4); f(52,70,54,34,60,6,6.4); f(61,73,72,42,74,18,6); f(66,86,86,74,88,54,6); underLight(g,0,0,100,170,col,.7); },[[8,.5]]); }
// ghost pulled out of a body (centre 40,50)
function sprSoul(col){ return skBake('soulg'+col,80,130,g=>{ g.globalCompositeOperation='lighter'; const gr=g.createLinearGradient(0,10,0,126); gr.addColorStop(0,'rgba(255,240,255,.95)'); gr.addColorStop(.45,rgba(col,.75)); gr.addColorStop(1,rgba(col,0)); poly(g,[40,8,56,18,58,36,72,52,60,56,56,84,46,126,38,96,28,118,26,80,20,56,8,54,22,36,24,18],gr); g.globalCompositeOperation='destination-out'; poly(g,[31,26,37,28,36,34,31,33],'#000'); poly(g,[49,26,43,28,44,34,49,33],'#000'); poly(g,[37,40,43,40,42,48,38,48],'#000'); },[[8,.9],[3,.5]]); }
// dark crescent for the Archfiend (same anchor as the prince's: 190,190)
function sprDCres(col){ return skBake('dcres'+col,380,380,g=>{ const R=130, r=skRng(59); g.translate(190,190); g.globalCompositeOperation='lighter'; g.fillStyle=rgba(col,.42); g.beginPath(); g.arc(0,0,R*1.08,-1.36,1.36); g.arc(-R*.62,0,R*1.03,1.3,-1.3,true); g.closePath(); g.fill(); g.globalCompositeOperation='source-over'; g.fillStyle='#0d060e'; g.beginPath(); g.arc(0,0,R*.97,-1.2,1.2); g.arc(-R*.42,0,R*.98,1.08,-1.08,true); g.closePath(); g.fill(); g.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++){ const an=-1.1+i*.27, a1=an+.12, d=R*(.99), l=R*(1.1+.16*r()); poly(g,[Math.cos(an)*d,Math.sin(an)*d,Math.cos((an+a1)/2)*l,Math.sin((an+a1)/2)*l,Math.cos(a1)*d,Math.sin(a1)*d],rgba(col,.9)); } g.strokeStyle=rgba(col,1); g.lineWidth=9; g.beginPath(); g.arc(0,0,R-3,-1.18,1.18); g.stroke(); g.strokeStyle='rgba(255,240,255,.95)'; g.lineWidth=3.4; g.beginPath(); g.arc(0,0,R-1,-1.1,1.1); g.stroke(); g.strokeStyle=rgba(col,.8); g.lineWidth=2.4; for(let i=0;i<5;i++){ g.beginPath(); g.arc(-R*.1*i,0,R*(.9-.04*i),-.8+.1*i,.8-.1*i); g.stroke(); } for(let i=0;i<40;i++){ const an=(r()-.5)*2.4, d=R*(.35+.7*r()), s=1.5+r()*4, x=Math.cos(an)*d-20*r(), y=Math.sin(an)*d; poly(g,[x,y-s,x+s*.6,y,x,y+s,x-s*.6,y],rgba(col,.8)); } },[[13,.8],[4,.5]]); }
// triple claw slash (centre 130,110)
function sprClaw(col){ return skBake('claw'+col,260,220,g=>{ g.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const o=i*30-30; const A=[40+o*.4,24+o*.1+14, 120+o,70, 200+o*.5,196, 104+o*.9,104]; const gr=g.createLinearGradient(40,20,210,200); gr.addColorStop(0,rgba(col,.1)); gr.addColorStop(.5,'rgba(255,250,250,1)'); gr.addColorStop(1,rgba(col,.2)); g.fillStyle=gr; g.beginPath(); g.moveTo(A[0],A[1]); g.quadraticCurveTo(A[2]+16,A[3]-14,A[4],A[5]); g.quadraticCurveTo(A[6],A[7]+6,A[0],A[1]); g.fill(); g.strokeStyle=rgba(col,.9); g.lineWidth=3; g.stroke(); } },[[11,1],[4,.7]]); }
// jet of fire from a mouth (mouth at 20,150, 560 long)
function sprJet(col,v){ return skBake('jet'+col+v,600,300,g=>{ const r=skRng(61+v*7); g.globalCompositeOperation='lighter'; const lay=(w,c0,c1,a)=>{ const gr=g.createLinearGradient(20,0,580,0); gr.addColorStop(0,rgba(c0,a)); gr.addColorStop(.55,rgba(c1,a*.8)); gr.addColorStop(1,rgba(c1,0)); const P=[20,146]; for(let i=1;i<=9;i++) P.push(20+i*60,150-w*i/9*(.7+.5*r())-(i%2?10:0)); P.push(585,150); for(let i=9;i>=1;i--) P.push(20+i*60,150+w*i/9*(.7+.5*r())+(i%2?0:10)); P.push(20,154); poly(g,P,gr); }; lay(125,col,col,.5); lay(84,'#ffd070',col,.6); lay(40,'#ffffff','#ffd070',.85);
 for(let i=0;i<50;i++){ const x=60+r()*500, y=150+(r()-.5)*220*(x/600), s=2+r()*7; poly(g,[x,y-s*.6,x+s*1.8,y,x,y+s*.6],i%3?rgba(col,.9):'rgba(255,240,200,.95)'); } },[[14,.7],[5,.5]]); }
// upright portal the army steps out of (foot centre 80,210)
function sprPortal(){ return skBake('portal',160,230,g=>{ g.globalCompositeOperation='lighter'; const r=skRng(67); g.save(); g.translate(80,112); g.scale(.56,1); const rg=g.createRadialGradient(0,0,60,0,0,112); rg.addColorStop(0,'rgba(166,77,255,.2)'); rg.addColorStop(.55,'rgba(200,130,255,.95)'); rg.addColorStop(1,'rgba(120,40,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(0,0,112,0,TAU); g.fill(); g.restore(); g.globalCompositeOperation='source-over'; g.fillStyle='#08040e'; ell(g,80,112,40,80); g.globalCompositeOperation='lighter'; g.strokeStyle='rgba(255,235,255,.95)'; g.lineWidth=3; g.beginPath(); g.ellipse(80,112,42,82,0,0,TAU); g.stroke(); for(let i=0;i<4;i++){ g.strokeStyle=`rgba(180,100,255,${.5-.1*i})`; g.lineWidth=2; g.beginPath(); g.ellipse(80,112,32-i*8,66-i*16,r()*.4,r()*3,r()*3+4); g.stroke(); } },[[9,.8]]); }

/* ================= Impossible battlefields (called from buildBackground / drawProp) ================= */
function dkSky(g,C,R,sx,sy){ // huge pale-red moon with facets, torn angular clouds
 const mr=C.moonR||96; let gr=g.createRadialGradient(sx,sy,mr*.8,sx,sy,mr*2.6); gr.addColorStop(0,rgba(C.sun,.5)); gr.addColorStop(1,rgba(C.sun,0)); g.fillStyle=gr; g.fillRect(0,0,VW,VH);
 const n=22, P=[]; for(let i=0;i<n;i++) P.push(sx+Math.cos(i*TAU/n)*mr,sy+Math.sin(i*TAU/n)*mr); g.save(); g.globalAlpha=.95; fac(g,P,sx-mr*.2,sy-mr*.25,C.sun,.16); g.globalAlpha=.22; for(let i=0;i<7;i++){ const an=R()*TAU,d=R()*mr*.7,s=8+R()*20; poly(g,[sx+Math.cos(an)*d-s,sy+Math.sin(an)*d,sx+Math.cos(an)*d,sy+Math.sin(an)*d-s*.7,sx+Math.cos(an)*d+s,sy+Math.sin(an)*d+s*.2,sx+Math.cos(an)*d,sy+Math.sin(an)*d+s*.7],shade(C.sun,-.5)); } g.restore();
 if(C.black){ g.fillStyle='#050308'; g.beginPath(); g.arc(sx+4,sy+2,mr*.86,0,TAU); g.fill(); g.strokeStyle='rgba(240,225,255,.95)'; g.lineWidth=4; g.beginPath(); g.arc(sx+4,sy+2,mr*.87,0,TAU); g.stroke(); }
 for(let i=0;i<13;i++){ const x=R()*VW, y=30+R()*250, w=120+R()*260, h=12+R()*30; g.globalAlpha=(.3+R()*.3)*(PB.on?.35:1); poly(g,[x-w,y,x-w*.55,y-h*.7,x-w*.1,y-h,x+w*.3,y-h*.5,x+w,y-h*.1,x+w*.45,y+h*.4,x-w*.2,y+h*.6],shade(C.sky[i%2?1:0],i%3?-.15:.1)); } g.globalAlpha=1;
 if(C.shards) for(let i=0;i<10;i++){ const x=R()*VW,y=60+R()*220,s=6+R()*16; g.globalAlpha=.55; fac(g,[x-s,y,x-s*.2,y-s*1.4,x+s*.8,y-s*.4,x+s*.3,y+s*1.2],x,y,shadeHex(C.far,.25),.4); } g.globalAlpha=1; }
function shadeHex(h,f){ const n=parseInt(h.slice(1),16), k=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f))).toString(16).padStart(2,'0'); return '#'+k(n>>16)+k((n>>8)&255)+k(n&255); }
function dkCastle(g,cx,by,s,col,win,R){ const T=[[-92,60,16],[-70,92,18],[-46,74,20],[-26,128,18],[-2,176,24],[26,140,18],[48,84,20],[70,104,16],[92,56,16]]; g.save(); g.translate(cx,by); g.scale(s,s); g.fillStyle=col; g.fillRect(-100,-46,200,50); for(const [x,h,w] of T){ g.fillRect(x-w/2,-h,w,h); poly(g,[x-w/2-3,-h,x,-h-w*2.3,x+w/2+3,-h],col); g.fillRect(x-.8,-h-w*2.3-8,1.6,9); g.save(); g.globalAlpha=.22; poly(g,[x-w/2,-h,x-w/2+w*.35,-h,x-w/2+w*.35,0,x-w/2,0],win); g.restore(); g.fillStyle=win; for(let y=-h+8;y<-14;y+=15) if(R()<.6) g.fillRect(x-1.6+(R()-.5)*5,y,2.6,5); g.fillStyle=col; } for(let x=-98;x<98;x+=9) g.fillRect(x,-51,5,6); g.restore(); }
function dkFar(g,C,R,fw){ // jagged low-poly ridges and one landmark
 for(let k=0;k<2;k++){ let x=-60; while(x<fw+60){ const w=120+R()*190, h=(k?60:100)+R()*(k?60:90), px=x+w*(.35+R()*.3); const c=shadeHex(C.far,k?0:.12); poly(g,[x,260,px,260-h,x+w,260],c); poly(g,[px,260-h,x+w,260,px+w*.12,260],shadeHex(c,-.28)); x+=w*.62; } }
 if(C.land==='castle'){ dkCastle(g,fw*.42,250,1.12,shadeHex(C.far,-.45),C.win,R); dkCastle(g,fw*.8,252,.6,shadeHex(C.far,-.35),C.win,R); }
 else if(C.land==='gate'){ for(const gx of [.4,.82]){ const x=fw*gx, s=gx<.5?1:.62; g.save(); g.translate(x,258); g.scale(s,s); const gr=g.createRadialGradient(0,-70,8,0,-70,130); gr.addColorStop(0,rgba(C.win,.95)); gr.addColorStop(1,rgba(C.win,0)); g.fillStyle=gr; g.fillRect(-130,-200,260,200); poly(g,[-38,0,-38,-88,0,-138,38,-88,38,0],C.win); poly(g,[-20,0,-20,-80,0,-112,20,-80,20,0],'#fff0d0'); const c=shadeHex(C.far,-.5); for(const m of [1,-1]){ g.save(); g.scale(m,1); fac(g,[36,2,30,-90,44,-150,66,-196,62,-140,70,-80,74,2],54,-70,c,.4); poly(g,[2,-138,40,-92,46,-130,24,-160,0,-164],c); poly(g,[24,-158,30,-186,38,-146],c); g.restore(); } g.restore(); } }
 else if(C.land==='tomb'){ for(let i=0;i<9;i++){ const x=fw*(i+.5)/9+R()*40, s=.8+R()*1.3, c=shadeHex(C.far,-.3); g.save(); g.translate(x,256); g.rotate((R()-.5)*.24); g.scale(s,s); if(i%3===1){ g.strokeStyle=c; g.lineWidth=12; g.beginPath(); g.moveTo(-34,4); g.lineTo(-34,-60); g.quadraticCurveTo(-32,-98,0,-112); g.quadraticCurveTo(32,-98,34,-60); g.lineTo(34,4); g.stroke(); poly(g,[-5,-108,0,-138,5,-108],c); } else { fac(g,[-24,4,-26,-60,-15,-82,0,-88,15,-82,26,-60,24,4],0,-40,c,.3); g.strokeStyle=shadeHex(c,.25); g.lineWidth=4; line(g,0,-66,0,-30); line(g,-11,-54,11,-54); } g.restore(); } }
 else if(C.land==='tower'){ for(let i=0;i<5;i++){ const x=fw*(i+.4)/5+R()*60, h=150+R()*70, c=shadeHex(C.far,-.42); fac(g,[x-20,260,x-15,260-h*.7,x-24,260-h*.76,x-17,260-h,x,260-h-34,x+17,260-h,x+24,260-h*.76,x+15,260-h*.7,x+20,260],x,260-h*.6,c,.35); const gr=g.createRadialGradient(x,260-h+10,1,x,260-h+10,44); gr.addColorStop(0,rgba(C.win,.95)); gr.addColorStop(1,rgba(C.win,0)); g.fillStyle=gr; g.fillRect(x-46,260-h-36,92,92); g.fillStyle=C.win; g.fillRect(x-3,260-h+4,6,14); } }
}
function dkMid(g,C,R,mw){ let x=-40; while(x<mw+40){ const w=70+R()*130, h=34+R()*76, px=x+w*(.3+R()*.4), c=C.mid; poly(g,[x,200,x+w*.12,200-h*.6,px,200-h,x+w*.86,200-h*.5,x+w,200],c); poly(g,[px,200-h,x+w*.86,200-h*.5,x+w,200,px+w*.05,200],shadeHex(c,-.3)); poly(g,[x+w*.12,200-h*.6,px,200-h,px-w*.03,200-h*.35],shadeHex(c,.16)); if(R()<.3) poly(g,[px-3,200-h+4,px+1,200-h-34,px+5,200-h+4],shadeHex(c,-.2)); x+=w*.72; } g.fillStyle=C.mid; g.fillRect(0,178,mw,24); }
function dkGround(g,C,R,w,h){ for(let i=0;i<46;i++){ const x=R()*w,y=R()*h,s=18+R()*60,sy=s*.26; g.globalAlpha=.14+R()*.16; poly(g,[x-s,y,x-s*.2,y-sy,x+s,y-sy*.2,x+s*.3,y+sy],R()<.5?shadeHex(C.ground[0],.2):shadeHex(C.ground[1],-.4)); } g.globalAlpha=1; for(let i=0;i<8;i++){ let x=R()*w,y=20+R()*(h-40); const p=[x,y]; for(let j=0;j<4;j++){ x+=14+R()*26; y+=(R()-.5)*14; p.push(x,y); } g.save(); g.globalAlpha=.5; crackL(g,p,C.win,.9); g.restore(); } }
function dkProp(g,pr,C,t){ switch(pr.k){
 case 'grave': dkP(g,'pr_grave',-18,-44,36,48,q=>{ fac(q,[-12,2,-13,-24,-8,-34,2,-38,10,-32,14,-22,13,2],0,-17,'#4c455c',.5,'#120e18'); q.strokeStyle='#241e30'; q.lineWidth=2.4; line(q,1,-28,1,-12); line(q,-5,-22,7,-22); poly(q,[-18,3,-12,-3,14,-3,18,3],'#2a2436'); }); break;
 case 'soulpyre': dkP(g,'pr_pyre',-16,-34,32,38,q=>{ q.fillStyle='#15101c'; q.fillRect(-2.6,-22,5.2,24); fac(q,[-13,-24,13,-24,8,-13,-8,-13],0,-19,'#3a3048',.5,'#0b0812'); poly(q,[-9,3,-3,-4,3,-4,9,3],'#241c30'); }); dkFlames(g,0,-22,8,38,C.fire||DC.soul,t+pr.x,4,.95); break;
 case 'hellspike': dkP(g,'pr_hspk',-20,-60,40,64,q=>{ fac(q,[-14,2,-8,-26,-3,-54,3,-28,6,2],-3,-14,'#2c1a22',.55,'#0d060a'); fac(q,[2,2,9,-20,14,-34,17,2],10,-8,'#38222a',.55,'#0d060a'); crackL(q,[-6,-6,-3,-18,-5,-30],DC.hell,1); }); break; } }
