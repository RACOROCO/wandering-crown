"""Regression smoke test: python tools/test/smoke.py [outdir-tag]
Desktop controls, pause keys, 4-language card/armory fit, BGM cycling, Hard mode + watchtower, special items,
ending credits, dragon breath FX, phone landscape touch UI.
v0.7.1: art-book skill icons, skill bar top-right, baked skill FX.
v0.7.0: Extreme skills Z/X/C/V, heal while walking, daily boon, reinforcement caches, prince stats (S), sticky armory header, rain.
v0.6.0: Royal Legacy (4 Extreme-only armory stats), armory ranks 6-10 on a second row.
v0.5.0: surge 10 s, Hard Wyrm 1.5x, heal stacks, Bastion wall, field-events page, thick boss bar, keep-all line breaks, map keys, Extreme (all units, rival, meteors, 4 new fields).
v0.4.0: name (no "crown" text left), 10-slide how-to-play, result Tab/R keys, Hard armory ranks 6-10, Lucky Caches + boon timers, healing aura. Screenshots go to <WC_OUT>/<tag>/. Exit code 1 on failure."""
import sys, json
PART = sys.argv[2] if len(sys.argv) > 2 else 'all'   # a–e: run the parts side by side to save time
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else 'smoke', 'none']
exec(open(__file__.replace('smoke.py', 'cdp.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0])
FAIL = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{info}]' if info != '' else ''), flush=True)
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
    if PART in ('all', 'a'):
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
        check('map: Easy/Hard open, Extreme + Impossible locked; Hard selectable', tabs == '1100' and c.ev("SAVE.diff") == 'hard', f"tabs {tabs} diff {c.ev('SAVE.diff')} note {note[:40]}")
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
    if PART in ('all', 'b'):
        c.ev("localStorage.setItem('wcrown_save_v1',%r)" % json.dumps(CLEAR)); c.nav(GAME, 1.5); c.ev("setLang('ko')")
        # ---- v0.4.0 ----
        c.ev("goTitle()"); c.wait(.2)
        left = c.ev("(()=>{const bad=[];for(const k in UI){const v=UI[k].join('|');if(/왕관|王冠|Crown|CROWN/.test(v))bad.push(k);}for(const k in TRC){const v=k+TRC[k].join('|');if(/왕관|王冠|Crown|CROWN/.test(v))bad.push(k.slice(0,30));}return bad})()")
        check('rename: title 방랑의 왕자, no crown text left', c.ev("document.querySelector('#title h1').textContent") == '방랑의 왕자' and not left, f"left {left}")
        c.shot('title_ko.png')
        over = []
        for lg in ['en', 'zh', 'ja', 'ko']:
            c.ev(f"setLang('{lg}')"); c.ev("document.getElementById('tHowto').click()"); c.wait(.2)
            for i in range(10):
                b = c.ev("(()=>{const r=document.querySelector('#howto .panel').getBoundingClientRect();return Math.round(r.bottom)})()")
                if b > 720: over.append(f"{lg}{i+1}:{b}")
                if lg == 'ko' and i in (0, 7): c.shot(f'howto_ko_{i+1}.png')
                if i < 9: tap(c, 'ArrowRight'); c.wait(.05)
            n = c.ev("$('htN').textContent"); tap(c, 'Enter'); c.wait(.1)
            if lg != 'ko' and c.ev("MODE") != 'title': over.append(lg + ' not closed')
        check('how-to-play: 10 slides x 4 languages fit, Enter on last closes', not over and n == '10 / 10' and c.ev("MODE") == 'title', over)
        # result screen keys
        c.ev("SAVE.diff='easy'; startBattle(1); G.result={win:true,t:30,stars:3,st:[1,1,1],honor:0}; G.over='win'; showResult()"); c.wait(.2)
        c.shot('result_keys.png')
        tap(c, 'Tab'); c.wait(.2); m1 = c.ev("MODE"); b1 = c.ev("briefS")
        c.ev("startBattle(1); G.result={win:true,t:30,stars:3,st:[1,1,1],honor:0}; G.over='win'; showResult()"); c.wait(.2)
        tap(c, 'KeyR'); c.wait(.2); m2 = c.ev("MODE"); s2 = c.ev("G.s")
        check('result: Tab -> next stage brief, R -> fight again', m1 == 'brief' and b1 == 2 and m2 == 'battle' and s2 == 1, f"{m1} {b1} / {m2} {s2}")
        # armory ranks 6-10 (Hard)
        c.ev("SAVE.spent=0; goArmory()"); c.wait(.2)
        c.ev("[...document.querySelectorAll('#armList .arm')][0].querySelector('button').click()"); c.wait(.1)
        lv = c.ev("SAVE.up.blade"); pips = c.ev("document.querySelector('#armList .arm .ap').textContent")
        c.shot('armory_hard.png')
        c.ev("SAVE.diff='easy'; startBattle(30)"); e_bl = c.ev("G.up.blade"); c.ev("SAVE.diff='hard'; startBattle(30)"); h_bl = c.ev("G.up.blade")
        c.ev("SAVE.stars['40']=0"); cap0 = c.ev("armCap()"); c.ev("SAVE.stars['40']=3")
        check('armory: rank 6 forged in Hard, Easy counts 5, locked before stage 40', lv == 6 and e_bl == 5 and h_bl == 6 and cap0 == 5 and len(pips) == 10, f"lv {lv} easy {e_bl} hard {h_bl} cap0 {cap0} pips {pips}")
        # lucky caches
        dist = c.ev("(()=>{const o={};G.dk='hard';G.s=25;for(let i=0;i<3000;i++){const n=boxPlan().length;o[n]=(o[n]||0)+1;}G.s=20;const a=boxPlan().length;G.dk='easy';G.s=30;return [o,a+boxPlan().length]})()")
        ok = set(dist[0].keys()) <= {'0', '1', '2'} and len(dist[0]) == 3 and dist[1] == 0
        check('caches: 0-2 per Hard stage 21+, none below 21 or in Easy', ok, dist)
        c.ev("SAVE.diff='hard'; startBattle(25); G.tut=-1; G.boxAt=[G.t+.05]"); c.ev("for(let i=0;i<10;i++) step(1/60)")
        nb = c.ev("G.boxes.length"); c.ev("G.prince.x=G.boxes[0].x-140; G.prince.y=G.boxes[0].y; G.camX=G.prince.x-VW*.38"); c.wait(.5); c.shot('cache_box.png')
        c.ev("G.prince.x=G.boxes[0].x; G.prince.y=G.boxes[0].y; step(1/60)")
        got = c.ev("[G.boxN, G.lastBox, G.buffs[G.lastBox]||0]")
        c.ev("G.buffs.fury=30;G.buffs.gale=12;G.buffs.crit=2.5;G.surge=100;surge()"); c.wait(.6); c.shot('boon_timers.png')
        check('cache opens on prince touch, boon timers shown', nb == 1 and got[0] == 1 and c.ev("G.surges") >= 1, got)
        # boons work
        fx = c.ev("(()=>{const P=G.prince;const e=spawnEnemy(ENEMIES[0],P.x+30,P.y);e.ar=0;G.buffs.fury=0;G.buffs.crit=0;let h=e.hp=e.mhp=1e6;const r0=[];for(let i=0;i<40;i++){damage(P,e,100,{});}const base=(h-e.hp)/40;e.hp=1e6;h=1e6;G.buffs.fury=30;for(let i=0;i<40;i++){damage(P,e,100,{});}const fu=(h-e.hp)/40;return [Math.round(base),Math.round(fu)]})()")
        check('boons: Fury +20% damage', abs(fx[1] / fx[0] - 1.2) < .05, fx)
        # healing aura
        c.ev("SAVE.diff='easy'; startBattle(30); G.tut=-1; G.gold=9999; G.cds[9]=0; summon(UNITS[8]); const u=G.units[G.units.length-1]; u.x=500; G.prince.x=560; G.prince.y=u.y+20; G.camX=200")
        c.wait(.5); c.ev("G.prince.x=560"); c.wait(.2)
        inh = c.ev("G.inHeal"); c.shot('heal_aura.png')
        c.ev("G.prince.x=1100"); c.wait(.2); outh = c.ev("G.inHeal")
        check('Sun Priestess healing aura + in-zone mark', inh is True and outh is False, f"in {inh} out {outh}")
    if PART in ('all', 'c'):
        c.ev("localStorage.setItem('wcrown_save_v1',%r)" % json.dumps(CLEAR)); c.nav(GAME, 1.5); c.ev("setLang('ko')")
        # ---- v0.5.0 ----
        c.ev("SAVE.diff='hard'; startBattle(30); G.tut=-1; G.surge=100; surge()"); st = c.ev("G.surgeT")
        check('surge buff lasts 10 s', 9.5 < st <= 10, st)
        c.ev("SAVE.diff='easy'; startBattle(40)"); c.ev("for(let i=0;i<40*60&&!G.bossRef;i++) step(1/60)"); e = c.ev("[G.bossRef.def.sz,G.bossRef.mhp/G.hm]")
        c.ev("SAVE.diff='hard'; startBattle(40)"); c.ev("for(let i=0;i<40*60&&!G.bossRef;i++) step(1/60)"); h = c.ev("[G.bossRef.def.sz,G.bossRef.mhp/G.hm,G.bossRef.baseDef.sz]")
        c.ev("const B=G.bossRef; B.x=G.prince.x+330; G.camX=G.prince.x-VW*.38; B.hp=B.mhp*.62"); c.wait(.5); c.shot('hard_wyrm_bossbar.png')
        check('Hard Wyrm 1.5x size, same HP', abs(h[0] / e[0] - 1.5) < .01 and abs(h[1] - e[1]) < 1 and h[2] == e[0], f"easy {e} hard {h}")
        c.ev("SAVE.diff='easy'; startBattle(30); G.tut=-1; G.gold=99999; for(let i=0;i<3;i++){ G.cds[9]=0; summon(UNITS[8]); const u=G.units[G.units.length-1]; u.x=480+i*40; u.y=470+i*20; u.spd=0; } G.prince.x=540; G.prince.y=490; G.camX=250")
        c.wait(.4); c.ev("G.prince.x=540"); c.wait(.15); stk = c.ev("G.healStacks"); c.shot('heal_stacks.png')
        check('heal zone stacks x3 (prince mark + top-left chip)', stk == 3, stk)
        c.ev("startBattle(30); G.tut=-1; G.gold=99999; for(let i=0;i<3;i++){ G.cds[11]=0; summon(UNITS[10]); const u=G.units[G.units.length-1]; u.x=520+i*70; u.y=470+i*25; u.spd=0; } G.camX=250; updateWalls()")
        w = c.ev("[G.walls, G.units.filter(u=>u.def.id===11).every(u=>u.wall)]")
        red = c.ev("(()=>{const u=G.units.find(u=>u.def.id===11); const src={dir:1,def:{tags:[]},side:1}; u.hp=u.mhp=1e6; let a=0;for(let i=0;i<60;i++) a+=damage(src,u,100,{}); u.wall=false; let b=0;for(let i=0;i<60;i++) b+=damage(src,u,100,{}); return [Math.round(a/60),Math.round(b/60)]})()")
        c.ev("updateWalls()"); c.wait(.5); c.shot('bastion_wall.png')
        c.ev("G.units.filter(u=>u.def.id===11)[2].x=1100; updateWalls()"); w2 = c.ev("G.walls")
        check('Bastion wall: 3 together -> armour x1.3, breaks when apart', w[0] == 3 and w[1] and red[0] < red[1] and w2 == 0, f"{w} dmg wall/no {red} apart {w2}")
        # field events page + keep-all
        over = []
        for lg in ['en', 'zh', 'ja', 'ko']:
            c.ev(f"setLang('{lg}'); goTitle()"); tap(c, 'KeyI'); c.wait(.2)
            b = c.ev("Math.round(document.querySelector('#info .panel').getBoundingClientRect().bottom)")
            if c.ev("MODE") != 'info' or b > 720: over.append(f"{lg}:{b}")
            if lg == 'ko': c.shot('field_events_ko.png')
            tap(c, 'Escape'); c.wait(.1)
        wb = c.ev("getComputedStyle(document.body).wordBreak")
        check('field events page (I) fits in 4 languages; Korean keep-all line breaks', not over and wb == 'keep-all', f"{over} word-break {wb}")
        # map keys
        c.ev("SAVE.diff='easy'; goMap()"); c.wait(.2); seq = []
        tap(c, 'KeyQ'); c.wait(.1); seq.append(c.ev("MODE")); tap(c, 'Escape'); c.wait(.1)
        tap(c, 'KeyU'); c.wait(.1); seq.append(c.ev("MODE")); tap(c, 'Escape'); c.wait(.1)
        tap(c, 'KeyE'); c.wait(.2); seq.append(c.ev("MODE")); c.ev("goMap()"); c.wait(.1)
        tap(c, 'Digit2'); seq.append(c.ev("SAVE.diff")); tap(c, 'Digit1'); tap(c, 'ArrowLeft'); tap(c, 'ArrowUp'); sel = c.ev("mapSel"); tap(c, 'Enter'); c.wait(.1); seq.append(c.ev("MODE")); seq.append(c.ev("briefS"))
        check('map keys: Q armory, U units, E ending, 2 Hard, arrows + Enter', seq[:5] == ['armory', 'codex', 'ending', 'hard', 'brief'] and seq[5] == sel == 29, f"{seq} sel {sel}")
        # Extreme
        c.ev("SAVE.hard.stars['40']=3; goMap()"); tap(c, 'Digit3'); c.wait(.2); c.shot('map_extreme.png')
        xd = c.ev("SAVE.diff")
        c.ev("startBattle(5); G.tut=-1"); ex = c.ev("[G.allowed.length, G.bgCh, G.lo, G.si.elo+'-'+G.si.ehi, stageInfo(5).elo+'-'+stageInfo(5).ehi]")
        c.ev("G.gold=99999; for(const k in G.cds) G.cds[k]=0"); key(c, 'ShiftLeft'); c.call('Input.dispatchKeyEvent', type='keyDown', code='Digit1', key='!', modifiers=8); c.call('Input.dispatchKeyEvent', type='keyUp', code='Digit1', key='!', modifiers=8); key(c, 'ShiftLeft', False); c.wait(.1)
        sh = c.ev("G.units.filter(u=>u.side===0).map(u=>u.def.id)")
        c.ev("for(let i=0;i<23*60;i++) step(1/60)"); rv = c.ev("G.rival?[G.rival.mhp/G.prince.mhp, G.rival.dmg/G.prince.dmg, G.rival.x<WORLD]:null")
        c.ev("const r=G.rival; r.x=G.prince.x+200; G.camX=G.prince.x-VW*.38; G.omenAt=[G.t]; step(1/60); for(let i=0;i<100;i++) step(1/60)"); c.wait(.3); c.shot('extreme_rival_meteor.png')
        check('Extreme: 15 units, new field, wider enemy pool, Shift+1 = 11th card', xd == 'extreme' and ex[0] == 15 and ex[1] == 4 and ex[2] == 1 and ex[3] != ex[4] and 11 in sh, f"{ex} summoned {sh}")
        check('Extreme rival at stage 5: ~70% of prince HP/ATK, on the field', rv and abs(rv[0] - .7) < .02 and abs(rv[1] - .7) < .02 and rv[2], rv)
        om = c.ev("G.omenN"); check('Meteor Rain fires in Extreme', om >= 1, om)
        for st in (15, 25, 35):
            c.ev(f"startBattle({st}); G.tut=-1; G.banner=null"); c.wait(.4); c.shot(f'extreme_field_{st}.png')
        c.ev("SAVE.diff='easy'")
    if PART in ('all', 'd'):
        c.ev("localStorage.setItem('wcrown_save_v1',%r)" % json.dumps(CLEAR)); c.nav(GAME, 1.5); c.ev("setLang('ko')")
        # ---- v0.6.0 ----
        c.ev("SAVE.diff='extreme'; for(const k of ['fang','might','spoils','rhythm']) SAVE.up[k]=10; startBattle(6); G.tut=-1")
        lx = c.ev("[G.up.fang,G.up.might,G.up.spoils,G.up.rhythm]")
        c.ev("G.gold=99999; G.cds[1]=0; summon(UNITS[0])"); asx = c.ev("G.units.filter(u=>u.side===0).pop().as/UNITS[0].as")
        c.ev("SAVE.diff='hard'; startBattle(6); G.tut=-1"); lh = c.ev("[G.up.fang,G.up.might,G.up.spoils,G.up.rhythm]")
        check('Legacy ranks count only in Extreme (rhythm: attack interval /1.25)', lx == [10, 10, 10, 10] and lh == [0, 0, 0, 0] and abs(asx - 1 / 1.25) < .01, f"x {lx} h {lh} as {asx:.3f}")
        c.ev("SAVE.hard.stars['40']=3; SAVE.diff='easy'; SAVE.up.blade=7; SAVE.up.fang=3; goArmory()"); c.wait(.3)
        rows = c.ev("(()=>{const a=[...document.querySelectorAll('#armList .arm')]; const blade=a[0].querySelectorAll('.ap b'); const leg=document.querySelectorAll('#armList .arm.leg'); const r=b=>b.getBoundingClientRect(); return [blade.length, Math.round(r(blade[1]).top-r(blade[0]).top), Math.round(r(blade[1]).left-r(blade[0]).left), leg.length, leg[0]?leg[0].querySelector('button').disabled===false:false]})()")
        c.shot('armory_legacy.png'); c.ev("document.querySelector('#armList').scrollTop=9999"); c.wait(.2); c.shot('armory_legacy_bottom.png')
        check('armory: ranks 6-10 on a second row; 4 Legacy stats forgeable', rows[0] == 2 and rows[1] > 8 and rows[2] == 0 and rows[3] == 4 and rows[4], rows)
        c.ev("for(const k of ['fang','might','spoils','rhythm']) SAVE.up[k]=0; SAVE.up.blade=5; SAVE.diff='easy'")
        # ---- v0.7.0 ----
        c.ev("SAVE.diff='easy'; startBattle(8); G.tut=-1; G.gold=999"); x0 = c.ev("G.prince.x"); key(c, 'KeyQ'); key(c, 'KeyD'); c.wait(.6); key(c, 'KeyD', False); key(c, 'KeyQ', False)
        hm = c.ev("[G.prince.x, G.healG>0||G.prince.hp>=G.prince.mhp]")
        check('heal (Q) and walk at the same time', hm[0] > x0 + 50, f"{x0:.0f} -> {hm[0]:.0f}")
        c.ev("SAVE.hard.stars['40']=3; SAVE.diff='hard'; startBattle(35); G.tut=-1"); hk = c.ev("[skOn(), skCount(35), getComputedStyle($('skBar')).display]")
        c.ev("SAVE.diff='extreme'; SAVE.skSeen=0; startBattle(5); G.tut=-1"); u5 = c.ev("[skUnlocked(0),skUnlocked(1),SAVE.skSeen]"); c.wait(.4); c.shot('skill_learn.png')
        c.ev("startBattle(35); G.tut=-1; G.banner=null; G.rivalAt=-1; G.omenAt=[]; G.boxAt=[]; G.prince.x=420; G.prince.y=490; for(let i=0;i<6;i++){ const u=spawnEnemy(ENEMIES[3+i%4],560+i*40,450+(i*37)%100); u.spd=0; u.hp=u.mhp=1e6; }")
        for _ in range(60):   # a cold start prepares the field first: wait until the battle clock runs
            if c.ev('G.t') > 1: break
            c.wait(.1)
        tap(c, 'KeyZ'); c.wait(.7); z = c.ev("[G.sk.hits, G.sk.cd[0]]")
        x1 = c.ev("G.prince.x"); tap(c, 'KeyX'); c.wait(.06); xb = c.ev("[skBusy(), damage({dir:-1,def:{tags:[]},side:1},G.prince,100,{})]"); c.wait(.4); x2 = c.ev("G.prince.x")
        c.ev("G.prince.x=600; G.prince.y=490; G.enemies.forEach((e,i)=>{ e.x=640+i*25; e.y=470+(i%3)*20; e.kbv=0; e.stun=0; })"); tap(c, 'KeyC'); c.wait(.15); cc = c.ev("[G.sk.bless>7, G.enemies.filter(e=>e.stun>1).length]")
        tap(c, 'KeyV'); c.wait(.45); lift = c.ev("G.prince.lift"); c.wait(.9); vv = c.ev("[G.sk.hits, G.prince.lift||0, G.sk.cd[3]>15]")
        check('skills: none in Hard; Extreme 5 = Z only (notice once), 35 = all four', hk[0] is False and hk[2] == 'none' and u5 == [True, False, 1], f"hard {hk} s5 {u5}")
        check('skills Z/X/C/V: crescents hit, dash moves untouchable, blessing stuns, phoenix leaps', z[0] >= 6 and z[1] > 4 and xb[0] and xb[1] == 0 and x2 > x1 + 200 and cc[0] and cc[1] >= 3 and (lift or 0) > 40 and vv[1] == 0 and vv[2], f"Z {z} X {xb} {x1:.0f}->{x2:.0f} C {cc} V lift {lift} {vv}")
        c.ev("G.paused=false"); c.wait(.1); c.shot('skills_bar.png')
        # ---- v0.7.1: art-book icons, top-right skill bar, baked effect sprites ----
        hb = c.ev("(()=>{const b=$('skBar').getBoundingClientRect(), p=$('pauseBtn').getBoundingClientRect(), k=innerWidth/VW; return [b.left,b.top,b.right,b.bottom,p.bottom,p.right,k,[...$('skBar').querySelectorAll('img')].filter(i=>i.src.startsWith('data:image/webp')).length,Object.keys(SKB).filter(x=>x!=='ms').length]})()")
        bossR = (c.ev("(VW-BASE_VW)/2") + 870) * hb[6]
        check('v0.7.1 skill bar: art-book icons, top-right under Pause, clear of the boss bar; 14 baked FX sprites', hb[7] == 4 and hb[1] >= hb[4] and abs(hb[2] - hb[5]) < 4 and hb[3] < 260 * hb[6] and hb[0] > bossR and hb[8] >= 14, [round(v) for v in hb[:7]] + hb[7:] + [round(bossR)])
        # reinforcement cache
        c.ev("const P=G.prince; P.x=500; const n0=G.units.filter(u=>u.side===0&&u.def.id===15).length; window._n0=n0; window.BOXFX_FORCE='a15'; G.boxes.push({x:P.x,y:P.y,t:0,life:26})")
        c.wait(.2); al = c.ev("[G.units.filter(u=>u.side===0&&u.def.id===15).map(u=>Math.round(u.x)), G.prince.x|0]"); c.ev("window.BOXFX_FORCE=null")
        check('reinforcement cache: 2 Aurelian Dragons appear at the prince', len(al[0]) == 2 and all(abs(x - al[1]) < 120 for x in al[0]), al)
    if PART in ('all', 'e'):
        c.ev("localStorage.setItem('wcrown_save_v1',%r)" % json.dumps(CLEAR)); c.nav(GAME, 1.5); c.ev("setLang('ko')")
        # daily boon
        c.ev("SAVE.daily=null; goTitle()"); tap(c, 'KeyD'); c.wait(.2)
        d1 = c.ev("JSON.stringify(dailyClaim('000000','atk'))"); d2 = c.ev("dailyClaim(ymd(),'def').ok"); d3 = c.ev("dailyClaim(ymd(),'def').ok"); c.ev("buildDaily()"); c.wait(.2); c.shot('daily.png')
        c.ev("closeDaily(); SAVE.diff='easy'; startBattle(3); G.tut=-1"); dm = c.ev("(()=>{const e=G.prince; e.hp=e.mhp=1e6; let a=0; for(let i=0;i<80;i++) a+=damage({dir:-1,def:{tags:[]},side:1},e,100,{}); return Math.round(a/80)})()")
        check('daily boon: wrong date refused, today accepted once, allies take -15% for 20 min', 'false' in d1 and d2 and not d3 and 60 < dm < 72 and c.ev("SAVE.daily.until-Date.now()>19*60e3"), f"{d1} {d2} {d3} dmg {dm}")
        c.ev("SAVE.daily=null")
        # stats panel (S)
        c.ev("goTitle()"); tap(c, 'KeyS'); c.wait(.2); st1 = c.ev("STATS_OPEN&&$('statsBody').querySelectorAll('.stT tr').length"); c.shot('stats_title.png'); tap(c, 'KeyS'); st2 = c.ev("STATS_OPEN")
        c.ev("SAVE.diff='extreme'; startBattle(25); G.tut=-1"); tap(c, 'KeyS'); st3 = c.ev("STATS_OPEN"); tap(c, 'KeyP'); tap(c, 'KeyS'); c.wait(.2); st4 = c.ev("[STATS_OPEN, $('statsBody').querySelectorAll('.stSk .off').length]"); c.shot('stats_battle.png'); tap(c, 'Escape'); c.ev("togglePause(false)")
        check('prince stats: S on title (7 rows), not while fighting, opens when paused', st1 == 7 and st2 is False and st3 is False and st4 == [True, 1], f"{st1} {st2} {st3} {st4}")
        # armory: sticky header + meaning units
        c.ev("SAVE.diff='easy'; goArmory()"); c.wait(.2); c.ev("document.querySelector('#armory .panel').scrollTop=9999"); c.wait(.2)
        ar = c.ev("(()=>{const p=document.querySelector('#armory .panel').getBoundingClientRect(), s=$('armShards').getBoundingClientRect(); return [s.top>=p.top-1&&s.bottom<=p.bottom, document.querySelectorAll('#armList .ad .mu').length, $('armHonor').children.length]})()"); c.shot('armory_sticky.png')
        check('armory: shard count stays visible when scrolled; text breaks by meaning unit', ar[0] and ar[1] > 20 and ar[2] >= 2, ar)
        # Thunder Crag rain
        c.ev("SAVE.diff='extreme'; startBattle(24); G.tut=-1; G.banner=null"); c.wait(.5); c.shot('rain_thunder.png'); c.ev("SAVE.diff='easy'")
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
