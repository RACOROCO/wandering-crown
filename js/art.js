// WANDERING PRINCE — procedural art: poses, bodies, projectiles, backgrounds
'use strict';
const TAU = Math.PI*2;
const _shadeCache = {};
function shade(hex, f){
 if(!hex) return '#000';
 const key = hex+f; if(_shadeCache[key]) return _shadeCache[key];
 const n = parseInt(hex.slice(1),16); let r=n>>16, g=(n>>8)&255, b=n&255;
 if(f<0){ r*=1+f; g*=1+f; b*=1+f; } else { r+=(255-r)*f; g+=(255-g)*f; b+=(255-b)*f; }
 return _shadeCache[key] = `rgb(${r|0},${g|0},${b|0})`;
}
function rgba(hex,a){ const n=parseInt(hex.slice(1),16); return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`; }
function sstep(x){ return x*x*(3-2*x); }
function kf(list,t){
 if(t<=list[0][0]) return list[0][1];
 for(let i=1;i<list.length;i++){
  if(t<=list[i][0]){ const a=list[i-1], b=list[i]; const f=sstep((t-a[0])/(b[0]-a[0]||1)); return a[1]+(b[1]-a[1])*f; }
 }
 return list[list.length-1][1];
}
// pre-rendered radial glow sprites (one per colour) — replaces per-frame createRadialGradient
const GLOW={};
function glowSprite(col){ if(GLOW[col]) return GLOW[col]; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d');
 const gr=g.createRadialGradient(32,32,1,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.3,rgba(col,.85)); gr.addColorStop(1,rgba(col,0)); g.fillStyle=gr; g.fillRect(0,0,64,64); return GLOW[col]=c; }
function drawGlow(g,x,y,r,col,a){ if(a!=null) g.globalAlpha=a; g.drawImage(glowSprite(col),x-r,y-r,r*2,r*2); if(a!=null) g.globalAlpha=1; }
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function line(g,x1,y1,x2,y2){ g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }
function circ(g,x,y,r){ g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
function ell(g,x,y,rx,ry,rot){ g.beginPath(); g.ellipse(x,y,rx,ry,rot||0,0,TAU); g.fill(); }

const REST = {sword:1.1,blade:1.1,royal:1.1,axe:1.15,mace:1.15,club:1.15,spear:.55,pike:.55,lance:.35,bow:-.02,xbow:.15,staff:1.0,sling:1.25,scythe:1.0,labrys:1.15,fist:1.3};
const POLE = {spear:1,pike:1,lance:1};
const HIT_AT = {slash:.56,chop:.58,thrust:.52,upper:.55,spin:.6,bash:.5,shoot:.6,recoil:.52,lob:.6,throw:.58,cast:.6,slam:.6,charge:.5,rear:.55,dive:.55,flap:.5,roar:.42,breath:.45,tail:.5};
const ANIM_LEN = {slash:.5,chop:.56,thrust:.46,upper:.5,spin:.62,bash:.46,shoot:.7,recoil:.5,lob:.62,throw:.5,cast:.7,slam:.85,charge:.72,rear:.66,dive:.8,flap:.6,roar:.9,breath:1.0,tail:.7};

function poseOf(kind,t,w,aim){
 const rest = REST[w]!=null?REST[w]:1.1, pole=POLE[w];
 const P={a:rest,ext:0,sext:0,lean:0,dy:0,spin:0,draw:0,glow:0,head:0,rear:0,flap:0,tail:0,cat:0};
 if(!kind) return P;
 switch(kind){
  case 'slash': P.a=kf([[0,rest],[.36,-2.3],[.56,1.15],[1,rest]],t); P.lean=kf([[0,0],[.36,-3],[.56,6],[1,0]],t); break;
  case 'chop': P.a=kf([[0,rest],[.4,-2.75],[.58,1.2],[1,rest]],t); P.lean=kf([[0,0],[.4,-2],[.58,7],[1,0]],t); P.dy=kf([[0,0],[.4,-4],[.58,1],[1,0]],t); break;
  case 'thrust': P.a=pole?rest:kf([[0,rest],[.3,.25],[.8,.25],[1,rest]],t); P.ext=kf([[0,0],[.38,-9],[.52,pole?24:18],[.8,6],[1,0]],t); P.lean=kf([[0,0],[.38,-3],[.52,8],[1,0]],t); break;
  case 'upper': P.a=kf([[0,rest],[.34,1.55],[.55,-1.95],[1,rest]],t); P.dy=kf([[0,0],[.34,2],[.55,-8],[1,0]],t); P.lean=kf([[0,0],[.55,4],[1,0]],t); break;
  case 'spin': P.spin=kf([[0,0],[.2,0],[.78,TAU],[1,TAU]],t); P.a=kf([[0,rest],[.2,-.1],[.78,-.1],[1,rest]],t); break;
  case 'bash': P.sext=kf([[0,0],[.34,-6],[.5,16],[.8,4],[1,0]],t); P.lean=kf([[0,0],[.34,-3],[.5,7],[1,0]],t); P.a=kf([[0,rest],[.4,rest-.4],[1,rest]],t); break;
  case 'shoot': P.a=aim!=null?aim:-.02; P.draw=kf([[0,0],[.56,1],[.6,0],[1,0]],t); P.lean=kf([[0,0],[.56,-2],[.62,1],[1,0]],t); break;
  case 'recoil': P.a=.12; P.ext=kf([[0,0],[.5,0],[.53,-7],[1,0]],t); P.lean=kf([[0,0],[.5,0],[.53,-4],[1,0]],t); P.draw=kf([[0,0],[.5,1],[.52,0],[1,0]],t); break;
  case 'lob': P.a=kf([[0,rest],[.45,-2.6],[.6,.4],[1,rest]],t); P.lean=kf([[0,0],[.45,-3],[.6,5],[1,0]],t); P.cat=kf([[0,0],[.5,0],[.62,1],[.9,.2],[1,0]],t); break;
  case 'throw': P.a=kf([[0,rest],[.4,2.3],[.58,-.25],[1,rest]],t); P.lean=kf([[0,0],[.4,-2],[.58,6],[1,0]],t); break;
  case 'cast': P.a=kf([[0,rest],[.4,-1.4],[.6,-.25],[1,rest]],t); P.glow=kf([[0,0],[.45,1],[.8,.3],[1,0]],t); P.lean=kf([[0,0],[.6,3],[1,0]],t); break;
  case 'slam': P.a=kf([[0,rest],[.45,-2.5],[.6,1.35],[1,rest]],t); P.dy=kf([[0,0],[.45,-10],[.6,3],[1,0]],t); break;
  case 'charge': P.lean=kf([[0,0],[.3,-8],[.5,38],[.85,4],[1,0]],t); P.a=kf([[0,rest],[.3,pole?rest:.1],[.8,pole?rest:.1],[1,rest]],t); P.ext=kf([[0,0],[.5,8],[1,0]],t); break;
  case 'rear': P.rear=kf([[0,0],[.4,1],[.55,-.15],[.75,0],[1,0]],t); P.a=kf([[0,rest],[.4,-1.6],[.55,1],[1,rest]],t); break;
  case 'dive': P.dy=kf([[0,0],[.35,-34],[.55,24],[1,0]],t); P.lean=kf([[0,0],[.35,-10],[.55,24],[1,0]],t); P.a=kf([[0,rest],[.35,-1.4],[.55,.6],[1,rest]],t); P.flap=kf([[0,0],[.35,1],[.55,-1],[1,0]],t); break;
  case 'flap': P.flap=kf([[0,0],[.3,1],[.45,-1],[.6,1],[.75,-1],[1,0]],t); P.lean=kf([[0,0],[.4,-8],[1,0]],t); P.dy=kf([[0,0],[.4,-12],[1,0]],t); break;
  case 'roar': P.head=kf([[0,0],[.3,1],[.85,1],[1,0]],t); P.a=kf([[0,rest],[.3,-1.8],[.85,-1.8],[1,rest]],t); P.glow=P.head; P.dy=(t>.3&&t<.85)?Math.sin(t*90)*1.5:0; break;
  case 'breath': P.head=kf([[0,0],[.3,1],[.88,1],[1,0]],t); P.glow=P.head; P.lean=kf([[0,0],[.3,-6],[.5,4],[1,0]],t); break;
  case 'tail': P.tail=kf([[0,0],[.35,1],[.6,-1.2],[1,0]],t); P.spin=kf([[0,0],[.35,0],[.6,.7],[1,0]],t)*0; P.lean=kf([[0,0],[.35,-6],[.6,6],[1,0]],t); break;
 }
 return P;
}

/* ---------------- humanoid ---------------- */
function drawLeg(g,s,col,skel,L){
 const kx=Math.sin(s)*5+1, fx=Math.sin(s)*9, lift=Math.max(0,-Math.cos(s))*0;
 g.lineCap='round';
 if(skel){ g.strokeStyle=col; g.lineWidth=2.6; g.beginPath(); g.moveTo(0,-20); g.lineTo(kx,-10); g.lineTo(fx,-1); g.stroke(); return; }
 // v0.9.0: thigh, knee guard, greave and boot instead of one stroke
 const tp=(x0,y0,w0,x1,y1,w1,c)=>{ const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l; g.fillStyle=c; g.beginPath(); g.moveTo(x0+nx*w0,y0+ny*w0); g.quadraticCurveTo((x0+x1)/2+nx*(w0+w1)*.56,(y0+y1)/2+ny*(w0+w1)*.56,x1+nx*w1,y1+ny*w1); g.lineTo(x1-nx*w1,y1-ny*w1); g.quadraticCurveTo((x0+x1)/2-nx*(w0+w1)*.56,(y0+y1)/2-ny*(w0+w1)*.56,x0-nx*w0,y0-ny*w0); g.closePath(); g.fill(); };
 const plate=L&&(L.sh||L.helm==='great'||L.helm==='crown'||L.helm==='plume'||L.helm==='kettle'), gr=plate?shade(L.arm,.12):shade(col,.1);
 tp(0,-21,2.7,kx,-10.5,2.1,col); tp(kx,-10.5,2,fx,-2.6,1.55,gr); g.fillStyle=plate?(L.trim||'#998'):shade(col,-.25); ell(g,kx+.5,-10.6,1.9,2.2);
 g.fillStyle='#2e2219'; g.beginPath(); g.moveTo(fx-2.3,-4.6); g.lineTo(fx+1.9,-4.6); g.quadraticCurveTo(fx+2.6,-2.6,fx+5.6,-1.8); g.lineTo(fx+5.6,0); g.lineTo(fx-2.6,0); g.closePath(); g.fill(); g.fillStyle='#4a3726'; g.fillRect(fx-2.4,-5.2,4.6,1.1);
}
function drawHelm(g,L,hx,hy){
 const metal = L.helmCol || '#9aa0a8';
 g.lineWidth=1;
 switch(L.helm){
  case 'cap': g.fillStyle=metal; g.beginPath(); g.arc(hx,hy-1,7,Math.PI,0); g.fill(); g.fillStyle=shade(metal,-.3); g.fillRect(hx-7,hy-1.5,14,2); break;
  case 'kettle': g.fillStyle=metal; g.beginPath(); g.arc(hx,hy-1.5,6.5,Math.PI,0); g.fill(); g.fillStyle=shade(metal,-.2); rr(g,hx-10,hy-2.5,20,2.6,1.2); g.fill(); break;
  case 'great': g.fillStyle=metal; rr(g,hx-7,hy-9,14,15,3); g.fill(); g.fillStyle='#1a1a1a'; g.fillRect(hx+1,hy-3,6,1.6); g.fillStyle=shade(metal,.25); g.fillRect(hx-7,hy-9,14,2); break;
  case 'hood': g.fillStyle=L.cloth||'#4a4030'; g.beginPath(); g.moveTo(hx+6,hy-5); g.quadraticCurveTo(hx,hy-13,hx-8,hy-4); g.lineTo(hx-9,hy+7); g.lineTo(hx-3,hy+5); g.quadraticCurveTo(hx-2,hy-4,hx+6,hy-5); g.fill(); break;
  case 'horned': g.fillStyle=metal; g.beginPath(); g.arc(hx,hy-1,7,Math.PI,0); g.fill(); g.strokeStyle='#efe2c4'; g.lineWidth=2.4; g.beginPath(); g.moveTo(hx-5,hy-5); g.quadraticCurveTo(hx-12,hy-9,hx-10,hy-16); g.stroke(); g.beginPath(); g.moveTo(hx+5,hy-5); g.quadraticCurveTo(hx+12,hy-9,hx+9,hy-16); g.stroke(); break;
  case 'plume': g.fillStyle=metal; g.beginPath(); g.arc(hx,hy-1,7,Math.PI,0); g.fill(); g.fillStyle='#b8322a'; g.beginPath(); g.moveTo(hx-1,hy-7); g.quadraticCurveTo(hx-8,hy-16,hx-16,hy-8); g.quadraticCurveTo(hx-8,hy-11,hx+2,hy-6); g.fill(); break;
  case 'veil': g.fillStyle='#f6f0e0'; g.beginPath(); g.moveTo(hx+5,hy-6); g.quadraticCurveTo(hx-2,hy-12,hx-9,hy-3); g.lineTo(hx-10,hy+9); g.lineTo(hx-4,hy+6); g.quadraticCurveTo(hx-3,hy-3,hx+5,hy-6); g.fill(); g.strokeStyle='#e8c77a'; g.lineWidth=1.6; g.beginPath(); g.arc(hx,hy-1,6.8,Math.PI*1.05,Math.PI*1.95); g.stroke(); break;
  case 'crown':
   g.fillStyle=L.hair||'#2a1c14'; g.beginPath(); g.arc(hx-1,hy-1.5,7,Math.PI*.9,Math.PI*2.05); g.fill(); g.fillRect(hx-8,hy-2,4,8);
   g.fillStyle='#e8c77a'; g.beginPath(); g.moveTo(hx-6,hy-5); g.lineTo(hx-6,hy-11); g.lineTo(hx-3,hy-8); g.lineTo(hx,hy-12.5); g.lineTo(hx+3,hy-8); g.lineTo(hx+6,hy-11); g.lineTo(hx+6,hy-5); g.closePath(); g.fill();
   g.fillStyle='#c8323a'; circ(g,hx,hy-7,1.3); break;
 }
 if(L.ears){ g.fillStyle=L.skin; g.beginPath(); g.moveTo(hx-4,hy-1); g.lineTo(hx-13,hy-5); g.lineTo(hx-5,hy+2); g.fill(); }
}
function drawWeapon(g,L,w,p,isEnemy){
 const metal = w==='royal' ? '#e8f4ff' : (isEnemy ? '#8a8078' : '#c8ccd2');
 switch(w){
  case 'sword': case 'blade': case 'royal': {
   const len = w==='blade'?14:(w==='royal'?24:19);
   g.strokeStyle='#5a3a20'; g.lineWidth=2.4; line(g,-3,0,2,0);
   g.fillStyle=w==='royal'?'#e8c77a':'#7a6a50'; g.fillRect(1.5,-3.2,2,6.4);
   g.fillStyle=metal; g.beginPath(); g.moveTo(3,-1.6); g.lineTo(len,-1); g.lineTo(len+3,0); g.lineTo(len,1); g.lineTo(3,1.6); g.closePath(); g.fill();
   if(w==='royal'){ g.strokeStyle='rgba(160,230,255,.55)'; g.lineWidth=1; line(g,4,0,len,0); }
   break; }
  case 'axe': g.strokeStyle='#6a4a2a'; g.lineWidth=2.6; line(g,-4,0,18,0); g.fillStyle=metal; g.beginPath(); g.moveTo(12,0); g.quadraticCurveTo(15,-9,20,-9); g.lineTo(20,7); g.quadraticCurveTo(15,7,12,0); g.fill(); break;
  case 'mace': g.strokeStyle='#5a4a3a'; g.lineWidth=2.6; line(g,-3,0,14,0); g.fillStyle=metal; circ(g,16,0,4.2); break;
  case 'club': g.strokeStyle='#6a4a2a'; g.lineWidth=3; line(g,-3,0,12,0); g.fillStyle='#7a5434'; ell(g,16,0,7,4.6); g.fillStyle='#bbb'; circ(g,18,-4,1.2); circ(g,14,4,1.2); break;
  case 'spear': case 'pike': case 'lance': {
   const L2 = w==='pike'?58:(w==='lance'?56:42), back = w==='lance'?10:14;
   g.strokeStyle=w==='lance'?'#e8dcc0':'#7a5a38'; g.lineWidth=w==='lance'?3.2:2.2; line(g,-back,0,L2,0);
   if(w==='lance'){ g.fillStyle='#2d3e6a'; g.beginPath(); g.moveTo(2,-4); g.lineTo(10,0); g.lineTo(2,4); g.fill(); g.fillStyle=metal; g.beginPath(); g.moveTo(L2,-2); g.lineTo(L2+8,0); g.lineTo(L2,2); g.fill(); }
   else { g.fillStyle=metal; g.beginPath(); g.moveTo(L2-1,-2.6); g.lineTo(L2+9,0); g.lineTo(L2-1,2.6); g.closePath(); g.fill(); }
   break; }
  case 'staff': {
   g.strokeStyle='#5a4028'; g.lineWidth=2.4; line(g,-10,0,28,0);
   const gc = L.glow||'#ffe9a0';
   g.fillStyle='#c9a24a'; circ(g,27.4,0,2.1); const ga=g.globalAlpha; drawGlow(g,31,0,8+8*(p.glow||0),gc,ga*(.55+.45*(p.glow||0))); g.globalAlpha=ga; g.fillStyle=gc; circ(g,31,0,3.2); g.fillStyle='#fff'; circ(g,31.6,-.8,1.4);
   break; }
  case 'scythe': g.strokeStyle='#3a3030'; g.lineWidth=2.6; line(g,-12,0,32,0); g.fillStyle='#b8b8c0'; g.beginPath(); g.moveTo(32,0); g.quadraticCurveTo(26,-18,10,-20); g.quadraticCurveTo(24,-12,28,0); g.fill(); break;
 }
}
function drawArm(g,L,p,isEnemy){
 const sx=2, sy=-35, w=L.wpn, a=p.a, al=11;
 const hx = sx+Math.cos(a)*al+(p.ext||0), hy = sy+Math.sin(a)*al;
 // weapon
 if(w==='bow'){
  g.save(); g.translate(hx,hy); g.rotate(a);
  const d=(p.draw||0)*9;
  g.strokeStyle='#6a4a28'; g.lineWidth=2.4; g.beginPath(); g.arc(-6,0,13,-1.05,1.05); g.stroke();
  g.strokeStyle='rgba(240,230,210,.8)'; g.lineWidth=.8; g.beginPath(); g.moveTo(-6+13*Math.cos(-1.05),13*Math.sin(-1.05)); g.lineTo(-d-1,0); g.lineTo(-6+13*Math.cos(1.05),13*Math.sin(1.05)); g.stroke();
  if(p.draw>0.05){ g.strokeStyle='#d8c8a0'; g.lineWidth=1.2; line(g,-d-1,0,12,0); }
  g.restore();
 } else if(w==='xbow'){
  g.save(); g.translate(hx,hy); g.rotate(a);
  g.fillStyle='#5a3e26'; g.fillRect(-8,-1.8,24,3.6); g.strokeStyle='#8a9098'; g.lineWidth=2; g.beginPath(); g.arc(14,0,9,-1.3,1.3); g.stroke();
  if((p.draw||0)>.5 || p.ext===0){ g.fillStyle='#d0d0d0'; g.fillRect(2,-0.8,14,1.6); }
  g.restore();
 } else if(w==='sling'){
  g.save(); g.translate(hx,hy);
  const sp = (p.a-REST.sling)*2.2;
  g.strokeStyle='#8a7050'; g.lineWidth=1; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(sp+1.6)*11,Math.sin(sp+1.6)*11); g.stroke();
  g.fillStyle='#8a8478'; circ(g,Math.cos(sp+1.6)*11,Math.sin(sp+1.6)*11,2.4);
  g.restore();
 } else if(w){
  let wa;
  if(POLE[w]) wa=(a-REST[w])*.45-.06;
  else if(w==='staff') wa=-1.45+(a-REST.staff)*.35;
  else wa=a*.55-.45;
  g.save(); g.translate(hx,hy); g.rotate(wa); drawWeapon(g,L,w,p,isEnemy); g.restore();
 }
 // arm (v0.9.0: upper arm, forearm guard, glove)
 g.lineCap='round';
 if(L.skel){ g.strokeStyle='#d8d0b8'; g.lineWidth=2.6; line(g,sx,sy,hx,hy); g.fillStyle='#d8d0b8'; circ(g,hx,hy,2.3); return; }
 const dx=hx-sx, dy=hy-sy, l=Math.hypot(dx,dy)||1, bend=Math.max(0,1-l/19)*4.2, ex=sx+dx*.5-dy/l*bend, ey=sy+dy*.5+dx/l*bend;
 g.strokeStyle=shade(L.arm,-.18); g.lineWidth=4.2; line(g,sx,sy,ex,ey); g.strokeStyle=L.robe?shade(L.cloth||L.arm,.08):shade(L.arm,.1); g.lineWidth=3.5; line(g,ex,ey,sx+dx*.86,sy+dy*.86);
 if(!L.robe){ g.strokeStyle=L.trim||'#a08050'; g.lineWidth=3.9; g.lineCap='butt'; line(g,sx+dx*.76,sy+dy*.76,sx+dx*.84,sy+dy*.84); g.lineCap='round'; }
 g.fillStyle=L.skin; ell(g,hx,hy,2.4,2.1,a);
 // shoulder guard over the joint
 if(!L.robe&&L.helm!=='hood'){ g.fillStyle=shade(L.arm,.2); g.beginPath(); g.moveTo(sx-4.6,sy+1.6); g.quadraticCurveTo(sx-4.4,sy-5,sx+.4,sy-4.8); g.quadraticCurveTo(sx+4.8,sy-4,sx+4.2,sy+1.8); g.quadraticCurveTo(sx,sy+.2,sx-4.6,sy+1.6); g.fill(); g.strokeStyle=L.trim||'#a08050'; g.lineWidth=.9; g.beginPath(); g.moveTo(sx-4.6,sy+1.4); g.quadraticCurveTo(sx,sy,sx+4.2,sy+1.6); g.stroke(); }
}
function drawShield(g,L,p){
 const e=p.sext||0, col=L.trim||'#a08050', body=L.shCol||shade(L.arm,-.1);
 g.save(); g.translate(7+e,-28);
 switch(L.sh){
  case 'buckler': g.fillStyle=shade(col,-.2); circ(g,0,0,5.6); g.fillStyle=col; circ(g,0,0,2); break;
  case 'round': g.fillStyle=body; circ(g,0,0,8.5); g.strokeStyle=col; g.lineWidth=1.6; g.beginPath(); g.arc(0,0,8.5,0,TAU); g.stroke(); break;
  case 'kite': g.fillStyle=L.cloth||body; g.beginPath(); g.moveTo(-5,-9); g.lineTo(5,-9); g.lineTo(5,3); g.lineTo(0,12); g.lineTo(-5,3); g.closePath(); g.fill(); g.fillStyle=col; g.fillRect(-1,-7,2,12); g.fillRect(-4,-3,8,2); break;
  case 'tower': g.fillStyle=body; rr(g,-6,-16,13,33,2.5); g.fill(); g.strokeStyle=col; g.lineWidth=1.6; rr(g,-6,-16,13,33,2.5); g.stroke(); g.fillStyle=col; g.beginPath(); g.arc(.5,0,3,0,TAU); g.fill(); break;
  case 'pavise': g.translate(6-e,22); g.fillStyle='#5a4a3a'; rr(g,-5,-27,12,27,2); g.fill(); g.fillStyle=col; g.fillRect(-1,-22,4,16); break;
 }
 g.restore();
}
function drawHuman(g,L,p,ph,moving,o){
 o=o||{};
 const cloth=L.cloth||shade(L.arm,-.3);
 g.save();
 g.translate(p.lean||0,p.dy||0);
 if(p.spin){ let c=Math.cos(p.spin); if(Math.abs(c)<.18) c=c<0?-.18:.18; g.scale(c,1); }
 if(moving) g.translate(0,-Math.abs(Math.sin(ph))*1.6);
 const tt = (o.time||0);
 if(L.cape){
  const fl = moving?Math.sin(ph*2)*3:Math.sin(tt*1.7)*2;
  g.fillStyle=L.cape; g.beginPath(); g.moveTo(-2,-38); g.quadraticCurveTo(-14+fl,-24,-18+fl*1.6,-5);
  g.lineTo(-13+fl,-7); g.lineTo(-11+fl,-2); g.lineTo(-7+fl*.5,-6); g.lineTo(-2,-10); g.lineTo(3,-36); g.closePath(); g.fill();
  g.strokeStyle=shade(L.cape,-.35); g.lineWidth=1.1; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(-2.4+i*.6,-36); g.quadraticCurveTo(-10+i*3+fl,-22,-14.6+i*3.4+fl*1.4,-7); g.stroke(); } g.strokeStyle=shade(L.cape,.22); g.lineWidth=.9; g.beginPath(); g.moveTo(-3,-37); g.quadraticCurveTo(-14.6+fl,-23,-17.6+fl*1.6,-6); g.stroke();
 }
 if(!o.rider){
  if(L.robe){
   const sw = moving?Math.sin(ph)*2.5:0;
   g.fillStyle=cloth; g.beginPath(); g.moveTo(-6,-24); g.lineTo(6,-24); g.lineTo(9+sw,0); g.lineTo(-9+sw*.5,0); g.closePath(); g.fill();
   g.strokeStyle=shade(cloth,-.28); g.lineWidth=1; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(-3.6+i*2.6,-23); g.quadraticCurveTo(-4.6+i*3+sw*.4,-12,-6+i*4.2+sw*.7,-2.6); g.stroke(); } g.fillStyle=L.trim; g.fillRect(-9+sw*.5,-2.5,18,2.5);
  } else {
   const s=moving?Math.sin(ph):0;
   drawLeg(g,-s*.6,L.skel?'#c8c0a8':shade(cloth,-.25),L.skel,L);
   drawLeg(g,s*.6,L.skel?'#d8d0b8':cloth,L.skel,L);
  }
 }
 if(L.sh==='tower'||L.sh==='kite'||L.sh==='round'){} // drawn in front later
 // back arm
 if(!L.sh){ g.strokeStyle=L.skel?'#c8c0a8':shade(L.arm,-.35); g.lineWidth=L.skel?2.4:3.8; g.lineCap='round'; line(g,-2,-37,-5.4,-30); g.lineWidth=L.skel?2.2:3.1; line(g,-5.4,-30,-2.6,-24); if(!L.skel){ g.fillStyle=shade(L.skin,-.2); circ(g,-2.2,-23.4,2); } }
 // torso (v0.9.0: shaped chest, breastplate ridge or folds, belt and skirt)
 const plate=!L.skel&&!L.robe&&L.helm!=='hood'&&L.helm!=='cap';
 if(!L.skel){ g.fillStyle=L.skin; g.fillRect(-1.4,-44,4.6,5); }
 g.fillStyle=L.arm; g.beginPath(); g.moveTo(-4,-41.6); g.quadraticCurveTo(-7.4,-40.6,-7,-35); g.quadraticCurveTo(-6.6,-29,-5.2,-24); g.lineTo(5.6,-24); g.quadraticCurveTo(7.8,-30,7.4,-35.6); g.quadraticCurveTo(7.2,-40.6,4,-41.6); g.closePath(); g.fill();
 if(L.skel){ g.strokeStyle='#d8d0b8'; g.lineWidth=1; for(let i=0;i<3;i++) line(g,-4,-36+i*4,4,-36+i*4); }
 else if(plate){ g.fillStyle=shade(L.arm,.2); g.beginPath(); g.moveTo(1.4,-40.6); g.quadraticCurveTo(7,-39.6,6.6,-34.6); g.quadraticCurveTo(6.4,-30.6,2.2,-29.4); g.quadraticCurveTo(1,-34,1.4,-40.6); g.fill(); g.fillStyle=shade(L.arm,.09); g.beginPath(); g.moveTo(.6,-40.6); g.quadraticCurveTo(-5.4,-39.8,-5.4,-34.6); g.quadraticCurveTo(-4.8,-30.8,1,-29.4); g.closePath(); g.fill(); g.strokeStyle=shade(L.arm,-.4); g.lineWidth=.8; g.beginPath(); g.moveTo(-5.4,-29.6); g.quadraticCurveTo(1,-27.2,6.6,-29.8); g.stroke(); g.beginPath(); g.moveTo(-5.2,-27); g.quadraticCurveTo(1,-24.8,6.2,-27.2); g.stroke(); g.strokeStyle=L.trim; g.lineWidth=1; g.beginPath(); g.moveTo(-3.6,-41); g.quadraticCurveTo(.8,-38.6,4.4,-41); g.stroke(); }
 else { g.strokeStyle=shade(L.arm,-.32); g.lineWidth=.9; g.beginPath(); g.moveTo(-3,-40); g.quadraticCurveTo(1,-33,.4,-25); g.stroke(); g.beginPath(); g.moveTo(4.6,-39); g.quadraticCurveTo(3,-32,3.6,-25); g.stroke(); g.strokeStyle=shade(L.trim||L.arm,-.15); g.lineWidth=1.6; if(!L.robe) line(g,-5.6,-39,5.6,-27.6); }
 if(!L.robe&&!L.skel){ g.fillStyle=shade(cloth,.06); g.beginPath(); g.moveTo(-5.6,-23.4); g.lineTo(6,-23.4); g.lineTo(7.4,-16); g.lineTo(3.6,-17.4); g.lineTo(1,-15.2); g.lineTo(-2.4,-17.4); g.lineTo(-6.8,-15.8); g.closePath(); g.fill(); g.strokeStyle=L.trim; g.lineWidth=.8; g.beginPath(); g.moveTo(-6.8,-16); g.lineTo(-2.4,-17.6); g.lineTo(1,-15.4); g.lineTo(3.6,-17.6); g.lineTo(7.4,-16.2); g.stroke(); }
 g.fillStyle='#3c2a1c'; g.fillRect(-5.8,-25.2,12,3); g.fillStyle=L.trim; g.fillRect(-.6,-25.7,3.6,3.9); g.fillStyle='#3c2a1c'; g.fillRect(.4,-24.6,1.5,1.7);
 // head (a little smaller: about 1 : 6 of the body)
 const hx=1, hy=-47; g.save(); g.translate(1,-42); g.scale(.86,.86); g.translate(-1,42);
 if(L.skel){ g.fillStyle=L.skin; circ(g,hx,hy,6.6); g.fillStyle='#2a2420'; circ(g,hx+2.6,hy-.5,1.8); g.fillRect(hx+1,hy+3,5,1); }
 else { g.fillStyle=L.skin; g.beginPath(); g.moveTo(hx-5.8,hy-3.4); g.quadraticCurveTo(hx-5.6,hy-7.4,hx,hy-7.4); g.quadraticCurveTo(hx+5.6,hy-7.2,hx+5.9,hy-2.6); g.lineTo(hx+6.8,hy+.8); g.lineTo(hx+5.9,hy+1.4); g.lineTo(hx+5.6,hy+5); g.quadraticCurveTo(hx+3.4,hy+7.2,hx+.8,hy+6.2); g.lineTo(hx-4.6,hy+3.2); g.closePath(); g.fill();
  g.fillStyle=shade(L.skin,-.22); g.beginPath(); g.moveTo(hx-4.6,hy+3.2); g.lineTo(hx+.8,hy+6.2); g.quadraticCurveTo(hx+3.4,hy+7.2,hx+5.6,hy+5); g.lineTo(hx+1.4,hy+4); g.lineTo(hx-1.6,hy+.6); g.closePath(); g.fill(); g.strokeStyle='#5a2e22'; g.lineWidth=.8; line(g,hx+3.6,hy+3.5,hx+5.8,hy+3.3);
  g.fillStyle='#f4ecdf'; ell(g,hx+3.9,hy-.9,1.5,.95); g.fillStyle='#1a1410'; circ(g,hx+4.4,hy-.9,.85); g.strokeStyle=L.hair||'#3a261a'; g.lineWidth=1; line(g,hx+2.2,hy-2.7,hx+5.7,hy-2.4); g.fillStyle=shade(L.skin,-.12); ell(g,hx-1.2,hy+.6,1.2,1.7); }
 if(L.tusk){ g.fillStyle='#f0ead8'; g.beginPath(); g.moveTo(hx+3,hy+3); g.lineTo(hx+5,hy-1); g.lineTo(hx+5.5,hy+3); g.fill(); }
 drawHelm(g,L,hx,hy); g.restore();
 drawArm(g,L,p,o.enemy);
 if(L.sh) drawShield(g,L,p);
 g.restore();
}

/* ---------------- mounts ---------------- */
function drawMount(g,L,p,ph,moving,warg,o){
 const gal = moving?ph*1.35:0;
 g.save(); g.translate(p.lean||0,p.dy||0);
 if(p.rear){ g.translate(-18,-4); g.rotate(-p.rear*.42); g.translate(18,4); }
 const body = warg?(L.fur||'#4a4440'):(L.horse||'#d8ccb8'), dk = warg?(L.dark||'#2a2624'):shade(body,-.3);
 const by = warg?-24:-30;
 const legs=[[16,0],[12,Math.PI],[-15,Math.PI*.5],[-19,Math.PI*1.5]];
 g.lineCap='round';
 for(let i=0;i<4;i++){
  const [lx,ofs]=legs[i]; const s=moving?Math.sin(gal+ofs):0;
  g.strokeStyle=i%2?dk:shade(body,-.12); g.lineWidth=warg?4.2:3.8;
  g.beginPath(); g.moveTo(lx,by+4); g.lineTo(lx+s*6,by/2+2); g.lineTo(lx+s*9-(warg?0:1),-1); g.stroke();
  if(!warg){ g.fillStyle='#2a2018'; g.fillRect(lx+s*9-3,-3,5,3); }
 }
 // tail
 g.strokeStyle=warg?dk:(L.mane||'#7a6a50'); g.lineWidth=warg?6:3.5;
 const tw=Math.sin((o.time||0)*4+ph)*3;
 g.beginPath(); g.moveTo(-23,by-2); g.quadraticCurveTo(-34,by+(warg?-6:4)+tw,-36,by+(warg?2:18)); g.stroke();
 // body
 g.fillStyle=body; ell(g,0,by,25,warg?11.5:10.5);
 if(L.barding){ g.fillStyle=L.barding; g.beginPath(); g.moveTo(-14,by-9); g.lineTo(12,by-9); g.lineTo(14,by+7); g.lineTo(-16,by+7); g.closePath(); g.fill(); g.fillStyle=L.trim; g.fillRect(-16,by+5,30,2); }
 // neck + head
 const hb = warg ? [27,by-4] : [31,by-20];
 g.fillStyle=body; g.beginPath(); g.moveTo(14,by-8); g.lineTo(warg?24:26,by-(warg?12:24)); g.lineTo(hb[0]+2,hb[1]+4); g.lineTo(20,by+6); g.closePath(); g.fill();
 g.save(); g.translate(hb[0],hb[1]); g.rotate(warg?.15:.55);
 g.fillStyle=body; ell(g,3,0,warg?11:9.5,warg?6:4.8);
 if(warg){
  const op = (p.rear||p.lean>10)?4:1.5;
  g.fillStyle=dk; g.beginPath(); g.moveTo(-2,2); g.lineTo(14,2+op); g.lineTo(-2,6); g.fill();
  g.fillStyle='#f0e8d8'; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(4+i*3.5,2); g.lineTo(5.5+i*3.5,4.5); g.lineTo(7+i*3.5,2); g.fill(); }
  g.fillStyle=dk; g.beginPath(); g.moveTo(-6,-4); g.lineTo(-4,-12); g.lineTo(0,-5); g.fill();
  g.fillStyle='#ffcf4a'; circ(g,5,-2,1.3);
 } else {
  g.fillStyle=dk; g.beginPath(); g.moveTo(-6,-3); g.lineTo(-5,-9); g.lineTo(-2,-4); g.fill();
  g.fillStyle='#1a1410'; circ(g,3,-1.5,1);
 }
 g.restore();
 if(!warg){ g.strokeStyle=L.mane||'#7a6a50'; g.lineWidth=3; g.beginPath(); g.moveTo(15,by-10); g.quadraticCurveTo(22,by-20,27,by-24); g.stroke(); }
 else { g.fillStyle=dk; g.beginPath(); g.moveTo(-10,by-10); g.lineTo(-4,by-15); g.lineTo(2,by-11); g.lineTo(8,by-16); g.lineTo(14,by-10); g.fill(); }
 g.restore();
 if(!L.noRider){
  g.save(); g.translate((p.lean||0)-3,(p.dy||0)+by-6);
  if(p.rear){ g.rotate(-p.rear*.25); }
  const rp = Object.assign({},p,{lean:0,dy:0,spin:0});
  drawHuman(g,L,rp,ph,false,Object.assign({},o,{rider:1}));
  g.restore();
 }
}

/* ---------------- gryphon ---------------- */
function drawGryphon(g,L,p,ph,moving,o){
 const t=o.time||0;
 const hov = -30+(o.hov0?0:Math.sin(t*3+ph*.1)*3);
 g.save(); g.translate(p.lean||0,hov+(p.dy||0));
 const fl = p.flap ? p.flap : Math.sin(o.wq!=null?o.wq:t*(moving?9:5));
 // back wing
 g.fillStyle=shade(L.wing,-.25); g.save(); g.translate(-2,-30); g.rotate(-.5-fl*.55);
 g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-14,-30,-40,-34); g.lineTo(-30,-24); g.lineTo(-38,-18); g.lineTo(-26,-12); g.lineTo(-30,-4); g.closePath(); g.fill(); g.restore();
 // legs
 g.strokeStyle=shade(L.fur,-.2); g.lineWidth=3.6; g.lineCap='round';
 const s=Math.sin(o.wq!=null?o.wq:t*6);
 line(g,-14,-22,-18+s*3,-8); line(g,-10,-22,-12-s*3,-9);
 g.strokeStyle='#d8b040'; g.lineWidth=2.6; line(g,12,-24,16,-12); line(g,8,-24,10,-12);
 // tail
 g.strokeStyle=L.fur; g.lineWidth=2.2; g.beginPath(); g.moveTo(-20,-30); g.quadraticCurveTo(-32,-34+s*4,-36,-24); g.stroke(); g.fillStyle=shade(L.fur,-.3); circ(g,-36,-24,3);
 // body
 g.fillStyle=L.fur; ell(g,-4,-29,20,9.5);
 g.fillStyle=L.feather; ell(g,10,-31,10,10);
 // head
 g.save(); g.translate(20,-42); g.rotate(p.flap&&p.lean>10?.5:0);
 g.fillStyle=L.feather; ell(g,0,0,8,7);
 g.fillStyle='#e0a830'; g.beginPath(); g.moveTo(6,-2); g.quadraticCurveTo(14,0,10,6); g.lineTo(5,3); g.fill();
 g.fillStyle='#1a1410'; circ(g,3,-2,1.3);
 g.fillStyle=L.feather; g.beginPath(); g.moveTo(-6,-4); g.lineTo(-13,-9); g.lineTo(-5,0); g.fill();
 g.restore();
 // rider
 g.save(); g.translate(-6,-36);
 drawHuman(g,L,Object.assign({},p,{lean:0,dy:0}),ph,false,Object.assign({},o,{rider:1}));
 g.restore();
 // front wing
 g.fillStyle=L.wing; g.save(); g.translate(2,-32); g.rotate(-.35-fl*.65);
 g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-12,-34,-44,-40); g.lineTo(-34,-28); g.lineTo(-44,-22); g.lineTo(-30,-15); g.lineTo(-34,-6); g.closePath(); g.fill();
 for(let i=0;i<9;i++){ const q=i/8, x=-6-q*30, y=-6-q*28; g.fillStyle=shade(L.wing,i%2?.12:-.14); g.beginPath(); g.moveTo(x+4,y-3); g.quadraticCurveTo(x-8,y+3,x-9-q*4,y+13-q*2); g.quadraticCurveTo(x,y+10,x+4,y+3); g.closePath(); g.fill(); } g.strokeStyle=shade(L.wing,.3); g.lineWidth=2.6; g.lineCap='round'; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-13,-32,-43,-39.4); g.stroke(); g.restore();
 g.restore();
}

/* ---------------- brutes: golem / troll / bone colossus ---------------- */
function drawGolem(g,L,p,ph,moving,o){
 const st=L.stone, dk=L.dark;
 g.save(); g.translate(p.lean||0,p.dy||0);
 const s=moving?Math.sin(ph):0;
 const lg=(x,c)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(x,-31); g.lineTo(x+11,-31); g.lineTo(x+12.4,-17); g.lineTo(x-1,-16); g.closePath(); g.fill(); g.fillStyle=shade(c,-.14); g.beginPath(); g.moveTo(x-.4,-15.4); g.lineTo(x+11.6,-16); g.lineTo(x+12.6,-5); g.lineTo(x-1.4,-5); g.closePath(); g.fill(); g.fillStyle=shade(c,.06); g.beginPath(); g.moveTo(x-2.4,0); g.lineTo(x-1.4,-5.6); g.lineTo(x+11,-6); g.lineTo(x+15,0); g.closePath(); g.fill(); };
 lg(-14+s*4,dk); lg(3-s*4,st);
 // back arm
 g.fillStyle=dk; g.save(); g.translate(-14,-66); g.rotate(.25+s*.1); rr(g,-5,0,10,34,4); g.fill(); g.restore();
 // body
 g.fillStyle=st;
 if(L.troll){ ell(g,0,-52,22,26); g.fillStyle=shade(st,.12); ell(g,4,-44,13,14); }
 else { g.beginPath(); g.moveTo(-20,-74); g.lineTo(18,-78); g.lineTo(22,-40); g.lineTo(14,-26); g.lineTo(-16,-26); g.lineTo(-22,-42); g.closePath(); g.fill(); }
 if(L.bone){ g.strokeStyle='#8a8270'; g.lineWidth=2; for(let i=0;i<4;i++){ g.beginPath(); g.arc(0,-54+i*7,14-i,Math.PI*1.1,Math.PI*1.9); g.stroke(); } }
 else if(!L.troll){ for(const [f,...q] of [[.16,-20,-74,-2,-76,-4,-62,-19,-58],[.1,0,-76.4,18,-78,20.6,-58,12,-62,-1,-62],[-.08,-20,-56,-5,-60,-7,-42,-20.6,-43],[.04,-3,-60,12,-60,19,-56,21,-41,8,-42,-5,-41],[-.16,-19,-41,2,-39.6,0,-27,-15.6,-27],[-.1,4,-39.6,20,-39,13.6,-27,2,-27]]){ g.fillStyle=shade(st,f); g.beginPath(); for(let i=0;i<q.length;i+=2) g.lineTo(q[i],q[i+1]); g.closePath(); g.fill(); g.strokeStyle=shade(dk,-.35); g.lineWidth=1.1; g.stroke(); } g.fillStyle='#5d7040'; for(const [x,y,r] of [[-15,-74,5],[-8,-76,4],[14,-77,4],[-18,-56,3]]) ell(g,x,y,r,1.9,-.08); }
 if(L.glow){ g.fillStyle=L.glow; g.globalAlpha=.55+.45*(p.glow||Math.sin((o.time||0)*3)*.5+.5); circ(g,2,-54,4); g.globalAlpha=1; }
 // head
 if(L.troll){ g.fillStyle=st; ell(g,14,-74,9,8); g.fillStyle=shade(st,-.15); ell(g,22,-72,4,5); g.fillStyle='#fff3a0'; circ(g,16,-77,1.4); }
 else if(L.bone){ g.fillStyle='#e8e0c8'; rr(g,4,-92,16,16,5); g.fill(); g.fillStyle='#2a2420'; circ(g,14,-86,2.6); g.fillStyle=L.glow; circ(g,14,-86,1.2); g.strokeStyle='#e8e0c8'; g.lineWidth=3; g.beginPath(); g.moveTo(6,-90); g.quadraticCurveTo(-2,-100,2,-108); g.stroke(); }
 else { g.fillStyle=shade(st,.1); rr(g,0,-90,15,14,3); g.fill(); g.fillStyle=L.glow||'#fff'; g.fillRect(9,-85,4,2); }
 // front arm
 const a=p.a; g.save(); g.translate(14,-68); g.rotate(a-Math.PI/2);
 g.fillStyle=shade(st,.06); rr(g,-6,0,12,30,4); g.fill();
 g.fillStyle=shade(st,-.05); rr(g,-8,26,16,12,4); g.fill();
 if(L.troll){ g.translate(0,32); g.rotate(-1.2); g.fillStyle='#6a4a2a'; g.fillRect(-2,-2,30,5); g.fillStyle='#7a5434'; ell(g,30,0,9,6); }
 if(L.bone){ g.translate(0,32); g.rotate(-1.2); g.fillStyle='#e0d8c0'; g.fillRect(-2,-3,34,6); ell(g,34,0,8,7); }
 g.restore();
 g.restore();
}

/* ---------------- minotaur / ogre ---------------- */
function drawMinotaur(g,L,p,ph,moving,o){
 g.save(); g.translate(p.lean||0,p.dy||0);
 const s=moving?Math.sin(ph):0, fur=L.fur, dk=L.dark;
 g.lineCap='round';
 g.strokeStyle=dk; g.lineWidth=8; g.beginPath(); g.moveTo(-6,-34); g.lineTo(-8-s*8,-16); g.lineTo(-6-s*12,-2); g.stroke();
 g.strokeStyle=fur; g.beginPath(); g.moveTo(6,-34); g.lineTo(8+s*8,-16); g.lineTo(6+s*12,-2); g.stroke();
 g.fillStyle='#2a1a12'; g.fillRect(-10-s*12,-4,8,4); g.fillRect(2+s*12,-4,8,4);
 // back arm
 g.strokeStyle=dk; g.lineWidth=8; line(g,-12,-64,-18,-38);
 // torso
 g.fillStyle=fur; g.beginPath(); g.moveTo(-16,-70); g.quadraticCurveTo(0,-82,18,-70); g.lineTo(14,-34); g.lineTo(-12,-34); g.closePath(); g.fill();
 g.fillStyle=shade(fur,.16); ell(g,-2,-63,7.4,6.4,-.15); ell(g,10,-63.4,7,6.2,.15); g.fillStyle=shade(fur,.06); for(let i=0;i<3;i++){ ell(g,.6,-53+i*5.4,4,2.5); ell(g,8.6,-53+i*5.4,3.8,2.5); } g.strokeStyle=shade(fur,-.35); g.lineWidth=1; line(g,4.6,-69,4.8,-39);
 g.fillStyle='#4a2e20'; g.fillRect(-13,-38,27,6);
 g.fillStyle=L.metal||'#999'; g.fillRect(-2,-38,6,6);
 // head
 const hx=12+(p.head||0)*6, hy=-80+(p.head||0)*4;
 if(L.horn){
  g.fillStyle=fur; ell(g,hx,hy,10,9); g.fillStyle=shade(fur,.2); ell(g,hx+9,hy+4,6,5);
  g.fillStyle='#1a1010'; circ(g,hx+12,hy+5,1.2); g.fillStyle='#ff5a3a'; circ(g,hx+5,hy-3,1.4);
  g.strokeStyle=L.horn; g.lineWidth=4; g.beginPath(); g.moveTo(hx-4,hy-6); g.quadraticCurveTo(hx-16,hy-12,hx-12,hy-24); g.stroke();
  g.beginPath(); g.moveTo(hx+3,hy-7); g.quadraticCurveTo(hx+14,hy-14,hx+12,hy-24); g.stroke();
  g.strokeStyle='#e8c77a'; g.lineWidth=1.6; g.beginPath(); g.arc(hx+13,hy+7,2.4,0,TAU); g.stroke();
 } else {
  g.fillStyle=fur; ell(g,hx,hy,10,10); g.fillStyle='#1a1010'; circ(g,hx+5,hy-2,1.3);
  g.fillStyle='#f0ead8'; g.beginPath(); g.moveTo(hx+4,hy+5); g.lineTo(hx+6,hy-1); g.lineTo(hx+8,hy+5); g.fill();
  if(L.crown){ g.fillStyle='#d8b040'; g.beginPath(); g.moveTo(hx-7,hy-8); g.lineTo(hx-7,hy-15); g.lineTo(hx-3,hy-11); g.lineTo(hx,hy-16); g.lineTo(hx+3,hy-11); g.lineTo(hx+7,hy-15); g.lineTo(hx+7,hy-8); g.fill(); }
 }
 // front arm + weapon
 const a=p.a, sx=12, sy=-66, al=22;
 const hx2=sx+Math.cos(a)*al+(p.ext||0), hy2=sy+Math.sin(a)*al;
 g.save(); g.translate(hx2,hy2); g.rotate(a*.55-.45);
 if(L.wpn==='labrys'){
  g.strokeStyle='#5a3a20'; g.lineWidth=3.4; line(g,-10,0,34,0);
  g.fillStyle=L.metal; g.beginPath(); g.moveTo(28,0); g.quadraticCurveTo(22,-16,34,-18); g.quadraticCurveTo(36,-8,32,0); g.quadraticCurveTo(36,8,34,18); g.quadraticCurveTo(22,16,28,0); g.fill();
 } else { g.strokeStyle='#5a3a20'; g.lineWidth=4; line(g,-6,0,22,0); g.fillStyle='#6a4a2c'; ell(g,26,0,11,7); g.fillStyle='#ccc'; circ(g,29,-5,1.6); circ(g,24,5,1.6); }
 g.restore();
 g.strokeStyle=fur; g.lineWidth=8; line(g,sx,sy,hx2,hy2);
 g.restore();
}

/* ---------------- wraith / lich ---------------- */
function drawWraith(g,L,p,ph,moving,o){
 const t=o.time||0;
 g.save(); g.translate(p.lean||0,-14+(o.hov0?0:Math.sin(t*2.5+ph*.1)*4)+(p.dy||0));
 g.fillStyle=L.robe; g.beginPath(); g.moveTo(-8,-48); g.quadraticCurveTo(4,-56,10,-44); g.lineTo(12,-6);
 for(let i=0;i<5;i++){ const x=12-i*5.5; g.lineTo(x-2.5,-2+Math.sin((o.wq!=null?o.wq:t*6)+i)*3); g.lineTo(x-5.5,-8); }
 g.lineTo(-14,-10); g.closePath(); g.fill();
 g.fillStyle=shade(L.robe,.12); g.beginPath(); g.moveTo(-6,-60); g.quadraticCurveTo(6,-66,12,-54); g.lineTo(10,-42); g.lineTo(-8,-44); g.closePath(); g.fill();
 g.fillStyle='#000'; ell(g,5,-50,5,6);
 g.fillStyle=rgba(L.glow,.35); circ(g,7,-51,3); circ(g,3,-51,2.6); g.fillStyle=L.glow; circ(g,7,-51,1.5); circ(g,3,-51,1.3);
 if(L.crown){ g.fillStyle='#c8a040'; g.beginPath(); g.moveTo(-4,-60); g.lineTo(-4,-68); g.lineTo(0,-64); g.lineTo(3,-70); g.lineTo(6,-64); g.lineTo(10,-68); g.lineTo(9,-58); g.fill(); }
 const L2 = Object.assign({},L,{arm:L.robe,skin:'#d8d0c8',skel:0});
 drawArm(g,L2,p,true);
 g.restore();
}

/* ---------------- dragon ---------------- */
function drawDragon(g,L,p,ph,moving,o){
 const t=o.time||0;
 g.save(); g.translate(p.lean||0,-22+(o.hov0?0:Math.sin(t*2)*4)+(p.dy||0));
 const fl = Math.sin(o.wq!=null?o.wq:t*(moving?5:3.2));
 const sc=L.scale, dk=shade(sc,-.35);
 // far wing
 g.fillStyle=shade(L.wing,-.3); g.save(); g.translate(-4,-56); g.rotate(-.3-fl*.45);
 g.beginPath(); g.moveTo(0,0); g.lineTo(-30,-58); g.lineTo(-82,-52); g.quadraticCurveTo(-60,-36,-66,-20); g.quadraticCurveTo(-44,-20,-40,-6); g.quadraticCurveTo(-24,-8,-14,6); g.closePath(); g.fill(); g.restore();
 // tail
 const tl = p.tail||0;
 g.strokeStyle=sc; g.lineCap='round';
 g.lineWidth=14; g.beginPath(); g.moveTo(-30,-42); g.quadraticCurveTo(-62,-30+tl*12,-84-tl*10,-12-tl*30); g.stroke();
 g.lineWidth=6; g.beginPath(); g.moveTo(-80-tl*10,-14-tl*28); g.lineTo(-102-tl*14,-6-tl*40); g.stroke();
 g.fillStyle=L.glow; g.beginPath(); g.moveTo(-100-tl*14,-14-tl*40); g.lineTo(-112-tl*16,-6-tl*42); g.lineTo(-100-tl*14,2-tl*40); g.fill();
 // legs
 g.strokeStyle=dk; g.lineWidth=8; const s=Math.sin(o.wq!=null?o.wq:t*4);
 line(g,-18,-34,-22+s*3,-10); line(g,20,-34,24-s*3,-12);
 // body
 g.fillStyle=sc; ell(g,0,-44,42,17);
 g.strokeStyle=shade(sc,-.3); g.lineWidth=1; for(let r=0;r<4;r++) for(let i=0;i<13;i++){ const x=-36+i*6+(r%2)*3, y=-55+r*5.4; if((x*x)/(40*40)+((y+44)*(y+44))/(15*15)>1) continue; g.beginPath(); g.arc(x,y,3.4,.15,Math.PI-.15); g.stroke(); }
 g.fillStyle=L.belly; ell(g,6,-36,30,8); g.strokeStyle=shade(L.belly,-.3); g.lineWidth=1; for(let i=0;i<9;i++){ g.beginPath(); g.moveTo(-18+i*6,-41+Math.abs(i-4)*.4); g.quadraticCurveTo(-16+i*6,-35,-18+i*6,-30-Math.abs(i-4)*.3); g.stroke(); }
 g.fillStyle=dk; for(let i=0;i<6;i++){ g.beginPath(); g.moveTo(-30+i*11,-58); g.lineTo(-25+i*11,-68); g.lineTo(-20+i*11,-58); g.fill(); }
 // neck & head
 const hd = p.head||0;
 const hx = 62+hd*12, hy = -76+hd*16;
 g.strokeStyle=sc; g.lineWidth=15; g.beginPath(); g.moveTo(28,-50); g.quadraticCurveTo(48,-74,hx-8,hy+2); g.stroke();
 g.strokeStyle=L.belly; g.lineWidth=5; g.beginPath(); g.moveTo(31,-45); g.quadraticCurveTo(51,-68,hx-6,hy+7); g.stroke(); g.fillStyle=dk; for(let i=0;i<5;i++){ const q=i/5, x=25+(hx-36)*q, y=-60+(hy+58)*q-Math.sin(q*3.1)*6; g.beginPath(); g.moveTo(x-3,y+2); g.lineTo(x-4,y-9); g.lineTo(x+5,y); g.fill(); }
 g.save(); g.translate(hx,hy); g.rotate(hd*.35);
 g.fillStyle=sc; g.beginPath(); g.moveTo(-10,-8); g.lineTo(14,-6); g.lineTo(24,-1); g.lineTo(14,2); g.lineTo(-8,6); g.closePath(); g.fill();
 g.fillStyle=dk; g.beginPath(); g.moveTo(-6,4); g.lineTo(20,4+hd*8); g.lineTo(-4,10); g.closePath(); g.fill();
 g.strokeStyle=L.belly; g.lineWidth=3; g.beginPath(); g.moveTo(-8,-6); g.quadraticCurveTo(-18,-14,-22,-24); g.stroke(); g.beginPath(); g.moveTo(-2,-7); g.quadraticCurveTo(-8,-18,-8,-26); g.stroke();
 g.fillStyle=rgba(L.glow,.4); circ(g,6,-3,4.5); g.fillStyle=L.eye; circ(g,6,-3,2);
 if(p.glow>0.1){ g.fillStyle=rgba(L.glow,.6*p.glow); circ(g,24,2,6+6*p.glow); }
 g.restore();
 // near wing
 g.fillStyle=L.wing; g.save(); g.translate(4,-58); g.rotate(-.2-fl*.6);
 g.beginPath(); g.moveTo(0,0); g.lineTo(-24,-66); g.lineTo(-84,-60); g.quadraticCurveTo(-62,-42,-70,-22); g.quadraticCurveTo(-46,-22,-42,-6); g.quadraticCurveTo(-24,-8,-14,8); g.closePath(); g.fill();
 g.fillStyle=shade(L.wing,-.16); for(const [x1,y1,x2,y2] of [[-84,-60,-70,-22],[-70,-22,-42,-6],[-42,-6,-14,8]]){ g.beginPath(); g.moveTo(-24,-66); g.lineTo(x1,y1); g.quadraticCurveTo((x1+x2)/2+6,(y1+y2)/2-3,(x1*.35+x2*.65)+8,(y1*.35+y2*.65)-8); g.closePath(); g.fill(); }
 g.lineCap='round'; g.strokeStyle=shade(L.wing,.25); g.lineWidth=3.6; line(g,0,0,-24,-66); g.lineWidth=2.2; line(g,-24,-66,-84,-60); line(g,-24,-66,-70,-22); line(g,-24,-66,-42,-6); g.fillStyle=L.belly; circ(g,-24,-66,3);
 g.restore();
 g.restore();
}

/* ---------------- siege machines ---------------- */
function drawMachine(g,L,p,ph,moving,o){
 g.save(); g.translate((p.ext||0)+(p.lean||0),0);
 const wd=L.wood, mt=L.metal, rot=(o.dist||0)/8;
 const wheel=(x)=>{ g.fillStyle=shade(wd,-.25); circ(g,x,-9,9); g.strokeStyle=mt; g.lineWidth=1.6; g.beginPath(); g.arc(x,-9,9,0,TAU); g.stroke(); g.strokeStyle=shade(wd,.2); g.lineWidth=1.4; for(let i=0;i<3;i++){ const a=rot+i*Math.PI/3; line(g,x-Math.cos(a)*8,-9-Math.sin(a)*8,x+Math.cos(a)*8,-9+Math.sin(a)*8); } };
 if(L.kind==='ballista'){
  g.fillStyle=wd; g.fillRect(-26,-20,50,7); g.fillRect(-4,-34,7,16);
  g.save(); g.translate(14,-32);
  g.strokeStyle=shade(wd,-.1); g.lineWidth=4; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-6,-14,-12,-22); g.stroke(); g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-6,14,-12,22); g.stroke();
  const d=(p.draw||0)*10;
  g.strokeStyle='#e0d8c0'; g.lineWidth=1; g.beginPath(); g.moveTo(-12,-22); g.lineTo(-24-d,0); g.lineTo(-12,22); g.stroke();
  g.fillStyle=shade(wd,.1); g.fillRect(-34,-2,46,4);
  if(p.draw>.3||!p.draw){ g.fillStyle=mt; g.fillRect(-26-d,-1.2,48,2.4); g.beginPath(); g.moveTo(22,-3); g.lineTo(30,0); g.lineTo(22,3); g.fill(); }
  g.restore();
  wheel(-16); wheel(14);
 } else {
  g.fillStyle=wd; g.fillRect(-28,-22,54,7); g.beginPath(); g.moveTo(-10,-20); g.lineTo(0,-44); g.lineTo(10,-20); g.closePath(); g.fill();
  const ang = -2.85 + (p.cat||0)*1.6;
  g.save(); g.translate(0,-40); g.rotate(ang);
  g.fillStyle=shade(wd,.1); g.fillRect(0,-2.5,40,5);
  g.fillStyle=shade(wd,-.3); g.beginPath(); g.arc(40,0,7,0,Math.PI); g.fill();
  if((p.cat||0)<.5){ g.fillStyle='#6a6460'; circ(g,40,-3,5); }
  g.restore();
  wheel(-18); wheel(16);
 }
 g.restore();
}

/* ---------------- unit dispatch ---------------- */
function drawBody(g,def,p,ph,moving,o){
 const L=def.look; if(DK_BODY[def.body]){ drawDkBody(g,def,p,ph,moving,o); return; }   // v0.8.0 Army of Death
 switch(def.body){
  case 'human': drawHuman(g,L,p,ph,moving,o); break;
  case 'horse': drawMount(g,L,p,ph,moving,false,o); break;
  case 'warg': drawMount(g,L,p,ph,moving,true,o); break;
  case 'gryphon': drawGryphon(g,L,p,ph,moving,o); break;
  case 'golem': drawGolem(g,L,p,ph,moving,o); break;
  case 'minotaur': drawMinotaur(g,L,p,ph,moving,o); break;
  case 'wraith': drawWraith(g,L,p,ph,moving,o); break;
  case 'dragon': drawDragon(g,L,p,ph,moving,o); break;
  case 'machine': drawMachine(g,L,p,ph,moving,o); break;
 }
}
function bodyScale(def){
 const base = {human:1,horse:1,warg:1,gryphon:1,golem:1.05,minotaur:1.1,wraith:1.1,dragon:1.05,machine:1}[def.body]||1;
 return base*(def.sz||1);
}
const WS=1.2;
function hgt(def){ return bodyHeight(def)*WS; }
function bodyHeight(def){
 return ({human:56,horse:84,warg:66,gryphon:92,golem:96,minotaur:104,wraith:72,dragon:120,machine:50}[def.body]||(DK_BODY[def.body]||{h:56}).h)*bodyScale(def);
}

// portrait cache
const PORTRAITS = {};
function portrait(def,w,h){
 const key=def.name+'_'+w+'x'+h; if(PORTRAITS[key]) return PORTRAITS[key];
 const c=document.createElement('canvas'); c.width=w*2; c.height=h*2; const g=c.getContext('2d');
 g.scale(2,2);
 const bh = bodyHeight(def);
 let s = Math.min((h-10)/bh, 1.35);
 if(def.body==='dragon') s*=.72; if(def.body==='gryphon') s*=.9; if(def.body==='horse'||def.body==='warg'||def.body==='dkr'||def.body==='dkk') s*=.95; if(def.body==='cerb'||def.body==='varg') s*=.82; if(def.body==='azra') s*=.92;
 g.translate(w/2 - (def.body==='dragon'?4*s:0), h-6);
 g.scale(s*bodyScale(def), s*bodyScale(def));
 const p=poseOf(null,0,def.look.wpn);
 const isE = def.id>100 || DK_BODY[def.body] || (typeof ENEMIES!=='undefined' && ENEMIES.indexOf(def)>=0);
 drawBody(g,def,p,0,false,{time:.6,enemy:isE});
 return PORTRAITS[key]=DK_BODY[def.body]||typeof pbLit!=='function'?c:pbLit(c,2*s*bodyScale(def),{env:PB_NEUTRAL()});
}

/* ---------------- projectiles ---------------- */
function drawProj(g,pr){
 const t=pr.t;
 g.save(); g.translate(pr.x,pr.y-pr.z);
 const ang = Math.atan2(pr.vy - pr.vz, pr.vx);
 switch(pr.kind){
  case 'skull': case 'soularrow': case 'headstone': dkProj(g,pr,ang); break;
  case 'arrow': g.rotate(ang); g.strokeStyle='#d8c8a0'; g.lineWidth=1.4; line(g,-12,0,6,0); g.fillStyle='#aaa'; g.beginPath(); g.moveTo(6,-2); g.lineTo(10,0); g.lineTo(6,2); g.fill(); g.fillStyle='#e8e0d0'; g.fillRect(-12,-2,4,1.2); g.fillRect(-12,.8,4,1.2); break;
  case 'bolt': g.rotate(ang); g.strokeStyle='#c8c8c8'; g.lineWidth=2.2; line(g,-10,0,6,0); g.fillStyle='#eee'; g.beginPath(); g.moveTo(6,-2.6); g.lineTo(11,0); g.lineTo(6,2.6); g.fill(); break;
  case 'spear': g.rotate(ang); g.strokeStyle='#8a6a40'; g.lineWidth=3.4; line(g,-26,0,12,0); g.fillStyle='#ddd'; g.beginPath(); g.moveTo(12,-4); g.lineTo(22,0); g.lineTo(12,4); g.fill(); break;
  case 'stone': g.fillStyle='#8a8478'; circ(g,0,0,3); break;
  case 'boulder': g.rotate(t*8); g.fillStyle='#7a7468'; g.beginPath(); g.moveTo(-8,-4); g.lineTo(-2,-9); g.lineTo(7,-6); g.lineTo(9,3); g.lineTo(1,8); g.lineTo(-8,5); g.closePath(); g.fill(); g.fillStyle='#5a544a'; circ(g,2,1,2.4); break;
  case 'fire': { const r=pr.big?12:7; drawGlow(g,0,0,r*1.9,'#ffa030'); break; }
  case 'light': { g.rotate(ang); g.fillStyle='rgba(255,240,170,.45)'; ell(g,-8,0,16,3); drawGlow(g,6,0,8,'#fff2b0'); break; }
  case 'hex': { drawGlow(g,0,0,13,pr.col||'#a050ff'); break; }
  case 'meteor': { const r=pr.big?20:16; g.rotate(ang); g.fillStyle=rgba(pr.col||'#ffb040',.22); ell(g,-30,0,46,r*.7); g.fillStyle=rgba(pr.col||'#ffb040',.4); ell(g,-12,0,26,r*.75); drawGlow(g,0,0,r*1.4,pr.col||'#ffb040'); g.fillStyle='#fff0c0'; circ(g,0,0,r*.6); g.fillStyle='#5a3a2a'; circ(g,0,0,r*.4); break; }
 }
 g.restore();
}

/* ---------------- backgrounds ---------------- */
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function buildBackground(ch, seed, W){
 W = W || WORLD;
 const C = CH(ch); const R = mulberry(seed*977+13); const FX=C.fx||'';
 const bg = {ch:C};
 // sky (static)
 const sky=document.createElement('canvas'); sky.width=VW; sky.height=VH; let g=sky.getContext('2d');
 let gr=g.createLinearGradient(0,0,0,LANE_TOP+20); gr.addColorStop(0,C.sky[0]); gr.addColorStop(.62,C.sky[1]); gr.addColorStop(1,C.sky[2]);
 g.fillStyle=gr; g.fillRect(0,0,VW,VH);
 const sx=VW*.68, sy=C.sunY;
 if(C.dk) dkSky(g,C,R,sx,sy); else {
 gr=g.createRadialGradient(sx,sy,10,sx,sy,260); gr.addColorStop(0,rgba(C.sun.length===7?C.sun:'#ffffff',.55)); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,VW,VH);
 if(FX==='eclipse'){ // black sun with a burning corona
  gr=g.createRadialGradient(sx,sy,40,sx,sy,120); gr.addColorStop(0,'rgba(255,120,80,.9)'); gr.addColorStop(.25,'rgba(255,60,40,.35)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; circ(g,sx,sy,120);
  g.strokeStyle='rgba(255,230,200,.9)'; g.lineWidth=3; g.beginPath(); g.arc(sx,sy,47,0,TAU); g.stroke(); g.fillStyle='#000'; circ(g,sx,sy,45); }
 else { g.fillStyle=C.sun; g.globalAlpha=.9; circ(g,sx,sy,ch===2||FX==='storm'?34:(FX==='twilight'?64:48)); g.globalAlpha=1; }
 if(FX==='lava'){ g.fillStyle='rgba(30,10,8,.55)'; for(let i=0;i<9;i++){ const cx=R()*VW, cy=40+R()*180; for(let j=0;j<6;j++) ell(g,cx+j*46-110,cy+R()*14,110,16+R()*10); } }   // ash clouds
 if(FX==='twilight'){ g.fillStyle='rgba(255,170,90,.16)'; for(let i=0;i<4;i++) g.fillRect(0,sy-40+i*26,VW,3); }
 if(ch===3){ g.fillStyle='rgba(255,140,80,.12)'; for(let i=0;i<5;i++){ g.fillRect(0,60+i*50+R()*20,VW,2); } }
 // stars for dark chapters
 if(ch===2||ch===3||FX==='storm'||FX==='eclipse'||FX==='twilight'){ g.fillStyle='rgba(255,255,255,.5)'; for(let i=0;i<60;i++) g.fillRect(R()*VW,R()*200,1.2,1.2); }
 // clouds
 for(let i=0;i<7;i++){ g.fillStyle=`rgba(255,240,220,${.04+R()*.06})`; const cx=R()*VW, cy=40+R()*200; for(let j=0;j<5;j++) ell(g,cx+j*40-80,cy+R()*10,90,10+R()*8); }
 }
 bg.sky=sky;
 // far mountains (parallax .15)
 const fw = Math.ceil(VW + W*.15)+40;
 const far=document.createElement('canvas'); far.width=fw; far.height=260; g=far.getContext('2d');
 if(C.dk) dkFar(g,C,R,fw); else {
 g.fillStyle=C.far; g.beginPath(); g.moveTo(0,260);
 let y=150; for(let x=0;x<=fw;x+=24){ y+= (R()-.5)*30; y=Math.max(40,Math.min(210,y)); if(ch===1&&R()<.15) y=120+R()*20; g.lineTo(x,y); }
 g.lineTo(fw,260); g.closePath(); g.fill();
 if(FX==='lava'){ // volcano cones with glowing craters and lava streaks
  for(let i=0;i<4;i++){ const vx=80+R()*(fw-160), vh=150+R()*60, vw=150+R()*90; g.fillStyle=shade(C.far,.15); g.beginPath(); g.moveTo(vx-vw,260); g.lineTo(vx-16,260-vh); g.lineTo(vx+16,260-vh); g.lineTo(vx+vw,260); g.closePath(); g.fill();
   const cg=g.createRadialGradient(vx,260-vh,2,vx,260-vh,60); cg.addColorStop(0,'rgba(255,200,90,.95)'); cg.addColorStop(.3,'rgba(255,90,30,.5)'); cg.addColorStop(1,'rgba(255,60,20,0)'); g.fillStyle=cg; circ(g,vx,260-vh,60);
   g.strokeStyle='rgba(255,110,40,.75)'; g.lineWidth=2.5; for(let k=0;k<3;k++){ let lx=vx+(k-1)*8, ly=260-vh+6; g.beginPath(); g.moveTo(lx,ly); for(let j=0;j<6;j++){ lx+=(R()-.5)*18+(k-1)*6; ly+=vh/7; g.lineTo(lx,ly); } g.stroke(); } } }
 if(FX==='eclipse'){ // the Tyrant's citadel on the horizon
  const cx=fw*.55; g.fillStyle='#050203'; for(let i=0;i<7;i++){ const tx2=cx-190+i*62, th=90+((i*53)%70); g.fillRect(tx2,260-th,30,th); g.beginPath(); g.moveTo(tx2-6,260-th); g.lineTo(tx2+15,260-th-34); g.lineTo(tx2+36,260-th); g.fill();
   g.fillStyle='rgba(255,60,40,.85)'; g.fillRect(tx2+12,260-th+20,5,8); g.fillRect(tx2+12,260-th+44,5,8); g.fillStyle='#050203'; } }
 }
 gr=g.createLinearGradient(0,60,0,260); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,rgba(C.sky[2],.35)); g.fillStyle=gr; g.fillRect(0,0,fw,260);
 bg.far=far;
 // mid mesas (parallax .4)
 const mw=Math.ceil(VW+W*.4)+40;
 const mid=document.createElement('canvas'); mid.width=mw; mid.height=200; g=mid.getContext('2d');
 if(C.dk) dkMid(g,C,R,mw); else {
 g.fillStyle=C.mid; g.beginPath(); g.moveTo(0,200);
 let x=0, y=150;
 while(x<mw){ const kind=R(); if(kind<.25){ const w=80+R()*160, h=60+R()*70; g.lineTo(x,y); g.lineTo(x+14,200-h); g.lineTo(x+w-14,200-h); g.lineTo(x+w,y); x+=w; } else { x+=40+R()*60; y=130+R()*50; g.lineTo(x,y); } }
 g.lineTo(mw,200); g.closePath(); g.fill();
 // silhouettes on mid layer
 for(let i=0;i<14;i++){ const px=R()*mw, py=150+R()*30; g.fillStyle=shade(C.mid,-.25);
  if(C.prop==='tree'||C.prop==='thorn'){ g.strokeStyle=shade(C.mid,-.25); g.lineWidth=3; line(g,px,py+40,px,py); g.lineWidth=1.5; line(g,px,py+8,px-10,py-6); line(g,px,py+14,px+12,py+2); }
  else if(C.prop==='vent'){ g.beginPath(); g.moveTo(px-16,200); g.lineTo(px-4,py); g.lineTo(px+4,py); g.lineTo(px+16,200); g.fill(); g.fillStyle='rgba(255,110,40,.6)'; circ(g,px,py,3); }
  else if(C.prop==='wreck'){ g.strokeStyle=shade(C.mid,-.3); g.lineWidth=2; line(g,px,py+40,px+(R()-.5)*10,py-10); g.fillStyle=shade(C.mid,-.3); g.fillRect(px,py-10,14,9); }
  else if(C.prop==='crystal'){ g.beginPath(); g.moveTo(px-8,200); g.lineTo(px,py-14); g.lineTo(px+8,200); g.fill(); }
  else if(C.prop==='spike'||C.prop==='brazier'){ g.beginPath(); g.moveTo(px-6,200); g.lineTo(px,py-20); g.lineTo(px+6,200); g.fill(); }
  else { g.fillRect(px,py+10,6,30); g.fillRect(px+14,py+18,6,22); g.fillRect(px-2,py+8,24,4); }
 }
 }
 bg.mid=mid;
 // ground strip & props (world coordinates)
 const props=[];
 for(let i=0,np=Math.round(70*W/3400)+6;i<np;i++){
  const px=R()*W, kind=R();
  props.push({x:px, y: R()<.5 ? LANE_TOP-6-R()*20 : LANE_BOT+18+R()*14, k: kind<.35?C.prop:(kind<.7?'rock':'grass'), s:.6+R()*.8});
 }
 bg.props=props.sort((a,b)=>a.y-b.y);
 // ground texture tile
 const gt=document.createElement('canvas'); gt.width=1024; gt.height=VH-LANE_TOP+40; g=gt.getContext('2d');
 gr=g.createLinearGradient(0,0,0,gt.height); gr.addColorStop(0,C.ground[0]); gr.addColorStop(1,C.ground[1]); g.fillStyle=gr; g.fillRect(0,0,1024,gt.height);
 for(let i=0;i<1000;i++){ g.fillStyle=`rgba(0,0,0,${R()*.12})`; g.fillRect(R()*1024,R()*gt.height,2+R()*6,1+R()*2); }
 for(let i=0;i<400;i++){ g.fillStyle=`rgba(255,255,255,${R()*.06})`; g.fillRect(R()*1024,R()*gt.height,1+R()*4,1); }
 if(FX==='lava'){ for(let i=0;i<24;i++){ let x=R()*1024, y=R()*gt.height; g.strokeStyle='rgba(255,90,30,.55)'; g.lineWidth=1.5+R()*1.5; g.beginPath(); g.moveTo(x,y); for(let j=0;j<5;j++){ x+=(R()-.3)*40; y+=(R()-.5)*14; g.lineTo(x,y); } g.stroke(); g.strokeStyle='rgba(255,200,90,.35)'; g.lineWidth=.8; g.stroke(); } }
 if(FX==='storm'){ for(let i=0;i<10;i++){ g.fillStyle='rgba(150,210,240,.07)'; ell(g,R()*1024,R()*gt.height,20+R()*40,3+R()*4); } }
 if(FX==='twilight'){ for(let i=0;i<40;i++){ g.fillStyle='rgba(30,16,12,.25)'; g.fillRect(R()*1024,R()*gt.height,6+R()*10,2); } }
 if(C.dk) dkGround(g,C,R,1024,gt.height);
 // worn path
 g.fillStyle='rgba(255,240,210,.05)'; g.fillRect(0,(LANE_TOP+LANE_BOT)/2-LANE_TOP+20-30,1024,60);
 bg.groundTile=gt; if(typeof pbField==='function') pbField(bg,ch,W);   // v0.9.0: light, material and colour grade
 return bg;
}
function drawProp(g,pr,C,t){
 g.save(); g.translate(pr.x,pr.y); g.scale(pr.s,pr.s);
 switch(pr.k){
  case 'tree': g.strokeStyle='#2a1c14'; g.lineCap='round'; g.lineWidth=5; line(g,0,0,2,-46); g.lineWidth=2.6; line(g,1,-30,-16,-46); line(g,2,-38,18,-56); line(g,2,-20,14,-30); g.lineWidth=1.4; line(g,-16,-46,-22,-50); line(g,18,-56,24,-58); break;
  case 'thorn': g.strokeStyle='#1e221c'; g.lineWidth=2; for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*.32; line(g,0,0,Math.cos(a)*32,Math.sin(a)*32); } break;
  case 'vent': { const fl=.6+.4*Math.sin(t*5+pr.x); g.fillStyle='#1a0e0c'; g.beginPath(); g.moveTo(-16,0); g.lineTo(-6,-16); g.lineTo(6,-16); g.lineTo(16,0); g.fill();
   drawGlow(g,0,-18,26,'#ff6a20',.55*fl); g.fillStyle='#ffb040'; ell(g,0,-16,6,2.5); g.fillStyle=`rgba(90,70,70,${(.35*fl).toFixed(2)})`; circ(g,Math.sin(t*1.3+pr.x)*4,-34-((t*16+pr.x)%30),5); break; }
  case 'wreck': { const w=Math.sin(t*2+pr.x)*3; g.strokeStyle='#2a1a14'; g.lineWidth=2.4; line(g,0,0,-4,-52); g.fillStyle='#6a1a1a'; g.beginPath(); g.moveTo(-4,-50); g.lineTo(16,-46+w); g.lineTo(13,-34+w); g.lineTo(-3,-36); g.fill();
   g.strokeStyle='#9aa0a8'; g.lineWidth=2; line(g,14,0,22,-26); g.strokeStyle='#5a4028'; line(g,19,-17,25,-15); g.fillStyle='#4a3a2a'; ell(g,-14,-3,8,4); break; }
  case 'crystal': { const fl=.5+.5*Math.sin(t*3+pr.x); g.fillStyle='#1c3644'; g.beginPath(); g.moveTo(-8,0); g.lineTo(-3,-30); g.lineTo(3,-22); g.lineTo(8,0); g.fill(); g.fillStyle='#2c5a70'; g.beginPath(); g.moveTo(2,0); g.lineTo(9,-20); g.lineTo(13,0); g.fill();
   drawGlow(g,0,-18,22,'#7fe3ff',.35*fl); break; }
  case 'brazier': { const fl=.7+.3*Math.sin(t*9+pr.x); g.fillStyle='#120a0a'; g.fillRect(-2,-26,4,26); g.beginPath(); g.moveTo(-10,-26); g.lineTo(10,-26); g.lineTo(6,-34); g.lineTo(-6,-34); g.fill();
   drawGlow(g,0,-40,24,'#ff4a20',.7*fl); g.fillStyle='#ffb040'; g.beginPath(); g.moveTo(-5,-34); g.quadraticCurveTo(0,-34-18*fl,5,-34); g.fill(); break; }
  case 'grave': case 'soulpyre': case 'hellspike': dkProp(g,pr,C,t); break;
  case 'spike': g.fillStyle='#120a0c'; g.beginPath(); g.moveTo(-8,0); g.lineTo(-2,-48); g.lineTo(4,0); g.fill(); g.beginPath(); g.moveTo(2,0); g.lineTo(10,-30); g.lineTo(14,0); g.fill(); break;
  case 'bones': g.fillStyle='#e8e0cc'; ell(g,0,-4,7,5); g.strokeStyle='#e8e0cc'; g.lineWidth=2; for(let i=0;i<4;i++) line(g,8+i*4,-2,8+i*4,-10); line(g,8,-6,22,-6); break;
  case 'rock': g.fillStyle=shade(C.ground[1],-.25); g.beginPath(); g.moveTo(-14,0); g.lineTo(-10,-10); g.lineTo(2,-14); g.lineTo(12,-6); g.lineTo(14,0); g.closePath(); g.fill(); g.fillStyle=shade(C.ground[0],.08); g.beginPath(); g.moveTo(-10,-10); g.lineTo(2,-14); g.lineTo(0,-6); g.fill(); break;
  case 'grass': g.strokeStyle=shade(C.ground[0],-.2); g.lineWidth=1.2; const sw=Math.sin(t*2+pr.x)*3; for(let i=0;i<5;i++) line(g,i*3-6,0,i*3-6+sw,-10-i%2*5); break;
 }
 g.restore();
}
