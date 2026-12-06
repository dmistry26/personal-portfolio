/* WebGL water shader: refraction, caustics and shadows (falls back to plain canvas). */
'use strict';

/* ---------------- WebGL water ---------------- */
const VS = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform sampler2D uFloor,uFish,uShadow,uRip;
uniform vec2 uRes,uShTex,uRipS;
uniform float uT,uFade;
uniform vec4 uRing,uText;
uniform float uTextK;
float caus(vec2 p,float t){
  vec2 i=p;float c=1.;float inten=.005;
  for(int n=0;n<5;n++){
    float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));
  }
  c/=5.;c=1.17-pow(c,1.4);
  return pow(abs(c),8.);
}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){s+=a*noise(p);p=m*p;a*=.5;}return s;}
float wave(vec2 p,float t){return fbm(p+vec2(t*.33,t*.21))+fbm(p*1.7-vec2(t*.27,-t*.3))*.5;}
vec2 amb(vec2 px,float t){
  vec2 p=px/170.;float e=.05;float h=wave(p,t);
  return vec2(wave(p+vec2(e,0.),t)-h,wave(p+vec2(0.,e),t)-h)/e*.075;
}
float shadowAt(vec2 uv){
  vec2 e=uShTex*1.7;float s=texture2D(uShadow,uv).a*.2;
  s+=texture2D(uShadow,uv+vec2(e.x,0.)).a*.1;s+=texture2D(uShadow,uv-vec2(e.x,0.)).a*.1;
  s+=texture2D(uShadow,uv+vec2(0.,e.y)).a*.1;s+=texture2D(uShadow,uv-vec2(0.,e.y)).a*.1;
  s+=texture2D(uShadow,uv+e).a*.1;s+=texture2D(uShadow,uv-e).a*.1;
  s+=texture2D(uShadow,uv+vec2(e.x,-e.y)).a*.1;s+=texture2D(uShadow,uv+vec2(-e.x,e.y)).a*.1;
  return s;
}
void main(){
  vec2 px=v*uRes;
  vec4 r=texture2D(uRip,v*uRipS);
  vec2 n=(r.rg-.5)*2.;
  n+=amb(px,uT);
  if(uRing.w>0.){
    vec2 d=px-uRing.xy;float dist=length(d);float x=dist-uRing.z;
    n+=d/(dist+1.)*exp(-x*x/9800.)*sin(x*.055)*uRing.w;
  }
  // depth: shallow at the banks, deeper toward the middle
  float edge=min(min(px.x,uRes.x-px.x),min(px.y,uRes.y-px.y))/min(uRes.x,uRes.y);
  float dep=smoothstep(.0,.42,edge)*(.7+.45*fbm(px/520.+3.));
  vec2 off=n*24./uRes*(.75+dep*.5);
  vec3 fl;
  fl.r=texture2D(uFloor,v+off*1.1).r;
  fl.g=texture2D(uFloor,v+off).g;
  fl.b=texture2D(uFloor,v+off*.9).b;
  // two layers of sunlight caustics with a rainbow fringe
  float t=uT*.42+23.;
  vec2 c1=mod((px/430.+n*.07)*6.2831,6.2831)-250.;
  vec2 c2=mod((px/250.+n*.05+vec2(.37,.11))*6.2831,6.2831)-250.;
  vec3 ca=vec3(caus(c1+vec2(.04,.018),t),caus(c1,t),caus(c1-vec2(.04,.018),t));
  ca=clamp(ca,0.,1.6)*.75+clamp(caus(c2,t*1.25+7.),0.,1.4)*.38;
  float cm=.7+.3*fbm(px/380.+vec2(uT*.05,-uT*.04));
  vec2 tc=(uText.xy+uText.zw)*.5,th=(uText.zw-uText.xy)*.5;
  vec2 tq=abs(px-tc)-th+60.;
  float td=length(max(tq,0.))+min(max(tq.x,tq.y),0.)-60.;
  float tm=(1.-smoothstep(-30.,170.,td))*uTextK;
  ca*=1.-tm*.55;
  float sh=shadowAt(v+off*.55);
  // water absorbs red first: deeper water reads bluer and softer
  fl*=mix(vec3(1.04,1.03,1.),vec3(.6,.86,.93),dep*.8);
  fl=mix(fl,vec3(.22,.52,.58),dep*.1);
  fl*=1.-sh*.42;
  fl+=ca*vec3(1.,.97,.86)*.62*cm*(1.-sh*.85)*mix(1.,.6,dep);
  vec4 fi=texture2D(uFish,v+off*.38);
  vec3 fc=fi.rgb+ca*.13*fi.a*cm;
  fc=mix(fc,vec3(.52,.77,.77)*fi.a,.05);
  vec3 col=fl*(1.-fi.a)+fc;
  col=mix(col,vec3(.62,.86,.84),.04);
  col*=mix(vec3(1.),vec3(.58,.72,.79),tm*.85);
  col=mix(col,vec3(.08,.28,.34),tm*.16);
  // surface light
  vec2 Ld=normalize(vec2(-.6,-.8));
  float lit=dot(n,Ld);
  col*=1.+lit*.13;
  col+=pow(max(0.,lit),2.2)*.24;
  vec2 sq=(v-vec2(.3,.18))*vec2(uRes.x/uRes.y,1.)+n*.07;
  col+=vec3(1.,.98,.92)*exp(-dot(sq,sq)*7.)*.08;
  float gl=smoothstep(.06,.22,lit)*pow(noise(px/4.5+n*9.+vec2(uT*.7,-uT*.5)),14.)*2.2;
  col+=vec3(1.,.99,.94)*gl;
  col+=vec3(.9,.97,1.)*.04;
  col=pow(col,vec3(.94));
  vec2 q=v-.5;col*=1.-dot(q,q)*.3;
  col=mix(vec3(.86,.95,.93),col,uFade);
  gl_FragColor=vec4(col,1.);
}`;
let gl = null, U = {}, TX = {}, wx2 = null;
function makeGL() {
  try { gl = gc.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false }); } catch (e) { gl = null; }
  if (!gl) return false;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return false;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  ['uFloor', 'uFish', 'uShadow', 'uRip', 'uRes', 'uShTex', 'uRipS', 'uT', 'uFade', 'uRing', 'uText', 'uTextK'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  ['floor', 'fish', 'shadow', 'rip'].forEach((n, i) => {
    TX[n] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, TX[n]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U['u' + n[0].toUpperCase() + n.slice(1)], i);
  });
  return true;
}
if (!makeGL()) {
  gl = null;
  const c2 = document.createElement('canvas'); c2.id = 'water'; c2.className = 'layer'; gc.replaceWith(c2); gc = c2;
  wx2 = gc.getContext('2d');
}
