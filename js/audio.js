// WANDERING PRINCE — procedural music & sfx (Web Audio, no external files)
'use strict';
const AUD = {ctx:null, ready:false, musicOn:true, sfxOn:true, mVol:.7, sVol:.75, intensity:0, mood:'title', ch:0,
 last:{}, nextNote:0, nextDrum:0, phrase:null, beat:60/56, track:0, nextOst:0, ostI:0};
// v0.2.1 music tracks (all procedural, composed for this game). 0 = the original wandering-steppe theme.
const TRACKS = [
 {k:'steppe', beat:60/56, lead:'reed',  root:null,   scale:null,               drone:null,  phr:{durs:[.75,1,1,1.5,2,2,3],rest:[2,6.5],orn:.28}, ost:null, drums:'doumtek', lyre:.45},
 {k:'ember',  beat:60/70, lead:'bell',  root:220,    scale:[0,2,3,5,7,8,11],   drone:55,    phr:{durs:[1,1,1.5,2,3],rest:[3,7],orn:0},           ost:{inst:'harp',step:.5,pat:[0,2,4,7,9,7,4,2],oct:-1,v:.04}, drums:'soft'},
 {k:'iron',   beat:60/92, lead:'brass', root:196,    scale:[0,2,3,5,7,8,10],   drone:49,    phr:{durs:[.5,.5,1,1,1.5,2],rest:[1.5,4],orn:.1},     ost:{inst:'bass',step:.5,pat:[0,0,4,0,0,0,3,4],oct:-2,v:.085}, drums:'march'},
 {k:'oasis',  beat:60/64, lead:'flute', root:329.63, scale:[0,1,4,5,7,8,10],   drone:82.41, phr:{durs:[.5,.75,1,1.5,2,3],rest:[2.5,6],orn:.45},   ost:{inst:'oud',step:.5,pat:[0,-1,0,2,1,0,-3,0],oct:-1,v:.055}, drums:'tabla'},
];
function TR(){ return TRACKS[AUD.track]||TRACKS[0]; }
function audSetTrack(i){ AUD.track=((i%TRACKS.length)+TRACKS.length)%TRACKS.length; AUD.beat=TR().beat; AUD.phrase=null; AUD.ostI=0;
 if(AUD.ready){ AUD.nextOst=AUD.ctx.currentTime+.4; AUD.nextNote=Math.max(AUD.nextNote,AUD.ctx.currentTime+.6); audSetMood(AUD.mood); } }
const MODES = {
 title:[0,2,3,5,7,9,10],     // D dorian
 0:[0,2,3,5,7,9,10],         // dorian — steppe
 1:[0,1,4,5,7,8,10],         // phrygian dominant — desert
 2:[0,2,3,5,7,8,10],         // aeolian — barrens
 3:[0,1,3,5,7,8,10],         // phrygian — the gate
};
function audInit(){
 if(AUD.ctx){ if(AUD.ctx.state==='suspended') AUD.ctx.resume(); return; }
 const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
 const c = AUD.ctx = new AC();
 AUD.master = c.createGain(); AUD.master.gain.value=.9; AUD.master.connect(c.destination);
 const comp = c.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4; comp.connect(AUD.master);
 AUD.music = c.createGain(); AUD.music.gain.value = AUD.musicOn?AUD.mVol:0; AUD.music.connect(comp);
 AUD.sfx = c.createGain(); AUD.sfx.gain.value = AUD.sfxOn?AUD.sVol:0; AUD.sfx.connect(comp);
 // reverb
 const len = Math.floor(c.sampleRate*2.2), ir = c.createBuffer(2,len,c.sampleRate);
 for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); }
 AUD.rev = c.createConvolver(); AUD.rev.buffer=ir;
 AUD.revIn = c.createGain(); AUD.revIn.gain.value=.55; AUD.revIn.connect(AUD.rev);
 const revOut=c.createGain(); revOut.gain.value=.8; AUD.rev.connect(revOut); revOut.connect(AUD.music);
 AUD.sfxRev = c.createGain(); AUD.sfxRev.gain.value=.25; AUD.sfxRev.connect(AUD.rev);
 // noise buffer
 const nb = c.createBuffer(1,c.sampleRate*2,c.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
 AUD.noise = nb;
 startDrone(); startWind();
 AUD.nextNote = c.currentTime+1.2; AUD.nextDrum = c.currentTime+.5;
 AUD.ready=true;
 setInterval(musicTick,60);
}
function startDrone(){
 const c=AUD.ctx;
 const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=360; lp.Q.value=1.6;
 const g=c.createGain(); g.gain.value=.055; lp.connect(g); g.connect(AUD.music); g.connect(AUD.revIn);
 AUD.droneGain=g; AUD.droneOsc=[];
 [[73.42,'sawtooth',0],[110,'sawtooth',4],[73.42,'sawtooth',-6],[36.71,'sine',0]].forEach(([f,t,d])=>{
  const o=c.createOscillator(); o.type=t; o.frequency.value=f; o.detune.value=d;
  const og=c.createGain(); og.gain.value = t==='sine'?1.6:.6; o.connect(og); og.connect(lp); o.start(); AUD.droneOsc.push(o);
 });
 const lfo=c.createOscillator(); lfo.frequency.value=.045; const lg=c.createGain(); lg.gain.value=160; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
}
function startWind(){
 const c=AUD.ctx; const s=c.createBufferSource(); s.buffer=AUD.noise; s.loop=true;
 const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=500; bp.Q.value=.8;
 const g=c.createGain(); g.gain.value=.03; s.connect(bp); bp.connect(g); g.connect(AUD.music); s.start();
 const lfo=c.createOscillator(); lfo.frequency.value=.07; const lg=c.createGain(); lg.gain.value=320; lfo.connect(lg); lg.connect(bp.frequency); lfo.start();
 const lfo2=c.createOscillator(); lfo2.frequency.value=.11; const lg2=c.createGain(); lg2.gain.value=.018; lfo2.connect(lg2); lg2.connect(g.gain); lfo2.start();
 AUD.windGain=g;
}
function audSetMood(mood,ch){ AUD.mood=mood; if(ch!=null) AUD.ch=ch; AUD.phrase=null;
 if(!AUD.ready) return; const c=AUD.ctx;
 // shift drone root slightly per chapter for colour
 const roots=[73.42,73.42,69.3,65.41]; const r = TR().drone||(mood==='title'?73.42:roots[AUD.ch]||73.42);
 AUD.droneOsc.forEach((o,i)=>{ const f=[r,r*1.4983,r,r/2][i]; o.frequency.setTargetAtTime(f,c.currentTime,1.5); });
}
function audToggleMusic(on){ AUD.musicOn = on!=null?on:!AUD.musicOn; if(AUD.music) AUD.music.gain.setTargetAtTime(AUD.musicOn?AUD.mVol:0,AUD.ctx.currentTime,.3); }
function audToggleSfx(on){ AUD.sfxOn = on!=null?on:!AUD.sfxOn; if(AUD.sfx) AUD.sfx.gain.value = AUD.sfxOn?AUD.sVol:0; }
function audSetVol(m,s){ if(m!=null) AUD.mVol=m; if(s!=null) AUD.sVol=s; if(AUD.ready){ AUD.music.gain.setTargetAtTime(AUD.musicOn?AUD.mVol:0,AUD.ctx.currentTime,.1); AUD.sfx.gain.value=AUD.sfxOn?AUD.sVol:0; } }

function freqOf(deg,oct){ const T=TR(); const sc=T.scale||MODES[AUD.mood==='title'?'title':AUD.ch]||MODES[0]; const n=sc.length;
 const o = Math.floor(deg/n), d=((deg%n)+n)%n; return (T.root||293.66)*Math.pow(2,(sc[d]+12*(o+(oct||0)))/12); }

function newPhrase(){
 const len = 3+Math.floor(Math.random()*5);
 const notes=[]; const P=TR().phr; let deg = [0,2,4,4,7][Math.floor(Math.random()*5)];
 for(let i=0;i<len;i++){
  const r=Math.random();
  if(i>0){ if(r<.55) deg+= Math.random()<.5?1:-1; else if(r<.8) deg+=Math.random()<.5?2:-2; else if(r<.9) deg+=Math.random()<.5?4:-3; }
  deg=Math.max(-3,Math.min(9,deg));
  let dur=P.durs[Math.floor(Math.random()*P.durs.length)];
  if(i===len-1){ deg = Math.random()<.6?0:(Math.random()<.5?4:-3); dur=3+Math.random()*2; }
  notes.push({deg,dur,orn:Math.random()<P.orn});
 }
 const rest = P.rest[0]+Math.random()*(P.rest[1]-P.rest[0]);
 return {notes,i:0,rest,lyre:Math.random()<(TR().lyre||0)};
}
function playLead(t,f,dur,orn){
 const c=AUD.ctx; const end=t+dur;
 const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1500; lp.Q.value=2.2;
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.085,t+.14); g.gain.setValueAtTime(.085,end-.12); g.gain.exponentialRampToValueAtTime(.0005,end+.5);
 lp.connect(g); g.connect(AUD.music); g.connect(AUD.revIn);
 const vib=c.createOscillator(); vib.frequency.value=5.2; const vg=c.createGain(); vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(14,t+Math.min(dur,1.1)); vib.connect(vg); vib.start(t); vib.stop(end+.6);
 [['sawtooth',.5,0],['square',.18,-5],['triangle',.7,3]].forEach(([ty,gv,dt])=>{
  const o=c.createOscillator(); o.type=ty; o.detune.value=dt; const og=c.createGain(); og.gain.value=gv;
  if(orn){ o.frequency.setValueAtTime(f*1.1225,t); o.frequency.setValueAtTime(f,t+.09); } else { o.frequency.setValueAtTime(f*.985,t); o.frequency.linearRampToValueAtTime(f,t+.12); }
  vg.connect(o.detune); o.connect(og); og.connect(lp); o.start(t); o.stop(end+.6);
 });
 // breath noise
 const n=c.createBufferSource(); n.buffer=AUD.noise; const nf=c.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=f*2; nf.Q.value=3;
 const ng=c.createGain(); ng.gain.setValueAtTime(0,t); ng.gain.linearRampToValueAtTime(.018,t+.1); ng.gain.exponentialRampToValueAtTime(.0005,end+.3);
 n.connect(nf); nf.connect(ng); ng.connect(lp); n.start(t,Math.random()); n.stop(end+.4);
}
function playBell(t,f,dur){   // FM bell (Ember Ballad)
 const c=AUD.ctx, end=t+Math.max(1.6,dur*1.4);
 const car=c.createOscillator(); car.type='sine'; car.frequency.value=f;
 const mod=c.createOscillator(); mod.type='sine'; mod.frequency.value=f*3.5; const mg=c.createGain(); mg.gain.setValueAtTime(f*1.3,t); mg.gain.exponentialRampToValueAtTime(f*.05,t+1.2); mod.connect(mg); mg.connect(car.frequency);
 const p2=c.createOscillator(); p2.type='sine'; p2.frequency.value=f*2.01; const p2g=c.createGain(); p2g.gain.value=.25; p2.connect(p2g);
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.07,t+.006); g.gain.exponentialRampToValueAtTime(.0005,end);
 car.connect(g); p2g.connect(g); g.connect(AUD.music); g.connect(AUD.revIn);
 [car,mod,p2].forEach(o=>{ o.start(t); o.stop(end+.05); });
}
function playBrass(t,f,dur){  // low war horn (Iron Vanguard)
 const c=AUD.ctx, end=t+dur;
 const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=1.4; lp.frequency.setValueAtTime(280,t); lp.frequency.linearRampToValueAtTime(1700,t+.14); lp.frequency.linearRampToValueAtTime(950,t+.5);
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.075,t+.09); g.gain.setValueAtTime(.07,Math.max(t+.1,end-.08)); g.gain.exponentialRampToValueAtTime(.0005,end+.35);
 lp.connect(g); g.connect(AUD.music); g.connect(AUD.revIn);
 [-7,7,0].forEach((dt,i)=>{ const o=c.createOscillator(); o.type=i<2?'sawtooth':'square'; o.frequency.value=f; o.detune.value=dt; const og=c.createGain(); og.gain.value=i<2?.45:.15; o.connect(og); og.connect(lp); o.start(t); o.stop(end+.4); });
}
function playFlute(t,f,dur,orn){  // breathy ney-like flute (Moonlit Oasis)
 const c=AUD.ctx, end=t+dur;
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.065,t+.09); g.gain.setValueAtTime(.06,Math.max(t+.1,end-.1)); g.gain.exponentialRampToValueAtTime(.0005,end+.4);
 g.connect(AUD.music); g.connect(AUD.revIn);
 const vib=c.createOscillator(); vib.frequency.value=5.6; const vg=c.createGain(); vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(12,t+Math.min(dur,.6)); vib.connect(vg); vib.start(t); vib.stop(end+.5);
 [['sine',1],['triangle',.22]].forEach(([ty,gv])=>{ const o=c.createOscillator(); o.type=ty; if(orn){ o.frequency.setValueAtTime(f*1.0595,t); o.frequency.setValueAtTime(f,t+.07); } else o.frequency.value=f; vg.connect(o.detune); const og=c.createGain(); og.gain.value=gv; o.connect(og); og.connect(g); o.start(t); o.stop(end+.5); });
 const n=c.createBufferSource(); n.buffer=AUD.noise; const nf=c.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=f*1.5; nf.Q.value=2;
 const ng=c.createGain(); ng.gain.setValueAtTime(0,t); ng.gain.linearRampToValueAtTime(.03,t+.06); ng.gain.exponentialRampToValueAtTime(.0005,end+.2);
 n.connect(nf); nf.connect(ng); ng.connect(AUD.music); n.start(t,Math.random()); n.stop(end+.3);
}
function playOud(t,f,v){
 const c=AUD.ctx; const o=c.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f*1.02,t); o.frequency.exponentialRampToValueAtTime(f,t+.03);
 const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.setValueAtTime(2200,t); lp.frequency.exponentialRampToValueAtTime(500,t+.5);
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.004); g.gain.exponentialRampToValueAtTime(.0004,t+.7);
 o.connect(lp); lp.connect(g); g.connect(AUD.music); g.connect(AUD.revIn); o.start(t); o.stop(t+.75);
}
function playBass(t,f,v){
 const c=AUD.ctx; const o=c.createOscillator(); o.type='triangle'; o.frequency.value=f; const o2=c.createOscillator(); o2.type='sine'; o2.frequency.value=f/2;
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.01); g.gain.exponentialRampToValueAtTime(.0005,t+.38);
 const g2=c.createGain(); g2.gain.value=.6; o2.connect(g2); g2.connect(g); o.connect(g); g.connect(AUD.music); o.start(t); o2.start(t); o.stop(t+.4); o2.stop(t+.4);
}
function playLeadT(t,f,dur,orn){ const L=TR().lead;
 if(L==='bell') playBell(t,f,dur); else if(L==='brass') playBrass(t,f/2,dur); else if(L==='flute') playFlute(t,f*2,dur,orn); else playLead(t,f,dur,orn); }
function playPluck(t,f,v){
 const c=AUD.ctx;
 const o=c.createOscillator(); o.type='triangle'; o.frequency.value=f;
 const o2=c.createOscillator(); o2.type='sine'; o2.frequency.value=f*2.005;
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v||.07,t+.005); g.gain.exponentialRampToValueAtTime(.0004,t+1.8);
 const g2=c.createGain(); g2.gain.value=.3;
 o.connect(g); o2.connect(g2); g2.connect(g); g.connect(AUD.music); g.connect(AUD.revIn);
 o.start(t); o2.start(t); o.stop(t+1.9); o2.stop(t+1.9);
}
function playDrum(t,kind,v){
 const c=AUD.ctx;
 if(kind==='doum'){
  const o=c.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(48,t+.25);
  const g=c.createGain(); g.gain.setValueAtTime(v*.5,t); g.gain.exponentialRampToValueAtTime(.0005,t+.5); o.connect(g); g.connect(AUD.music); g.connect(AUD.revIn); o.start(t); o.stop(t+.55);
 }
 const n=c.createBufferSource(); n.buffer=AUD.noise; const f=c.createBiquadFilter();
 f.type=kind==='doum'?'lowpass':'bandpass'; f.frequency.value=kind==='doum'?400:2600; f.Q.value=kind==='doum'?.7:1.4;
 const g=c.createGain(); g.gain.setValueAtTime(v*(kind==='doum'?.25:.12),t); g.gain.exponentialRampToValueAtTime(.0005,t+(kind==='doum'?.3:.09));
 n.connect(f); f.connect(g); g.connect(AUD.music); n.start(t,Math.random()); n.stop(t+.35);
}
function musicTick(){
 if(!AUD.ready) return; const c=AUD.ctx, now=c.currentTime, B=AUD.beat;
 if(!AUD.musicOn){ AUD.nextNote=Math.max(AUD.nextNote,now+.5); AUD.nextDrum=Math.max(AUD.nextDrum,now+.5); return; }
 // melody
 while(AUD.nextNote < now+.35){
  if(!AUD.phrase) AUD.phrase=newPhrase();
  const ph=AUD.phrase;
  if(ph.i<ph.notes.length){
   const n=ph.notes[ph.i];
   playLeadT(AUD.nextNote,freqOf(n.deg),n.dur*B*.96,n.orn);
   if(ph.lyre && ph.i===0){ const base=AUD.nextNote; [ -7,-3,0,2,4 ].forEach((d,k)=>playPluck(base+k*B*.5,freqOf(d,-1),.05)); }
   AUD.nextNote += n.dur*B; ph.i++;
  } else {
   AUD.nextNote += ph.rest*B; AUD.phrase=null;
   if(!TR().ost&&Math.random()<.4){ const base=now+.4; for(let k=0;k<6;k++) playPluck(base+k*B*.5,freqOf([0,4,7,9,7,4][k],-1),.04); }
  }
 }
 // ostinato (tracks 1–3)
 const T=TR();
 if(T.ost){ if(AUD.nextOst<now) AUD.nextOst=now+.05;
  while(AUD.nextOst < now+.35){ const O=T.ost, d=O.pat[AUD.ostI++%O.pat.length], f=freqOf(d,O.oct), v=O.v*(AUD.mood==='battle'?1:.75);
   if(O.inst==='harp') playPluck(AUD.nextOst,f,v); else if(O.inst==='oud') playOud(AUD.nextOst,f,v); else playBass(AUD.nextOst,f,v);
   AUD.nextOst += O.step*B; } }
 // battle drums
 const I = AUD.mood==='battle'?AUD.intensity:0;
 while(AUD.nextDrum < now+.35){
  const step = AUD.drumStep=(AUD.drumStep||0)+1; const s=step%8;
  if(I>0.05&&T.drums==='soft'){ const t=AUD.nextDrum; if(s===0) playDrum(t,'doum',.4+.3*I); if(s===4) playDrum(t,'tek',.25+.2*I); if(I>.6&&s===6) playDrum(t,'doum',.3); }
  else if(I>0.05&&T.drums==='march'){ const t=AUD.nextDrum; if(s===0||s===4) playDrum(t,'doum',.6+.4*I); if(s===3) playDrum(t,'doum',.35+.3*I); if(s===2||s===6) playDrum(t,'tek',.45*I+.15); if(I>.5&&s%2===1) playDrum(t,'tek',.3*I); if(I>.8&&s===7) playDrum(t,'doum',.55); }
  else if(I>0.05&&T.drums==='tabla'){ const t=AUD.nextDrum; if(s===0) playDrum(t,'doum',.55+.35*I); if(s===3) playDrum(t,'doum',.35+.25*I); if(s===6) playDrum(t,'doum',.3+.2*I); if(s===2||s===5||s===7) playDrum(t,'tek',.3+.3*I); if(I>.6&&(s===1||s===4)) playDrum(t,'tek',.25*I); }
  else if(I>0.05){
   if(s===0) playDrum(AUD.nextDrum,'doum',.6+.4*I);
   if(s===3) playDrum(AUD.nextDrum,'doum',.35+.3*I);
   if(s===4||s===6) playDrum(AUD.nextDrum,'tek',.5*I);
   if(I>.55 && (s%2===1)) playDrum(AUD.nextDrum,'tek',.35*I);
   if(I>.8 && s===7) playDrum(AUD.nextDrum,'doum',.5);
  }
  AUD.nextDrum += B/2;
 }
}

/* ---------------- SFX ---------------- */
function sfxOK(k,gap){ if(!AUD.ready||!AUD.sfxOn) return false; const t=AUD.ctx.currentTime; if(AUD.last[k] && t-AUD.last[k]<gap) return false; AUD.last[k]=t; return true; }
function nz(t,dur,type,f,q,v,dest,f2){
 const c=AUD.ctx; const s=c.createBufferSource(); s.buffer=AUD.noise; const fl=c.createBiquadFilter(); fl.type=type; fl.frequency.setValueAtTime(f,t); if(f2) fl.frequency.exponentialRampToValueAtTime(f2,t+dur); fl.Q.value=q;
 const g=c.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0005,t+dur);
 s.connect(fl); fl.connect(g); g.connect(dest||AUD.sfx); s.start(t,Math.random()); s.stop(t+dur+.05); return g;
}
function tone(t,dur,type,f,v,f2,dest){
 const c=AUD.ctx; const o=c.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+dur);
 const g=c.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0005,t+dur);
 o.connect(g); g.connect(dest||AUD.sfx); o.start(t); o.stop(t+dur+.05); return g;
}
const SFX = {
 swing(v=1){ if(!sfxOK('swing',.05)) return; const t=AUD.ctx.currentTime; nz(t,.2,'bandpass',700,1.2,.22*v,null,2600); },
 hit(heavy){ if(!sfxOK('hit',.035)) return; const t=AUD.ctx.currentTime; nz(t,.09,'lowpass',heavy?900:1800,.8,heavy?.32:.2); tone(t,.13,'sine',heavy?130:180,heavy?.35:.2,45); },
 clang(){ if(!sfxOK('clang',.08)) return; const t=AUD.ctx.currentTime; tone(t,.18,'square',620,.05,580); tone(t,.22,'triangle',930,.07,900); nz(t,.05,'highpass',3000,.7,.08); },
 bow(){ if(!sfxOK('bow',.06)) return; const t=AUD.ctx.currentTime; tone(t,.1,'triangle',320,.1,110); nz(t,.06,'bandpass',2400,2,.05); },
 sling(){ if(!sfxOK('sling',.07)) return; const t=AUD.ctx.currentTime; nz(t,.14,'bandpass',900,3,.08,null,1800); },
 bolt(){ if(!sfxOK('bolt',.08)) return; const t=AUD.ctx.currentTime; tone(t,.08,'square',180,.08,80); nz(t,.08,'highpass',1800,.8,.08); },
 fire(){ if(!sfxOK('fire',.08)) return; const t=AUD.ctx.currentTime; nz(t,.45,'lowpass',900,.6,.14,null,300); },
 boom(){ if(!sfxOK('boom',.1)) return; const t=AUD.ctx.currentTime; nz(t,.7,'lowpass',500,.6,.35,null,80); tone(t,.5,'sine',70,.4,30); },
 cast(){ if(!sfxOK('cast',.1)) return; const t=AUD.ctx.currentTime; [880,1320,1760].forEach((f,i)=>tone(t+i*.04,.35,'sine',f,.04,f*1.02,AUD.sfxRev)); },
 heal(){ if(!sfxOK('heal',.25)) return; const t=AUD.ctx.currentTime; [587,740,880,1175].forEach((f,i)=>{ tone(t+i*.06,.5,'sine',f,.05); tone(t+i*.06,.5,'sine',f,.03,null,AUD.sfxRev); }); },
 // v0.8.0: a funeral bell with a rising breath — every strong boss attack is announced by it
 dkWarn(){ if(!sfxOK('dkWarn',.25)) return; const t=AUD.ctx.currentTime; [98,147.5,196,263].forEach((f,i)=>tone(t,1.3-i*.2,'sine',f,.13-i*.025,f*.985,AUD.sfxRev)); tone(t,.6,'triangle',523,.035,null,AUD.sfxRev); nz(t,.7,'bandpass',300,2,.1,null,1500); },
 roar(){ if(!sfxOK('roar',.4)) return; const t=AUD.ctx.currentTime; tone(t,.9,'sawtooth',90,.12,55); nz(t,.9,'lowpass',700,1,.2,null,200); },
 summon(tier){ if(!sfxOK('summon',.08)) return; const t=AUD.ctx.currentTime; const hi=tier>=11;
  const c=AUD.ctx; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=hi?1800:1100; lp.connect(AUD.sfx); lp.connect(AUD.sfxRev);
  const notes = hi?[146.8,220,293.7]:[146.8,220];
  notes.forEach((f,i)=>{ const o=c.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f*.97,t+i*.12); o.frequency.linearRampToValueAtTime(f,t+i*.12+.06);
   const g=c.createGain(); g.gain.setValueAtTime(0,t+i*.12); g.gain.linearRampToValueAtTime(.07,t+i*.12+.05); g.gain.exponentialRampToValueAtTime(.0005,t+i*.12+.45); o.connect(g); g.connect(lp); o.start(t+i*.12); o.stop(t+i*.12+.5); }); },
 boxIn(){ if(!sfxOK('boxIn',.3)) return; const t=AUD.ctx.currentTime; [880,1320,1760].forEach((f,i)=>tone(t+i*.09,.22,'triangle',f,.04,null,AUD.sfxRev)); },
 boxOpen(){ if(!sfxOK('boxOpen',.2)) return; const t=AUD.ctx.currentTime; [784,988,1175,1568,2093].forEach((f,i)=>{ tone(t+i*.055,.22,'square',f,.025); tone(t+i*.055,.4,'sine',f,.03,null,AUD.sfxRev); }); },
 // v0.7.0 prince skills
 skZ(v=1){ if(!sfxOK('skZ',.05)) return; const t=AUD.ctx.currentTime; nz(t,.22,'bandpass',2200,1.4,.2*v,null,5200); tone(t,.25,'triangle',880,.06*v,1760,AUD.sfxRev); tone(t+.03,.18,'sine',1320,.05*v,2640); },
 skX(){ if(!sfxOK('skX',.1)) return; const t=AUD.ctx.currentTime; nz(t,.32,'bandpass',600,1.2,.26,null,3400); tone(t,.2,'sine',220,.12,520); },
 skXHit(){ if(!sfxOK('skXH',.1)) return; const t=AUD.ctx.currentTime; nz(t,.2,'lowpass',1400,.8,.3,null,200); tone(t,.3,'sine',110,.3,45); tone(t,.25,'triangle',1500,.04,900,AUD.sfxRev); },
 skC(){ if(!sfxOK('skC',.2)) return; const t=AUD.ctx.currentTime; [1047,1319,1568,2093].forEach((f,i)=>{ tone(t+i*.07,.9,'sine',f,.05,null,AUD.sfxRev); tone(t+i*.07,.5,'triangle',f*2,.015); }); tone(t,.8,'sine',196,.12,392); nz(t,.6,'bandpass',900,.6,.06,null,2400); },
 skVWing(){ if(!sfxOK('skVW',.2)) return; const t=AUD.ctx.currentTime; nz(t,.7,'bandpass',500,.7,.2,null,2400); tone(t,.6,'sawtooth',140,.05,420,AUD.sfxRev); },
 skVBoom(n){ if(!sfxOK('skVB'+n,.1)) return; const t=AUD.ctx.currentTime; nz(t,n?.5:.9,'lowpass',n?700:900,.6,n?.28:.42,null,70); tone(t,n?.4:.7,'sine',n?80:60,n?.28:.45,28); if(!n){ [523,659,784].forEach((f,i)=>tone(t+.05+i*.05,.6,'triangle',f,.03,null,AUD.sfxRev)); } },
 skLearn(){ if(!AUD.ready) return; const t=AUD.ctx.currentTime; [[784,0],[988,.1],[1175,.2],[1568,.34]].forEach(([f,d])=>{ tone(t+d,.5,'triangle',f,.05,null,AUD.sfxRev); tone(t+d,.3,'square',f,.015); }); },
 coin(){ if(!sfxOK('coin',.06)) return; const t=AUD.ctx.currentTime; tone(t,.08,'square',1320,.025); tone(t+.05,.16,'square',1760,.025); },
 deny(){ if(!sfxOK('deny',.15)) return; const t=AUD.ctx.currentTime; tone(t,.14,'square',160,.05,120); },
 click(){ if(!sfxOK('click',.04)) return; const t=AUD.ctx.currentTime; tone(t,.06,'triangle',660,.06,440); },
 die(){ if(!sfxOK('die',.06)) return; const t=AUD.ctx.currentTime; nz(t,.25,'lowpass',600,.8,.12,null,150); },
 princeHurt(){ if(!sfxOK('ph',.25)) return; const t=AUD.ctx.currentTime; tone(t,.2,'sawtooth',220,.08,140); },
 victory(){ if(!AUD.ready) return; const t=AUD.ctx.currentTime+.05; const seq=[[293.7,0],[370,.18],[440,.36],[587.3,.56],[440,.9],[587.3,1.08]];
  seq.forEach(([f,d],i)=>{ const dur=i===5?1.8:.4; tone(t+d,dur,'sawtooth',f,.06,null,AUD.sfxRev); tone(t+d,dur,'triangle',f*2,.04); });
  playDrum(t,'doum',.9); playDrum(t+.56,'doum',.9); playDrum(t+1.08,'doum',1); },
 defeat(){ if(!AUD.ready) return; const t=AUD.ctx.currentTime+.05; [[293.7,0],[277.2,.5],[220,1.0],[146.8,1.6]].forEach(([f,d],i)=>tone(t+d,i===3?2.4:.6,'sawtooth',f,.06,null,AUD.sfxRev)); playDrum(t+1.6,'doum',1); },
 horn(){ if(!AUD.ready) return; const t=AUD.ctx.currentTime; [146.8,220,293.7].forEach((f,i)=>{ tone(t+i*.35,1.1,'sawtooth',f,.05,null,AUD.sfxRev); }); },
};
