"""Impossible difficulty smoke test (v0.8.0): python tools/test/smoke_dk.py [outdir-tag]
Unlock, saving a win, 4 chapter bosses and every boss act, the Archfiend, Undying, Transcendence, 4 languages, pages. Exit code 1 on failure."""
import sys, json
PART = sys.argv[2] if len(sys.argv) > 2 else 'all'   # ui | boss | all: run ui and boss side by side to save time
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
        ov = "[...document.querySelectorAll('.arm,.ixBox,.dtab,.node,.btn')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2).map(e=>e.className+':'+e.textContent.slice(0,24)).slice(0,4).join(' | ')"
        for l in ('en', 'zh', 'ja', 'ko'):
            c.ev(f"setLang('{l}'); buildArmory(); show('armory')"); a = c.ev(ov); c.ev("goInfo()"); c.wait(.15); b = c.ev(ov) or c.ev("(()=>{const e=document.querySelector('#info .panel').getBoundingClientRect(); return e.bottom>721?'info bottom '+Math.round(e.bottom):''})()")
            c.shot(f'dk_info_{l}.png'); c.ev("goMap()"); m = c.ev(ov) or c.ev("(()=>{const e=document.querySelector('#map .panel').getBoundingClientRect(); return e.bottom>721||document.querySelector('#map').textContent.includes('{0}')?'map bottom '+Math.round(e.bottom):''})()"); c.shot(f'dk_map_{l}.png')
            c.ev("goBrief(10)"); q = c.ev(ov); c.shot(f'dk_brief_{l}.png')
            check(f'{l}: nothing overflows (armory, events, map, brief)', not (a or b or m or q), a or b or m or q)
        miss = c.ev("(()=>{const out=[]; const T=s=>{ if(s&&!TRC[s]) out.push(s); }; for(const d of [...DEATH,...Object.values(DKX),...Object.values(DBOSSES),FIEND]){ T(d.name); T(d.role); T(d.desc); d.mv.forEach(m=>T(m.n)); } for(const k in DKA) for(const a in DKA[k]) T(DKA[k][a].n); for(const t of TRANS){ T(t.name); T(t.desc); } for(const h of ICHAPTERS) T(h.name); return out.slice(0,6).join(' | ')})()")
        check('every Impossible text is translated', miss == '', miss)
        r = c.ev("(()=>{const H=hostOf('extreme'); let lo=9,hi=0; DEATH.forEach((d,i)=>{ for(const q of [d.hp/H[i].hp,(d.dmg/d.as)/(H[i].dmg/H[i].as)]){ lo=Math.min(lo,q); hi=Math.max(hi,q); } }); return [lo,hi]})()")
        check('Army of Death = 150–180% of the same Ash Host unit', r[0] >= 1.5 and r[1] <= 1.8, [round(x, 2) for x in r])
    if PART in ('all', 'boss'):
        c.nav(GAME + '?open=impossible', 1.2)
        # every act of every boss, stepped quickly with real drawing every 6th frame
        c.ev("window.requestAnimationFrame=()=>0; window.GO=(s,who,id)=>{ G.over=null; G.units=G.units.filter(u=>!u.boss&&!u.rival&&!u.called&&u.side===0); dkInit(); const P=G.prince; P.dead=false; P.x=520; P.y=500; P.hp=P.mhp; P.inv=0; P.stun=0; let u; if(who){ spawnFiend(); u=G.rival; u.x=640; u.phase=2; u.hp=u.mhp*.5; } else { u=spawnEnemy(G.si.boss,760,500); updDkBoss(u,.001); u.phase=u.def.phase.length; u.hp=u.mhp*.2; } u.gcd=99; u.stun=0; dkStart(u,id); const h=P.hp; let seen=0; for(let i=0;i<330;i++){ FRAME++; if(P.dead){P.dead=false;P.hp=P.mhp;} step(1/60); if(G.over) G.over=null; seen=Math.max(seen,G.dth.z.length+G.dth.fx.length); if(i%15===0) render(.25); } return seen; }; 1")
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
