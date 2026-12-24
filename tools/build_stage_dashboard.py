# -*- coding: utf-8 -*-
"""WANDERING CROWN — stage, boss & unit balance dashboard (separate from the main dev dashboard).
Reads dashboard/stage_balance.json (enemy roster per stage, unit/enemy/boss profiles, boss sweep sims),
dashboard/unit_portraits.json (portraits drawn by the game's own art.js) and dashboard/sim_latest.json
(40-stage bot run). The CDP collector that makes these lives in the session scratchpad (wc_stage.py).
Writes one self-contained HTML: dashboard/StageBalance_방랑의 왕관_(ver X_yy.mm.dd).html
(older StageBalance_*.html are removed)."""
import datetime, glob, io, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'dashboard')
data = json.load(io.open(os.path.join(D, 'stage_balance.json'), encoding='utf-8'))
sp = os.path.join(D, 'sim_latest.json')
data['sim'] = json.load(io.open(sp, encoding='utf-8')) if os.path.exists(sp) else []
pp = os.path.join(D, 'unit_portraits.json')
pics = json.load(io.open(pp, encoding='utf-8')) if os.path.exists(pp) else {}
# stage 10 boss before the v0.1.8 change (operator chose B': 3,700 HP, marches at 30 s)
data['before10'] = {'hp': 5200, 'at': 12, 'ver': '0.1.7'}
today = datetime.date.today()
data['built'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')

PAGE = r'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HALO · 방랑의 왕관 스테이지 · 보스 · 유닛 밸런스</title><style>
:root{--bg:#070d1c;--card:#0d1a33;--line:rgba(127,227,255,.25);--neon:#7fe3ff;--aqua:#5cf2d6;--txt:#dcefff;--mut:#8fb2cc;
 --s1:#338ced;--s2:#e76624;--good:#0aac23;--crit:#dc3c3d;--q1:#1757ac;--q2:#2370cd;--q3:#338ced;--q4:#6aabf1;--q5:#9dc8f7}
*{box-sizing:border-box;margin:0;padding:0}body{background:radial-gradient(ellipse at 20% 0%,#10244a 0%,var(--bg) 60%);color:var(--txt);font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;padding:20px;min-height:100vh}
.wrap{max-width:1120px;margin:0 auto}h1{font-size:24px;color:var(--neon);text-shadow:0 0 14px rgba(127,227,255,.6)}h1 small{font-size:14px;color:var(--mut);text-shadow:none;margin-left:8px}
.sub{color:var(--mut);font-size:13px;margin-top:4px}.sub a{color:var(--neon)}h2{font-size:16px;color:var(--aqua);margin:26px 0 8px}h3{font-size:14px;color:var(--neon);font-weight:normal;margin-bottom:6px}
.halo{margin:16px 0;padding:14px 18px;border:1px solid var(--line);border-radius:12px;background:linear-gradient(135deg,rgba(127,227,255,.08),rgba(74,168,255,.04));box-shadow:0 0 24px rgba(127,227,255,.08);font-size:14px;line-height:1.7}.halo b{color:var(--neon)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.kpi{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.kpi .v{font-size:24px;color:var(--neon);text-shadow:0 0 10px rgba(127,227,255,.5)}.kpi .v small{font-size:13px;color:var(--mut);text-shadow:none;margin-left:4px}.kpi .v s{font-size:15px;color:var(--mut);text-shadow:none;margin-right:6px}.kpi .l{font-size:12.5px;color:var(--txt);margin-top:2px}.kpi .d{font-size:11.5px;color:var(--mut);margin-top:3px;line-height:1.45}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px 16px}.mut{color:var(--mut);font-size:13px;line-height:1.6;margin-bottom:8px}.mut b{color:var(--txt)}
.legend{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--txt);margin:2px 0 8px}.legend i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px}.legend i.dia{transform:rotate(45deg) scale(.85);border-radius:2px}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}svg{display:block;width:100%;height:auto}svg text{font-family:inherit}
.tip{position:fixed;z-index:50;pointer-events:none;background:#050b18;border:1px solid var(--line);border-radius:8px;padding:8px 11px;font-size:12px;line-height:1.6;color:var(--txt);box-shadow:0 8px 24px rgba(0,0,0,.55);max-width:300px;display:none}.tip b{color:var(--neon)}.tip .k{color:var(--mut)}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.grid2{display:grid;grid-template-columns:1.25fr 1fr;gap:12px}.grid2e{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:820px){.grid3,.grid2,.grid2e{grid-template-columns:1fr}}
table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{padding:6px 8px;border-bottom:1px solid rgba(127,227,255,.12);text-align:right;white-space:nowrap}th{color:var(--mut);font-weight:normal}td:first-child,th:first-child,td.l,th.l{text-align:left}tr.boss td{color:#ffc8a8}tr.now td{background:rgba(127,227,255,.07)}
details{background:var(--card);border:1px solid var(--line);border-radius:10px;margin-top:8px}summary{cursor:pointer;padding:10px 14px;color:var(--neon);font-size:13.5px;list-style:none}summary::before{content:"▸ ";color:var(--aqua)}details[open] summary::before{content:"▾ "}details .scroll{padding:0 14px 12px}
ul.l{list-style:none}ul.l li{padding:6px 0;border-bottom:1px dashed rgba(127,227,255,.12);font-size:13.5px;line-height:1.6}ul.l li::before{content:"◆ ";color:var(--neon)}ul.l b{color:var(--neon)}
.ctrl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:4px 0 12px;font-size:12.5px;color:var(--mut)}.seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}.seg button{background:transparent;border:0;color:var(--txt);font:inherit;font-size:12.5px;padding:6px 11px;cursor:pointer;border-left:1px solid var(--line)}.seg button:first-child{border-left:0}.seg button.on{background:var(--neon);color:#06141c}
.ugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:10px}
.mirror{display:grid;grid-template-columns:1fr 128px 1fr;gap:8px;align-items:stretch;margin-bottom:10px}.mirror .solo{grid-column:1}.dif{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;font-size:11.5px;line-height:1.5;color:var(--mut);border:1px dashed rgba(127,227,255,.2);border-radius:10px;padding:6px}.dif b{color:var(--txt);font-size:12.5px;font-weight:normal}.dif .t{color:var(--neon);font-size:11px;margin-bottom:3px}
@media(max-width:760px){.mirror{grid-template-columns:1fr}.dif{flex-direction:row;flex-wrap:wrap;gap:4px 10px}}
.uc{display:grid;grid-template-columns:116px 1fr;gap:10px;background:linear-gradient(160deg,rgba(255,255,255,.025),rgba(0,0,0,.08));border:1px solid var(--line);border-left:4px solid var(--s1);border-radius:10px;padding:10px}.uc.enemy{border-left-color:var(--s2)}.uc.boss{border-left-color:var(--s2);background:linear-gradient(160deg,rgba(231,102,36,.08),rgba(0,0,0,.08))}
.ph{position:relative;background:radial-gradient(ellipse at 50% 85%,rgba(127,227,255,.12),transparent 70%);border-radius:8px;text-align:center}.ph img{width:116px;height:97px;display:block}.ph .side{position:absolute;left:4px;top:4px;font-size:10.5px;padding:0 5px;border-radius:3px;color:#fff;background:var(--s1)}.enemy .ph .side,.boss .ph .side{background:var(--s2)}.ph .cost{display:block;font-size:12px;color:#f0c860;margin-top:3px}
.un{font-size:14px;color:var(--txt)}.un small{color:var(--mut);font-size:11.5px;margin-left:4px}.ur{font-size:11.5px;color:var(--mut);margin:1px 0 4px}.chips{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}.chips span{font-size:10.5px;color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:0 6px}
.br{display:grid;grid-template-columns:52px 1fr 66px;gap:6px;align-items:center;font-size:11.5px;margin:2px 0}.br .k{color:var(--mut)}.br .tr{height:8px;background:rgba(127,227,255,.08);border-radius:4px;position:relative;overflow:hidden}.br .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0;background:var(--s1)}.enemy .br .tr i,.boss .br .tr i{background:var(--s2)}.br .tr i.over{border-radius:0}.br .v{text-align:right;color:var(--txt)}
.mv{font-size:11px;color:var(--txt);margin-top:4px;line-height:1.5}.mv span{color:var(--mut)}.ds{font-size:11px;color:var(--mut);margin-top:3px;font-style:italic;line-height:1.45}
.ba{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}@media(max-width:760px){.ba{grid-template-columns:1fr}}.ba div{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:13px;line-height:1.7}.ba div.after{border-color:var(--neon);box-shadow:0 0 18px rgba(127,227,255,.18)}.ba b{color:var(--neon);font-size:14px}.ba em{font-style:normal;font-size:11px;color:#06141c;background:var(--neon);border-radius:3px;padding:0 5px;margin-left:6px}
.foot{color:var(--mut);font-size:12px;margin:26px 0;text-align:center}
</style></head><body><div class="wrap">
<h1>방랑의 왕관 · 스테이지 &amp; 보스 &amp; 유닛 밸런스<small id="hdrVer"></small></h1>
<div class="sub">HALO 밸런스 리포트 · 1~40스테이지 출몰 적 · 보스 체력 · 아군/적 유닛 프로필 · <a href="index.html">◀ 개발 대시보드로</a></div>
<div class="halo" id="summary"></div>
<div class="kpis" id="kpis"></div>

<h2>① 스테이지별 적 전체 체력 — 보스가 얼마나 튀는가</h2>
<div class="card"><p class="mut">한 판에 나오는 모든 적의 <b>유효 체력</b>(체력 ÷ (1 − 방어율))을 더한 값입니다(현재 빌드 기준). 막대에 손가락을 대거나 마우스를 올리면 그 판의 적 수, 왕자 체력과 화력이 보입니다. 막대 아래 줄은 AI 봇(강화 0단계)의 40스테이지 연속 플레이 결과입니다.</p>
<div class="legend"><span><i style="background:var(--s1)"></i>일반 적 합계</span><span><i style="background:var(--s2)"></i>보스</span><span><i style="background:var(--good)"></i>✓ 봇 승리</span><span><i style="background:var(--crit)"></i>✕ 봇 패배</span></div>
<div class="scroll"><div style="min-width:680px" id="c1"></div></div>
<details><summary>표로 보기 — 스테이지별 수치</summary><div class="scroll" id="t1"></div></details></div>

<h2>② 보스 4종 비교 — 10스테이지 보스, 조정 전과 후</h2>
<div class="grid3" id="c2"></div>
<details><summary>표로 보기 — 보스 상세</summary><div class="scroll" id="t2"></div></details>

<h2>③ 10스테이지 보스 — 체력 × 등장 시간별 AI 봇 승률</h2>
<div class="grid2"><div class="card"><p class="mut">보스 체력과 등장 시간을 바꿔 가며 AI 봇(강화 0)에게 <b id="repsN"></b>판씩 시켜 본 승률입니다. 봇은 사람보다 서툴고 판마다 ±10%p 정도 흔들리므로 절대값보다 <b>두 선의 차이와 기울기</b>를 보시면 됩니다.</p>
<div class="legend"><span><i style="background:var(--s1)"></i>등장 12초 (조정 전)</span><span><i style="background:var(--s2)"></i>등장 30초 (B′ 적용)</span></div>
<div id="c3"></div></div>
<div class="card"><h3>읽는 법</h3><ul class="l" id="sweepNotes"></ul></div></div>
<details><summary>표로 보기 — 시뮬레이션 원자료</summary><div class="scroll" id="t3"></div></details>

<h2>④ 1~40스테이지 출몰 적 지도</h2>
<div class="card"><p class="mut">칸 하나 = 그 스테이지에 나오는 해당 적의 수(시작 행렬 + 적 진영 소환 대기열 합계). 진할수록 많이 나옵니다. 아래쪽 적일수록 비싸고 단단합니다. 스테이지가 오를수록 적 체력 +2.5%씩, 공격력 +1.6%씩 커지며(보스는 제외) 칸에 대면 그 판 기준 체력이 보입니다.</p>
<div class="legend" id="hmLegend"></div>
<div class="scroll"><div style="min-width:760px" id="c4"></div></div></div>

<h2>⑤ 유닛 프로필 — 내 진영 vs 적 진영</h2>
<div class="card"><p class="mut">게임 속 그림 그대로 뽑은 초상화와 능력치입니다. 적 12종은 저마다 <b>역할 · 체형이 같고 비용이 같거나 가장 가까운 아군</b>과 짝을 이룹니다. 아군의 Arbalest · Ember Magus · Aurelian Dragon 3종은 적 진영에 대응이 없는 내 쪽 전용 유닛입니다. 막대 길이는 모든 아군·적(보스 제외)의 40스테이지 최댓값을 100으로 한 같은 눈금이라, 스테이지를 바꾸면 적 막대가 얼마나 자라는지 바로 보입니다.</p>
<div class="ctrl"><span>보기</span><span class="seg" id="segView"><button data-v="mirror" class="on">단계별 맞대결</button><button data-v="ally">내 유닛 15</button><button data-v="enemy">적 12 + 보스 4</button></span>
<span>적 능력치 기준</span><span class="seg" id="segStage"><button data-s="1" class="on">1</button><button data-s="10">10</button><button data-s="20">20</button><button data-s="30">30</button><button data-s="40">40</button></span><span>스테이지</span></div>
<h3>분배 기준 — 비용 1골드로 얼마만큼의 능력을 사는가</h3>
<div class="legend"><span><i style="background:var(--s1)"></i>● 내 유닛</span><span><i class="dia" style="background:var(--s2)"></i>◆ 적 유닛 (선택한 스테이지 기준)</span></div>
<div class="grid2e"><div><div class="mut" style="margin:0">비용 → 유효 체력 (체력 ÷ (1 − 방어))</div><div id="sc1"></div></div><div><div class="mut" style="margin:0">비용 → 초당 피해 (공격력 ÷ 공격 간격)</div><div id="sc2"></div></div></div>
<ul class="l" id="distNotes" style="margin:8px 0 14px"></ul>
<div id="prof"></div></div>
<details><summary>표로 보기 — 아군 · 적 · 보스 전체 능력치</summary><div class="scroll" id="t5"></div></details>

<h2>⑥ 10스테이지 조정 결과 (v<span id="verA"></span> 적용 · 운영자 선택 B′)</h2>
<div class="ba" id="ba"></div>
<h3 style="margin-top:14px">조정 전 진단 — 왜 어려웠나</h3>
<div class="card"><ul class="l" id="causes"></ul></div>
<div class="foot" id="foot"></div></div>
<div class="tip" id="tip"></div>
<script>
const D=/*DATA*/;
const PIC=/*PICS*/;
const $=id=>document.getElementById(id), fmt=n=>Math.round(n).toLocaleString('ko-KR'), pct=n=>Math.round(n*100)+'%', sgn=n=>(n>=0?'+':'−')+Math.abs(Math.round(n*100))+'%';
const CH=['I 잿빛 초원','II 이타르 소금 평원','III 가시나무 황무지','IV 흑요석 관문'];
const ST=D.stages, BS=D.bosses, sim={}; for(const o of D.sim) sim[o.s]=o;
const regEHP=s=>s.hostEHP, bossEHP=s=>s.boss?s.boss.ehp:0;
const solo=s=>s.boss.hp/(s.princeDPS*(1-s.boss.ar));
const s10=ST[9], tr=D.trials, T=(s,hp,at,up)=>tr.find(t=>t.s===s&&t.hp===hp&&t.at===at&&t.up===up);
const B0=D.before10, b10=s10.boss, b0ehp=B0.hp/(1-b10.ar), strongest9=ST[8].maxEnemyHP;
const wr=t=>t?Math.round(t.wins/t.reps*100):null;
const NS='http://www.w3.org/2000/svg';
function el(tag,at,txt){ const e=document.createElementNS(NS,tag); for(const k in at) e.setAttribute(k,at[k]); if(txt!=null) e.textContent=txt; return e; }
function svg(w,h){ return el('svg',{viewBox:`0 0 ${w} ${h}`,role:'img'}); }
function topRound(x,y,w,h,r){ r=Math.min(r,h,w/2); if(h<=0) return ''; return `M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`; }
function rightRound(x,y,w,h,r){ r=Math.min(r,w,h/2); if(w<=0) return ''; return `M${x},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h-r}Q${x+w},${y+h} ${x+w-r},${y+h}H${x}Z`; }
const tip=$('tip');
function bindTip(node,html){ const show=e=>{ const p=e.touches?e.touches[0]:e; tip.innerHTML=html(); tip.style.display='block'; const r=tip.getBoundingClientRect(); let x=p.clientX+14, y=p.clientY+14; if(x+r.width>innerWidth-8) x=p.clientX-r.width-14; if(y+r.height>innerHeight-8) y=p.clientY-r.height-14; tip.style.left=Math.max(6,x)+'px'; tip.style.top=Math.max(6,y)+'px'; };
 node.addEventListener('mousemove',show); node.addEventListener('touchstart',show,{passive:true}); node.addEventListener('mouseleave',()=>tip.style.display='none'); node.style.cursor='pointer'; }
document.addEventListener('touchstart',e=>{ if(!e.target.closest('svg')) tip.style.display='none'; },{passive:true});
function niceMax(v,steps){ const raw=v/steps, mag=Math.pow(10,Math.floor(Math.log10(raw))), n=[1,2,2.5,5,10].find(x=>x*mag>=raw)*mag; return n*steps; }

/* ---------- header, summary, KPIs ---------- */
$('hdrVer').textContent=`v${D.ver} · ${D.built.slice(0,10)}`; $('verA').textContent=D.ver;
const tBefore=T(10,B0.hp,B0.at,0), tAfter=T(10,b10.hp,b10.at,0), tHpOnly=T(10,b10.hp,B0.at,0), tAtOnly=T(10,B0.hp,b10.at,0), aU1=T(10,b10.hp,b10.at,1), aU2=T(10,b10.hp,b10.at,2);
const share0=b0ehp/s10.hostEHP, share1=b10.ehp/s10.hostEHP, gold=at=>s10.start+s10.inc*at;
$('summary').innerHTML=`<b>v${D.ver} 반영 완료:</b> 운영자님이 고르신 <b>B′안</b>대로 10스테이지 보스 「${b10.name}」의 체력을 <b>${fmt(B0.hp)} → ${fmt(b10.hp)}</b>으로 낮추고, 등장을 <b>${B0.at}초 → ${b10.at}초</b>로 늦췄습니다(다른 보스는 그대로 12초).
같은 AI 봇(강화 0) 기준 10스테이지 승률이 <b>${wr(tBefore)}% → ${wr(tAfter)}%</b>가 됐습니다. 체력만 낮추면 ${wr(tHpOnly)}%, 등장만 늦추면 ${wr(tAtOnly)}%라 <b>두 가지를 같이 바꾼 효과</b>가 큽니다. 보스가 나올 때 쓸 수 있는 돈도 약 ${fmt(gold(B0.at))}G → ${fmt(gold(b10.at))}G로 늘어 아군을 꾸릴 여유가 생깁니다.
<br>아래 ⑤에 <b>내 유닛 15종 · 적 12종 · 보스 4종의 프로필</b>(게임 속 그림 + 능력치 + 비용 대비 분배 기준)을 새로 넣었습니다.`;
const K=[
 [`<s>${fmt(B0.hp)}</s>${fmt(b10.hp)}`,'HP',`10스테이지 보스 체력 (−${Math.round((1-b10.hp/B0.hp)*100)}%)`,`9스테이지 최강 일반 적 ${fmt(strongest9)}의 ${(B0.hp/strongest9).toFixed(1)}배 → ${(b10.hp/strongest9).toFixed(1)}배`],
 [`<s>${B0.at}</s>${b10.at}`,'초','보스 등장 시간',`등장 순간 누적 골드 약 ${fmt(gold(B0.at))}G → ${fmt(gold(b10.at))}G`],
 [`<s>${pct(share0)}</s>${pct(share1)}`,'','보스 1마리 ÷ 나머지 적 전부',`20·30·40스테이지는 ${ST.filter(s=>s.boss&&s.s>10).map(s=>pct(s.boss.ehp/s.hostEHP)).join(' · ')}`],
 [`<s>${wr(tBefore)}</s>${wr(tAfter)}`,'%','AI 봇 승률 (강화 0)',`강화 1단계 ${wr(aU1)}% · 2단계 ${wr(aU2)}% · 왕자 혼자 잡는 시간 ${Math.round(B0.hp/(s10.princeDPS*(1-b10.ar)))}초 → ${Math.round(solo(s10))}초`]];
$('kpis').innerHTML=K.map(k=>`<div class="kpi"><div class="v">${k[0]}<small>${k[1]}</small></div><div class="l">${k[2]}</div><div class="d">${k[3]}</div></div>`).join('');

/* ---------- ① stacked bars + bot strip ---------- */
(()=>{ const W=1000,H=330,L=58,R=10,Tp=16,plotH=240,stripY=Tp+plotH+12; const s=svg(W,H); const bw=(W-L-R)/40;
 const ymax=niceMax(Math.max(...ST.map(x=>regEHP(x)+bossEHP(x))),5);
 const y=v=>Tp+plotH-v/ymax*plotH;
 for(let c=0;c<4;c++){ if(c%2===0) s.appendChild(el('rect',{x:L+c*10*bw,y:Tp,width:10*bw,height:plotH,fill:'rgba(127,227,255,.035)'})); s.appendChild(el('text',{x:L+c*10*bw+6,y:Tp+12,fill:'#8fb2cc','font-size':11},CH[c])); }
 for(let i=0;i<=5;i++){ const v=ymax/5*i, yy=y(v); s.appendChild(el('line',{x1:L,x2:W-R,y1:yy,y2:yy,stroke:i?'rgba(127,227,255,.10)':'rgba(127,227,255,.35)'})); s.appendChild(el('text',{x:L-6,y:yy+4,fill:'#8fb2cc','font-size':11,'text-anchor':'end'},v>=1000?(v/1000)+'k':v)); }
 ST.forEach((st,i)=>{ const x=L+i*bw+bw*.16, w=bw*.68, r=regEHP(st), b=bossEHP(st), g=document.createElementNS(NS,'g');
  const yr=y(r);
  g.appendChild(el('path',{d:b?`M${x},${Tp+plotH}V${yr}H${x+w}V${Tp+plotH}Z`:topRound(x,yr,w,Tp+plotH-yr,4),fill:'var(--s1)'}));
  if(b){ const yb=y(r+b); g.appendChild(el('path',{d:topRound(x,yb,w,yr-yb-2,4),fill:'var(--s2)'})); }
  if(st.s===10){ const yo=y(r+b0ehp); g.appendChild(el('rect',{x:x-1,y:yo,width:w+2,height:y(r+b)-yo,fill:'none',stroke:'#dcefff','stroke-dasharray':'3 3','stroke-opacity':.6,rx:3})); g.appendChild(el('text',{x:x+w/2,y:yo-6,'text-anchor':'middle','font-size':10.5,fill:'#dcefff'},'조정 전')); }
  const o=sim[st.s]; if(o){ g.appendChild(el('rect',{x:x,y:stripY,width:w,height:16,rx:3,fill:o.win?'var(--good)':'var(--crit)'})); g.appendChild(el('text',{x:x+w/2,y:stripY+12,'text-anchor':'middle','font-size':10,fill:'#fff'},o.win?'✓':'✕')); }
  const lab=st.s%10===0||st.s===1||st.s%5===0; if(lab) g.appendChild(el('text',{x:x+w/2,y:stripY+32,'text-anchor':'middle','font-size':11,fill:st.boss?'#ffc8a8':'#8fb2cc','font-weight':st.boss?'bold':'normal'},st.s));
  const hit=el('rect',{x:L+i*bw,y:Tp,width:bw,height:plotH+36,fill:'transparent'}); g.appendChild(hit);
  bindTip(hit,()=>`<b>${st.s}스테이지 · ${st.name}</b><br><span class="k">일반 적</span> ${st.count}마리 · 유효 체력 ${fmt(r)}${b?`<br><span class="k">보스</span> ${st.boss.name} · 체력 ${fmt(st.boss.hp)} (유효 ${fmt(b)}) · ${st.boss.at}초 등장`:''}${st.s===10?`<br><span class="k">조정 전</span> 체력 ${fmt(B0.hp)} · ${B0.at}초 등장`:''}<br><span class="k">적 종류</span> ${st.elo}~${st.ehi}번 · 체력 ×${st.hpM.toFixed(2)}<br><span class="k">왕자</span> HP ${fmt(st.princeHP)} · 초당 피해 약 ${Math.round(st.princeDPS)}<br><span class="k">아군 소환</span> ${st.lo}~${st.hi}번 · 시작 ${st.start}G · 초당 +${st.inc.toFixed(1)}G${o?`<br><span class="k">봇</span> ${o.win?'✓ 승리':'✕ 패배'} · ${o.t}초 · 왕자 쓰러짐 ${o.falls}회`:''}`);
  s.appendChild(g); });
 s.appendChild(el('text',{x:L-6,y:stripY+12,'text-anchor':'end','font-size':11,fill:'#8fb2cc'},'봇'));
 $('c1').appendChild(s);
 $('t1').innerHTML='<table><tr><th>스테이지</th><th class="l">이름</th><th>적 수</th><th>적 종류</th><th>체력 배율</th><th>일반 적 유효 체력</th><th>보스 유효 체력</th><th>왕자 HP</th><th>왕자 초당 피해</th><th>아군 소환</th><th>봇</th></tr>'+ST.map(st=>{ const o=sim[st.s]; return `<tr${st.boss?' class="boss"':''}><td>${st.s}</td><td class="l">${st.name}</td><td>${st.count}</td><td>${st.elo}~${st.ehi}</td><td>×${st.hpM.toFixed(2)}</td><td>${fmt(st.hostEHP)}</td><td>${st.boss?fmt(st.boss.ehp):'—'}</td><td>${fmt(st.princeHP)}</td><td>${Math.round(st.princeDPS)}</td><td>${st.lo}~${st.hi}</td><td>${o?(o.win?'✓ 승':'✕ 패')+' '+o.t+'초':'—'}</td></tr>`; }).join('')+'</table>';
})();

/* ---------- ② boss small multiples (stage 10: before ghost) ---------- */
(()=>{ const bs=ST.filter(s=>s.boss);
 const M=[
  ['보스 1마리 ÷ 그 판 나머지 적 전부','유효 체력 비율 — 100%면 보스가 판 전체만큼 단단함',s=>s.boss.ehp/s.hostEHP,b0ehp/s10.hostEHP,v=>pct(v)],
  ['보스 체력 ÷ 직전 판 최강 일반 적','갑자기 얼마나 커지는지 — 처음 보는 벽의 높이',s=>s.boss.hp/ST[s.s-2].maxEnemyHP,B0.hp/strongest9,v=>'×'+v.toFixed(1)],
  ['왕자 혼자 잡는 시간 (강화 0)','보스 체력 ÷ (왕자 초당 피해 × (1 − 보스 방어))',s=>solo(s),B0.hp/(s10.princeDPS*(1-b10.ar)),v=>Math.round(v)+'초']];
 M.forEach(m=>{ const card=document.createElement('div'); card.className='card'; card.innerHTML=`<h3>${m[0]}</h3><p class="mut" style="font-size:12px">${m[1]}</p>`;
  const W=340,H=150,L=86,R=70,rowH=30; const s=svg(W,H); const vmax=Math.max(m[3],...bs.map(m[2]));
  bs.forEach((st,i)=>{ const v=m[2](st), yy=8+i*rowH, w=(W-L-R)*v/vmax;
   s.appendChild(el('text',{x:L-8,y:yy+15,'text-anchor':'end','font-size':12,fill:st.s===10?'#dcefff':'#8fb2cc','font-weight':st.s===10?'bold':'normal'},st.s+'스테이지'));
   if(st.s===10){ const w0=(W-L-R)*m[3]/vmax; s.appendChild(el('rect',{x:L,y:yy+3,width:w0,height:18,rx:4,fill:'none',stroke:'#dcefff','stroke-dasharray':'3 3','stroke-opacity':.55})); }
   s.appendChild(el('path',{d:rightRound(L,yy+3,w,18,4),fill:'var(--s1)'}));
   s.appendChild(el('text',{x:L+Math.max(w,st.s===10?(W-L-R)*m[3]/vmax:0)+6,y:yy+16,'font-size':12,fill:'#dcefff'},st.s===10?`${m[4](m[3])}→${m[4](v)}`:m[4](v)));
   const hit=el('rect',{x:0,y:yy,width:W,height:rowH,fill:'transparent'}); s.appendChild(hit);
   bindTip(hit,()=>`<b>${st.boss.name}</b> · ${st.s}스테이지<br><span class="k">체력</span> ${fmt(st.boss.hp)} · 방어 ${pct(st.boss.ar)} · 공격 ${st.boss.dmg} · ${st.boss.at}초 등장${st.s===10?`<br><span class="k">조정 전</span> 체력 ${fmt(B0.hp)} · ${B0.at}초 · ${m[4](m[3])} (점선)`:''}<br><span class="k">그 판 일반 적</span> ${st.count}마리 · 유효 ${fmt(st.hostEHP)}<br><span class="k">왕자</span> 초당 약 ${Math.round(st.princeDPS)} → 혼자 ${Math.round(solo(st))}초`); });
  s.appendChild(el('line',{x1:L,x2:L,y1:4,y2:8+bs.length*rowH,stroke:'rgba(127,227,255,.35)'}));
  card.appendChild(s); $('c2').appendChild(card); });
 $('t2').innerHTML='<table><tr><th>스테이지</th><th class="l">보스</th><th>체력</th><th>방어</th><th>유효 체력</th><th>공격력</th><th>등장</th><th>나머지 적 대비</th><th>직전 최강 적 대비</th><th>왕자 혼자</th><th>봇 (40스테이지 연속)</th></tr>'+
  `<tr><td>10 (조정 전)</td><td class="l" style="color:#8fb2cc">${b10.name}</td><td>${fmt(B0.hp)}</td><td>${pct(b10.ar)}</td><td>${fmt(b0ehp)}</td><td>${b10.dmg}</td><td>${B0.at}초</td><td>${pct(share0)}</td><td>×${(B0.hp/strongest9).toFixed(1)}</td><td>${Math.round(B0.hp/(s10.princeDPS*(1-b10.ar)))}초</td><td>—</td></tr>`+
  bs.map(st=>{ const b=BS.find(x=>x.s===st.s), o=sim[st.s]; return `<tr class="boss"><td>${st.s}</td><td class="l">${b.name} <span style="color:#8fb2cc">(${b.mv.map(m=>m.n).join(' · ')})</span></td><td>${fmt(b.hp)}</td><td>${pct(b.ar)}</td><td>${fmt(st.boss.ehp)}</td><td>${b.dmg}</td><td>${st.boss.at}초</td><td>${pct(st.boss.ehp/st.hostEHP)}</td><td>×${(b.hp/ST[st.s-2].maxEnemyHP).toFixed(1)}</td><td>${Math.round(solo(st))}초</td><td>${o?(o.win?'✓ 승':'✕ 패')+' '+o.t+'초':'—'}</td></tr>`; }).join('')+'</table>';
})();

/* ---------- ③ sweep: HP × arrival ---------- */
(()=>{ const W=560,H=300,L=46,R=104,Tp=18,B=40; const s=svg(W,H); const pw=W-L-R, ph=H-Tp-B;
 const pts10=tr.filter(t=>t.s===10&&t.up===0), xs=pts10.map(t=>t.hp), xmin=Math.min(...xs)-150, xmax=Math.max(...xs)+150;
 const x=v=>L+(v-xmin)/(xmax-xmin)*pw, y=p=>Tp+ph-p*ph;
 for(let i=0;i<=4;i++){ const yy=y(i/4); s.appendChild(el('line',{x1:L,x2:L+pw,y1:yy,y2:yy,stroke:i?'rgba(127,227,255,.10)':'rgba(127,227,255,.35)'})); s.appendChild(el('text',{x:L-6,y:yy+4,'text-anchor':'end','font-size':11,fill:'#8fb2cc'},i*25+'%')); }
 [2000,3000,4000,5000].forEach(v=>{ if(v<xmin||v>xmax) return; s.appendChild(el('text',{x:x(v),y:Tp+ph+16,'text-anchor':'middle','font-size':11,fill:'#8fb2cc'},fmt(v))); });
 s.appendChild(el('text',{x:L+pw/2,y:H-6,'text-anchor':'middle','font-size':11,fill:'#8fb2cc'},'10스테이지 보스 체력 →'));
 [[B0.at,'var(--s1)',`등장 ${B0.at}초`],[b10.at,'var(--s2)',`등장 ${b10.at}초`]].forEach(([at,col,name])=>{ const pts=pts10.filter(t=>t.at===at).sort((a,b)=>a.hp-b.hp);
  s.appendChild(el('path',{d:pts.map((t,i)=>(i?'L':'M')+x(t.hp)+','+y(t.wins/t.reps)).join(''),fill:'none',stroke:col,'stroke-width':2}));
  pts.forEach(t=>{ const cx=x(t.hp), cy=y(t.wins/t.reps), now=(t.hp===b10.hp&&t.at===b10.at), was=(t.hp===B0.hp&&t.at===B0.at);
   if(now||was){ s.appendChild(el('circle',{cx,cy,r:10,fill:'none',stroke:'#dcefff','stroke-width':1.5,'stroke-dasharray':was?'3 3':''})); s.appendChild(el('text',{x:cx,y:cy+(now?-16:24),'text-anchor':'middle','font-size':11.5,fill:'#dcefff','font-weight':now?'bold':'normal'},now?`B′ 적용 ${wr(t)}%`:`조정 전 ${wr(t)}%`)); }
   s.appendChild(el('circle',{cx,cy,r:5,fill:col,stroke:'#0d1a33','stroke-width':2}));
   const hit=el('circle',{cx,cy,r:13,fill:'transparent'}); s.appendChild(hit);
   const avgF=(t.runs.reduce((a,r)=>a+r.falls,0)/t.reps).toFixed(1);
   bindTip(hit,()=>`<b>보스 체력 ${fmt(t.hp)} · ${t.at}초 등장</b>${now?' (현재)':was?' (조정 전)':''}<br><span class="k">봇 승리</span> ${t.wins} / ${t.reps}판 (${wr(t)}%)<br><span class="k">보스 처치</span> ${t.bossKills}판 · 왕자 평균 쓰러짐 ${avgF}회`); });
  const last=pts[pts.length-1]; s.appendChild(el('text',{x:x(last.hp)+12,y:y(last.wins/last.reps)+4,'font-size':12,fill:'#dcefff'},name)); });
 $('c3').appendChild(s); $('repsN').textContent=tAfter.reps;
 const o=k=>{ const a=T(k,BS.find(b=>b.s===k).hp,12,0); return a?wr(a)+'%':'—'; };
 $('sweepNotes').innerHTML=[
  `조정 전(${fmt(B0.hp)} · ${B0.at}초)에는 처음 도전하는 실력으로 거의 못 깼습니다 — 봇 <b>${tBefore.wins}/${tBefore.reps}승</b>.`,
  `B′(${fmt(b10.hp)} · ${b10.at}초)는 <b>${tAfter.wins}/${tAfter.reps}승</b>입니다. 체력만 ${fmt(b10.hp)}으로 낮추면 ${tHpOnly.wins}승, 등장만 ${b10.at}초로 늦추면 ${tAtOnly.wins}승이라, 등장 시간을 늦춘 효과가 체력 못지않게 큽니다.`,
  `강화 1단계면 ${aU1.wins}승, 2단계면 ${aU2.wins}승입니다. 이제 강화는 <b>필수가 아니라 보너스</b>입니다. 보스 처치 수가 승리 수보다 적은 건, 보스가 오기 전에 아군이 먼저 적 진영 끝에 닿아 이긴 판이 있기 때문입니다.`,
  `20 · 30 · 40스테이지(조정 없음)는 지금도 봇 승률 ${o(20)} · ${o(30)} · ${o(40)}입니다. 그 구간은 보스보다 일반 적 물량이 원인이라 다음 과제로 따로 보겠습니다.`].map(x=>`<li>${x}</li>`).join('');
 $('t3').innerHTML='<table><tr><th>스테이지</th><th>보스 체력</th><th>등장</th><th>강화</th><th>봇 승</th><th>보스 처치</th><th>평균 쓰러짐</th><th>평균 시간</th></tr>'+tr.map(t=>`<tr${t.s===10&&t.hp===b10.hp&&t.at===b10.at?' class="now"':''}><td>${t.s}</td><td>${fmt(t.hp)}</td><td>${t.at}초</td><td>${t.up}단계</td><td>${t.wins}/${t.reps}</td><td>${t.bossKills}</td><td>${(t.runs.reduce((a,r)=>a+r.falls,0)/t.reps).toFixed(1)}</td><td>${Math.round(t.runs.reduce((a,r)=>a+r.t,0)/t.reps)}초</td></tr>`).join('')+'</table>';
})();

/* ---------- ④ heatmap ---------- */
(()=>{ const bins=[[1,2,'var(--q1)'],[3,4,'var(--q2)'],[5,7,'var(--q3)'],[8,11,'var(--q4)'],[12,999,'var(--q5)']];
 const colOf=n=>bins.find(b=>n>=b[0]&&n<=b[1])[2];
 $('hmLegend').innerHTML='<span style="color:#8fb2cc">마리 수</span>'+bins.map(b=>`<span><i style="background:${b[2]}"></i>${b[1]>99?b[0]+'+':b[0]+'~'+b[1]}</span>`).join('')+'<span><i style="background:var(--s2)"></i>보스</span>';
 const W=1000,L=170,R=8,Tp=26,rowH=22; const rows=D.enemies.length+1, H=Tp+rows*rowH+24; const s=svg(W,H); const cw=(W-L-R)/40;
 for(let c=0;c<4;c++) s.appendChild(el('text',{x:L+c*10*cw+3,y:12,'font-size':11,fill:'#8fb2cc'},CH[c]));
 ST.forEach((st,i)=>{ if(st.s%5===0||st.s===1) s.appendChild(el('text',{x:L+i*cw+cw/2,y:Tp-3,'text-anchor':'middle','font-size':10.5,fill:st.boss?'#ffc8a8':'#8fb2cc'},st.s)); });
 D.enemies.forEach((e,r)=>{ const yy=Tp+r*rowH;
  s.appendChild(el('text',{x:L-8,y:yy+15,'text-anchor':'end','font-size':11.5,fill:'#dcefff'},`${e.id}. ${e.name}`));
  ST.forEach((st,i)=>{ const n=(st.queue[e.id]||0)+(st.gar[e.id]||0); const x=L+i*cw+1;
   const cell=el('rect',{x,y:yy+1,width:cw-2,height:rowH-2,rx:3,fill:n?colOf(n):'transparent',stroke:n?'none':'rgba(127,227,255,.07)'}); s.appendChild(cell);
   if(n) bindTip(cell,()=>`<b>${st.s}스테이지 · ${e.name}</b> (${e.role})<br><span class="k">출몰</span> ${n}마리 (시작 행렬 ${st.gar[e.id]||0} + 대기열 ${st.queue[e.id]||0})<br><span class="k">이 판 체력</span> ${fmt(e.hp*st.hpM)} · 방어 ${pct(e.ar)} · 공격 ${Math.round(e.dmg*st.dmgM)}<br><span class="k">소환 비용</span> ${e.cost}G (적 진영 골드)`); }); });
 const yb=Tp+D.enemies.length*rowH+4; s.appendChild(el('text',{x:L-8,y:yb+15,'text-anchor':'end','font-size':11.5,fill:'#ffc8a8','font-weight':'bold'},'보스'));
 ST.forEach((st,i)=>{ if(!st.boss) return; const x=L+i*cw+1; const c=el('rect',{x,y:yb+1,width:cw-2,height:rowH-2,rx:3,fill:'var(--s2)'}); s.appendChild(c);
  s.appendChild(el('text',{x:x+(cw-2)/2,y:yb+15,'text-anchor':'middle','font-size':10,fill:'#fff'},'B'));
  bindTip(c,()=>`<b>${st.boss.name}</b> · ${st.s}스테이지<br><span class="k">체력</span> ${fmt(st.boss.hp)} (스테이지 배율 미적용) · 방어 ${pct(st.boss.ar)}<br><span class="k">등장</span> 시작 ${st.boss.at}초`); });
 $('c4').appendChild(s);
})();

/* ---------- ⑤ unit profiles ---------- */
const hpMs=s=>1+(s-1)*.025, dmMs=s=>1+(s-1)*.016;
const U=D.units, E=D.enemies;
// enemy roster mirrors the allied roster by role/body and nearest cost: ally id -> enemy id
// (Shieldbearer 75G <-> Orc Shieldbrute 80G, Sun Priestess <-> Hex Shaman, Stone Bastion <-> Cave Troll, Ballista <-> Siege Catapult, Gryphon Rider <-> Ash Wraith, Minotaur <-> Ogre Chieftain)
const PAIR={1:1,2:2,3:3,4:4,5:5,6:6,7:7,9:8,11:9,12:10,13:11,14:12};
const TAG={anti:'대기병 · 짐승에게 ×1.75',siege:'공성 · 거대에게 ×1.5',beast:'짐승',big:'거대',fly:'비행',heal:'치유사',boss:'보스'};
const HIT={proj:'원거리',cleave:'범위',around:'주변',heal:'치유',summon:'소환',cone:'부채꼴',melee:'근접'};
function stats(d,side,stg){ const hm=side==='enemy'?hpMs(stg):1, dm=side==='enemy'?dmMs(stg):1;
 const hp=d.hp*hm, dmg=d.dmg*dm; return {hp,ehp:hp/(1-d.ar),ar:d.ar,dps:dmg/d.as,dmg,rng:d.rng,spd:d.spd}; }
const MAX=(()=>{ const all=U.map(u=>stats(u,'ally',40)).concat(E.map(e=>stats(e,'enemy',40))); return {hp:Math.max(...all.map(a=>a.hp)),ar:.5,dps:Math.max(...all.map(a=>a.dps)),rng:Math.max(...all.map(a=>a.rng)),spd:Math.max(...all.map(a=>a.spd))}; })();
let VIEW='mirror', STG=1;
function bar(k,v,max,label){ const w=v/max*100; return `<div class="br"><span class="k">${k}</span><span class="tr"><i class="${w>100?'over':''}" style="width:${Math.min(100,w).toFixed(1)}%"></i></span><span class="v">${label}${w>100?' ▶':''}</span></div>`; }
function card(d,side){ const isB=side==='boss', st=stats(d,isB?'boss':side,STG), key=(side==='ally'?'u':side==='enemy'?'e':'b')+(isB?d.s:d.id);
 const chips=(d.tags||[]).filter(t=>TAG[t]).map(t=>`<span>${TAG[t]}</span>`).join('')+(d.rng>=150?'<span>원거리</span>':d.mv.some(m=>m.hit==='proj')?'<span>투척 기술</span>':'')+(isB?`<span>${d.at}초 등장</span>`:'');
 const sideL=side==='ally'?'내 유닛':side==='enemy'?'적':'보스';
 const sub=side==='ally'?`${d.role} · 재소환 ${d.cd}초`:side==='enemy'?`${d.role}${STG>1?` · ${STG}스테이지 기준 체력 ×${hpMs(STG).toFixed(2)}`:''}`:`${d.s}스테이지 보스 · 체력 고정`;
 return `<div class="uc ${side}"><div class="ph">${PIC[key]?`<img src="${PIC[key]}" alt="${d.name}">`:''}<span class="side">${sideL}${isB?'':' #'+d.id}</span><span class="cost">${d.cost?d.cost+'G':'소환 불가'}</span></div>
 <div><div class="un">${d.name}</div><div class="ur">${sub}</div>${chips?`<div class="chips">${chips}</div>`:''}
 ${bar('체력',st.hp,MAX.hp,fmt(st.hp))}${bar('방어',st.ar,MAX.ar,pct(st.ar))}${bar('초당 피해',st.dps,MAX.dps,st.dps.toFixed(1))}${bar('사거리',st.rng,MAX.rng,st.rng)}${bar('이동',st.spd,MAX.spd,st.spd)}
 <div class="mv">${d.mv.map(m=>`${m.n} <span>(${HIT[m.hit]||'근접'}${m.heal?' +'+m.heal:m.m?' ×'+m.m:''})</span>`).join(' · ')}</div><div class="ds">${d.desc}</div></div></div>`; }
function diff(a,e){ const sa=stats(a,'ally',STG), se=stats(e,'enemy',STG); const r=(x,y)=>x/y-1;
 const line=(k,v)=>`<b>${k} ${Math.abs(v)<.02?'비슷':(v>0?'적 ▲'+Math.round(v*100)+'%':'적 ▼'+Math.round(-v*100)+'%')}</b>`;
 return `<div class="dif"><span class="t">${STG}스테이지 맞대결</span>${line('체력',r(se.ehp,sa.ehp))}${line('화력',r(se.dps,sa.dps))}<span>비용 ${a.cost}G : ${e.cost}G</span></div>`; }
function renderProf(){ let h='';
 if(VIEW==='mirror'){ U.forEach(u=>{ const e=E.find(x=>x.id===PAIR[u.id]); h+=`<div class="mirror">${card(u,'ally')}${e?diff(u,e)+card(e,'enemy'):`<div class="dif"><span class="t">적 진영 대응</span><b>없음 — 내 진영 전용 유닛</b><span>같은 역할 · 비용(${u.cost}G)의 적이 없습니다</span></div><div class="solo"></div>`}</div>`; });
  h+=`<h3 style="margin:14px 0 8px">보스 4종 — 스테이지 배율 없이 고정</h3><div class="ugrid">${BS.map(b=>card(b,'boss')).join('')}</div>`; }
 else if(VIEW==='ally') h=`<div class="ugrid">${U.map(u=>card(u,'ally')).join('')}</div>`;
 else h=`<div class="ugrid">${E.map(e=>card(e,'enemy')).join('')}${BS.map(b=>card(b,'boss')).join('')}</div>`;
 $('prof').innerHTML=h; renderScatter(); }
function scatter(id,fn,fmtV){ const W=500,H=270,L=50,R=14,Tp=12,B=34; const s=svg(W,H); const pw=W-L-R, ph=H-Tp-B;
 const pts=U.map(u=>({d:u,side:'ally',v:fn(stats(u,'ally',STG))})).concat(E.map(e=>({d:e,side:'enemy',v:fn(stats(e,'enemy',STG))})));
 const ymax=niceMax(Math.max(...U.map(u=>fn(stats(u,'ally',40))),...E.map(e=>fn(stats(e,'enemy',40)))),4);
 const x=c=>L+c/320*pw, y=v=>Tp+ph-v/ymax*ph;
 for(let i=0;i<=4;i++){ const v=ymax/4*i, yy=y(v); s.appendChild(el('line',{x1:L,x2:L+pw,y1:yy,y2:yy,stroke:i?'rgba(127,227,255,.10)':'rgba(127,227,255,.35)'})); s.appendChild(el('text',{x:L-6,y:yy+4,'text-anchor':'end','font-size':11,fill:'#8fb2cc'},fmtV(v))); }
 [0,100,200,300].forEach(c=>s.appendChild(el('text',{x:x(c),y:Tp+ph+16,'text-anchor':'middle','font-size':11,fill:'#8fb2cc'},c+'G')));
 s.appendChild(el('text',{x:L+pw,y:H-4,'text-anchor':'end','font-size':11,fill:'#8fb2cc'},'소환 비용 →'));
 pts.forEach(p=>{ const cx=x(p.d.cost), cy=y(p.v); let m;
  if(p.side==='ally') m=el('circle',{cx,cy,r:6,fill:'var(--s1)',stroke:'#0d1a33','stroke-width':2});
  else m=el('rect',{x:cx-5.5,y:cy-5.5,width:11,height:11,fill:'var(--s2)',stroke:'#0d1a33','stroke-width':2,transform:`rotate(45 ${cx} ${cy})`});
  s.appendChild(m); const hit=el('circle',{cx,cy,r:12,fill:'transparent'}); s.appendChild(hit);
  bindTip(hit,()=>{ const st=stats(p.d,p.side,STG); return `<b>${p.side==='ally'?'내 유닛':'적'} #${p.d.id} ${p.d.name}</b><br><span class="k">비용</span> ${p.d.cost}G · <span class="k">체력</span> ${fmt(st.hp)} (방어 ${pct(st.ar)})<br><span class="k">초당 피해</span> ${st.dps.toFixed(1)} · <span class="k">사거리</span> ${st.rng}<br><span class="k">1골드당</span> 유효 체력 ${(st.ehp/p.d.cost).toFixed(1)} · 초당 피해 ${(st.dps/p.d.cost*100).toFixed(1)}/100G`; }); });
 $(id).innerHTML=''; $(id).appendChild(s); }
function renderScatter(){ scatter('sc1',s=>s.ehp,v=>v>=1000?(v/1000)+'k':v); scatter('sc2',s=>s.dps,v=>Math.round(v));
 const pair=U.filter(u=>PAIR[u.id]).map(u=>{ const e=E.find(x=>x.id===PAIR[u.id]), a=stats(u,'ally',1), b=stats(e,'enemy',1); return {h:b.ehp/a.ehp, d:b.dps/a.dps}; });
 const mh=pair.reduce((a,p)=>a+p.h,0)/pair.length, md=pair.reduce((a,p)=>a+p.d,0)/pair.length;
 let cross=1; while(cross<40&&mh*hpMs(cross)<1) cross++;
 const top=U.filter(u=>!PAIR[u.id]);
 const pairTxt=Object.entries(PAIR).slice(0,3).map(([a,e])=>U.find(u=>u.id==a).name+' ↔ '+E.find(x=>x.id==e).name).join(', ');
 $('distNotes').innerHTML=[
  `<b>같은 역할 · 비용끼리 거울 구조</b> — 적 12종은 역할 · 비용이 맞는 아군과 1:1로 짝지어 있습니다(${pairTxt} … Minotaur ↔ Ogre Chieftain). 1스테이지 기준 적은 짝 아군보다 평균 <b>유효 체력 ${sgn(mh-1)}</b>, <b>초당 피해 ${sgn(md-1)}</b>로 ${mh<1?'살짝 약하게':'이미 단단하게'} 시작합니다.`,
  `<b>적만 스테이지마다 자람</b> — 적은 스테이지마다 체력 +2.5%, 공격력 +1.6%씩 커지고, 적 진영 수입도 스테이지마다 +1.5%씩 늘어납니다. 같은 단계끼리 비교하면 약 <b>${cross}스테이지</b>부터 적이 아군보다 단단해집니다. 위의 「적 능력치 기준」 버튼으로 바로 확인할 수 있습니다.`,
  `<b>아군은 고정, 대신 전용 유닛과 왕자가 성장</b> — 내 유닛 능력치는 강화로 오르지 않습니다(강화는 왕자 · 경제 전용). 대신 ${top.map(u=>u.name+' '+u.cost+'G').join(' · ')}는 적 진영에 없는 내 쪽 전용 유닛이고, 적 진영의 최상위 자리는 보스가 맡습니다.`,
  `<b>비용 대비 효율 — 두 갈래</b> — 체력형(방패병 · 돌 성채 · 트롤)은 1골드당 유효 체력이 높고, 화력형(궁수 · 석궁 · 마법사)은 1골드당 피해가 높습니다. 점 그래프에서 위로 튀는 점이 체력형, 오른쪽 그래프에서 위로 튀는 점이 화력형입니다.`].map(x=>`<li>${x}</li>`).join(''); }
document.querySelectorAll('#segView button').forEach(b=>b.addEventListener('click',()=>{ document.querySelectorAll('#segView button').forEach(x=>x.classList.toggle('on',x===b)); VIEW=b.dataset.v; renderProf(); }));
document.querySelectorAll('#segStage button').forEach(b=>b.addEventListener('click',()=>{ document.querySelectorAll('#segStage button').forEach(x=>x.classList.toggle('on',x===b)); STG=+b.dataset.s; renderProf(); }));
renderProf();
(()=>{ const range=id=>{ const ss=ST.filter(st=>(st.queue[id]||0)+(st.gar[id]||0)>0).map(st=>st.s); return ss.length?`${ss[0]}~${ss[ss.length-1]} (${ss.length}판)`:'—'; };
 const ar=(d)=>`<td>${fmt(d.hp)}</td><td>${pct(d.ar)}</td><td>${d.dmg}</td><td>${d.as}초</td><td>${(d.dmg/d.as).toFixed(1)}</td><td>${d.rng}</td><td>${d.spd}</td>`;
 $('t5').innerHTML='<table><tr><th>진영</th><th>번호</th><th class="l">이름</th><th class="l">역할</th><th>비용</th><th>체력</th><th>방어</th><th>공격력</th><th>공격 간격</th><th>초당 피해</th><th>사거리</th><th>이동</th><th>재소환 / 등장 구간</th></tr>'+
  U.map(u=>`<tr><td>내 유닛</td><td>${u.id}</td><td class="l">${u.name}</td><td class="l">${u.role}</td><td>${u.cost}G</td>${ar(u)}<td>${u.cd}초</td></tr>`).join('')+
  E.map(e=>`<tr><td>적</td><td>${e.id}</td><td class="l">${e.name}</td><td class="l">${e.role}</td><td>${e.cost}G</td>${ar(e)}<td>${range(e.id)}</td></tr>`).join('')+
  BS.map(b=>`<tr class="boss"><td>보스</td><td>B</td><td class="l">${b.name}</td><td class="l">${b.s}스테이지 · ${b.at}초 등장</td><td>—</td>${ar(b)}<td>${b.s}</td></tr>`).join('')+'</table>';
})();

/* ---------- ⑥ result & diagnosis ---------- */
$('ba').innerHTML=`<div><b>조정 전 · v${B0.ver}</b><br>체력 ${fmt(B0.hp)} · 방어 ${pct(b10.ar)} · 시작 ${B0.at}초 등장<br>보스 비중 ${pct(share0)} · 직전 최강 적의 ×${(B0.hp/strongest9).toFixed(1)}<br>봇 승률(강화 0) <b style="font-size:13px">${wr(tBefore)}%</b> · 강화 1단계 ${wr(T(10,B0.hp,B0.at,1))}% · 2단계 ${wr(T(10,B0.hp,B0.at,2))}%</div>
<div class="after"><b>조정 후 · v${D.ver} (B′)</b><em>적용됨</em><br>체력 <b style="font-size:13px">${fmt(b10.hp)}</b> · 방어 ${pct(b10.ar)} · 시작 <b style="font-size:13px">${b10.at}초</b> 등장<br>보스 비중 ${pct(share1)} · 직전 최강 적의 ×${(b10.hp/strongest9).toFixed(1)}<br>봇 승률(강화 0) <b style="font-size:13px">${wr(tAfter)}%</b> · 강화 1단계 ${wr(aU1)}% · 2단계 ${wr(aU2)}%</div>`;
$('causes').innerHTML=[
 `<b>체력 점프가 너무 컸음</b> — 1~9스테이지의 일반 적은 가장 단단한 것도 체력 ${fmt(strongest9)}인데, 10스테이지 보스는 ${fmt(B0.hp)}였습니다(${(B0.hp/strongest9).toFixed(1)}배). 20스테이지 보스는 직전 최강 적의 ×${(BS[1].hp/ST[18].maxEnemyHP).toFixed(1)}, 30스테이지는 ×${(BS[2].hp/ST[28].maxEnemyHP).toFixed(1)}로 훨씬 완만합니다.`,
 `<b>보스가 판 전체 무게의 절반</b> — 보스 유효 체력(${fmt(b0ehp)})이 나머지 적 전체(${fmt(s10.hostEHP)})와 맞먹었습니다. 다른 보스 판은 46~56%입니다.`,
 `<b>너무 일찍 나왔음</b> — 시작 ${B0.at}초에 출발해, 아군이 쓸 돈이 약 ${fmt(gold(B0.at))}G일 때 보스와 시작 행렬 ${s10.garrison}마리를 같이 막아야 했습니다.`,
 `<b>왕자 화력이 아직 낮음</b> — 강화 0단계 왕자는 10스테이지에서 초당 약 ${Math.round(s10.princeDPS)} 피해, 보스 방어를 빼면 ${Math.round(s10.princeDPS*(1-b10.ar))}입니다. 보스 「Crush」 한 방이 왕자 체력 ${fmt(s10.princeHP)}의 약 ${Math.round(b10.dmg*.8/s10.princeHP*100)}%입니다.`,
 `<b>보스는 스테이지 체력 배율을 받지 않음</b> — 일반 적은 스테이지마다 +2.5%씩 커지지만 보스는 고정값이라, 첫 보스만 그 시점 실력에 비해 가장 무겁게 잡혀 있었습니다.`].map(x=>`<li>${x}</li>`).join('');
$('foot').textContent=`자동 생성: tools/build_stage_dashboard.py · 데이터 dashboard/stage_balance.json · unit_portraits.json (게임 코드에서 직접 계산 · 게임 그림 함수로 렌더링 + AI 봇 시뮬레이션) · ${D.built}`;
</script></body></html>'''

page = PAGE.replace('/*DATA*/', json.dumps(data, ensure_ascii=False, separators=(',', ':'))).replace('/*PICS*/', json.dumps(pics, separators=(',', ':')))
name = 'StageBalance_방랑의 왕관_(ver %s_%s).html' % (data['ver'], today.strftime('%y.%m.%d'))
for old in glob.glob(os.path.join(D, 'StageBalance_*.html')):
    if os.path.basename(old) != name: os.remove(old)
io.open(os.path.join(D, name), 'w', encoding='utf-8').write(page)
print('wrote', name, len(page.encode('utf-8')) // 1024, 'KB')
