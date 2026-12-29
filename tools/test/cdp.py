"""Headless-Chrome (CDP) harness for WANDERING CROWN tests and bot sims.
Needs: Google Chrome + Python with `websocket-client`.  Env: WC_GAME (html path), WC_OUT (output dir), CHROME (exe path)."""
import json, subprocess, sys, time, os, base64, urllib.request, websocket, pathlib, tempfile
CHROME = os.environ.get('CHROME') or next((p for p in [r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe", "/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"] if os.path.exists(p)), 'chrome')
GAME = pathlib.Path(os.environ.get('WC_GAME') or pathlib.Path(__file__).resolve().parents[2] / 'WanderingCrown.html').resolve().as_uri()
OUT = pathlib.Path(os.environ.get('WC_OUT') or pathlib.Path(tempfile.gettempdir()) / 'wc_test') / (sys.argv[1] if len(sys.argv) > 1 else 'run'); OUT.mkdir(parents=True, exist_ok=True)
import random
import socket
with socket.socket() as _s: _s.bind(('127.0.0.1', 0)); PORT = _s.getsockname()[1]   # a free port, so tests can run side by side

def start():
    ud = tempfile.mkdtemp(prefix='wc_chrome_')
    p = subprocess.Popen([CHROME, '--headless=new', f'--remote-debugging-port={PORT}', f'--user-data-dir={ud}',
        '--autoplay-policy=no-user-gesture-required', '--window-size=1280,720', *(['--disable-gpu'] if os.environ.get('WC_CPU') else ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist']), '--allow-file-access-from-files', 'about:blank'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try:
            tabs = json.loads(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json').read()); break
        except Exception: time.sleep(.2)
    tab = [t for t in tabs if t['type'] == 'page'][0]
    ws = websocket.create_connection(tab['webSocketDebuggerUrl'], timeout=600)
    return p, ws

class C:
    def __init__(s, ws): s.ws = ws; s.i = 0; s.logs = []
    def call(s, m, **params):
        s.i += 1; i = s.i
        s.ws.send(json.dumps({'id': i, 'method': m, 'params': params}))
        while True:
            r = json.loads(s.ws.recv())
            if r.get('id') == i: return r.get('result', r.get('error'))
            meth = r.get('method')
            if meth == 'Runtime.exceptionThrown':
                d = r['params']['exceptionDetails']; s.logs.append('EXC ' + json.dumps(d.get('exception', {}).get('description', d.get('text')))[:600])
            elif meth == 'Runtime.consoleAPICalled':
                s.logs.append('CON ' + ' '.join(str(a.get('value', a.get('description', ''))) for a in r['params']['args'])[:400])
            elif meth == 'Log.entryAdded':
                e = r['params']['entry']; s.logs.append('LOG ' + e.get('level', '') + ' ' + e.get('text', '')[:400])
    def ev(s, expr, aw=False):
        r = s.call('Runtime.evaluate', expression=expr, awaitPromise=aw, returnByValue=True)
        return r.get('result', {}).get('value') if isinstance(r, dict) else r
    def shot(s, name):
        for _ in range(3):   # a busy computer can miss one frame
            r = s.call('Page.captureScreenshot', format='png')
            if 'data' in r: break
            time.sleep(1)
        (OUT / name).write_bytes(base64.b64decode(r['data']))
    def nav(s, url, wait=1.5):
        s.ev('window.__old=1'); s.call('Page.navigate', url=url); t0 = time.time()
        while time.time() - t0 < 40 and not s.ev("!window.__old&&document.readyState==='complete'&&typeof MODE!=='undefined'"): time.sleep(.1)
        t = time.time()   # the page is ready; now let it run for the time asked for
        while time.time() - t < wait: s.ev('1'); time.sleep(.1)
    def wait(s, sec):
        t = time.time()
        while time.time() - t < sec: s.ev('1'); time.sleep(.1)

if __name__ == '__main__':
    mode = sys.argv[2] if len(sys.argv) > 2 else 'shots'
    p, ws = start(); c = C(ws)
    try:
        c.call('Runtime.enable'); c.call('Log.enable'); c.call('Page.enable')
        c.call('Emulation.setDeviceMetricsOverride', width=1280, height=720, deviceScaleFactor=1, mobile=False)
        if mode == 'shots':
            c.nav(GAME, 2.5); c.shot('01_title.png')
            c.ev("goMap()"); c.wait(.6); c.shot('02_map.png')
            c.ev("SAVE.unlocked=40;goBrief(10)"); c.wait(.6); c.shot('03_brief.png')
            c.ev("goCodex()"); c.wait(.6); c.shot('04_codex.png')
            c.ev("goArmory()"); c.wait(.5); c.shot('05_armory.png')
            for st, t in [(3, 25), (10, 50), (27, 35), (40, 55)]:
                c.nav(GAME + f'?stage={st}&bot=1', 1.0)
                c.ev("G.gold+=3000"); c.wait(t)
                c.shot(f'10_battle_s{st}.png')
                info = c.ev("JSON.stringify({t:G.t|0,units:G.units.length,allies:G.allies.length,enemies:G.enemies.length,over:G.over,gold:G.gold|0,cam:G.camX|0})")
                print('stage', st, info)
            # hover tooltip
            c.nav(GAME + '?stage=12', 1.5)
            c.ev("showTip(UNITS[5],G.cardEls[6].el,true)"); c.wait(.3); c.shot('20_tooltip.png')
            c.ev("hideTip();showTip(UNITS[14],G.cardEls[15].el,false)"); c.wait(.3); c.shot('21_tooltip_locked.png')
        elif mode == 'sim':
            q = sys.argv[3] if len(sys.argv) > 3 else 'from=1&to=40'
            c.nav(GAME + '?sim=1&' + q, 1.0)
            t0 = time.time()
            while not c.ev('window.SIMDONE') and time.time() - t0 < 1500: time.sleep(2)
            res = c.ev('JSON.stringify(window.SIMRES)'); print('raw', (res or '')[:200], c.ev('location.search'))
            (OUT / 'sim.json').write_text(res or '[]')
            for o in json.loads(res or '[]'):
                print(f"S{o['s']:>2} {'WIN ' if o['win'] else ('TIME' if o['timeout'] else 'LOSS')} t={o['t']:>4}s falls={o['falls']} kills={o['kills']}/{o['host']} left={o['left']} sum={o['summons']}")
        print('\n'.join(c.logs[:40]) or 'no console errors')
    finally:
        ws.close(); p.terminate()
