// WANDERING CROWN — procedural music & sfx (Web Audio, no external files)
'use strict';
const AUD = {ctx:null, ready:false, musicOn:true, sfxOn:true, mVol:.7, sVol:.75, intensity:0, mood:'title', ch:0,
 last:{}, nextNote:0, nextDrum:0, phrase:null, beat:60/56};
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
 const roots=[73.42,73.42,69.3,65.41]; const r = mood==='title'?73.42:roots[AUD.ch]||73.42;
 AUD.droneOsc.forEach((o,i)=>{ const f=[r,r*1.4983,r,r/2][i]; o.frequency.setTargetAtTime(f,c.currentTime,1.5); });
}
function audToggleMusic(on){ AUD.musicOn = on!=null?on:!AUD.musicOn; if(AUD.music) AUD.music.gain.setTargetAtTime(AUD.musicOn?AUD.mVol:0,AUD.ctx.currentTime,.3); }
function audToggleSfx(on){ AUD.sfxOn = on!=null?on:!AUD.sfxOn; if(AUD.sfx) AUD.sfx.gain.value = AUD.sfxOn?AUD.sVol:0; }
function audSetVol(m,s){ if(m!=null) AUD.mVol=m; if(s!=null) AUD.sVol=s; if(AUD.ready){ AUD.music.gain.setTargetAtTime(AUD.musicOn?AUD.mVol:0,AUD.ctx.currentTime,.1); AUD.sfx.gain.value=AUD.sfxOn?AUD.sVol:0; } }

function freqOf(deg,oct){ const sc=MODES[AUD.mood==='title'?'title':AUD.ch]||MODES[0]; const n=sc.length;
 const o = Math.floor(deg/n), d=((deg%n)+n)%n; return 293.66*Math.pow(2,(sc[d]+12*(o+(oct||0)))/12); }

function newPhrase(){
 const len = 3+Math.floor(Math.random()*5);
 const notes=[]; let deg = [0,2,4,4,7][Math.floor(Math.random()*5)];
 for(let i=0;i<len;i++){
  const r=Math.random();
  if(i>0){ if(r<.55) deg+= Math.random()<.5?1:-1; else if(r<.8) deg+=Math.random()<.5?2:-2; else if(r<.9) deg+=Math.random()<.5?4:-3; }
  deg=Math.max(-3,Math.min(9,deg));
  let dur=[.75,1,1,1.5,2,2,3][Math.floor(Math.random()*7)];
  if(i===len-1){ deg = Math.random()<.6?0:(Math.random()<.5?4:-3); dur=3+Math.random()*2; }
  notes.push({deg,dur,orn:Math.random()<.28});
 }
 const rest = 2+Math.random()*4.5;
 return {notes,i:0,rest,lyre:Math.random()<.45};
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
   playLead(AUD.nextNote,freqOf(n.deg),n.dur*B*.96,n.orn);
   if(ph.lyre && ph.i===0){ const base=AUD.nextNote; [ -7,-3,0,2,4 ].forEach((d,k)=>playPluck(base+k*B*.5,freqOf(d,-1),.05)); }
   AUD.nextNote += n.dur*B; ph.i++;
  } else {
   AUD.nextNote += ph.rest*B; AUD.phrase=null;
   if(Math.random()<.4){ const base=now+.4; for(let k=0;k<6;k++) playPluck(base+k*B*.5,freqOf([0,4,7,9,7,4][k],-1),.04); }
  }
 }
 // battle drums
 const I = AUD.mood==='battle'?AUD.intensity:0;
 while(AUD.nextDrum < now+.35){
  const step = AUD.drumStep=(AUD.drumStep||0)+1; const s=step%8;
  if(I>0.05){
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
 roar(){ if(!sfxOK('roar',.4)) return; const t=AUD.ctx.currentTime; tone(t,.9,'sawtooth',90,.12,55); nz(t,.9,'lowpass',700,1,.2,null,200); },
 summon(tier){ if(!sfxOK('summon',.08)) return; const t=AUD.ctx.currentTime; const hi=tier>=11;
  const c=AUD.ctx; const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=hi?1800:1100; lp.connect(AUD.sfx); lp.connect(AUD.sfxRev);
  const notes = hi?[146.8,220,293.7]:[146.8,220];
  notes.forEach((f,i)=>{ const o=c.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f*.97,t+i*.12); o.frequency.linearRampToValueAtTime(f,t+i*.12+.06);
   const g=c.createGain(); g.gain.setValueAtTime(0,t+i*.12); g.gain.linearRampToValueAtTime(.07,t+i*.12+.05); g.gain.exponentialRampToValueAtTime(.0005,t+i*.12+.45); o.connect(g); g.connect(lp); o.start(t+i*.12); o.stop(t+i*.12+.5); }); },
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
