"""Live (GitHub Pages) phone check: python tools/test/live.py [url]  — installability, service worker, cache version, offline reload, errors."""
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else 'https://racoroco.github.io/wandering-crown/WanderingCrown.html'
sys.argv = [sys.argv[0], 'live', 'none']
exec(open(__file__.replace('live.py', 'cdp.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0])
p, ws = start(); c = C(ws); ok = True
try:
    c.call('Runtime.enable'); c.call('Log.enable'); c.call('Page.enable'); c.call('Network.enable')
    c.call('Emulation.setDeviceMetricsOverride', width=844, height=390, deviceScaleFactor=3, mobile=True)
    c.call('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=5)
    c.nav(URL + '?t=1', 4)
    inst = c.call('Page.getInstallabilityErrors'); print('installability errors:', inst.get('installabilityErrors'))
    c.ev("navigator.serviceWorker.ready.then(()=>1)", True); c.nav(URL, 3)
    ver = c.ev("GAME_VER"); sw = c.ev("navigator.serviceWorker.controller?'controlled':'none'"); caches_ = c.ev("caches.keys().then(k=>k.join(','))", True)
    print('game', ver, '| sw', sw, '| caches', caches_)
    c.call('Network.emulateNetworkConditions', offline=True, latency=0, downloadThroughput=-1, uploadThroughput=-1)
    c.nav(URL, 3); off = c.ev("typeof GAME_VER!=='undefined'?GAME_VER:'-'"); print('offline reload:', off)
    c.ev("startBattle(5)"); c.wait(2); print('touch UI:', c.ev("$('touch').classList.contains('on')"), 'VW', c.ev("VW"))
    errs = [l for l in c.logs if l.startswith('EXC')]; print('errors:', errs[:3] or 'none')
    ok = not inst.get('installabilityErrors') and sw == 'controlled' and off == ver and not errs
finally:
    ws.close(); p.terminate()
print('RESULT:', 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
