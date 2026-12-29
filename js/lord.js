// WANDERING PRINCE — v0.9.0 the last phase: the Twisted Monarch of the End, his hyper skills, the three fallen bosses, and the rule that no soldier walks past a living boss
// Loaded after death.js and before game.js.
'use strict';

/* ================= Army of Death v0.9.0: bigger, tougher, harder hitting, faster marching ================= */
const DK_SIZE=1.2, DK_BSIZE=1.2, DK_HPX=1.5, DK_ATKX=1.3;   // relative to v0.8.0 (v0.9.1: every size back to 1.2, was 2 and 1.3)
for(const d of [...DEATH,DKX.whelp]) d.sz*=DK_SIZE;
for(const d of [DKX.giant,FIEND,...Object.values(DBOSSES)]) d.sz*=DK_BSIZE;
for(const d of [...DEATH,...Object.values(DKX),...Object.values(DBOSSES)]){ d.hp=Math.round(d.hp*DK_HPX); d.dmg=Math.round(d.dmg*DK_ATKX*10)/10; }

/* ================= hold the line ================= */
// A stage with a boss is won over his body. While he lives no mercenary gets behind him, whatever either of them does;
// and if the army reaches the frontier before he has marched out, he comes at once.
function holdLine(dt){
 const B=G.bossRef;
 if(B&&!B.dead){ const X=Math.min(WORLD-1,B.x-B.rad*.3); for(const f of G.allies) if(!f.isPrince&&f.x>X){ f.x=Math.min(WORLD-1,Math.max(X,f.x-760*dt)); if(f.kbv>0) f.kbv=0; } return; }
 if(!B&&G.si.boss){ const i=G.wave.findIndex(w=>w.boss); if(i<0) return; for(const f of G.allies) if(!f.isPrince&&f.x>WORLD-70){ if(G.wave[i].at>G.t){ const w=G.wave.splice(i,1)[0]; w.at=G.t; G.wave.unshift(w); } f.x=Math.min(f.x,WORLD-1); } }
}
// a boss that charges takes everyone in front of him along, toward the prince’s own end
function dkCarry(u,x0){ const X=u.x-u.rad*.7; for(const f of G.allies) if(!f.isPrince&&f.x>X&&f.x<x0+u.rad) { f.x=X; f.kbv=Math.min(f.kbv||0,-140); f.anim=null; } }
// everyone he leapt over is thrown back the same way
function dkThrowBack(x0,x1,px){ for(const f of G.allies) if(!f.isPrince&&f.x>x0&&f.x<x1){ f.kbv=-6.2*px*(tags(f.def).includes('big')?.6:1); f.stun=Math.max(f.stun,.4); f.anim=null; } }

/* ================= the last phase ================= */
const TW='#ff2f62', TW2='#ffb0c4', TW_HP=120000, TW_DMG=1.5, REB_T=4.8;
const TWISTED={id:205,name:'Azrakael, the Twisted Monarch',role:'Final Boss · Last Phase',cost:0,hp:TW_HP,ar:.4,dmg:DBOSSES[40].dmg*TW_DMG,as:1.6,rng:150,spd:11,body:'azra',sz:DBOSSES[40].sz,tags:['big','boss'],dkb:'azrt',look:{wpn:'scythe',tw:1},phase:[.5],
 desc:'Death died, and did not like it. What stood up again keeps no rules, not even its own.',
 mv:[{n:'Reaper’s Sentence',k:'slash'},{n:'Procession of Fallen Kings',k:'roar'},{n:'Rays of Annihilation',k:'cast'},{n:'Death Scythe',k:'slash'},{n:'Real Meteor',k:'cast'},{n:'The Last Apocalypse',k:'cast'}]};
// the bosses of chapters I–III come back: half of their real HP, 60% of their attack, a basic blow and one signature skill
const MINI_HP=.5, MINI_DMG=.6, MINI=[[10,['bite','roar']],[20,['orb','meteor']],[30,['fist','grav']]].map(([s,ids])=>{ const d=DBOSSES[s]; return Object.assign({},d,{id:d.id+10,sz:d.sz*.62,mini:ids,stage:s,phase:[],role:'Fallen King'}); });
function spawnMini(u,def,x,y){
 const D=G.D, s=def.stage, e=makeUnit(def,1,clamp(x,120,WORLD),clamp(y,LANE_TOP+14,LANE_BOT-6)); e.hp=e.mhp=Math.round(def.hp*(D.hp[0]+D.hp[1]*s)*MINI_HP); e.dmg=def.dmg*(D.dmg[0]+D.dmg[1]*s)*MINI_DMG;
 e.mini=1; e.called=1; e.baseDef=def; e.stun=.8; e.T={}; for(const k of def.mini) e.T[k]=DKA[def.dkb][k]; G.units.push(e);
 if(!SIM){ dkFx({type:'portal',x:e.x,y:e.y+4,dur:1.8,s:1.5}); dkFx({type:'judge',x:e.x,y:e.y,r:90,col:TW,dur:.9}); dkFx({type:'call',u:e,txt:tx(def.name),col:TW2,dur:2.2}); SFX.roar(); G.shake=Math.max(G.shake,10); } return e; }
function dkRebirth(u){
 u.hp=1; u.dead=false; u.inv=99; u.act=null; u.stagger=0; u.shield=0; u.shieldT=0; u.expose=0; u.stun=0; u.reborn=1; u.reb={t:0,x0:u.x,x1:Math.min(u.x,1130),i:0}; G.dth.z.length=0; G.dth.wells.length=0; G.dth.hy=null; G.reborn=(G.reborn||0)+1;
 G.gold+=300; G.surge=Math.min(100,G.surge+50); dkThrowBack(u.x-420,WORLD,170);
 if(!SIM){ skDim(REB_T,.62); SFX.roar(); SFX.skVBoom(0); G.shake=20; slowMo(.5); G.flashS=.4; G.flashC=DC.soul; setBanner(L('rebA'),L('rebB'),2.1); addText(u.x,u.y-hgt(u.def)*.6,'+300','#f0c860',20); }
}
const REB_BAKE=[()=>sprSoft(TW),()=>sprFlame(TW,0),()=>sprFlame(TW,1),()=>sprFlame(TW,2),()=>sprDRune(TW),()=>sprShard(TW),()=>sprJudge(TW),()=>sprDMeteor(TW),()=>sprDCres(TW),()=>sprGiant(),()=>sprGScythe(),()=>sprPortal(),()=>sprMoon(),()=>sprShard(DC.hell),()=>sprDRune(DC.hell),()=>sprClaw(DC.hell),()=>sprClaw(DC.soul),()=>sprDMeteor(DC.soul),()=>portrait(TWISTED,48,40),()=>portrait(TWISTED,150,120),()=>sprBrokenRing()];
function updRebirth(u,dt){
 const R=u.reb, k0=R.t/REB_T; R.t+=dt; const k=R.t/REB_T; u.moving=false; u.x=R.x0+(R.x1-R.x0)*Math.min(1,k*1.4);
 if(!SIM){ if(R.i<REB_BAKE.length&&FRAME%6===0) REB_BAKE[R.i++](); if(k<.55&&FRAME%3===0) dkFx({type:'soul',x:u.x+rnd(-420,420),y:rnd(LANE_TOP,LANE_BOT),u,col:k<.3?DC.soul:TW,dur:1,h:150}); if(FRAME%9===0) G.shake=Math.max(G.shake,3+8*k); }
 if(k0<.55&&k>=.55){ // the crown breaks, the body does not
  u.def=TWISTED; u.baseDef=TWISTED; u.rad=unitRad(TWISTED); u.mhp=TW_HP; u.hp=1; u.dmg*=TW_DMG; u.phase=0; u.scd=null; u.ar=TWISTED.ar; u.rng=TWISTED.rng; dkThrowBack(0,WORLD,120);
  if(!SIM){ G.dth.fx=G.dth.fx.filter(f=>f.type!=='soul'); setBanner(L('lastPhase'),tx(TWISTED.name),2.6); G.flashS=.7; G.flashC=TW; G.shake=26; SFX.skVBoom(0); SFX.roar(); SFX.horn(); for(let i=0;i<7;i++) dkFx({type:'judge',x:u.x+(i-3)*92,y:u.y+(i%2?18:-18),r:80,col:TW,dur:1.1,wait:Math.abs(i-3)*.07}); dkFx({type:'shard',x:u.x,y:u.y,r:250,col:TW,dur:1.1}); dkFx({type:'wave',x:u.x,y:u.y,r:520,col:TW,dur:1}); } }
 if(k>.55) u.hp=Math.max(1,Math.round(TW_HP*Math.min(1,(k-.55)/.4)));
 if(k>=1){ u.reb=null; u.hp=u.mhp=TW_HP; u.inv=0; }
}

/* ================= hyper skills ================= */
// pctR: share of maximum HP that the blow takes, whatever the armour says
function dkPct(z,f){ const [a,b]=z.pctR; return f.mhp*(f.isPrince?a:rnd(a,b))/Math.max(.1,1-(f.wall?Math.min(.9,f.ar*WALL_AR):f.ar||0)); }
const RAY_N=5;
DKA.azrt={
 reap:{n:'Reaper’s Sentence',w:6,cd:2.6,near:185,dur:1.9,ev:[[.005,u=>{ for(const [q,o,r] of [[.18,110,130],[.52,0,160],[.85,125,160]]) dz(u,{x:u.x+u.dir*o,y:u.y,r,wait:q*1.9,show:q===.18?0:(q-.34)*1.9,quiet:1,col:TW}); }],[.18,u=>dkReap(u,110,130,.8,0)],[.52,u=>dkReap(u,0,160,.8,1)],[.85,u=>dkReap(u,125,160,1.2,2)]]},
 recall:{n:'Procession of Fallen Kings',tip:'hyRecall',hy:3,w:20,cd:25,dur:2,ok:u=>dkMiniNext(u)!=null,ev:[[.02,()=>{ if(!SIM){ SFX.dkWarn(); SFX.horn(); } }],[.55,u=>{ const i=dkMiniNext(u); if(i==null) return; u.mi=(i+1)%3; spawnMini(u,MINI[i],u.x-150,(LANE_TOP+LANE_BOT)/2+rnd(-40,40)); G.recalls=(G.recalls||0)+1; }]]},
 rays:{n:'Rays of Annihilation',tip:'hyRays',hy:3,w:5,cd:12,dur:2.5,ev:[[.03,u=>{ if(!SIM) SFX.dkWarn(); const L5=[0,1,2,3,4].sort(()=>Math.random()-.5), n=2+Math.floor(Math.random()*(u.phase>0?3:2)), h=(LANE_BOT-LANE_TOP+16)/RAY_N; for(let i=0;i<n;i++) dz(u,{k:'lane',x0:-40,x1:WORLD+30,y:LANE_TOP-6+h*(L5[i]+.5),w:h-3,dir:-1,wait:1.75+i*.16,m:1.25,kb:60,stun:.45,col:TW,fx:'ray',tie:false}); }]]},
 scythe:{n:'Death Scythe',tip:'hyScythe',hy:3.1,w:4,cd:27,dur:3.4,ev:[[.01,u=>{ dz(u,{k:'all',x:u.x,y:u.y,wait:2.7,pctR:[.3,.5],kb:70,stun:.5,col:TW,fx:'gscythe'}); if(!SIM){ SFX.dkWarn(); SFX.roar(); skDim(3,.42); dkFx({type:'greaper',u,act:u.act,hit:2.7,dur:3.5}); } }]]},
 rmeteor:{n:'Real Meteor',tip:'hyMeteor',hy:5.4,w:4,cd:24,dur:2.6,ev:[[.02,u=>{ if(!SIM){ SFX.dkWarn(); SFX.roar(); skDim(5,.3); } const S=[]; for(let i=0;i<14;i++) S.push(i); S.sort(()=>Math.random()-.5); const cw=(WORLD-40)/7;
   S.forEach((q,i)=>dz(u,{x:clamp(30+cw*((q%7)+.5)+rnd(-22,22),60,WORLD-30),y:(q<7?LANE_TOP+44:LANE_BOT-40)+rnd(-10,10),r:102,wait:1.5+i*.21,m:1.55,stun:.6,kb:40,kbOut:1,col:TW,fx:'rmet',neon:1,tie:false})); const t=dkAim(u); dz(u,{x:clamp(t.x,180,WORLD-180),y:(LANE_TOP+LANE_BOT)/2,r:205,wait:5.1,show:3.3,m:2.4,stun:1,kb:90,kbOut:1,col:TW,fx:'rmet',neon:1,big:1,tie:false}); }]]},
 last:{n:'The Last Apocalypse',tip:'hyLast',hy:4,w:4,cd:31,dur:4.4,ok:u=>u.x<=WORLD-110,ev:[[.01,u=>{ dz(u,{k:'front',x:u.x-u.rad*.4,y:u.y,wait:3.7,pctR:[.4,.4],kb:60,stun:.7,col:TW,fx:'apoc'}); if(!SIM){ SFX.dkWarn(); SFX.roar(); SFX.horn(); skDim(4,.4); } }]]},
 eclipse:Object.assign({},DKA.azra.eclipse,{w:3,cd:15}),
 cage:Object.assign({},DKA.azra.cage,{w:2,cd:18}),
};
function dkMiniNext(u){ for(let q=0;q<3;q++){ const i=((u.mi||0)+q)%3; if(!G.enemies.some(e=>e.mini&&e.def.id===MINI[i].id)) return i; } return null; }
{ const T={eclipse:['hyEclipse',2.8],cage:['hyCage',1.6],army:['hyArmy',2],chalice:['breakShield',6],end:['hyEnd',5.4],judge:['hyJudge',2.9]}; for(const k in T) for(const b of ['azra','azrt']) if(DKA[b][k]){ DKA[b][k].tip=T[k][0]; DKA[b][k].hy=T[k][1]; } }
function dkHyper(u,a){ if(SIM) return; G.dth.hy={u,n:a.n,tip:a.tip,t0:G.t,dur:Math.max(a.hy||a.dur,a.tip?1.6:0),act:u.act,small:!a.tip}; if(a.tip){ G.banner=null; SFX.clang(); } }

/* ================= hyper skills on screen ================= */
// a cut-in says what is coming before it lands, then a small bar counts down until it does
function dkHyperHUD(g){
 const D=G.dth, h=D&&D.hy; if(!h) return; const t=G.t-h.t0, tw=!!(h.u.def.look&&h.u.def.look.tw), C=tw?TW:DC.soul, C2=tw?TW2:DC.soul2; if(t>h.dur||h.u.dead||h.u.reb||G.over){ D.hy=null; return; }
 const CT=h.small?0:1.55, name=tx(h.n); g.save(); g.textBaseline='alphabetic'; g.textAlign='center';
 if(t<CT){ const i=Math.min(1,t/.16), o=t>CT-.22?(CT-t)/.22:1, e=1-Math.pow(1-i,3), y0=166, H=98, X=VW/2;
  g.globalAlpha=o; g.save(); g.beginPath(); g.moveTo(X-470*e-26,y0+H); g.lineTo(X-470*e+26,y0); g.lineTo(X+470*e+26,y0); g.lineTo(X+470*e-26,y0+H); g.closePath(); const gr=g.createLinearGradient(X-470,0,X+470,0); gr.addColorStop(0,'rgba(12,2,14,.2)'); gr.addColorStop(.22,'rgba(12,2,14,.93)'); gr.addColorStop(.78,'rgba(12,2,14,.93)'); gr.addColorStop(1,'rgba(12,2,14,.2)'); g.fillStyle=gr; g.fill(); g.clip();
  g.globalCompositeOperation='lighter'; for(let q=0;q<16;q++){ const l=60+q*37%150, x=X+470-((t*1500+q*173)%1100), y=y0+6+(q*53)%(H-12); g.fillStyle=rgba(C,.10+.05*(q%4)); g.fillRect(x,y,l,2+q%3); } drawGlowA(g,X-300,y0+H*.5,120,C,.55); g.globalCompositeOperation='source-over';
  g.drawImage(portrait(h.u.def,150,120),X-392+40*(1-e),y0-14,170,136); g.restore();
  g.strokeStyle=C2; g.lineWidth=2.5; for(const [y,d] of [[y0,26],[y0+H,-26]]) line(g,X-470*e+d,y,X+470*e+d,y);
  g.font='13px '+FONT; g.fillStyle=C2; g.fillText('◆  '+L('hyper')+'  ◆',X+50,y0+24);
  const z=1+.5*Math.max(0,1-t/.2); g.save(); g.translate(X+50,y0+62); g.scale(z,z); let fs=40; g.font=fs+'px '+FONT; const w=g.measureText(name).width; if(w>560) g.font=Math.floor(fs*560/w)+'px '+FONT; g.lineJoin='round'; g.lineWidth=9; g.strokeStyle=rgba(C,.75); g.strokeText(name,0,0); g.lineWidth=5; g.strokeStyle='#14020c'; g.strokeText(name,0,0); const tg=g.createLinearGradient(0,-34,0,6); tg.addColorStop(0,'#ffffff'); tg.addColorStop(.55,C2); tg.addColorStop(1,C); g.fillStyle=tg; g.fillText(name,0,0); g.restore();
  g.font='16px '+FONT; g.fillStyle='#fff0d0'; g.fillText(L(h.tip),X+50,y0+86,600); }
 else { const k=(t-CT)/Math.max(.1,h.dur-CT); g.font='17px '+FONT; const w=Math.max(200,g.measureText(name).width+56), X=VW/2, y=166; g.fillStyle='rgba(14,3,16,.82)'; rr(g,X-w/2,y,w,30,7); g.fill(); g.strokeStyle=C; g.lineWidth=1.6; rr(g,X-w/2,y,w,30,7); g.stroke(); g.fillStyle=C2; g.fillText(name,X,y+19); g.fillStyle='rgba(255,255,255,.14)'; g.fillRect(X-w/2+10,y+24,w-20,3); g.fillStyle=C; g.fillRect(X-w/2+10,y+24,(w-20)*Math.min(1,k),3); }
 g.restore();
}

/* ================= pictures ================= */
function sprGiant(){ return skBake('greaper',560,560,g=>{ g.translate(280,0);
 const cl=[-70,96,-130,150,-190,250,-236,400,-262,556,-180,520,-120,556,-60,516,0,556,60,516,120,556,180,520,262,556,236,400,190,250,130,150,70,96]; const gr=g.createLinearGradient(0,60,0,556); gr.addColorStop(0,'rgba(34,10,30,.96)'); gr.addColorStop(.5,'rgba(22,6,24,.86)'); gr.addColorStop(1,'rgba(20,4,20,0)'); poly(g,cl,gr);
 g.lineJoin='round'; for(let i=0;i<9;i++){ const x=-170+i*42; g.strokeStyle='rgba(120,30,70,.22)'; g.lineWidth=5; g.beginPath(); g.moveTo(x*.35,130); g.quadraticCurveTo(x*.8,300,x*1.25,500); g.stroke(); }
 for(const m of [1,-1]) poly(g,[m*20,104,m*84,84,m*160,64,m*138,108,m*204,120,m*150,146,m*170,186,m*96,164,m*30,150],'#2c1026');
 poly(g,[-62,150,-74,60,-44,14,0,0,44,14,74,60,62,150,0,176],'#1b0818'); poly(g,[-46,140,-52,66,-28,30,0,20,28,30,52,66,46,140,0,162],'#060207'); g.drawImage(sprSkull(),-50,38,100,112);
 g.globalCompositeOperation='lighter'; for(const x of [-17,17]){ const e=g.createRadialGradient(x,92,0,x,92,26); e.addColorStop(0,'rgba(255,240,240,1)'); e.addColorStop(.3,rgba(TW,.95)); e.addColorStop(1,rgba(TW,0)); g.fillStyle=e; g.fillRect(x-26,66,52,52); }
 g.strokeStyle=rgba(TW,.75); g.lineWidth=3; g.beginPath(); for(let i=0;i<cl.length;i+=2) if(i<10||i>=cl.length-8) (i===0||i===cl.length-8)?g.moveTo(cl[i],cl[i+1]):g.lineTo(cl[i],cl[i+1]); g.stroke(); g.globalCompositeOperation='source-over';
 for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*.3; poly(g,[Math.cos(a-.09)*58,64+Math.sin(a-.09)*58,Math.cos(a)*(i===3?104:86),64+Math.sin(a)*(i===3?104:86),Math.cos(a+.09)*58,64+Math.sin(a+.09)*58],'#5a2438'); }
 },[[14,.5],[4,.4]]); }
function sprGScythe(){ return skBake('gscythe',760,520,g=>{ // hand at 620,420; the blade reaches far to the left
 g.lineCap='round'; g.strokeStyle='#160712'; g.lineWidth=20; line(g,730,506,430,60); g.strokeStyle='#5a2a40'; g.lineWidth=7; line(g,726,498,430,60);
 g.beginPath(); g.moveTo(448,40); g.bezierCurveTo(300,-6,110,60,16,300); g.bezierCurveTo(130,160,270,112,452,112); g.closePath(); const gr=g.createLinearGradient(16,300,448,60); gr.addColorStop(0,'#fff0f4'); gr.addColorStop(.35,'#c9a6b4'); gr.addColorStop(1,'#40202e'); g.fillStyle=gr; g.fill(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba(TW,.95); g.lineWidth=5; g.beginPath(); g.moveTo(16,300); g.bezierCurveTo(130,160,270,112,452,112); g.stroke(); const e=g.createRadialGradient(440,76,0,440,76,46); e.addColorStop(0,'rgba(255,235,240,1)'); e.addColorStop(.35,rgba(TW,.9)); e.addColorStop(1,rgba(TW,0)); g.fillStyle=e; g.fillRect(394,30,92,92);
 },[[12,.6],[3,.45]]); }
function dzDrawLord(g,z,k){ // ground marks that are new in v0.9.0
 if(z.k==='all'||z.k==='front'){ const x0=G.camX-60, x1=z.k==='all'?G.camX+VW+60:z.x, a=.14+.26*k+.06*Math.sin(G.t*14); if(x1<=x0) return; const gr=g.createLinearGradient(0,LANE_TOP-20,0,LANE_BOT+30); gr.addColorStop(0,rgba(z.col,a*.5)); gr.addColorStop(1,rgba(z.col,a)); g.fillStyle=gr; g.fillRect(x0,LANE_TOP-20,x1-x0,LANE_BOT-LANE_TOP+50); } }
function dzNeon(g,z,k){ // Real Meteor: a neon sign that cannot be missed
 g.save(); g.globalCompositeOperation='lighter'; const p=.6+.4*Math.sin(G.t*(12+16*k)), y=1/DZR; g.translate(z.x,z.y); g.scale(1,y); for(const [w,a,c] of [[16,.22,z.col],[8,.5,z.col],[2.6,1,'#fff0f4']]){ g.strokeStyle=rgba(c,a*p); g.lineWidth=w; g.beginPath(); g.arc(0,0,z.r,0,TAU); g.stroke(); const r=z.r*(1.55-.55*k); g.globalAlpha=k; g.beginPath(); g.arc(0,0,r,0,TAU); g.stroke(); g.globalAlpha=1; } g.rotate(G.t*2.2); g.strokeStyle=rgba('#fff0f4',.85*p); g.lineWidth=4; for(let i=0;i<4;i++){ g.rotate(TAU/4); line(g,z.r*.5,0,z.r*1.12,0); } g.restore(); }
function dkDrawLord(g){ // in the air: rays gathering, the giant reaper, the wall of the last apocalypse
 const D=G.dth;
 for(const z of D.z){ const k=Math.min(1,(z.t-(z.show||0))/(z.wait-(z.show||0))); if(z.show&&z.t<z.show) continue;
  if(z.fx==='ray'){ const x=WORLD+26, y=z.y-36, s=Math.min(1,z.t/.3)*.23; g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<2;i++){ g.save(); g.translate(x-i*26,y); g.scale(.42*s*(1-.3*i),s*(1-.3*i)); g.rotate((i?-1:1)*G.t*2.6); g.globalAlpha=.95; g.drawImage(sprDRune(z.col),-280,-280); g.restore(); } drawGlowA(g,x-20,y,20+54*k,z.col,.5+.5*k); drawGlowA(g,x-20,y,8+20*k,'#ffffff',.9); g.fillStyle=rgba(z.col,.25+.45*k); g.fillRect(-60,y-1-2*k,x+40,2+4*k); g.restore(); }
  else if(z.k==='front'){ const x0=G.camX-60, X=z.x; if(X>x0){ g.save(); const a=.1+.3*k; let gr=g.createLinearGradient(0,0,0,VH); gr.addColorStop(0,rgba(z.col,a)); gr.addColorStop(.5,rgba(z.col,a*.45)); gr.addColorStop(1,rgba(z.col,a)); g.fillStyle=gr; g.fillRect(x0,0,X-x0,VH); g.globalCompositeOperation='lighter'; for(let i=0;i<9;i++){ const x=X-60-i*150, h=VH*Math.min(1,k*1.5), w=10+30*k; if(x<x0-60) break; gr=g.createLinearGradient(x-w,0,x+w,0); gr.addColorStop(0,rgba(z.col,0)); gr.addColorStop(.5,rgba(z.col,.5*k+.12*Math.sin(G.t*11+i))); gr.addColorStop(1,rgba(z.col,0)); g.fillStyle=gr; g.fillRect(x-w,LANE_BOT+30-h,w*2,h); } g.strokeStyle=rgba('#ffe0e8',.7+.3*Math.sin(G.t*12)); g.lineWidth=5; line(g,X,0,X,VH); g.restore(); }
   g.save(); const sx=Math.min(X+90,WORLD-20); g.globalCompositeOperation='lighter'; drawGlowA(g,sx,z.y,86,'#bff6ff',.5); g.globalCompositeOperation='source-over'; g.font='bold 20px '+FONT; g.textAlign='center'; g.lineWidth=5; g.strokeStyle='rgba(0,20,30,.9)'; const T='◀ '+L('safe'); g.strokeText(T,sx,z.y+34); g.fillStyle='#eaffff'; g.fillText(T,sx,z.y+34); g.restore(); } }
 for(const f of D.fx) dkLordFx(g,f,true);
}
function dkLordFx(g,f,air){ // the giant reaper stands behind the armies; his scythe passes in front of them
 { if(f.type==='greaper'){ if(f.act.cancel||f.u.dead||f.u.reb){ f.t=f.dur; return; } const a=Math.min(1,f.t/.7)*(f.t>f.hit+.35?Math.max(0,1-(f.t-f.hit-.35)/.45):1), s=1.08, q=clamp((f.t-f.hit+.2)/.34,0,1), e=q*q*(3-2*q), up=Math.min(1,f.t/f.hit), X=G.camX+VW*(.5-.1*e), rot=.06+.2*up-.85*e, y=104+8*Math.sin(f.t*2);
   g.save(); if(!air) skSpr(g,sprGiant(),X,y,280,0,s,s,a*.95); else { g.save(); g.globalAlpha=a; g.translate(X+VW*(.2+.05*up-.42*e),y+372-26*up+60*e); g.rotate(rot); g.scale(1.12,1.12); g.drawImage(sprGScythe(),-620,-420); g.restore(); }
   if(air&&q>0&&f.t<f.hit+.4){ g.globalCompositeOperation='lighter'; const c=f.t<f.hit+.1?1:1-(f.t-f.hit-.1)/.3, W=VW; for(let i=0;i<3;i++){ g.strokeStyle=i===2?`rgba(255,240,245,${(.9*c).toFixed(2)})`:rgba(TW,(.5+.2*i)*c); g.lineWidth=[70,34,9][i]; g.beginPath(); g.ellipse(G.camX+W*.52,LANE_TOP-60,W*.62,190,0,Math.PI*.02,Math.PI*(.02+.96*q)); g.stroke(); } } g.restore(); }
  else if(f.type==='ray'){ const k=f.t/f.dur, a=k<.1?k/.1:Math.pow(1-(k-.1)/.9,.7), y=f.y-36, h=f.w*(.8+.12*Math.sin(G.t*60))*(1-.45*k), x1=WORLD+26; g.save(); g.globalCompositeOperation='lighter'; for(const [m,c,al] of [[2.5,TW,.3],[1.3,TW,.75],[.62,'#ffd0dc',.9],[.3,'#ffffff',1]]){ const gr=g.createLinearGradient(0,y-h*m*.5,0,y+h*m*.5); gr.addColorStop(0,rgba(c,0)); gr.addColorStop(.5,rgba(c,al*a)); gr.addColorStop(1,rgba(c,0)); g.fillStyle=gr; g.fillRect(-80,y-h*m*.5,x1+80,h*m); } for(let i=0;i<9;i++){ const x=x1-((G.t*2200+i*160)%(x1+80)); drawGlowA(g,x,y,22,'#fff0f4',.6*a); } drawGlowA(g,x1,y,90,TW,a); drawGlowA(g,x1,y,40,'#ffffff',a); g.globalAlpha=.4*a; g.fillStyle=TW; g.fillRect(-80,f.y-6,x1+80,12); g.restore(); }
  else if(f.type==='apoc'){ const k=f.t/f.dur, a=k<.08?k/.08:Math.pow(1-(k-.08)/.92,1.1), x0=G.camX-80, X=f.x; if(X<=x0) return; g.save(); g.globalCompositeOperation='lighter'; let gr=g.createLinearGradient(0,0,0,VH); gr.addColorStop(0,`rgba(255,225,232,${(.85*a).toFixed(2)})`); gr.addColorStop(.45,rgba(TW,.6*a)); gr.addColorStop(1,`rgba(255,215,225,${(.9*a).toFixed(2)})`); g.fillStyle=gr; g.fillRect(x0,0,X-x0,VH); for(let i=0;i<8;i++){ const x=X-50-i*(VW/7.4); if(x<x0) break; skSpr(g,sprJudge(TW),x,LANE_BOT+70,160,740,1.1-.4*k,1.1,a); } g.restore(); } }
}
function dzBoomLord(z){
 switch(z.fx){
  case 'ray': dkFx({type:'ray',y:z.y,w:z.w,dur:.75}); G.shake=Math.max(G.shake,14); G.flashS=Math.max(G.flashS||0,.16); G.flashC=TW; SFX.skVBoom(1); break;
  case 'gscythe': G.shake=24; G.flashS=.42; G.flashC=TW; addFx({type:'crack',x:G.camX+VW*.4,y:LANE_BOT-50,dur:2.4,r:320}); for(let i=0;i<9;i++) dkFx({type:'shard',x:G.camX+60+i*(VW-120)/8,y:rnd(LANE_TOP+20,LANE_BOT),r:64,col:TW,dur:.7,wait:(8-i)*.03}); SFX.skVBoom(0); SFX.skZ(1); break;
  case 'rmet': dkFx({type:'shard',x:z.x,y:z.y,r:z.r*1.2,col:TW,dur:.85}); dkFx({type:'judge',x:z.x,y:z.y,r:z.r*.62,col:TW,dur:.6}); dkFx({type:'wave',x:z.x,y:z.y,r:z.r*1.25,col:TW,dur:.5}); addFx({type:'crack',x:z.x,y:z.y,dur:2.2,r:z.r*1.2}); addFx({type:'boom',x:z.x,y:z.y,r:z.r*1.3,col:'#ff8040',dur:.6}); G.shake=Math.max(G.shake,z.big?26:13); G.flashS=Math.max(G.flashS||0,z.big?.4:.1); G.flashC=TW; if(z.big) SFX.skVBoom(0); else SFX.boom(); break;
  case 'apoc': dkFx({type:'apoc',x:z.x,dur:1.25}); G.shake=28; G.flashS=.5; G.flashC=TW; SFX.skVBoom(0); SFX.roar(); SFX.boom(); break; } }
