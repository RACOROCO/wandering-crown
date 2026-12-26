"""Bot sim: python tools/test/sim.py <tag> "from=31&to=40&reps=6&up=5[&ub=5&cr=0.9&diff=hard&items=1]"  -> prints a summary, writes <WC_OUT>/<tag>/sim.json"""
import sys, json, subprocess, os, pathlib
here = pathlib.Path(__file__).resolve().parent
tag, q = sys.argv[1], sys.argv[2]
r = subprocess.run([sys.executable, str(here / 'cdp.py'), tag, 'sim', q], capture_output=True, text=True, encoding='utf-8', errors='replace')
import tempfile
out = pathlib.Path(os.environ.get('WC_OUT') or pathlib.Path(tempfile.gettempdir()) / 'wc_test') / tag / 'sim.json'
res = json.loads(out.read_text() or '[]')
w = sum(o['win'] for o in res); f = sum(o['falls'] for o in res)
by = {}
for o in res: by.setdefault(o['s'], []).append(o['win'])
print(f"{tag}: win {w}/{len(res)} falls {f} avgT {sum(o['t'] for o in res)/max(1,len(res)):.0f}s")
print('  per stage:', ' '.join(f"{s}:{sum(v)}/{len(v)}" for s, v in sorted(by.items())))
errs = [l for l in r.stdout.splitlines() if l.startswith(('EXC', 'LOG error'))]
print('  errors:', errs[:3] or 'none')
