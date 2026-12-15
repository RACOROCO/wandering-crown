# -*- coding: utf-8 -*-
"""WANDERING CROWN dev dashboard builder.
Reads js/data.js (GAME_VER), CHANGELOG.md, dashboard/sim_latest.json, dashboard/archive/*.md, dashboard/shots/*
Writes dashboard/Dashboard_방랑의 왕관_(ver X_yy.mm.dd).html and an identical dashboard/index.html
(older Dashboard_*.html files of this game are removed; archive/ snapshots are untouched)."""
import datetime, glob, html, io, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'dashboard')
GAME = '방랑의 왕관'
E = html.escape

ver = re.search(r"GAME_VER\s*=\s*'([^']+)'", io.open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()).group(1)
today = datetime.date.today()

# ---- patch notes (collapsible) ----
cl = io.open(os.path.join(ROOT, 'CHANGELOG.md'), encoding='utf-8').read()
blocks = []
for i, blk in enumerate(re.split(r'\n## ', '\n' + cl)[1:]):
    head, *lines = blk.strip().split('\n')
    items = [l[2:].strip() for l in lines if l.startswith('- ')]
    li = ''.join('<li>%s</li>' % re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', re.sub(r'`(.+?)`', r'<code>\1</code>', E(x))) for x in items)
    blocks.append('<details%s><summary>%s</summary><ul>%s</ul></details>' % (' open' if i == 0 else '', E(head), li))
patch_html = '\n'.join(blocks)

# ---- sim grid ----
sim_html = '<p class="mut">시뮬레이션 결과 없음</p>'
sp = os.path.join(D, 'sim_latest.json')
if os.path.exists(sp):
    sim = json.load(io.open(sp, encoding='utf-8'))
    wins = sum(1 for o in sim if o['win'])
    cells = ''.join('<div class="st %s" title="S%d · %ds · 왕자 다운 %d"><b>%d</b><span>%s</span></div>' % (
        'w' if o['win'] else ('t' if o.get('timeout') else 'l'), o['s'], o['t'], o['falls'], o['s'],
        ('%d:%02d' % (o['t'] // 60, o['t'] % 60)) if o['win'] else ('TIME' if o.get('timeout') else 'LOSS')) for o in sim)
    sim_html = '<p class="mut">단순 AI 봇 · 강화 0단계 · %d스테이지 중 %d승 · 시간초과 %d건</p><div class="sgrid">%s</div>' % (
        len(sim), wins, sum(1 for o in sim if o.get('timeout')), cells)

# ---- archive ----
arch = sorted(glob.glob(os.path.join(D, 'archive', '*.md')), reverse=True)
arch_html = ''.join('<li><a href="archive/index.html">%s</a></li>' % E(os.path.basename(a)[:-3]) for a in arch) or '<li class="mut">아직 없음</li>'
dirs_html = ''
if arch:
    md = io.open(arch[0], encoding='utf-8').read()
    rows = [(m[0], m[2], m[1], m[3]) for m in re.findall(r'^- \*\*(DIR-\d+)\*\* \[([^\]]+)\] (.+)\n(?:  - 보고: (.*))?', md, re.M)]
    if rows:
        dirs_html = '<table><tr><th>ID</th><th>운영자 지시</th><th>상태</th><th>엔지니어 보고</th></tr>%s</table>' % ''.join(
            '<tr><td>%s</td><td>%s</td><td class="%s">%s</td><td>%s</td></tr>' % (E(a.strip()), E(b.strip()), 'ok' if '완료' in c else 'warn', E(c.strip()), E(d.strip())) for a, b, c, d in rows)

shots = sorted(os.listdir(os.path.join(D, 'shots'))) if os.path.isdir(os.path.join(D, 'shots')) else []
shots_html = ''.join('<figure><img src="shots/%s" loading="lazy"><figcaption>%s</figcaption></figure>' % (E(s), E(os.path.splitext(s)[0].replace('_', ' '))) for s in shots)

page = '''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HALO · 방랑의 왕관 (WANDERING CROWN) v%(ver)s</title><style>
:root{--bg:#070d1c;--card:#0d1a33;--line:rgba(127,227,255,.25);--neon:#7fe3ff;--aqua:#5cf2d6;--txt:#dcefff;--mut:#8fb2cc}
*{box-sizing:border-box;margin:0;padding:0}body{background:radial-gradient(ellipse at 20%% 0%%,#10244a 0%%,var(--bg) 60%%);color:var(--txt);font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;padding:20px;min-height:100vh}
.wrap{max-width:1120px;margin:0 auto}h1{font-size:24px;color:var(--neon);text-shadow:0 0 14px rgba(127,227,255,.6)}h1 small{font-size:14px;color:var(--mut);text-shadow:none;margin-left:8px}
.sub{color:var(--mut);font-size:13px;margin-top:4px}h2{font-size:16px;color:var(--aqua);margin:22px 0 8px}
.halo{margin:16px 0;padding:14px 18px;border:1px solid var(--line);border-radius:12px;background:linear-gradient(135deg,rgba(127,227,255,.08),rgba(74,168,255,.04));box-shadow:0 0 24px rgba(127,227,255,.08);font-size:14px;line-height:1.6}.halo b{color:var(--neon)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.kpi{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px}.kpi .v{font-size:26px;color:var(--neon);text-shadow:0 0 10px rgba(127,227,255,.5)}.kpi .l{font-size:12px;color:var(--mut)}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}.mut{color:var(--mut);font-size:13px;margin-bottom:8px}
table{width:100%%;border-collapse:collapse;font-size:13px}th,td{padding:7px 8px;border-bottom:1px solid rgba(127,227,255,.12);text-align:left;vertical-align:top}th{color:var(--mut);font-weight:normal;white-space:nowrap}td.ok,td.warn,td:first-child{white-space:nowrap}.ok{color:var(--aqua)}.warn{color:#ffd27a}
details{background:var(--card);border:1px solid var(--line);border-radius:10px;margin-bottom:8px}summary{cursor:pointer;padding:11px 14px;color:var(--neon);font-size:14.5px;list-style:none}summary::before{content:"▸ ";color:var(--aqua)}details[open] summary::before{content:"▾ "}
details ul{padding:0 18px 12px 34px}details li{font-size:13.5px;line-height:1.6;margin:3px 0}details b{color:var(--neon)}code{color:var(--aqua);font-size:12px}
.sgrid{display:grid;grid-template-columns:repeat(10,1fr);gap:5px}.st{border-radius:6px;padding:5px 0;text-align:center;font-size:11px;border:1px solid var(--line)}.st b{display:block;font-size:14px}.st.w{background:rgba(92,242,214,.12);color:var(--aqua)}.st.l{background:rgba(255,120,100,.12);color:#ff9a88;border-color:rgba(255,120,100,.35)}.st.t{background:rgba(255,210,122,.12);color:#ffd27a}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}figure{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}figure img{width:100%%;display:block}figcaption{font-size:12px;color:var(--mut);padding:6px 10px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:760px){.grid2{grid-template-columns:1fr}.sgrid{grid-template-columns:repeat(5,1fr)}}
ul.l{list-style:none}ul.l li{padding:5px 0;border-bottom:1px dashed rgba(127,227,255,.12);font-size:13.5px}ul.l li::before{content:"◆ ";color:var(--neon)}a{color:var(--neon)}.foot{color:var(--mut);font-size:12px;margin:24px 0;text-align:center}
</style></head><body><div class="wrap">
<h1>방랑의 왕관 · WANDERING CROWN<small>v%(ver)s · %(date)s</small></h1>
<div class="sub">HALO 개발 대시보드 · The Prince's Odyssey · 폴더 게임제작_ai › 게임_방랑의 왕관</div>
<div class="halo"><b id="greet">운영자님, 안녕하세요.</b><br>최신 빌드는 <b>v%(ver)s</b>입니다. 아래 패치 노트는 항목을 눌러 접고 펼 수 있습니다.
<br>▶ 바로 플레이: <a href="../WanderingCrown.html">WanderingCrown.html</a> (PC 키보드 · 모바일 가로 화면)</div>
<div class="kpis">
<div class="kpi"><div class="v">40</div><div class="l">스테이지 · 4챕터</div></div><div class="kpi"><div class="v">15</div><div class="l">아군 유닛 30G→300G</div></div>
<div class="kpi"><div class="v">45</div><div class="l">유닛 공격 모션</div></div><div class="kpi"><div class="v">5</div><div class="l">왕자 랜덤 검술</div></div>
<div class="kpi"><div class="v">12+4</div><div class="l">적 유닛 + 보스</div></div><div class="kpi"><div class="v">Q</div><div class="l">회복 키 (공격 동시 가능)</div></div></div>
<h2>오늘 운영자 지시 현황</h2><div class="card">%(dirs)s</div>
<h2>패치 노트 (접기 / 펼치기)</h2>%(patch)s
<h2>40스테이지 밸런스 시뮬레이션</h2><div class="card">%(sim)s</div>
<div class="grid2"><div><h2>조작</h2><div class="card"><ul class="l">
<li>W A S D / 방향키 — 이동</li><li>Space — 공격 (5종 랜덤 검술)</li><li>Q 누르는 동안 — 회복 (공격 가능, 이동 불가)</li><li>1 ~ 0 / 카드 클릭 — 용병 소환</li><li>P · Esc — 일시정지, M — 음악</li><li>모바일 — 왼쪽 스틱, STRIKE · MEND 버튼, 세로 화면이면 가로 전환 안내</li></ul></div></div>
<div><h2>일일 아카이브</h2><div class="card"><ul class="l">%(arch)s</ul></div></div></div>
<h2>스크린샷</h2><div class="shots">%(shots)s</div>
<div class="foot">자동 생성: tools/build_dashboard.py · %(now)s</div></div>
<script>const h=new Date().getHours();document.getElementById('greet').textContent='운영자님, '+(h<6?'늦은 밤까지 수고 많으십니다.':h<12?'좋은 아침입니다.':h<18?'좋은 오후입니다.':'좋은 저녁입니다.');</script>
</body></html>''' % dict(ver=E(ver), date=today.isoformat(), dirs=dirs_html or '<p class="mut">아카이브 없음</p>', patch=patch_html, sim=sim_html,
                          arch=arch_html, shots=shots_html, now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M'))

name = 'Dashboard_%s_(ver %s_%s).html' % (GAME, ver, today.strftime('%y.%m.%d'))
for old in glob.glob(os.path.join(D, 'Dashboard_*.html')):
    if os.path.basename(old) != name: os.remove(old)
for fn in (name, 'index.html'):
    io.open(os.path.join(D, fn), 'w', encoding='utf-8').write(page)
print('wrote', name, '+ index.html', len(page.encode('utf-8')) // 1024, 'KB')
