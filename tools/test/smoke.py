"""Regression smoke test: python tools/test/smoke.py [outdir-tag]
Desktop controls, pause keys, 4-language card/armory fit, BGM cycling, Hard mode + watchtower, special items,
ending credits, dragon breath FX, phone landscape touch UI. Screenshots go to <WC_OUT>/<tag>/. Exit code 1 on failure."""
import sys, json
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else 'smoke', 'none']
exec(open(__file__.replace('smoke.py', 'cdp.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0])
FAIL = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''))
    if not ok: FAIL.append(name)
def key(c, code, down=True):
    c.call('Input.dispatchKeyEvent', type='keyDown' if down else 'keyUp', code=code, key=code[-1].lower() if code.startswith('Key') else code)
def tap(c, code): key(c, code, True); key(c, code, False)
CLEAR = {"v": 1, "unlocked": 40, "stars": {str(i): 3 for i in range(1, 41)}, "best": {}, "up": {"blade": 5, "vigor": 5, "mend": 5, "treasury": 5, "chest": 5, "drill": 5},
         "spent": 90, "honor": 0, "items": {"sunCrown": True, "dawnBanner": True}, "music": False, "sfx": False, "lang": "ko"}
p, ws = start(); c = C(ws)
try:
    c.call('Runtime.enable'); c.call('Log.enable'); c.call('Page.enable')
    c.call('Emulation.setDeviceMetricsOverride', width=1280, height=720, deviceScaleFactor=1, mobile=False)
    c.nav(GAME, 1.0); c.ev("localStorage.clear()"); c.nav(GAME, 1.5)
    check('title loads', c.ev("MODE") == 'title', c.ev("GAME_VER"))
    names = []
    for i in range(4): c.ev("document.querySelector('#title .optBgm').click()"); names.append(c.ev("document.querySelector('#title .optBgm').textContent"))
    check('BGM cycles 4 tracks', len(set(names)) == 4 and c.ev("AUD.track") == 0, ' | '.join(names))
    # controls
    c.nav(GAME + '?stage=1', 1.5); c.ev("G.tut=-1")
    x0 = c.ev("G.prince.x"); key(c, 'KeyD'); c.wait(.8); key(c, 'KeyD', False)
    check('move right (D)', c.ev("G.prince.x") > x0 + 60, f"{x0:.0f} -> {c.ev('G.prince.x'):.0f}")
    tap(c, 'Space'); c.wait(.05); check('strike (Space)', c.ev("!!G.prince.swing||G.prince.lastSwing>=0"))
    c.ev("G.prince.hp=100;G.gold=40"); key(c, 'KeyQ'); c.wait(1.2); key(c, 'KeyQ', False)
    check('Q heal costs gold', c.ev("G.prince.hp") > 100 and c.ev("G.gold") < 40, f"hp {c.ev('G.prince.hp'):.0f} gold {c.ev('G.gold'):.1f}")
    c.ev("G.gold=500"); n0 = c.ev("G.summons"); tap(c, 'Digit1'); c.wait(.1); check('summon (1)', c.ev("G.summons") == n0 + 1)
    tap(c, 'KeyP'); a = c.ev("G.paused"); tap(c, 'KeyP'); b = c.ev("G.paused"); tap(c, 'Escape'); d = c.ev("G.paused")
    check('pause P/P/Esc', a is True and b is False and d is True)
    tap(c, 'KeyB'); c.wait(.2); check('paused B -> map', c.ev("MODE") == 'map'); tap(c, 'Escape'); c.wait(.2); check('map Esc -> title', c.ev("MODE") == 'title')
    # full-clear save: hard, items, ending
    c.ev("localStorage.setItem('wcrown_save_v1',%r)" % json.dumps(CLEAR)); c.nav(GAME, 1.5)
    for lg in ['en', 'zh', 'ja', 'ko']:
        c.ev(f"setLang('{lg}')"); c.ev("startBattle(40)"); c.wait(.5)
        clip = c.ev("[...document.querySelectorAll('.card .nm')].filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).length")
        c.ev("goArmory()"); c.wait(.3)
        r = c.ev("(()=>{const p=document.querySelector('#armory .panel'),r=p.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),p.scrollHeight>p.clientHeight+2]})()")
        check(f'{lg}: card names not cut, armory fits', clip == 0 and r[0] >= 0 and r[1] <= 720, f"clipped {clip}, armory {r}")
    c.shot('armory_ko.png')
    c.ev("goMap()"); c.wait(.3)
    tabs = c.ev("[...document.querySelectorAll('#diffTabs .dtab')].map(b=>b.className.includes('locked')?0:1).join('')")
    c.ev("document.querySelectorAll('#diffTabs .dtab')[1].click()"); c.wait(.2)
    note = c.ev("$('mapDiffNote').textContent") or ''
    check('map: Easy/Hard open, Extreme locked; Hard selectable', tabs == '110' and c.ev("SAVE.diff") == 'hard', f"tabs {tabs} diff {c.ev('SAVE.diff')} note {note[:40]}")
    c.shot('map_hard.png')
    c.ev("startBattle(35)"); c.wait(.5)
    check('Hard battle multipliers + items', c.ev("G.dk") == 'hard' and c.ev("G.hm") > 1.3 and c.ev("G.rally") == 1 and c.ev("G.prince.def.look===SUN_LOOK"), f"rally {c.ev('G.rally')}")
    c.ev("G.prince.x=WORLD-120;G.prince.y=490"); h0 = c.ev("G.prince.hp"); c.ev("for(let i=0;i<3*60;i++){G.prince.x=WORLD-120;step(1/60);}")
    check('watchtower shoots a deep prince', c.ev("G.towerShots") >= 2 and c.ev("G.prince.hp") < h0, f"shots {c.ev('G.towerShots')} hp {h0:.0f}->{c.ev('G.prince.hp'):.0f}")
    c.ev("G.prince.x=WORLD-120"); c.wait(.4); c.shot('hard_tower.png')
    # dragon breath FX
    c.ev("SAVE.diff='easy'; startBattle(40)"); c.wait(.4)
    c.ev("for(let i=0;i<14*60;i++) step(1/60)"); c.ev("G.gold=5000; G.cds[15]=0; summon(UNITS[14]); const d=G.units[G.units.length-1]; d.x=WORLD-520;")
    got = c.ev("(()=>{for(let i=0;i<12*60;i++){ step(1/60); const dr=G.units.find(u=>u.def.id===15&&u.side===0&&!u.dead); if(dr&&dr.x>WORLD-200) dr.x=WORLD-520; if(G.fx.some(f=>f.type==='breath'&&f.t<.15)) return true; } return false; })()")
    c.wait(.12); c.shot('dragon_breath.png')
    check('dragon breath FX fires', got is True, f"flash {c.ev('G.flashS')}")
    # ending
    c.ev("goEnding(true)"); c.wait(2.5); c.shot('ending_roll.png')
    check('ending rolls', c.ev("MODE") == 'ending' and c.ev("document.getElementById('endRoll').children.length") > 8)
    tap(c, 'Escape'); c.wait(.8); c.shot('ending_unlock.png')
    check('skip shows unlocks', c.ev("$('endUnlock').classList.contains('on')"), c.ev("$('endUnlock').innerText.replace(/\\n+/g,' / ')")[:120])
    tap(c, 'Escape'); c.wait(.3); check('skip again -> map', c.ev("MODE") == 'map')
    # phone
    c.call('Emulation.setDeviceMetricsOverride', width=844, height=390, deviceScaleFactor=3, mobile=True)
    c.call('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
    c.nav(GAME + '?stage=33&bot=1', 1.5); c.wait(3)
    check('phone landscape touch UI', c.ev("$('touch').classList.contains('on')") and c.ev("VW") > 1500, f"VW {c.ev('VW')}")
    c.shot('phone.png')
    errs = [l for l in c.logs if l.startswith(('EXC', 'LOG error'))]
    check('no console errors', not errs, errs[:3])
finally:
    ws.close(); p.terminate()
print('RESULT:', 'ALL PASS' if not FAIL else 'FAILED ' + ', '.join(FAIL), '| shots:', OUT)
sys.exit(1 if FAIL else 0)
