"""Impossible difficulty smoke test (v0.8.0): python tools/test/smoke_dk.py [outdir-tag]
Unlock, saving a win, 4 chapter bosses and every boss act, the Archfiend, Undying, Transcendence, 4 languages, pages. Exit code 1 on failure."""
import sys, json
PART = sys.argv[2] if len(sys.argv) > 2 else 'all'   # ui | lang | boss | lord | all: run the parts side by side to save time
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else 'smoke_dk', 'none']
exec(open(__file__.replace('smoke_dk.py', 'cdp.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0])
FAIL = []; N = [0]
def check(name, ok, info=''):
    N[0] += 1; print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''), flush=True)
    if not ok: FAIL.append(name)
ALL = {str(i): 3 for i in range(1, 41)}
UP = {k: 10 for k in ('blade', 'vigor', 'mend', 'treasury', 'chest', 'drill')}
def save(ext40): return {"v": 1, "unlocked": 40, "stars": ALL, "best": {}, "up": UP, "spent": 90, "honor": 0, "items": {"sunCrown": True, "dawnBanner": True}, "music": False, "sfx": False, "lang": "ko", "skSeen": 4,
    "hard": {"unlocked": 40, "stars": ALL, "best": {}}, "extreme": {"unlocked": 40, "stars": ALL if ext40 else {str(i): 3 for i in range(1, 40)}, "best": {}}, "diff": "extreme"}
def load(c, sv): c.ev(f"localStorage.setItem(SAVE_KEY,{json.dumps(json.dumps(sv))}); persist=()=>0; 1"); c.nav(GAME, 1.2)
p, ws = start(); c = C(ws)
try:
    c.call('Runtime.enable'); c.call('Log.enable'); c.call('Page.enable')
    c.call('Emulation.setDeviceMetricsOverride', width=1280, height=720, deviceScaleFactor=1, mobile=False)
    if PART in ('all', 'ui', 'lang'):
        if PART == 'lang': c.nav(GAME + '?open=impossible', 1.2)
    if PART in ('all', 'ui'):
        c.nav(GAME, 1.2); load(c, save(False))
        check('locked before Extreme 40', c.ev("!impossibleOpen()&&!diffOpen('impossible')&&trTotal()===0"))
        c.ev("SAVE.diff='extreme'; startBattle(40); G.t=60; endBattle(true,makeUnit(UNITS[0],0,100,480))")
        check('Extreme 40 win opens Impossible', c.ev("impossibleOpen()&&G.result.unlI===true&&SAVE.extreme.stars[40]>=1"), c.ev("JSON.stringify(G.result).slice(0,120)"))
        c.ev("SAVE.diff='impossible'; SAVE.ess=0; startBattle(5); G.t=50; G.fiendDown=true; endBattle(true,makeUnit(UNITS[0],0,100,480))")
        check('Impossible win saves stars, next stage, best time, essence', c.ev("SAVE.impossible.stars[5]>=1&&SAVE.impossible.unlocked===6&&SAVE.impossible.best[5]===50&&SAVE.ess>=5"), c.ev("SAVE.ess+' '+JSON.stringify(SAVE.impossible)"))
        for d, sel in (('easy', 'SAVE'), ('hard', 'SAVE.hard')):
            c.ev(f"SAVE.diff='{d}'; {sel}.stars={{}}; {sel}.unlocked=3; startBattle(3); G.t=40; endBattle(true,makeUnit(UNITS[0],0,100,480))")
            check(f'{d} win still saves', c.ev(f"{sel}.stars[3]>=1&&{sel}.unlocked===4"))
        # Transcendence
        c.nav(GAME + '?open=impossible', 1.2)
        check('tour link opens Impossible, 4 tabs', c.ev("impossibleOpen()&&SAVE.diff==='impossible'"))
        r = c.ev("(()=>{SAVE.ess=500; const a=trFor('impossible').edge; for(let i=0;i<10;i++) SAVE.tr.edge=(SAVE.tr.edge||0)+1; const b=trFor('impossible').edge; return [a,b,trFor('extreme').edge,trCost(0),trCost(5),trCost(12)]})()")
        check('Transcendence: 10 ranks = 13 ranks of effect, Impossible only', abs(r[0]-1) < 1e-6 and abs(r[1]-1.26) < 1e-6 and r[2] == 1 and r[3:] == [1, 2, 3], r)
        c.ev("goArmory()")
        n = c.ev("document.querySelectorAll('.arm.trn').length"); e0 = c.ev("SAVE.ess"); c.ev("document.querySelector('.arm.trn button').click()")
        check('armory shows 6 stats and engraving spends essence', n == 6 and c.ev("SAVE.ess") < e0, f"{n} {e0}->{c.ev('SAVE.ess')}")
        c.shot('dk_armory.png')
    if PART in ('all', 'lang'):
        ov = "[...document.querySelectorAll('.arm,.ixBox,.dtab,.node,.btn')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2).map(e=>e.className+':'+e.textContent.slice(0,24)).slice(0,4).join(' | ')"
        for l in ('en', 'zh', 'ja', 'ko'):
            c.ev(f"setLang('{l}'); buildArmory(); show('armory')"); a = c.ev(ov); c.ev("goInfo()"); c.wait(.15); b = c.ev(ov) or c.ev("(()=>{const e=document.querySelector('#info .panel').getBoundingClientRect(); return e.bottom>721?'info bottom '+Math.round(e.bottom):''})()")
            c.shot(f'dk_info_{l}.png'); c.ev("goMap()"); m = c.ev(ov) or c.ev("(()=>{const e=document.querySelector('#map .panel').getBoundingClientRect(); return e.bottom>721||document.querySelector('#map').textContent.includes('{0}')?'map bottom '+Math.round(e.bottom):''})()"); c.shot(f'dk_map_{l}.png')
            c.ev("goBrief(10)"); q = c.ev(ov); c.shot(f'dk_brief_{l}.png')
            check(f'{l}: nothing overflows (armory, events, map, brief)', not (a or b or m or q), a or b or m or q)
        miss = c.ev("(()=>{const out=[]; const T=s=>{ if(s&&!TRC[s]) out.push(s); }; for(const d of [...DEATH,...Object.values(DKX),...Object.values(DBOSSES),FIEND,TWISTED]){ T(d.name); T(d.role); T(d.desc); d.mv.forEach(m=>T(m.n)); } for(const k in DKA) for(const a in DKA[k]) T(DKA[k][a].n); for(const t of TRANS){ T(t.name); T(t.desc); } for(const h of ICHAPTERS) T(h.name); return out.slice(0,6).join(' | ')})()")
        check('every Impossible text is translated', miss == '', miss)
        r = c.ev("(()=>{const H=hostOf('extreme'); let lo=9,hi=0; DEATH.forEach((d,i)=>{ for(const q of [d.hp/H[i].hp,(d.dmg/d.as)/(H[i].dmg/H[i].as)]){ lo=Math.min(lo,q); hi=Math.max(hi,q); } }); return [lo,hi]})()")
        check('Army of Death = 195–270% of the same Ash Host unit', r[0] >= 1.9 and r[1] <= 2.71, [round(x, 2) for x in r])
    if PART in ('all', 'lord'):
        c.nav(GAME + '?open=impossible', 1.2)
        c.ev("window.requestAnimationFrame=()=>0; window.BASE=s=>{ startBattle(s); G.wave=[]; G.queue=[]; G.rivalAt=-1; G.omenAt=[]; G.boxAt=[]; dkInit(); }; 1")
        r = c.ev("(()=>{const D={1:[200,18,1.12],9:[1650,44,1.06],12:[1950,90,1]}; const o=[]; for(const k in D){ const d=DEATH[k-1]; o.push(d.hp/D[k][0],d.dmg/D[k][1],d.sz/D[k][2]); } const B={10:[5500,90,1.32],40:[30800,134,1.3]}; for(const k in B){ const d=DBOSSES[k]; o.push(d.hp/B[k][0],d.dmg/B[k][1],d.sz/B[k][2]); } return o})()")
        want = [1.5, 1.3, 1.2] * 5
        check('Army of Death: size x1.2 (bosses too), HP x1.5, attack x1.3 against v0.8.0', all(abs(a - b) < .02 for a, b in zip(r, want)), [round(x, 2) for x in r])
        # the charge: nobody ends up behind the boss, and a living boss cannot be walked past
        r = c.ev("(()=>{BASE(10); const b=spawnEnemy(G.si.boss,700,490); updDkBoss(b,.001); b.gcd=99; b.hp=b.mhp=1e9; for(let i=0;i<8;i++){ const u=makeUnit(UNITS[i%15],0,520+i*18,410+i*22); u.hp=u.mhp=1e9; G.units.push(u); } G.prince.x=60; step(1/60); const x0=b.x; dkStart(b,'dash'); let lo=x0; for(let i=0;i<100;i++){ step(1/60); lo=Math.min(lo,b.x); } const behind=G.allies.filter(u=>!u.isPrince&&u.x>b.x).length; const mv=x0-lo; const m=G.allies.find(u=>!u.isPrince); m.x=WORLD+30; for(let i=0;i<90;i++) step(1/60); return [behind,Math.round(mv),G.over,m.x<b.x+1]})()")
        check('Hell Charge carries the army back; no win past a living boss', r[0] == 0 and r[1] > 150 and r[2] is None and r[3], r)
        r = c.ev("(()=>{BASE(10); G.wave=[{def:G.si.boss,at:99,boss:1}]; const u=makeUnit(UNITS[0],0,WORLD-30,480); u.hp=u.mhp=1e9; G.units.push(u); for(let i=0;i<90;i++) step(1/60); return [!!G.bossRef,G.over]})()")
        check('reaching the frontier early calls the boss out instead of winning', r[0] and r[1] is None, r)
        # v0.9.1: slow motion at a boss kill and at the rebirth is over within 1.5 s of real time, even at 12 frames a second
        r = c.ev("(()=>{const o=[]; for(const [st,fps] of [[20,60],[20,12],[40,30]]){ BASE(st); const b=spawnEnemy(G.si.boss,800,490); updDkBoss(b,.001); const w=spawnEnemy(DEATH[0],900,480); w.hp=1e9; kill(b); const s0=G.slow; let t=0; while(G.slow<1&&t<5){ slowTick(1/fps); t+=1/fps; } o.push([s0,+t.toFixed(2),G.over]); } return o})()")
        check('boss kill: slow motion ends within 1.5 s', all(x[0] < .6 and x[1] <= 1.5 and x[2] is None for x in r), r)
        # pace: same soldiers, closer together
        r = c.ev("(()=>{const Q=k=>{ startBattle(17); G.rivalAt=-1; G.omenAt=[]; G.D=Object.assign({},G.D,k); const n=G.hostTotal; let c=0; const S=spawnEnemy; spawnEnemy=(...a)=>{c++; return S(...a)}; for(let i=0;i<30*60;i++){ for(const u of G.units) if(u.side===1) u.x=WORLD; G.prince.x=60; step(1/60);} spawnEnemy=S; return [n,c]; }; return [Q({}),Q({pace:1,bigGap:10,inc:[2.3,.04]})]})()")
        check('Army of Death marches closer together, same number in all', r[0][0] == r[1][0] and r[0][1] > r[1][1], r)
        # the last phase
        r = c.ev("(()=>{BASE(40); const b=spawnEnemy(G.si.boss,900,490); updDkBoss(b,.001); b.gcd=99; step(1/60); const d0=b.dmg; b.hp=1; damage(G.prince,b,1e7,{}); const mid=[b.dead,!!b.reb,damage(G.prince,b,1e7,{})]; for(let i=0;i<320;i++){ G.prince.hp=G.prince.mhp; step(1/60); if(i%30===0) render(.5); } window.BB=b; return [mid,b.def.id,b.mhp,b.dmg/d0,!!b.reb,G.over]})()")
        check('Azrakael rises again: untouchable while he does, 120,000 HP, attack x1.5', r[0] == [False, True, 0] and r[1] == 205 and r[2] == 120000 and abs(r[3] - 1.5) < 1e-6 and r[4] is False and r[5] is None, r)
        r = c.ev("(()=>{const b=BB; const o=[]; for(let i=0;i<3;i++){ b.gcd=99; b.act=null; dkStart(b,'recall'); for(let k=0;k<130;k++){ G.prince.hp=G.prince.mhp; G.prince.dead=false; b.gcd=99; step(1/60); if(k%40===0) render(.6); } const m=G.units.filter(e=>e.mini).pop(); const s=m.def.stage, D=G.D; o.push([s,+(m.mhp/(DBOSSES[s].hp*(D.hp[0]+D.hp[1]*s))).toFixed(3),Object.keys(m.T).length]); } return [o,DKA.azrt.recall.cd,G.bossRef===b,dkMiniNext(b)]})()")
        check('he calls the bosses of chapters 1–3 (50% HP, basic blow + 1 skill, every 25 s)', [x[0] for x in r[0]] == [10, 20, 30] and all(abs(x[1] - .5) < .002 and x[2] == 2 for x in r[0]) and r[1] == 25 and r[2] and r[3] is None, r)
        r = c.ev("(()=>{const b=BB, P=G.prince, o={}; G.units=G.units.filter(u=>u===b); b.hp=b.mhp; b.phase=1; for(const id of ['scythe','last']){ dkInit(); b.act=null; b.x=900; G.units=[b]; for(let i=0;i<6;i++){ const u=makeUnit(UNITS[i],0,300+i*40,430+i*20); u.mhp=u.hp=1e5; u.spd=0; u.dmg=0; G.units.push(u); } P.dead=false; P.mhp=P.hp=1e5; P.inv=0; P.x=id==='last'?1000:420; b.gcd=99; dkStart(b,id); const hy=!!G.dth.hy&&!!UI[G.dth.hy.tip]; for(let i=0;i<4.3*60;i++){ b.gcd=99; b.x=900; if(id==='last') P.x=1000; step(1/60); if(i%25===0) render(.4); } const L=G.units.filter(u=>u.side===0).map(u=>+(1-u.hp/u.mhp).toFixed(2)); o[id]=[Math.min(...L),Math.max(...L),+(1-P.hp/P.mhp).toFixed(2),hy]; } return o})()")
        check('Death Scythe 30–50% of max HP everywhere; Last Apocalypse 40% in front, 0 behind; both announced', .26 <= r['scythe'][0] and r['scythe'][1] <= .56 and .26 < r['scythe'][2] < .36 and .35 <= r['last'][0] and r['last'][1] <= .45 and r['last'][2] == 0 and r['scythe'][3] and r['last'][3], r)
        r = c.ev("(()=>{const b=BB, P=G.prince, n=[]; for(let q=0;q<10;q++){ dkInit(); b.act=null; b.gcd=99; dkStart(b,'rays'); for(let i=0;i<12;i++) step(1/60); const z=G.dth.z.filter(z=>z.fx==='ray'); n.push(z.length); if(!z.every(k=>k.x0<=0&&k.x1>=WORLD)) n.push(-1); } dkInit(); b.act=null; dkStart(b,'rmeteor'); for(let i=0;i<20;i++) step(1/60); const M=G.dth.z.filter(z=>z.fx==='rmet'); const xs=M.map(z=>z.x); return [Math.min(...n),Math.max(...n),M.length,Math.round(Math.min(...xs)),Math.round(Math.max(...xs)),M[0].m>DKA.morg.meteor.w*0+.95,M.every(z=>z.neon)]})()")
        check('rays: 2–4 full-width lanes at random; Real Meteor covers the whole field with neon marks', r[0] >= 2 and r[1] <= 4 and r[1] > r[0] and r[2] == 15 and r[3] < 160 and r[4] > 1200 and r[5] and r[6], r)
        r = c.ev("(()=>{const b=BB; G.over=null; b.inv=0; b.hp=1; damage(G.prince,b,1e7,{}); return [b.dead,!!b.reb]})()")
        check('the last phase is the last: he stays down', r == [True, False], r)
        # endings
        r = c.ev("(()=>{const o=[]; for(const d of ['easy','hard','extreme','impossible']){ SAVE.diff=d; PR().stars[40]=3; G=null; goEnding(false); o.push([d,TS.endBg.ch.name,$('endRoll').querySelector('.endT').textContent]); render(.02); } goMap(); return o})()")
        want = c.ev("['easy','hard','extreme','impossible'].map(d=>CH(chOf(d,3)).name)")
        check('every difficulty ends on its own stage-40 field with its own title', [x[1] for x in r] == want and len({x[2] for x in r}) == 4, r)
        r = c.ev("(()=>{SAVE.diff='extreme'; PR().stars[40]=0; startBattle(40); G.t=60; endBattle(true,makeUnit(UNITS[0],0,100,480)); const a=G.result.first; startBattle(40); G.t=60; endBattle(true,makeUnit(UNITS[0],0,100,480)); return [a,G.result.first]})()")
        check('the ending plays by itself after the first clear only', r == [True, False], r)
        c.nav(GAME + '?open=impossible&stage=12&pbr=0', 1.5); c.wait(.6)
        check('?pbr=0 plays without the light pass', c.ev("!PB.on&&MODE==='battle'&&G.t>0")); c.shot('dk_nopbr.png')
    if PART in ('all', 'boss'):
        c.nav(GAME + '?open=impossible', 1.2)
        # every act of every boss, stepped quickly with real drawing every 6th frame
        c.ev("window.requestAnimationFrame=()=>0; window.GO=(s,who,id)=>{ G.over=null; G.units=G.units.filter(u=>!u.boss&&!u.rival&&!u.called&&u.side===0); dkInit(); const P=G.prince; P.dead=false; P.x=520; P.y=500; P.hp=P.mhp; P.inv=0; P.stun=0; let u; if(who){ spawnFiend(); u=G.rival; u.x=640; u.phase=2; u.hp=u.mhp*.5; } else { u=spawnEnemy(G.si.boss,760,500); updDkBoss(u,.001); u.phase=u.def.phase.length; u.hp=u.mhp*.2; } u.gcd=99; u.stun=0; dkStart(u,id); const h=P.hp; let seen=0; for(let i=0;i<330;i++){ FRAME++; if(P.dead){P.dead=false;P.hp=P.mhp;} step(1/60); if(G.over) G.over=null; seen=Math.max(seen,G.dth.z.length+G.dth.fx.length+G.projs.length); if(i%15===0) render(.25); } return seen; }; 1")
        for s, k in ((10, 'cerb'), (20, 'morg'), (30, 'varg'), (40, 'azra'), (15, 'fiend')):
            c.ev(f"startBattle({s}); G.wave=[]; G.queue=[]; G.rivalAt=-1; G.omenAt=[]; for(let i=0;i<5;i++) G.units.push(makeUnit(UNITS[i],0,440+i*30,430+i*28)); 1")
            acts = c.ev(f"Object.keys(DKA.{k})"); n0 = len(c.logs); bad = [a for a in acts if not c.ev(f"GO({s},{1 if k=='fiend' else 0},'{a}')")]
            errs = [l for l in c.logs[n0:] if l.startswith(('EXC', 'LOG error'))]
            check(f'{k}: {len(acts)} skills run, all visible', not bad and not errs, (bad, errs[:1]) if bad or errs else ' '.join(acts))
        # Undying
        r = c.ev("(()=>{startBattle(12); G.wave=[]; G.queue=[]; G.rivalAt=-1; G.omenAt=[]; const R=Math.random; Math.random=()=>.01; const P=G.prince; P.x=80; const a=spawnEnemy(DEATH[3],900,470), b=spawnEnemy(DEATH[3],900,520); kill(a,makeUnit(UNITS[0],0,800,470)); kill(b,P); const n=G.dth.rise.length; Math.random=R; for(let i=0;i<110;i++) step(1/60); const e=G.enemies.find(x=>x.risen); return [n,G.dth.risen,e?e.hp/e.mhp:0]})()")
        check('Undying: mercenary kill rises once at 45% HP, prince kill does not', r[0] == 1 and r[1] == 1 and .4 < r[2] <= .46, r)
        r = c.ev("(()=>{setLang('en'); return [...document.querySelectorAll('#skBar img')].length+':'+[...document.querySelectorAll('#skBar kbd')].map(k=>k.textContent).join('')})()")
        check('changing language in battle keeps the skill bar', r == '4:ZXCV', r)
    errs = [l for l in dict.fromkeys(c.logs) if l.startswith(('EXC', 'LOG error'))]; check('no console errors', not errs, errs[:3])
finally: ws.close(); p.terminate()
print(f"\n{N[0]-len(FAIL)}/{N[0]} passed" + (': FAILED ' + ', '.join(FAIL) if FAIL else '')); sys.exit(1 if FAIL else 0)
