# -*- coding: utf-8 -*-
"""WANDERING PRINCE dev dashboard builder.
Reads js/data.js (GAME_VER), CHANGELOG.md, tools/dashboard/{benchmarks.json,strategy.html} (menus 2-3), dashboard/sim_latest.json, dashboard/archive/*.md, dashboard/shots/*
Writes dashboard/Dashboard_방랑의 왕자_(ver X_yy.mm.dd).html and an identical dashboard/index.html
(older Dashboard_*.html files of this game are removed; archive/ snapshots are untouched)."""
import datetime, glob, html, io, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'dashboard')
GAME = '방랑의 왕자'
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

# ---- menus 2 · 3: benchmark + business strategy (sources in tools/dashboard/, rendered only inside this one dashboard) ----
SRC = os.path.join(ROOT, 'tools', 'dashboard')
stp = os.path.join(SRC, 'strategy.html')
strategy_html = re.sub(r'^<!--.*?-->\s*', '', io.open(stp, encoding='utf-8').read(), flags=re.S) if os.path.exists(stp) else '<p class="mut">없음</p>'
bench_html = '<p class="mut">없음</p>'
bp = os.path.join(SRC, 'benchmarks.json')
if os.path.exists(bp):
    bm = json.load(io.open(bp, encoding='utf-8'))
    crit = bm['criteria']; tw = sum(c['w'] for c in crit)
    for g in bm['games']: g['score'] = round(sum(g['s'][c['k']] * c['w'] for c in crit) * 100 / (5 * tw))
    games = sorted(bm['games'], key=lambda g: -g['score'])
    crit_rows = ''.join('<tr><td>%s</td><td>%d%%</td><td>%s</td></tr>' % (E(c['name']), c['w'], E(c['desc'])) for c in crit)
    head = ''.join('<th class="c">%s</th>' % E(c['name']) for c in crit)
    rank_rows = ''
    for i, g in enumerate(games):
        cells = ''.join('<td class="c"><span class="sc s%d" title="%s">%d</span></td>' % (g['s'][c['k']], E(g['why'][c['k']]), g['s'][c['k']]) for c in crit)
        rank_rows += '<tr%s><td>%d. <b>%s</b><br><small class="mut">%s · %s</small></td><td class="barc"><div class="bbar"><i style="width:%d%%"></i></div><span class="bv">%d</span></td>%s<td class="mut">%s</td></tr>' % (
            ' class="pickrow"' if i == 0 else '', i + 1, E(g['name']), E(g['dev']), E(g['since']), g['score'], g['score'], cells, E(g['checked']))
    det = ''
    for i, g in enumerate(games):
        why = ''.join('<tr><td>%s</td><td class="c"><span class="sc s%d">%d</span></td><td>%s</td></tr>' % (E(c['name']), g['s'][c['k']], g['s'][c['k']], E(g['why'][c['k']])) for c in crit)
        src = ' · '.join('<a href="%s">%s</a>' % (E(u), E(t)) for t, u in g['src'])
        det += ('<details><summary>%d. %s — 유사도 %d점</summary><div class="dpad"><table>%s</table>'
                '<ul class="l"><li>유통 · 유료화: %s</li><li>규모: %s</li><li>가져올 점: %s</li><li>피할 점: %s</li><li>출처: %s · 확인 %s</li></ul></div></details>') % (
            i + 1, E(g['name']), g['score'], why, E(g['bm']), E(g['scale']), E(g['take']), E(g['avoid']), src, E(g['checked']))
    log = ''.join('<li><b>%s</b> — %s</li>' % (E(d), E(t)) for d, t in reversed(bm['log']))
    bench_html = ('<p class="mut">방랑의 왕자와 얼마나 닮았는지를 엔지니어가 정한 준거 5개로 점수화했습니다 (각 1~5점 × 가중치 → 100점 만점). 점수 칸에 마우스를 올리면 판정 근거가 보입니다. '
                  '다음 점검 예정: <b>%s</b> · 최종 갱신: <b>%s</b></p>'
                  '<div class="h3">판정 준거</div><table class="crit"><tr><th>준거</th><th>가중치</th><th>무엇을 보나</th></tr>%s</table>'
                  '<div class="h3">유사도 순위</div><div style="overflow-x:auto"><table class="rank"><tr><th>게임</th><th>유사도 (100점)</th>%s<th>확인일</th></tr>%s</table></div>'
                  '<div class="h3">게임별 판정 근거 · 사업 사례</div>%s'
                  '<div class="h3">최신화 기록</div><ul class="l">%s</ul>') % (
        E(bm.get('next_check', '')), E(bm['log'][-1][0] if bm['log'] else ''), crit_rows, head, rank_rows, det, log)

# ---- sim grid ----
sim_html = '<p class="mut">시뮬레이션 결과 없음</p>'
sp = os.path.join(D, 'sim_latest.json')
if os.path.exists(sp):
    sim = json.load(io.open(sp, encoding='utf-8'))
    wins = sum(1 for o in sim if o['win'])
    cells = ''.join('<div class="st %s" title="S%d · %ds · 왕자 다운 %d"><b>%d</b><span>%s</span></div>' % (
        'w' if o['win'] else ('t' if o.get('timeout') else 'l'), o['s'], o['t'], o['falls'], o['s'],
        ('%d:%02d' % (o['t'] // 60, o['t'] % 60)) if o['win'] else ('TIME' if o.get('timeout') else 'LOSS')) for o in sim)
    sim_html = '<p class="mut">현재 설정(1골드 = HP 2) · 단순 AI 봇 · 강화 0단계 · %d스테이지 중 %d승 · 시간초과 %d건</p><div class="sgrid">%s</div>' % (
        len(sim), wins, sum(1 for o in sim if o.get('timeout')), cells)

# ---- Q heal economy: bot win rate per gold:HP ratio ----
heal_html = ''
hp_ = os.path.join(D, 'heal_balance.json')
if os.path.exists(hp_):
    hb = json.load(io.open(hp_, encoding='utf-8'))
    def bar_row(r):
        w = [x['wins'] for x in r['runs']]; mean = sum(w) / len(w)
        val = ('평균 %.0f승<small>%s · %d회 실행</small>' % (mean, ' · '.join(map(str, w)), len(w))) if len(w) > 1 else '%d승' % w[0]
        rng = ('<i class="hr" style="left:%.2f%%;width:%.2f%%"></i>' % (min(w) / 40 * 100, (max(w) - min(w)) / 40 * 100)) if len(w) > 1 else ''
        tip = '<br>'.join('%s챕터 I %d · II %d · III %d · IV %d · 회복 HP %s · 회복 골드 %s · 왕자 다운 %d' % (
            ('%d회차: ' % (i + 1)) if len(w) > 1 else '', *x['chapters'], format(x['healHP'], ','), format(x['healG'], ','), x['falls']) for i, x in enumerate(r['runs']))
        badge = '<em class="pick">채택</em>' if r.get('chosen') else ''
        return ('<div class="hrow%s" tabindex="0"><div class="hl">%s%s<small>회복 속도 %s/초%s</small></div>'
                '<div class="ht"><i class="hb" style="width:%.2f%%"></i>%s</div><div class="hv">%s</div><div class="htip">%s</div></div>') % (
            ' chosen' if r.get('chosen') else '', E(r['label']), badge, E(r['speed']), (' · ' + E(r['note'])) if r.get('note') else '',
            mean / 40 * 100, rng, val, tip)
    panels = ''.join('<div class="hpanel"><h3>%s</h3><p class="mut">%s</p>%s<div class="hax"><span>0</span><span>10</span><span>20</span><span>30</span><span>40승</span></div></div>' % (
        E(g['title']), E(g['desc']), ''.join(bar_row(r) for r in g['rows'])) for g in hb['groups'])
    trows = ''.join('<tr%s><td>%s</td><td>%s</td><td>%s</td><td>%s/초</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (
        ' class="pickrow"' if r.get('chosen') else '', E(g['title']), E(r['label']) + (' (채택)' if r.get('chosen') else ''), E(r['ratio']), E(r['speed']),
        ' · '.join(str(x['wins']) for x in r['runs']), ' / '.join('-'.join(map(str, x['chapters'])) for x in r['runs']),
        ' · '.join(format(x['healHP'], ',') for x in r['runs']), ' · '.join(format(x['healG'], ',') for x in r['runs']))
        for g in hb['groups'] for r in g['rows'])
    sv = hb['survival']
    srows = ''.join('<tr%s><td>%s</td><td>%s</td><td>%s</td><td>%s</td>%s</tr>' % (
        ' class="pickrow"' if r.get('chosen') else '', E(r['cond']) + (' (채택)' if r.get('chosen') else ''), E(r['inc']), E(r['ratio']), E(r['speed']),
        ''.join('<td class="%s">%s</td>' % ('warn' if v == '생존' else '', ('120초 생존' if v == '생존' else '%d초' % v)) for v in r['v'])) for r in sv['rows'])
    heal_html = ('<div class="halo" style="margin-top:0"><b>채택: 1골드 = HP 2</b> · 회복 속도 최대 HP의 초당 4.5%% · 치유의 의식 강화 1등급마다 골드당 회복량 +15%% (5등급 1골드 = HP 3.5)'
                 '<br>%s 막대에 마우스를 올리거나 누르면 챕터별 승수와 회복에 쓴 골드가 보입니다.</div>'
                 '<div class="grid2">%s</div>'
                 '<details><summary>표로 보기 — 설정별 승수 · 챕터별(I-II-III-IV) · 회복량 · 회복 골드</summary><div style="padding:0 14px 12px;overflow-x:auto"><table>'
                 '<tr><th>봇</th><th>설정</th><th>골드 : HP</th><th>회복 속도</th><th>승 (40중)</th><th>챕터별 승</th><th>회복 HP</th><th>회복 골드</th></tr>%s</table></div></details>'
                 '<h3 class="h3">왕자 혼자 버티기 시험 — 무적인지 확인</h3><p class="mut">%s</p><div style="overflow-x:auto"><table>'
                 '<tr><th>조건</th><th>회복에 쓴 수입</th><th>골드 : HP</th><th>회복 속도</th>%s</tr>%s</table></div>') % (
        E(hb['note']), panels, trows, E(sv['desc']), ''.join('<th>%s</th>' % E(x) for x in sv['stages']), srows)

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

sb = sorted(glob.glob(os.path.join(D, 'StageBalance_*.html')))
stage_link = ('<br>▶ 스테이지 · 보스 밸런스 리포트: <a href="%s">%s</a> (1~40스테이지 출몰 적 · 보스 체력 시각화)' % (
    E(os.path.basename(sb[-1])), E(os.path.basename(sb[-1])))) if sb else ''
shots = sorted(os.listdir(os.path.join(D, 'shots'))) if os.path.isdir(os.path.join(D, 'shots')) else []
shots_html = ''.join('<figure><img src="shots/%s" loading="lazy"><figcaption>%s</figcaption></figure>' % (E(s), E(os.path.splitext(s)[0].replace('_', ' '))) for s in shots)

page = '''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HALO · 방랑의 왕자 (WANDERING PRINCE) v%(ver)s</title><style>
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
.hpanel{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}.hpanel h3,.h3{font-size:14.5px;color:var(--neon);font-weight:normal;margin-bottom:4px}.h3{margin:18px 0 4px}
.hrow{position:relative;display:grid;grid-template-columns:190px 1fr 118px;gap:10px;align-items:center;padding:7px 4px;border-radius:6px;outline:none}.hrow:hover,.hrow:focus{background:rgba(127,227,255,.07)}
.hl{font-size:13px;line-height:1.25}.hl small{display:block;color:var(--mut);font-size:11px}.pick{font-style:normal;font-size:11px;color:#06141c;background:var(--neon);border-radius:3px;padding:0 5px;margin-left:6px}
.ht{position:relative;height:14px;background:linear-gradient(90deg,transparent calc(25%% - 1px),rgba(127,227,255,.12) 25%%,transparent calc(25%% + 1px),transparent calc(50%% - 1px),rgba(127,227,255,.12) 50%%,transparent calc(50%% + 1px),transparent calc(75%% - 1px),rgba(127,227,255,.12) 75%%,transparent calc(75%% + 1px))}
.hb{position:absolute;left:0;top:0;bottom:0;background:var(--neon);border-radius:0 4px 4px 0}.hr{position:absolute;top:50%%;height:2px;margin-top:-1px;background:var(--txt);box-shadow:0 0 0 2px var(--card)}
.hv{font-size:12.5px;color:var(--txt);white-space:nowrap}.hv small{display:block;font-size:11px;color:var(--mut);font-weight:normal}.chosen .hv{font-weight:bold}
.htip{display:none;position:absolute;left:190px;top:100%%;z-index:5;background:#050b18;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;color:var(--txt);box-shadow:0 8px 24px rgba(0,0,0,.5);white-space:nowrap}.hrow:hover .htip,.hrow:focus .htip{display:block}
.hax{display:grid;grid-template-columns:190px 1fr 118px;gap:10px;font-size:11px;color:var(--mut);padding:2px 4px}.hax span{grid-column:2;grid-row:1}.hax span:nth-child(1){justify-self:start}.hax span:nth-child(2){justify-self:start;margin-left:25%%;transform:translateX(-50%%)}.hax span:nth-child(3){justify-self:center}.hax span:nth-child(4){justify-self:end;margin-right:25%%;transform:translateX(50%%)}.hax span:nth-child(5){justify-self:end}
tr.pickrow td{background:rgba(127,227,255,.07)}@media(max-width:760px){.hrow{grid-template-columns:1fr 96px;row-gap:4px}.hl{grid-column:1/-1}.hax{grid-template-columns:1fr 96px}.hax span{grid-column:1}.hax span:nth-child(2),.hax span:nth-child(3),.hax span:nth-child(4){display:none}.htip{left:0;white-space:normal}}
ul.l{list-style:none}
.menu{display:flex;gap:6px;margin:16px 0 4px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg,#050b18);z-index:9;padding-top:6px;overflow-x:auto}.menu a{padding:9px 16px;border:1px solid var(--line);border-bottom:none;border-radius:10px 10px 0 0;color:var(--mut);text-decoration:none;font-size:14px;white-space:nowrap}@media(max-width:760px){.menu a{padding:8px 10px;font-size:13px}}.menu a.on{color:var(--neon);background:var(--card);box-shadow:0 -4px 14px rgba(127,227,255,.12)}
body.js .tab{display:none}body.js .tab.on{display:block}
td.c,th.c{text-align:center;white-space:nowrap}.sc{display:inline-block;min-width:24px;padding:2px 0;border-radius:4px;font-size:12px;border:1px solid var(--line);cursor:help}.sc.s5{color:#06141c;background:var(--neon)}.sc.s4{color:var(--neon);background:rgba(127,227,255,.22)}.sc.s3{color:var(--txt);background:rgba(127,227,255,.1)}.sc.s2,.sc.s1{color:var(--mut)}
td.barc{min-width:170px;white-space:nowrap}.bbar{display:inline-block;width:120px;height:8px;background:rgba(127,227,255,.1);border-radius:0 4px 4px 0;vertical-align:middle}.bbar i{display:block;height:100%%;background:var(--neon);border-radius:0 4px 4px 0}.bv{margin-left:8px;color:var(--txt);font-size:13px}
.dpad{padding:0 14px 12px}table.crit td:first-child{color:var(--neon)}ul.l{list-style:none}ul.l li{padding:5px 0;border-bottom:1px dashed rgba(127,227,255,.12);font-size:13.5px}ul.l li::before{content:"◆ ";color:var(--neon)}a{color:var(--neon)}.foot{color:var(--mut);font-size:12px;margin:24px 0;text-align:center}
</style></head><body><div class="wrap">
<h1>방랑의 왕자 · WANDERING PRINCE<small>v%(ver)s · %(date)s</small></h1>
<div class="sub">HALO 개발 대시보드 · The Last Heir's Odyssey · 폴더 게임제작_ai › 게임_방랑의 왕관</div>
<div class="halo"><b id="greet">운영자님, 안녕하세요.</b><br>최신 빌드는 <b>v%(ver)s</b>입니다. 위 메뉴에서 <b>개발 현황 · 유사 게임 벤치마크 · 사업 전략</b>을 고를 수 있고, 패치 노트는 항목을 눌러 접고 펼 수 있습니다.
<br>▶ 바로 플레이: <a href="../WanderingCrown.html">WanderingCrown.html</a> (PC 키보드 · 모바일 가로 화면)%(stagelink)s</div>
<nav class="menu" id="menu"><a href="#dev" data-t="dev">개발 현황</a><a href="#bench" data-t="bench">유사 게임 벤치마크</a><a href="#biz" data-t="biz">사업 전략</a></nav>
<section class="tab" id="tab-dev">
<div class="kpis">
<div class="kpi"><div class="v">40</div><div class="l">스테이지 · 4챕터</div></div><div class="kpi"><div class="v">15</div><div class="l">아군 유닛 30G→300G</div></div>
<div class="kpi"><div class="v">45</div><div class="l">유닛 공격 모션</div></div><div class="kpi"><div class="v">5</div><div class="l">왕자 랜덤 검술</div></div>
<div class="kpi"><div class="v">12+4</div><div class="l">적 유닛 + 보스</div></div><div class="kpi"><div class="v">1 : 2</div><div class="l">Q 회복 골드 : HP</div></div></div>
<h2>오늘 운영자 지시 현황</h2><div class="card">%(dirs)s</div>
<h2>패치 노트 (접기 / 펼치기)</h2>%(patch)s
<h2>Q 회복 · 골드 비율별 AI 봇 승률</h2>%(heal)s
<h2>40스테이지 밸런스 시뮬레이션</h2><div class="card">%(sim)s</div>
<div class="grid2"><div><h2>조작</h2><div class="card"><ul class="l">
<li>W A S D / 방향키 — 이동</li><li>Space — 공격 (5종 랜덤 검술)</li><li>Q 누르는 동안 — 골드로 회복, 1골드 = HP 2 (공격 가능, 이동 불가)</li><li>1 ~ 0 / 카드 클릭 — 용병 소환</li><li>P · Esc — 일시정지, 다시 누르면 계속 (일시정지 중 R 재시작 · B 지도로), M — 음악</li><li>모바일 — 왼쪽 스틱, STRIKE · HEAL 버튼 (HEAL은 스틱 위에도 하나 더), 세로 화면이면 가로 전환 안내</li></ul></div></div>
<div><h2>일일 아카이브</h2><div class="card"><ul class="l">%(arch)s</ul></div></div></div>
<h2>스크린샷</h2><div class="shots">%(shots)s</div>
</section>
<section class="tab" id="tab-bench"><h2>유사 선행 게임 벤치마크</h2><div class="card">%(bench)s</div></section>
<section class="tab" id="tab-biz"><h2>사업 전략 · 유입 퍼널 · 유료화 (자체 분석)</h2><div class="card">%(strategy)s</div></section>
<div class="foot">자동 생성: tools/build_dashboard.py · %(now)s</div></div>
<script>const h=new Date().getHours();document.getElementById('greet').textContent='운영자님, '+(h<6?'늦은 밤까지 수고 많으십니다.':h<12?'좋은 아침입니다.':h<18?'좋은 오후입니다.':'좋은 저녁입니다.');</script>
<script>document.body.classList.add('js');function tab(t){if(!document.getElementById('tab-'+t))t='dev';document.querySelectorAll('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));document.querySelectorAll('#menu a').forEach(a=>a.classList.toggle('on',a.dataset.t===t));}
document.querySelectorAll('#menu a').forEach(a=>a.onclick=e=>{e.preventDefault();history.replaceState(null,'','#'+a.dataset.t);tab(a.dataset.t);scrollTo(0,0);});tab(location.hash.slice(1));addEventListener('hashchange',()=>tab(location.hash.slice(1)));</script>
</body></html>''' % dict(ver=E(ver), date=today.isoformat(), dirs=dirs_html or '<p class="mut">아카이브 없음</p>', patch=patch_html, strategy=strategy_html, bench=bench_html, sim=sim_html, heal=heal_html or '<p class="mut">기록 없음</p>',
                          arch=arch_html, shots=shots_html, stagelink=stage_link, now=datetime.datetime.now().strftime('%Y-%m-%d %H:%M'))

name = 'Dashboard_%s_(ver %s_%s).html' % (GAME, ver, today.strftime('%y.%m.%d'))
for old in glob.glob(os.path.join(D, 'Dashboard_*.html')):
    if os.path.basename(old) != name: os.remove(old)
for fn in (name, 'index.html'):
    io.open(os.path.join(D, fn), 'w', encoding='utf-8').write(page)
print('wrote', name, '+ index.html', len(page.encode('utf-8')) // 1024, 'KB')
