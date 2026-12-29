// WANDERING PRINCE — data: units, motions, enemies, stages
'use strict';
const GAME_VER = '0.9.0';
let FONT = '"Gungsuh","GungSeo","궁서","궁서체","Batang","Times New Roman",serif';
// v0.1.5: battlefield cut to 2/5 (3400 -> 1360) and every unit marches 25% faster (UNIT_SPD)
const WORLD = 1360, TITLE_W = 3400, UNIT_SPD = 1.25, LANE_TOP = 400, LANE_BOT = 582, BASE_VW = 1280, VH = 720;
// VW = logical screen width. 1280 on 16:9; wider phones (e.g. 19.5:9) get a wider view instead of black side bars (set in fit())
let VW = BASE_VW;

/* Motion fields:
   n name, k anim kind, m dmg mult, hit: melee|cleave|around|proj|heal|cone,
   r radius, kb knockback, stun sec, p projectile {t,mode,spd,h,aoe,pierce,n,spread,sky},
   heal amount, col trail colour, w weight */
const UNITS = [
 {id:1,name:'Militia',role:'Levy Infantry',cost:30,hp:125,ar:0,dmg:12,as:1.0,rng:34,spd:54,cd:1.3,body:'human',sz:1,
  look:{skin:'#dcae84',arm:'#7a5b3c',trim:'#b8925a',cloth:'#5d4a36',helm:'cap',wpn:'sword',sh:'buckler'},
  st:[2,2,7],desc:'Farmhands with a blade and a buckler. Cheap, quick, and always the first to answer the horn.',
  mv:[{n:'Jab',k:'thrust',m:1},{n:'Hack',k:'slash',m:1.15,col:'#f3e6c8'},{n:'Buckler Shove',k:'bash',m:.7,kb:20}]},
 {id:2,name:'Slinger',role:'Skirmisher',cost:45,hp:82,ar:0,dmg:11,as:1.3,rng:220,spd:50,cd:1.8,body:'human',sz:.95,
  look:{skin:'#c99a70',arm:'#6c6a44',trim:'#8d8a5a',cloth:'#4b4a30',helm:'hood',wpn:'sling'},
  st:[2,1,6],desc:'Shepherd boys of the steppe. Their stones fly farther than any blade can reach.',
  mv:[{n:'Overhand Sling',k:'lob',m:1,hit:'proj',p:{t:'stone',mode:'arc',spd:420,h:60}},
      {n:'Skip Stone',k:'throw',m:.85,hit:'proj',p:{t:'stone',mode:'arc',spd:560,h:14}},
      {n:'Twin Stones',k:'lob',m:.6,hit:'proj',p:{t:'stone',mode:'arc',spd:420,h:70,n:2,spread:22}}]},
 {id:3,name:'Pikeman',role:'Anti-Cavalry',cost:60,hp:160,ar:.1,dmg:16,as:1.25,rng:62,spd:46,cd:2.2,body:'human',sz:1,tags:['anti'],
  look:{skin:'#d8a77c',arm:'#6f7a86',trim:'#a9b2bb',cloth:'#3b4a5a',helm:'kettle',wpn:'pike'},
  st:[3,3,5],desc:'A forest of ash-wood pikes. Beasts and riders break upon them (x1.75 vs beasts).',
  mv:[{n:'Long Thrust',k:'thrust',m:1},{n:'Pike Sweep',k:'slash',m:.8,hit:'cleave',r:42,col:'#c9d4de'},
      {n:'Set Pike',k:'thrust',m:1.45,stun:.3,kb:10}]},
 {id:4,name:'Shieldbearer',role:'Defense Specialist',cost:75,hp:360,ar:.35,dmg:9,as:1.2,rng:32,spd:40,cd:2.6,body:'human',sz:1.08,
  look:{skin:'#d4a27a',arm:'#5f6670',trim:'#c9a24a',cloth:'#2e3640',helm:'great',wpn:'mace',sh:'tower'},
  st:[2,7,5],desc:'Iron and oak. Behind the tower shield, the line does not bend.',
  mv:[{n:'Shield Bash',k:'bash',m:.8,kb:14,stun:.4},{n:'Guard Strike',k:'chop',m:1.05,col:'#d8d0b8'},
      {n:'Bulwark Push',k:'bash',m:.6,hit:'cleave',r:46,kb:42}]},
 {id:5,name:'Longbowman',role:'Long Range',cost:90,hp:100,ar:0,dmg:20,as:1.6,rng:340,spd:46,cd:2.8,body:'human',sz:1,
  look:{skin:'#d9ab80',arm:'#4f6040',trim:'#9a8a5a',cloth:'#3c4a30',helm:'hood',wpn:'bow'},
  st:[4,1,4],desc:'Yew bows taller than a man. They loose from beyond the reach of every foe.',
  mv:[{n:'Aimed Shot',k:'shoot',m:1.3,hit:'proj',p:{t:'arrow',mode:'arc',spd:640,h:30}},
      {n:'Volley',k:'shoot',m:.55,hit:'proj',p:{t:'arrow',mode:'arc',spd:600,h:55,n:3,spread:30}},
      {n:'High Arc',k:'shoot',m:.9,hit:'proj',p:{t:'arrow',mode:'arc',spd:380,h:150,aoe:32},aim:-.9}]},
 {id:6,name:'Axe Raider',role:'Berserker',cost:100,hp:230,ar:.1,dmg:24,as:.9,rng:36,spd:64,cd:3,body:'human',sz:1.06,
  look:{skin:'#e0b08a',arm:'#6a4030',trim:'#a07040',cloth:'#4a2a20',helm:'horned',wpn:'axe',cape:'#6a2c22'},
  st:[5,3,8],desc:'Northern raiders who fight bare-armed and laughing. Fast, brutal, reckless.',
  mv:[{n:'Cleave',k:'slash',m:1,hit:'cleave',r:40,col:'#ffd0a0'},{n:'Double Chop',k:'chop',m:1.3,col:'#ffe0c0'},
      {n:'Whirl',k:'spin',m:.8,hit:'around',r:56,col:'#ffc890'}]},
 {id:7,name:'Lancer',role:'Shock Cavalry',cost:130,hp:320,ar:.2,dmg:30,as:1.4,rng:50,spd:100,cd:4,body:'horse',sz:1,tags:['beast'],
  look:{skin:'#dcae84',arm:'#8a8f9a',trim:'#d8b860',cloth:'#2d3e6a',helm:'plume',wpn:'lance',sh:'kite',horse:'#e6dccb',mane:'#8a7a60',barding:'#2d3e6a'},
  st:[6,5,5],desc:'The last knights of the fallen realm. Their charge scatters whole ranks.',
  mv:[{n:'Lance Charge',k:'charge',m:1.5,kb:44,col:'#ffffff'},{n:'Trample',k:'rear',m:.8,hit:'around',r:44,stun:.35},
      {n:'Sabre Sweep',k:'slash',m:.9,hit:'cleave',r:40,col:'#e0e6f0'}]},
 {id:8,name:'Arbalest',role:'Piercing Ranged',cost:140,hp:150,ar:.15,dmg:34,as:2.0,rng:300,spd:42,cd:4,body:'human',sz:1,
  look:{skin:'#d6a47a',arm:'#555d66',trim:'#9aa0a8',cloth:'#3a3030',helm:'kettle',wpn:'xbow',sh:'pavise'},
  st:[6,3,3],desc:'Steel crossbows that punch through three ranks at once.',
  mv:[{n:'Piercing Bolt',k:'recoil',m:1,hit:'proj',p:{t:'bolt',mode:'line',spd:900,pierce:3}},
      {n:'Heavy Quarrel',k:'recoil',m:1.6,kb:20,hit:'proj',p:{t:'bolt',mode:'line',spd:760,pierce:1}},
      {n:'Quick Bolts',k:'recoil',m:.55,hit:'proj',p:{t:'bolt',mode:'line',spd:950,pierce:2,n:2,spread:10}}]},
 {id:9,name:'Sun Priestess',role:'Healer',cost:150,hp:140,ar:0,dmg:10,as:1.5,rng:240,spd:44,cd:5,body:'human',sz:1,tags:['heal'],
  look:{skin:'#e8c09a',arm:'#efe6cf',trim:'#e8c77a',cloth:'#d9cba8',helm:'veil',wpn:'staff',robe:1,glow:'#ffe9a0'},
  st:[2,2,5],desc:'Keepers of the old sun-rite. Her light closes wounds across the line.',
  mv:[{n:'Healing Light',k:'cast',hit:'heal',heal:36,r:250,col:'#ffe9a0'},
      {n:'Sunlance',k:'cast',m:1.4,hit:'proj',p:{t:'light',mode:'line',spd:700,pierce:1}},
      {n:'Halo Ward',k:'cast',m:.7,hit:'heal',heal:20,r:190,nova:62,col:'#fff2b8'}]},
 {id:10,name:'Ember Magus',role:'Area Magic',cost:170,hp:125,ar:0,dmg:26,as:2.1,rng:260,spd:42,cd:5,body:'human',sz:1,
  look:{skin:'#d9a780',arm:'#6a2a24',trim:'#e0803a',cloth:'#4a1c1c',helm:'hood',wpn:'staff',robe:1,glow:'#ff8a3a'},
  st:[7,1,3],desc:'A scholar of the burning books. Fire answers when he calls.',
  mv:[{n:'Fireball',k:'cast',m:1,hit:'proj',p:{t:'fire',mode:'arc',spd:480,h:40,aoe:52}},
      {n:'Flame Pillar',k:'cast',m:1.3,hit:'proj',p:{t:'fire',mode:'arc',spd:300,h:0,aoe:40,sky:1}},
      {n:'Ember Spray',k:'cast',m:.5,hit:'proj',p:{t:'fire',mode:'arc',spd:520,h:30,aoe:30,n:3,spread:46}}]},
 {id:11,name:'Stone Bastion',role:'Living Wall',cost:200,hp:980,ar:.45,dmg:28,as:2.2,rng:44,spd:42,cd:8,body:'golem',sz:1,tags:['big'],
  look:{stone:'#8a8274',dark:'#5a5448',glow:'#7fe3ff'},
  st:[5,10,3],desc:'A guardian carved from the old castle walls, woken by the prince.',
  mv:[{n:'Stone Fist',k:'chop',m:1,kb:30},{n:'Quake Slam',k:'slam',m:.8,hit:'around',r:84,stun:.55},
      {n:'Boulder Toss',k:'lob',m:.9,hit:'proj',p:{t:'boulder',mode:'arc',spd:340,h:70,aoe:44}}]},
 {id:12,name:'Ballista',role:'Siege Engine',cost:210,hp:270,ar:.3,dmg:60,as:3.2,rng:460,spd:34,cd:8,body:'machine',sz:1,tags:['siege'],
  look:{wood:'#7a5634',metal:'#8f949a',kind:'ballista'},
  st:[9,4,1],desc:'A giant crossbow on wheels. Its bolts skewer five foes in a row (x1.5 vs large).',
  mv:[{n:'Great Bolt',k:'recoil',m:1,hit:'proj',p:{t:'spear',mode:'line',spd:1000,pierce:5}},
      {n:'Scatter Bolts',k:'recoil',m:.45,hit:'proj',p:{t:'bolt',mode:'line',spd:900,pierce:2,n:3,spread:26}},
      {n:'Fire Bolt',k:'recoil',m:.9,hit:'proj',p:{t:'fire',mode:'arc',spd:620,h:40,aoe:62}}]},
 {id:13,name:'Gryphon Rider',role:'Mythic Skyknight',cost:240,hp:400,ar:.2,dmg:38,as:1.1,rng:46,spd:140,cd:9,body:'gryphon',sz:1,tags:['beast','fly'],
  look:{skin:'#dcae84',arm:'#c9a24a',trim:'#f0d890',cloth:'#2d3e6a',helm:'plume',wpn:'spear',fur:'#c69a5a',feather:'#f2ead8',wing:'#b8865a'},
  st:[7,5,10],desc:'Born of lion and eagle, ridden by the sky-wardens of the eastern peaks.',
  mv:[{n:'Dive Strike',k:'dive',m:1.4,col:'#fff6d8'},{n:'Talon Rake',k:'slash',m:1,hit:'cleave',r:42,col:'#ffe8b0'},
      {n:'Wind Gust',k:'flap',m:.5,hit:'around',r:72,kb:55,col:'#d8f0ff'}]},
 {id:14,name:'Minotaur',role:'Mythic Brute',cost:270,hp:1150,ar:.3,dmg:55,as:1.7,rng:52,spd:58,cd:11,body:'minotaur',sz:1,tags:['beast','big'],
  look:{fur:'#6a4430',dark:'#3e271c',horn:'#efe2c4',metal:'#9aa0a8',wpn:'labrys'},
  st:[8,8,5],desc:'Freed from the drowned labyrinth, it fights for the prince who broke its chains.',
  mv:[{n:'Horn Gore',k:'charge',m:1.3,kb:52},{n:'Labrys Sweep',k:'slash',m:1,hit:'cleave',r:62,col:'#ffd8a8'},
      {n:'War Bellow',k:'roar',m:.3,hit:'around',r:110,stun:1.2,col:'#ffcf80'}]},
 {id:15,name:'Aurelian Dragon',role:'Legend',cost:300,hp:1600,ar:.35,dmg:70,as:2.4,rng:200,spd:48,cd:16,body:'dragon',sz:1,tags:['big','fly'],
  look:{scale:'#d9a640',belly:'#f6e2a0',wing:'#b0742a',glow:'#ffb040',eye:'#fff'},
  st:[10,9,4],desc:'The last sun-dragon. It sleeps beneath the old throne and wakes for a true king.',
  mv:[{n:'Solar Breath',k:'breath',m:1,hit:'cone',r:200,col:'#ffb040'},{n:'Tail Sweep',k:'tail',m:.8,hit:'around',r:96,kb:60},
      {n:'Sky Meteor',k:'roar',m:1.6,hit:'proj',p:{t:'meteor',mode:'arc',spd:420,h:0,aoe:84,sky:1}}]},
];

const ENEMIES = [
 {id:1,name:'Ash Goblin',role:'Swarm',cost:30,hp:115,ar:0,dmg:11,as:1.0,rng:32,spd:58,body:'human',sz:.85,
  look:{skin:'#7f9a5a',arm:'#4a3a2a',trim:'#6a5a3a',cloth:'#3a2e22',helm:'none',ears:1,wpn:'blade'},
  desc:'Grey-green scavengers that pour from the ash pits in endless numbers.',
  mv:[{n:'Stab',k:'thrust',m:1},{n:'Slash',k:'slash',m:1.1,col:'#c0d090'},{n:'Bite',k:'bash',m:.8}]},
 {id:2,name:'Goblin Slinger',role:'Skirmisher',cost:45,hp:76,ar:0,dmg:10,as:1.3,rng:210,spd:52,body:'human',sz:.85,
  look:{skin:'#7f9a5a',arm:'#4a4030',trim:'#6a5a3a',cloth:'#3a2e22',helm:'hood',ears:1,wpn:'sling'},
  desc:'They sling rusted iron and broken teeth.',
  mv:[{n:'Sling',k:'lob',m:1,hit:'proj',p:{t:'stone',mode:'arc',spd:420,h:60}},{n:'Fling',k:'throw',m:.85,hit:'proj',p:{t:'stone',mode:'arc',spd:560,h:14}},{n:'Scatter',k:'lob',m:.6,hit:'proj',p:{t:'stone',mode:'arc',spd:420,h:70,n:2,spread:22}}]},
 {id:3,name:'Bone Spearman',role:'Undead Pike',cost:60,hp:150,ar:.1,dmg:15,as:1.25,rng:58,spd:46,body:'human',sz:1,
  look:{skin:'#d8d0b8',arm:'#4a4440',trim:'#7a6a50',cloth:'#2a2420',helm:'cap',skel:1,wpn:'spear'},
  desc:'The fallen soldiers of a forgotten war, raised by ash-sorcery.',
  mv:[{n:'Thrust',k:'thrust',m:1},{n:'Sweep',k:'slash',m:.8,hit:'cleave',r:40},{n:'Lunge',k:'thrust',m:1.35}]},
 {id:4,name:'Orc Shieldbrute',role:'Tank',cost:80,hp:340,ar:.3,dmg:10,as:1.2,rng:32,spd:40,body:'human',sz:1.15,
  look:{skin:'#5f7a4a',arm:'#3e3a36',trim:'#8a3a2a',cloth:'#2a2220',helm:'cap',tusk:1,wpn:'club',sh:'tower'},
  desc:'A wall of hide and rusted iron.',
  mv:[{n:'Bash',k:'bash',m:.8,kb:14,stun:.3},{n:'Club',k:'chop',m:1.05},{n:'Shove',k:'bash',m:.6,hit:'cleave',r:44,kb:36}]},
 {id:5,name:'Bone Archer',role:'Long Range',cost:90,hp:92,ar:0,dmg:19,as:1.6,rng:320,spd:46,body:'human',sz:1,
  look:{skin:'#d8d0b8',arm:'#3a3430',trim:'#6a5a40',cloth:'#2a2420',helm:'hood',skel:1,wpn:'bow'},
  desc:'Empty eyes, steady hands.',
  mv:[{n:'Shot',k:'shoot',m:1.3,hit:'proj',p:{t:'arrow',mode:'arc',spd:640,h:30}},{n:'Volley',k:'shoot',m:.55,hit:'proj',p:{t:'arrow',mode:'arc',spd:600,h:55,n:3,spread:30}},{n:'Arc',k:'shoot',m:.9,hit:'proj',p:{t:'arrow',mode:'arc',spd:380,h:150,aoe:32},aim:-.9}]},
 {id:6,name:'Orc Ravager',role:'Berserker',cost:100,hp:240,ar:.1,dmg:23,as:.95,rng:36,spd:62,body:'human',sz:1.15,
  look:{skin:'#5f7a4a',arm:'#5a2a20',trim:'#8a3a2a',cloth:'#2a1a16',helm:'none',ears:1,tusk:1,wpn:'axe',cape:'#3a1a14'},
  desc:'It does not stop until something breaks.',
  mv:[{n:'Cleave',k:'slash',m:1,hit:'cleave',r:40,col:'#ff9a7a'},{n:'Chop',k:'chop',m:1.3},{n:'Frenzy',k:'spin',m:.8,hit:'around',r:56,col:'#ff8a6a'}]},
 {id:7,name:'Warg Rider',role:'Wolf Cavalry',cost:130,hp:310,ar:.15,dmg:29,as:1.3,rng:48,spd:104,body:'warg',sz:1,tags:['beast'],
  look:{skin:'#7f9a5a',arm:'#4a3a2a',trim:'#6a5a3a',cloth:'#3a2e22',helm:'none',ears:1,wpn:'spear',fur:'#4a4440',dark:'#2a2624'},
  desc:'Goblins riding wolves the size of horses.',
  mv:[{n:'Pounce',k:'charge',m:1.4,kb:36},{n:'Maul',k:'rear',m:.8,hit:'around',r:42,stun:.3},{n:'Spear',k:'thrust',m:.9}]},
 {id:8,name:'Hex Shaman',role:'Curse Caster',cost:150,hp:130,ar:0,dmg:22,as:2.0,rng:250,spd:42,body:'human',sz:.9,
  look:{skin:'#7f9a5a',arm:'#3a2a4a',trim:'#9a6ad0',cloth:'#2a1a3a',helm:'hood',ears:1,wpn:'staff',robe:1,glow:'#c080ff'},
  desc:'Whispers in a dead tongue. Its orbs rot flesh.',
  mv:[{n:'Hex Orb',k:'cast',m:1,hit:'proj',p:{t:'hex',mode:'arc',spd:420,h:40,aoe:46}},{n:'Rot Pillar',k:'cast',m:1.2,hit:'proj',p:{t:'hex',mode:'arc',spd:300,h:0,aoe:38,sky:1}},{n:'Dark Mend',k:'cast',hit:'heal',heal:28,r:150,col:'#c080ff'}]},
 {id:9,name:'Cave Troll',role:'Brute Tank',cost:200,hp:950,ar:.4,dmg:28,as:2.2,rng:46,spd:28,body:'golem',sz:1,tags:['big'],
  look:{stone:'#6f7a64',dark:'#4a5244',glow:null,troll:1},
  desc:'Slow, stupid and nearly unkillable.',
  mv:[{n:'Fist',k:'chop',m:1,kb:30},{n:'Stomp',k:'slam',m:.8,hit:'around',r:80,stun:.5},{n:'Rock Throw',k:'lob',m:.9,hit:'proj',p:{t:'boulder',mode:'arc',spd:340,h:70,aoe:42}}]},
 {id:10,name:'Siege Catapult',role:'Siege Engine',cost:210,hp:260,ar:.3,dmg:52,as:3.2,rng:440,spd:28,body:'machine',sz:1,tags:['siege'],
  look:{wood:'#4a3426',metal:'#5a5450',kind:'catapult'},
  desc:'Hurls burning stones over the battle line.',
  mv:[{n:'Boulder',k:'lob',m:1,hit:'proj',p:{t:'boulder',mode:'arc',spd:420,h:160,aoe:58}},{n:'Fire Pot',k:'lob',m:.8,hit:'proj',p:{t:'fire',mode:'arc',spd:420,h:160,aoe:70}},{n:'Scatter Shot',k:'lob',m:.4,hit:'proj',p:{t:'stone',mode:'arc',spd:400,h:140,n:4,spread:50,aoe:20}}]},
 {id:11,name:'Ash Wraith',role:'Flying Specter',cost:240,hp:390,ar:.2,dmg:36,as:1.1,rng:46,spd:100,body:'wraith',sz:1,tags:['fly'],
  look:{robe:'#2a2a34',glow:'#ff6a4a',wpn:'scythe'},
  desc:'A shade of ash and hunger with a reaping blade.',
  mv:[{n:'Reap',k:'slash',m:1.1,hit:'cleave',r:46,col:'#ff8a6a'},{n:'Swoop',k:'dive',m:1.3},{n:'Wail',k:'roar',m:.4,hit:'around',r:90,stun:.8,col:'#ff6a4a'}]},
 {id:12,name:'Ogre Chieftain',role:'Warlord',cost:270,hp:1120,ar:.3,dmg:54,as:1.7,rng:52,spd:56,body:'minotaur',sz:1,tags:['big'],
  look:{fur:'#8a7a5a',dark:'#5a4a36',horn:null,tusk:1,crown:1,metal:'#6a6460',wpn:'club'},
  desc:'Wears a circlet of stolen rings. Hits like a falling tower.',
  mv:[{n:'Belly Charge',k:'charge',m:1.3,kb:50},{n:'Club Sweep',k:'slash',m:1,hit:'cleave',r:60},{n:'Roar',k:'roar',m:.3,hit:'around',r:110,stun:1.1,col:'#ffaa60'}]},
];

const BOSSES = {
 10:{id:101,name:'Bone Colossus',role:'Chapter I Boss',cost:0,hp:3700,at:30,ar:.35,dmg:60,as:2.3,rng:64,spd:24,body:'golem',sz:1.85,tags:['big','boss'],
  look:{stone:'#d8d0b8',dark:'#8a8270',glow:'#ff5a3a',bone:1},
  desc:'A giant of a thousand stitched skeletons.',
  mv:[{n:'Crush',k:'chop',m:1,kb:50},{n:'Grave Quake',k:'slam',m:.7,hit:'around',r:130,stun:.8},{n:'Skull Hurl',k:'lob',m:.9,hit:'proj',p:{t:'boulder',mode:'arc',spd:360,h:90,aoe:70}}]},
 20:{id:102,name:'Warg Matriarch',role:'Chapter II Boss',cost:0,hp:9000,ar:.3,dmg:80,as:1.4,rng:70,spd:60,body:'warg',sz:2.0,tags:['big','boss','beast'],
  look:{fur:'#d8d4cc',dark:'#8a8680',noRider:1},
  desc:'Mother of the pack. White as salt, fast as thirst.',
  mv:[{n:'Rend',k:'charge',m:1.2,kb:60},{n:'Howl',k:'roar',m:.4,hit:'around',r:150,stun:1},{n:'Pounce',k:'rear',m:1,hit:'around',r:90}]},
 30:{id:103,name:'Lich of Ash',role:'Chapter III Boss',cost:0,hp:12500,ar:.3,dmg:72,as:1.8,rng:260,spd:30,body:'wraith',sz:1.9,tags:['big','boss','fly'],
  look:{robe:'#1e1a26',glow:'#9aff6a',wpn:'staff',crown:1},
  desc:'The sorcerer who burned the kingdom. Its laughter smells of smoke.',
  mv:[{n:'Plague Orb',k:'cast',m:1,hit:'proj',p:{t:'hex',mode:'arc',spd:420,h:50,aoe:80}},{n:'Soul Rain',k:'cast',m:.5,hit:'proj',p:{t:'hex',mode:'arc',spd:300,h:0,aoe:50,sky:1,n:4,spread:110}},{n:'Raise Dead',k:'roar',hit:'summon',m:0}]},
 40:{id:104,name:'Obsidian Wyrm',role:'Final Boss',cost:0,hp:22000,ar:.4,dmg:95,as:2.2,rng:220,spd:34,body:'dragon',sz:1.45,tags:['big','boss','fly'],
  look:{scale:'#2a2228',belly:'#5a2a2a',wing:'#3a1a1e',glow:'#ff4a2a',eye:'#ff6a3a'},
  desc:'The black dragon of the gate. The royal line was always its prize.',
  mv:[{n:'Hellbreath',k:'breath',m:1,hit:'cone',r:230,col:'#ff4a2a'},{n:'Tail Ruin',k:'tail',m:.8,hit:'around',r:120,kb:70},{n:'Black Meteor',k:'roar',m:1.4,hit:'proj',p:{t:'meteor',mode:'arc',spd:420,h:0,aoe:96,sky:1,n:2,spread:120}}]},
};

const PRINCE_SWINGS = [
 {n:'Crescent Cut',k:'slash',dur:.36,hitAt:.5,reach:72,depth:48,m:1.0,col:'#dff4ff'},
 {n:'Heaven Cleave',k:'chop',dur:.46,hitAt:.56,reach:64,depth:42,m:1.45,kb:26,col:'#fff0c0',quake:1},
 {n:'Piercing Thrust',k:'thrust',dur:.34,hitAt:.5,reach:108,depth:26,m:1.15,col:'#c8ecff'},
 {n:'Rising Moon',k:'upper',dur:.4,hitAt:.52,reach:66,depth:46,m:1.1,stun:.5,col:'#e8d8ff'},
 {n:'Whirlwind',k:'spin',dur:.52,hitAt:.55,reach:80,depth:52,m:.9,both:1,col:'#d8fff0'},
];

const PRINCE_LOOK = {skin:'#e2b48c',arm:'#34405e',trim:'#e8c77a',cloth:'#22293e',helm:'crown',wpn:'royal',cape:'#7a2a24',hair:'#2a1c14'};
// v0.2.1 special item skin: the Sun King's Armour (unlocked by clearing stage 40)
const SUN_LOOK = {skin:'#e2b48c',arm:'#c89a3a',trim:'#fff2b0',cloth:'#7a5418',helm:'crown',wpn:'royal',cape:'#e8b030',hair:'#2a1c14',glow:'#ffe27a'};
// v0.2.1 difficulties. Easy = the original game. Hard: tougher, richer host + a watchtower that shoots a prince who rushes deep
// into the enemy's end of the field (the Easy-mode trick of sniping casters and catapults). Extreme comes later.
const DIFFS = {
 // hp/dmg/inc = [at stage 0, change per stage]: Hard is hardest relative to the stage early on (a player arrives with a full armory)
 easy:   {hp:[1,0],       dmg:[1,0],       inc:[1,0],       start:1,   elite:0,  eliteFrom:20, tower:false},
 hard:   {hp:[1.65,-.009], dmg:[1.42,-.007], inc:[1.26,-.0035], start:1.25, elite:.008,eliteFrom:10, tower:true, towerX:380, towerGap:1.4, towerDmg:.05},
 // v0.5.0 Extreme: new battlefields, every mercenary unsealed, a wider enemy pool, a rival Tyrant Prince every 5th stage, Meteor Rain + Lucky Caches
 extreme:{hp:[2.5,-.009], dmg:[1.95,-.007], inc:[1.45,-.0035], start:1.4, elite:.012,eliteFrom:5, tower:true, towerX:380, towerGap:1.25, towerDmg:.06, allUnits:true, wide:3, rival:true, omen:true},
 // v0.8.0 Impossible: the Army of Death (its units already have more than twice the Ash Host's HP and attack; pace and bigGap: how close together they march), the Death Archfiend every 5th stage
 impossible:{hp:[2.5,-.005], dmg:[1.95,-.004], inc:[3.5,.06], start:2.8, pace:.6, bigGap:6, bossMarch:{pace:.75,bigGap:8,inc:[2.6,.045]}, supply:[1.15,1.4,1.45,1.5, 2,1.9,1.7,1.55], supplyAt:{5:1.85,14:1.9,15:2.35,16:1.9,17:1.65,24:1.6,25:1.9,27:1.7,29:1.95,31:1.75,32:1.65,40:1.75},   // supply: gold income by chapter (field stages, then boss stages) and for single hard stages
   host:1.9, bossHost:[.6,.5,.3,.3], ease:{14:.7,15:.65}, elite:.018,eliteFrom:3, tower:true, towerX:380, towerGap:1.25, towerDmg:.06, allUnits:true, wide:3, fiend:true, omen:true},
};
// v0.5.0 the rival: a dark mirror of the prince (stats are set in battle relative to your own prince)
const TYRANT_LOOK = {skin:'#d8a888',arm:'#2a1418',trim:'#d8402a',cloth:'#1a0c10',helm:'crown',wpn:'royal',cape:'#6a0a12',hair:'#0e0a0a',glow:'#ff3a2a'};
const TYRANT = {id:99,name:'Tyrant Prince',role:'Rival Prince',cost:0,hp:500,ar:.25,dmg:26,as:1,rng:60,spd:150,body:'human',sz:1.14,tags:['rival'],look:TYRANT_LOOK,mv:[],
 desc:'Your rival from the burned kingdom next door. He rides alone and hunts your weakest soldiers.'};
// v0.2.1 special items (unlocked by clearing stage 40 on Easy), switched on/off in the Royal Armory
const ITEMS = [
 {k:'sunCrown', name:"Sun King's Armour", desc:'Golden royal armour · Prince Surge fills 15% faster'},
 {k:'dawnBanner', name:'Banner of Dawn', desc:'Every battle begins with War Banner level 1'},
];

const CHAPTERS = [
 {name:'The Ashen Steppe',num:'I',sky:['#2a1a2c','#8e4a3a','#e9a560'],sun:'#ffd9a0',sunY:250,far:'#4b2e3a',mid:'#6a3e34',ground:['#7a5a3c','#4e3826'],dust:'rgba(255,200,140,',prop:'tree',
  intro:'The kingdom burned in a single night. Only the prince walked out of the smoke, his father’s sword in his hand and the wind at his back.'},
 {name:'The Salt Flats of Ithar',num:'II',sky:['#1d2b40','#6d8aa8','#e8dec6'],sun:'#fffbe8',sunY:150,far:'#6a7888',mid:'#9a9890',ground:['#cfc4aa','#a2967c'],dust:'rgba(255,255,240,',prop:'bones',
  intro:'Beyond the steppe lies a white desert where caravans go to die. The prince counts his men by the shadows they cast.'},
 {name:'The Thornwood Barrens',num:'III',sky:['#0e1418','#34423f','#7d8670'],sun:'#d8e2c8',sunY:200,far:'#25302c',mid:'#363e32',ground:['#4f4a36','#34322a'],dust:'rgba(200,220,190,',prop:'thorn',
  intro:'Rain without water, trees without leaves. Somewhere in the barrens the Lich of Ash is waiting.'},
 {name:'The Obsidian Gate',num:'IV',sky:['#08050a','#3a0e14','#a23a22'],sun:'#ff8a5a',sunY:300,far:'#1c0c10',mid:'#2c1216',ground:['#3c2b26','#221816'],dust:'rgba(255,120,80,',prop:'spike',
  intro:'The black gate stands where the world ends. Behind it, the dragon sleeps on the ashes of every kingdom it has taken.'},
];

// v0.5.0 Extreme battlefields (chapter index 4–7 for the background builder; CH(i) picks either list)
const XCHAPTERS = [
 {name:'The Molten Rift',num:'I',sky:['#12060a','#5a1410','#e0541e'],sun:'#ff6a2a',sunY:300,far:'#1a0a0a',mid:'#2a1210',ground:['#3a2420','#1c1210'],dust:'rgba(255,140,60,',prop:'vent',fx:'lava',
  intro:'The rival kingdom woke the mountain. Rivers of fire cut the road, and the ash tastes of iron.'},
 {name:'The Twilight Battlefield',num:'II',sky:['#1a1030','#7a3a5a','#f0a050'],sun:'#ffc070',sunY:330,far:'#2a1a34',mid:'#3a2232',ground:['#5a4038','#2e2220'],dust:'rgba(255,190,150,',prop:'wreck',fx:'twilight',
  intro:'A thousand banners lie in the mud of the last great war. At dusk the field remembers every name.'},
 {name:'The Thunder Crag',num:'III',sky:['#05101a','#1c3a4a','#5a8a96'],sun:'#c8f0ff',sunY:160,far:'#0c1a22',mid:'#142630',ground:['#3a4448','#1e2628'],dust:'rgba(180,230,255,',prop:'crystal',fx:'storm',
  intro:'The storm never leaves these cliffs. Lightning finds steel, and the Tyrant rides through it laughing.'},
 {name:'The Eclipse Citadel',num:'IV',sky:['#020104','#1e0610','#6a1420'],sun:'#000000',sunY:190,far:'#0c0408',mid:'#180a0e',ground:['#2e1c1c','#140c0c'],dust:'rgba(255,90,70,',prop:'brazier',fx:'eclipse',
  intro:'The sun went black over the Tyrant\'s citadel. Here the two princes settle what the fire began.'},
];
function CH(i){ return i>=8?ICHAPTERS[i-8]:i>=4?XCHAPTERS[i-4]:CHAPTERS[i]; }   // 8–11: v0.8.0 Impossible (death.js)

const STAGE_NAMES = [
 'The Last Ember','Dust Road','The Dry Well','Crows at Dusk','Broken Milestone','The Shepherd\'s Ruin','Wind of Exile','The Long Ridge','Ash Hollow','The Bone Colossus',
 'White Silence','The Salt Wells','Mirage Road','Caravan Graves','The Glass Dunes','Pilgrim\'s Rest','Bleached Banners','The Sunken Shrine','Thirst Gate','The Warg Matriarch',
 'Thorn Path','The Weeping Oaks','Briar Fort','Hollow Throne Inn','Raven Moor','The Rotten Bridge','Lantern Marsh','Old King\'s Road','The Barrow Field','The Lich of Ash',
 'Black Glass Plain','Ember Falls','The Iron Pilgrims','Cinder Vale','Gate of Teeth','The Red Choir','Throne of Smoke','The Last March','Before the Dawn','The Obsidian Wyrm'];

// Summon permission per stage: [lo, hi] (unit ids, inclusive)
const STAGE_RANGE = [null,
 [1,3],[1,3],[1,4],[1,4],[1,5],[1,5],[1,6],[2,6],[2,7],[1,7],
 [2,7],[2,8],[3,8],[3,9],[3,9],[4,9],[4,10],[4,10],[5,11],[3,11],
 [5,11],[5,12],[6,12],[6,12],[6,13],[7,13],[7,13],[7,14],[8,14],[5,14],
 [8,14],[8,15],[9,15],[9,15],[10,15],[10,15],[11,15],[11,15],[12,15],[6,15]];

function stageInfo(s){
 const ch = Math.floor((s-1)/10);
 const r = STAGE_RANGE[s];
 const ehi = Math.min(12, Math.max(2, Math.round(r[1]*0.8 + (s>30?1:0))));
 const elo = Math.max(1, Math.min(ehi-2, r[0]-1 - (s%10===0?2:0)));
 const inc = 7 + s*0.33;
 const ef = 1.0 + s*0.015;
 const dur = 120 + s*3;
 return {s, ch, name:STAGE_NAMES[s-1], lo:r[0], hi:r[1], elo, ehi,
  start: 90 + s*7, inc, einc: inc*ef, budget: inc*ef*dur, estart: 80 + s*8, garrison: Math.min(8, 3 + Math.floor(s*.3)),   // opening column capped at 8 (was up to 15 at stage 40)
  hpM: 1 + (s-1)*0.025, dmgM: 1 + (s-1)*0.016,
  par: Math.round(dur*.55 + 15), boss: BOSSES[s] || null};
}

const UPGRADES = [
 {k:'blade',name:'Sword Edge',desc:'Prince attack +12% per rank'},
 {k:'vigor',name:'Royal Vigor',desc:'Prince max HP +15% per rank'},
 {k:'mend',name:'Healing Rite',desc:'Q heal: +15% HP per gold per rank'},
 {k:'treasury',name:'Treasury',desc:'Gold income +0.8 / sec per rank'},
 {k:'chest',name:'War Chest',desc:'Starting gold +40 per rank'},
 {k:'drill',name:'Muster Drill',desc:'Summon cooldown -8% per rank (ranks 6–10: -4%)'},
];
// v0.6.0 Royal Legacy: a third shard sink that opens with Extreme (10 ranks, 3 shards each) and counts only in Extreme
const LEGACY = [
 {k:'fang',name:'Keen Eye',desc:'Prince critical chance +2% per rank'},
 {k:'might',name:'Surge Might',desc:'Prince Surge fills 3% faster and strikes 8% harder per rank'},
 {k:'spoils',name:'Spoils of War',desc:'Gold from defeated enemies +5% per rank'},
 {k:'rhythm',name:'Battle Rhythm',desc:'Mercenary attack speed +2.5% per rank'},
];
const LEG_K = new Set(LEGACY.map(l=>l.k));
// Barracks: shard upgrades for the mercenaries (v0.1.9) — a second shard sink once the prince's armory is mastered
const BARRACKS = [
 {k:'arms',name:'Steel Arms',desc:'Mercenary attack +6% per rank'},
 {k:'mail',name:'Tempered Mail',desc:'Mercenary HP +6% per rank'},
 {k:'march',name:'Forced March',desc:'Mercenary move speed +5% per rank'},
];
// War Banner: bought in battle with gold (E key / banner button); each level +8% HP and attack to every mercenary, present and future
const RALLY_COST = [150, 250, 350], RALLY_STEP = .08;
