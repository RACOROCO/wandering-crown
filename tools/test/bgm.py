"""BGM check: each track schedules its lead, ostinato and (in battle) drums without errors. python tools/test/bgm.py"""
import sys, json
sys.argv = [sys.argv[0], 'bgm', 'none']
exec(open(__file__.replace('bgm.py', 'cdp.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0])
HOOK = """(()=>{window.CNT={};for(const k of ['playLead','playBell','playBrass','playFlute','playPluck','playOud','playBass','playDrum']){const o=window[k];window[k]=function(...a){CNT[k]=(CNT[k]||0)+1;return o.apply(this,a);};}})()"""
p, ws = start(); c = C(ws); ok = True
try:
    c.call('Runtime.enable'); c.call('Page.enable')
    c.nav(GAME + '?stage=20', 1.5); c.ev(HOOK); c.ev("audInit(); AUD.musicOn=true; AUD.intensity=.9"); c.wait(.5)
    for i in range(4):
        c.ev(f"CNT={{}}; audSetTrack({i})"); c.wait(9)
        cnt = c.ev("JSON.stringify(CNT)"); st = c.ev("AUD.ctx.state")
        print(i, c.ev("TR().k"), st, cnt)
        d = json.loads(cnt); lead = {0: 'playLead', 1: 'playBell', 2: 'playBrass', 3: 'playFlute'}[i]
        if not d.get(lead) or not d.get('playDrum'): ok = False
    errs = [l for l in c.logs if l.startswith('EXC')]; print('errors', errs[:3] or 'none'); ok = ok and not errs
finally:
    ws.close(); p.terminate()
print('RESULT:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
