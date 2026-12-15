"""Inline js/*.js into one shareable HTML: dist/WanderingCrown_single.html"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'WanderingCrown.html').read_text(encoding='utf-8')
def inline(m):
    src = (root / m.group(1)).read_text(encoding='utf-8')
    return '<script>\n' + src.replace('</script', '<\\/script') + '\n</script>'
out = re.sub(r'<script src="([^"]+)"></script>', inline, html)
dist = root / 'dist'; dist.mkdir(exist_ok=True)
(dist / 'WanderingCrown_single.html').write_text(out, encoding='utf-8')
print('wrote', dist / 'WanderingCrown_single.html', len(out.encode('utf-8')) // 1024, 'KB')
