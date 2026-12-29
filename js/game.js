// WANDERING PRINCE — game logic & UI
'use strict';
/* ================= save ================= */
const SAVE_KEY='wcrown_save_v1';
function defaultSave(){ return {v:1,unlocked:1,stars:{},best:{},up:{blade:0,vigor:0,mend:0,treasury:0,chest:0,drill:0,arms:0,mail:0,march:0,fang:0,might:0,spoils:0,rhythm:0},spent:0,honor:0,diff:'easy',hard:{unlocked:1,stars:{},best:{}},extreme:{unlocked:1,stars:{},best:{}},impossible:{unlocked:1,stars:{},best:{}},ess:0,tr:{oath:0,edge:0,will:0,arts:0,legion:0,ward:0},items:{},equip:{sunCrown:true,dawnBanner:true},bgm:0,music:true,sfx:true,mVol:.7,sVol:.75,gfx:'auto',lang:'en',ctrlA:1,skSeen:0,daily:null}; }
function loadSave(){ try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)); if(s&&s.v===1){ const d=defaultSave(); Object.assign(d,s); d.up=Object.assign(defaultSave().up,s.up||{}); d.hard=Object.assign({unlocked:1,stars:{},best:{}},s.hard||{}); d.extreme=Object.assign({unlocked:1,stars:{},best:{}},s.extreme||{}); d.impossible=Object.assign({unlocked:1,stars:{},best:{}},s.impossible||{}); d.tr=Object.assign(defaultSave().tr,s.tr||{}); d.equip=Object.assign(defaultSave().equip,s.equip||{}); if(!DIFFS[d.diff]) d.diff='easy'; return d; } }catch(e){} return defaultSave(); }
let SAVE=loadSave();
if(!SAVE.ess09){ SAVE.ess09=1; const st=(SAVE.impossible||{}).stars||{}; for(const k in st) if(st[k]>0) SAVE.ess=(SAVE.ess||0)+3*Math.floor((k-1)/10); }   // v0.9.0: stages already cleared are paid the new, higher first-clear essence once
// ?open=impossible — a look-around tour for the operator: every Impossible stage is open, and nothing is saved while it is on
const TOUR=new URLSearchParams(location.search).get('open')==='impossible';
if(TOUR){ SAVE.impossible={unlocked:40,stars:{},best:{}}; SAVE.diff='impossible'; SAVE.ess=Math.max(SAVE.ess||0,60); SAVE.skSeen=4; }
function persist(){ if(SIM||TOUR) return; try{ localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE)); }catch(e){} }
// v0.2.1: Easy progress lives in SAVE.stars/unlocked/best (as before), Hard in SAVE.hard. Stars of both become shards.
function PR(d){ const k=d||SAVE.diff; return k==='hard'?SAVE.hard:k==='extreme'?SAVE.extreme:k==='impossible'?SAVE.impossible:SAVE; }
function starsOf(d){ let n=0; const st=PR(d).stars; for(const k in st) n+=st[k]; return n; }
function totalStars(){ return starsOf('easy')+starsOf('hard')+starsOf('extreme')+starsOf('impossible'); }
function hardOpen(){ return (SAVE.stars[40]||0)>0; }
function extremeOpen(){ return (SAVE.hard.stars[40]||0)>0; }   // v0.5.0: clear Hard stage 40
function impossibleOpen(){ return TOUR||(SAVE.extreme.stars[40]||0)>0; }   // v0.8.0: clear Extreme stage 40
// stage title: Extreme fields are named after their battlefield (boss stages after the boss)
function stageTitle(s,dk){ if(isX(dk)){ const b=bossOf(dk,s); return b?tx(b.name):tx(CH(chOf(dk,Math.floor((s-1)/10))).name)+' '+((s-1)%10+1); } return tx(STAGE_NAMES[s-1]); }
// v0.4.0 armory ranks: Easy caps every upgrade at 5; once Hard is open ranks 6–10 can be forged, and they only count in Hard
const ARM_E=5, ARM_H=10;
function armCap(){ return hardOpen()?ARM_H:ARM_E; }
function armCost(lv){ return lv<ARM_E?lv+1:3; }
function upEff(dk){ const o={}; for(const k in SAVE.up){ const v=SAVE.up[k]||0; o[k]=LEG_K.has(k)?(isX(dk)?v:0):(dk!=='easy'?v:Math.min(ARM_E,v)); } return o; }   // v0.6.0 Legacy counts only in Extreme (and Impossible)
function drillMul(lv){ return 1-.08*Math.min(lv,ARM_E)-.04*Math.max(0,lv-ARM_E); }   // ranks 6–10: −4% each (−60% at 10)
function itemOn(k){ return SIM?Q.get('items')==='1':!!(SAVE.items[k]&&SAVE.equip[k]); }
function shards(){ return totalStars()+(SAVE.honor||0)-SAVE.spent; }   // stars + honor shards (v0.1.9) - spent

/* ================= prince heal economy ================= */
const HEAL_PER_G=(q=>q!=null?+q:2)(new URLSearchParams(location.search).get('hr'));   // HP restored per 1 gold (1 G : 2 HP at rank 0; ?hr= overrides for sims, 0 = free)
const HEAL_SPEED=(q=>q!=null?+q:.045)(new URLSearchParams(location.search).get('hs'));  // share of max HP restored per second while Q is held
const BOT_ABUSE=new URLSearchParams(location.search).get('bh')==='1';                   // sim: prince stands at the front holding Q

/* ================= graphics quality ================= */
// level 2 = full, 1 = reduced, 0 = low (no vignette/dust, half particles). Auto drops a step when frames run slow.
const GFX={mode:SAVE.gfx||'auto',drop:0,level:2,ema:16,lastDrop:0};
function gfxLevel(){ GFX.level=GFX.mode==='low'?0:GFX.mode==='high'?2:Math.max(0,2-GFX.drop); }
function gfxResCap(){ if(GFX.mode==='low') return 1; if(GFX.mode==='high') return 2; return Math.max(.75,(matchMedia('(pointer:coarse)').matches?1.25:1.5)-.25*GFX.drop); }
gfxLevel();

/* ================= globals ================= */
const Q=new URLSearchParams(location.search);
const SIM=Q.get('sim')==='1', BOT=SIM||Q.get('bot')==='1';
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d');
let RES=1, SCALE=1, OFFX=0, OFFY=0;
const keys={}; const TOUCH={mx:0,my:0,atk:false,heal:false};
let MODE='title', G=null, uidN=1, lastT=0, FRAME=0;
const TS={t:0,bg:null,px:0};
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const tags=d=>d.tags||[];
function unitRad(def){ return ({human:10,horse:20,warg:20,gryphon:18,golem:20,minotaur:18,wraith:12,dragon:34,machine:22}[def.body]||(DK_BODY[def.body]||{r:10}).r)*(def.sz||1); }
function depthScale(y){ return .92+(y-LANE_TOP)/(LANE_BOT-LANE_TOP)*.12; }
function fmtTime(s){ s=Math.floor(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }

/* ================= reserve mercenaries (v0.2.0) ================= */
// clear rate = stars earned on the stages before this one / their maximum. Every 20% lets one cheaper unit below the
// stage's permitted range be summoned too (max 5), never more than 10 units in all (hotkeys 1–0).
const CR_OVR=Q.get('cr')!=null?+Q.get('cr'):null;   // sim override
function clearRate(s){ if(CR_OVR!=null) return CR_OVR; if(s<=1) return 0; let n=0; for(let i=1;i<s;i++) n+=Math.min(3,PR().stars[i]||0); return n/(3*(s-1)); }
function reserveDepth(s){ return Math.min(5,Math.floor(clearRate(s)*5+1e-6)); }
function effLo(si){ return Math.max(1,Math.min(si.lo,Math.max(si.lo-reserveDepth(si.s),si.hi-9))); }

/* ================= battle setup ================= */
function genQueue(si,H,k){
 const R=mulberry(si.s*7919+3); const q=[]; let b=si.budget*(k||1);
 const pool=H.filter(e=>e.id>=si.elo&&e.id<=si.ehi);
 const ws=pool.map((e,i)=>.7+i/pool.length*.9); const tot=ws.reduce((a,b)=>a+b,0);
 // opening: two cheap units
 q.push(pool[0]); q.push(pool[0]); b-=pool[0].cost*2;
 while(b>0){ let r=R()*tot, pick=pool[0]; for(let i=0;i<pool.length;i++){ r-=ws[i]; if(r<=0){ pick=pool[i]; break; } } q.push(pick); b-=pick.cost; }
 return q;
}
function makePrince(s){
 const up=upEff(G?G.dk:SAVE.diff);
 const mhp0=Math.round(480*(1+.15*up.vigor)*(1+s*.02)), dmg0=26*(1+.12*up.blade)*(1+s*.025), T=G?G.tr:trFor(SAVE.diff), mhp=Math.round(mhp0*T.will);   // v0.8.0: mhp0 / dmg0 = before Transcendence (the Archfiend is measured against these)
 return {isPrince:1,id:0,side:0,dir:1,x:150,y:490,hp:mhp,mhp,mhp0,dmg0,root:0,dmg:dmg0*T.edge,ar:.2,rad:11,spd:178,
  swing:null,lastSwing:-1,healing:false,dead:false,reviveT:0,walkPh:0,moving:false,flash:0,kbv:0,stun:0,inv:0,
  healRate:HEAL_SPEED,healEff:1+.15*up.mend,def:{id:0,tags:[],name:'Prince',cost:0,look:itemOn('sunCrown')?SUN_LOOK:PRINCE_LOOK,body:'human',sz:1.14}};
}
// v0.5.0 Extreme: nothing sealed, wider enemy pool (vanguard and queue draw from 3 more enemy kinds each way)
function stageFor(s,dk){ const D=DIFFS[dk]||DIFFS.easy; const si=stageInfo(s); return D.allUnits?Object.assign({},si,{boss:bossOf(dk,s),lo:1,hi:UNITS.length,elo:Math.max(1,si.elo-D.wide),ehi:Math.min(12,si.ehi+D.wide)}):si; }
function newBattle(s){
 const dk=SIM?(Q.get('diff')||'easy'):SAVE.diff, D=DIFFS[dk]||DIFFS.easy; const si=stageFor(s,dk);
 const lo=D.allUnits?1:effLo(si); const up=upEff(dk); const bgCh=chOf(dk,si.ch), HOST=hostOf(dk);
 const sup=D.supply?(D.supplyAt[s]||D.supply[si.ch+(si.boss?4:0)]):1;   // v0.9.0 Impossible: war supplies, more starting gold and gold income
 const dv=a=>a[0]+a[1]*s, bh=si.boss&&D.bossHost?D.bossHost[si.ch]:(D.ease&&D.ease[s])||1;   // Impossible boss stages: the boss is the fight, so fewer soldiers march with him
 G={s,si,lo,dk,D,bm:si.boss&&D.bossMarch?D.bossMarch:null,tr:trFor(dk),hm:dv(D.hp),dm:dv(D.dmg),im:dv(si.boss&&D.bossMarch?D.bossMarch.inc:D.inc)*bh,towerT:1,t:0,units:[],projs:[],fx:[],texts:[],parts:[],allies:[],enemies:[],
  gold:Math.round((si.start+up.chest*40)*sup),inc:(si.inc+up.treasury*.8)*sup,eGold:si.estart*D.start*bh,queue:genQueue(si,HOST,(D.host||1)*bh),qi:0,
  camX:0,shake:0,hitstop:0,over:null,overT:0,kills:0,falls:0,summons:0,cds:{},cdMax:{},
  bg:SIM?null:bgFor(bgCh,s),bgCh,stName:stageTitle(s,dk),slow:1,banner:null,tut:s===1?0:-1,tutT:0,
  allowed:UNITS.filter(u=>u.id>=lo&&u.id<=si.hi),bot:{target:null,wait:0},rally:0,surge:0,surgeT:0,boxes:[],boxAt:[],omenAt:[],meteors:[],rain:null,omenN:0,rival:null,rivalAt:-1,rivals:0,wallT:0,walls:0,healStacks:0,buffs:{fury:0,guard:0,crit:0,gale:0},boxN:0,boxSpawned:0,inHeal:false,surges:0,elites:0,towerShots:0,qNext:3,bigNext:15,healHP:0,healG:0,dust:[],paused:false,bossRef:null};
 // opening wave: marches out from the goal line in a staggered column (no unit ever holds a safe zone)
 const R=mulberry(s*131+7); const pool=HOST.filter(e=>e.id>=si.elo&&e.id<=si.ehi);
 // v0.1.9: big units (troll, ogre...) never march in the opening column, and after chapter II it is spaced 2.5 s apart
 const gp=pool.filter(e=>!tags(e).includes('big')); const gpool=gp.length?gp:pool; const gap=s>20?2.5:2;
 G.wave=[]; for(let i=0;i<si.garrison;i++) G.wave.push({def:gpool[Math.floor(R()*gpool.length)],at:5+i*gap*((G.bm||D).pace||1)});
 if(si.boss) G.wave.push({def:si.boss,at:si.boss.at||12,boss:1});   // per-boss march time (stage 10: 30 s)
 G.wave.sort((a,b)=>a.at-b.at);
 G.boxAt=boxPlan(); G.omenAt=omenPlan();
 G.rivalAt=((D.rival||D.fiend)&&s%5===0)||(SIM&&Q.get('rival')==='1')?(Q.get('rivalt')!=null?+Q.get('rivalt'):(D.fiend&&si.boss?70:22)):-1;
 G.hostTotal=G.queue.length+G.wave.length;
 G.up=up; G.prince=makePrince(s); skInit(); if(!SIM&&PB.on) pbSetEnv(bgCh); dkInit();
 if(itemOn('dawnBanner')) G.rally=1;   // Banner of Dawn: start at War Banner level 1
 if(!SIM){
  buildCards(); pbPlan();
  for(let i=0;i<40;i++) G.dust.push({x:Math.random()*VW,y:Math.random()*VH,v:rnd(20,70),s:rnd(.5,2)});
  setBanner(L('stage',s)+' · '+G.stName, tx(CH(bgCh).name), 3);
  if(si.boss) setTimeout(()=>{},0);
 }
}
function makeUnit(def,side,x,y){
 const si=G.si; const e=side===1;
 let hpM=e&&!tags(def).includes('boss')?si.hpM:1, dmM=e&&!tags(def).includes('boss')?si.dmgM:1, spM=1;
 if(e){ hpM*=G.hm; dmM*=G.dm; }
 if(!e){ const up=G.up, rl=1+RALLY_STEP*(G.rally||0); hpM=(1+.06*(up.mail||0))*rl*G.tr.legion; dmM=(1+.06*(up.arms||0))*rl*G.tr.legion; spM=1+.05*(up.march||0); }   // Barracks + War Banner
 const asM=e?1:1/(1+.025*(G.up.rhythm||0));   // v0.6.0 Legacy: Battle Rhythm
 return {id:uidN++,def,side,dir:side?-1:1,x,y,hp:def.hp*hpM,mhp:def.hp*hpM,ar:def.ar,dmg:def.dmg*dmM,as:def.as*asM,rng:def.rng,spd:def.spd*UNIT_SPD*spM,
  cd:rnd(0,.4),anim:null,walkPh:rnd(0,6),moving:false,stun:0,kbv:0,flash:0,dead:false,deadT:0,rad:unitRad(def),dist:0,
  boss:tags(def).includes('boss'),healer:def.mv.some(m=>m.hit==='heal'),healR:Math.max(0,...def.mv.filter(m=>m.hit==='heal').map(m=>m.r*.96)),lastMv:-1,fly:tags(def).includes('fly')};
}
function spawnEnemy(def,x,y){
 const base=def; if(G.dk!=='easy'&&G.s===40&&def.id===104) def=Object.assign({},def,{sz:def.sz*1.5});   // v0.5.0: Hard/Extreme Wyrm drawn 1.5x (HP unchanged)
 const u=makeUnit(def,1,x!=null?x:WORLD,y!=null?y:rnd(LANE_TOP+10,LANE_BOT-10));
 // v0.2.0 elites: from stage 21, (stage-20)% of enemies come crowned: HP ×1.6, attack ×1.25, bounty ×3, Surge +20
 const ec=G.D.elite?Math.max(0,G.s-G.D.eliteFrom)*G.D.elite:Math.max(0,G.s-20)*.01;   // easy: (s-20)%, hard: (s-10)×0.8%
 if(!u.boss&&ec>0&&Math.random()<ec){ u.elite=true; u.hp*=1.6; u.mhp*=1.6; u.dmg*=1.25; G.elites++; }
 u.baseDef=base; G.units.push(u);
 if(u.boss) G.bossRef=u;
 return u;
}
function summon(def){
 if(!G||G.over||MODE!=='battle') return false;
 if(def.id<G.lo||def.id>G.si.hi){ SFX.deny(); return false; }
 if((G.cds[def.id]||0)>0){ SFX.deny(); return false; }
 if(G.gold<def.cost){ SFX.deny(); flashGold(); return false; }
 if(G.units.filter(u=>u.side===0&&!u.dead).length>=70){ SFX.deny(); return false; }
 G.gold-=def.cost; const cd=def.cd*drillMul(G.up.drill); G.cds[def.id]=cd; G.cdMax[def.id]=cd;
 const u=makeUnit(def,0,-10,rnd(LANE_TOP+10,LANE_BOT-10)); G.units.push(u); G.summons++;
 if(!SIM){ SFX.summon(def.id); addFx({type:'pillar',x:u.x+10,y:u.y,dur:.6,col:'#e8c77a'}); }
 if(G.tut===2) G.tut=3;
 return true;
}

/* ================= Hard: enemy watchtower (v0.2.1) ================= */
// a prince inside the last towerX px of the field is shot every towerGap s (5% of his max HP, before armour); allies in the path take it first
function towerTick(dt){
 const P=G.prince, D=G.D; const inZone=!P.dead&&P.x>WORLD-D.towerX;
 if(!inZone){ G.towerT=Math.max(G.towerT,.7); return; }
 G.towerT-=dt; if(G.towerT>0) return; G.towerT=D.towerGap; G.towerShots++;
 G.projs.push({kind:'bolt',mode:'line',side:1,src:{dir:-1,def:{tags:[],name:'Watchtower'},side:1},dmg:P.mhp*D.towerDmg/(1-P.ar),aoe:0,kb:18,stun:0,
  pierce:1,hit:[],t:0,col:'#ff8a50',big:false,tgt:null,x:WORLD+40,y:P.y,z:110,vx:-950,vy:0,vz:0,life:2});
 if(!SIM){ addFx({type:'ring',x:WORLD+40,y:LANE_TOP,r:26,col:'#ff8a50',dur:.35}); SFX.swing(.4); }
}

/* ================= v0.4.0 Lucky Caches (Hard, stage 21+) & timed boons ================= */
// 0, 1 or 2 neon caches per stage (25% / 45% / 30%); only the prince can open one; each grants one random boon
const BOX_FX=['gold','fury','guard','crit','gale','spark','a9','a10','a11','a12','a13','a14','a15'], BOX_W=[6,4,4,4,4,2,2,2,2,1,1,1,1], BUFF_T=30;
// v0.7.0 reinforcements: free mercenaries (#9–#15) appear around the prince — how many of each kind
const GIFT_N={9:2,10:2,11:1,12:1,13:2,14:1,15:2};
const BUFF_COL={bless:'#d29bff',datk:'#ff9a70',ddef:'#8fd8ff',heal:'#c8ffb8',wall:'#7fe3ff',surge:'#ffe27a',fury:'#ff8a50',guard:'#7fe3ff',crit:'#ffd34a',gale:'#9aff8a'};
function boxPlan(){
 const on=(G.dk==='hard'&&G.s>=21)||isX(G.dk)||(SIM&&Q.get('box')==='1'); if(!on) return [];
 const r=Math.random(), n=Q.get('boxn')!=null?+Q.get('boxn'):(r<.25?0:(r<.7?1:2)); const out=[]; let t=Q.get('boxt')!=null?+Q.get('boxt'):rnd(16,45);
 for(let i=0;i<n;i++){ out.push(t); t+=rnd(28,50); } return out;
}
function boxTick(dt){
 if(G.boxAt.length&&G.t>=G.boxAt[0]){ G.boxAt.shift(); const x=rnd(WORLD*.3,WORLD*.68), y=rnd(LANE_TOP+16,LANE_BOT-12); G.boxes.push({x,y,t:0,life:26}); G.boxSpawned++;
  if(!SIM){ addFx({type:'pillar',x,y,dur:1.2,col:'#ff5cf0'}); addText(x,y-70,L('boxAppear'),'#ff9cf6',17); SFX.boxIn(); } }
 const P=G.prince;
 for(const b of G.boxes){ b.t+=dt; if(b.t>=b.life){ b.dead=true; continue; }
  if(!P.dead&&Math.abs(P.x-b.x)<34&&Math.abs(P.y-b.y)<26){ b.dead=true; openBox(b); } }
 if(G.boxes.length) G.boxes=G.boxes.filter(b=>!b.dead);
}
function openBox(b){
 let tot=0; for(const w of BOX_W) tot+=w; let r=Math.random()*tot, k=BOX_FX[0];
 for(let i=0;i<BOX_FX.length;i++){ r-=BOX_W[i]; if(r<=0){ k=BOX_FX[i]; break; } }
 if(BOX_FX.includes(Q.get('boxfx'))) k=Q.get('boxfx');   // test hook
 if(BOX_FX.includes(window.BOXFX_FORCE)) k=window.BOXFX_FORCE;
 G.boxN++; G.lastBox=k; let sub;
 if(k==='gold'){ const v=Math.round(rnd(50,300)/10)*10; G.gold+=v; sub=L('boxGold',v); }
 else if(k==='spark'){ G.surge=Math.min(100,G.surge+50); sub=L('boxSpark'); }
 else if(k[0]==='a'){ const id=+k.slice(1), def=UNITS[id-1], n=GIFT_N[id]||1, P=G.prince;
  for(let i=0;i<n;i++){ const u=makeUnit(def,0,clamp(P.x+(i-(n-1)/2)*44+P.dir*16,30,WORLD-60),clamp(P.y+(i%2?22:-22)*(n>1?1:0),LANE_TOP,LANE_BOT)); G.units.push(u); G.gifts=(G.gifts||0)+1; if(!SIM){ addFx({type:'pillar',x:u.x,y:u.y,dur:1.1,col:'#ffd36a'}); addFx({type:'ring',x:u.x,y:u.y,r:60,col:'#ffd36a',dur:.5}); } }
  sub=L('boxAlly',tx(def.name),n); if(!SIM) SFX.summon(id); }
 else { G.buffs[k]=BUFF_T; sub=L('box_'+k); }
 if(!SIM){ setBanner(L('boxName'),sub,2.6); addFx({type:'ring',x:b.x,y:b.y,r:130,col:'#ff5cf0',dur:.6}); addFx({type:'ring',x:b.x,y:b.y,r:76,col:'#7fe3ff',dur:.45});
  for(let i=0;i<36;i++) addPart(b.x+rnd(-10,10),b.y,rnd(10,40),rnd(-220,220),rnd(-60,60),rnd(80,260),.9,i%2?'#ff7cf4':'#7fe3ff',3,'ember'); SFX.boxOpen(); }
}
function drawBoxes(g){
 for(const b of G.boxes){ const left=b.life-b.t; if(left<5&&Math.floor(left*6)%2) continue;   // blinks for its last 5 s
  const bob=Math.sin(G.t*3+b.x)*4;
  g.save(); g.translate(b.x,b.y);
  g.fillStyle='rgba(255,92,240,.2)'; g.beginPath(); g.ellipse(0,0,24,7,0,0,TAU); g.fill();
  g.globalCompositeOperation='lighter';
  g.fillStyle='rgba(255,92,240,.10)'; g.fillRect(-10,-180,20,180); g.fillStyle='rgba(127,227,255,.10)'; g.fillRect(-3,-180,6,180);   // beam: visible from afar
  drawGlow(g,0,-24+bob,50,'#ff5cf0',.5+.2*Math.sin(G.t*6));
  g.globalCompositeOperation='source-over';
  g.translate(0,-24+bob); g.rotate(Math.sin(G.t*2)*.12);
  g.fillStyle='#1a0a26'; rr(g,-14,-14,28,28,5); g.fill();
  g.lineWidth=2.6; g.strokeStyle=Math.floor(G.t*4)%2?'#ff7cf4':'#7fe3ff'; rr(g,-14,-14,28,28,5); g.stroke();
  g.strokeStyle='rgba(255,214,90,.9)'; g.lineWidth=2; line(g,-14,-3,14,-3);
  g.fillStyle='#fff6ff'; g.font='bold 18px '+FONT; g.textAlign='center'; g.fillText('?',0,9);
  g.restore(); }
}
// timed boons (Prince Surge 6 s + cache boons 30 s): chips under the War Banner button (top left), with seconds left
function SAFE_L(){ const v=parseFloat(getComputedStyle($('game')).getPropertyValue('--sl')); return v>0?v:0; }
function drawBuffs(g){
 const list=[]; if(G.surgeT>0) list.push(['surge',G.surgeT,SURGE_T]);
 for(const k of ['fury','guard','crit','gale']) if(G.buffs[k]>0) list.push([k,G.buffs[k],BUFF_T]);
 if(G.sk&&G.sk.bless>0) list.push(['bless',G.sk.bless,SK_C.dur]);
 { const db=dailyBoon(); if(db) list.push([db.k==='def'?'ddef':'datk',db.left!=null?db.left:DAILY_MS/1000,DAILY_MS/1000,Math.round(db.p*100)]); }   // v0.7.0
 if(G.healStacks>0) list.push(['heal',null,0,G.healStacks]); if(G.walls>0) list.push(['wall',null,0,G.walls]);
 if(!list.length) return;
 g.save(); g.translate(SAFE_L(),0);
 let y=154; for(const [k,t,max,n] of list){ const c=BUFF_COL[k]; const blink=t!=null&&t<3&&Math.floor(t*6)%2;
  hudPanel(g,14,y,262,32); g.globalAlpha=blink?.45:1;
  g.fillStyle=c; circ(g,30,y+16,6); g.fillStyle='rgba(16,10,6,.9)'; circ(g,30,y+16,3);
  g.font='14px '+FONT; g.textAlign='left'; g.fillStyle=c; g.fillText(n!=null?L('bf_'+k,n):L('bf_'+k),42,y+20);
  g.textAlign='right'; g.fillStyle='#f1e3c2'; g.font='15px '+FONT; g.fillText(k==='datk'||k==='ddef'?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):(t!=null?t.toFixed(1)+L('secU'):'×'+n),264,y+20);
  if(t!=null){ g.fillStyle='rgba(0,0,0,.55)'; g.fillRect(24,y+26,242,3); g.fillStyle=c; g.fillRect(24,y+26,242*Math.min(1,t/max),3); }
  g.globalAlpha=1; y+=36; }
 g.restore();
}
// v0.4.0: Sun Priestess healing zone — a very faint aura, and a '+' on the prince while he stands inside one
function drawHealAura(g){
 const P=G.prince, seen=[]; let inZone=0;
 for(const u of G.units){ if(u.dead||u.side!==0||!u.healer) continue; const r=u.healR, ry=r*.7;
  if(!P.dead&&Math.abs(P.x-u.x)<=r&&Math.abs(P.y-u.y)<ry) inZone++;   // v0.5.0: zones stack (each priestess heals on her own)
  // v0.9.1: priestesses standing together share one circle, and circles that still overlap split the light, so a crowd never burns the ground white
  const lead=seen.find(o=>Math.abs(o.x-u.x)<r*.62&&Math.abs(o.y-u.y)<ry*.8); if(!lead) seen.push(u);
  u.auA=clamp((u.auA==null?(lead?0:1):u.auA)+(lead?-.05:.05),0,1);
  if(u.auA<=0||u.x+r<G.camX||u.x-r>G.camX+VW) continue;
  let near=0; for(const o of seen) if(o!==u&&Math.abs(o.x-u.x)<r*1.7) near+=.55;
  const dim=u.auA/(1+near), pul=.5+.5*Math.sin(G.t*2+u.id);
  // v0.9.0: two faint layers of a sun circle, turning against each other; where it reaches the horizon it thins out in steps instead of being cut off
  const C=pbHealCircle(), s=r/276, top=LANE_TOP-18, N=u.y-ry<top+44?3:1;
  for(let i=0;i<N;i++){ g.save(); g.beginPath(); g.rect(G.camX-60,top+i*18,VW+120,LANE_BOT+20-top-i*18); g.clip(); g.translate(u.x,u.y); g.scale(1,ry/r); g.globalCompositeOperation='lighter';
   g.globalAlpha=(.19+.05*pul)*dim/N; g.save(); g.rotate(G.t*.16+u.id); g.scale(s,s); g.drawImage(C,-300,-300); g.restore();
   g.globalAlpha=(.09+.05*(1-pul))*dim/N; g.rotate(-G.t*.28); g.scale(s*.62,s*.62); g.drawImage(C,-300,-300); g.restore(); } }
 G.inHeal=inZone>0; G.healStacks=inZone;
}

/* ================= v0.5.0 Stone Bastion wall ================= */
// 3+ Stone Bastions standing together (each within 160 px across / 80 px in depth of the others) lock shields: armour ×1.3
const WALL_DX=160, WALL_DY=80, WALL_AR=1.3;
function updateWalls(){
 const B=G.units.filter(u=>!u.dead&&u.side===0&&u.def.id===11);
 for(const u of B){ let n=0; for(const o of B) if(Math.abs(o.x-u.x)<=WALL_DX&&Math.abs(o.y-u.y)<=WALL_DY) n++; u.wall=n>=3; }
 G.walls=B.filter(u=>u.wall).length;
}
function drawWallLinks(g){
 if(!G.walls) return; const B=G.units.filter(u=>!u.dead&&u.wall); const a=.45+.25*Math.sin(G.t*5);
 g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle=`rgba(127,227,255,${a.toFixed(2)})`; g.lineWidth=2.5; g.setLineDash([6,6]); g.lineDashOffset=-G.t*30;
 for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const p=B[i], q=B[j]; if(Math.abs(p.x-q.x)<=WALL_DX&&Math.abs(p.y-q.y)<=WALL_DY) line(g,p.x,p.y-30,q.x,q.y-30); }
 g.setLineDash([]); for(const u of B){ drawGlow(g,u.x,u.y-34,64,'#39c8ff',.35+.15*Math.sin(G.t*6+u.id)); g.strokeStyle=`rgba(127,227,255,${(a+.2).toFixed(2)})`; g.beginPath(); g.ellipse(u.x,u.y,u.rad+14,(u.rad+14)*.32,0,0,TAU); g.stroke(); }
 g.restore();
}

/* ================= v0.5.0 Extreme: Meteor Rain ================= */
// 0–2 per stage (30/45/25%); each rains 8 meteors, every landing spot is marked 1.1 s ahead; they hit both armies (and the prince)
function omenPlan(){
 if((!G.D.omen||(G.D.fiend&&G.si.boss))&&!(SIM&&Q.get('omen')==='1')) return [];   // v0.8.0: no Meteor Rain on top of a death boss
 const r=Math.random(), n=Q.get('omenn')!=null?+Q.get('omenn'):(r<.3?0:(r<.75?1:2)); const out=[]; let t=Q.get('oment')!=null?+Q.get('oment'):rnd(30,60);
 for(let i=0;i<n;i++){ out.push(t); t+=rnd(35,55); } return out;
}
function omenTick(dt){
 if(G.omenAt.length&&G.t>=G.omenAt[0]){ G.omenAt.shift(); G.omenN++; G.rain={next:1.4,left:8}; if(!SIM){ setBanner(L('omenName'),L('omenSub'),2.4); G.shake=8; SFX.roar(); } }
 const R=G.rain;
 if(R){ R.next-=dt; if(R.next<=0&&R.left>0){ R.left--; R.next=.45; let x,y; const pool=G.units.filter(u=>!u.dead);
   if(pool.length&&Math.random()<.6){ const u=pool[Math.floor(Math.random()*pool.length)]; x=u.x+rnd(-30,30); y=clamp(u.y+rnd(-20,20),LANE_TOP,LANE_BOT); }
   else { x=clamp(G.prince.x+rnd(-350,450),60,WORLD-60); y=rnd(LANE_TOP+10,LANE_BOT-10); }
   G.meteors.push({x,y,t:0,land:1.1,r:64}); }
  if(R.left<=0&&!G.meteors.length) G.rain=null; }
 for(const m of G.meteors){ m.t+=dt; if(!m.hit&&m.t>=m.land){ m.hit=true; meteorHit(m); } }
 if(G.meteors.length) G.meteors=G.meteors.filter(m=>!m.hit);
}
function meteorHit(m){
 const src={dir:0,def:{tags:[],name:'Meteor'},side:-1};
 const all=G.units.filter(u=>!u.dead); if(!G.prince.dead) all.push(G.prince);
 for(const u of all){ const dx=u.x-m.x, dy=(u.y-m.y)*1.6; if(dx*dx+dy*dy>(m.r+u.rad)*(m.r+u.rad)) continue;
  const pct=u.isPrince?.10:(u.boss?.03:(u.rival?.08:.22)); damage(src,u,u.mhp*pct/Math.max(.1,1-(u.ar||0)),{kb:0,stun:.6,col:'#ffb040'}); }
 if(!SIM){ addFx({type:'boom',x:m.x,y:m.y,r:m.r*1.3,col:'#ff8a30',dur:.55}); addFx({type:'crack',x:m.x,y:m.y,dur:1.6,r:m.r}); addFx({type:'ring',x:m.x,y:m.y,r:m.r*1.2,col:'#ffb040',dur:.5});
  for(let i=0;i<16;i++) addPart(m.x+rnd(-10,10),m.y,rnd(2,20),rnd(-180,180),rnd(-50,50),rnd(60,240),.8,i%2?'#ffb040':'#ff5a20',rnd(2,4),'ember');
  G.shake=Math.max(G.shake,7); SFX.boom(); }
}
function drawMeteorMarks(g){
 for(const m of G.meteors){ const k=Math.min(1,m.t/m.land); g.save(); g.translate(m.x,m.y); g.scale(1,1/1.6);
  g.fillStyle=`rgba(255,60,30,${(.10+.22*k).toFixed(3)})`; g.beginPath(); g.arc(0,0,m.r*k,0,TAU); g.fill();
  g.strokeStyle=`rgba(255,120,60,${(.5+.4*Math.sin(G.t*20)).toFixed(2)})`; g.lineWidth=3; g.beginPath(); g.arc(0,0,m.r,0,TAU); g.stroke(); g.restore(); }
}
function drawMeteors(g){
 for(const m of G.meteors){ const k=Math.min(1,m.t/m.land), x=m.x+160*(1-k), y=m.y-620*(1-k);
  g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle='rgba(255,150,60,.55)'; g.lineWidth=10*(.4+k*.6); line(g,x,y,x+60,y-200); g.strokeStyle='rgba(255,240,190,.7)'; g.lineWidth=3; line(g,x,y,x+30,y-100);
  drawGlow(g,x,y,30,'#ff8a30',.9); g.restore(); g.fillStyle='#3a2018'; circ(g,x,y,9); g.fillStyle='#ffb040'; circ(g,x-2,y-2,4); }
}

/* ================= v0.5.0 Extreme: the Tyrant Prince (rival) ================= */
// stages 5, 10, 15 … 40: a rival prince rides out at 22 s and hunts your soldiers anywhere on the field (he may pass your front line).
// He starts at 70% of your prince's HP and attack, and grows +6% every 5 stages (≈105% at stage 40). Slower than you (150 vs 178).
const RIVAL_BASE=.70, RIVAL_STEP=1.06;
function rivalMul(s){ return RIVAL_BASE*Math.pow(RIVAL_STEP,Math.max(0,Math.floor((s-5)/5))); }
function spawnRival(){
 const P=G.prince, m=rivalMul(G.s); const u=makeUnit(TYRANT,1,WORLD,(LANE_TOP+LANE_BOT)/2);
 Object.assign(u,{hp:Math.round(P.mhp*m),mhp:Math.round(P.mhp*m),dmg:P.dmg*m,rival:true,swing:null,lastSwing:-1,spd:150,tgt:null,retarget:0,mode:'raid',dir:-1,ar:.25,baseDef:TYRANT});
 G.units.push(u); G.rival=u; G.rivals++;
 if(!SIM){ setBanner(L('rivalName'),L('rivalSub'),3); G.shake=12; SFX.roar(); SFX.horn(); addFx({type:'pillar',x:u.x-30,y:u.y,dur:1.2,col:'#ff3a2a'}); }
}
function updRival(u,dt){
 if(u.dead){ u.deadT+=dt; return; }
 u.flash=Math.max(0,u.flash-dt*5);
 if(u.kbv){ u.x+=u.kbv*dt*.5; u.kbv*=Math.pow(.002,dt); if(Math.abs(u.kbv)<4) u.kbv=0; }
 if(u.stun>0){ u.stun-=dt; u.moving=false; u.swing=null; return; }
 if(u.swing){ const sw=u.swing; sw.t+=dt/sw.d.dur; if(!sw.done&&sw.t>=sw.d.hitAt){ sw.done=true; rivalHit(u,sw.d); } if(sw.t>=1) u.swing=null; }
 if(u.mode==='raid'&&u.hp<u.mhp*.3){ u.mode='retreat'; if(!SIM) addText(u.x,u.y-90,L('rivalFlee'),'#ff9a80',16); }
 if(u.mode==='retreat'){ if(u.x>WORLD-120) u.hp=Math.min(u.mhp,u.hp+u.mhp*.05*dt); if(u.hp>=u.mhp*.7) u.mode='raid'; }
 const A=G.allies; u.retarget-=dt;
 if(u.mode==='raid'&&(u.retarget<=0||!u.tgt||u.tgt.dead)){ u.retarget=rnd(4,7);
  const c=A.filter(a=>!a.isPrince); let tot=0; const w=c.map(a=>{ const v=a.healer||a.rng>=90?3:1; tot+=v; return v; });   // prefers archers, casters and healers
  if(c.length&&Math.random()<.8){ let r=Math.random()*tot; u.tgt=c[0]; for(let i=0;i<c.length;i++){ r-=w[i]; if(r<=0){ u.tgt=c[i]; break; } } } else u.tgt=G.prince.dead?null:G.prince; }
 let tx,ty;
 if(u.mode==='retreat'){ tx=WORLD-60; ty=(LANE_TOP+LANE_BOT)/2; }
 else if(u.tgt&&!u.tgt.dead){ tx=u.tgt.x+(u.tgt.x>u.x?-40:40); ty=u.tgt.y; }
 else { tx=Math.max(160,G.prince.x); ty=490; }
 if(!u.swing&&u.mode==='raid'){ for(const a of A){ if(Math.abs(a.x-u.x)<64+a.rad&&Math.abs(a.y-u.y)<30){ u.dir=a.x<u.x?-1:1; startRivalSwing(u); break; } } }
 const sp=u.spd*(u.swing?.3:1), dx=tx-u.x, dy=ty-u.y, l=Math.hypot(dx,dy);
 if(l>6){ u.x+=dx/l*sp*dt; u.y+=dy/l*sp*.68*dt; u.moving=true; u.walkPh+=dt*11; if(!u.swing&&Math.abs(dx)>4) u.dir=dx>0?1:-1; } else u.moving=false;
 u.x=clamp(u.x,60,WORLD); u.y=clamp(u.y,LANE_TOP,LANE_BOT);
}
function startRivalSwing(u){ let i=Math.floor(Math.random()*5); if(i===u.lastSwing) i=(i+1)%5; u.lastSwing=i; u.swing={d:PRINCE_SWINGS[i],t:0,done:false}; if(!SIM) SFX.swing(.8); }
function rivalHit(u,d){
 let n=0; for(const e of G.allies){ const dx=(e.x-u.x)*u.dir; const inX=d.both?Math.abs(e.x-u.x)<=d.reach+e.rad:(dx>=-12&&dx<=d.reach+e.rad); if(!inX) continue;
  if(Math.abs(e.y-u.y)>d.depth+e.rad*.35+(e.fly?14:0)) continue; damage(u,e,u.dmg*d.m,{kb:d.kb,stun:d.stun,crit:Math.random()<.12,col:'#ff5a3a'}); n++; }
 if(!SIM&&n){ SFX.hit(d.m>1.2); G.shake=Math.max(G.shake,3); }
}

/* ================= war banner (in-battle army upgrade) ================= */
function rallyCost(){ return G.rally>=RALLY_COST.length?0:Math.round(RALLY_COST[G.rally]*(1+G.s*.02)); }
function rally(){
 if(!G||G.over||MODE!=='battle'||G.paused) return false;
 if(G.rally>=RALLY_COST.length){ if(!SIM) SFX.deny(); return false; }
 const c=rallyCost(); if(G.gold<c){ if(!SIM){ SFX.deny(); flashGold(); } return false; }
 G.gold-=c; const r=(1+RALLY_STEP*(G.rally+1))/(1+RALLY_STEP*G.rally); G.rally++;
 for(const u of G.units) if(u.side===0&&!u.dead){ u.mhp*=r; u.hp*=r; u.dmg*=r; if(!SIM) addFx({type:'pillar',x:u.x,y:u.y,dur:.5,col:'#7fe3ff'}); }
 if(!SIM){ setBanner(L('rallyUp',G.rally),L('rallySub',Math.round(RALLY_STEP*G.rally*100)),2.2); SFX.horn(); G.shake=6; }
 return true;
}
function updateRallyBtn(){
 const b=$('rallyBtn'); if(!b||!G) return;
 const max=G.rally>=RALLY_COST.length, c=rallyCost(), key=G.rally+'|'+c+'|'+(G.gold>=c)+'|'+LANG;
 if(b._k===key) return; b._k=key;
 b.innerHTML=`<span class="rf">⚑</span> ${L('rally')} ${'◆'.repeat(G.rally)}${'◇'.repeat(RALLY_COST.length-G.rally)}<br><small>${max?L('rallyMax'):c+' G'}</small><kbd>E</kbd>`;
 b.classList.toggle('poor',!max&&G.gold<c); b.classList.toggle('max',max);
}

/* ================= Prince Surge (v0.2.0) ================= */
const SURGE_T=10;   // v0.5.0: buff lasts 10 s (was 6)
// gauge fills from kills (costlier foes, elites and bosses fill it faster, so later stages surge more often)
function surge(){
 if(!G||G.over||MODE!=='battle'||G.paused) return false; const P=G.prince;
 if(P.dead||G.surge<100){ if(!SIM) SFX.deny(); return false; }
 G.surge=0; G.surgeT=SURGE_T; G.surges++; P.inv=Math.max(P.inv,1); P.stun=0;
 for(const f of foesInEllipse(P,P.x,P.y,230,false)){ const src={dir:Math.sign(f.x-P.x)||1,def:P.def,isPrince:1}; damage(src,f,P.dmg*4*(f.boss?.5:1)*(1+.08*(G.up.might||0)),{kb:60,stun:1,col:'#ffe27a'}); }
 if(!SIM){ addFx({type:'ring',x:P.x,y:P.y,r:230,col:'#ffe27a',dur:.7}); addFx({type:'ring',x:P.x,y:P.y,r:160,col:'#fff6c8',dur:.5}); addFx({type:'pillar',x:P.x,y:P.y,dur:1,col:'#ffe27a'});
  for(let i=0;i<50;i++) addPart(P.x+rnd(-30,30),P.y,rnd(10,90),rnd(-260,260),rnd(-80,80),rnd(60,260),1,i%2?'#ffe27a':'#fff6c8',3,'ember');
  for(const u of G.units) if(u.side===0&&!u.dead) addFx({type:'pillar',x:u.x,y:u.y,dur:.45,col:'#ffe27a'});
  setBanner(L('surge'),L('surgeSub'),2.2); G.shake=18; SFX.roar(); SFX.horn(); }
 return true;
}
function updateSurgeUI(){
 const b=$('tUlt'); if(!b||!G) return; const p=Math.floor(G.surge), key=p+'|'+(G.surgeT>0);
 if(b._k===key) return; b._k=key; b.style.setProperty('--p',p); b.classList.toggle('full',p>=100);
}

/* ================= combat ================= */
function bonusMul(src,f){
 let m=1; const st=tags(src.def||{}), ft=tags(f.def);
 if(st.includes('anti')&&ft.includes('beast')) m*=1.75;
 if(st.includes('siege')&&ft.includes('big')) m*=1.5;
 return m;
}
function damage(src,f,amt,o){
 if(f.dead) return 0;
 if(f.isPrince&&(f.inv>0||skBusy())) return 0;
 o=o||{};
 const ar=f.wall?Math.min(.9,f.ar*WALL_AR):f.ar;   // Stone Bastion wall: armour +30%
 let d=amt*(1-ar)*bonusMul(src,f)*rnd(.9,1.1);
 if(o.crit) d*=2;
 if(G.buffs){ if(G.buffs.fury>0&&src&&(src.side===0||src.isPrince)) d*=1.2; if(G.buffs.guard>0&&f.side===0) d*=.8; }   // cache boons
 { const db=dailyBoon(); if(db){ if(db.k==='atk'&&src&&(src.side===0||src.isPrince)&&f.side===1) d*=1+db.p; else if(db.k==='def'&&f.side===0) d*=1-db.p; } }   // v0.7.0 daily boon
 if(G.tr){ if(f.side===1&&(f.boss||f.rival)&&src&&(src.side===0||src.isPrince)) d*=G.tr.oath; else if(f.side===0&&src&&src.side===1) d*=G.tr.ward; }   // v0.8.0 Transcendence
 if(f.def.dkb||f.fiend){ d=dkHurt(f,d); if(d<=0) return 0; }
 f.hp-=d; f.flash=1;
 const big=f.boss||tags(f.def).includes('big');
 if(o.kb){ f.kbv=(src.dir||1)*o.kb*(big?(f.boss?0:2.2):6); }
 if(o.stun){ if(f.isPrince){ if(!(f.stunImm>0)) f.stun=Math.max(f.stun,o.stun*.6); }   // v0.1.9: prince stuns ×0.6, then 1.8 s steadfast (no re-stun)
  else f.stun=Math.max(f.stun,o.stun*(f.boss?.25:f.fiend?.5:1)); }
 if(!SIM){
  if(src.isPrince||o.prince) addText(f.x,f.y-hgt(f.def)-6,Math.round(d)+(o.crit?'!':''),o.crit?'#ffd34a':'#ffffff',o.crit?30:19,o.crit);
  else if(f.isPrince){ addText(f.x,f.y-70,'-'+Math.round(d),'#ff6a5a',17); SFX.princeHurt(); }
  else if(G.texts.length<46) addText(f.x,f.y-hgt(f.def)-4,Math.round(d)+(o.crit?'!':''),f.side?'#ffe2a8':'#ff9a8a',f.side?14:13);
  for(let i=0;i<(o.crit?10:4);i++) addPart(f.x+rnd(-6,6),f.y,hgt(f.def)*.55,rnd(-120,120),rnd(-30,30),rnd(40,160),.35,o.col||'#fff2c8',2,'spark');
 }
 if(f.hp<=0) kill(f,src);
 return d;
}
function kill(f,src){
 f.hp=0;
 if(f.isPrince){ f.dead=true; f.root=0; f.reviveT=8; G.falls++; if(!SIM){ setBanner(L('princeFalls'),L('riseAgain'),2.5); G.shake=10; } return; }
 if(f.def.dkb==='azra'&&!f.reborn&&f.side===1){ dkRebirth(f); return; }   // v0.9.0: the Monarch of the End gets up once more
 f.dead=true; f.deadT=0; f.anim=null;
 if(f.side===1){ if(G.dk==='impossible') dkFall(f,src);
  const bounty=Math.round((f.mini?150:f.boss?300:(f.rival?250:f.def.cost*.35*(f.elite?3:1)*(f.called?.5:1)))*(1+.05*(G.up.spoils||0)));   // v0.6.0 Legacy: Spoils of War
  if(f.fiend) G.fiendDown=true;
  if(f.rival&&!SIM){ setBanner(L(f.fiend?'fiendDown':'rivalDown'),L(f.fiend?'fiendDownSub':'rivalDownSub'),2.6); G.shake=16; SFX.horn(); }
  G.surge=Math.min(100,G.surge+(f.mini?25:f.boss?50:f.rival?40:(2+f.def.cost/30)*(src&&src.isPrince?1.5:1)+(f.elite?20:0))*(itemOn('sunCrown')?1.15:1)*(1+.03*(G.up.might||0)));
  G.gold+=bounty; G.kills++;
  if(!SIM){ addText(f.x,f.y-hgt(f.def)-20,'+'+bounty,'#f0c860',14); if(src&&src.isPrince) SFX.coin(); }
  if(f.mini&&!SIM){ G.shake=14; SFX.roar(); setBanner(L('miniDown',tx(f.def.name)),'',1.6); }
  if(f.boss&&!f.mini&&!SIM){ G.shake=22; setBanner(L('victoryOver',tx(f.def.name)),L('hostWavers'),3); if(f.def.dkb){ slowMo(.35); G.flashS=.5; G.flashC=f.def.dkb==='cerb'?DC.hell:f.def.look.tw?TW:DC.soul; SFX.roar(); SFX.skVBoom(0); } for(let i=0;i<60;i++) addPart(f.x+rnd(-40,40),f.y,rnd(10,120),rnd(-200,200),rnd(-60,60),rnd(50,260),1.4,'#ffcf80',3,'ember'); }
 }
 if(!SIM){ SFX.die(); const col=f.side?'#8a8480':'#c8b89a'; for(let i=0;i<10;i++) addPart(f.x+rnd(-8,8),f.y,rnd(5,hgt(f.def)*.8),rnd(-50,50),rnd(-20,20),rnd(10,70),.9,col,rnd(2,4),'ash'); }
}
function foesOf(u){ return u.side===0?G.enemies:G.allies; }
function friendsOf(u){ return u.side===0?G.allies:G.enemies; }
function findTarget(u){
 let best=null,bd=1e9; const F=foesOf(u);
 for(let i=0;i<F.length;i++){ const f=F[i];
  const dx=(f.x-u.x)*u.dir; if(dx<-f.rad-6) continue;
  const edge=dx-f.rad-u.rad*.5; if(edge>u.rng) continue;
  const sc=edge+Math.abs(f.y-u.y)*.25; if(sc<bd){ bd=sc; best=f; } }
 return best;
}
function hurtFriend(u,r){
 let best=null,bv=.92; const F=friendsOf(u);
 for(const f of F){ if(Math.abs(f.x-u.x)>r) continue; const v=f.hp/f.mhp; if(v<bv){ bv=v; best=f; } }
 return best;
}
function startAttack(u,tgt){
 const mvs=u.def.mv; let idx;
 if(u.healer){
  const hurt=hurtFriend(u,u.healR);
  const healIdx=[], atkIdx=[]; mvs.forEach((m,i)=>(m.hit==='heal'?healIdx:atkIdx).push(i));
  if(hurt&&(!tgt||Math.random()<.7)) idx=healIdx[Math.floor(Math.random()*healIdx.length)];
  else if(tgt) idx=atkIdx[Math.floor(Math.random()*atkIdx.length)];
  else return;
 } else {
  idx=Math.floor(Math.random()*mvs.length); if(idx===u.lastMv) idx=Math.floor(Math.random()*mvs.length);
  if(mvs[idx].hit==='summon'&&G.units.filter(x=>x.side===1&&!x.dead).length>40) idx=0;
 }
 u.lastMv=idx; const mv=mvs[idx];
 u.anim={mv,k:mv.k,t:0,dur:Math.min(ANIM_LEN[mv.k]||.5,u.as*.85),hitAt:HIT_AT[mv.k]||.5,tgt,done:false};
 u.cd=u.as*rnd(.9,1.1);
 if(!SIM){ if(['slash','chop','upper','spin','tail'].includes(mv.k)) SFX.swing(.6); if(mv.k==='roar'||mv.k==='breath') SFX.roar(); }
}
function foesInEllipse(u,cx,cy,r,front){
 const out=[]; for(const f of foesOf(u)){ const dx=f.x-cx, dy=(f.y-cy)*1.7; if(front&&(f.x-u.x)*u.dir<-12) continue; if(dx*dx+dy*dy<=(r+f.rad)*(r+f.rad)) out.push(f); } return out;
}
function resolveHit(u,a){
 const mv=a.mv, base=u.dmg*(mv.m!=null?mv.m:1);
 let tgt=a.tgt; if(!tgt||tgt.dead) tgt=findTarget(u);
 const o={kb:mv.kb,stun:mv.stun,col:mv.col};
 const hy=u.y; const s=bodyScale(u.def);
 switch(mv.hit||'melee'){
  case 'melee':
   if(tgt&&Math.abs(tgt.x-u.x)<=u.rng+tgt.rad+u.rad+30){ damage(u,tgt,base,o); fxStrike(u,tgt,mv); }
   break;
  case 'cleave': {
   const cx=tgt?tgt.x:u.x+u.dir*u.rng, cy=tgt?tgt.y:u.y;
   const hits=foesInEllipse(u,cx,cy,mv.r||40,true); hits.forEach(f=>damage(u,f,base,o)); if(hits.length) fxStrike(u,tgt||hits[0],mv);
   if(!SIM) addFx({type:'arc',x:u.x+u.dir*u.rad,y:u.y,dir:u.dir,r:(mv.r||40)+u.rad,col:mv.col||'#fff',dur:.22,h:hgt(u.def)*.55});
   break; }
  case 'around': {
   const hits=foesInEllipse(u,u.x,u.y,mv.r||60,false); hits.forEach(f=>damage(u,f,base,o));
   if(!SIM){ addFx({type:'ring',x:u.x,y:u.y,r:mv.r||60,col:mv.col||'#ffe0a0',dur:.45}); if(mv.k==='slam'||mv.k==='rear'||mv.k==='tail'){ addFx({type:'crack',x:u.x+u.dir*20,y:u.y,dur:1.2,r:mv.r||60}); G.shake=Math.max(G.shake,mv.k==='slam'?9:5); SFX.boom(); } else SFX.hit(true); }
   break; }
  case 'cone': {
   const r=mv.r||180; const hits=[];
   for(const f of foesOf(u)){ const dx=(f.x-u.x)*u.dir; const dy=Math.abs(f.y-u.y); if(dx>-10&&dx<r+f.rad&&dy<26+dx*.42) hits.push(f); }
   hits.forEach(f=>damage(u,f,base,o));
   if(!SIM&&mv.k==='breath'){ const mx=u.x+u.dir*58*s; addFx({type:'breath',u,x:mx,y:u.y,dir:u.dir,r,col:mv.col||'#ffb040',dur:pbBreath(mv.col||'#ffb040')?1.05:.75,h:hgt(u.def)*.7}); SFX.fire(); SFX.boom(); G.flashS=Math.max(G.flashS||0,.32); G.flashC=mv.col||'#ffb040'; G.shake=Math.max(G.shake,7);
    for(let i=0;i<44;i++){ const d=rnd(10,r*.5); addPart(mx+u.dir*d,u.y+rnd(-d*.3,d*.3),rnd(16,46),u.dir*rnd(220,520),rnd(-60,60),rnd(-10,60),rnd(.35,.7),i%3?mv.col||'#ffb040':'#fff6c8',rnd(3,7),'ember'); }
    addFx({type:'boom',x:u.x+u.dir*(58*s+r*.85),y:u.y,r:70,col:mv.col||'#ffb040',dur:.6}); }
   else if(!SIM){ addFx({type:'cone',x:u.x+u.dir*58*s,y:u.y,dir:u.dir,r,col:mv.col||'#ffb040',dur:.5,h:hgt(u.def)*.7}); SFX.fire();
    for(let i=0;i<26;i++){ const d=rnd(20,r); addPart(u.x+u.dir*(58*s+d),u.y+rnd(-d*.35,d*.35),rnd(10,40),u.dir*rnd(20,90),rnd(-20,20),rnd(10,60),.6,i%3?mv.col||'#ffb040':'#fff0a0',rnd(3,6),'ember'); } }
   break; }
  case 'proj': spawnProj(u,mv,tgt,base); break;
  case 'heal': {
   const F=friendsOf(u); let n=0;
   for(const f of F){ if(Math.abs(f.x-u.x)<=mv.r&&Math.abs(f.y-u.y)<mv.r*.7){ const amt=mv.heal*(f.isPrince?1.5:1)*(u.side===1?G.si.hpM:1); f.hp=Math.min(f.mhp,f.hp+amt); n++; if(!SIM) for(let i=0;i<3;i++) addPart(f.x+rnd(-8,8),f.y,rnd(10,40),0,0,rnd(30,60),.8,mv.col||'#ffe9a0',3,'heal'); } }
   if(mv.nova){ foesInEllipse(u,u.x,u.y,mv.nova,false).forEach(f=>damage(u,f,base,o)); }
   if(!SIM){ addFx({type:'ring',x:u.x,y:u.y,r:mv.r*.6,col:mv.col||'#ffe9a0',dur:.6}); SFX.heal(); }
   break; }
  case 'summon': {
   for(let i=0;i<3;i++) spawnEnemy(ENEMIES[2],u.x+u.dir*rnd(20,60),clamp(u.y+rnd(-60,60),LANE_TOP+8,LANE_BOT-8));
   if(!SIM){ addFx({type:'ring',x:u.x,y:u.y,r:120,col:'#9aff6a',dur:.8}); SFX.roar(); }
   break; }
 }
 if(!SIM&&mv.k==='roar'&&mv.hit==='around') G.shake=Math.max(G.shake,6);
}
function fxStrike(u,t,mv){
 if(SIM) return;
 const heavy=['chop','charge','slam','dive','bash'].includes(mv.k)||u.def.cost>=200;
 if(t&&(t.def.look&&(t.def.look.sh||t.def.body==='golem'))&&Math.random()<.5) SFX.clang(); else SFX.hit(heavy);
 if(mv.col&&['slash','chop','upper','spin','dive'].includes(mv.k)) addFx({type:'arc',x:u.x+u.dir*u.rad,y:u.y,dir:u.dir,r:u.rng+u.rad,col:mv.col,dur:.2,h:hgt(u.def)*.55});
 if(heavy) G.shake=Math.max(G.shake,3);
}
function spawnProj(u,mv,tgt,base){
 const p=mv.p; const n=p.n||1; const s=bodyScale(u.def);
 if(!SIM){ ({stone:SFX.sling,arrow:SFX.bow,bolt:SFX.bolt,spear:SFX.bolt,fire:SFX.fire,light:SFX.cast,hex:SFX.cast,boulder:SFX.sling,meteor:SFX.cast,skull:SFX.fire,soularrow:SFX.bow,headstone:SFX.sling})[p.t](); }
 for(let k=0;k<n;k++){
  const off=(k-(n-1)/2)*(p.spread||0);
  let tx=tgt?tgt.x:u.x+u.dir*u.rng, ty=tgt?tgt.y:u.y;
  const oz=Math.min(hgt(u.def)*.62,DK_BODY[u.def.body]?120:70);
  const pr={kind:p.t,mode:p.mode,side:u.side,src:{dir:u.dir,def:u.def,side:u.side},dmg:base,aoe:p.aoe||0,kb:mv.kb||0,stun:mv.stun||0,
   pierce:p.pierce||1,hit:[],t:0,col:u.def.look.glow,big:u.boss,tgt:(p.aoe||p.mode==='line')?null:tgt};
  if(p.mode==='line'){
   pr.x=u.x+u.dir*18*s; pr.y=u.y+off*.6; pr.z=oz; pr.vx=u.dir*p.spd; pr.vy=tgt?clamp((ty-u.y)/Math.max(.2,Math.abs(tx-u.x)/p.spd),-60,60)+off*.8:off*.8; pr.vz=0;
   pr.life=(u.rng+160)/p.spd;
  } else {
   tx+=off*(p.sky?1:.6)*(tgt?1:1); ty=clamp(ty+(p.sky?off*.3:off*.25),LANE_TOP,LANE_BOT);
   if(p.sky){ pr.x0=tx-u.dir*180; pr.y0=ty; pr.z0=560; } else { pr.x0=u.x+u.dir*16*s; pr.y0=u.y; pr.z0=oz; }
   pr.x1=tx; pr.y1=ty; pr.h=p.h||0; const dist=Math.hypot(pr.x1-pr.x0,(pr.z0-0)*(p.sky?1:0)+.001);
   pr.dur=Math.max(.25,dist/p.spd)+k*.05; pr.x=pr.x0; pr.y=pr.y0; pr.z=pr.z0; pr.vx=pr.x1-pr.x0; pr.vy=0; pr.vz=0;
  }
  G.projs.push(pr);
 }
}
function updProj(pr,dt){
 pr.t+=dt;
 if(pr.mode==='line'){
  pr.x+=pr.vx*dt; pr.y=clamp(pr.y+pr.vy*dt,LANE_TOP-10,LANE_BOT+10); pr.z=Math.max(10,pr.z-dt*12);
  const F=pr.side===0?G.enemies:G.allies;
  for(const f of F){ if(pr.hit.includes(f.id)) continue; if(Math.abs(f.x-pr.x)<f.rad+8&&Math.abs(f.y-pr.y)<20+f.rad*.6){
   pr.hit.push(f.id); damage(pr.src,f,pr.dmg*(pr.hit.length>1?.85:1),{kb:pr.kb,stun:pr.stun}); pr.pierce--;
   if(!SIM) for(let i=0;i<4;i++) addPart(pr.x,pr.y,pr.z,rnd(-80,80),rnd(-20,20),rnd(20,100),.3,'#fff0d0',2,'spark');
   if(pr.pierce<=0){ pr.dead=true; break; } } }
  if(pr.t>pr.life||pr.x<-100||pr.x>WORLD+200) pr.dead=true;
  return;
 }
 if(pr.tgt&&!pr.tgt.dead){ pr.x1+= (pr.tgt.x-pr.x1)*Math.min(1,dt*4); pr.y1+=(pr.tgt.y-pr.y1)*Math.min(1,dt*4); }
 const s=Math.min(1,pr.t/pr.dur);
 const px=pr.x, pz=pr.z, py=pr.y;
 pr.x=pr.x0+(pr.x1-pr.x0)*s; pr.y=pr.y0+(pr.y1-pr.y0)*s; pr.z=pr.z0*(1-s)+pr.h*4*s*(1-s);
 pr.vx=(pr.x-px)/Math.max(dt,1e-4); pr.vy=(pr.y-py)/Math.max(dt,1e-4)*0; pr.vz=(pr.z-pz)/Math.max(dt,1e-4);
 if(!SIM&&(pr.kind==='fire'||pr.kind==='meteor'||pr.kind==='hex'||pr.kind==='skull')&&FRAME%2===0) addPart(pr.x,pr.y,pr.z,rnd(-20,20),0,rnd(-10,20),.4,pr.kind==='hex'||pr.kind==='skull'?(pr.col||'#a050ff'):'#ff9a40',pr.kind==='meteor'?5:3,'ember');
 if(s>=1){
  pr.dead=true;
  const F=pr.side===0?G.enemies:G.allies;
  if(pr.aoe){
   for(const f of F){ const dx=f.x-pr.x, dy=(f.y-pr.y)*1.7; if(dx*dx+dy*dy<=(pr.aoe+f.rad)*(pr.aoe+f.rad)) damage(pr.src,f,pr.dmg,{kb:pr.kb,stun:pr.stun}); }
   if(!SIM){ const fire=pr.kind==='fire'||pr.kind==='meteor'; addFx({type:'boom',x:pr.x,y:pr.y,r:pr.aoe,col:pr.kind==='hex'||pr.kind==='skull'?(pr.col||'#a64dff'):(fire?'#ffa040':'#c8b898'),dur:.5});
    if(pr.kind==='skull'&&pr.aoe>40) dkFx({type:'shard',x:pr.x,y:pr.y,r:pr.aoe*.85,col:pr.col||DC.soul,dur:.5});
    if(pr.kind==='meteor'||pr.kind==='boulder'||pr.kind==='headstone'){ SFX.boom(); G.shake=Math.max(G.shake,pr.kind==='meteor'?10:5); addFx({type:'crack',x:pr.x,y:pr.y,dur:1.4,r:pr.aoe}); } else if(fire) SFX.fire();
    for(let i=0;i<14;i++) addPart(pr.x+rnd(-10,10),pr.y,rnd(2,20),rnd(-160,160),rnd(-40,40),rnd(40,200),.7,fire?(i%2?'#ffb040':'#ffe8a0'):(pr.kind==='hex'||pr.kind==='skull'?'#c890ff':'#a89a88'),rnd(2,5),fire||pr.kind==='skull'?'ember':'ash'); }
  } else {
   let best=null,bd=1e9; for(const f of F){ const d=Math.abs(f.x-pr.x)+Math.abs(f.y-pr.y)*.7; if(d<f.rad+24&&d<bd){ bd=d; best=f; } }
   if(best){ damage(pr.src,best,pr.dmg,{kb:pr.kb,stun:pr.stun}); if(!SIM) SFX.hit(false); }
   else if(!SIM) for(let i=0;i<3;i++) addPart(pr.x,pr.y,1,rnd(-40,40),rnd(-10,10),rnd(20,60),.4,'#a89a88',2,'ash');
  }
 }
}

/* ================= units ================= */
function updUnit(u,dt){
 if(u.fiend){ updFiend(u,dt); return; } if(u.rival){ updRival(u,dt); return; } if(u.def.dkb){ updDkBoss(u,dt); return; }
 if(u.dead){ u.deadT+=dt; return; }
 u.flash=Math.max(0,u.flash-dt*5);
 if(u.kbv){ u.x+=u.kbv*dt; u.kbv*=Math.pow(.002,dt); if(Math.abs(u.kbv)<4) u.kbv=0; }
 if(u.stun>0){ u.stun-=dt; u.moving=false; if(u.anim&&!u.anim.done) u.anim=null; return; }
 const sb=u.side===0&&G.surgeT>0?1.3:1;   // Prince Surge: mercenaries +30% attack & move speed
 u.cd-=dt*sb;
 if(u.anim){ const a=u.anim; a.t+=dt/a.dur;
  if(a.k==='charge'||a.k==='dive'){ /* lunge visual only */ }
  if(!a.done&&a.t>=a.hitAt){ a.done=true; resolveHit(u,a); }
  if(a.t>=1) u.anim=null; else { u.moving=false; return; } }
 const tgt=findTarget(u);
 if(u.healer&&u.cd<=0&&hurtFriend(u,u.healR)){ startAttack(u,tgt); u.moving=false; return; }
 if(tgt){
  const melee=u.rng<90, dy=tgt.y-u.y;
  if(melee&&Math.abs(dy)>20+tgt.rad*.35&&!u.fly){ u.y+=Math.sign(dy)*Math.min(Math.abs(dy),u.spd*.85*dt); u.moving=true; u.walkPh+=dt*9; return; }
  if(melee&&u.fly&&Math.abs(dy)>14){ u.y+=Math.sign(dy)*Math.min(Math.abs(dy),u.spd*.9*dt); }
  if(u.cd<=0) startAttack(u,tgt);
  u.moving=false; return;
 }
 // advance
 const v=u.spd*dt*sb; u.x+=u.dir*v; u.dist+=v; u.walkPh+=dt*(u.def.body==='horse'||u.def.body==='warg'||u.def.body==='dkr'||u.def.body==='dkd'?u.spd*.09:u.spd*.14); u.moving=true;
 if(u.rng<90){ // steer toward nearby foe ahead
  let nf=null,nd=1e9; for(const f of foesOf(u)){ const dx=(f.x-u.x)*u.dir; if(dx>-10&&dx<u.rng+140&&dx<nd){ nd=dx; nf=f; } }
  if(nf) u.y+=clamp(nf.y-u.y,-1,1)*Math.min(Math.abs(nf.y-u.y),u.spd*.6*dt);
 }
 // separation
 if(FRAME%3===(u.id%3)){ for(const o of friendsOf(u)){ if(o===u||o.isPrince) continue; const dx=o.x-u.x, dy=o.y-u.y; if(Math.abs(dx)<16&&Math.abs(dy)<9){ u.y+= (dy>0?-1:1)*2.5; } } }
 u.y=clamp(u.y,LANE_TOP,LANE_BOT);
}
function clampEnemy(u){ if(u.side===1&&u.x>WORLD) u.x=WORLD; }

/* ================= prince ================= */
let TAPPED=false;   // a tap shorter than one frame still counts (v0.9.0)
function princeInput(){
 let mx=0,my=0;
 if(keys.KeyA||keys.ArrowLeft) mx-=1; if(keys.KeyD||keys.ArrowRight) mx+=1;
 if(keys.KeyW||keys.ArrowUp) my-=1; if(keys.KeyS||keys.ArrowDown) my+=1;
 mx+=TOUCH.mx; my+=TOUCH.my;
 return {mx:clamp(mx,-1,1),my:clamp(my,-1,1),atk:!!(keys.Space||TOUCH.atk||(TAPPED&&!(TAPPED=false))),heal:!!(keys.KeyQ||TOUCH.heal)};
}
function updPrince(dt,inp){
 const P=G.prince;
 if(P.dead){ P.reviveT-=dt; if(P.reviveT<=0){ P.dead=false; P.hp=P.mhp; P.x=140; P.y=490; P.inv=2.5; P.swing=null; if(!SIM){ addFx({type:'pillar',x:P.x,y:P.y,dur:1,col:'#fff2b0'}); SFX.horn(); } } return; }
 P.flash=Math.max(0,P.flash-dt*5); P.inv=Math.max(0,P.inv-dt);
 if(P.kbv){ P.x+=P.kbv*dt*.5; P.kbv*=Math.pow(.002,dt); if(Math.abs(P.kbv)<4) P.kbv=0; }
 if(P.stunImm>0) P.stunImm-=dt;
 if(P.stun>0){ P.stun-=dt; P.moving=false; if(P.stun<=0) P.stunImm=1.8; return; }
 if(skBusy()){ P.healing=false; P.noGold=false; return; }   // v0.7.0: dashing / leaping
 // Q heal is bought with gold: HEAL_PER_G HP for each gold (Mending Rite raises it). No gold, no heal.
 P.healing=inp.heal&&(HEAL_PER_G<=0||G.gold>=.5); P.noGold=inp.heal&&!P.healing;
 if(inp.heal&&!P.healing&&!SIM&&FRAME%40===0){ goldFlash=.5; SFX.deny(); }
 P.moving=false;
 if(P.healing){
  let want=Math.min(P.mhp-P.hp,P.mhp*P.healRate*dt);
  if(want>0&&HEAL_PER_G>0){ const eff=HEAL_PER_G*P.healEff; let cost=want/eff; if(cost>G.gold){ cost=G.gold; want=cost*eff; } G.gold-=cost; G.healG+=cost; }
  P.hp+=want; G.healHP+=want;
  if(!SIM&&FRAME%4===0) addPart(P.x+rnd(-16,16),P.y,rnd(0,30),0,0,rnd(40,80),.9,Math.random()<.5?'#ffe9a0':'#bff6ff',rnd(2,3.5),'heal');
  if(G.tut===3) G.tut=4;
 }
 if(inp.atk&&!P.swing) startSwing();   // striking is allowed while mending
 { // v0.7.0: the prince can walk while healing (Q)
  const sp=P.spd*(P.swing?.3:1)*(G.buffs.gale>0?2:1);
  if((inp.mx||inp.my)&&!(P.root>0)){ const l=Math.hypot(inp.mx,inp.my)||1; P.x+=inp.mx/l*sp*dt*Math.abs(inp.mx); P.y+=inp.my/l*sp*.68*dt*Math.abs(inp.my); P.moving=true; P.walkPh+=dt*11; if(inp.mx&&!P.swing) P.dir=inp.mx>0?1:-1; if(G.tut===0){ G.tutT+=dt; if(G.tutT>.6) G.tut=1; } }
 }
 P.x=clamp(P.x,20,WORLD-40); P.y=clamp(P.y,LANE_TOP,LANE_BOT);
 if(P.swing){ const s=P.swing; s.t+=dt/s.d.dur; if(!s.done&&s.t>=s.d.hitAt){ s.done=true; swingHit(s.d); } if(s.t>=1) P.swing=null; }
}
function startSwing(){
 const P=G.prince; let i=Math.floor(Math.random()*5); if(i===P.lastSwing) i=(i+1+Math.floor(Math.random()*4))%5;
 P.lastSwing=i; P.swing={d:PRINCE_SWINGS[i],t:0,done:false}; if(P.root>0) P.root=Math.max(0,P.root-.35);   // v0.8.0: strike to break free sooner
 if(!SIM) SFX.swing(1);
 if(G.tut===1) G.tut=2;
}
function swingHit(d){
 const P=G.prince; let n=0;
 for(const e of G.enemies){
  const dx=(e.x-P.x)*P.dir;
  const inX = d.both ? Math.abs(e.x-P.x)<=d.reach+e.rad : (dx>=-12&&dx<=d.reach+e.rad);
  if(!inX) continue;
  if(Math.abs(e.y-P.y)>d.depth+e.rad*.35+(e.fly?14:0)) continue;
  const crit=princeCrit();   // v0.6.0 Legacy: Keen Eye
  damage(P,e,P.dmg*d.m*princeAtkMul(),{kb:d.kb,stun:d.stun,crit,col:d.col}); n++;
 }
 if(!SIM){
  if(n){ SFX.hit(d.m>1.2); G.hitstop=Math.min(.035,.018+n*.006); G.shake=Math.max(G.shake,d.m>1.2?7:4); }
  if(d.quake){ addFx({type:'crack',x:P.x+P.dir*46,y:P.y,dur:.9,r:40}); }
  if(d.k==='thrust') addFx({type:'thrust',x:P.x+P.dir*20,y:P.y,dir:P.dir,r:d.reach,col:d.col,dur:.18});
 }
}

/* ================= bot (sim / ?bot=1) ================= */
function botThink(dt){
 const P=G.prince, b=G.bot; const inp={mx:0,my:0,atk:false,heal:false};
 // summons
 if(!b.target){ const al=G.allowed; let tot=0; const ws=al.map((d,i)=>{ const w=1+i*.35; tot+=w; return w; }); let r=Math.random()*tot; for(let i=0;i<al.length;i++){ r-=ws[i]; if(r<=0){ b.target=al[i]; break; } } b.wait=0; }
 if(G.rally<RALLY_COST.length&&G.allies.length>=5&&G.gold>=rallyCost()+(b.target?b.target.cost:0)) rally();
 if(b.target){ b.wait+=dt; if(G.gold>=b.target.cost&&!(G.cds[b.target.id]>0)){ summon(b.target); b.target=null; } else if(b.wait>14){ b.target=G.allowed[Math.floor(Math.random()*Math.min(2,G.allowed.length))]; b.wait=0; } }
 if(P.dead) return inp;
 { const dz=G.dth.z.length?dzDanger(P):null; if(dz){ inp.mx=dz.mx; inp.my=dz.my; if(P.root>0) inp.atk=true; return inp; } }   // v0.8.0: step out of marked ground
 if(G.surge>=100){ let n=0; for(const f of G.enemies) if(Math.abs(f.x-P.x)<200&&Math.abs(f.y-P.y)<120) n+=f.boss?3:1; if(n>=3) surge(); }
 let e=null,ed=1e9; for(const f of G.enemies){ const d=Math.abs(f.x-P.x)+Math.abs(f.y-P.y)*.6; if(d<ed){ ed=d; e=f; } }
 let front=150; for(const a of G.allies) if(!a.isPrince) front=Math.max(front,a.x);
 if(BOT_ABUSE&&e&&ed<140&&P.hp<P.mhp*.95){ inp.heal=true; if(ed<80) inp.atk=true; return inp; }
 if(P.hp<P.mhp*.3||(b.healing&&P.hp<P.mhp*.9)){
  b.healing=true;
  inp.heal=true; if(e&&ed<80){ inp.atk=true; }
  return inp;
 }
 b.healing=false;
 let tx,ty;
 const bx=G.boxes[0]; if(bx&&(!e||ed>200)&&P.hp>P.mhp*.5){ tx=bx.x; ty=bx.y; }
 else if(e&&ed<420){ tx=e.x+(e.x>P.x?-48:48); ty=e.y; if(Math.abs(e.x-P.x)<74&&Math.abs(e.y-P.y)<30){ inp.atk=true; if((e.x-P.x)*P.dir<0) inp.mx=Math.sign(e.x-P.x)*.01; } }
 else { tx=Math.min(front+30,WORLD-60); ty=490; }
 if(G.D.tower&&P.hp<P.mhp*.6) tx=Math.min(tx,WORLD-G.D.towerX-20);
 if(!inp.atk){ if(Math.abs(tx-P.x)>8) inp.mx=Math.sign(tx-P.x); if(Math.abs(ty-P.y)>8) inp.my=Math.sign(ty-P.y); }
 return inp;
}

/* ================= step ================= */
function step(dt){
 if(G.over){ G.overT+=dt; }
 G.t+=dt;
 // lists
 G.allies.length=0; G.enemies.length=0;
 for(const u of G.units){ if(u.dead) continue; (u.side===0?G.allies:G.enemies).push(u); }
 if(!G.prince.dead) G.allies.push(G.prince);
 // economy
 if(!G.over){ G.gold+=G.inc*dt; G.eGold+=G.si.einc*G.im*dt; }
 if(G.D.tower&&!G.over&&!(G.bossRef&&G.bossRef.reborn)) towerTick(dt);   // silent in the last phase: the only safe ground is behind him
 if(G.surgeT>0) G.surgeT-=dt;
 for(const k in G.buffs) if(G.buffs[k]>0) G.buffs[k]=Math.max(0,G.buffs[k]-dt);
 if(!G.over){ boxTick(dt); omenTick(dt); if(G.rivalAt>=0&&G.t>=G.rivalAt){ G.rivalAt=-1; if(G.D.fiend) spawnFiend(); else spawnRival(); } }
 G.wallT-=dt; if(G.wallT<=0){ G.wallT=.2; updateWalls(); }
 for(const k in G.cds) if(G.cds[k]>0) G.cds[k]-=dt;
 // enemy spawns
 if(!G.over&&G.wave.length&&G.t>=G.wave[0].at){ const w=G.wave.shift(); spawnEnemy(w.def,WORLD,w.boss?(LANE_TOP+LANE_BOT)/2:null); if(w.boss&&!SIM){ setBanner(tx(w.def.name),L('guardian'),3.2); SFX.roar(); G.shake=14; if(w.def.dkb){ dkFx({type:'portal',x:WORLD-20,y:492,dur:2.2,s:1.5}); G.flashS=.24; G.flashC=w.def.dkb==='cerb'?DC.hell:DC.soul; } } }
 // v0.1.9 pacing: queued enemies leave at least 0.8 s + cost/300 s apart, and big units (troll, ogre...) at least 10 s apart (none before 15 s)
 if(!G.over&&G.qi<G.queue.length&&G.t>=G.qNext){ const nx=G.queue[G.qi]; const c=nx.cost||0, big=tags(nx).includes('big');
  if(G.eGold>=c&&(!big||G.t>=G.bigNext)){ G.eGold-=c; spawnEnemy(nx); G.qi++; G.qNext=G.t+(.8+c/300)*((G.bm||G.D).pace||1); if(big) G.bigNext=G.t+((G.bm||G.D).bigGap||10); } }
 const inp=BOT?botThink(dt):princeInput();
 if(!G.over) updPrince(dt,inp);
 if(BOT&&!G.over) skBot();
 skTick(dt);   // v0.7.0 prince skills
 dkTick(dt);   // v0.8.0 marked ground, wells, crescents
 for(const u of G.units){ updUnit(u,dt); clampEnemy(u); }
 for(const p of G.projs) updProj(p,dt);
 G.projs=G.projs.filter(p=>!p.dead);
 holdLine(dt);   // v0.9.0: nobody walks past a living boss
 G.units=G.units.filter(u=>!u.dead||u.deadT<(u.def.dkb?2.5:u.fiend?1.6:.9));
 // win / lose
 if(!G.over){
  for(const u of G.allies){ if(!u.isPrince&&u.x>=WORLD){ endBattle(true,u); break; } }
  if(!G.over) for(const u of G.enemies){ if(u.x<=0){ endBattle(false,u); break; } }
 }
 // music intensity
 if(!SIM){ let near=0; for(const e of G.enemies) near=Math.max(near,1-e.x/WORLD); AUD.intensity=G.over?0:clamp(.25+near*.9+(G.bossRef&&!G.bossRef.dead?.3:0),0,1); }
 // tutorial
 if(G.tut===3){ G.tutT+=dt; }
}
function endBattle(win,u){ G.endBy=u&&u.def.name;
 G.over=win?'win':'lose'; G.overT=0;
 const t=G.t; const st=[true,G.falls===0,t<=G.si.par];
 G.result={win,t,stars:win?st.filter(Boolean).length:0,st,honor:0};
 // honor shard (v0.1.9): hold out 45 s in a defeat, or win again one of your 5 newest stages that already has 3 stars
 if((!win&&t>=45)||(win&&(PR().stars[G.s]||0)>=3&&G.s>=PR().unlocked-5)){ G.result.honor=1; SAVE.honor=(SAVE.honor||0)+1; persist(); }
 if(SIM) return;
 if(win){ G.slow=.25; setBanner(L('breakthrough'),L('crossed',tx(u.def.name)),3); SFX.victory();
  if(G.s===40&&G.dk==='hard'&&!extremeOpen()) G.result.unlX=true;   // v0.5.0: Hard 40 opens Extreme
  if(G.s===40&&G.dk==='extreme'&&!impossibleOpen()) G.result.unlI=true;   // v0.8.0: Extreme 40 opens Impossible
  const s=G.s, PP=PR();
  if(G.dk==='impossible'){ G.result.ess=essGain(s,G.result.stars,!(PP.stars[s]>0))+(G.fiendDown?1:0); SAVE.ess=(SAVE.ess||0)+G.result.ess; }   // Soul Essence for Transcendence
  if(s===40) G.result.first=!(PP.stars[40]>0);   // v0.9.0: the ending plays after the first clear of every difficulty
  PP.stars[s]=Math.max(PP.stars[s]||0,G.result.stars); if(!PP.best[s]||t<PP.best[s]) PP.best[s]=Math.round(t); PP.unlocked=Math.max(PP.unlocked,Math.min(40,s+1));
  if(s===40){ for(const it of ITEMS) SAVE.items[it.k]=true; }   // stage 40: ending + Hard + special items
  persist(); }
 else { G.slow=.4; setBanner(L('lineBroken'),L('passed',tx(u.def.name)),3); SFX.defeat(); }
 setTimeout(()=>{ if(G&&G.over){ if(G.result.win&&G.result.first) goEnding(true); else showResult(); } },2600);
}

/* ================= fx helpers ================= */
function addFx(f){ if(SIM) return; f.t=0; G.fx.push(f); if(G.fx.length>160) G.fx.shift(); }
function addPart(x,y,z,vx,vy,vz,life,col,size,type){ if(SIM) return; if(GFX.level===0&&Math.random()<.5) return; if(G.parts.length>(GFX.level>0?500:220)) G.parts.shift(); G.parts.push({x,y,z,vx,vy,vz,life,max:life,col,size,type}); }
function addText(x,y,txt,col,size,crit){ if(SIM) return; G.texts.push({x:x+rnd(-6,6),y,txt,col,size,t:0,dur:crit?1.1:.85,crit}); if(G.texts.length>80) G.texts.shift(); }
function setBanner(txt,sub,dur){ if(!G) return; G.banner={txt,sub,t:0,dur}; }
let goldFlash=0; function flashGold(){ goldFlash=.5; }

/* ================= rendering ================= */
function drawBackdrop(g,bg,camX,t){
 const sz=(c,x,y)=>{ const k=c.pbs||1; g.drawImage(c,x,y,c.width/k,c.height/k); }; g.drawImage(bg.sky,0,0);
 sz(bg.far,-camX*.15,LANE_TOP-230);
 sz(bg.mid,-camX*.4,LANE_TOP-180);
 // haze band
 const C=bg.ch; if(!bg._haze){ const gr=g.createLinearGradient(0,LANE_TOP-60,0,LANE_TOP+10); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,rgba(C.sky[2],.35)); bg._haze=gr; } g.fillStyle=bg._haze; g.fillRect(0,LANE_TOP-60,VW,70);
 // ground
 const tile=bg.groundTile, ox=-(((camX%1024)+1024)%1024);
 for(let x=ox;x<VW;x+=1024) g.drawImage(tile,x,LANE_TOP-20,1025,tile.height/(tile.pbs||1));
}
function drawWorldDeco(g,bg,camX,t,front){
 const C=bg.ch;
 for(const p of bg.props){ if((p.y>LANE_BOT)!==front) continue; if(p.x<camX-80||p.x>camX+VW+80) continue; if(!pbDrawProp(g,p)&&!pbAnimProp(g,p,C,t)) drawProp(g,p,C,t); }
}
function drawCamps(g,t){
 // our camp
 g.save(); g.translate(30,LANE_TOP-4);
 g.fillStyle='#3a2a1e'; g.beginPath(); g.moveTo(-60,0); g.lineTo(-10,-56); g.lineTo(40,0); g.closePath(); g.fill();
 g.fillStyle='#5a4430'; g.beginPath(); g.moveTo(-10,-56); g.lineTo(40,0); g.lineTo(8,0); g.closePath(); g.fill();
 g.strokeStyle='#2a1c12'; g.lineWidth=4; line(g,62,10,62,-110);
 const w=Math.sin(t*2.2)*5;
 g.fillStyle='#24345e'; g.beginPath(); g.moveTo(64,-108); g.quadraticCurveTo(90,-104+w,112,-100+w*1.4); g.lineTo(108,-80+w); g.quadraticCurveTo(88,-80+w*.6,64,-76); g.closePath(); g.fill();
 g.fillStyle='#e8c77a'; g.beginPath(); g.moveTo(78,-86); g.lineTo(78,-96); g.lineTo(83,-91); g.lineTo(87,-99); g.lineTo(91,-91); g.lineTo(96,-96); g.lineTo(96,-86); g.closePath(); g.fill();
 g.restore();
 // our line
 g.strokeStyle='rgba(127,227,255,.35)'; g.setLineDash([8,10]); g.lineWidth=2; line(g,0,LANE_TOP-6,0,LANE_BOT+14); g.setLineDash([]);
 // enemy frontier
 if(G&&G.D&&G.D.tower){ const zx=WORLD-G.D.towerX;
  g.fillStyle='rgba(255,90,40,.05)'; g.fillRect(zx,LANE_TOP-6,G.D.towerX,LANE_BOT-LANE_TOP+20);
  g.strokeStyle='rgba(255,120,60,.35)'; g.setLineDash([4,8]); g.lineWidth=2; line(g,zx,LANE_TOP-6,zx,LANE_BOT+14); g.setLineDash([]);
  g.fillStyle='rgba(255,150,90,.55)'; g.font='12px '+FONT; g.textAlign='center'; g.fillText(L('towerZone'),zx,LANE_TOP-12);
  // the tower
  g.save(); g.translate(WORLD+40,LANE_TOP+6); g.fillStyle='#2a1a12'; g.fillRect(-14,-150,28,150); g.fillStyle='#3e281a'; g.fillRect(-22,-170,44,22);
  g.strokeStyle='#1a0e08'; g.lineWidth=3; line(g,-14,-20,14,-60); line(g,14,-20,-14,-60); line(g,-14,-80,14,-120); line(g,14,-80,-14,-120);
  const fl=Math.max(0,1-(G.D.towerGap-G.towerT)/.25); g.fillStyle=`rgba(255,${130+fl*100|0},70,${.5+fl*.5})`; g.fillRect(-10,-164,20,8);
  g.fillStyle='#8a1a14'; g.beginPath(); g.moveTo(0,-170); g.lineTo(0,-200); g.lineTo(24,-192+Math.sin(t*3)*3); g.lineTo(0,-184); g.fill(); g.restore(); }
 g.save(); g.translate(WORLD,0);
 g.fillStyle='rgba(255,60,40,.08)'; g.fillRect(0,LANE_TOP-10,200,LANE_BOT-LANE_TOP+30);
 g.strokeStyle='rgba(255,90,60,.6)'; g.setLineDash([10,8]); g.lineWidth=3; line(g,0,LANE_TOP-8,0,LANE_BOT+16); g.setLineDash([]);
 for(let i=0;i<9;i++){ const x=30+i*16, h=60+((i*37)%25); g.fillStyle='#1e1412'; g.beginPath(); g.moveTo(x-6,LANE_TOP+4); g.lineTo(x,LANE_TOP-h); g.lineTo(x+6,LANE_TOP+4); g.fill(); }
 for(let i=0;i<2;i++){ const bx=60+i*70; const w2=Math.sin(t*2+i)*4; g.strokeStyle='#120a08'; g.lineWidth=3; line(g,bx,LANE_TOP,bx,LANE_TOP-120);
  g.fillStyle='#6a1410'; g.beginPath(); g.moveTo(bx,LANE_TOP-118); g.lineTo(bx-30,LANE_TOP-114+w2); g.lineTo(bx-26,LANE_TOP-88+w2); g.lineTo(bx,LANE_TOP-90); g.fill(); }
 g.fillStyle='rgba(255,180,150,.75)'; g.font='15px '+FONT; g.textAlign='left'; g.fillText(L('frontier'),10,LANE_TOP-16);
 g.restore();
 g.fillStyle='rgba(200,240,255,.7)'; g.font='15px '+FONT; g.textAlign='left'; g.fillText(L('lastStand'),8,LANE_BOT+34);
}
function drawShadow(g,u,s){
 const r=u.rad*1.15*s*(PB.on&&!u.isPrince?.82:1), fly=u.fly||(u.def.body==='gryphon');
 if(PB.on&&!u.dead){ const z=bodyScale(u.def)*depthScale(u.y)*WS; if(u.def.dkb||u.fiend) pbBossShadow(g,u,z); else pbShadow(g,u,z,.62); }   // v0.9.0: the sun casts the unit’s own shape
 if(PB.on){ const w=r*(fly?.9:1.1)*2*64/62, h=r*.6*20/17; g.drawImage(pbDisc(u.isPrince?'rgba(255,215,120,.3)':u.side===0?'rgba(70,150,255,.22)':'rgba(255,60,50,.22)'),u.x-w/2,u.y-h/2,w,h); return; }
 g.fillStyle=u.side===0?'rgba(70,150,255,.22)':'rgba(255,60,50,.22)';
 if(u.isPrince) g.fillStyle='rgba(255,215,120,.3)';
 ell(g,u.x,u.y,r*(fly?.9:1.1),r*.3);
 g.fillStyle='rgba(0,0,0,.28)'; ell(g,u.x,u.y,r*(fly?.7:.95),r*.24);
}
function weaponTip(kind,t,w,len,aim){
 const p=poseOf(kind,t,w,aim); const a=p.a, al=11; const hx=2+Math.cos(a)*al+p.ext, hy=-35+Math.sin(a)*al;
 const wa=POLE[w]?(a-REST[w])*.45-.06:a*.55-.45;
 let x=hx+Math.cos(wa)*len, y=hy+Math.sin(wa)*len;
 if(p.spin){ x*=Math.cos(p.spin); }
 return [x+p.lean,y+p.dy];
}
function drawTrail(g,kind,t,w,len,col,t0,t1,width){
 if(t<t0||t>t1+.12) return;
 const pts=[]; const ta=Math.max(t0,t-.24), tb=Math.min(t,t1);
 for(let i=0;i<=8;i++){ pts.push(weaponTip(kind,ta+(tb-ta)*i/8,w,len)); }
 const fade=t>t1?1-(t-t1)/.12:1;
 g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round';
 for(let i=1;i<pts.length;i++){ g.strokeStyle=rgba(col,(.12+.6*i/pts.length)*fade); g.lineWidth=width*(i/pts.length); line(g,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]); }
 g.restore();
}
function drawEntity(g,u){
 const def=u.def; if(def.dkb||u.fiend){ dkDrawEntity(g,u); return; } const s=bodyScale(def)*depthScale(u.y)*WS;
 let k=null,t=0,aim=null;
 if(u.isPrince||u.rival){ if(u.swing){ k=u.swing.d.k; t=u.swing.t; } }
 else if(u.anim){ k=u.anim.k; t=u.anim.t; aim=u.anim.mv.aim; }
 const p=poseOf(k,t,def.look.wpn,aim);
 g.save(); g.translate(u.x,u.y-(u.lift||0));
 if(u.dead){ g.globalAlpha=Math.max(0,1-u.deadT/.9); g.translate(0,u.deadT*6); g.rotate(-u.dir*Math.min(1,u.deadT*3)*.9); }
 if(u.isPrince&&u.dead){ g.restore(); return; }
 if(u.isPrince&&u.inv>0&&Math.floor(u.inv*10)%2) g.globalAlpha=.5;
 g.scale(u.dir*s,s);
 const bo={time:G?G.t:TS.t,enemy:u.side===1,dist:u.dist};
 const pf=PB.on?pbDraw(g,u,def,u.side===1,u.dir,k,t,aim):null; if(!pf) drawBody(g,def,p,u.walkPh,u.moving,bo);
 if(u.flash>.45&&pf&&!DK_BODY[def.body]){ g.globalCompositeOperation='lighter'; const ga=g.globalAlpha; g.globalAlpha=ga*.55; g.drawImage(pf.p.c,pf.x,pf.y,pf.w,pf.h,pf.lx,pf.ly+u.pbh,pf.lw,pf.lh); g.globalAlpha=ga; g.globalCompositeOperation='source-over'; }
 else if(u.flash>.45&&DK_BODY[def.body]){ g.globalCompositeOperation='lighter'; drawGlowA(g,0,-DK_BODY[def.body].h*.5,DK_BODY[def.body].h*.5,DC.soul2,.5); g.globalCompositeOperation='source-over'; }   // the dead flash violet (cheaper than drawing the body twice)
 else if(u.flash>.45){ g.globalCompositeOperation='lighter'; g.globalAlpha*=.55; drawBody(g,def,p,u.walkPh,u.moving,bo); g.globalCompositeOperation='source-over'; }
 if((u.isPrince||u.rival)&&u.swing) drawTrail(g,k,t,'royal',27,u.rival?'#ff5a3a':u.swing.d.col,.3,u.swing.d.hitAt+.08,6);
 else if(!u.dead&&u.anim&&(def.body==='human'||def.body==='dkh')&&u.anim.mv.col&&['slash','chop','upper','spin'].includes(k)) drawTrail(g,k,t,def.look.wpn,def.look.wpn==='axe'?20:18,u.anim.mv.col,.34,u.anim.hitAt+.06,3.4);
 g.restore();
 if(!u.dead){
  const h=hgt(def)*depthScale(u.y)+(u.isPrince?14:6)+(u.fly?26:0)+(u.lift||0);
  if(u.isPrince){
   const w=46; g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(u.x-w/2-1,u.y-h-1,w+2,6); g.fillStyle=u.hp<u.mhp*.3?'#ff5a4a':'#7fe3ff'; g.fillRect(u.x-w/2,u.y-h,w*u.hp/u.mhp,4);
   if(G.inHeal){ const n=G.healStacks, bx=u.x-w/2-(n>1?14:9); g.fillStyle='rgba(16,10,6,.75)'; rr(g,bx-(n>1?12:7),u.y-h-5,n>1?26:14,14,6); g.fill(); g.fillStyle='#c8ffb8'; g.fillRect(bx-4-(n>1?5:0),u.y-h+1,8,2); g.fillRect(bx-1-(n>1?5:0),u.y-h-2,2,8);
    if(n>1){ g.font='bold 12px '+FONT; g.textAlign='left'; g.fillText(n,bx+4,u.y-h+6); } g.strokeStyle='rgba(200,255,184,.45)'; g.lineWidth=1.5; g.beginPath(); g.ellipse(u.x,u.y,24,7.5,0,0,TAU); g.stroke(); }   // inside a healing zone
   if(u.stunImm>0&&!(u.stun>0)){ g.save(); g.strokeStyle=`rgba(127,227,255,${(.25+.35*Math.min(1,u.stunImm)).toFixed(2)})`; g.lineWidth=2; g.setLineDash([6,5]); g.beginPath(); g.ellipse(u.x,u.y,26,8,0,0,TAU); g.stroke(); g.restore(); }   // steadfast: cannot be stunned again
   if(u.healing){ g.save(); g.globalCompositeOperation='lighter'; const r=34+Math.sin(G.t*8)*3; drawGlow(g,u.x,u.y-30,r*1.4,'#ffe696',.35); g.strokeStyle='rgba(255,230,160,.6)'; g.lineWidth=2; g.beginPath(); g.ellipse(u.x,u.y,r,r*.3,0,0,TAU); g.stroke(); g.restore(); }
  } else if(u.rival){   // v0.5.0 rival: name + wide bar + red aura
   const w=60; g.save(); g.strokeStyle=`rgba(255,60,40,${(.45+.3*Math.sin(G.t*6)).toFixed(2)})`; g.lineWidth=2.5; g.beginPath(); g.ellipse(u.x,u.y,30,9,0,0,TAU); g.stroke(); g.restore();
   g.fillStyle='rgba(0,0,0,.65)'; g.fillRect(u.x-w/2-1,u.y-h-1,w+2,7); g.fillStyle='#ff4a3a'; g.fillRect(u.x-w/2,u.y-h,w*Math.max(0,u.hp)/u.mhp,5);
   g.font='13px '+FONT; g.textAlign='center'; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.8)'; g.strokeText(L('rivalName'),u.x,u.y-h-6); g.fillStyle='#ff9a80'; g.fillText(L('rivalName'),u.x,u.y-h-6);
  } else if(u.hp<u.mhp&&!u.boss){
   const w=Math.max(20,u.rad*1.6); g.fillStyle='rgba(0,0,0,.55)'; g.fillRect(u.x-w/2-1,u.y-h-1,w+2,4); g.fillStyle=u.side?'#e0503c':'#6fd0ff'; g.fillRect(u.x-w/2,u.y-h,w*Math.max(0,u.hp)/u.mhp,2.4);
  }
  if(u.elite){ g.save(); g.strokeStyle=`rgba(255,214,90,${(.55+.25*Math.sin(G.t*5)).toFixed(2)})`; g.lineWidth=2.5; g.beginPath(); g.ellipse(u.x,u.y,u.rad+10,(u.rad+10)*.32,0,0,TAU); g.stroke();
   const cy=u.y-h-10; g.fillStyle='#ffd65a'; g.beginPath(); g.moveTo(u.x-7,cy+4); g.lineTo(u.x-7,cy-3); g.lineTo(u.x-3.5,cy+1); g.lineTo(u.x,cy-5); g.lineTo(u.x+3.5,cy+1); g.lineTo(u.x+7,cy-3); g.lineTo(u.x+7,cy+4); g.closePath(); g.fill(); g.restore(); }   // elite crown
  if(u.stun>0){ if(u.stunP){ g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const a=G.t*5+i*2.1; drawStar4(g,u.x+Math.cos(a)*14,u.y-h-8+Math.sin(a)*4,5.5,.95,'#e0b0ff'); } g.restore(); } else { g.fillStyle='#ffe680'; for(let i=0;i<3;i++){ const a=G.t*6+i*2.1; circ(g,u.x+Math.cos(a)*10,u.y-h-6+Math.sin(a)*3,1.8); } } } else if(u.stunP) u.stunP=false;
 }
}
function drawFx(g,f){
 const k=f.t/f.dur;
 switch(f.type){
  case 'ring': g.strokeStyle=rgba(f.col,.8*(1-k)); g.lineWidth=3*(1-k)+1; g.beginPath(); g.ellipse(f.x,f.y,f.r*(.3+.7*k),f.r*(.3+.7*k)*.32,0,0,TAU); g.stroke(); break;
  case 'arc': { g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba(f.col,.7*(1-k)); g.lineWidth=5*(1-k)+1; g.beginPath();
   const cx=f.x, cy=f.y-f.h; g.ellipse(cx,cy,f.r,f.r*.55,0,f.dir>0?-1.1:Math.PI-1.1+2.2*0,f.dir>0?1.1:Math.PI+1.1); g.stroke(); g.restore(); break; }
  case 'boom': { g.save(); g.globalCompositeOperation='lighter'; const r=f.r*(.4+.8*k); g.translate(f.x,f.y-10); g.scale(1,.7); drawGlow(g,0,0,r,f.col,.75*(1-k)); g.restore(); break; }
  case 'crack': { g.strokeStyle=`rgba(20,10,5,${.6*(1-k)})`; g.lineWidth=2; const R=mulberry(Math.floor(f.x)); for(let i=0;i<6;i++){ const a=R()*TAU; let x=f.x,y=f.y; g.beginPath(); g.moveTo(x,y); for(let j=0;j<3;j++){ x+=Math.cos(a+R()-.5)*f.r*.3; y+=Math.sin(a+R()-.5)*f.r*.1; g.lineTo(x,y); } g.stroke(); } break; }
  case 'pillar': { g.save(); g.globalCompositeOperation='lighter'; const w=26*(1-k*.6); g.fillStyle=rgba(f.col,.16*(1-k)); g.fillRect(f.x-w/2,f.y-220,w,220); g.fillStyle=rgba(f.col,.3*(1-k)); g.fillRect(f.x-w/4,f.y-160,w/2,160); g.restore(); break; }
  case 'cone': { g.save(); g.globalCompositeOperation='lighter'; const cy=f.y-f.h*.55; g.fillStyle=rgba(f.col,.3*(1-k)); g.beginPath(); g.moveTo(f.x,cy); g.lineTo(f.x+f.dir*f.r,cy-f.r*.42); g.lineTo(f.x+f.dir*f.r,cy+f.r*.42+f.h*.4); g.closePath(); g.fill(); g.restore(); break; }
 case 'breath': { if(drawBreath(g,f,k)) break; // v0.2.1: a living flame stream — grows out, sweeps, flickers, with a white-hot core and a flash at the mouth
   const grow=Math.min(1,k/.22), fade=k>.62?(1-k)/.38:1, sw=Math.sin(f.t*9)*.09, cy=f.y-f.h*.55, R=f.r*grow;
   g.save(); g.globalCompositeOperation='lighter'; g.translate(f.x,cy); g.rotate(f.dir*sw); g.scale(f.dir,1);
   g.fillStyle=rgba(f.col,.28*fade); g.beginPath(); g.moveTo(0,-6); g.lineTo(R,-R*.44); g.quadraticCurveTo(R*1.08,0,R,R*.44+f.h*.25); g.lineTo(0,8); g.closePath(); g.fill();
   g.fillStyle=rgba('#fff0a0',.42*fade); g.beginPath(); g.moveTo(0,-3); g.lineTo(R*.9,-R*.16); g.lineTo(R*.9,R*.18); g.lineTo(0,4); g.closePath(); g.fill();
   for(let i=0;i<9;i++){ const q=((i/9)+f.t*2.4)%1, d=q*R, rr=10+q*R*.32; drawGlow(g,d,Math.sin(i*7.3+f.t*20)*q*R*.12,rr,i%3?f.col:'#fff6c8',.55*fade*(1-q*.4)); }
   drawGlow(g,4,0,56,'#ffffff',.9*Math.max(0,1-k*2.2)); drawGlow(g,R,0,40+R*.1,f.col,.5*fade);
   g.restore(); break; }
  case 'thrust': { g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba(f.col,.8*(1-k)); g.lineWidth=4*(1-k); line(g,f.x,f.y-38,f.x+f.dir*f.r*(.5+.5*k),f.y-38); g.restore(); break; }
 }
}
// v0.9.0 Solar Breath: fire is poured out of the open mouth, rolls forward over the ground and burns out from behind
function drawBreath(g,f,k){
 const S=pbBreath(f.col); if(!S) return false; const u=f.u, z=bodyScale(u.def)*depthScale(u.y)*WS, x=u.dead?f.x:u.x+f.dir*MOUTH[0]*z, y=(u.dead?f.y:u.y)+MOUTH[1]*z+(u.pbh||0)*z, i=Math.min(PB_BN-1,Math.floor(k*PB_BN)), W=f.r*1.85, H=W*S.fh/S.fw*.92, fade=k>.8?(1-k)/.2:1; let nb=0; for(const o of G.fx) if(o.type==='breath') nb++; const glow=1/Math.max(1,nb);   // v0.9.1: several dragons share the glow
 g.save(); g.translate(x,y); g.scale(f.dir,1); g.rotate(.2+.03*Math.sin(f.t*13)); g.drawImage(S,(i%5)*S.fw,Math.floor(i/5)*S.fh,S.fw,S.fh,0,-H/2,W,H); g.globalCompositeOperation='lighter'; g.globalAlpha=.55*glow; g.drawImage(S,(i%5)*S.fw,Math.floor(i/5)*S.fh,S.fw,S.fh,0,-H/2,W,H); g.globalAlpha=1;
 const m=Math.max(0,1-k*1.7)*Math.sqrt(glow); drawGlowA(g,8,0,46,f.col,m); drawGlowA(g,6,0,20,'#ffffff',m); g.save(); g.translate(W*Math.min(1,k*2)*.6,H*.34); g.scale(1,.3); drawGlowA(g,0,0,W*.55,f.col,.55*glow*fade*Math.min(1,k*5)); g.restore(); g.restore(); return true;
}
const MOUTH=[97,-84];   // the open mouth of a dragon, body units
function drawParts(g,dt){
 for(const p of G.parts){
  p.life-=dt; if(p.life<=0) continue;
  p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
  if(p.type==='heal'){ p.vz=50; } else if(p.type==='ember'){ p.vz-=60*dt; p.vx*=.98; } else { p.vz-=380*dt; if(p.z<0){ p.z=0; p.vz*=-.3; p.vx*=.6; } }
  const a=Math.min(1,p.life/p.max*1.6);
  g.globalAlpha=a; g.fillStyle=p.col;
  if(p.type==='spark'){ g.strokeStyle=p.col; g.lineWidth=1.6; line(g,p.x,p.y-p.z,p.x-p.vx*.03,p.y-p.z+p.vz*.03); }
  else if(p.type==='heal'){ const s=p.size; g.fillRect(p.x-s/2,p.y-p.z-s*1.5,s,s*3); g.fillRect(p.x-s*1.5,p.y-p.z-s/2,s*3,s); }
  else { const s=p.size*(p.type==='ember'?a:1); if(s<2.6) g.fillRect(p.x-s*.88,p.y-p.z-s*.88,s*1.76,s*1.76); else circ(g,p.x,p.y-p.z,s); }   // small ones are squares: a circle costs ten times as much
 }
 g.globalAlpha=1;
 G.parts=G.parts.filter(p=>p.life>0);
}
function render(dt){
 const g=ctx; g.setTransform(RES,0,0,RES,0,0);
 if((MODE!=='battle'&&MODE!=='result')||!G){ renderTitle(g,dt); return; }
 const P=G.prince; if(PB.on) pbTick();
 // camera
 let fx=P.dead?Math.max(...G.allies.map(a=>a.x),200):P.x;
 const target=clamp(fx-VW*.38,-40,WORLD-VW+220);
 G.camX+=(target-G.camX)*Math.min(1,dt*4);
 const shx=G.shake>0?rnd(-G.shake,G.shake):0, shy=G.shake>0?rnd(-G.shake,G.shake)*.6:0; G.shake=Math.max(0,G.shake-dt*40);
 drawBackdrop(g,G.bg,G.camX,G.t);
 g.save(); g.translate(-G.camX+shx,shy);
 drawWorldDeco(g,G.bg,G.camX,G.t,false);
 drawCamps(g,G.t);
 drawHealAura(g);
 drawWallLinks(g);
 drawMeteorMarks(g);
 drawBoxes(g);
 skDrawGround(g); dkDrawGround(g);
 for(const f of G.fx) if(f.type==='crack'||f.type==='ring') drawFx(g,f);
 // shadows
 const ents=G.units.filter(u=>u.x>G.camX-160&&u.x<G.camX+VW+160);
 if(!P.dead) ents.push(P);
 for(const u of ents) if(!u.dead&&!u.hide) drawShadow(g,u,bodyScale(u.def)*WS);
 ents.sort((a,b)=>a.y-b.y);
 for(const u of ents) drawEntity(g,u);
 if(!P.dead&&P.pbf&&PB.F.get(P.pbf.key)===P.pbf&&ents.some(u=>u!==P&&!u.dead&&!u.hide&&u.y>P.y&&u.rad>24&&Math.abs(u.x-P.x)<u.rad*1.3)){ const f=P.pbf, s=bodyScale(P.def)*depthScale(P.y)*WS; g.save(); g.globalAlpha=.42; g.translate(P.x,P.y-(P.lift||0)); g.scale(P.dir*s,s); g.drawImage(f.p.c,f.x,f.y,f.w,f.h,f.lx,f.ly,f.lw,f.lh); g.restore(); }   // the prince shimmers through giants that stand in front of him
 for(const p of G.projs) if(p.x>G.camX-100&&p.x<G.camX+VW+100) drawProj(g,p);
 drawMeteors(g);
 skDrawAir(g); dkDrawAir(g);
 for(const f of G.fx) if(f.type!=='crack'&&f.type!=='ring') drawFx(g,f);
 drawParts(g,dt);
 for(const f of G.fx) f.t+=dt; G.fx=G.fx.filter(f=>f.t<f.dur);
 // texts
 g.textAlign='center';
 for(const t of G.texts){ t.t+=dt; const k=t.t/t.dur; const sc=t.crit?(k<.15?1+(.15-k)*4:1):1; g.globalAlpha=Math.min(1,(1-k)*2); g.font=`${Math.round(t.size*sc)}px ${FONT}`; const ty=t.y-k*36; if(t.crit){ g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.75)'; g.strokeText(t.txt,t.x,ty); } else { g.fillStyle='rgba(0,0,0,.8)'; g.fillText(t.txt,t.x+1.5,ty+1.5); } g.fillStyle=t.col; g.fillText(t.txt,t.x,ty); }
 g.globalAlpha=1; G.texts=G.texts.filter(t=>t.t<t.dur);
 drawWorldDeco(g,G.bg,G.camX,G.t,true);
 g.restore();
 // wind dust
 const C=G.bg.ch;
 const FXW=C.fx;
 if(FXW==='storm'){   // v0.5.0 Thunder Crag: slanted rain and lightning
  // v0.7.0: each streak is drawn along its own fall direction (it used to lean left while drifting right)
  const RN=GFX.level>0?84:34, W=VW+360, H=VH+80; g.lineCap='round';
  for(let gI=0;gI<3;gI++){ g.strokeStyle=`rgba(175,222,255,${(.16+gI*.07).toFixed(2)})`; g.lineWidth=gI===2?1.5:1; g.beginPath();
   for(let i=gI;i<RN;i+=3){ const sp=1+(i%5)*.12, vx=-250*sp, vy=980*sp, x=(((i*97.3+vx*G.t)%W)+W)%W-80, y=(((i*61.7+vy*G.t)%H)+H)%H-40, k=.024+(i%3)*.004; g.moveTo(x,y); g.lineTo(x-vx*k,y-vy*k); } g.stroke(); }
  if(GFX.level>0){ g.strokeStyle='rgba(190,230,255,.35)'; g.lineWidth=1; for(let j=0;j<16;j++){ const ph=(G.t*1.9+j*.373)%1, sx=(j*211.7+Math.floor(G.t*1.9+j*.373)*97)%VW, sy=LANE_TOP+8+((j*67+Math.floor(G.t*1.9+j*.373)*41)%(LANE_BOT-LANE_TOP)); g.globalAlpha=1-ph; g.beginPath(); g.ellipse(sx,sy,2+ph*9,(2+ph*9)*.3,0,0,TAU); g.stroke(); } g.globalAlpha=1; }   // splashes on the ground
  G.ltT=(G.ltT==null?3:G.ltT)-dt; if(G.ltT<=0){ G.ltT=rnd(3.5,7); G.lt={t:0,x:rnd(VW*.15,VW*.85),seed:Math.floor(Math.random()*1e6)}; G.shake=Math.max(G.shake,3); if(!SIM) SFX.boom(); }
  if(G.lt){ G.lt.t+=dt; const k=G.lt.t/.35; if(k>=1) G.lt=null; else { g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=`rgba(200,235,255,${(.28*(1-k)).toFixed(3)})`; g.fillRect(0,0,VW,VH);
   const R=mulberry(G.lt.seed); let x=G.lt.x, y=0; g.strokeStyle=`rgba(230,248,255,${(1-k).toFixed(2)})`; g.lineWidth=3; g.beginPath(); g.moveTo(x,y); while(y<LANE_TOP-120){ x+=(R()-.5)*60; y+=20+R()*30; g.lineTo(x,y); } g.stroke(); g.restore(); } } }
 if(GFX.level>0&&(FXW==='lava'||FXW==='eclipse')) for(const d of G.dust){ d.y-=d.v*dt*.8; d.x+=Math.sin(G.t*2+d.v)*.4; if(d.y<-10){ d.y=VH+10; d.x=Math.random()*VW; } g.fillStyle=(FXW==='lava'?'rgba(255,150,60,':'rgba(255,80,60,')+(.35*d.s/2+.15).toFixed(2)+')'; circ(g,d.x,d.y,d.s*1.1); }
 else if(GFX.level>0&&C.dk) for(const d of G.dust){ d.y-=d.v*dt*.55; d.x+=Math.sin(G.t*1.4+d.v)*.5; if(d.y<-10){ d.y=VH+10; d.x=Math.random()*VW; } const s=d.s*1.7; g.fillStyle=C.ember+(.3*d.s/2+.16).toFixed(2)+')'; g.beginPath(); g.moveTo(d.x,d.y-s*1.5); g.lineTo(d.x+s*.7,d.y); g.lineTo(d.x,d.y+s); g.lineTo(d.x-s*.7,d.y); g.fill(); }   // v0.8.0: soul embers rise
 else if(GFX.level>0&&FXW!=='storm') for(const d of G.dust){ d.x-=d.v*dt*(1+Math.sin(G.t*.3)*.3)+0; d.y+=Math.sin(G.t+d.x*.01)*.2; if(d.x<-10){ d.x=VW+10; d.y=Math.random()*VH*.85; } g.fillStyle=C.dust+(.25*d.s/2)+')'; g.fillRect(d.x,d.y,d.s*3,d.s*.8); }
 // vignette
 if(GFX.level>0){ if(!GFX.vig){ const vg=g.createRadialGradient(VW/2,VH/2,VH*.4,VW/2,VH/2,VH*.95); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.45)'); GFX.vig=vg; } g.fillStyle=GFX.vig; g.fillRect(0,0,VW,VH); }
 if(P.dead){ g.fillStyle='rgba(60,0,0,.18)'; g.fillRect(0,0,VW,VH); }
 if(G.flashS>0){ g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=rgba(G.flashC||'#ffb040',G.flashS*.55); g.fillRect(0,0,VW,VH); g.fillStyle=`rgba(255,255,240,${(G.flashS*.35).toFixed(3)})`; g.fillRect(0,0,VW,VH); g.restore(); G.flashS=Math.max(0,G.flashS-dt*1.4); }
 drawHUD(g,dt);
}
function hudPanel(g,x,y,w,h){ g.fillStyle='rgba(16,10,6,.72)'; rr(g,x,y,w,h,8); g.fill(); g.strokeStyle='rgba(232,199,122,.45)'; g.lineWidth=1.2; rr(g,x+.5,y+.5,w-1,h-1,8); g.stroke(); }
function drawHUD(g,dt){
 const P=G.prince;
 g.textBaseline='alphabetic';
 // prince panel
 hudPanel(g,14,12,300,78);
 g.font='16px '+FONT; g.textAlign='left'; g.fillStyle='#e8c77a'; g.fillText(L('thePrince'),28,34);
 g.fillStyle='#f1e3c2'; g.font='13px '+FONT; g.textAlign='right';
 g.fillText(P.dead?L('risesIn',Math.ceil(P.reviveT)):Math.ceil(P.hp)+' / '+P.mhp,300,34);
 g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(28,42,272,12);
 const hp=P.dead?0:P.hp/P.mhp; if(!GFX.hpG){ const a=g.createLinearGradient(28,0,300,0); a.addColorStop(0,'#a8281e'); a.addColorStop(1,'#ff6a4a'); const b=g.createLinearGradient(28,0,300,0); b.addColorStop(0,'#2a8ab8'); b.addColorStop(1,'#7fe3ff'); GFX.hpG=[a,b]; } const hg=GFX.hpG[hp<.3?0:1];
 g.fillStyle=hg; g.fillRect(28,42,272*hp,12); g.strokeStyle='rgba(232,199,122,.5)'; g.strokeRect(28.5,42.5,271,11);
 g.font='13px '+FONT; g.textAlign='left'; g.fillStyle=P.healing?'#ffe9a0':P.noGold?'#ff8a70':(hp<.5&&!P.dead?'#ffb0a0':'rgba(241,227,194,.6)');
 const sf=G.surge>=100;
 if(sf&&!P.healing&&!P.noGold){ g.fillStyle=Math.floor(G.t*3)%2?'#ffe27a':'#fff6c8'; g.fillText(L(TOUCHUI?'surgeReadyT':'surgeReadyK'),28,74); }
 else g.fillText(P.healing?L('healing',+(HEAL_PER_G*P.healEff).toFixed(1)):(P.noGold?L('noGold'):L(TOUCHUI?'hudHintT':'hudHintK')),28,74);
 // Prince Surge gauge
 g.fillStyle='rgba(0,0,0,.55)'; g.fillRect(28,80,272,5); g.fillStyle=G.surgeT>0?'#fff6c8':(sf?(Math.floor(G.t*4)%2?'#ffe27a':'#ffb840'):'#c89a3a'); g.fillRect(28,80,272*G.surge/100,5);
 // gold
 hudPanel(g,326,12,170,78);
 goldFlash=Math.max(0,goldFlash-dt);
 g.fillStyle='#d8a830'; circ(g,350,44,12); g.fillStyle='#f6d878'; circ(g,350,44,8); g.fillStyle='#b88820'; g.font='bold 12px '+FONT; g.textAlign='center'; g.fillText('G',350,48);
 g.textAlign='left'; g.font='28px '+FONT; g.fillStyle=goldFlash>0&&Math.floor(goldFlash*12)%2?'#ff6a5a':'#f6d878'; g.fillText(Math.floor(G.gold),370,54);
 g.font='13px '+FONT; g.fillStyle='rgba(241,227,194,.7)'; g.fillText(L('perSec',G.inc.toFixed(1)),370,76);
 // center: stage & minimap (kept centred on wide screens)
 g.save(); g.translate((VW-BASE_VW)/2,0);
 hudPanel(g,510,12,460,78);
 g.textAlign='center'; g.fillStyle='#f1e3c2'; g.font='17px '+FONT; g.fillText((G.dk!=='easy'?L('diff_'+G.dk)+'  ·  ':'')+L('stage',G.s)+'  ·  '+G.stName,740,34);
 const mx0=530, mw=420, my=52;
 g.fillStyle='rgba(0,0,0,.5)'; g.fillRect(mx0,my-6,mw,14);
 g.fillStyle='rgba(127,227,255,.18)'; { const a=clamp(G.camX,0,WORLD), b=clamp(G.camX+VW,0,WORLD); g.fillRect(mx0+a/WORLD*mw,my-6,(b-a)/WORLD*mw,14); }
 for(const u of G.units){ if(u.dead) continue; g.fillStyle=u.side?'#ff5a46':'#7fe3ff'; const r=u.boss||u.rival?4:(u.def.cost>=200?2.4:1.6); if(u.rival) g.fillStyle=u.fiend?'#ff4ad0':'#ffb040'; circ(g,mx0+clamp(u.x/WORLD,0,1)*mw,my+1+(u.y-LANE_TOP)/(LANE_BOT-LANE_TOP)*8-4,r); }
 for(const b of G.boxes){ g.fillStyle=Math.floor(G.t*4)%2?'#ff7cf4':'#7fe3ff'; g.fillRect(mx0+b.x/WORLD*mw-3,my-2,6,6); }
 if(!P.dead){ g.fillStyle='#ffd34a'; circ(g,mx0+P.x/WORLD*mw,my+1,3.4); }
 g.fillStyle='#7fe3ff'; g.fillRect(mx0-2,my-8,2,18); g.fillStyle='#ff5a46'; g.fillRect(mx0+mw,my-8,2,18);
 g.font='12px '+FONT; g.fillStyle='rgba(241,227,194,.6)'; g.textAlign='left'; g.fillText(L('leadOne'),mx0,82); g.textAlign='right'; g.fillText(L('timePar',fmtTime(G.t),fmtTime(G.si.par)),mx0+mw,82);
 g.restore();
 // enemy host (kept at the right edge)
 g.save(); g.translate(VW-BASE_VW,0);
 hudPanel(g,984,12,282,78);
 const left=G.queue.length-G.qi+G.enemies.length+G.wave.length;
 g.textAlign='left'; g.font='16px '+FONT; g.fillStyle='#ff9a80'; g.fillText(L(G.dk==='impossible'?'hostD':'host'),998,34);
 g.textAlign='right'; g.fillStyle='#f1e3c2'; g.font='13px '+FONT; g.fillText(L('remain',left),1252,34);
 g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(998,42,254,12);
 g.fillStyle='#b8322a'; g.fillRect(998,42,254*Math.min(1,left/G.hostTotal),12); g.strokeStyle='rgba(232,199,122,.5)'; g.strokeRect(998.5,42.5,253,11);
 g.textAlign='left'; g.font='13px '+FONT; g.fillStyle='rgba(241,227,194,.6)'; g.fillText(L('kills',G.kills)+(TOUCHUI?'':'   ·   '+L('pauseKey')),998,74);
 g.restore();
 drawBuffs(g);
 // boss bar
 g.save(); g.translate((VW-BASE_VW)/2,0);
 const B=G.bossRef&&!G.bossRef.dead?G.bossRef:(G.rival&&!G.rival.dead?G.rival:null);
 if(B){ const DB=!!(B.def.dkb||B.fiend); const X=410,Y=98,W=460,H=62; hudPanel(g,X,Y,W,H);   // v0.5.0: shorter, thicker bar with the boss portrait
  g.fillStyle='rgba(0,0,0,.5)'; rr(g,X+8,Y+7,56,48,6); g.fill(); g.strokeStyle=B.rival?'#ff7a5a':'#ffcf80'; g.lineWidth=1.2; rr(g,X+8.5,Y+7.5,55,47,6); g.stroke();
  g.drawImage(portrait(B.baseDef||B.def,48,40),X+12,Y+11,48,40);
  g.textAlign='left'; g.font='15px '+FONT; g.fillStyle=B.rival?'#ff9a80':'#ffcf80'; g.fillText(tx(B.def.name).toUpperCase(),X+74,Y+22);
  g.textAlign='right'; g.font='14px '+FONT; g.fillStyle='#f1e3c2'; g.fillText(Math.ceil(Math.max(0,B.hp)).toLocaleString()+' / '+Math.round(B.mhp).toLocaleString(),X+W-12,Y+22);
  const bx=X+74, bw=W-86, by=Y+30, bh=20, f=Math.max(0,B.hp)/B.mhp; g.fillStyle='rgba(0,0,0,.65)'; rr(g,bx,by,bw,bh,5); g.fill();
  if(f>0){ g.save(); rr(g,bx,by,bw,bh,5); g.clip(); const gr=g.createLinearGradient(0,by,0,by+bh); gr.addColorStop(0,B.reborn?'#ff8aa4':B.fiend?'#ff8ae0':DB?'#c98aff':B.rival?'#ff7a5a':'#ff6a4a'); gr.addColorStop(.5,B.reborn?'#e01a4a':B.fiend?'#d02aa8':DB?'#8a3ad8':'#d8402a'); gr.addColorStop(1,DB?'#3a1468':'#8a1a12'); g.fillStyle=gr; g.fillRect(bx,by,bw*f,bh); g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(bx,by+2,bw*f,4); g.restore(); }
  g.strokeStyle='rgba(232,199,122,.6)'; g.lineWidth=1; rr(g,bx+.5,by+.5,bw-1,bh-1,5); g.stroke(); g.fillStyle='rgba(0,0,0,.35)'; for(let q=1;q<10;q++) g.fillRect(bx+bw*q/10,by+3,1,bh-6);
  if(B.def.phase){ g.fillStyle='#ffe27a'; for(const q of B.def.phase) g.fillRect(bx+bw*q-1,by-2,2.5,bh+4); }   // v0.8.0: where the boss changes phase
  g.textAlign='left'; }
 g.restore();
 if(G.dth) dkHyperHUD(g);
 // banner
 if(G.banner){ const b=G.banner; b.t+=dt/G.slow; const k=b.t/b.dur; if(k>=1) G.banner=null; else {
  const a=k<.12?k/.12:(k>.8?(1-k)/.2:1); g.globalAlpha=a; g.textAlign='center';
  if(!GFX.banG){ const gr=g.createLinearGradient(VW/2-360,0,VW/2+360,0); gr.addColorStop(0,'rgba(10,6,4,0)'); gr.addColorStop(.5,'rgba(10,6,4,.72)'); gr.addColorStop(1,'rgba(10,6,4,0)'); GFX.banG=gr; } g.fillStyle=GFX.banG; g.fillRect(0,206,VW,96);
  g.font='46px '+FONT; g.lineWidth=4; g.strokeStyle='rgba(0,0,0,.7)'; g.strokeText(b.txt,VW/2,256); g.fillStyle='#e8c77a'; g.fillText(b.txt,VW/2,256);
  g.font='18px '+FONT; g.fillStyle='#f1e3c2'; g.fillText(b.sub||'',VW/2,286); g.globalAlpha=1; } }
 // tutorial
 if(G.tut>=0&&G.tut<5&&!G.over){
  const T=L(TOUCHUI?'tutT':'tutK');
  if(G.tut===3&&G.tutT>9) G.tut=4;
  if(G.tut===4){ G.tutT+=dt; if(G.tutT>16) G.tut=5; }
  if(G.tut<5){ g.font='17px '+FONT; const tw=Math.min(VW-40,Math.max(660,g.measureText(T[G.tut]).width+48)); hudPanel(g,VW/2-tw/2,150,tw,40); g.textAlign='center'; g.fillStyle='#ffe9a0'; g.fillText(T[G.tut],VW/2,176,VW-64); }
 }
}
function renderTitle(g,dt){
 TS.t+=dt; if(!TS.bg) TS.bg=buildBackground(0,1,TITLE_W); const BG=MODE==='ending'&&TS.endBg?TS.endBg:TS.bg, ec=BG===TS.bg?0:TS.endCh; if(PB.on&&TS.env!==ec){ TS.env=ec; pbSetEnv(ec); } PB.tick++; pbBudget=3;
 TS.px+=dt*38;
 const cam=(TS.px%(TITLE_W-VW))+0;
 drawBackdrop(g,BG,cam,TS.t);
 g.save(); g.translate(-cam,0); drawWorldDeco(g,BG,cam,TS.t,false);
 const P={isPrince:1,x:cam+VW*(MODE==='ending'?.66:.2),y:600,dir:1,def:{look:PRINCE_LOOK,body:'human',sz:1.3},walkPh:TS.t*5.2,moving:true,rad:11,side:0,swing:null,inv:0};
 const PL=SAVE.items.sunCrown&&SAVE.equip.sunCrown?SUN_LOOK:PRINCE_LOOK;
 if(MODE==='ending'){ // the army follows the prince home
  const army=[UNITS[2],UNITS[3],UNITS[6],UNITS[8],UNITS[12],UNITS[13],UNITS[10],UNITS[1],UNITS[4]];
  army.forEach((d,i)=>{ const x=P.x-90-i*78-(i%2)*20, y=560+(i%3)*28, s=bodyScale(d)*1.25*WS; g.save(); g.translate(x,y+(d.tags&&d.tags.includes('fly')?-60:0)); const e={id:i,x,y,def:d,dir:1,walkPh:TS.t*5+i,moving:true,dist:TS.t*50}; if(PB.on&&PB.F){ g.restore(); g.save(); g.translate(x,y+(d.tags&&d.tags.includes('fly')?-60:0)); g.scale(s,s); pbDraw(g,e,d,false,1,null,0,null); } else drawBody(g,d,poseOf(null,0,d.look.wpn),TS.t*5+i,true,{time:TS.t}); g.restore(); });
  const dr=UNITS[14]; g.save(); g.translate(P.x+120+Math.sin(TS.t*.7)*30,330+Math.sin(TS.t*1.3)*12); const ds=bodyScale(dr)*1.1*WS; g.scale(ds,ds); if(PB.on) pbDraw(g,{id:99,def:dr,moving:true,walkPh:0},dr,false,1,null,0,null); else drawBody(g,dr,poseOf(null,0,dr.look.wpn),TS.t*3,true,{time:TS.t}); g.restore(); }
 drawShadow(g,P,1.9);
 g.save(); g.translate(P.x,P.y); g.scale(1.9,1.9); if(PB.on) pbDraw(g,P,TS.pd&&TS.pd.look===PL?TS.pd:(TS.pd={name:'Prince',look:PL,body:'human',sz:1.62}),false,1,null,0,null); else drawHuman(g,PL,poseOf(null,0,'royal'),P.walkPh,true,{time:TS.t}); g.restore();
 drawWorldDeco(g,BG,cam,TS.t,true);
 g.restore();
 if(!TS.dust){ TS.dust=[]; for(let i=0;i<50;i++) TS.dust.push({x:Math.random()*VW,y:Math.random()*VH,v:rnd(30,90),s:rnd(.5,2)}); }
 for(const d of TS.dust){ d.x-=d.v*dt; if(d.x<-10){ d.x=VW+10; d.y=Math.random()*VH; } g.fillStyle=(BG.ch.ember||BG.ch.dust||'rgba(255,210,160,')+(.2*d.s/2)+')'; g.fillRect(d.x,d.y,d.s*3,d.s*.8); }
 if(!GFX.vig2){ const vg=g.createRadialGradient(VW/2,VH/2,VH*.3,VW/2,VH/2,VH); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.6)'); GFX.vig2=vg; } g.fillStyle=GFX.vig2; g.fillRect(0,0,VW,VH);
 if(MODE==='ending'){ g.fillStyle='rgba(8,5,3,.28)'; g.fillRect(0,0,VW,VH); }
 else if(MODE!=='title'){ g.fillStyle='rgba(8,5,3,.55)'; g.fillRect(0,0,VW,VH); }
}

/* ================= main loop ================= */
// v0.9.1: a short slow motion. It is timed on the real clock (hold .3 s, back to full speed at 1.1 s); before, only the end of the battle ever restored the speed
function slowMo(v){ G.slow=G.slow0=v; G.slowT=0; }
function slowTick(rdt){ if(G.over||G.slowT==null||G.slow>=1) return; G.slowT+=rdt; const q=clamp((G.slowT-.3)/.8,0,1); G.slow=G.slow0+(1-G.slow0)*q*q*(3-2*q); }
function frame(ts){
 requestAnimationFrame(frame);
 PERF.t0=performance.now();
 const rdt=Math.min(.25,Math.max(0,(ts-lastT)/1000)); let dt=Math.min(.05,rdt); lastT=ts; FRAME++;
 if(MODE==='battle'&&G&&!G.paused){ slowTick(rdt);
  if(G.hitstop>0){ G.hitstop-=dt; }
  else { let sdt=dt*G.slow; if(G.over) G.slow=Math.min(1,G.slow+dt*.3);
   const n=Math.ceil(sdt/(1/60)); for(let i=0;i<n;i++) step(sdt/n); }
  updateCards(); updateRallyBtn(); updateSurgeUI(); skHud();
 }
 const t1=performance.now();
 render(MODE==='battle'&&G&&G.paused?0:dt);
 const t2=performance.now();
 if(PERF.on){ PERF.step.push(t1-PERF.t0); PERF.rend.push(t2-t1); PERF.gap.push(ts-PERF.last); if(PERF.step.length>600){ PERF.step.shift(); PERF.rend.shift(); PERF.gap.shift(); } }
 PERF.last=ts;
 if(MODE==='battle'&&G&&!G.paused&&GFX.mode==='auto'&&dt>0){ GFX.ema=GFX.ema*.95+(ts-(PERF.prev||ts))*.05; if(GFX.ema>26&&GFX.drop<3&&FRAME-GFX.lastDrop>150){ GFX.drop++; GFX.lastDrop=FRAME; GFX.ema=16; gfxLevel(); fit(); } }
 PERF.prev=ts;
}
const PERF={on:Q.get('perf')==='1',step:[],rend:[],gap:[],last:0,t0:0};

/* ================= cards & tooltip ================= */
function stars(n){ let s=''; for(let i=0;i<10;i++) s+= i<n?'★':'☆'; return `<span class="st"><span class="on">${s.slice(0,n)}</span><span class="off">${s.slice(n)}</span></span>`; }
function tipHTML(def,ok,enemy){
 const rng=def.rng<90?L('melee'):L('range',def.rng);
 const st=def.st||estStars(def);
 let h=`<div class="tn">${tx(def.name)}</div><div class="tr">${tx(def.role)}${def.cost?' · <b>'+def.cost+' '+L('gold')+'</b>':''}</div>`;
 h+=`<div class="ts"><span>${L('attack')}</span>${stars(st[0])}</div><div class="ts"><span>${L('defense')}</span>${stars(st[1])}</div><div class="ts"><span>${L('speed')}</span>${stars(st[2])}</div>`;
 h+=`<div class="tm">${rng} · ${def.mv.map(m=>tx(m.n)).join(' · ')}</div><div class="td">${tx(def.desc)}</div>`;
 if(ok===false) h+=`<div class="tl">${L('sealedTip',G.lo,G.si.hi)}</div>`;
 if(ok&&G&&def.id<G.si.lo) h+=`<div class="tl" style="color:#1d6f8a">${L('reserveTip')}</div>`;
 return h;
}
function estStars(def){ const a=clamp(Math.round(def.dmg/9),1,10), d=clamp(Math.round(Math.log2(def.hp*(1+def.ar*2)/60)*2),1,10), s=clamp(Math.round(11-def.as*3.3),1,10); return [a,d,s]; }
function showTip(def,el,ok){
 const tip=$('tip'); tip.innerHTML=tipHTML(def,ok); tip.style.display='block';
 const r=el.getBoundingClientRect(), gr=$('game').getBoundingClientRect();
 const x=(r.left-gr.left)/SCALE+r.width/SCALE/2, y=(r.top-gr.top)/SCALE;
 const w=tip.offsetWidth; tip.style.left=clamp(x-w/2,8,VW-w-8)+'px'; tip.style.top=(y-tip.offsetHeight-10)+'px';
}
function hideTip(){ $('tip').style.display='none'; }
function buildCards(){
 const bar=$('bar'); bar.innerHTML=''; G.cardEls={}; let hk=0;
 for(const def of UNITS){
  const ok=def.id>=G.lo&&def.id<=G.si.hi, rsv=ok&&def.id<G.si.lo;
  const el=document.createElement('div'); el.className='card'+(ok?'':' locked');
  const c=document.createElement('canvas'); c.width=144; c.height=112; c.getContext('2d').drawImage(portrait(def,72,56),0,0); el.appendChild(c);
  const nm=document.createElement('div'); nm.className='nm'; nm.textContent=tx(def.name); el.appendChild(nm);
  const cs=document.createElement('div'); cs.className='cs'; cs.textContent=def.cost+' G'; el.appendChild(cs);
  if(ok){ const k=document.createElement('div'); k.className='hk'; k.textContent=hk<9?String(hk+1):(hk===9?'0':'⇧'+(hk-9)); el.appendChild(k); hk++; if(rsv){ el.classList.add('reserve'); const r=document.createElement('div'); r.className='rsv'; r.textContent=L('reserve'); el.appendChild(r); } }
  else { const l=document.createElement('div'); l.className='lk'; l.textContent=L('sealed'); el.appendChild(l); }
  const cd=document.createElement('div'); cd.className='cdv'; el.appendChild(cd);
  el.addEventListener('pointerdown',e=>{ e.preventDefault(); audInit(); if(ok) summon(def); else SFX.deny(); });
  el.addEventListener('mouseenter',()=>showTip(def,el,ok)); el.addEventListener('mouseleave',hideTip);
  bar.appendChild(el); G.cardEls[def.id]={el,cd,ok};
 }
}
// shrink a card name until it fits two lines without cutting a word (long single words, Japanese)
function fitCardNames(){ document.querySelectorAll('.card .nm').forEach(n=>{ let f=11; n.style.fontSize=f+'px'; while(f>8&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)){ f-=.5; n.style.fontSize=f+'px'; } }); }
function updateCards(){
 if(!G.cardEls) return;
 for(const def of G.allowed){ const c=G.cardEls[def.id]; const cdl=G.cds[def.id]||0;
  c.cd.style.height=(cdl>0?cdl/G.cdMax[def.id]*100:0)+'%';
  const poor=G.gold<def.cost; if(poor!==c.poor){ c.poor=poor; c.el.classList.toggle('poor',poor); } }
}

/* ================= screens ================= */
function show(id){ for(const s of document.querySelectorAll('.scr')) s.classList.toggle('on',s.id===id); document.body.classList.toggle('inbattle',MODE==='battle'); if(MODE!=='battle'&&typeof skLearnHide==='function') skLearnHide(); skHud(); }
function goTitle(){ MODE='title'; G=null; show('title'); $('bar').style.display='none'; $('touch').classList.remove('on'); audSetMood('title'); }
function goMap(){ MODE='map'; G=null; hideTip(); $('bar').style.display='none'; $('touch').classList.remove('on'); show('map'); buildMap(); audSetMood('title'); }
function buildMap(){
 const m=$('mapGrid'); m.innerHTML=''; const X=isX(SAVE.diff);
 if(!(mapSel>=1&&mapSel<=PR().unlocked)) mapSel=PR().unlocked;
 (SAVE.diff==='impossible'?ICHAPTERS:X?XCHAPTERS:CHAPTERS).forEach((C,ci)=>{
  const row=document.createElement('div'); row.className='chap';
  row.innerHTML=`<div class="ch-h"><span class="ch-n">${L('chapter',C.num)}</span><span class="ch-t">${tx(C.name)}</span></div>`;
  const nodes=document.createElement('div'); nodes.className='nodes';
  for(let i=1;i<=10;i++){ const s=ci*10+i; const b=document.createElement('button'); const PP=PR(); const lock=s>PP.unlocked; const st=PP.stars[s]||0;
   b.className='node'+(lock?' lock':'')+(i===10?' boss':'')+(s===PP.unlocked?' cur':'')+(s===mapSel?' sel':'')+(X&&s%5===0?' rival':'')+(SAVE.diff==='impossible'?' dk':'');
   b.innerHTML=`<span class="nn">${s}</span><span class="nst">${'★'.repeat(st)}<i>${'★'.repeat(3-st)}</i></span>`;
   b.title=stageTitle(s,SAVE.diff); if(s===PP.unlocked) b.dataset.next=L('next');
   b.onclick=()=>{ if(lock){ SFX.deny(); return; } SFX.click(); goBrief(s); };
   nodes.appendChild(b); }
  row.appendChild(nodes); m.appendChild(row);
 });
 $('mapShards').textContent=shards();
 $('mapStars').textContent=starsOf()+' / 120';
 const dt=$('diffTabs'); dt.innerHTML='';
 [['easy',true,''],['hard',hardOpen(),L('diffLocked')],['extreme',extremeOpen(),L('diffLockedX')],['impossible',impossibleOpen(),L('diffLockedI')]].forEach(([k,open,why],di)=>{ const b=document.createElement('button');
  b.className='btn sm dtab'+(SAVE.diff===k?' on':'')+(open?'':' locked')+' d-'+k; b.innerHTML=(open?'':'🔒 ')+L('diff_'+k)+(open?`<kbd>${di+1}</kbd>`:`<small>${why}</small>`);
  b.onclick=()=>pickDiff(k); dt.appendChild(b); });
 $('mapDiffNote').innerHTML=L('diffNote_'+SAVE.diff);
 $('mEnding').style.display=SAVE.items.sunCrown?'':'none';
}
let briefS=1, mapSel=0;
function diffOpen(k){ return k==='easy'||(k==='hard'&&hardOpen())||(k==='extreme'&&extremeOpen())||(k==='impossible'&&impossibleOpen()); }
function pickDiff(k){ if(!diffOpen(k)){ SFX.deny(); return; } SFX.click(); SAVE.diff=k; mapSel=0; persist(); buildMap(); }
function mapMove(d){ const n=clamp(mapSel+d,1,PR().unlocked); if(n!==mapSel){ mapSel=n; SFX.click(); buildMap(); } }
// v0.9.0: the battlefield is painted and lit while the briefing is being read, and kept for a retry, so the march starts without a hitch
const BGPRE={k:'',bg:null};
function bgFor(ch,s){ const k=ch+'|'+s+'|'+VW; if(BGPRE.k!==k){ BGPRE.bg=buildBackground(ch,s); BGPRE.k=k; } return BGPRE.bg; }
function briefWarm(s){ const ok=()=>MODE==='brief'&&briefS===s; setTimeout(()=>{ if(!ok()) return; bgFor(chOf(SAVE.diff,stageFor(s,SAVE.diff).ch),s); setTimeout(()=>{ if(ok()&&(isX(SAVE.diff)||SAVE.diff==='impossible')) skPrebake(skCount(s,SAVE.diff)); },350); },120); }
function goBrief(s){
 briefS=s; MODE='brief'; show('brief'); briefWarm(s); const si=stageFor(s,SAVE.diff); const X=isX(SAVE.diff), I=SAVE.diff==='impossible'; const C=CH(chOf(SAVE.diff,si.ch));
 $('bfCh').textContent=L('chapter',C.num)+' · '+tx(C.name);
 $('bfName').textContent=(SAVE.diff!=='easy'?L('diff_'+SAVE.diff)+' · ':'')+L('stage',s)+' — '+stageTitle(s,SAVE.diff);
 $('bfIntro').textContent=(s-1)%10===0?tx(C.intro):(si.boss?L('foe',tx(si.boss.name))+tx(si.boss.desc):L('roadOn'));
 const al=$('bfAllies'); al.innerHTML='';
 const lo=X?1:effLo(si);
 UNITS.forEach(d=>{ const ok=d.id>=lo&&d.id<=si.hi; const c=document.createElement('canvas'); c.width=96; c.height=80; c.className=ok?(d.id<si.lo?'rsv':''):'off'; c.getContext('2d').drawImage(portrait(d,48,40),0,0); c.title=tx(d.name); al.appendChild(c); });
 $('bfRange').textContent=L('permitted',lo,tx(UNITS[lo-1].name),si.hi,tx(UNITS[si.hi-1].name));
 $('bfReserve').textContent=X?L('xAllUnits')+(s%5===0?'  ·  '+L(I?(si.boss?'fiendWarnB':'fiendWarn'):'rivalWarn'):''):s>1&&si.lo>1?L(lo<si.lo?'reserveNote':'reserveNone',Math.round(clearRate(s)*100),lo,si.lo-1):'';
 const en=$('bfEnemies'); en.innerHTML='';
 const pool=hostOf(SAVE.diff).filter(e=>e.id>=si.elo&&e.id<=si.ehi); if(si.boss) pool.push(si.boss); if(I&&s%5===0) pool.push(FIEND);
 pool.forEach(d=>{ const c=document.createElement('canvas'); c.width=96; c.height=80; c.getContext('2d').drawImage(portrait(d,48,40),0,0); c.title=tx(d.name); en.appendChild(c); });
 const st=PR().stars[s]||0;
 $('bfGoals').innerHTML=`<div>★ ${L('goal1')}</div><div>★ ${L('goal2')}</div><div>★ ${L('goal3',fmtTime(si.par))}</div><div class="bfb">${st?L('best')+'★'.repeat(st)+(PR().best[s]?' · '+fmtTime(PR().best[s]):''):L('notYet')}</div>`;
}
function startBattle(s){
 audInit(); hideTip();
 newBattle(s); MODE='battle'; show(null); $('bar').style.display='flex'; fitCardNames(); skHud(true);
 if(isTouch()) $('touch').classList.add('on');
 audSetMood('battle',G.si.ch); SFX.horn();
}
function showResult(){
 MODE='result'; show('result'); const r=G.result; $('bar').style.display='none'; $('touch').classList.remove('on'); hideTip();
 $('rsTitle').textContent=r.win?L('victory'):L('defeat');
 $('rsTitle').className=r.win?'win':'lose';
 $('rsSub').textContent=r.win?L('conquered',G.s,G.stName):L(G.dk==='impossible'?'brokeThroughD':'brokeThrough',G.s);
 const sts=$('rsStars'); sts.innerHTML='';
 const labels=[L('lab1'),L('lab2'),L('lab3')];
 for(let i=0;i<3;i++){ const d=document.createElement('div'); const got=r.win&&r.st[i]; d.className='rst'+(got?' got':''); d.style.animationDelay=(.3+i*.35)+'s'; d.innerHTML=`<b>★</b><span>${labels[i]}</span>`; sts.appendChild(d); }
 $('rsStats').innerHTML=L('stats',fmtTime(r.t),G.kills,G.summons,G.falls);
 $('rsNext').style.display=r.win&&G.s<40?'':'none';
 $('rsShards').textContent=(r.ess?L('essGain',r.ess)+'  ':'')+(r.honor?L('honorGain',r.honor)+'  ':'')+(r.win||r.honor?L('shardsWin',shards()):L('tipLose'));
 if(r.win&&G.s===40) $('rsSub').textContent=L('finale');
 $('rsEnding').style.display=r.win&&G.s===40?'':'none';
 if(r.unlX){ $('rsSub').textContent=L('unlExtreme'); SFX.horn(); } if(r.unlI){ $('rsSub').textContent=L('unlImpossible'); SFX.horn(); }
}

// v0.2.0: armory icons (inline SVG, 48×48)
const ARM_ICONS={
 blade:'<path d="M41 5l2 2-23 26-6-6z" fill="#e6eef4" stroke="#8ea6b8" stroke-width="1.2"/><path d="M41 5L20 29" stroke="#fff" stroke-width=".8" opacity=".7"/><path d="M9 26l13 13" stroke="#e8c77a" stroke-width="4" stroke-linecap="round"/><path d="M14 34l-7 7" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><circle cx="6" cy="42" r="2.8" fill="#e8c77a"/>',
 vigor:'<path d="M24 42C10 32 5 24 5 16.5 5 10.5 9.5 6 15 6c4 0 7 2.6 9 6 2-3.4 5-6 9-6 5.5 0 10 4.5 10 10.5C43 24 38 32 24 42z" fill="#d8402a" stroke="#ff9a80" stroke-width="1.5"/><path d="M12 14c1-3 3.5-4 6-3.5" stroke="#ffd0c0" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 24h6l2-5 3 10 2-5h7" stroke="#fff2e0" stroke-width="2" fill="none" stroke-linejoin="round"/>',
 mend:'<circle cx="22" cy="22" r="17" fill="#ffe9a0" opacity=".22"/><path d="M17 8h10v9h9v10h-9v9H17v-9H8V17h9z" fill="#ffe9a0" stroke="#e8b84a" stroke-width="1.4"/><circle cx="37" cy="37" r="8" fill="#d8a830" stroke="#f6d878" stroke-width="1.5"/><text x="37" y="41" font-size="10" text-anchor="middle" fill="#7a5410" font-family="serif" font-weight="bold">G</text>',
 treasury:'<ellipse cx="18" cy="38" rx="12" ry="4.5" fill="#b88820"/><rect x="6" y="20" width="24" height="18" fill="#d8a830"/><ellipse cx="18" cy="20" rx="12" ry="4.5" fill="#f6d878"/><path d="M6 26c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5M6 32c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5" stroke="#9a6e14" fill="none" stroke-width="1.2"/><circle cx="34" cy="30" r="10" fill="#f6d878" stroke="#b88820" stroke-width="2"/><text x="34" y="34.5" font-size="12" text-anchor="middle" fill="#8a6010" font-family="serif" font-weight="bold">G</text><path d="M38 6v8M34 10h8" stroke="#fff6c8" stroke-width="2" stroke-linecap="round"/>',
 chest:'<path d="M6 21Q24 5 42 21z" fill="#9a6230" stroke="#e8c77a" stroke-width="1.6"/><rect x="6" y="21" width="36" height="20" rx="2" fill="#7a4a22" stroke="#e8c77a" stroke-width="1.6"/><path d="M15 12v29M33 12v29" stroke="#e8c77a" stroke-width="2.4"/><rect x="20.5" y="18" width="7" height="9" rx="1.5" fill="#f6d878" stroke="#8a6010"/><circle cx="24" cy="22" r="1.3" fill="#5a3a10"/><circle cx="10" cy="17" r="1.6" fill="#f6d878"/><circle cx="39" cy="9" r="1.4" fill="#fff6c8"/>',
 drill:'<path d="M11 6h26M11 42h26" stroke="#e8c77a" stroke-width="3.2" stroke-linecap="round"/><path d="M14 8c0 9 8 12 8 16s-8 7-8 16h20c0-9-8-12-8-16s8-7 8-16z" fill="rgba(127,227,255,.12)" stroke="#dfeef6" stroke-width="1.6"/><path d="M18 13h12l-6 8z" fill="#f6d878"/><path d="M17 39c1.5-5 4.5-6 7-6s5.5 1 7 6z" fill="#f6d878"/><path d="M24 24v8" stroke="#f6d878" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M40 16l5-3M41 24h5M40 32l5 3" stroke="#7fe3ff" stroke-width="2" stroke-linecap="round"/>',
 arms:'<path d="M8 40L37 9l3 3L11 43z" fill="#e6eef4" stroke="#8ea6b8"/><path d="M40 40L11 9l-3 3 29 31z" fill="#e6eef4" stroke="#8ea6b8"/><path d="M5 32l11 11M43 32L32 43" stroke="#e8c77a" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="25" r="4" fill="#7fe3ff" opacity=".8"/>',
 mail:'<path d="M24 4l17 6v13c0 10-7 16.5-17 21C14 39.5 7 33 7 23V10z" fill="#3e5c72" stroke="#dfeef6" stroke-width="1.8"/><path d="M24 9l12 4.5v9.5c0 7.5-5 12.5-12 16-7-3.5-12-8.5-12-16v-9.5z" fill="#557a92"/><path d="M15 18l9 5 9-5M15 25l9 5 9-5" stroke="#f6d878" stroke-width="2.2" fill="none" stroke-linejoin="round"/><circle cx="24" cy="34" r="2" fill="#f6d878"/>',
 sunCrown:'<circle cx="24" cy="26" r="18" fill="#ffe27a" opacity=".2"/><path d="M24 3v4M8 11l3 3M40 11l-3 3" stroke="#ffe27a" stroke-width="2.2" stroke-linecap="round"/><path d="M12 18l6-3h12l6 3 4 8-5 2-1 14H14l-1-14-5-2z" fill="#f6d878" stroke="#b88820" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 15q6 6 12 0" fill="none" stroke="#b88820" stroke-width="1.6"/><path d="M24 21v19M17 27h14M17 34h14" stroke="#c89a3a" stroke-width="1.5"/><circle cx="24" cy="25" r="2.6" fill="#d8402a"/>',
 dawnBanner:'<path d="M12 44V5" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><path d="M13 7h24l-5 8 5 8H13z" fill="#7fe3ff" stroke="#dfeef6" stroke-width="1.4" stroke-linejoin="round"/><circle cx="24" cy="15" r="4.5" fill="#ffe27a"/><path d="M24 7.5v2M24 20.5v2M17 15h2M29 15h2" stroke="#ffe27a" stroke-width="1.6"/><path d="M4 44h40" stroke="#e8c77a" stroke-width="2"/><path d="M30 38c3-6 9-6 12 0" stroke="#ffb840" stroke-width="2" fill="none"/>',
 fang:'<circle cx="24" cy="24" r="19" fill="#ffd34a" opacity=".14"/><path d="M38 6l4 4-21 23-5-5z" fill="#e6eef4" stroke="#b9a0ff" stroke-width="1.3"/><path d="M14 26l8 8-3 3-8-8z" fill="#c9a0ff"/><path d="M12 36l-5 5" stroke="#e8c77a" stroke-width="3.4" stroke-linecap="round"/><path d="M30 30l3 8 3-6 6 1-5-5 4-6-7 2-3-6-1 7z" fill="#ffd34a" stroke="#fff6c8" stroke-width=".8"/>',
 might:'<circle cx="24" cy="24" r="19" fill="none" stroke="#ffe27a" stroke-width="1.6" opacity=".55"/><circle cx="24" cy="24" r="13" fill="none" stroke="#c9a0ff" stroke-width="2" stroke-dasharray="4 3"/><path d="M27 6L15 26h8l-4 16 14-22h-8z" fill="#ffe27a" stroke="#fff6c8" stroke-width="1.1" stroke-linejoin="round"/>',
 spoils:'<path d="M14 18c-6 4-8 10-8 15 0 7 7 11 18 11s18-4 18-11c0-5-2-11-8-15z" fill="#7a4a8a" stroke="#c9a0ff" stroke-width="1.6"/><path d="M15 18h18l-4-7H19z" fill="#5a3466" stroke="#c9a0ff" stroke-width="1.4"/><path d="M17 11c3-3 11-3 14 0" stroke="#e8c77a" stroke-width="2" fill="none"/><circle cx="24" cy="31" r="7" fill="#f6d878" stroke="#b88820" stroke-width="1.4"/><path d="M24 27v8M21.5 29.5h5" stroke="#8a5a10" stroke-width="1.6"/><circle cx="38" cy="10" r="4" fill="#f6d878" stroke="#b88820"/><circle cx="9" cy="12" r="3" fill="#f6d878" stroke="#b88820"/>',
 rhythm:'<path d="M10 40L32 12" stroke="#e6eef4" stroke-width="3.4" stroke-linecap="round"/><path d="M30 10l6-2-2 6z" fill="#e6eef4"/><path d="M8 34l8 8" stroke="#e8c77a" stroke-width="3" stroke-linecap="round"/><path d="M28 30c4 0 6 3 6 6M30 24c7 0 11 5 11 12M32 18c10 0 15 8 15 18" stroke="#c9a0ff" stroke-width="2" fill="none" stroke-linecap="round"/>',
 march:'<path d="M19 7h11v20l10 4c3.5 1.4 4 6.5 1 8.5H17z" fill="#8a5a2a" stroke="#e8c77a" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 40h25" stroke="#e8c77a" stroke-width="3" stroke-linecap="round"/><path d="M19 13h11" stroke="#e8c77a" stroke-width="1.6"/><path d="M3 17h11M1 25h13M5 33h9" stroke="#7fe3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M31 9c5-2 9 0 11 4-4-1-7 0-11 3z" fill="#fff6c8" opacity=".85"/>'
};
/* ================= v0.4.0 how to play: 10 slides ================= */
const HT_ICONS={
 goal:'<path d="M4 41h40" stroke="#e8c77a" stroke-width="2"/><path d="M6 8v33" stroke="#7fe3ff" stroke-width="2.4"/><path d="M38 8v33" stroke="#ff5a46" stroke-width="2.4" stroke-dasharray="4 3"/><path d="M38 8h8l-3 4 3 4h-8z" fill="#d8402a"/><circle cx="21" cy="19" r="4" fill="#7fe3ff"/><path d="M21 23v9M16 27h10M21 32l-4 7M21 32l4 7" stroke="#7fe3ff" stroke-width="2.4" stroke-linecap="round"/><path d="M27 27h8m-3-3l3 3-3 3" stroke="#ffe27a" stroke-width="2" fill="none" stroke-linecap="round"/>',
 move:'<rect x="18" y="4" width="12" height="40" rx="3" fill="#3e5c72" stroke="#dfeef6" stroke-width="1.4"/><rect x="4" y="18" width="40" height="12" rx="3" fill="#3e5c72" stroke="#dfeef6" stroke-width="1.4"/><path d="M24 7l-4 5h8zM24 41l-4-5h8zM7 24l5-4v8zM41 24l-5-4v8z" fill="#7fe3ff"/><circle cx="24" cy="24" r="3" fill="#e8c77a"/>',
 summon:'<rect x="4" y="12" width="14" height="22" rx="2" fill="#3e5c72" stroke="#e8c77a" transform="rotate(-10 11 23)"/><rect x="30" y="12" width="14" height="22" rx="2" fill="#3e5c72" stroke="#e8c77a" transform="rotate(10 37 23)"/><rect x="17" y="9" width="14" height="22" rx="2" fill="#557a92" stroke="#e8c77a"/><text x="24" y="24.5" font-size="11" text-anchor="middle" fill="#fff6c8" font-family="serif">1</text><path d="M14 42h20" stroke="#7fe3ff" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="42" r="3" fill="#f6d878"/>',
 surge:'<circle cx="24" cy="24" r="20" fill="none" stroke="#ffe27a" stroke-width="2" opacity=".5"/><circle cx="24" cy="24" r="13" fill="none" stroke="#fff6c8" stroke-width="2.4"/><path d="M24 2v7M24 39v7M2 24h7M39 24h7M9 9l5 5M39 9l-5 5M9 39l5-5M39 39l-5-5" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/><path d="M26 14l-7 11h6l-3 9 8-12h-6z" fill="#ffe27a"/>',
 growth:'<path d="M15 5l3.5 7.5 8 1-6 5.5 1.6 8-7.1-4-7.1 4 1.6-8-6-5.5 8-1z" fill="#f6d878" stroke="#b88820"/><path d="M35 21l8 6-3 15h-10l-3-15z" fill="#7fe3ff" stroke="#dfeef6" stroke-width="1.4"/><path d="M35 21v21" stroke="#dfeef6" stroke-width="1"/><path d="M17 35h7m-3-3l3 3-3 3" stroke="#e8c77a" stroke-width="2" fill="none"/>',
 hard:'<path d="M7 44V15h14v29z" fill="#3a2420" stroke="#ff8a50" stroke-width="1.4"/><path d="M5 15h18l-2-6H7z" fill="#5a2a1c" stroke="#ff8a50" stroke-width="1"/><rect x="11" y="21" width="6" height="5" fill="#ff8a50"/><path d="M36 4v18" stroke="#ff7cf4" stroke-width="3" opacity=".45"/><rect x="27" y="24" width="18" height="18" rx="3" fill="#1a0a26" stroke="#ff7cf4" stroke-width="2"/><path d="M27 30h18" stroke="#ffd65a" stroke-width="1.6"/><text x="36" y="40" font-size="12" text-anchor="middle" fill="#fff6ff" font-family="serif" font-weight="bold">?</text>'
};
// each slide: icon, PC keys ('/' = separator text), has a mobile line?
const HT=[
 {ic:'goal',k:[],m:0},{ic:'move',k:['W','A','S','D','/','←','↑','↓','→'],m:1},{ic:'blade',k:['SPACE'],m:1},{ic:'mend',k:['Q'],m:1},{ic:'summon',k:['1','…','0'],m:1},
 {ic:'treasury',k:[],m:0},{ic:'dawnBanner',k:['E'],m:1},{ic:'surge',k:['F'],m:1},{ic:'growth',k:[],m:0},{ic:'hard',k:['P','/','Esc'],m:1}];
let htI=0;
function goHowto(){ MODE='howto'; htI=0; show('howto'); buildHowto(); }
function buildHowto(){
 const h=HT[htI], n=htI+1, ic=HT_ICONS[h.ic]||ARM_ICONS[h.ic]||'';
 const keys=h.k.length?`<span>${L('htPC')}</span> `+h.k.map(k=>k==='/'?' / ':(k==='…'?' – ':`<span class="kc">${k}</span>`)).join(''):'';
 $('htBody').innerHTML=`<div class="htVis"><svg viewBox="0 0 48 48">${ic}</svg></div><div class="htT"><small>${String(n).padStart(2,'0')}</small>${L('ht'+n+'t')}</div><div class="htD">${L('ht'+n+'d')}</div>`+
  `<div class="htK">${keys?`<div>${keys}</div>`:''}${h.m?`<div class="htM">${L('htTouch')} : ${L('ht'+n+'m')}</div>`:''}</div>`;
 $('htN').textContent=n+' / '+HT.length;
 $('htDots').innerHTML=HT.map((_,i)=>`<i class="${i===htI?'on':''}" data-n="${i}"></i>`).join('');
 $('htDots').querySelectorAll('i').forEach(d=>d.onclick=()=>{ htI=+d.dataset.n; SFX.click(); buildHowto(); });
 $('htPrev').disabled=htI===0;
 $('htNext').innerHTML=htI<HT.length-1?`<span>${L('htNext')}</span><kbd>→</kbd>`:`<span>${L('htDone')}</span><kbd>Enter</kbd>`;
}
function htGo(d){ const n=htI+d; if(n<0) return; if(n>=HT.length){ goTitle(); return; } htI=n; buildHowto(); }
/* ================= v0.5.0 field events: odds & effects (title ▸ I) ================= */
let ixTab=0;
function goInfo(){ MODE='info'; ixTab=SAVE.diff==='impossible'?1:0; show('info'); buildInfo(); }
function buildInfo(){
 for(const b of $('ixTabs').children) b.classList.toggle('on',+b.dataset.t===ixTab); $('info').classList.toggle('dkT',ixTab===1);
 if(ixTab===1){ const B=[[FIEND,L('ixWhereF')],...[10,20,30,40].map(k=>[DBOSSES[k],L('stage',k)])], bx=$('infoBody');
  bx.innerHTML=`<div class="ixBox ixD"><h4>☠ ${L('hostD')} <small>${L('ixWhereI')}</small></h4><div class="ixBs">${B.map(([d,w])=>`<div><i></i>${tx(d.name)}<small>${w}</small></div>`).join('')}</div>
  <div class="ixDg"><p>${L('ixDeath')}</p><p><b>${L('ixRiseH')}</b> — ${L('ixRise')}</p><p><b>${L('fiendName')}</b> — ${L('ixFiend')}</p><p><b>${L('armTrans')}</b> — ${L('ixTrans')}</p></div></div>`;
  bx.querySelectorAll('.ixBs i').forEach((n,i)=>{ const c=portrait(B[i][0],180,150), im=new Image(); im.alt=''; im.src=typeof c==='string'?c:c.toDataURL(); n.replaceWith(im); }); return; }
 const tot=BOX_W.reduce((a,b)=>a+b,0), pc=w=>Math.round(w/tot*1000)/10+'%';
 const row=(a,b,c)=>`<tr><td>${a}</td><td>${b}</td><td class="pct">${c}</td></tr>`;
 const allyW=BOX_FX.reduce((a,k,i)=>a+(k[0]==='a'?BOX_W[i]:0),0);
 const fx=BOX_FX.map((k,i)=>k[0]==='a'?'':row(`<b style="color:${BUFF_COL[k]||(k==='gold'?'#f6d878':'#ffe27a')}">${L('ix_'+k)}</b>`,L('ixd_'+k),pc(BOX_W[i]))).join('');
 const ally=BOX_FX.map((k,i)=>k[0]!=='a'?'':`<div><b>${tx(UNITS[+k.slice(1)-1].name)} ×${GIFT_N[+k.slice(1)]}</b><span>${pc(BOX_W[i])}</span></div>`).join('');
 $('infoBody').innerHTML=`<div class="ixBox"><h4>✦ ${L('boxName')} <small>${L('ixWhere')}</small></h4><p>${L('ixHow')}</p>
  <table class="ixT ixC"><tr><th>${L('ixCount')}</th><td>0 · <b>25%</b></td><td>1 · <b>45%</b></td><td>2 · <b>30%</b></td></tr></table>
  <table class="ixT"><tr><th>${L('ixEffect')}</th><th>${L('ixWhat')}</th><th class="pct">${L('ixOdds')}</th></tr>${fx}</table><h4 style="margin-top:8px;font-size:17px">✦ ${L('ix_allyAll')} · ${pc(allyW)} <small>${L('ixd_ally')}</small></h4><div class="ixAlly">${ally}</div></div>
  <div class="ixBox"><h4>✸ ${L('omenName')} <small>${L('ixWhereX')}</small></h4><p>${L('ixOmen')}</p>
  <table class="ixT ixC"><tr><th>${L('ixCount')}</th><td>0 · <b>30%</b></td><td>1 · <b>45%</b></td><td>2 · <b>25%</b></td></tr></table>
  <h4 style="margin-top:14px">⚔ ${L('rivalName')} <small>${L('ixWhereR')}</small></h4><p>${L('ixRival')}</p></div>`;
}
// v0.7.0 meaning-unit line breaks: text breaks only between units ('|' marks them; ' · ', ', ' and ' (' also end a unit)
function muHTML(s){ const cj=LANG==='zh'||LANG==='ja'; const parts=String(s).replace(/ · /g,' ·|').replace(/, /g,',|').replace(/，/g,'，|').replace(/、/g,'、|').replace(/ \(/g,'|(').replace(/（/g,'|（').split(/\s*\|\s*/).filter(Boolean);
 return parts.map(p=>`<span class="mu">${p.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span>`).join(cj?'<wbr>':' <wbr>'); }
function goArmory(){ MODE='armory'; show('armory'); buildArmory(); }
function buildArmory(){
 const box=$('armList'); box.innerHTML='';
 const head=(t,sub)=>{ const h=document.createElement('div'); h.className='armH'; h.innerHTML=`${t}<span>${sub}</span>`; box.appendChild(h); };
 [[L('armPrince'),L('armPrinceSub'),UPGRADES],[L('armBarracks'),L('armBarracksSub'),BARRACKS]].forEach(([t,sub,list])=>{ head(t,sub);
 list.forEach(u=>{ const lv=SAVE.up[u.k], cap=armCap(), cost=armCost(lv); const d=document.createElement('div'); d.className='arm';
  if(lv>=cap) d.classList.add('maxed');
  const e5=Math.min(lv,ARM_E), h5=Math.max(0,lv-ARM_E);
  const pips=`<b class="p1">${'◆'.repeat(e5)}<i>${'◇'.repeat(ARM_E-e5)}</i></b>`+(hardOpen()?`<b class="hp">${'◆'.repeat(h5)}<i>${'◇'.repeat(ARM_H-ARM_E-h5)}</i></b>`:'');   // v0.6.0: ranks 6–10 on a second row
  d.innerHTML=`<div class="ic"><svg viewBox="0 0 48 48">${ARM_ICONS[u.k]||''}</svg></div><div class="an">${tx(u.name)}</div><div class="ad">${muHTML(txm(u.desc))}</div><div class="ap">${pips}</div>`;
  const b=document.createElement('button'); b.className='btn sm'+(lv>=ARM_E?' hardF':''); b.textContent=lv>=cap?L(cap<ARM_H?'masteredE':'mastered'):L('forge',cost,cost>1?'s':''); b.disabled=lv>=cap||shards()<cost;
  if(lv>=ARM_E&&lv<cap) b.title=L('armHardRank');
  b.onclick=()=>{ if(lv<armCap()&&shards()>=cost){ SAVE.up[u.k]++; SAVE.spent+=cost; persist(); SFX.coin(); buildArmory(); } };
  d.appendChild(b); box.appendChild(d); }); });
 // v0.6.0 Royal Legacy (opens with Extreme, counts only in Extreme): 10 ranks shown as two rows of 5
 head(L('armLegacy'),L(extremeOpen()?'armLegacySub':'armLegacyLock'));
 LEGACY.forEach(u=>{ const lv=SAVE.up[u.k]||0, open=extremeOpen(), cost=3; const d=document.createElement('div'); d.className='arm leg'+(lv>=ARM_H?' maxed':'');
  const a=Math.min(lv,5), c=Math.max(0,lv-5);
  const pips=`<b class="lp">${'◆'.repeat(a)}<i>${'◇'.repeat(5-a)}</i></b><b class="lp">${'◆'.repeat(c)}<i>${'◇'.repeat(5-c)}</i></b>`;
  d.innerHTML=`<div class="ic"><svg viewBox="0 0 48 48">${ARM_ICONS[u.k]||''}</svg></div><div class="an">${tx(u.name)}</div><div class="ad">${muHTML(txm(u.desc))}</div><div class="ap">${pips}</div>`;
  const b=document.createElement('button'); b.className='btn sm legF'; b.textContent=!open?'🔒':lv>=ARM_H?L('mastered'):L('forge',cost,'s'); b.disabled=!open||lv>=ARM_H||shards()<cost;
  b.onclick=()=>{ if(extremeOpen()&&(SAVE.up[u.k]||0)<ARM_H&&shards()>=cost){ SAVE.up[u.k]=(SAVE.up[u.k]||0)+1; SAVE.spent+=cost; persist(); SFX.coin(); buildArmory(); } };
  d.appendChild(b); box.appendChild(d); });
 buildTrans(box,head);   // v0.8.0 Transcendence (Impossible)
 head(L('armItems'),L('armItemsSub'));
 ITEMS.forEach(it=>{ const own=!!SAVE.items[it.k], on=own&&SAVE.equip[it.k]; const d=document.createElement('div'); d.className='arm item'+(on?' maxed':'');
  d.innerHTML=`<div class="ic"><svg viewBox="0 0 48 48">${ARM_ICONS[it.k]}</svg></div><div class="an">${tx(it.name)}</div><div class="ad">${muHTML(txm(it.desc))}</div><div class="ap" style="letter-spacing:0;font-size:13px">${own?'':L('itemLocked')}</div>`;
  const b=document.createElement('button'); b.className='btn sm'; b.textContent=own?L(on?'equipOn':'equipOff'):'🔒'; b.disabled=!own;
  b.onclick=()=>{ SAVE.equip[it.k]=!SAVE.equip[it.k]; persist(); SFX.click(); buildArmory(); }; d.appendChild(b); box.appendChild(d); });
 $('armShards').textContent=shards(); $('armHonor').innerHTML=[L('armHonor',SAVE.honor||0),L(hardOpen()?'armCapH':'armCapE')].concat(extremeOpen()?[L('armCapX')]:[]).concat(impossibleOpen()?[L('armCapI')]:[]).map(t=>`<div>${muHTML(t)}</div>`).join('');   // v0.7.0: one meaning unit per line
}
/* ================= ending credits (v0.2.1) ================= */
let endTimer=null;
// v0.9.0: each difficulty ends on its own stage-40 battlefield, with its own last words
function goEnding(first){
 const dk=G?G.dk:(PR().stars[40]?SAVE.diff:'easy'), ch=chOf(dk,3); if(!TS.endBg||TS.endCh!==ch){ TS.endBg=buildBackground(ch,40,TITLE_W); TS.endCh=ch; } TS.endDk=dk; const E=k=>L(dk==='easy'?k:k+'_'+dk);
 MODE='ending'; G=null; hideTip(); $('bar').style.display='none'; $('touch').classList.remove('on'); show('ending'); audSetMood('title');
 const roll=$('endRoll'); const sec=(h,v)=>`<div class="cr"><div class="crh">${h}</div><div class="crv">${v}</div></div>`;
 roll.innerHTML=`<div class="endT">${E('endH')}</div><p>${E('end1')}</p><p>${L('end2')}</p><p>${E('end3')}</p><div class="endLogo">WANDERING PRINCE<small>${L('h2')}</small></div>`+
  sec(L('crDir'),L('crDirV'))+sec(L('crDev'),L('crDevV'))+sec(L('crArt'),L('crArtV'))+sec(L('crMus'),L('crMusV'))+sec(L('crTest'),L('crDirV'))+sec(L('crThanks'),L('crThanksV'))+`<div class="endT fin">${L('theEnd')}</div>`;
 const un=$('endUnlock'); un.classList.remove('on');
 un.innerHTML=`<h3>${dk==='impossible'?L('diff_impossible')+' · '+L('endAllH'):L('unlocked')}</h3><div class="unl"><b>${dk==='impossible'?'♛ '+L('endAllT'):'⚔ '+L({easy:'diff_hard',hard:'diff_extreme',extreme:'diff_impossible'}[dk])}</b><span>${L({easy:'unlHard',hard:'unlExtreme',extreme:'unlImpossible',impossible:'endAll'}[dk])}</span></div>`+ITEMS.map(it=>`<div class="unl"><svg viewBox="0 0 48 48">${ARM_ICONS[it.k]}</svg><b>${tx(it.name)}</b><span>${tx(it.desc)}</span></div>`).join('')+`<button class="btn" id="endMap">${L('road')}</button>`;
 $('endMap').onclick=()=>{ SFX.click(); endEnding(); };
 roll.style.animation='none'; void roll.offsetWidth; roll.style.animation='';
 clearTimeout(endTimer); roll.style.opacity=1; endTimer=setTimeout(()=>{ un.classList.add('on'); roll.style.opacity=.15; },44000);
 SFX.victory();
}
function skipEnding(){ const un=$('endUnlock'); if(un.classList.contains('on')) endEnding(); else { clearTimeout(endTimer); un.classList.add('on'); $('endRoll').style.opacity=.15; } }
function endEnding(){ clearTimeout(endTimer); goMap(); }

let codexTab=0;
function goCodex(){ MODE='codex'; show('codex'); buildCodex(); }
function buildCodex(){
 const box=$('cdxList'); box.innerHTML='';
 const list=codexTab===0?UNITS:codexTab===1?ENEMIES.concat(Object.values(BOSSES),[TYRANT]):[...Object.values(DBOSSES),TWISTED,FIEND,...DEATH,DKX.whelp,DKX.giant];
 document.querySelectorAll('#codex .tab').forEach((t,i)=>t.classList.toggle('on',i===codexTab));
 list.forEach(d=>{ const e=document.createElement('div'); e.className='cdx'; const c=document.createElement('canvas'); c.width=176; c.height=140; c.getContext('2d').drawImage(portrait(d,88,70),0,0); e.appendChild(c);
  const info=document.createElement('div'); info.className='ci'; const st=d.st||estStars(d);
  info.innerHTML=`<div class="tn">${codexTab===0?'#'+d.id+' ':''}${tx(d.name)}</div><div class="tr">${tx(d.role)}${d.cost?' · '+d.cost+' '+L('gold'):''}</div><div class="ts"><span>${L('atk')}</span>${stars(st[0])}</div><div class="ts"><span>${L('def')}</span>${stars(st[1])}</div><div class="ts"><span>${L('spd')}</span>${stars(st[2])}</div><div class="tm">${d.mv.map(m=>tx(m.n)).join(' · ')}</div>`;
  e.appendChild(info); e.title=tx(d.desc); box.appendChild(e); });
}
function togglePause(on){
 if(MODE!=='battle'||!G||G.over) return;
 G.paused=on!=null?on:!G.paused; $('pause').classList.toggle('on',G.paused); syncSettings();
}
const CTRL_STEPS=[1,.8,.6,.4,.25];
function applyCtrlAlpha(){ $('touch').style.setProperty('--ctrlA',SAVE.ctrlA); }
function syncSettings(){
 applyCtrlAlpha(); document.querySelectorAll('.optCtrl').forEach(b=>b.textContent=L('ctrl')+': '+Math.round(SAVE.ctrlA*100)+'%');
 document.querySelectorAll('.optGfx').forEach(b=>b.textContent=L('gfx')+': '+L('gfx_'+GFX.mode));
 document.querySelectorAll('.optBgm').forEach(b=>b.textContent=L('bgm')+': '+(AUD.track+1)+'. '+L('trk'+AUD.track));
 document.querySelectorAll('.optMusic').forEach(b=>b.textContent=L('music')+': '+L(AUD.musicOn?'on':'off'));
 document.querySelectorAll('.optSfx').forEach(b=>b.textContent=L('sfx')+': '+L(AUD.sfxOn?'on':'off'));
 document.querySelectorAll('.volM').forEach(s=>s.value=AUD.mVol*100);
 document.querySelectorAll('.volS').forEach(s=>s.value=AUD.sVol*100);
}
let TOUCHUI=false;
function goFull(){ if(!isTouch()||document.fullscreenElement) return; const el=document.documentElement; const r=el.requestFullscreen||el.webkitRequestFullscreen; if(r){ try{ const pr=r.call(el); if(pr&&pr.then) pr.then(()=>{ if(screen.orientation&&screen.orientation.lock) screen.orientation.lock('landscape').catch(()=>{}); setTimeout(fit,300); }).catch(()=>{}); }catch(e){} } }
function isTouch(){ return matchMedia('(pointer:coarse)').matches||Q.get('touch')==='1'; }

/* ================= input ================= */
addEventListener('keydown',e=>{
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)) e.preventDefault();
 audInit();
 keys[e.code]=true; if(e.code==='Space') TAPPED=true;
 if(STATS_OPEN){ if(e.code==='KeyS'||e.code==='Escape'||e.code==='Enter'){ e.preventDefault(); closeStats(); SFX.click(); } return; }   // v0.7.0 overlays
 if(DAILY_OPEN){ if(e.code==='Escape') closeDaily(); return; }
 if(e.code==='KeyM'){ audToggleMusic(); SAVE.music=AUD.musicOn; persist(); syncSettings(); }
 if(e.code==='KeyS'&&!e.repeat&&(['title','map','brief','result','armory','codex'].includes(MODE)||(MODE==='battle'&&G&&G.paused))){ goStats(); return; }   // v0.7.0 prince stats (in battle: pause first)
 if(MODE==='title'){   // title keys: Enter begin, H how to play, I field events, Q armory, U units, B music track
  if(e.code==='KeyH'){ SFX.click(); goHowto(); return; } if(e.code==='KeyI'){ SFX.click(); goInfo(); return; }
  if(e.code==='KeyQ'){ SFX.click(); goArmory(); return; } if(e.code==='KeyU'){ SFX.click(); goCodex(); return; }
  if(e.code==='KeyB'){ const b=document.querySelector('#title .optBgm'); if(b) b.click(); return; }
  if(e.code==='KeyD'){ SFX.click(); goDaily(); return; } }
 if(MODE==='title'&&(e.code==='Enter'||e.code==='Space')){ SFX.click(); goMap(); return; }
 if(MODE==='ending'){ if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){ e.preventDefault(); skipEnding(); } return; }
 if(MODE==='howto'){ if(e.code==='Escape'){ SFX.click(); goTitle(); } else if(e.code==='ArrowRight'||e.code==='KeyD'||e.code==='Enter'||e.code==='Space'){ SFX.click(); htGo(1); } else if(e.code==='ArrowLeft'||e.code==='KeyA'){ SFX.click(); htGo(-1); } return; }
 if(MODE==='info'){ if(e.code==='ArrowLeft'||e.code==='ArrowRight'||e.code==='Tab'){ e.preventDefault(); SFX.click(); ixTab^=1; buildInfo(); return; } if(e.code==='Escape'||e.code==='KeyI'||e.code==='Enter'){ SFX.click(); goTitle(); } return; }
 if(MODE==='map'){   // v0.5.0 map keys: arrows pick a stage, Enter opens it, 1/2/3 difficulty, Q armory, U units, E ending
  if(e.code==='Escape'){ SFX.click(); goTitle(); }
  else if(e.code==='ArrowRight'||e.code==='KeyD') mapMove(1); else if(e.code==='ArrowLeft'||e.code==='KeyA') mapMove(-1);
  else if(e.code==='ArrowDown') mapMove(10); else if(e.code==='ArrowUp'||e.code==='KeyW') mapMove(-10);
  else if(e.code==='Enter'||e.code==='Space'){ SFX.click(); goBrief(mapSel||PR().unlocked); }
  else if(e.code==='Digit1') pickDiff('easy'); else if(e.code==='Digit2') pickDiff('hard'); else if(e.code==='Digit3') pickDiff('extreme'); else if(e.code==='Digit4') pickDiff('impossible');
  else if(e.code==='KeyQ'){ SFX.click(); goArmory(); } else if(e.code==='KeyU'){ SFX.click(); goCodex(); }
  else if(e.code==='KeyE'&&SAVE.items.sunCrown){ SFX.click(); goEnding(false); }
  return; }
 if((MODE==='armory'||MODE==='codex')&&e.code==='Escape'){ SFX.click(); goMap(); return; }
 if(MODE==='codex'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'||e.code==='Tab')){ codexTab=(codexTab+(e.code==='ArrowLeft'?2:1))%3; SFX.click(); buildCodex(); return; }
 if(MODE==='brief'){ if(e.code==='Enter'||e.code==='Space'||(e.code==='Tab'&&!e.repeat)) startBattle(briefS); if(e.code==='Escape') goMap(); return; }
 if(MODE==='result'){   // v0.4.0: Tab = next stage, R = fight again (Enter keeps its old meaning)
  const nx=G.result.win&&G.s<40;
  if(e.code==='Tab'&&nx&&!e.repeat){ SFX.click(); goBrief(G.s+1); }
  else if(e.code==='KeyR'&&!e.repeat){ SFX.click(); startBattle(G.s); }
  else if(e.code==='KeyE'&&G.result.win&&G.s===40){ SFX.click(); goEnding(false); return; }
  else if(e.code==='Enter'){ if(nx) goBrief(G.s+1); else startBattle(G.s); }
  if(e.code==='Escape') goMap(); return; }
 if(MODE!=='battle'||!G) return;
 if(e.code==='Escape'||e.code==='KeyP'){ if(!e.repeat) togglePause(); return; }
 if(G.paused){ if(e.code==='KeyR'){ SFX.click(); togglePause(false); startBattle(G.s); } else if(e.code==='KeyB'||e.code==='Backspace'){ e.preventDefault(); SFX.click(); togglePause(false); goMap(); } return; }
 if(e.code==='KeyE'&&!e.repeat){ rally(); return; }
 if(e.code==='KeyF'&&!e.repeat){ surge(); return; }
 { const si=SK.findIndex(d=>d.code===e.code); if(si>=0){ if(!e.repeat) skCast(si); return; } }   // v0.7.0 Z X C V skills
 const m=e.code.match(/^(?:Digit|Numpad)(\d)$/);
 if(m&&!e.repeat){ const n=+m[1]; const idx=e.shiftKey&&n>=1&&n<=5?9+n:(n===0?9:n-1); const def=G.allowed[idx]; if(def) summon(def); }   // Shift+1–5: 11th–15th card (Extreme)
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; if(MODE==='battle') togglePause(true); });

// touch controls
function setupTouch(){
 const stick=$('stick'), knob=$('knob'); let sid=null, cx=0, cy=0;
 stick.addEventListener('pointerdown',e=>{ sid=e.pointerId; stick.setPointerCapture(sid); const r=stick.getBoundingClientRect(); cx=r.left+r.width/2; cy=r.top+r.height/2; mv(e); });
 const mv=e=>{ if(e.pointerId!==sid) return; const r=stick.getBoundingClientRect(); let dx=(e.clientX-cx)/(r.width/2), dy=(e.clientY-cy)/(r.height/2); const l=Math.hypot(dx,dy); if(l>1){ dx/=l; dy/=l; } TOUCH.mx=Math.abs(dx)>.2?dx:0; TOUCH.my=Math.abs(dy)>.25?dy:0; knob.style.transform=`translate(${dx*68}px,${dy*68}px)`; };
 stick.addEventListener('pointermove',mv);
 const up=e=>{ if(e.pointerId!==sid) return; sid=null; TOUCH.mx=TOUCH.my=0; knob.style.transform=''; };
 stick.addEventListener('pointerup',up); stick.addEventListener('pointercancel',up);
 // several buttons may drive one action (two HEAL buttons): the action stays on while any of them is held
 const held={};
 const hold=(id,k)=>{ const b=$(id); held[k]=held[k]||new Set(); b.addEventListener('pointerdown',e=>{ e.preventDefault(); audInit(); held[k].add(id); TOUCH[k]=true; b.classList.add('dn'); }); const rel=()=>{ held[k].delete(id); TOUCH[k]=held[k].size>0; b.classList.remove('dn'); }; b.addEventListener('pointerup',rel); b.addEventListener('pointercancel',rel); b.addEventListener('pointerleave',rel); };
 hold('tAtk','atk'); hold('tHeal','heal'); hold('tHeal2','heal');
 $('tUlt').addEventListener('pointerdown',e=>{ e.preventDefault(); audInit(); surge(); });
}

/* ================= layout ================= */
function fit(){
 const vv=window.visualViewport; const w=vv?vv.width:innerWidth, h=vv?vv.height:innerHeight;
 const nv=clamp(Math.round(VH*w/h),BASE_VW,1720);
 if(nv!==VW){ VW=nv; GFX.vig=GFX.vig2=GFX.banG=null; TS.bg=null; TS.dust=null; if(G&&G.bg) G.bg=bgFor(G.bgCh,G.s); if(G&&G.dust) for(const d of G.dust) d.x=Math.random()*VW; }
 SCALE=Math.min(w/VW,h/VH); OFFX=(w-VW*SCALE)/2; OFFY=(h-VH*SCALE)/2;
 const gm=$('game'); gm.style.width=VW+'px'; cv.style.width=VW+'px'; gm.style.transform=`translate(${OFFX}px,${OFFY}px) scale(${SCALE})`;
 // phone notch / rounded corners: keep the touch controls clear of the unsafe edge (values in game px)
 const sp=$('safeProbe'); if(sp){ const cs=getComputedStyle(sp); gm.style.setProperty('--sl',(parseFloat(cs.paddingLeft)||0)/SCALE+'px'); gm.style.setProperty('--sr',(parseFloat(cs.paddingRight)||0)/SCALE+'px'); }
 const r=clamp(SCALE*(devicePixelRatio||1),.75,gfxResCap()); if(Math.abs(r-RES)>.01||cv.width!==Math.round(VW*r)){ RES=r; cv.width=Math.round(VW*RES); cv.height=Math.round(VH*RES); }
}
addEventListener('resize',fit); if(window.visualViewport) visualViewport.addEventListener('resize',fit);

/* ================= wiring ================= */
function wire(){
 const on=(id,f)=>{ const el=$(id); if(el) el.addEventListener('click',e=>{ audInit(); SFX.click(); f(e); }); };
 on('tBegin',goMap); on('tCodex',goCodex); on('tArmory',goArmory); on('tHowto',goHowto); on('tInfo',goInfo); on('iBack',goTitle);
 on('htPrev',()=>htGo(-1)); on('htNext',()=>htGo(1)); on('htClose',goTitle);
 on('mBack',goTitle); on('mArmory',goArmory); on('mCodex',goCodex); on('mStats',goStats); on('tStats',goStats); on('tDaily',goDaily); on('pStats',goStats); on('stClose',closeStats); on('dlClose',closeDaily);
 { const b=$('tDaily'); if(b) b.classList.toggle('glow',!(SAVE.daily&&SAVE.daily.last===ymd())); }
 on('bMarch',()=>startBattle(briefS)); on('bBack',goMap);
 on('rsEnding',()=>goEnding(false)); on('mEnding',()=>goEnding(false)); on('endSkip',skipEnding);
 on('rsNext',()=>goBrief(G.s+1)); on('rsRetry',()=>startBattle(G.s)); on('rsMap',goMap);
 on('aBack',goMap); on('cBack',goMap);
 for(const b of $('ixTabs').children) b.addEventListener('click',()=>{ SFX.click(); ixTab=+b.dataset.t; buildInfo(); });
 on('cTab0',()=>{ codexTab=0; buildCodex(); }); on('cTab1',()=>{ codexTab=1; buildCodex(); }); on('cTab2',()=>{ codexTab=2; buildCodex(); });
 on('pResume',()=>togglePause(false)); on('pRestart',()=>{ togglePause(false); startBattle(G.s); }); on('pMap',()=>{ togglePause(false); goMap(); });
 on('pauseBtn',()=>togglePause(true));
 $('rallyBtn').addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); audInit(); rally(); });
 document.querySelectorAll('.optMusic').forEach(b=>b.addEventListener('click',()=>{ audToggleMusic(); SAVE.music=AUD.musicOn; persist(); syncSettings(); }));
 document.querySelectorAll('.langBtn').forEach(b=>b.addEventListener('click',()=>{ audInit(); SFX.click(); setLang(b.dataset.l); }));
 document.querySelectorAll('.optCtrl').forEach(b=>b.addEventListener('click',()=>{ const i=CTRL_STEPS.indexOf(SAVE.ctrlA); SAVE.ctrlA=CTRL_STEPS[(i+1)%CTRL_STEPS.length]; persist(); syncSettings(); }));
 document.querySelectorAll('.optBgm').forEach(b=>b.addEventListener('click',()=>{ audInit(); audSetTrack(AUD.track+1); SAVE.bgm=AUD.track; persist(); syncSettings(); }));
 document.querySelectorAll('.optGfx').forEach(b=>b.addEventListener('click',()=>{ GFX.mode={auto:'high',high:'low',low:'auto'}[GFX.mode]; GFX.drop=0; SAVE.gfx=GFX.mode; persist(); gfxLevel(); fit(); syncSettings(); }));
 document.querySelectorAll('.optSfx').forEach(b=>b.addEventListener('click',()=>{ audToggleSfx(); SAVE.sfx=AUD.sfxOn; persist(); syncSettings(); }));
 document.querySelectorAll('.volM').forEach(s=>s.addEventListener('input',()=>{ audSetVol(s.value/100,null); SAVE.mVol=AUD.mVol; persist(); }));
 document.querySelectorAll('.volS').forEach(s=>s.addEventListener('input',()=>{ audSetVol(null,s.value/100); SAVE.sVol=AUD.sVol; persist(); }));
 $('title').addEventListener('pointerdown',e=>{ audInit(); });
 addEventListener('pointerdown',()=>{ goFull(); },{once:false,passive:true});
 TOUCHUI=isTouch(); document.body.classList.toggle('touch',TOUCHUI);
 addEventListener('orientationchange',()=>setTimeout(fit,300));
 setupTouch();
 $('ver').textContent='v'+GAME_VER;
}

/* ================= simulation harness ================= */
function runSim(){
 const from=+(Q.get('from')||1), to=+(Q.get('to')||40), reps=+(Q.get('reps')||1), upl=+(Q.get('up')||0);
 const ubl=+(Q.get('ub')||0); for(const k in SAVE.up) SAVE.up[k]=upl; for(const b of BARRACKS) SAVE.up[b.k]=ubl; const lgl=+(Q.get('lg')||0); for(const l of LEGACY) SAVE.up[l.k]=lgl; const trA=Q.get('tr')==='auto', trl=trA?0:+(Q.get('tr')||0); for(const t of TRANS) SAVE.tr[t.k]=trl; if(Q.get('bm')){ const d=Q.get('bm').split(',').map(Number); DIFFS[Q.get('diff')].bossMarch={pace:d[0],bigGap:d[1],inc:[d[2],d[3]]}; } if(Q.get('sp')) DIFFS[Q.get('diff')].supply=Q.get('sp').split(',').map(Number); if(Q.get('pc')){ const d=Q.get('pc').split(',').map(Number), D=DIFFS[Q.get('diff')]; D.pace=d[0]; D.bigGap=d[1]; D.inc=[d[2],d[3]]; if(d[4]) for(const u of [...DEATH,...Object.values(DKX)]) u.sz*=d[4]; } if(Q.get('dd')){ const d=Q.get('dd').split(',').map(Number), D=DIFFS[Q.get('diff')]; D.hp=[d[0],d[1]]; D.dmg=[d[2],d[3]]; if(d.length>4){ D.host=d[4]; D.start=d[5]; D.inc=[d[6],d[7]];  } }   // tr=auto: the ranks a player who cleared every stage before s can afford; dd= tries other multipliers
   // v0.6.0 ?lg= Legacy rank
 const out=[]; let s=from, r=0; const pre=$('simOut'); pre.style.display='block';
 window.SIMDONE=false; window.SIMRES=out;
 function one(){
  if(trA){ let e=0, k=0; for(let i=1;i<s;i++) e+=essGain(i,2,true); e/=TRANS.length; while(e>=trCost(k)){ e-=trCost(k); k++; } for(const t of TRANS) SAVE.tr[t.k]=k; }
  newBattle(s); MODE='battle';
  const dt=1/30; let steps=0;
  while(!G.over&&G.t<900&&steps<30*900){ step(dt); steps++; }
  out.push({s,win:G.over==='win',t:Math.round(G.t),falls:G.falls,kills:G.kills,host:G.hostTotal,left:G.queue.length-G.qi+G.enemies.length+G.wave.length,summons:G.summons,timeout:!G.over,healHP:Math.round(G.healHP),healG:Math.round(G.healG),gold:Math.round(G.gold),surges:G.surges,elites:G.elites,boxes:G.boxSpawned,boxN:G.boxN,omens:G.omenN,rival:G.rivals?(G.rival.dead?'killed':'alive'):'',lo:G.lo,tower:G.towerShots,fiendT:G.fiendT||0,bossT:G.bossT||0,by:G.endBy,bhp:G.bossRef?+(G.bossRef.hp/G.bossRef.mhp).toFixed(2)+(G.bossRef.reborn?'L':''):'',bx:G.bossRef?Math.round(G.bossRef.x):0,sk:G.sk?G.sk.casts:0});
  pre.textContent=out.map(o=>`S${o.s} ${o.win?'WIN ':(o.timeout?'TIME':'LOSS')} t=${o.t}s falls=${o.falls} kills=${o.kills}/${o.host} left=${o.left} sum=${o.summons}`).join('\n');
  r++; if(r>=reps){ r=0; s++; }
  if(s<=to) setTimeout(one,0); else window.SIMDONE=true;
 }
 setTimeout(one,50);
}

/* ================= PWA install ================= */
let installEvt=null;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=e; const b=$('tInstall'); if(b) b.style.display=''; });
addEventListener('appinstalled',()=>{ installEvt=null; const b=$('tInstall'); if(b) b.style.display='none'; });
function setupInstall(){
 const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone;
 if(standalone) return;
 if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&location.protocol.startsWith('http')) $('iosHint').style.display='';
 $('tInstall').addEventListener('click',async()=>{ if(!installEvt) return; installEvt.prompt(); try{ await installEvt.userChoice; }catch(e){} installEvt=null; $('tInstall').style.display='none'; });
}

/* ================= boot ================= */
function boot(){
 if(!diffOpen(SAVE.diff)) SAVE.diff='easy';
 applyLang(); fit(); wire(); setupInstall();
 AUD.musicOn=SAVE.music; AUD.sfxOn=SAVE.sfx; AUD.mVol=SAVE.mVol; AUD.sVol=SAVE.sVol; audSetTrack(SAVE.bgm||0); syncSettings();
 if(SIM){ runSim(); return; }
 if(Q.get('stage')){ startBattle(+Q.get('stage')); }
 else goTitle();
 requestAnimationFrame(t=>{ lastT=t; frame(t); });
}
boot();
