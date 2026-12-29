// WANDERING PRINCE — v0.8.0 Impossible: the Army of Death (data), chapter bosses and the Death Archfiend (behaviour, telegraphs, effects), Transcendence
// Loaded after deathart.js and before game.js: game.js globals (G, SAVE, damage…) exist by the time anything here runs.
'use strict';

/* ================= battlefields (chapter index 8–11) ================= */
const ICHAPTERS = [
 {name:'The Gate of Hell',num:'I',dk:1,sky:['#1c0a14','#5e1f2e','#c4584a'],sun:'#ffb39c',sunY:190,moonR:84,far:'#4a2230',mid:'#4d2632',ground:['#6a474b','#36232a'],dust:'rgba(255,140,100,',prop:'hellspike',land:'gate',win:'#ff6a30',ember:'rgba(255,120,60,',fire:'#ff3b24',
  intro:'The Tyrant’s last breath opened a door that was never meant to open. The Army of Death walks out of it, and three mouths guard the way.'},
 {name:'The Spires of Black Magic',num:'II',dk:1,sky:['#140e26','#46336e','#9274b0'],sun:'#e6c4f4',sunY:170,moonR:70,far:'#37295a',mid:'#413060',ground:['#62546f','#322a40'],dust:'rgba(210,180,255,',prop:'soulpyre',land:'tower',win:'#c07cff',ember:'rgba(196,130,255,',
  intro:'Every star that ever fell was written down here first. The wizard Morgath has reached the last page.'},
 {name:'The Graveyard of Heaven',num:'III',dk:1,sky:['#191630','#4e436e','#a693ba'],sun:'#efe0f2',sunY:150,moonR:64,far:'#443a60',mid:'#494062',ground:['#676076','#363044'],dust:'rgba(220,210,240,',prop:'grave',land:'tomb',win:'#b98cff',ember:'rgba(210,180,255,',shards:1,
  intro:'The gods were buried in the sky, and the sky came down. Something enormous is still walking between the stones.'},
 {name:'The Throne of the End',num:'IV',dk:1,sky:['#160b22','#4e2856','#ba6a86'],sun:'#ffb9ac',sunY:205,moonR:118,far:'#452848',mid:'#4a2c50',ground:['#5f4a60','#30222f'],dust:'rgba(255,170,220,',prop:'soulpyre',land:'castle',win:'#ff8ad8',ember:'rgba(255,130,220,',
  intro:'Here the first reaper sits on the throne of death and waits. No kingdom has ever been counted after his.'},
];

/* ================= the Army of Death ================= */
// each soldier has the same role and cost as its Ash Host counterpart. Base numbers of v0.8.0; lord.js multiplies them (v0.9.0: size x2, HP x1.5, attack x1.3)
const DEATH = [
 {id:1,name:'Gravecrawler',role:'Ghoul Swarm',cost:30,hp:200,ar:0,dmg:18,as:1.0,rng:34,spd:60,body:'dkg',sz:1.12,look:{},
  desc:'It dug itself out before anyone called its name. Runs on four limbs and never tires.',
  mv:[{n:'Claw',k:'slash',m:1,col:'#dcb0ff'},{n:'Gnaw',k:'bash',m:.9},{n:'Rake',k:'chop',m:1.15,col:'#dcb0ff'}]},
 {id:2,name:'Skull Thrower',role:'Soulfire Skirmisher',cost:45,hp:125,ar:0,dmg:17,as:1.3,rng:210,spd:52,body:'dkh',sz:.92,look:{v:'thrower',wpn:'sling',glow:'#a64dff'},
  desc:'It throws the skulls of old comrades. They laugh while they burn.',
  mv:[{n:'Burning Skull',k:'lob',m:1,hit:'proj',p:{t:'skull',mode:'arc',spd:400,h:64}},{n:'Skull Toss',k:'throw',m:.85,hit:'proj',p:{t:'skull',mode:'arc',spd:540,h:18}},{n:'Twin Skulls',k:'lob',m:.6,hit:'proj',p:{t:'skull',mode:'arc',spd:400,h:74,n:2,spread:24}}]},
 {id:3,name:'Shroud Pikeman',role:'Burial Guard',cost:60,hp:250,ar:.1,dmg:25,as:1.25,rng:60,spd:46,body:'dkh',sz:1.04,look:{v:'pike',wpn:'spear',glow:'#a64dff'},
  desc:'Buried standing, still wrapped in linen, still holding the line.',
  mv:[{n:'Grave Thrust',k:'thrust',m:1},{n:'Shroud Sweep',k:'slash',m:.8,hit:'cleave',r:42,col:'#dcb0ff'},{n:'Soul Lunge',k:'thrust',m:1.35}]},
 {id:4,name:'Coffin Bearer',role:'Funeral Shield',cost:80,hp:600,ar:.3,dmg:16,as:1.2,rng:33,spd:40,body:'dkh',sz:1.2,look:{v:'coffin',wpn:'mace',sh:'coffin',glow:'#a64dff'},
  desc:'The lid is a shield, the headstone is a hammer, and the coffin is for you.',
  mv:[{n:'Lid Slam',k:'bash',m:.8,kb:16,stun:.35},{n:'Headstone Hammer',k:'chop',m:1.05,col:'#c9b8e0'},{n:'Pallbearers’ Push',k:'bash',m:.6,hit:'cleave',r:46,kb:40}]},
 {id:5,name:'Ribbow Archer',role:'Soul Marksman',cost:90,hp:150,ar:0,dmg:31,as:1.6,rng:325,spd:46,body:'dkh',sz:1.02,look:{v:'archer',wpn:'bow',glow:'#a64dff'},
  desc:'A bow of ribs, a string of hair, arrows of pale light.',
  mv:[{n:'Soul Arrow',k:'shoot',m:1.3,hit:'proj',p:{t:'soularrow',mode:'arc',spd:640,h:30}},{n:'Requiem Volley',k:'shoot',m:.55,hit:'proj',p:{t:'soularrow',mode:'arc',spd:600,h:55,n:3,spread:30}},{n:'Falling Lament',k:'shoot',m:.9,hit:'proj',p:{t:'soularrow',mode:'arc',spd:380,h:150,aoe:34},aim:-.9}]},
 {id:6,name:'Headless Reaver',role:'Twin-Cleaver Berserker',cost:100,hp:390,ar:.1,dmg:39,as:.95,rng:37,spd:64,body:'dkh',sz:1.16,look:{v:'headless',wpn:'axe',glow:'#a64dff'},
  desc:'It lost its head and found it did not need one. Soul fire burns where the face was.',
  mv:[{n:'Cross Cleave',k:'slash',m:1,hit:'cleave',r:42,col:'#e0a8ff'},{n:'Execution Chop',k:'chop',m:1.3,col:'#e0a8ff'},{n:'Blind Frenzy',k:'spin',m:.8,hit:'around',r:58,col:'#c070ff'}]},
 {id:7,name:'Nightmare Lancer',role:'Bone Cavalry',cost:130,hp:520,ar:.15,dmg:48,as:1.3,rng:50,spd:106,body:'dkr',sz:1.02,tags:['beast'],look:{v:'rider',wpn:'lance',glow:'#a64dff'},
  desc:'The horse died first and came back angrier. Its mane is on fire and it does not mind.',
  mv:[{n:'Nightmare Charge',k:'charge',m:1.4,kb:40},{n:'Bone Trample',k:'rear',m:.8,hit:'around',r:44,stun:.35},{n:'Death Lance',k:'thrust',m:.95}]},
 {id:8,name:'Bell Necromancer',role:'Funeral Caster',cost:150,hp:215,ar:0,dmg:36,as:2.0,rng:255,spd:42,body:'dkh',sz:1.06,look:{v:'bell',wpn:'staff',glow:'#a64dff'},
  desc:'One toll rots the living. Two tolls mend the dead. Three tolls, and the ground opens.',
  mv:[{n:'Rotting Toll',k:'cast',m:1,hit:'proj',p:{t:'hex',mode:'arc',spd:420,h:40,aoe:48}},{n:'Knell',k:'cast',m:1.2,hit:'proj',p:{t:'hex',mode:'arc',spd:300,h:0,aoe:40,sky:1}},{n:'Dirge of Mending',k:'cast',hit:'heal',heal:42,r:150,col:'#c080ff'}]},
 {id:9,name:'Tomb Hulk',role:'Stitched Giant',cost:200,hp:1650,ar:.4,dmg:44,as:2.2,rng:48,spd:28,body:'dkk',sz:1.06,tags:['big'],look:{wpn:'fist'},
  desc:'Sewn from a whole village. It carries their gravestone so that nobody is forgotten.',
  mv:[{n:'Stitched Fist',k:'chop',m:1,kb:32},{n:'Tomb Stomp',k:'slam',m:.8,hit:'around',r:84,stun:.5},{n:'Headstone Throw',k:'lob',m:.9,hit:'proj',p:{t:'headstone',mode:'arc',spd:340,h:70,aoe:46}}]},
 {id:10,name:'Ossuary Mortar',role:'Hearse Siege',cost:210,hp:430,ar:.3,dmg:84,as:3.2,rng:445,spd:28,body:'dkm',sz:1.12,tags:['siege'],look:{wpn:'fist'},
  desc:'A hearse with a giant’s skull bolted to the front. It coughs up burning bones.',
  mv:[{n:'Skull Shell',k:'lob',m:1,hit:'proj',p:{t:'skull',mode:'arc',spd:420,h:160,aoe:60}},{n:'Soulfire Shell',k:'lob',m:.8,hit:'proj',p:{t:'skull',mode:'arc',spd:420,h:170,aoe:74}},{n:'Bone Scatter',k:'lob',m:.4,hit:'proj',p:{t:'skull',mode:'arc',spd:400,h:140,n:4,spread:50,aoe:22}}]},
 {id:11,name:'Wailing Reaper',role:'Flying Mourner',cost:240,hp:640,ar:.2,dmg:60,as:1.1,rng:48,spd:100,body:'dkw',sz:1.12,tags:['fly'],look:{wpn:'scythe',glow:'#a64dff'},
  desc:'She weeps for everyone she cuts. She has not stopped weeping for four hundred years.',
  mv:[{n:'Soul Reap',k:'slash',m:1.1,hit:'cleave',r:48,col:'#d9a6ff'},{n:'Mourning Dive',k:'dive',m:1.3},{n:'Death Wail',k:'roar',m:.4,hit:'around',r:92,stun:.8,col:'#c080ff'}]},
 {id:12,name:'Death Marshal',role:'Commander of the Dead',cost:270,hp:1950,ar:.3,dmg:90,as:1.7,rng:56,spd:56,body:'dkn',sz:1,tags:['big'],look:{v:'marshal',wpn:'labrys',fire:'#a64dff'},
  desc:'He surrendered to no one, not even to dying. The dead salute when he walks past.',
  mv:[{n:'Black Charge',k:'charge',m:1.3,kb:52},{n:'Greatsword Sweep',k:'slash',m:1,hit:'cleave',r:64,col:'#d9a6ff'},{n:'Order of the Grave',k:'roar',m:.3,hit:'around',r:112,stun:1.1,col:'#a64dff'}]},
];
// called up by bosses only
const DKX = {
 whelp:{id:21,name:'Hell Whelp',role:'Hound of the Gate',cost:35,hp:150,ar:0,dmg:20,as:.9,rng:32,spd:120,body:'dkd',sz:1,tags:['beast'],look:{wpn:'fist'},desc:'It slipped through the Gate behind its mother.',mv:[{n:'Snap',k:'charge',m:1},{n:'Bite',k:'thrust',m:1.1}]},
 giant:{id:22,name:'Giant of Bones',role:'Summoned Titan',cost:220,hp:2300,ar:.35,dmg:78,as:2,rng:62,spd:34,body:'dkn',sz:1.55,tags:['big'],look:{v:'giant',wpn:'labrys'},desc:'A soldier from the war before the first war.',mv:[{n:'Titan Sweep',k:'slash',m:1,hit:'cleave',r:78,kb:26,col:'#d9a6ff'},{n:'Titan Slam',k:'slam',m:.9,hit:'around',r:96,stun:.6}]},
};
const DBOSSES = {
 10:{id:201,name:'Cerberus of the Hell Gate',role:'Chapter I Boss',cost:0,hp:5500,at:26,ar:.35,dmg:90,as:1.6,rng:105,spd:32,body:'cerb',sz:1.32,tags:['big','boss','beast'],dkb:'cerb',look:{wpn:'fist'},phase:[.5],
  desc:'Three mouths, one burning heart. The heart lies bare for a moment after every breath of fire.',
  mv:[{n:'Triple Devour',k:'slash'},{n:'Hell Roar',k:'roar'},{n:'Hellfire Breath',k:'breath'},{n:'Hell Charge',k:'charge'},{n:'Open the Hell Gate',k:'roar'}]},
 20:{id:202,name:'Morgath, the Dark Wizard',role:'Chapter II Boss',cost:0,hp:13100,at:18,ar:.3,dmg:117,as:1.8,rng:290,spd:24,body:'morg',sz:1.18,tags:['big','boss','fly'],dkb:'morg',look:{wpn:'staff'},phase:[.7,.35],
  desc:'He keeps the book in which the world ends. He is looking forward to the last chapter.',
  mv:[{n:'Soul Orb',k:'cast'},{n:'Meteor Shower',k:'cast'},{n:'Apocalypse',k:'cast'},{n:'Summon Giant of Bones',k:'roar'},{n:'Soul Bind',k:'cast'},{n:'Corpse Burst',k:'cast'}]},
 30:{id:203,name:'Varganon, Colossus of Ruin',role:'Chapter III Boss',cost:0,hp:17900,at:16,ar:.38,dmg:103,as:2.1,rng:135,spd:13,body:'varg',sz:1.34,tags:['big','boss'],dkb:'varg',look:{wpn:'fist'},phase:[.65,.4],
  desc:'A walking graveyard of the gods. Strike hard while it drinks souls and it will stumble.',
  mv:[{n:'Grave Fist',k:'chop'},{n:'Falling Gravestones',k:'slam'},{n:'Brand of Gravity',k:'cast'},{n:'Slam of Ruin',k:'slam'},{n:'Soul Harvest',k:'roar'},{n:'Funeral of the Earth',k:'slam'}]},
 40:{id:204,name:'Azrakael, Monarch of the End',role:'Final Boss',cost:0,hp:30800,at:14,ar:.4,dmg:134,as:1.9,rng:140,spd:11,body:'azra',sz:1.3,tags:['big','boss'],dkb:'azra',look:{wpn:'scythe'},phase:[.65,.3],
  desc:'The first reaper, and the last thing every king has ever seen.',
  mv:[{n:'Reaper’s Sentence',k:'slash'},{n:'Eclipse of Death',k:'cast'},{n:'Soul Prison',k:'cast'},{n:'Descent of the Dead',k:'roar'},{n:'Black Chalice',k:'cast'},{n:'Judgement of the Throne',k:'cast'},{n:'Declaration of the End',k:'cast'}]},
};
const FIEND = {id:98,name:'Death Archfiend',role:'Rival of the Prince',cost:0,hp:800,ar:.25,dmg:40,as:1,rng:70,spd:138,body:'fiend',sz:1.24,tags:['rival'],look:{wpn:'royal'},
 desc:'A king who bought eternity with his whole kingdom. He looks for no one but the prince.',
 mv:[{n:'Soul Crescents',k:'slash'},{n:'Abyss Step',k:'dive'},{n:'Grasp of the Dead',k:'cast'},{n:'Eclipse of the Dead King',k:'roar'}]};
function hostOf(dk){ return dk==='impossible'?DEATH:ENEMIES; }
function bossOf(dk,s){ return (dk==='impossible'?DBOSSES:BOSSES)[s]||null; }
function chOf(dk,ch){ return dk==='extreme'?4+ch:dk==='impossible'?8+ch:ch; }
function isX(dk){ return dk==='extreme'||dk==='impossible'; }   // end-game difficulties: skills, Legacy, every mercenary

/* ================= Transcendence: end-game growth without a ceiling ================= */
// Paid with Soul Essence, which only Impossible gives (first clear 4–13, again 2–8 by chapter, +1 with 3 stars, +2 on boss stages, +1 for the Archfiend).
// Ranks never end: rank r costs 1 + floor(r/5); every 10th rank is a breakthrough worth 3 more ranks. Counts only in Impossible.
const TRANS = [
 {k:'oath',name:'Godslayer’s Oath',desc:'Damage to bosses and the Archfiend +2% per rank',st:.02},
 {k:'edge',name:'Soulforged Blade',desc:'Prince attack power +2% per rank',st:.02},
 {k:'will',name:'Undying Will',desc:'Prince maximum HP +2% per rank',st:.02},
 {k:'arts',name:'Secret Arts',desc:'Prince skill damage +2% per rank · cooldown -1% (up to -25%)',st:.02},
 {k:'legion',name:'Legion of Dawn',desc:'Mercenary HP and attack +1.5% per rank',st:.015},
 {k:'ward',name:'Grave Ward',desc:'Damage taken from the Army of Death falls with every rank',st:.012},
];
const TR_ICONS={
 oath:'<circle cx="24" cy="24" r="19" fill="#ff4ad0" opacity=".14"/><path d="M24 4l5 14-5 24-5-24z" fill="#efe6ff" stroke="#a64dff" stroke-width="1.3"/><path d="M12 18h24" stroke="#d9a94c" stroke-width="3.6" stroke-linecap="round"/><path d="M9 34c4 6 10 8 15 8s11-2 15-8" stroke="#ff4ad0" stroke-width="2" fill="none"/><path d="M12 30l-5 6M36 30l5 6" stroke="#ff4ad0" stroke-width="2"/>',
 edge:'<path d="M40 5l3 3-22 25-6-6z" fill="#dcb0ff" stroke="#fff" stroke-width="1"/><path d="M36 11L20 29" stroke="#a64dff" stroke-width="2"/><path d="M9 25l14 14" stroke="#d9a94c" stroke-width="4" stroke-linecap="round"/><path d="M14 34l-7 7" stroke="#5a3a6a" stroke-width="4" stroke-linecap="round"/><path d="M30 30c4 2 6 6 5 11 4-3 7-3 9-1-2-6-7-10-14-10z" fill="#a64dff" opacity=".8"/>',
 will:'<path d="M24 43C10 33 5 25 5 17 5 11 9.500 6 15 6c4 0 7 3 9 6 2-3 5-6 9-6 5.500 0 10 5 10 11 0 8-5 16-19 26z" fill="#3a1f52" stroke="#dcb0ff" stroke-width="1.8"/><path d="M24 36c-7-5-9-9-8-14 2 3 4 3 4 0 0-4 2-7 5-10-1 5 7 7 7 14 0 5-3 8-8 10z" fill="#a64dff"/><path d="M24 34c-3-2-4-5-3-7 1 2 3 1 3-2 3 2 4 4 3 6 0 2-1 3-3 3z" fill="#fff0ff"/>',
 arts:'<circle cx="24" cy="24" r="19" fill="none" stroke="#a64dff" stroke-width="2"/><circle cx="24" cy="24" r="13.500" fill="none" stroke="#dcb0ff" stroke-width="1.200" stroke-dasharray="3 3"/><path d="M24 9l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#dcb0ff" stroke="#fff" stroke-width=".8"/><circle cx="24" cy="24" r="3.200" fill="#5a1a9a"/>',
 legion:'<path d="M8 44V9l13 5-13 6" fill="#a64dff" stroke="#dcb0ff" stroke-width="1.6" stroke-linejoin="round"/><path d="M40 44V9L27 14l13 6" fill="#a64dff" stroke="#dcb0ff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="25" r="4.500" fill="#efe6ff"/><path d="M15 43c0-8 4-12 9-12s9 4 9 12z" fill="#efe6ff"/><path d="M19 20l2-4 3 3 3-3 2 4z" fill="#d9a94c"/>',
 ward:'<path d="M24 4l17 6v13c0 10-7 17-17 21C14 40 7 33 7 23V10z" fill="#2a1a3e" stroke="#dcb0ff" stroke-width="1.800"/><path d="M24 13c-6 0-9 4-9 9 0 3 1 5 3 6v4h12v-4c2-1 3-3 3-6 0-5-3-9-9-9z" fill="#efe6ff"/><circle cx="20" cy="22" r="2.400" fill="#5a1a9a"/><circle cx="28" cy="22" r="2.400" fill="#5a1a9a"/><path d="M22 32v-3M26 32v-3" stroke="#2a1a3e" stroke-width="1.400"/>'};
const TR_BREAK=10, TR_BONUS=3, ESS_X=3;   // breakthrough every 10 ranks = +3 ranks; 3 spare shards = 1 essence
function trRank(k){ return (SAVE.tr&&SAVE.tr[k])||0; }
function trCost(r){ return 1+Math.floor(r/5); }
function trEffR(r){ return r+TR_BONUS*Math.floor(r/TR_BREAK); }
function trTotal(){ let n=0; for(const t of TRANS) n+=trRank(t.k); return n; }
function trFor(dk){ const o={}; for(const t of TRANS){ const e=dk==='impossible'?trEffR(trRank(t.k)):0; o[t.k]=t.k==='ward'?1/(1+t.st*e):1+t.st*e; if(t.k==='arts') o.cd=1-Math.min(.25,.01*e); } return o; }
function trPct(t,r){ const e=trEffR(r), v=t.k==='ward'?1-1/(1+t.st*e):t.st*e; return (t.k==='ward'?'-':'+')+(Math.round(v*1000)/10)+'%'; }
// v0.9.0: the tougher army pays more, chapter by chapter: first clear 4 / 7 / 10 / 13, again 2 / 4 / 6 / 8
function essGain(s,stars,first){ const c=Math.floor((s-1)/10); return (first?4+3*c:2+2*c)+(stars>=3?1:0)+(BOSSES[s]?2:0); }
function buildTrans(box,head){
 const open=impossibleOpen(); head(L('armTrans')+(trTotal()?` <em class="trLv">${L('trLv',trTotal())}</em>`:''),L(open?'armTransSub':'armTransLock'));
 const bar=document.createElement('div'); bar.className='trBar'; bar.innerHTML=`<span class="ess">✦ ${L('essence')} <b>${SAVE.ess||0}</b></span><span class="trNote">${muHTML(L('trNote'))}</span>`;
 const x=document.createElement('button'); x.className='btn sm legF'; x.textContent=L('essX',ESS_X); x.disabled=!open||shards()<ESS_X; x.onclick=()=>{ if(impossibleOpen()&&shards()>=ESS_X){ SAVE.spent+=ESS_X; SAVE.ess=(SAVE.ess||0)+1; persist(); SFX.coin(); buildArmory(); } }; bar.appendChild(x); box.appendChild(bar);
 for(const t of TRANS){ const r=trRank(t.k), c=trCost(r), m=r%TR_BREAK, d=document.createElement('div'); d.className='arm trn'+(r>=TR_BREAK?' maxed':'');
  d.innerHTML=`<div class="ic"><svg viewBox="0 0 48 48">${TR_ICONS[t.k]}</svg></div><div class="an">${tx(t.name)} <span class="lv">${r}</span></div><div class="ad">${muHTML(txm(t.desc))}</div><div class="ap"><b class="tp">${'◆'.repeat(m)}<i>${'◇'.repeat(TR_BREAK-m)}</i></b><span class="tv">${trPct(t,r)}</span></div>`;
  const b=document.createElement('button'); b.className='btn sm trF'; b.innerHTML=open?`${L('engrave')}<small>✦ ${c}</small>`:'🔒'; b.disabled=!open||(SAVE.ess||0)<c;
  b.onclick=()=>{ if(!impossibleOpen()||(SAVE.ess||0)<c) return; SAVE.ess-=c; SAVE.tr[t.k]=r+1; persist(); if((r+1)%TR_BREAK===0){ SFX.boxOpen(); trBurst=t.k; } else SFX.coin(); buildArmory(); };
  if(trBurst===t.k){ d.classList.add('burst'); trBurst=null; } d.appendChild(b); box.appendChild(d); }
}
let trBurst=null;

/* ================= danger zones (telegraphs) ================= */
// every strong attack marks the ground first; the shape on the ground is the shape that hurts
const DZR=1.7;
function dkInit(){ G.dth={z:[],fx:[],wells:[],waves:[],rise:[],risen:0,ess:0}; if(G.prince) G.prince.root=0; if(!SIM&&G.dk==='impossible') dkPrebake(); }
function dkFx(f){ if(SIM) return; f.t=0; G.dth.fx.push(f); if(G.dth.fx.length>90) G.dth.fx.shift(); }
function dz(u,o){ const z=Object.assign({k:'circ',src:u,t:0,wait:1,m:1,mm:.7,kb:0,stun:0,col:DC.soul},o); if(u&&u.act&&o.tie!==false) z.tie=u.act; G.dth.z.push(z); return z; }
function dzIn(z,f){
 if(z.k==='circ'){ const dx=f.x-z.x, dy=(f.y-z.y)*DZR, r=z.r+f.rad*.45; return dx*dx+dy*dy<=r*r; }
 if(z.k==='lane') return f.x>=z.x0-f.rad*.4&&f.x<=z.x1+f.rad*.4&&Math.abs(f.y-z.y)<=z.w/2+f.rad*.2;
 if(z.k==='cone'){ const dx=(f.x-z.x)*z.dir; return dx>-10&&dx<z.r+f.rad&&Math.abs(f.y-z.y)<22+dx*.36; }
 if(z.k==='all') return true; if(z.k==='front') return f.x<z.x;
 if(z.k==='field'){ for(const s of z.safe){ const dx=f.x-s.x, dy=(f.y-s.y)*DZR; if(dx*dx+dy*dy<=s.r*s.r) return false; } return true; }
 return false;
}
function dzFire(z){
 const u=z.src, src={dir:z.dir||-1,def:(u&&u.def)||{tags:[],name:''},side:1,isBoss:1}; if(!z.quiet) for(const f of G.allies.slice()){ if(f.dead||!dzIn(z,f)) continue;
  const dir=z.kbOut?(f.x<z.x?-1:1):(z.dir||-1); let d=z.pctR?dkPct(z,f):z.pct?f.mhp*(f.isPrince?z.pct:z.pct*.8)/Math.max(.1,1-(f.ar||0)):u.dmg*z.m*(f.isPrince?1:z.mm); src.dir=dir;
  const got=damage(src,f,d,{kb:z.kb,stun:z.stun,col:z.col}); if(z.root&&got>0&&!f.dead){ if(f.isPrince){ f.root=z.root; f.rootK=z.rootK||'chain'; f.swing=null; } else f.stun=Math.max(f.stun,z.root*.7); } }
 if(z.on) z.on(z); if(!SIM) dzBoom(z);
}
function dzDanger(P){   // nearest escape for the bot: returns a direction, or null when the prince is safe
 for(const z of G.dth.z){ if(z.quiet||z.k==='all') continue; if(z.k==='front'){ if(P.x<z.x+30&&z.x-P.x<P.spd*(z.wait-z.t)) return {mx:1,my:0}; continue; } if(z.wait-z.t>1.7) continue; if(!dzIn(z,{x:P.x,y:P.y,rad:P.rad+14})) continue;
  if(z.k==='circ') return {mx:Math.sign(P.x-z.x)||-1,my:Math.sign(P.y-z.y)*(P.y>LANE_TOP+8&&P.y<LANE_BOT-8?1:0)}; if(z.k==='lane') return z.x1-z.x0<140?{mx:P.x<(z.x0+z.x1)/2?-1:1,my:0}:{mx:0,my:z.y>(LANE_TOP+LANE_BOT)/2?-1:1}; if(z.k==='cone') return {mx:z.dir>0?-1:-1,my:P.y<z.y?-1:1};
  if(z.k==='field'){ let b=z.safe[0],bd=1e9; for(const s of z.safe){ const d=Math.abs(s.x-P.x)+Math.abs(s.y-P.y); if(d<bd){ bd=d; b=s; } } return {mx:Math.abs(b.x-P.x)>10?Math.sign(b.x-P.x):0,my:Math.abs(b.y-P.y)>8?Math.sign(b.y-P.y):0}; } }
 return null;
}
// Undying: a fallen soldier of the Army of Death may stand up once more with 45% HP, unless the prince himself struck the last blow
const RISE_P=.3, RISE_S=.006, RISE_T=1.5, RISE_HP=.45;
function dkFall(f,src){
 if(f.boss||f.rival||f.called||f.risen||(src&&(src.isPrince||src.side===1))||G.dth.rise.length>12||Math.random()>RISE_P+RISE_S*G.s) return;
 G.dth.rise.push({def:f.baseDef||f.def,x:f.x,y:f.y,t:RISE_T}); if(!SIM) dkFx({type:'burn',x:f.x,y:f.y,col:DC.soul,dur:RISE_T+.35});
}
function dkRise(dt){
 const D=G.dth; if(!D.rise.length) return; for(const r of D.rise){ r.t-=dt; if(r.t>0||G.over) continue; const e=spawnEnemy(r.def,r.x,r.y); if(e.elite){ e.elite=false; G.elites--; e.mhp/=1.6; e.dmg/=1.25; } e.hp=e.mhp*RISE_HP; e.called=e.risen=1; e.stun=.35; D.risen++; if(!SIM){ dkFx({type:'soul',x:r.x,y:r.y-20,up:1,col:DC.soul,dur:.9}); dkFx({type:'shard',x:r.x,y:r.y,r:44,col:DC.soul,dur:.5}); addText(r.x,r.y-hgt(r.def)-14,L('risen'),'#dcb0ff',15); } }
 D.rise=D.rise.filter(r=>r.t>0);
}
function dkTick(dt){
 const D=G.dth; if(!D) return; const P=G.prince;
 if(P.root>0) P.root=Math.max(0,P.root-dt); dkRise(dt);
 for(const z of D.z){ if(z.tie&&z.tie.cancel){ z.dead=true; continue; } if(z.src&&z.src.dead&&z.src.def&&z.src.def.dkb){ z.dead=true; continue; }
  z.t+=dt; if(z.follow&&!z.follow.dead&&(!z.lock||z.t<z.lock)){ z.x=clamp(z.follow.x,40,WORLD-20); z.y=clamp(z.follow.y,LANE_TOP,LANE_BOT); }
  if(z.t>=z.wait){ z.dead=true; dzFire(z); } }
 if(D.z.length) D.z=D.z.filter(z=>!z.dead);
 // gravity wells drag everything toward the black orb
 for(const w of D.wells){ w.t+=dt; for(const f of G.allies){ const dx=w.x-f.x, dy=w.y-f.y, l=Math.hypot(dx,dy*DZR); if(l<w.r&&l>8&&!(f.isPrince&&skBusy())){ const v=w.pull*(1-.45*l/w.r)*dt*(tags(f.def).includes('big')?.45:1)*(f.isPrince?.8:1); f.x+=dx/l*v; f.y=clamp(f.y+dy/l*v*.6,LANE_TOP,LANE_BOT); } }
  if(!SIM&&FRAME%2===0){ const a=Math.random()*TAU; addPart(w.x+Math.cos(a)*w.r*.9,w.y+Math.sin(a)*w.r*.5,rnd(4,60),-Math.cos(a)*240,-Math.sin(a)*120,rnd(-10,30),.6,'#c98aff',rnd(1.6,3),'ember'); } }
 if(D.wells.length) D.wells=D.wells.filter(w=>w.t<w.dur);
 // the Archfiend's dark crescents
 for(const w of D.waves){ const v=560*dt; w.x+=w.dir*v; w.d+=v; for(const f of G.allies){ if(w.hit.has(f)||Math.abs(f.x-w.x)>30+f.rad||Math.abs(f.y-w.y)>32+f.rad*.3) continue; w.hit.add(f); damage({dir:w.dir,def:w.src.def,side:1},f,w.src.dmg*(f.isPrince?.95:.6),{kb:26,stun:.2,col:DC.mag}); }
  if(!SIM&&FRAME%2===0) addPart(w.x-w.dir*18,w.y,rnd(20,60),-w.dir*rnd(20,80),0,rnd(-10,40),.45,'#ff8ae0',rnd(1.6,3),'ember'); if(w.d>=440||w.x<-20||w.x>WORLD+40) w.dead=true; }
 if(D.waves.length) D.waves=D.waves.filter(w=>!w.dead);
 for(const f of D.fx) f.t+=dt; if(D.fx.length) D.fx=D.fx.filter(f=>f.t<f.dur);
}

/* ================= acts: one table for every boss skill ================= */
// w weight · cd seconds · ph first phase · dur seconds · near needs a target within px · ev [[moment 0–1, what happens]]
function dkP2(){ return G.prince; }
function dkAim(u){ const P=G.prince; if(!P.dead&&Math.random()<.65) return P; const A=G.allies; return A.length?A[Math.floor(Math.random()*A.length)]:P; }
function dkSpread(u,n,fn){ for(let i=0;i<n;i++){ const a=i%2?dkAim(u):null, x=a?a.x+rnd(-46,46):u.x+u.dir*rnd(90,560), y=a?a.y+rnd(-26,26):rnd(LANE_TOP+8,LANE_BOT-8); fn(clamp(x,50,WORLD-40),clamp(y,LANE_TOP,LANE_BOT),i); } }
function dkStrike(u,x,y,r,m,o){ for(const f of G.allies.slice()){ const dx=f.x-x, dy=(f.y-y)*DZR; if(f.dead||dx*dx+dy*dy>(r+f.rad)*(r+f.rad)) continue; damage(u,f,u.dmg*m*(f.isPrince?1:.8),o||{}); } }
function dkCall(u,key){ if(!SIM) dkFx({type:'call',u,txt:tx(key),dur:1.7}); }
const DKA = {
 cerb:{
  bite:{n:'Triple Devour',w:6,cd:2.6,near:135,dur:1.5,ev:[[.005,u=>dz(u,{x:u.x+u.dir*86,y:u.y,r:70,wait:.98,quiet:1,col:DC.hell})]].concat([.2,.43,.66].map((q,i)=>[q,u=>{ const x=u.x+u.dir*(78+i*8); dkStrike(u,x,u.y,64,.75,{kb:18,col:i===1?'#ffd0a0':i===2?DC.hell2:DC.soul2}); if(!SIM){ dkFx({type:'claw',x,y:u.y-52+i*10,dir:u.dir,col:i===0?DC.soul:DC.hell,dur:.34,s:.8,rot:(i-1)*.5}); SFX.hit(true); SFX.swing(1); G.shake=Math.max(G.shake,5); } }]))},
  roar:{n:'Hell Roar',w:3,cd:11,near:330,dur:1.8,ev:[[.01,u=>{ dz(u,{x:u.x+u.dir*30,y:u.y,r:225,wait:.94,m:.85,kb:90,kbOut:1,stun:.8,col:DC.hell,fx:'roar'}); if(!SIM) SFX.dkWarn(); }]]},
  breath:{n:'Hellfire Breath',w:3,cd:13,near:360,dur:2.6,ev:[[.01,u=>{ dz(u,{k:'cone',x:u.x+u.dir*70,y:u.y,dir:u.dir,r:330,wait:.8,m:.55,col:DC.hell,fx:'jet'}); if(!SIM) SFX.dkWarn(); }],...[.42,.54,.66,.76].map(q=>[q,u=>{ const z={k:'cone',x:u.x+u.dir*70,y:u.y,dir:u.dir,r:330}; for(const f of G.allies.slice()) if(dzIn(z,f)) damage(u,f,u.dmg*.42*(f.isPrince?1:.75),{col:DC.hell2}); if(!SIM) SFX.fire(); }]),[.9,u=>{ u.expose=3.2; if(!SIM) dkFx({type:'call',u,txt:L('coreOpen'),col:'#ffe27a',dur:2}); }]]},
  dash:{n:'Hell Charge',w:2,cd:14,near:480,dur:1.6,ok:u=>u.x>420,ev:[[.01,u=>{ u.act.x0=u.x; u.act.x1=Math.max(210,u.x-260); dz(u,{k:'lane',x0:u.act.x1-50,x1:u.x,y:u.y,w:74,wait:.7,quiet:1,m:0,col:DC.hell}); if(!SIM) SFX.dkWarn(); }],[.44,u=>{ u.act.hit=new Set(); if(!SIM){ SFX.roar(); G.shake=Math.max(G.shake,10); } }]],
   tick(u,dt){ const a=u.act,k=a.t/a.dur; if(k>=.76&&a.x2!=null) u.x=a.x2+(a.x0-60-a.x2)*Math.min(1,(k-.76)/.22);   // he springs back: the charge throws the army home but wins him little ground
    if(k>=.44&&k<.72&&a.hit){ const q=(k-.44)/.28; u.x=a.x0+(a.x1-a.x0)*(1-(1-q)*(1-q)); dkCarry(u,a.x0); for(const f of G.allies) if(!a.hit.has(f)&&Math.abs(f.x-u.x)<62+f.rad&&Math.abs(f.y-u.y)<44){ a.hit.add(f); damage(u,f,u.dmg*1.25*(f.isPrince?1:.8),{kb:120,stun:.5,col:DC.hell2}); } a.x2=u.x; if(!SIM&&FRAME%3===0) dkFx({type:'burn',x:u.x+rnd(-30,30),y:u.y+rnd(-14,14),col:DC.hell,dur:.9}); } }},
  gate:{n:'Open the Hell Gate',w:3,cd:19,ph:1,dur:2.2,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.5,u=>{ dkSpread(u,7,(x,y,i)=>dz(u,{x,y,r:58,wait:.9+i*.15,m:.95,stun:.4,col:DC.hell,fx:'shard',tie:false})); for(let i=0;i<3;i++) dkSummon(u,DKX.whelp,u.x+u.dir*(40+i*34),u.y+(i-1)*46,DC.hell); }]]},
 },
 morg:{
  orb:{n:'Soul Orb',w:5,cd:1.6,near:330,dur:1,ev:[[.55,u=>{ const t=findTarget(u)||dkAim(u); if(t) spawnProj(u,{k:'cast',kb:0,p:{t:'hex',mode:'arc',spd:440,h:36,aoe:62}},t,u.dmg*.72); }]]},
  meteor:{n:'Meteor Shower',w:4,cd:11,dur:2,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.3,u=>dkSpread(u,u.phase>0?10:7,(x,y,i)=>dz(u,{x,y,r:64,wait:1.15+i*.17,m:.95,stun:.35,col:DC.soul,fx:'dmeteor',tie:false}))]]},
  apoc:{n:'Apocalypse',w:3,cd:17,dur:2.7,ev:[[.02,u=>{ const t=dkAim(u); dz(u,{x:clamp(t.x,120,WORLD-60),y:clamp(t.y,LANE_TOP+30,LANE_BOT-30),r:165,wait:1.9,m:1.9,stun:.9,kb:60,kbOut:1,col:DC.soul,fx:'judge',big:1}); if(!SIM) SFX.dkWarn(); }],
   [.75,u=>{ if(u.phase<1) return; const top=G.prince.y<(LANE_TOP+LANE_BOT)/2; const h=(LANE_BOT-LANE_TOP)/2; dz(u,{k:'lane',x0:Math.max(0,u.x-780),x1:u.x-20,y:top?LANE_TOP+h/2-4:LANE_BOT-h/2+4,w:h-6,wait:1.35,m:1.2,stun:.3,col:'#ff5ac8',fx:'beam',tie:false}); }]]},
  summon:{n:'Summon Giant of Bones',w:4,cd:25,dur:1.9,ok:()=>G.enemies.filter(e=>e.def.id===22).length<1,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.5,u=>dkSummon(u,DKX.giant,u.x+u.dir*90,u.y+rnd(-30,30),DC.soul)]]},
  bind:{n:'Soul Bind',w:3,cd:14,dur:1.4,ok:()=>!G.prince.dead,ev:[[.02,u=>{ dz(u,{x:G.prince.x,y:G.prince.y,follow:G.prince,lock:.45,r:66,wait:1.05,m:.35,root:1.8,rootK:'chain',col:'#ff5ac8',fx:'bind'}); if(!SIM) SFX.dkWarn(); }]]},
  burst:{n:'Corpse Burst',w:3,cd:15,ph:1,dur:1.6,ok:()=>dkBombs().length>0,ev:[[.1,u=>{ if(!SIM) SFX.dkWarn(); for(const e of dkBombs().slice(0,4)){ e.bomb=1.4; dz(u,{x:e.x,y:e.y,follow:e,r:86,wait:1.4,m:1,kb:40,kbOut:1,col:DC.soul,fx:'shard',tie:false,on:()=>{ if(!e.dead) kill(e,{side:1}); }}); } }]]},
 },
 varg:{
  fist:{n:'Grave Fist',w:6,cd:2.8,near:165,dur:1.6,ev:[[.02,u=>dz(u,{x:u.x+u.dir*95,y:u.y,r:98,wait:.88,m:.95,kb:46,stun:.35,col:DC.soul,fx:'smash'})]]},
  tomb:{n:'Falling Gravestones',w:4,cd:12,dur:2,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.3,u=>dkSpread(u,u.phase>0?9:6,(x,y,i)=>dz(u,{x,y,r:58,wait:1.05+i*.16,m:.95,stun:.55,col:DC.soul,fx:'tomb',tie:false}))]]},
  grav:{n:'Brand of Gravity',w:3,cd:15,dur:1.8,ev:[[.02,()=>{ if(!SIM) SFX.dkWarn(); }],[.58,u=>{ const t=dkAim(u), x=clamp(t.x+20,120,WORLD-140), y=clamp(t.y,LANE_TOP+20,LANE_BOT-20); G.dth.wells.push({x,y,r:215,t:0,dur:2.3,pull:120}); dz(u,{x,y,r:112,wait:2.3,m:1.45,kb:70,kbOut:1,stun:.5,col:DC.soul,fx:'shard',big:1,tie:false}); }]]},
  slam:{n:'Slam of Ruin',w:3,cd:13,near:460,dur:2.1,ev:[[.02,u=>{ const y=u.y; for(const d of [-1,1]) dz(u,{k:'lane',x0:d<0?u.x-440:u.x+30,x1:d<0?u.x-30:u.x+300,y,w:84,dir:d,wait:1.17,m:1.2,kb:60,stun:.6,col:DC.soul,fx:'spikes'}); if(!SIM) SFX.dkWarn(); }]]},
  harvest:{n:'Soul Harvest',w:3,cd:24,ph:1,dur:4.2,ev:[[.05,u=>{ u.act.h0=u.hp; u.act.took=0; if(!SIM){ SFX.dkWarn(); dkFx({type:'call',u,txt:L('breakIt'),col:'#ffe27a',dur:2.6}); } }]],
   tick(u,dt){ const a=u.act,k=a.t/a.dur; if(k<.15||k>.88) return; u.hp=Math.min(u.mhp,u.hp+u.mhp*.011*dt); for(const f of G.allies.slice()) if(Math.abs(f.x-u.x)<270) { f.hp-=f.mhp*.025*dt; if(f.hp<=0) f.hp=1; }
    if(!SIM&&FRAME%6===0){ const A=G.allies, f=A.length&&Math.random()<.6?A[Math.floor(Math.random()*A.length)]:{x:u.x+rnd(-260,260),y:rnd(LANE_TOP,LANE_BOT)}; dkFx({type:'soul',x:f.x,y:f.y-20,u,dur:1,h:150}); }
    if((a.took||0)>u.mhp*.032){ a.cancel=true; u.act=null; u.stagger=2.8; u.expose=2.8; if(!SIM){ dkFx({type:'call',u,txt:L('broken'),col:'#ffe27a',dur:2}); dkFx({type:'shard',x:u.x,y:u.y,r:120,col:DC.soul,dur:.8}); G.shake=16; SFX.skVBoom(0); } } }},
  funeral:{n:'Funeral of the Earth',w:4,cd:21,ph:2,dur:2.8,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.3,u=>{ const W=96, x9=u.x-50; for(let i=0;i<8;i++){ const x1=x9-i*W; if(x1<60) break; dz(u,{k:'lane',x0:x1-W+6,x1:x1-6,y:(LANE_TOP+LANE_BOT)/2,w:LANE_BOT-LANE_TOP+20,wait:1.3+(i%2)*1.15,m:1.1,stun:.5,col:i%2?'#ff5ac8':DC.soul,fx:'pillars',tie:false}); } }]]},
 },
 azra:{
  reap:{n:'Reaper’s Sentence',w:6,cd:3,near:175,dur:2.2,ev:[[.005,u=>{ for(const [q,o,r] of [[.18,110,124],[.52,0,150],[.85,125,150]]) dz(u,{x:u.x+u.dir*o,y:u.y,r,wait:q*2.2,show:q===.18?0:(q-.34)*2.2,quiet:1}); }],[.18,u=>dkReap(u,110,124,.8,0)],[.52,u=>dkReap(u,0,150,.8,1)],[.85,u=>dkReap(u,125,150,1.2,2)]]},
  eclipse:{n:'Eclipse of Death',w:4,cd:14,dur:2.3,ev:[[.02,u=>{ const n=u.phase>0?3:1; for(let i=0;i<n;i++){ const t=i?dkAim(u):(G.prince.dead?dkAim(u):G.prince); dz(u,{x:t.x+(i?rnd(-40,40):0),y:t.y,follow:t,lock:.95+i*.35,r:90,wait:1.6+i*.55,m:1.6,stun:.7,col:DC.soul,fx:'moonfall',tie:false}); } if(!SIM) SFX.dkWarn(); }]]},
  cage:{n:'Soul Prison',w:3,cd:16,dur:1.5,ok:()=>!G.prince.dead,ev:[[.02,u=>{ dz(u,{x:G.prince.x,y:G.prince.y,follow:G.prince,lock:.55,r:72,wait:1.1,m:.5,root:2.2,rootK:'cage',col:'#ff5ac8',fx:'cage'}); if(!SIM) SFX.dkWarn(); }]]},
  army:{n:'Descent of the Dead',w:3,cd:34,dur:1.9,ok:()=>G.enemies.length<26,ev:[[.05,()=>{ if(!SIM) SFX.dkWarn(); }],[.4,u=>{ const ids=u.phase>1?[6,7,11,12]:[3,6,7,11]; ids.forEach((id,i)=>dkSummon(u,DEATH[id-1],u.x+u.dir*(60+i*62),LANE_TOP+30+(i*53)%130,DC.soul)); }]]},
  chalice:{n:'Black Chalice',w:3,cd:30,ph:1,dur:2,ev:[[.4,u=>{ u.shield=u.shieldM=u.mhp*.05; u.shieldT=6; if(!SIM){ SFX.skC(); dkFx({type:'call',u,txt:L('breakShield'),col:'#ffe27a',dur:2.4}); } }]]},
  end:{n:'Declaration of the End',w:5,cd:25,ph:2,dur:5.6,ev:[[.01,u=>{ if(!SIM){ SFX.dkWarn(); SFX.roar(); skDim(5,.32); } let px=G.prince.x; for(let n=0;n<3;n++){ const safe=[]; for(let i=0;i<3;i++){ let q; for(let t=0;t<12;t++){ q={x:clamp(i===0?px+rnd(-120,120):rnd(90,Math.max(560,u.x-60)),90,WORLD-90),y:rnd(LANE_TOP+30,LANE_BOT-30),r:88}; if(safe.every(o=>Math.abs(o.x-q.x)>178)) break; } safe.push(q); } px=safe[0].x; dz(u,{k:'field',safe,x:u.x,y:u.y,wait:2.5+n*1.35,show:n?2.5+(n-1)*1.35:0,pct:.3,stun:0,col:'#ff4ad0',fx:'field'}); } }]]},
  judge:{n:'Judgement of the Throne',w:0,cd:99,dur:2.8,ev:[[.02,u=>{ if(!SIM){ SFX.dkWarn(); skDim(2.6,.36); } for(let i=0;i<8;i++) dz(u,{x:clamp(u.x-70-i*96,50,WORLD),y:LANE_TOP+26+(i*67)%130,r:70,wait:1.1+i*.17,m:1.1,stun:.5,kb:40,col:DC.soul,fx:'judge',tie:false}); }]]},
 },
 fiend:{
  waves:{n:'Soul Crescents',w:5,cd:6.5,near:400,dur:1.35,ev:[[.02,u=>{ dkFace(u); dz(u,{k:'lane',x0:u.dir<0?u.x-430:u.x,x1:u.dir<0?u.x:u.x+430,y:u.y,w:62,wait:.55,quiet:1,col:DC.mag,dir:u.dir}); if(!SIM) SFX.dkWarn(); }],...[.42,.58,.74].map((q,i)=>[q,u=>{ G.dth.waves.push({x:u.x+u.dir*30,y:u.y,dir:u.dir,d:0,n:i,src:u,hit:new Set()}); if(!SIM) SFX.skZ(1); }])]},
  step:{n:'Abyss Step',w:4,cd:10,dur:1.7,ok:()=>!G.prince.dead,ev:[[.02,u=>{ u.hide=1; u.inv=9; const z=dz(u,{x:G.prince.x,y:G.prince.y,follow:G.prince,lock:.62,r:104,wait:1.05,m:1.25,kb:80,dir:-1,stun:.4,col:DC.mag,fx:'shard'}); u.act.z=z; if(!SIM){ SFX.skX(); dkFx({type:'portal',x:u.x,y:u.y,dur:.8}); } }],[.6,u=>{ const z=u.act.z, x0=u.x; u.x=clamp(z.x,60,WORLD-20); u.y=z.y; if(x0>u.x) dkThrowBack(u.x-40,x0,140); }],[.62,u=>{ u.hide=0; u.inv=0; dkFace(u); }]]},
  hands:{n:'Grasp of the Dead',w:4,cd:13,ph:1,near:230,dur:1.8,ev:[[.02,u=>{ dz(u,{x:u.x,y:u.y,r:210,wait:1.05,m:.9,root:1.2,rootK:'hand',col:DC.mag,fx:'hands'}); if(!SIM) SFX.dkWarn(); }]]},
  doom:{n:'Eclipse of the Dead King',w:7,cd:21,ph:2,near:340,dur:3.4,ok:u=>u.hp<u.mhp*.6,ev:[[.02,u=>{ u.inv=1.3; for(let i=0;i<3;i++) dz(u,{x:u.x,y:u.y,r:270-i*20,wait:1.4+i*.62,show:i?1.4+(i-1)*.62:0,m:.95,kb:60,kbOut:1,stun:.3,col:DC.mag,fx:'doom'}); if(!SIM){ SFX.dkWarn(); SFX.roar(); skDim(3,.34); dkFx({type:'moon',u,dur:3.1}); } }]]},
 },
};
function dkFace(u){ const P=G.prince; if(!P.dead) u.dir=P.x<u.x?-1:1; }
function dkReap(u,off,r,m,n){ const x=u.x+u.dir*off; dkStrike(u,x,u.y,r,m,{kb:n===2?60:24,stun:n===2?.4:0,col:DC.soul2}); if(!SIM){ dkFx({type:'reap',x:u.x,y:u.y-70,dir:n===1?-u.dir:u.dir,n,dur:.42,col:u.def.look.tw?TW:0}); SFX.skZ(1); SFX.hit(true); G.shake=Math.max(G.shake,n===2?10:6); if(n===2) dkFx({type:'shard',x,y:u.y,r:110,col:u.def.look.tw?TW:DC.soul,dur:.6}); } }
function dkBombs(){ return G.enemies.filter(e=>!e.boss&&!e.rival&&!e.bomb&&e.def.id!==22&&G.allies.some(a=>Math.abs(a.x-e.x)<150)); }
function dkSummon(u,def,x,y,col){ if(G.enemies.length>45) return; const e=spawnEnemy(def,clamp(x,60,WORLD),clamp(y,LANE_TOP+6,LANE_BOT-6)); e.called=1; e.stun=.7; if(!SIM){ dkFx({type:'portal',x:e.x,y:e.y+4,dur:1.3,s:def.id===22?1.35:def===DKX.whelp?.5:.62}); SFX.dkWarn(); } }

/* ================= chapter bosses: update ================= */
function dkStart(u,id){ const a=DKA[u.def.dkb||'fiend'][id]; u.act={id,t:0,dur:a.dur,a,i:0}; u.anim=null; u.moving=false; if(u.scd) u.scd[id]=a.cd; if(SIM) return; if((u.def.dkb==='azra'||u.def.dkb==='azrt')&&!u.mini) dkHyper(u,a); else if(!(a.w>=6&&u.def.dkb)&&id!=='orb') dkCall(u,a.n); }
function dkRunAct(u,dt){ const c=u.act; c.t+=dt; const k=c.t/c.dur; while(u.act===c&&c.i<c.a.ev.length&&k>=c.a.ev[c.i][0]){ const f=c.a.ev[c.i][1]; c.i++; f(u); } if(u.act===c&&c.a.tick) c.a.tick(u,dt); if(u.act===c&&k>=1){ u.act=null; u.gcd=u.fiend?rnd(.5,1.1):u.reborn?(Math.random()<(u.phase>0?.45:.25)?.12:rnd(.5,1)):Math.max(.35,rnd(.8,1.3)-.25*(u.phase||0)); } }
function dkPick(u,T){ let best=null,tot=0; const near=G.allies.reduce((m,a)=>Math.min(m,Math.abs(a.x-u.x)-a.rad),1e9), L2=[]; for(const id in T){ const a=T[id]; if(!a.w||(u.scd[id]||0)>0||(a.ph||0)>(u.phase||0)||near>(a.near||640)||(a.ok&&!a.ok(u))) continue; L2.push([id,a.w]); tot+=a.w; } let r=Math.random()*tot; for(const [id,w] of L2){ r-=w; if(r<=0){ best=id; break; } } return best; }
function updDkBoss(u,dt){
 if(u.dead){ u.deadT+=dt; if(!SIM&&u.deadT<1.9&&FRAME%5===0) dkDeathFx(u); return; }
 if(!u.mini) G.bossT=(G.bossT||0)+dt; if(u.reb){ updRebirth(u,dt); return; } const T=u.T||DKA[u.def.dkb]; u.flash=Math.max(0,u.flash-dt*5); u.kbv=0;
 if(!u.scd){ u.scd={}; u.phase=0; u.gcd=1.6; for(const id in T) u.scd[id]=T[id].w>=6||id==='orb'?0:rnd(2,T[id].cd*.6); }
 for(const id in u.scd) if(u.scd[id]>0) u.scd[id]-=dt; if(u.expose>0) u.expose-=dt; if(u.inv>0) u.inv-=dt; if(u.gcd>0) u.gcd-=dt;
 if(u.shieldT>0){ u.shieldT-=dt; if(u.shield<=0){ u.shieldT=0; u.stagger=1.6; u.expose=1.6; if(!SIM){ dkFx({type:'call',u,txt:L('broken'),col:'#ffe27a',dur:2}); SFX.clang(); SFX.skVBoom(1); G.shake=12; } } else if(u.shieldT<=0){ u.shield=0; u.hp=Math.min(u.mhp,u.hp+u.mhp*.045); if(!SIM){ dkFx({type:'shard',x:u.x,y:u.y,r:90,col:DC.soul,dur:.7}); SFX.heal(); } } }
 // phase changes: a short untouchable moment, then a stronger boss
 const ph=u.def.phase.filter(p=>u.hp<=u.mhp*p).length; if(ph>u.phase){ u.phase=ph; if(u.act) u.act.cancel=true; u.act=null; u.stagger=0; u.shield=0; u.shieldT=0; u.inv=1.5; const id={cerb:'gate',morg:'meteor',varg:ph>1?'funeral':'tomb',azra:ph>1?'end':'judge',azrt:'last'}[u.def.dkb]; dkStart(u,id); if(!SIM){ G.dth.fx=G.dth.fx.filter(f=>!(f.type==='call'&&f.u===u)); setBanner(tx(u.def.name),L('phaseN',ph+1)+' · '+tx(DKA[u.def.dkb][id].n),1.7); if(G.dth.hy) G.banner=null; SFX.roar(); G.shake=18; G.flashS=.24; G.flashC=u.def.dkb==='cerb'?DC.hell:DC.soul; dkFx({type:'shard',x:u.x,y:u.y,r:190,col:u.def.dkb==='cerb'?DC.hell:DC.soul,dur:.9}); } return; }
 if(u.stagger>0){ u.stagger-=dt; u.moving=false; return; }
 if(u.act){ u.stun=0; u.moving=false; dkRunAct(u,dt); return; }
 if(u.stun>0){ u.stun-=dt; u.moving=false; return; }
 if(u.gcd<=0){ const id=dkPick(u,T); if(id){ dkStart(u,id); return; } }
 const tgt=findTarget(u); if(tgt){ const dy=tgt.y-u.y; if(Math.abs(dy)>24){ u.y+=Math.sign(dy)*Math.min(Math.abs(dy),u.spd*.7*dt); u.moving=true; u.walkPh+=dt*5; } else u.moving=false; }
 else { u.x+=u.dir*u.spd*dt; u.dist+=u.spd*dt; u.walkPh+=dt*u.spd*.11; u.moving=true; }
 u.y=clamp(u.y,LANE_TOP+8,LANE_BOT);
}
// damage taken by a death boss (called from damage(): d is the final number)
function dkHurt(f,d){
 if(f.inv>0) return 0; if(f.expose>0) d*=1.5; if(f.act&&f.act.took!=null) f.act.took+=d;
 if(f.shield>0){ f.shield-=d; d*=.15; } return d;
}

/* ================= the Death Archfiend: update ================= */
// stages 5, 10 … 40. He looks for the prince and nobody else. Strength follows the prince before Transcendence, so investing always helps.
const FIEND_HP=1.18*1.5, FIEND_DMG=.92*1.3, FIEND_STEP=1.045;
function fiendMul(s){ return Math.pow(FIEND_STEP,Math.max(0,Math.floor((s-5)/5))); }
function spawnFiend(){
 const P=G.prince, m=fiendMul(G.s), u=makeUnit(FIEND,1,WORLD,(LANE_TOP+LANE_BOT)/2), ch=G.si.ch;
 Object.assign(u,{hp:Math.round(P.mhp0*m*FIEND_HP),mhp:Math.round(P.mhp0*m*FIEND_HP),dmg:P.dmg0*m*FIEND_DMG,rival:true,fiend:true,swing:null,lastSwing:-1,spd:138,dir:-1,baseDef:FIEND,phase:Math.min(2,ch),scd:{},gcd:1.2});
 for(const id in DKA.fiend) u.scd[id]=rnd(1.5,DKA.fiend[id].cd*.6); G.units.push(u); G.rival=u; G.rivals++;
 if(!SIM){ setBanner(L('fiendName'),L('fiendSub'),3.2); G.shake=16; SFX.roar(); SFX.horn(); dkFx({type:'portal',x:u.x-20,y:u.y+4,dur:1.8,s:1.1}); dkFx({type:'judge',x:u.x-20,y:u.y,r:70,col:DC.mag,dur:.9}); G.flashS=.2; G.flashC=DC.mag; }
}
function updFiend(u,dt){
 if(u.dead){ u.deadT+=dt; if(!SIM&&u.deadT<1.4&&FRAME%6===0) dkDeathFx(u); return; }
 G.fiendT=(G.fiendT||0)+dt; u.flash=Math.max(0,u.flash-dt*5); if(u.inv>0) u.inv-=dt; if(u.gcd>0) u.gcd-=dt; for(const id in u.scd) if(u.scd[id]>0) u.scd[id]-=dt*(u.rage?1.35:1);
 if(!u.rage&&u.hp<u.mhp*.4){ u.rage=true; u.gcd=0; if(!SIM){ dkFx({type:'call',u,txt:L('fiendRage'),col:DC.mag2,dur:2}); dkFx({type:'shard',x:u.x,y:u.y,r:110,col:DC.mag,dur:.8}); SFX.roar(); G.shake=12; } }
 if(u.kbv){ if(!u.act){ u.x+=u.kbv*dt*.4; } u.kbv*=Math.pow(.002,dt); if(Math.abs(u.kbv)<4) u.kbv=0; }
 if(u.stun>0){ if(u.act&&(u.act.id==='step'||u.act.id==='doom'||u.stun<.45)) u.stun=0; else { if(u.act){ u.act.cancel=true; u.act=null; if(!SIM) addText(u.x,u.y-110,L('broken'),'#ffe27a',18); } u.stun-=dt; u.moving=false; u.swing=null; return; } }
 if(u.act){ u.moving=false; dkRunAct(u,dt); u.x=clamp(u.x,60,WORLD); return; }
 if(u.swing){ const sw=u.swing; sw.t+=dt/(sw.d.dur*1.15); if(!sw.done&&sw.t>=sw.d.hitAt){ sw.done=true; fiendHit(u,sw.d); } if(sw.t>=1) u.swing=null; }
 if(!u.swing&&u.gcd<=0){ const id=dkPick(u,DKA.fiend); if(id){ dkFace(u); dkStart(u,id); return; } }
 let t=G.prince.dead?null:G.prince; if(!t){ let bd=1e9; for(const a of G.allies){ const d=Math.abs(a.x-u.x)+Math.abs(a.y-u.y); if(d<bd){ bd=d; t=a; } } }
 if(!u.swing) for(const a of [t,...G.allies]) if(a&&!a.dead&&Math.abs(a.x-u.x)<74+a.rad&&Math.abs(a.y-u.y)<30){ u.dir=a.x<u.x?-1:1; startRivalSwing(u); break; }
 const tx0=t?t.x+(t.x>u.x?-50:50):Math.max(160,G.prince.x), ty0=t?t.y:490, dx=tx0-u.x, dy=ty0-u.y, l=Math.hypot(dx,dy), sp=u.spd*(u.swing?.3:1)*(u.rage?1.12:1);
 if(l>6){ u.x+=dx/l*sp*dt; u.y+=dy/l*sp*.68*dt; u.moving=true; u.walkPh+=dt*10; if(!u.swing&&Math.abs(dx)>4) u.dir=dx>0?1:-1; } else u.moving=false;
 u.x=clamp(u.x,60,WORLD); u.y=clamp(u.y,LANE_TOP,LANE_BOT);
}
function fiendHit(u,d){ let n=0; for(const e of G.allies.slice()){ const dx=(e.x-u.x)*u.dir, R=d.reach+16; if(!(d.both?Math.abs(e.x-u.x)<=R+e.rad:(dx>=-12&&dx<=R+e.rad))||Math.abs(e.y-u.y)>d.depth+e.rad*.35+(e.fly?14:0)) continue; damage(u,e,u.dmg*d.m,{kb:d.kb,stun:d.stun,crit:Math.random()<.12,col:DC.mag2}); n++; } if(!SIM&&n){ SFX.hit(d.m>1.2); G.shake=Math.max(G.shake,4); } }

/* ================= drawing: bosses & Archfiend ================= */
function dkDrawEntity(g,u){
 const def=u.def, s=bodyScale(def)*depthScale(u.y)*WS; if(u.hide) return; let k=null,t=0; if(u.swing){ k=u.swing.d.k; t=u.swing.t; } const p=poseOf(k,t,def.look.wpn,null), h=hgt(def)*depthScale(u.y);
 g.save(); g.translate(u.x,u.y); if(u.dead){ const q=u.deadT/(def.dkb?2.5:1.6); g.globalAlpha=Math.max(0,1-q); g.translate(Math.sin(u.deadT*50)*3*(1-q),q*h*.24); g.rotate(-u.dir*q*.1); }
 if(u.inv>0&&u.inv<5&&Math.floor(u.inv*14)%2) g.globalAlpha*=.72; g.scale(u.dir*s,s); const bo={time:G.t,enemy:true,dist:u.dist,u};
 if(u.reb&&!def.look.tw){ const q=Math.min(1,u.reb.t/1.2); g.scale(1+.04*Math.sin(G.t*40)*q,1-.12*q); }
 drawBody(g,def,p,u.walkPh,u.moving,bo);
 if(u.fiend&&u.swing) drawTrailF(g,k,t,u.swing.d.hitAt);
 g.restore(); if(u.dead) return;
 if(u.flash>.3){ g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,u.x,u.y-h*.5,h*.34,def.dkb==='cerb'?DC.hell2:DC.soul2,.3*u.flash); g.restore(); }
 if(u.shield>0){ const c=G.t*2, r=h*.62; g.save(); g.translate(u.x,u.y-h*.48); g.globalCompositeOperation='lighter'; drawGlowA(g,0,0,r*1.1,DC.soul,.4); g.strokeStyle='rgba(225,190,255,.85)'; g.lineWidth=3; for(let i=0;i<3;i++){ g.beginPath(); for(let j=0;j<=8;j++){ const a=c*(i%2?-.4:.4)+i*.5+j*TAU/8; g.lineTo(Math.cos(a)*r*(1-.06*i),Math.sin(a)*r*(1-.06*i)); } g.globalAlpha=.8-.2*i; g.stroke(); } g.globalAlpha=1; g.restore(); g.fillStyle='rgba(0,0,0,.6)'; g.fillRect(u.x-51,u.y+12,102,7); g.fillStyle='#dcb0ff'; g.fillRect(u.x-50,u.y+13,100*u.shield/u.shieldM,5); }
 if(u.stagger>0||u.stun>0){ g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<4;i++){ const a=G.t*5+i*1.57; drawStar4(g,u.x+Math.cos(a)*30,u.y-h-6+Math.sin(a)*8,9,.95,'#ffe27a'); } g.restore(); }
 if(u.mini){ const w=96, y=Math.max(196,u.y-h-12); g.fillStyle='rgba(0,0,0,.7)'; g.fillRect(u.x-w/2-1,y-1,w+2,9); g.fillStyle='#ff5a80'; g.fillRect(u.x-w/2,y,w*Math.max(0,u.hp)/u.mhp,7); g.font='14px '+FONT; g.textAlign='center'; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.85)'; g.strokeText(tx(def.name),u.x,y-6); g.fillStyle='#ffc4d2'; g.fillText(tx(def.name),u.x,y-6); }
 if(u.fiend){ const w=78, y=u.y-h-10; g.save(); g.strokeStyle=`rgba(255,74,208,${(.45+.3*Math.sin(G.t*6)).toFixed(2)})`; g.lineWidth=2.5; g.beginPath(); g.ellipse(u.x,u.y,38,11,0,0,TAU); g.stroke(); g.fillStyle='rgba(0,0,0,.7)'; g.fillRect(u.x-w/2-1,y-1,w+2,8); g.fillStyle='#ff4ad0'; g.fillRect(u.x-w/2,y,w*Math.max(0,u.hp)/u.mhp,6); g.font='14px '+FONT; g.textAlign='center'; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.85)'; g.strokeText(L('fiendName'),u.x,y-6); g.fillStyle='#ffb8f0'; g.fillText(L('fiendName'),u.x,y-6); g.restore(); }
}
function drawTrailF(g,k,t,hitAt){ if(t<.3||t>hitAt+.2) return; const pts=[], tb=Math.min(t,hitAt+.08), ta=Math.max(.3,tb-.26); for(let i=0;i<=9;i++){ const q=poseOf(k,ta+(tb-ta)*i/9,'royal'), a=q.a, hx=9+Math.cos(a)*19+q.ext, hy=-65+Math.sin(a)*19, wa=a*.55-.45; let x=hx+Math.cos(wa)*62, y=hy+Math.sin(wa)*62; if(q.spin) x*=Math.cos(q.spin); pts.push([x+q.lean,y+q.dy,hx+Math.cos(wa)*26,hy+Math.sin(wa)*26]); }
 const f=t>hitAt+.08?1-(t-hitAt-.08)/.12:1; g.save(); g.globalCompositeOperation='lighter'; for(let i=1;i<pts.length;i++){ const A=pts[i-1],B=pts[i]; poly(g,[A[0],A[1],B[0],B[1],B[2],B[3],A[2],A[3]],rgba(DC.mag,.5*i/9*f)); } g.lineCap='round'; for(let i=1;i<pts.length;i++){ g.strokeStyle=`rgba(255,225,250,${(.9*i/9*f).toFixed(2)})`; g.lineWidth=3*i/9; line(g,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]); } g.restore(); }
function dkDeathFx(u){ const h=hgt(u.def), c=u.fiend?DC.mag:u.def.dkb==='cerb'?DC.hell:u.def.look.tw?TW:DC.soul; dkFx({type:'soul',x:u.x+rnd(-50,50),y:u.y-rnd(10,h*.7),up:1,col:c,dur:1.3}); if(FRAME%15===0){ dkFx({type:'shard',x:u.x+rnd(-60,60),y:u.y-rnd(0,h*.5),r:rnd(40,90),col:c,dur:.6}); SFX.boom(); G.shake=Math.max(G.shake,9); } }

/* ================= drawing: telegraphs & effects ================= */
function dzDraw(g,z){
 if(z.show&&z.t<z.show) return; const k=Math.min(1,(z.t-(z.show||0))/(z.wait-(z.show||0))), c=z.col, pul=.65+.35*Math.sin(G.t*(8+10*k)), warn=c===DC.hell?'255,190,110':'255,150,235';
 g.save();
 if(z.k==='circ'){ g.translate(z.x,z.y); g.scale(1,1/DZR); g.fillStyle=`rgba(10,2,16,${(.34*Math.min(1,k*3)).toFixed(2)})`; g.beginPath(); g.arc(0,0,z.r,0,TAU); g.fill(); g.fillStyle=rgba(c,.2+.12*k); g.fill(); g.fillStyle=rgba(c,.3); g.beginPath(); g.arc(0,0,z.r*k,0,TAU); g.fill();
  g.globalCompositeOperation='lighter'; g.save(); g.rotate(G.t*(z.big?.5:.9)); const s=z.r/240; g.scale(s,s); g.globalAlpha=.35+.6*k; g.drawImage(sprDRune(c),-280,-280); g.restore(); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.strokeStyle=`rgba(${warn},${(.55+.4*pul).toFixed(2)})`; g.lineWidth=3.2; g.beginPath(); g.arc(0,0,z.r,0,TAU); g.stroke(); }
 else if(z.k==='lane'){ const w=z.x1-z.x0; g.fillStyle='rgba(10,2,16,.3)'; g.fillRect(z.x0,z.y-z.w/2,w,z.w); g.fillStyle=rgba(c,.16+.14*k); g.fillRect(z.x0,z.y-z.w/2,w,z.w); g.fillStyle=rgba(c,.26); const tall=z.w>w; if(tall) g.fillRect(z.x0,z.y-z.w/2*k,w,z.w*k); else if((z.dir||-1)<0) g.fillRect(z.x1-w*k,z.y-z.w/2,w*k,z.w); else g.fillRect(z.x0,z.y-z.w/2,w*k,z.w);
  if(!tall){ g.save(); g.beginPath(); g.rect(z.x0,z.y-z.w/2,w,z.w); g.clip(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba(c,.5); g.lineWidth=5; const d=z.dir||-1; for(let x=-60;x<w+60;x+=54){ const X=(d<0?z.x1-x-(G.t*170)%54:z.x0+x+(G.t*170)%54); g.beginPath(); g.moveTo(X,z.y-z.w*.36); g.lineTo(X+d*20,z.y); g.lineTo(X,z.y+z.w*.36); g.stroke(); } g.restore(); }
  g.strokeStyle=`rgba(${warn},${(.55+.4*pul).toFixed(2)})`; g.lineWidth=3; g.strokeRect(z.x0,z.y-z.w/2,w,z.w); }
 else if(z.k==='cone'){ const R=z.r, P=q=>{ g.beginPath(); g.moveTo(z.x,z.y-22); g.lineTo(z.x+z.dir*R*q,z.y-22-R*q*.36); g.lineTo(z.x+z.dir*R*q,z.y+22+R*q*.36); g.lineTo(z.x,z.y+22); g.closePath(); }; g.beginPath(); g.rect(z.x-R-20,LANE_TOP-16,2*R+40,LANE_BOT-LANE_TOP+34); g.clip(); P(1); g.fillStyle='rgba(16,2,4,.3)'; g.fill(); g.fillStyle=rgba(c,.2); g.fill(); g.strokeStyle=`rgba(${warn},${(.55+.4*pul).toFixed(2)})`; g.lineWidth=3; g.stroke(); P(k); g.fillStyle=rgba(c,.3); g.fill(); }
 else if(z.k==='all'||z.k==='front') dzDrawLord(g,z,k);
 else if(z.k==='field'){ const x0=G.camX-40, w=VW+80; g.beginPath(); g.rect(x0,LANE_TOP-18,w,LANE_BOT-LANE_TOP+36); for(const s of z.safe){ g.moveTo(s.x+s.r,s.y); g.ellipse(s.x,s.y,s.r,s.r/DZR,0,0,TAU,true); } g.fillStyle=`rgba(90,6,70,${(.28+.3*k).toFixed(2)})`; g.fill('evenodd'); g.fillStyle=`rgba(255,74,208,${(.12*pul+.14*k).toFixed(2)})`; g.fill('evenodd');
  for(const s of z.safe){ g.globalCompositeOperation='lighter'; drawGlowA(g,s.x,s.y-10,s.r*1.3,'#bff6ff',.32); g.globalCompositeOperation='source-over'; g.strokeStyle=`rgba(200,250,255,${(.7+.3*pul).toFixed(2)})`; g.lineWidth=4; g.beginPath(); g.ellipse(s.x,s.y,s.r,s.r/DZR,0,0,TAU); g.stroke(); g.setLineDash([10,8]); g.lineDashOffset=-G.t*40; g.lineWidth=2; g.beginPath(); g.ellipse(s.x,s.y,s.r*.82,s.r*.82/DZR,0,0,TAU); g.stroke(); g.setLineDash([]); g.font='bold 17px '+FONT; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='rgba(0,20,30,.85)'; g.strokeText(L('safe'),s.x,s.y+6); g.fillStyle='#eaffff'; g.fillText(L('safe'),s.x,s.y+6); } }
 g.restore();
}
// what a zone looks like when it goes off
function dzBoom(z){ if(z.fx==='ray'||z.fx==='gscythe'||z.fx==='rmet'||z.fx==='apoc') dzBoomLord(z); const c=z.col, big=z.big?1.25:1; const P=(n,x,y,r)=>{ for(let i=0;i<n;i++){ const a=Math.random()*TAU; addPart(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.2,rnd(4,24),Math.cos(a)*rnd(60,240),Math.sin(a)*rnd(20,80),rnd(90,300),rnd(.5,1),i%3?c:'#fff0ff',rnd(2,4.4),'ember'); } };
 switch(z.fx){
  case 'shard': case 'smash': dkFx({type:'shard',x:z.x,y:z.y,r:z.r,col:c,dur:.75}); addFx({type:'crack',x:z.x,y:z.y,dur:1.6,r:z.r}); addFx({type:'ring',x:z.x,y:z.y,r:z.r*1.25,col:c,dur:.5}); P(14,z.x,z.y,z.r); G.shake=Math.max(G.shake,z.big||z.fx==='smash'?12:7); SFX.boom(); break;
  case 'dmeteor': dkFx({type:'shard',x:z.x,y:z.y,r:z.r*1.05,col:c,dur:.7}); addFx({type:'crack',x:z.x,y:z.y,dur:1.6,r:z.r}); P(12,z.x,z.y,z.r); G.shake=Math.max(G.shake,8); SFX.boom(); break;
  case 'tomb': dkFx({type:'tomb',x:z.x,y:z.y,dur:2,s:.72}); dkFx({type:'shard',x:z.x,y:z.y,r:z.r*.8,col:c,dur:.5}); addFx({type:'crack',x:z.x,y:z.y,dur:2,r:z.r}); P(8,z.x,z.y,z.r); G.shake=Math.max(G.shake,8); SFX.boom(); break;
  case 'judge': case 'moonfall': dkFx({type:'judge',x:z.x,y:z.y,r:z.r*(z.big?.9:1),col:c,dur:z.big?1.15:.85}); dkFx({type:'shard',x:z.x,y:z.y,r:z.r,col:c,dur:.8}); P(18,z.x,z.y,z.r); G.shake=Math.max(G.shake,z.big?17:10); if(z.big||z.fx==='moonfall'){ G.flashS=Math.max(G.flashS||0,.16); G.flashC=c; } SFX.skVBoom(z.big?0:1); break;
  case 'roar': for(let i=0;i<3;i++) dkFx({type:'wave',x:z.x,y:z.y,r:z.r*(1+.12*i),col:i===1?'#ffd0a0':c,dur:.6+i*.12,wait:i*.09}); dkFx({type:'shard',x:z.x+(z.dir||-1)*60,y:z.y,r:120,col:c,dur:.7}); P(26,z.x,z.y,z.r); G.shake=Math.max(G.shake,17); G.flashS=.2; G.flashC=c; SFX.roar(); SFX.boom(); break;
  case 'jet': dkFx({type:'jet',u:z.src,dir:z.dir,r:z.r,col:c,dur:1.45}); G.shake=Math.max(G.shake,9); G.flashS=.18; G.flashC=c; SFX.fire(); SFX.roar(); break;
  case 'spikes': for(let i=0;i<6;i++){ const w=(z.x1-z.x0)/6; dkFx({type:'shard',x:z.dir<0?z.x1-w*(i+.5):z.x0+w*(i+.5),y:z.y+(i%2?8:-6),r:46+i*5,col:c,dur:.6,wait:i*.06}); } addFx({type:'crack',x:(z.x0+z.x1)/2,y:z.y,dur:2,r:180}); G.shake=Math.max(G.shake,17); SFX.skVBoom(0); break;
  case 'pillars': for(let i=0;i<3;i++) dkFx({type:'shard',x:(z.x0+z.x1)/2+(i-1)*14,y:LANE_TOP+26+i*66,r:54,col:c,dur:.8,wait:i*.05}); dkFx({type:'tomb',x:(z.x0+z.x1)/2,y:LANE_TOP+40,dur:1.5,s:.8}); G.shake=Math.max(G.shake,11); SFX.boom(); break;
  case 'beam': dkFx({type:'beam',x0:z.x0,x1:z.x1,y:z.y,w:z.w,col:c,dur:.7}); G.shake=Math.max(G.shake,13); G.flashS=.16; G.flashC=c; SFX.skVBoom(0); break;
  case 'bind': case 'cage': dkFx({type:'shard',x:z.x,y:z.y,r:z.r*.8,col:c,dur:.5}); SFX.clang(); break;
  case 'hands': { for(let i=0;i<16;i++){ const a=i*TAU/16+rnd(-.1,.1), q=i%2?.9:.5; dkFx({type:'hand',x:z.x+Math.cos(a)*z.r*q,y:z.y+Math.sin(a)*z.r*q/DZR,col:c,dur:1.25,wait:i%4*.04,dir:i%2?1:-1}); } addFx({type:'ring',x:z.x,y:z.y,r:z.r,col:c,dur:.6}); G.shake=Math.max(G.shake,9); SFX.boom(); break; }
  case 'doom': for(let i=0;i<14;i++){ const a=i*TAU/14; dkFx({type:'shard',x:z.x+Math.cos(a)*z.r*.72,y:z.y+Math.sin(a)*z.r*.72/DZR,r:52,col:c,dur:.6,wait:(i%3)*.03}); } dkFx({type:'wave',x:z.x,y:z.y,r:z.r*1.1,col:c,dur:.6}); G.shake=Math.max(G.shake,15); G.flashS=Math.max(G.flashS||0,.15); G.flashC=c; SFX.skVBoom(0); break;
  case 'field': for(let i=0;i<9;i++){ const x=G.camX+60+i*(VW-120)/8+rnd(-20,20), y=rnd(LANE_TOP+10,LANE_BOT-6); if(Math.abs(x-z.x)<120||z.safe.some(q=>Math.abs(q.x-x)<q.r+34&&Math.abs(q.y-y)<q.r)) continue; dkFx({type:'judge',x,y,r:56,col:c,dur:.75,wait:rnd(0,.16)}); } G.shake=20; G.flashS=.34; G.flashC=c; SFX.skVBoom(0); SFX.roar(); break;
 } }
function dkDrawGround(g){
 const D=G&&G.dth; if(!D||(!D.z.length&&!D.fx.length&&!D.wells.length)) return;
 g.save(); g.beginPath(); g.rect(G.camX-60,LANE_TOP-60,VW+120,VH-LANE_TOP+60); g.clip(); for(const z of D.z){ dzDraw(g,z); if(z.neon&&!(z.show&&z.t<z.show)) dzNeon(g,z,Math.min(1,(z.t-(z.show||0))/(z.wait-(z.show||0)))); } g.restore();
 for(const w of D.wells){ const a=Math.min(1,w.t/.3), k=(w.t*1.4)%1; g.save(); g.translate(w.x,w.y); g.scale(1,1/DZR); g.fillStyle='rgba(10,2,20,.35)'; g.beginPath(); g.arc(0,0,w.r,0,TAU); g.fill(); g.globalCompositeOperation='lighter'; g.globalAlpha=.55*a; g.rotate(-G.t*2.4); const s=w.r/240; g.scale(s,s); g.drawImage(sprDRune(DC.soul),-280,-280); g.restore(); g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<3;i++){ const q=(k+i/3)%1, r=w.r*(1-q); g.strokeStyle=rgba(DC.soul2,.5*q); g.lineWidth=3; g.beginPath(); g.ellipse(w.x,w.y,r,r/DZR,0,0,TAU); g.stroke(); } g.restore(); }
 for(const f of D.fx){ if(f.wait&&f.t<f.wait) continue; if(f.type==='greaper') dkLordFx(g,f,false); else if(f.type==='burn'){ const k=f.t/f.dur; dkFlames(g,f.x,f.y,26,70,f.col,G.t*1.3+f.x,5,1-k); }
  else if(f.type==='wave'){ const k=(f.t-(f.wait||0))/(f.dur-(f.wait||0)), r=f.r*(.15+.95*Math.sqrt(k)); g.save(); g.globalCompositeOperation='lighter'; g.strokeStyle=rgba(f.col.length===7?f.col:'#ffffff',.9*(1-k)); g.lineWidth=16*(1-k)+2; g.beginPath(); g.ellipse(f.x,f.y,r,r/DZR,0,0,TAU); g.stroke(); g.strokeStyle=`rgba(255,245,255,${(.8*(1-k)).toFixed(2)})`; g.lineWidth=4*(1-k)+1; g.stroke(); g.restore(); } }
}
function dkDrawAir(g){
 const D=G&&G.dth; if(!D) return; const P=G.prince; dkDrawLord(g);
 // things still falling
 for(const z of D.z){ const left=z.wait-z.t; if(z.fx==='dmeteor'&&left<.62){ const q=left/.62, s=.5+.02*z.r/10; g.save(); g.globalCompositeOperation='lighter'; skSpr(g,sprDMeteor(z.col),z.x+q*250,z.y-8-q*470,70,310,s*1.05,s*1.05,Math.min(1,(1-q)*4)); g.restore(); }
  else if(z.fx==='rmet'&&left<.75){ const q=left/.75, s=z.r/62; g.save(); g.globalCompositeOperation='lighter'; skSpr(g,sprDMeteor(z.col),z.x+q*330,z.y-6-q*560,70,310,s,s,Math.min(1,(1-q)*5)); g.restore(); }
  else if(z.fx==='tomb'&&left<.5){ const q=left/.5; skSpr(g,sprTomb(),z.x,z.y-q*q*560,60,150,.72,.72,1,q*.3); }
  else if(z.fx==='moonfall'){ const k=Math.min(1,z.t/.5), s=.62*k*(1+.04*Math.sin(G.t*8)), y=z.y-300; g.save(); skSpr(g,sprMoon(),z.x,y,120,120,s,s,k,G.t*.4); g.globalCompositeOperation='lighter'; g.strokeStyle=`rgba(210,150,255,${(.35+.4*z.t/z.wait).toFixed(2)})`; g.lineWidth=2+6*z.t/z.wait; line(g,z.x,y+40,z.x,z.y); g.restore(); } }
 for(const w of D.wells){ const s=.5*Math.min(1,w.t/.25)*(1+.08*Math.sin(G.t*14)); g.save(); skSpr(g,sprMoon(),w.x,w.y-62,120,120,s,s,1,-G.t*3); g.restore(); }
 for(const w of D.waves){ const s=depthScale(w.y)*.62, a=w.d>340?Math.max(0,(440-w.d)/100):1; g.save(); skSpr(g,sprDCres(DC.mag),w.x,w.y-56,190,190,w.dir*s,s,a,(w.n-1)*.12*w.dir); g.restore(); }
 g.save(); g.globalCompositeOperation='lighter';
 for(const f of D.fx){ const w=f.wait||0; if(f.t<w) continue; const k=(f.t-w)/(f.dur-w);
  if(f.type==='shard'){ const s=f.r/118*(.5+.55*Math.sqrt(k)); skSpr(g,sprShard(f.col),f.x,f.y+4,200,280,s,s*(1+.12*k),Math.pow(1-k,.85)); }
  else if(f.type==='judge'){ const s=f.r/112, a=k<.12?k/.12:Math.pow(1-(k-.12)/.88,.8); skSpr(g,sprJudge(f.col),f.x,f.y+4,160,740,s*(1.15-.45*k),Math.max(.62,s*.72),a); }
  else if(f.type==='claw'){ const s=f.s*(.7+.4*Math.sqrt(k)); skSpr(g,sprClaw(f.col),f.x,f.y,130,110,f.dir*s,s,Math.pow(1-k,.7),f.rot*f.dir); }
  else if(f.type==='reap'){ const q=Math.sqrt(k), s=(f.n===2?1.25:1.02)*(.75+.35*q); skSpr(g,sprDCres(f.col||DC.soul),f.x+f.dir*(26+40*q),f.y+(f.n===1?10:0),190,190,f.dir*s,s*(f.n===1?.62:.9),Math.pow(1-k,.8),f.dir*(f.n===0?-.5+.9*q:f.n===2?.7-1.1*q:0)); }
  else if(f.type==='jet'){ const u=f.u; if(u.dead) continue; const gr=Math.min(1,k/.16), a=k>.78?(1-k)/.22:1, s=f.r/520*gr, sc=bodyScale(u.def)*depthScale(u.y)*WS; for(let i=0;i<2;i++) skSpr(g,sprJet(f.col,(Math.floor(G.t*16)+i)%2),u.x+f.dir*(80+48)*sc*.98,u.y-92*sc,20,150,f.dir*s,s*(.92+.1*Math.sin(G.t*30+i)),a*(i?.55:.95),f.dir*(.27+Math.sin(G.t*3)*.05)); drawGlowA(g,u.x+f.dir*(80+50)*sc,u.y-92*sc,58,'#ffd0a0',.9*a); }
  else if(f.type==='beam'){ const a=k<.15?k/.15:Math.pow(1-(k-.15)/.85,.8), h=f.w; const gr=g.createLinearGradient(0,f.y-h*.75-20,0,f.y+h/2); gr.addColorStop(0,rgba(f.col,0)); gr.addColorStop(.45,rgba(f.col,.75*a)); gr.addColorStop(.68,`rgba(255,250,255,${(.95*a).toFixed(2)})`); gr.addColorStop(1,rgba(f.col,.2*a)); g.fillStyle=gr; g.fillRect(f.x0,f.y-h*.75-20,f.x1-f.x0,h*1.25+20); for(let i=0;i<7;i++) skSpr(g,sprShard(f.col),f.x0+(f.x1-f.x0)*(i+.5)/7,f.y+h*.3,200,280,.3,.3,a*.7); }
  else if(f.type==='soul'){ const u=f.u, e=k*k*(3-2*k); let x=f.x,y=f.y; if(u){ x+=(u.x-f.x)*e; y+=(u.y-f.h-f.y)*e-Math.sin(k*Math.PI)*46; } else y-=k*170; skSpr(g,sprSoul(f.col||DC.soul),x+Math.sin(k*9+f.x)*6,y,40,50,.42*(1-.4*k*(u?1:0)),.42,Math.sin(Math.min(1,k*1.1)*Math.PI*.92+.1)); }
  else if(f.type==='portal'){ const s=(f.s||.8)*(k<.2?k/.2:k>.75?(1-k)/.25:1); g.globalCompositeOperation='source-over'; skSpr(g,sprPortal(),f.x,f.y,80,210,s*(1+.05*Math.sin(G.t*12)),s,1); g.globalCompositeOperation='lighter'; }
  else if(f.type==='moon'){ const u=f.u; if(u.dead) continue; const s=.95*Math.min(1,k*5)*(k>.88?(1-k)/.12:1)*(1+.03*Math.sin(G.t*9)); g.globalCompositeOperation='source-over'; skSpr(g,sprMoon(),u.x,u.y-hgt(u.def)-118,120,120,s,s,1,G.t*.5); g.globalCompositeOperation='lighter'; }
  else if(f.type==='hand'){ const r=k<.16?k/.16:k>.72?(1-k)/.28:1, s=.44*depthScale(f.y); g.globalCompositeOperation='source-over'; g.save(); g.beginPath(); g.rect(f.x-60,f.y-120,120,124); g.clip(); skSpr(g,sprHand(f.col),f.x,f.y+(1-r)*72,50,160,f.dir*s,s,1,Math.sin(G.t*7+f.x)*.08); g.restore(); g.globalCompositeOperation='lighter'; }
  else if(f.type==='tomb'){ g.globalCompositeOperation='source-over'; skSpr(g,sprTomb(),f.x,f.y+2,60,150,f.s,f.s,k>.7?(1-k)/.3:1,(Math.floor(f.x)%7-3)*.04); g.globalCompositeOperation='lighter'; } }
 g.restore();
 // the prince held fast: cage, chains or hands
 if(P.root>0&&!P.dead){ const s=depthScale(P.y); if(P.rootK==='cage') skSpr(g,sprCage(),P.x,P.y+14,110,300,.5*s,.42*s,Math.min(1,P.root*4)); else if(P.rootK==='hand') for(const d of [-1,1]) skSpr(g,sprHand(DC.mag),P.x+d*15,P.y+8,50,160,d*.36*s,.36*s,Math.min(1,P.root*4),d*-.18);
  else { g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,P.x,P.y-28,44,'#ff5ac8',.4); g.restore(); for(const d of [-1,1]) for(const y of [-50,-26]) chainL(g,P.x+d*46,P.y+6,P.x-d*8,P.y+y,3,'#c98aff',3.4); }
  g.font='14px '+FONT; g.textAlign='center'; g.lineWidth=3; g.strokeStyle='rgba(0,0,0,.85)'; const T=L('rooted'); g.strokeText(T,P.x,P.y+34); g.fillStyle='#ffd0f4'; g.fillText(T,P.x,P.y+34); }
 for(const f of D.fx) if(f.type==='call'){ const u=f.u; if(u.dead) continue; const k=f.t/f.dur, a=k<.1?k/.1:k>.8?(1-k)/.2:1, y=Math.max(178,u.y-hgt(u.def)*depthScale(u.y)-(u.fiend?38:14))-k*8; g.save(); g.globalAlpha=a; g.font='22px '+FONT; g.textAlign='center'; const X=clamp(u.x,G.camX+140,G.camX+VW-140); g.lineWidth=5; g.lineJoin='round'; g.strokeStyle='rgba(20,4,30,.92)'; g.strokeText(f.txt,X,y); g.fillStyle=f.col||(u.fiend?'#ffb8f0':u.def.dkb==='cerb'?'#ffb08a':'#e6c8ff'); g.fillText(f.txt,X,y); g.restore(); }
 for(const e of G.units) if(e.bomb&&!e.dead){ g.save(); g.globalCompositeOperation='lighter'; drawGlowA(g,e.x,e.y-hgt(e.def)*.5,34+8*Math.sin(G.t*24),DC.soul,.75); g.restore(); }
}
function dkProj(g,pr,ang){   // projectiles of the Army of Death (called from drawProj at the projectile's place)
 if(pr.kind==='skull'){ const s=pr.aoe>40?.62:.44; g.save(); g.rotate(ang+Math.PI*.5); dkFlames(g,0,8*s,16*s,-90*s,DC.soul,pr.t*3,3,.9); g.restore(); g.save(); g.scale(pr.vx<0?-1:1,1); g.rotate(pr.t*5); g.drawImage(sprSkull(),-42*s,-44*s,84*s,84*s); g.restore(); }
 else if(pr.kind==='soularrow'){ g.rotate(ang); g.globalCompositeOperation='lighter'; const gr=g.createLinearGradient(-34,0,12,0); gr.addColorStop(0,'rgba(166,77,255,0)'); gr.addColorStop(1,'rgba(240,215,255,.95)'); poly(g,[-34,0,4,-3,14,0,4,3],gr); drawGlowA(g,8,0,9,DC.soul,.9); }
 else if(pr.kind==='headstone'){ g.rotate(pr.t*7); g.drawImage(sprTomb(),-15,-20,30,40); }
}
// draw the pictures this stage needs before the fighting starts
function dkPrebake(){ const t0=performance.now(), b=G.si.boss, k=b&&b.dkb; sprSoft(DC.soul); for(let i=0;i<3;i++) sprFlame(DC.soul,i); sprSkull(); sprShard(DC.soul);
 if(k==='cerb'){ for(let i=0;i<3;i++) sprFlame(DC.hell,i); sprShard(DC.hell); sprDRune(DC.hell); sprJet(DC.hell,0); sprJet(DC.hell,1); sprClaw(DC.hell); sprClaw(DC.soul); sprPortal(); }
 if(k==='morg'){ sprDMeteor(DC.soul); sprDRune(DC.soul); sprDRune('#ff5ac8'); sprJudge(DC.soul); sprPortal(); sprBrokenRing(); sprShard('#ff5ac8'); }
 if(k==='varg'){ sprMoon(); sprTomb(); sprDRune(DC.soul); sprSoul(DC.soul); }
 if(k==='azra'){ sprMoon(); sprCage(); sprJudge(DC.soul); sprJudge('#ff4ad0'); sprDRune(DC.soul); sprDRune('#ff5ac8'); sprDCres(DC.soul); sprPortal(); }
 if(G.s%5===0){ for(let i=0;i<3;i++) sprFlame(DC.mag,i); sprDCres(DC.mag); sprDRune(DC.mag); sprShard(DC.mag); sprPortal(); sprJudge(DC.mag); if(G.si.ch>0) sprHand(DC.mag); if(G.si.ch>1) sprMoon(); }
 for(const d of hostOf(G.dk)) if(d.id>=G.si.elo&&d.id<=G.si.ehi) portrait(d,48,40); if(b) portrait(b,48,40); if(G.s%5===0) portrait(FIEND,48,40); SKB.dkms=Math.round(performance.now()-t0); }
