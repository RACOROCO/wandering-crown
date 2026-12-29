// WANDERING PRINCE — v0.9.0 physically based light: every body, prop and field is lit ONCE by a small WebGL shader and kept as a picture.
//  · material  : albedo from the drawing; normal, roughness, metalness and occlusion are derived per pixel (GGX sun light + sky / ground light)
//  · grading   : split toning, contrast and saturation per battlefield are part of the same pass, so they cost nothing while playing
//  · frames    : a unit is drawn from pictures of its poses (walk / wait / each attack) instead of hundreds of vector strokes per frame
// Loaded after art.js. No WebGL: the same pictures are used without the light. ?pbr=0 turns the whole file off (old vector drawing).
'use strict';
const PBQ=new URLSearchParams(location.search), PB={on:PBQ.get('pbr')!=='0'&&PBQ.get('sim')!=='1',gl:null,tried:false,env:null,F:new Map(),pages:[],queue:[],qset:new Set(),tick:0,bakes:0,ms:0};
const PB_COARSE=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches, PB_PAGES=PB_COARSE?18:44, PB_PS=1024;

/* ================= the shader ================= */
const PB_VS='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
const PB_FS=`precision highp float; varying vec2 v; uniform sampler2D T; uniform vec2 R,O; uniform float M,K,A,B,W,X; uniform vec3 L,SC,KC,GC,SH,HI,FC; uniform vec3 GR; uniform vec2 SUN;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y*3.7); }
float vn(vec2 p,float w){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); float x0=mod(i.x,w),x1=mod(i.x+1.,w); return mix(mix(h1(vec2(x0,i.y)),h1(vec2(x1,i.y)),f.x),mix(h1(vec2(x0,i.y+1.)),h1(vec2(x1,i.y+1.)),f.x),f.y); }
float fb(vec2 p,float w){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p,w); p=p*2.+vec2(0.,17.3); w*=2.; a*=.5; } return s; }
vec2 vor(vec2 p,float w){ vec2 i=floor(p),f=p-i; float d=9.,id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),c=vec2(mod(i.x+g.x,w),i.y+g.y); vec2 o=vec2(h1(c),h1(c+71.7)); float q=length(g+.15+.7*o-f); if(q<d){ d=q; id=h1(c+13.1); } } return vec2(d,id); }
vec3 lin(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
vec3 grade(vec3 c){ c*=GR.z; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,GR.x); c*=mix(SH,HI,smoothstep(.02,.55,l)); c=c*(1.+c*.12)/(1.+c*.3); c=pow(max(c,0.)/.18,vec3(GR.y))*.18; return pow(clamp(c,0.,1.),vec3(1./2.2)); }
float ggx(vec3 n,vec3 l,vec3 e,float r){ vec3 h=normalize(l+e); float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,e),.05),d=nh*nh*(a2-1.)+1.; float D=a2/(3.1416*d*d),k=(r+1.)*(r+1.)/8.; return min(D*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)),6.); }
float al(vec2 p){ return texture2D(T,p).a; }
float lu(vec2 p){ vec4 s=texture2D(T,p); return s.a<.01?0.:dot(s.rgb,vec3(.3,.59,.11)); }
vec3 shadeN(vec3 c,vec3 n,float metal,float rough,float ao,float wrap){ vec3 e=vec3(0.,0.,1.),a=lin(c); float nl=max(dot(n,L),0.),df=mix(nl,nl*.6+.4,wrap); vec3 am=mix(GC,KC,n.y*.5+.5)*ao; vec3 f0=mix(vec3(.04),a,metal); float fr=pow(1.-max(n.z,0.),4.);
 vec3 rf=reflect(-e,n), ev=mix(GC*.5,KC*1.5,smoothstep(-.25,.35,rf.y))+SC*pow(max(dot(rf,L),0.),6.)*1.4;
 return a*(1.-metal*.72)*(SC*df*mix(1.,ao,.5)+am)+ (f0+(1.-f0)*fr*.35)*(SC*ggx(n,L,e,rough)+ev*(1.-rough*.75)*ao)+SC*a*pow(1.-max(n.z,0.),2.)*max(dot(n.xy,normalize(L.xy)),0.)*1.6; }
vec4 sprite(){ vec4 s=texture2D(T,v); if(s.a<.004) return vec4(0.); vec3 c=s.rgb/s.a; vec2 q=K/R,g=vec2(0.); float oc=0.;
 for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a)); g+=d*(al(v+d*q*1.1)+al(v+d*q*2.8)*.8+al(v+d*q*6.)*.55); oc+=lu(v+d*q*2.2); }
 g/=12.; oc/=12.; float l0=lu(v); vec2 dl=vec2(lu(v+vec2(q.x*.55,0.))-lu(v-vec2(q.x*.55,0.)),lu(v+vec2(0.,q.y*.55))-lu(v-vec2(0.,q.y*.55)));
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.01),l=dot(c,vec3(.3,.59,.11));
 float gold=smoothstep(.3,.42,sat)*smoothstep(.86,.72,sat)*smoothstep(.45,.62,mx)*smoothstep(.62,.72,c.g/max(c.r,.01))*smoothstep(.95,.86,c.g/max(c.r,.01))*step(c.b,c.g);
 float metal=clamp(smoothstep(.3,.14,sat)*smoothstep(.36,.56,l)*smoothstep(1.02,.93,l)+gold,0.,1.), obs=smoothstep(.3,.12,l)*(1.-metal);
 vec2 P=v*R/K; float n1=vn(P*vec2(1.6,1.6)+7.,999.),n2=vn(P*vec2(1.6,1.6)+vec2(7.35,0.)+7.,999.),n3=vn(P*vec2(1.6,1.6)+vec2(0.,.35)+7.,999.); vec2 mic=vec2(n2-n1,n3-n1); mic.x=vn(P*1.6+vec2(7.35,7.),999.)-n1;
 float weave=sin(P.x*7.)*sin(P.y*7.); vec2 nx=-g*1.3-dl*B*2.4-mic*mix(.2,.1,metal)*B; nx+=vec2(cos(P.x*7.),cos(P.y*7.))*.03*(1.-metal)*(1.-obs)*B;
 nx.y=-nx.y; float m=length(nx); if(m>.94) nx*=.94/m; vec3 n=vec3(nx,sqrt(max(.05,1.-dot(nx,nx))));
 float ao=clamp(1.-max(oc-l0,0.)*1.1,.45,1.), rough=mix(mix(.78,.42,obs),.3+.18*n1,metal); c*=1.+(n1-.5)*.1*B+(vn(P*.32+31.,999.)-.5)*.3*B+weave*.018*(1.-metal)*B;
 vec3 o=shadeN(c,n,metal,rough,ao,.8); float em=smoothstep(.86,1.,mx)*smoothstep(.45,.72,sat)*(1.-gold)+smoothstep(.97,1.,mn); em=clamp(em,0.,1.);
 o=mix(lin(c)*GR.z*.9,o,A*(1.-em)*smoothstep(.12,.6,s.a)); return vec4(grade(o)*s.a,s.a); }
vec4 shadow(){ float s=0.; vec2 q=K/R*1.3; for(int i=0;i<12;i++){ float a=float(i)*.5236; s+=al(v+vec2(cos(a),sin(a))*q)+al(v+vec2(cos(a),sin(a))*q*2.2)*.6; } s=s/19.2; return vec4(SH*.035*s,s); }
float gh(vec2 p){ float f=fb(p*vec2(1.,1.),W), r=1.-abs(fb(p*2.+4.,W*2.)*2.-1.); vec2 a=vor(p*1.0+f*.35,W),b=vor(p*3.,W*3.); float st=smoothstep(.46,.16,a.x)*step(.72,a.y)*.55, pb=smoothstep(.4,.12,b.x)*step(.66,b.y)*.16; return f*.7+r*.12*X+st+pb; }
vec4 ground(){ vec2 px=O+v*R; float Y=px.y/B; vec2 p=vec2(px.x/B/64.,15.*log(1.+Y/150.)); float e=.035; float h=gh(p),hx=gh(p+vec2(e,0.))-h,hy=gh(p+vec2(0.,e))-h;
 vec3 n=normalize(vec3(-hx/e*.62,1.,hy/e*-.5)); vec3 s=normalize(vec3(L.x*.9,max(L.y,.35)*.8,-.62)),e2=normalize(vec3(0.,.5,.86)); vec4 t=texture2D(T,v); vec3 c=t.rgb; float n2=fb(p*.5+9.,W*.5), wet=smoothstep(.58,.4,h)*X;
 c*=.62+.62*h+.35*(n2-.5); c=mix(c,c*vec3(.86,.9,1.),wet*.5); vec3 a=lin(c); float nl=max(dot(n,s),0.),ao=smoothstep(.05,.62,h)*.55+.45; float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b)); float em=smoothstep(.62,.95,mx)*smoothstep(.45,.7,(mx-mn)/max(mx,.01));
 vec3 o=a*(SC*nl*1.75+mix(GC,KC,.75)*ao*1.05)+SC*ggx(n,s,e2,mix(.72,.34,wet))*(.05+.16*wet)*ao; o=mix(o,lin(t.rgb)*1.2,em); o=mix(o,FC,smoothstep(70.,0.,Y)*.34); return vec4(grade(o),1.); }
vec4 terrain(){ vec4 s=texture2D(T,v); if(s.a<.004) return vec4(0.); vec3 c=s.rgb/s.a; vec2 q=K/R,g=vec2(0.); for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 d=vec2(cos(a),sin(a)); g+=d*(al(v+d*q*3.)+al(v+d*q*9.)*.9+al(v+d*q*20.)*.7); } g/=12.;
 vec2 p=(O+v*R)/K; float warp=fb(p*.012,999.)*3.; vec2 w=vec2(p.x*.045+warp,p.y*.02); float e=.06; float h=1.-abs(fb(w,999.)*2.-1.),hx=1.-abs(fb(w+vec2(e,0.),999.)*2.-1.),hy=1.-abs(fb(w+vec2(0.,e),999.)*2.-1.);
 float dl=lu(v+vec2(q.x*2.,0.))-lu(v-vec2(q.x*2.,0.)); vec2 nx=-g*.95+vec2(h-hx,h-hy)/e*.34; nx.x-=dl*2.; nx.y=-nx.y; float m=length(nx); if(m>.93) nx*=.93/m; vec3 n=vec3(nx,sqrt(1.-dot(nx,nx)));
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),em=smoothstep(.6,.9,mx)*smoothstep(.35,.6,(mx-mn)/max(mx,.01)); c=c*1.25*(.72+.55*h); vec3 o=shadeN(c,n,0.,.85,.55+.45*h,.35); o=mix(o,lin(s.rgb/s.a),em); float ty=(O.y+v.y*R.y)/B; o=mix(o,FC,clamp(X+smoothstep(.45,1.,ty)*.42,0.,.8)*(1.-em)); return vec4(grade(o)*s.a,s.a); }
vec4 skyF(){ vec3 c=lin(texture2D(T,v).rgb); vec2 px=O+v*R; vec2 p=vec2(px.x/210.,px.y/62.); vec2 w=vec2(fb(p*.7+3.,999.),fb(p*.7+vec2(9.,1.),999.)); float d=fb(p*vec2(.8,1.)+w*1.7,999.); vec2 sd=SUN-px; float sl=length(sd); vec2 st=normalize(sd)*vec2(.16,.4); float d2=fb((p+st)*vec2(.8,1.)+w*1.7,999.);
 float den=smoothstep(X,X+.3,d)*smoothstep(430.,250.,px.y)*smoothstep(-30.,70.,px.y); float lit=clamp(.5+(d-d2)*3.6,0.,1.); vec3 near=SC*(.35+1.1*exp(-sl/260.)); vec3 cl=mix(c*.42,mix(c,near,.55)*1.25,lit); float edge=smoothstep(.0,.35,den)*(1.-den); cl+=near*edge*.4*exp(-sl/330.);
 vec3 o=mix(c,cl,den*A*mix(1.,.25,exp(-sl/60.))); float an=atan(sd.y,sd.x); float ray=smoothstep(.42,.75,fb(vec2(an*5.+3.,2.),999.))*exp(-sl/360.)*smoothstep(30.,90.,sl); o+=SC*ray*.16+SC*exp(-sl/120.)*.1; return vec4(grade(o),1.); }
vec4 fire(){ float x=v.x,hw=.045+.40*pow(x,.85),y=(v.y-.5)/hw; vec2 p=vec2(x*4.2-A*9.5,y*(.55+x*1.5)); vec2 w=vec2(fb(p*1.1+vec2(-A*2.,4.),999.),fb(p*1.1+vec2(-A*3.,11.),999.))-.5; float n=fb(p*1.5+w*2.2,999.),f=fb(p*3.4+w*3.+20.,999.);
 float d=1.-pow(abs(y),1.7)+(n-.5)*(1.1+x*1.5)+(f-.5)*.55; float fr=smoothstep(B+.03,B-.2,x+(n-.5)*.34),tl=smoothstep(X-.04,X+.22,x+(n-.5)*.3); float h=clamp(d,0.,1.6)*fr*tl*(1.3-x*.62); if(h<.03) return vec4(0.);
 vec3 c=mix(vec3(.16,.02,.0),FC*.9,smoothstep(.1,.42,h)); c=mix(c,FC*1.05+vec3(.1,.22,.04),smoothstep(.38,.66,h)); c=mix(c,vec3(1.,.93,.62),smoothstep(.62,.95,h)); c=mix(c,vec3(1.,1.,.94),smoothstep(.95,1.25,h)); float a=smoothstep(.05,.34,h)*mix(1.,.8,x); return vec4(clamp(c,0.,1.)*a,a); }
void main(){ gl_FragColor=M<.5?sprite():M<1.5?ground():M<2.5?terrain():M<3.5?skyF():M<4.5?fire():shadow(); }`;
const PB_GW=2048, PB_GH=1024;
function pbGL(){
 if(PB.tried) return PB.gl; PB.tried=true; if(!PB.on) return null;
 try{ const c=document.createElement('canvas'); c.width=PB_GW; c.height=PB_GH; const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true}); if(!gl) return null;
  const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,PB_VS)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,PB_FS)); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW); const a=gl.getAttribLocation(p,'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,k,v); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  PB.u={}; for(const n of ['R','O','M','K','A','B','W','X','L','SC','KC','GC','SH','HI','FC','GR','SUN']) PB.u[n]=gl.getUniformLocation(p,n);
  c.addEventListener('webglcontextlost',e=>{ e.preventDefault(); PB.gl=null; }); PB.cv=c; PB.gl=gl;
 }catch(e){ console.warn('PBR light off: '+String(e.message||e).slice(0,300)); PB.gl=null; }
 return PB.gl;
}
/* ================= light & colour grade of a battlefield ================= */
const pbHex=h=>{ const n=parseInt(h.slice(1),16); return [(n>>16)/255,((n>>8)&255)/255,(n&255)/255]; }, pbLin=a=>a.map(x=>Math.pow(x,2.2)), pbMix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
function pbNorm(a,m){ const t=Math.max(...a,.001); return a.map(x=>x/t*m); }
function pbEnvOf(ch){
 const C=ch==null?null:CH(ch); if(!C) return {id:'n',L:[.5,.66,.56],SC:[1.34,1.28,1.18],KC:[.46,.5,.6],GC:[.26,.23,.21],SH:[1,1,1.02],HI:[1.02,1,.98],GR:[1.08,1.06,1],FC:[.2,.2,.25],sun:[870,200]};
 const sun=C.sun==='#000000'?'#ff9a78':C.sun, sx=VW*.68, el=Math.max(.42,Math.min(.8,.95-C.sunY/620)), l=[.58,el,.5], q=Math.hypot(...l), dk=C.dk?1:0;
 const sc=pbNorm(pbMix(pbLin(pbHex(sun)),[1,1,1],dk?.5:.36),dk?1.32:1.46), kc=pbNorm(pbMix(pbLin(pbHex(C.sky[1])),[.5,.6,.85],.45),dk?.62:.56), gc=pbNorm(pbMix(pbLin(pbHex(C.ground[0])),[.4,.36,.32],.4),.3);
 const cool=pbNorm(pbMix(pbHex(C.sky[0]),[.6,.78,1],.72),1.04), warm=pbNorm(pbMix(pbHex(sun),[1,.98,.94],.72),1.06);
 return {id:'c'+ch,L:l.map(x=>x/q),SC:sc,KC:kc,GC:gc,SH:cool,HI:warm,GR:[1.12,1.09,1.04],FC:pbLin(pbHex(C.sky[2])).map(x=>x*.75),sun:[sx,C.sunY],dk}; }
const PB_NEUTRAL=()=>PB.neutral||(PB.neutral=pbEnvOf(null));
function pbSetEnv(ch){ const e=pbEnvOf(ch); if(PB.env&&PB.env.id===e.id) return; PB.env=e; pbClear(); }
// run one pass; the result sits in the top-left w×h corner of PB.cv
function pbRun(src,w,h,o){
 const gl=pbGL(); if(!gl) return null; const E=o.env||PB.env||PB_NEUTRAL(), u=PB.u; w=Math.min(PB_GW,Math.ceil(w)); h=Math.min(PB_GH,Math.ceil(h));
 if(src) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.viewport(0,PB_GH-h,w,h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0,PB_GH-h,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
 const f=(k,v)=>gl.uniform1f(u[k],v); gl.uniform2f(u.R,w,h); gl.uniform2f(u.O,o.ox||0,o.oy||0); f('M',o.m||0); f('K',o.k||1); f('A',o.a==null?1:o.a); f('B',o.b==null?1:o.b); f('W',o.w||16); f('X',o.x||0);
 const l=E.L; gl.uniform3f(u.L,l[0]*(o.flip?-1:1),l[1],l[2]); for(const k of ['SC','KC','GC','SH','HI','GR']) gl.uniform3f(u[k],...E[k]); gl.uniform3f(u.FC,...(o.fc||E.FC)); gl.uniform2f(u.SUN,...E.sun);
 gl.drawArrays(gl.TRIANGLE_STRIP,0,4); return PB.cv;
}
function pbCanvas(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w)); c.height=Math.max(1,Math.ceil(h)); return c; }
// light one finished picture (k = pixels per drawing unit)
function pbLit(c,k,o){ if(!PB.on||c.width>PB_GW||c.height>PB_GH) return c; const r=pbRun(c,c.width,c.height,Object.assign({k},o)); if(!r) return c; const d=pbCanvas(c.width,c.height); d.getContext('2d').drawImage(r,0,0,c.width,c.height,0,0,c.width,c.height); return d; }
// long strips (mountains, ground, sky) go through in overlapping pieces; s = output scale
function pbStrip(c,mode,s,o){ if(!PB.on||!pbGL()) return c; const d=pbCanvas(c.width*s,c.height*s), g=d.getContext('2d'), step=1500, pad=60; for(let x=0;x<d.width;x+=step){ const x0=Math.max(0,x-pad), w=Math.min(d.width-x0,step+pad*2), sw=Math.ceil(w/s), t=pbCanvas(sw,c.height); t.getContext('2d').drawImage(c,x0/s,0,sw,c.height,0,0,sw,c.height);
  const r=pbRun(t,w,d.height,Object.assign({m:mode,k:s,ox:x0},o)); if(!r) return c; const cw=Math.min(step,d.width-x); g.drawImage(r,x-x0,0,cw,d.height,x,0,cw,d.height); } d.pbs=s; return d; }

/* ================= pictures of poses ================= */
const PB_T=.9;   // seconds one flame loop lasts
function pbPeriod(b){ return b==='horse'||b==='warg'||b==='dkr'?TAU/1.35:b==='dkg'?TAU/1.2:b==='dkd'?TAU/1.4:TAU; }
const PB_FLY={gryphon:1,dragon:1,wraith:1,dkw:1}, PB_ROLL={machine:1,dkm:1};
function pbN(def,k){ const b=def.body; if(k==='w') return PB_ROLL[b]?4:DK_BODY[b]?8:10; if(k==='i') return PB_FLY[b]?8:DK_BODY[b]?5:def.look.cape?6:1; return DK_BODY[b]?7:k==='breath'||k==='roar'||k==='slam'||k==='dive'?11:8; }
function pbKind(def){ return def.name+'|'+(def.look.arm||'')+(def.sz||1); }
function pbRoll(b){ return 8*Math.PI/(b==='dkm'?4:3); }
// paint pose number i of state k ('w' walk, 'i' wait, or an attack) in body units, feet at 0,0
function pbPaint(g,def,enemy,k,aim,i){ const n=pbN(def,k), q=i/n, b=def.body, o={enemy,time:q*PB_T,dist:0,hov0:1}; let ph=0, mv=false, p=poseOf(null,0,def.look.wpn);
 if(k==='w'){ mv=true; ph=q*pbPeriod(b); o.wq=q*TAU; o.dist=q*pbRoll(b); } else if(k==='i') o.wq=q*TAU; else { p=poseOf(k,(i+.5)/n,def.look.wpn,aim); o.wq=q*TAU; }
 drawBody(g,def,p,ph,mv,o); }
let PB_BOX={"Militia|w":[-11,-59,33,3],"Militia|i":[-11,-57,33,3],"Militia|thrust":[-15,-57,63,3],"Militia|slash":[-15,-69,37,3],"Militia|bash":[-15,-57,41,3],"Slinger|w":[-11,-59,15,3],"Slinger|i":[-11,-57,11,3],"Slinger|lob":[-17,-57,33,3],"Slinger|throw":[-23,-57,31,3],"Pikeman|w":[-11,-59,81,3],"Pikeman|i":[-11,-57,81,3],"Pikeman|thrust":[-19,-57,113,3],"Pikeman|slash":[-15,-111,83,3],"Shieldbearer|w":[-11,-59,31,3],"Shieldbearer|i":[-11,-57,31,3],"Shieldbearer|bash":[-15,-59,41,3],"Shieldbearer|chop":[-17,-71,37,5],"Longbowman|w":[-11,-59,25,3],"Longbowman|i":[-11,-57,25,3],"Longbowman|shoot":[-13,-57,29,3],"Longbowman|shoot-0.9":[-13,-57,25,3],"Axe Raider|w":[-27,-67,31,3],"Axe Raider|i":[-23,-65,31,3],"Axe Raider|slash":[-23,-71,37,3],"Axe Raider|chop":[-23,-71,39,5],"Axe Raider|spin":[-27,-65,37,3],"Lancer|w":[-41,-97,77,5],"Lancer|i":[-41,-97,77,5],"Lancer|charge":[-49,-97,119,5],"Lancer|rear":[-43,-141,77,7],"Lancer|slash":[-45,-143,77,5],"Arbalest|w":[-11,-59,41,3],"Arbalest|i":[-11,-57,41,3],"Arbalest|recoil":[-15,-57,41,3],"Sun Priestess|w":[-15,-69,23,5],"Sun Priestess|i":[-13,-67,23,3],"Sun Priestess|cast":[-31,-89,25,3],"Ember Magus|w":[-15,-69,23,5],"Ember Magus|i":[-13,-67,23,3],"Ember Magus|cast":[-31,-89,25,3],"Prince|w":[-27,-63,37,3],"Stone Bastion|w":[-33,-93,41,3],"Stone Bastion|i":[-31,-93,41,3],"Stone Bastion|chop":[-31,-107,51,5],"Stone Bastion|slam":[-31,-117,55,7],"Stone Bastion|lob":[-33,-109,59,3],"Ballista|w":[-29,-59,47,5],"Ballista|i":[-29,-59,47,5],"Ballista|recoil":[-41,-59,47,5],"Gryphon Rider|w":[-61,-127,59,-31],"Gryphon Rider|i":[-61,-127,59,-29],"Gryphon Rider|dive":[-69,-189,83,-9],"Gryphon Rider|slash":[-63,-163,61,-29],"Gryphon Rider|flap":[-67,-139,59,-33],"Minotaur|w":[-25,-109,61,5],"Minotaur|i":[-25,-109,61,5],"Minotaur|charge":[-33,-109,119,5],"Minotaur|slash":[-29,-129,67,5],"Minotaur|roar":[-25,-129,75,7],"Aurelian Dragon|w":[-115,-171,89,-17],"Aurelian Dragon|i":[-115,-173,89,-17],"Aurelian Dragon|breath":[-121,-173,115,-17],"Aurelian Dragon|tail":[-137,-173,95,27],"Aurelian Dragon|roar":[-115,-171,111,-15],"Ash Goblin|w":[-13,-57,27,3],"Ash Goblin|i":[-13,-57,27,3],"Ash Goblin|thrust":[-17,-57,57,3],"Ash Goblin|slash":[-17,-65,33,3],"Ash Goblin|bash":[-17,-57,37,3],"Goblin Slinger|w":[-13,-59,15,3],"Goblin Slinger|i":[-13,-57,11,3],"Goblin Slinger|lob":[-17,-57,33,3],"Goblin Slinger|throw":[-23,-57,31,3],"Bone Spearman|w":[-11,-59,65,5],"Bone Spearman|i":[-11,-57,65,5],"Bone Spearman|thrust":[-19,-57,97,5],"Bone Spearman|slash":[-15,-97,67,5],"Orc Shieldbrute|w":[-11,-59,33,3],"Orc Shieldbrute|i":[-11,-57,33,3],"Orc Shieldbrute|bash":[-15,-57,43,3],"Orc Shieldbrute|chop":[-19,-73,41,5],"Bone Archer|w":[-11,-59,25,5],"Bone Archer|i":[-11,-57,25,5],"Bone Archer|shoot":[-13,-57,29,5],"Bone Archer|shoot-0.9":[-13,-57,25,5],"Orc Ravager|w":[-27,-57,31,3],"Orc Ravager|i":[-23,-57,31,3],"Orc Ravager|slash":[-23,-71,37,3],"Orc Ravager|chop":[-23,-71,39,5],"Orc Ravager|spin":[-27,-57,37,3],"Warg Rider|w":[-43,-87,63,5],"Warg Rider|i":[-43,-87,63,5],"Warg Rider|charge":[-51,-87,105,5],"Warg Rider|rear":[-49,-125,63,7],"Warg Rider|thrust":[-45,-87,93,5],"Hex Shaman|w":[-15,-69,23,5],"Hex Shaman|i":[-13,-67,23,3],"Hex Shaman|cast":[-31,-89,25,3],"Cave Troll|w":[-33,-85,41,3],"Cave Troll|i":[-31,-85,41,3],"Cave Troll|chop":[-31,-107,51,5],"Cave Troll|slam":[-31,-117,55,7],"Cave Troll|lob":[-33,-109,59,3],"Siege Catapult|w":[-49,-63,29,5],"Siege Catapult|i":[-49,-63,29,5],"Siege Catapult|lob":[-51,-91,35,5],"Ash Wraith|w":[-19,-79,43,-9],"Ash Wraith|i":[-19,-79,43,-9],"Ash Wraith|slash":[-31,-95,47,-9],"Ash Wraith|dive":[-29,-127,71,13],"Ash Wraith|roar":[-23,-97,47,-9],"Ogre Chieftain|w":[-25,-99,61,5],"Ogre Chieftain|i":[-25,-99,61,5],"Ogre Chieftain|charge":[-33,-99,115,5],"Ogre Chieftain|slash":[-29,-125,67,5],"Ogre Chieftain|roar":[-25,-129,71,7],"Bone Colossus|w":[-33,-113,41,3],"Bone Colossus|i":[-31,-113,41,3],"Bone Colossus|chop":[-31,-115,51,5],"Bone Colossus|slam":[-31,-123,55,7],"Bone Colossus|lob":[-33,-113,59,3],"Warg Matriarch|w":[-43,-45,45,5],"Warg Matriarch|i":[-43,-43,45,5],"Warg Matriarch|charge":[-51,-43,79,5],"Warg Matriarch|roar":[-43,-45,45,7],"Warg Matriarch|rear":[-49,-57,45,7],"Lich of Ash|w":[-19,-89,23,-7],"Lich of Ash|i":[-19,-89,23,-7],"Lich of Ash|cast":[-31,-103,23,-7],"Lich of Ash|roar":[-43,-101,23,-7],"Obsidian Wyrm|w":[-115,-171,89,-17],"Obsidian Wyrm|i":[-115,-173,89,-17],"Obsidian Wyrm|breath":[-121,-173,115,-17],"Obsidian Wyrm|tail":[-137,-173,95,27],"Obsidian Wyrm|roar":[-115,-171,111,-15],"Tyrant Prince|w":[-27,-63,37,3],"Tyrant Prince|i":[-23,-61,37,3],"Tyrant Prince|slash":[-23,-75,43,3],"Tyrant Prince|chop":[-23,-77,43,5],"Tyrant Prince|thrust":[-23,-61,67,3],"Tyrant Prince|upper":[-21,-83,45,5],"Tyrant Prince|spin":[-27,-61,41,3],"Gravecrawler|w":[-27,-49,33,7],"Gravecrawler|i":[-23,-47,33,5],"Gravecrawler|slash":[-25,-47,39,5],"Gravecrawler|bash":[-25,-47,41,5],"Gravecrawler|chop":[-23,-53,41,7],"Skull Thrower|w":[-15,-65,25,3],"Skull Thrower|i":[-13,-65,23,3],"Skull Thrower|lob":[-19,-67,33,3],"Skull Thrower|throw":[-19,-65,35,3],"Shroud Pikeman|w":[-31,-61,71,3],"Shroud Pikeman|i":[-29,-61,71,3],"Shroud Pikeman|thrust":[-31,-61,99,3],"Shroud Pikeman|slash":[-31,-101,75,3],"Coffin Bearer|w":[-31,-63,41,3],"Coffin Bearer|i":[-29,-61,41,3],"Coffin Bearer|bash":[-29,-61,51,3],"Coffin Bearer|chop":[-29,-77,47,5],"Ribbow Archer|w":[-31,-63,27,3],"Ribbow Archer|i":[-29,-61,27,3],"Ribbow Archer|shoot":[-29,-63,35,3],"Ribbow Archer|shoot-0.9":[-29,-63,27,3],"Headless Reaver|w":[-31,-67,37,3],"Headless Reaver|i":[-29,-65,37,3],"Headless Reaver|slash":[-31,-73,45,3],"Headless Reaver|chop":[-29,-73,43,5],"Headless Reaver|spin":[-39,-63,41,3],"Nightmare Lancer|w":[-41,-109,81,3],"Nightmare Lancer|i":[-41,-109,81,3],"Nightmare Lancer|charge":[-45,-109,127,3],"Nightmare Lancer|rear":[-53,-147,81,5],"Nightmare Lancer|thrust":[-41,-109,109,3],"Bell Necromancer|w":[-15,-75,27,3],"Bell Necromancer|i":[-13,-73,27,5],"Bell Necromancer|cast":[-35,-103,41,5],"Tomb Hulk|w":[-45,-105,43,5],"Tomb Hulk|i":[-45,-105,43,3],"Tomb Hulk|chop":[-47,-111,61,5],"Tomb Hulk|slam":[-45,-117,57,7],"Tomb Hulk|lob":[-49,-111,63,3],"Ossuary Mortar|w":[-53,-73,45,3],"Ossuary Mortar|i":[-53,-73,45,3],"Ossuary Mortar|lob":[-55,-75,51,3],"Wailing Reaper|w":[-35,-81,53,-1],"Wailing Reaper|i":[-35,-81,53,1],"Wailing Reaper|slash":[-51,-111,59,1],"Wailing Reaper|dive":[-41,-143,73,21],"Wailing Reaper|roar":[-39,-111,53,1],"Death Marshal|w":[-57,-111,93,5],"Death Marshal|i":[-51,-111,93,3],"Death Marshal|charge":[-57,-113,147,3],"Death Marshal|slash":[-53,-153,107,3],"Death Marshal|roar":[-51,-157,101,5],"Hell Whelp|w":[-33,-45,39,5],"Hell Whelp|i":[-29,-45,39,3],"Hell Whelp|charge":[-33,-45,77,3],"Hell Whelp|thrust":[-31,-45,47,3],"Giant of Bones|w":[-39,-111,95,5],"Giant of Bones|i":[-35,-111,95,3],"Giant of Bones|slash":[-39,-155,109,3],"Giant of Bones|slam":[-35,-167,99,7],"Prince|i":[-23,-61,37,3],"Prince|slash":[-23,-75,43,3],"Prince|chop":[-23,-77,43,5],"Prince|thrust":[-23,-61,67,3],"Prince|upper":[-21,-83,45,5],"Prince|spin":[-27,-61,41,3]};/*BOX: measured by tools, a missing entry is measured on the fly*/
function pbMeasure(def,enemy,k,aim){ const S=.5,X=230,Y=300,c=document.createElement('canvas'); c.width=230; c.height=190; const g=c.getContext('2d',{willReadFrequently:true}); g.scale(S,S); g.translate(X,Y); const n=pbN(def,k); for(let i=0;i<n;i++) pbPaint(g,def,enemy,k,aim,i);
 const d=g.getImageData(0,0,230,190).data; let x0=230,y0=190,x1=0,y1=0; for(let y=0;y<190;y++) for(let x=0;x<230;x++) if(d[(y*230+x)*4+3]>6){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } return x1<x0?[-20,-60,20,4]:[Math.floor(x0/S-X-3),Math.floor(y0/S-Y-3),Math.ceil((x1+1)/S-X+3),Math.ceil((y1+1)/S-Y+3)]; }
function pbBox(def,enemy,k,aim){ const key=pbKind(def).replace(/\|.*/,'')+'|'+k+(aim!=null?aim:''); return PB_BOX[key]||(PB_BOX[key]=pbMeasure(def,enemy,k,aim)); }
function pbClear(){ PB.F.clear(); PB.pages.length=0; PB.queue.length=0; PB.qset.clear(); }
function pbSlot(w,h){ // shelf packing; the page nobody used for the longest time is emptied when all are full
 for(let i=PB.pages.length-1;i>=Math.max(0,PB.pages.length-3);i--){ const p=PB.pages[i]; if(p.x+w<=PB_PS&&p.y+Math.max(h,p.h)<=PB_PS){ const s={p,x:p.x,y:p.y}; p.x+=w+2; p.h=Math.max(p.h,h); return s; } if(p.y+p.h+2+h<=PB_PS){ p.y+=p.h+2; p.x=w+2; p.h=h; return {p,x:0,y:p.y}; } }
 let p; if(PB.pages.length>=PB_PAGES){ p=PB.pages.reduce((a,b)=>b.use<a.use?b:a); for(const k of p.keys) PB.F.delete(k); PB.pages.splice(PB.pages.indexOf(p),1); p.g.clearRect(0,0,PB_PS,PB_PS); p.keys=[]; } else { p={c:pbCanvas(PB_PS,PB_PS),keys:[]}; p.g=p.c.getContext('2d'); }
 p.use=PB.tick; p.x=w+2; p.y=0; p.h=h; PB.pages.push(p); return {p,x:0,y:0}; }
function pbScale(def,h){ const s=bodyScale(def)*WS*1.03*Math.max(1,Math.min(1.25,RES)); return Math.min(s,(DK_BODY[def.body]?(PB_COARSE?140:190):PB_COARSE?250:330)/h); }
function pbBake(key,def,enemy,dir,k,aim,i){
 const t0=performance.now(), B=pbBox(def,enemy,k,aim), lw=B[2]-B[0], lh=B[3]-B[1], q=pbScale(def,lh), w=Math.ceil(lw*q), h=Math.ceil(lh*q);
 const c=pbCanvas(w,h), g=c.getContext('2d'); g.scale(q,q); g.translate(-B[0],-B[1]); pbPaint(g,def,enemy,k,aim,i);
 const dk=!!DK_BODY[def.body], f={key,lx:B[0],ly:B[1],lw,lh,w,h}; const s=pbSlot(w,h), r=pbRun(c,w,h,{k:q,flip:dir<0,a:dk?.0:1,b:1}); s.p.g.drawImage(r||c,0,0,w,h,s.x,s.y,w,h); f.p=s.p; f.x=s.x; f.y=s.y; s.p.keys.push(key);
 // the cast shadow: a soft, small silhouette of the same pose
 const z=.26, sw=Math.ceil(w*z), shh=Math.ceil(h*z), s2=pbSlot(sw,shh), r2=pbRun(r?null:c,sw,shh,{m:5,k:q*z}); if(r2){ s2.p.g.drawImage(r2,0,0,sw,shh,s2.x,s2.y,sw,shh); f.s={p:s2.p,x:s2.x,y:s2.y,w:sw,h:shh}; if(s2.p!==s.p) s2.p.keys.push(key); }
 PB.F.set(key,f); PB.bakes++; PB.ms+=performance.now()-t0; return f; }
let pbBudget=0;
function pbState(u,def,k,t,aim){ // which picture shows this unit now
 if(k){ const n=pbN(def,k); return [k,Math.max(0,Math.min(n-1,Math.floor(t*n)))]; }
 const b=def.body, s=u.moving?'w':'i', n=pbN(def,s); if(n===1) return [s,0]; let q; const T=(G&&MODE!=='ending'?G.t:TS.t)+(u.id||0)*.37;
 if(PB_FLY[b]) q=T*(b==='gryphon'?(u.moving?9:5):b==='dragon'?(u.moving?5:3.2):6)/TAU; else if(s==='i') q=T/PB_T; else if(PB_ROLL[b]) q=(u.dist||0)/pbRoll(b); else q=u.walkPh/pbPeriod(b);
 return [s,Math.floor((((q%1)+1)%1)*n)%n]; }
function pbGet(u,def,enemy,dir,k,t,aim){
 const [s,i]=pbState(u,def,k,t,aim), base=pbKind(def)+(enemy?'e':'a')+(dir<0?'-':'+')+s+(aim!=null&&s!=='w'&&s!=='i'?aim:'')+'#'; let f=PB.F.get(base+i);
 if(!f){ if(pbBudget>0){ pbBudget-=1; f=pbBake(base+i,def,enemy,dir,s,s!=='w'&&s!=='i'?aim:null,i); } else { const n=pbN(def,s); for(let d=1;d<=n&&!f;d++) f=PB.F.get(base+((i+d)%n))||PB.F.get(base+((i-d+n*2)%n)); if(!f) f=pbBake(base+i,def,enemy,dir,s,s!=='w'&&s!=='i'?aim:null,i); } }
 f.p.use=PB.tick; if(f.s) f.s.p.use=PB.tick; return f; }
function pbHover(u,def,moving){ const t=G&&MODE!=='ending'?G.t:TS.t, b=def.body; return b==='gryphon'?Math.sin(t*3+(u.id||0))*3:b==='dragon'?Math.sin(t*2+(u.id||0))*4:(b==='wraith'||b==='dkw')?Math.sin(t*2.5+(u.id||0))*4:0; }
// draw a unit from its picture; the caller has already moved, mirrored and scaled g
function pbDraw(g,u,def,enemy,dir,k,t,aim){ const f=pbGet(u,def,enemy,dir,k,t,aim); u.pbf=f; u.pbh=PB_FLY[def.body]?pbHover(u,def):0; g.drawImage(f.p.c,f.x,f.y,f.w,f.h,f.lx,f.ly+u.pbh,f.lw,f.lh); return f; }
// sun shadow: the pose laid down on the ground, away from the sun
const PB_SQ=.34, PB_SK=.62;
function pbShadow(g,u,s,a){ let f=u.pbf; if(f&&PB.F.get(f.key)!==f) f=u.pbf=null; if(!f||!f.s||u.dead) return false; const c=f.s, E=PB.env||PB_NEUTRAL(), l=1.15-E.L[1]*.6; g.save(); g.globalAlpha=a; g.translate(u.x,u.y+1); g.transform(1,0,PB_SK*l,-PB_SQ*l,0,0); g.scale(u.dir*s,s); g.drawImage(c.p.c,c.x,c.y,c.w,c.h,f.lx,f.ly+(u.pbh||0),f.lw,f.lh); g.restore(); return true; }
// bosses are drawn live from lit parts; their shadow is one picture of the standing pose
function pbBossShadow(g,u,s){ const def=u.def, key='bs|'+def.name; let c=PB.F.get(key); if(!c){ const q=1,W=420,H=330,t=pbCanvas(W,H), x=t.getContext('2d'); x.translate(210,300); x.scale(q,q); PB.shadowPass=true; drawBody(x,def,poseOf(null,0,def.look.wpn),0,false,{time:1,enemy:true,u:{phase:0}}); PB.shadowPass=false; const r=pbRun(t,W,H,{m:5,k:2}); c=pbCanvas(W,H); if(r) c.getContext('2d').drawImage(r,0,0,W,H,0,0,W,H); PB.F.set(key,c); }
 const E=PB.env||PB_NEUTRAL(), l=1.15-E.L[1]*.6; g.save(); g.globalAlpha=.6; g.translate(u.x,u.y+2); g.transform(1,0,PB_SK*l,-PB_SQ*l,0,0); g.scale(u.dir*s,s); g.drawImage(c,-210,-300); g.restore(); }
// everything this battle can show is prepared a little per frame, so nothing has to be drawn in a hurry later
function pbPlan(){ if(!PB.on||!G) return; const add=(def,en,dir)=>{ const st=['w','i',...new Set(def.mv?def.mv.map(m=>m.k):PRINCE_SWINGS.map(m=>m.k))]; for(const s of st){ const mv=def.mv&&def.mv.find(m=>m.k===s), n=pbN(def,s); for(let i=0;i<n;i++) PB.queue.push([def,en,dir,s,mv&&mv.aim!=null?mv.aim:null,i]); } };
 PB.queue.length=0; const E=hostOf(G.dk).filter(e=>e.id>=G.si.elo&&e.id<=G.si.ehi); add(G.prince.def,false,1); for(const d of E.slice(0,PB_COARSE?4:8)) add(d,true,-1); for(const d of G.allowed) add(d,false,1);
 PB.queue=PB.queue.filter((q,i)=>true); }
function pbTick(){ PB.tick++; pbBudget=PB_COARSE?2:3; if(!PB.queue.length||!G||G.paused) return; const t0=performance.now(), lim=PB_COARSE?2.5:4; while(PB.queue.length&&performance.now()-t0<lim&&PB.pages.length<PB_PAGES-3){ const [d,en,dir,s,aim,i]=PB.queue.shift(), key=pbKind(d)+(en?'e':'a')+(dir<0?'-':'+')+s+(aim!=null&&s!=='w'&&s!=='i'?aim:'')+'#'+i; if(!PB.F.has(key)) pbBake(key,d,en,dir,s,aim,i); } }

/* ================= battlefield ================= */
function pbField(bg,ch,W){ if(!PB.on) return; const E=pbEnvOf(ch), C=bg.ch, keep=PB.env; PB.env=E; const dk=C.dk?1:0;
 bg.sky=pbStrip(bg.sky,3,1,{a:dk?.62:.92,x:dk?.5:C.fx==='storm'?.34:ch===1?.5:.44}); bg.far=pbStrip(bg.far,2,1.2,{b:260*1.2,x:.2}); bg.mid=pbStrip(bg.mid,2,1.25,{b:200*1.25,x:.05}); const S=1.25; bg.groundTile=pbStrip(bg.groundTile,1,S,{b:S,w:bg.groundTile.width/64,x:C.fx==='storm'?1:dk?.55:.25});
 bg.pb=PB.env=E; for(const p of bg.props) pbProp(p,C); if(keep) PB.env=keep; }
const PB_STATIC={tree:1,thorn:1,bones:1,rock:1,spike:1,grave:1,hellspike:1};
function pbProp(p,C){ if(!PB_STATIC[p.k]) return; const q=p.s*1.5, w=84,h=84, c=pbCanvas(w*q,h*q), g=c.getContext('2d'); g.scale(q/p.s,q/p.s); g.translate(42*p.s,74*p.s); const o={x:0,y:0,s:p.s,k:p.k}; drawProp(g,o,C,0); p.lit=pbLit(c,q,{b:1.2}); const r=pbRun(c,c.width,c.height,{m:5,k:q}); if(r){ p.sh=pbCanvas(c.width,c.height); p.sh.getContext('2d').drawImage(r,0,0,c.width,c.height,0,0,c.width,c.height); } p.pw=w*p.s; p.phh=h*p.s; }
// grass, flames and banners: ten moments of each kind, drawn once per battlefield (v0.9.0, saves about 150 strokes a frame)
const PB_AN=10, PB_AH=130;
function pbAnimProp(g,p,C,t){ if(!PB.on) return false; const M=C.pbAn||(C.pbAn={}), q=1.6; let a=M[p.k]; if(!a){ a=M[p.k]=pbCanvas(84*q*PB_AN,PB_AH*q); const x=a.getContext('2d'); for(let i=0;i<PB_AN;i++){ x.save(); x.scale(q,q); x.beginPath(); x.rect(i*84,0,84,PB_AH); x.clip(); x.translate(i*84+42,PB_AH-16); drawProp(x,{x:0,y:0,s:1,k:p.k},C,i*.105); x.restore(); } }
 const i=Math.floor(t*9.5+p.x*.13)%PB_AN; g.drawImage(a,i*84*q,0,84*q,PB_AH*q,p.x-42*p.s,p.y-(PB_AH-16)*p.s,84*p.s,PB_AH*p.s); return true; }
const PB_DISC={};
function pbDisc(c){ let d=PB_DISC[c]; if(!d){ d=PB_DISC[c]=pbCanvas(128,40); const x=d.getContext('2d'); x.fillStyle=c; ell(x,64,20,62,17); x.fillStyle='rgba(0,0,0,.28)'; ell(x,64,20,53,13.6); } return d; }
function pbDrawProp(g,p){ if(!p.lit) return false; const ax=42*p.s, ay=74*p.s; if(p.sh){ g.save(); g.globalAlpha=.5; g.translate(p.x,p.y); g.transform(1,0,PB_SK*.8,-PB_SQ*.8,0,0); g.drawImage(p.sh,-ax,-ay,p.pw,p.phh); g.restore(); } g.drawImage(p.lit,p.x-ax,p.y-ay,p.pw,p.phh); return true; }

/* ================= dragon breath: a stream of fire that leaves the mouth, spreads and burns out ================= */
const PB_BN=20, PB_BR={};
function pbBreath(col){ if(PB_BR[col]) return PB_BR[col]; if(!pbGL()) return null; const w=440,h=300,c=pbCanvas(w*5,h*4), g=c.getContext('2d'), a=pbHex(col); for(let i=0;i<PB_BN;i++){ const t=i/(PB_BN-1), r=pbRun(null,w,h,{m:4,a:t*.95,b:Math.min(1.35,.12+t*2.9),x:t<.5?-.4:(t-.5)*2.6-.1,fc:a}); g.drawImage(r,0,0,w,h,(i%5)*w,Math.floor(i/5)*h,w,h); }
 // no hard frame edge: every frame melts away toward its far end, top and bottom
 g.globalCompositeOperation='destination-in'; { const m=pbCanvas(w*5,h*4), q=m.getContext('2d'), a1=q.createLinearGradient(0,0,w,0); a1.addColorStop(0,'#000'); a1.addColorStop(.55,'#000'); a1.addColorStop(.8,'rgba(0,0,0,.6)'); a1.addColorStop(.98,'rgba(0,0,0,0)'); const t=pbCanvas(w,h), y=t.getContext('2d'); y.fillStyle=a1; y.fillRect(0,0,w,h); const b1=y.createLinearGradient(0,0,0,h); b1.addColorStop(0,'rgba(0,0,0,0)'); b1.addColorStop(.18,'#000'); b1.addColorStop(.82,'#000'); b1.addColorStop(1,'rgba(0,0,0,0)'); y.globalCompositeOperation='destination-in'; y.fillStyle=b1; y.fillRect(0,0,w,h); for(let i=0;i<PB_BN;i++) q.drawImage(t,(i%5)*w,Math.floor(i/5)*h); g.drawImage(m,0,0); } g.globalCompositeOperation='source-over'; c.fw=w; c.fh=h; return PB_BR[col]=c; }

/* ================= priestess: a pale sun circle on the ground ================= */
function pbHealCircle(){ const K='healc'; if(SKB[K]) return SKB[K]; return skBake(K,600,600,g=>{ g.translate(300,300); g.globalCompositeOperation='lighter'; const R=276, gold='rgba(255,226,140,', ring=(r,w,a)=>{ g.strokeStyle=gold+a+')'; g.lineWidth=w; g.beginPath(); g.arc(0,0,r,0,TAU); g.stroke(); };
 let gr=g.createRadialGradient(0,0,R*.1,0,0,R*1.04); gr.addColorStop(0,'rgba(255,244,200,.30)'); gr.addColorStop(.55,'rgba(255,232,150,.12)'); gr.addColorStop(.93,'rgba(255,226,140,.26)'); gr.addColorStop(1,'rgba(255,226,140,0)'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,R*1.04,0,TAU); g.fill();
 ring(R,5,.85); ring(R-11,1.6,.8); ring(R-46,2.2,.7); ring(R*.55,2.6,.7); ring(R*.5,1.2,.6);
 for(let i=0;i<24;i++){ g.save(); g.rotate(i*TAU/24); g.translate(0,-(R-28)); g.strokeStyle=gold+'.8)'; g.lineWidth=2.4; g.lineCap='round'; g.beginPath(); const m=i%6; if(m===0){ g.arc(0,0,8,0,TAU); g.moveTo(0,-13); g.lineTo(0,13); } else if(m===1){ g.moveTo(-6,9); g.lineTo(0,-10); g.lineTo(6,9); g.moveTo(-4,2); g.lineTo(4,2); } else if(m===2){ g.moveTo(-6,-9); g.lineTo(6,-9); g.lineTo(-6,9); g.lineTo(6,9); } else if(m===3){ g.moveTo(0,-11); g.lineTo(0,11); g.moveTo(-7,-3); g.lineTo(0,-11); g.lineTo(7,-3); } else if(m===4){ g.moveTo(-6,-8); g.quadraticCurveTo(8,0,-6,8); g.moveTo(3,-8); g.lineTo(3,8); } else { g.moveTo(-7,0); g.lineTo(0,-9); g.lineTo(7,0); g.lineTo(0,9); g.closePath(); } g.stroke(); g.restore(); }
 for(let i=0;i<12;i++){ g.save(); g.rotate(i*TAU/12); g.fillStyle=gold+(i%2?'.22)':'.42)'); g.beginPath(); g.moveTo(-R*.085,-R*.55); g.lineTo(0,-R*(i%2?.72:.81)); g.lineTo(R*.085,-R*.55); g.closePath(); g.fill(); g.restore(); }
 for(let k=0;k<2;k++){ g.strokeStyle=gold+'.6)'; g.lineWidth=2.4; g.beginPath(); for(let j=0;j<=4;j++){ const a=j*TAU/4+k*TAU/8; g.lineTo(Math.cos(a)*R*.5,Math.sin(a)*R*.5); } g.stroke(); }
 for(let i=0;i<8;i++){ g.save(); g.rotate(i*TAU/8); g.fillStyle=gold+'.38)'; g.beginPath(); g.moveTo(0,-R*.1); g.quadraticCurveTo(R*.11,-R*.24,0,-R*.37); g.quadraticCurveTo(-R*.11,-R*.24,0,-R*.1); g.fill(); g.restore(); } ring(R*.1,2.4,.9);
 },[[12,.6],[3,.45]]); }
