"use strict";
/* ---------- Moteur 3D (WebGL2) ---------- */
const glc=$("gl"),gl=glc.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"high-performance"});
if(!gl){document.body.innerHTML="<p style='padding:30px'>Ce navigateur ne gère pas la 3D (WebGL2). Essaie avec une version récente de Chrome ou Safari.</p>";throw new Error("webgl2")}
function program(vs,fs){
  const p=gl.createProgram();
  for(const [t,src] of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(t);gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace("[0]","")]=gl.getUniformLocation(p,n)}
  return{p,u};
}
/* ciel commun : sert au fond ET aux reflets sur la carrosserie */
const SKY=`uniform vec3 uTop,uLow,uSunDir,uSunCol;uniform float uNight;
vec3 sky(vec3 d){
  float h=max(d.y,0.);vec3 c=mix(uLow,uTop,pow(h,.55));
  float s=max(dot(d,uSunDir),0.);c+=uSunCol*(pow(s,900.)*2.2+pow(s,12.)*.28);
  return c;
}`;
const main=program(`
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aCol;layout(location=3) in float aMat;
uniform mat4 uVP,uM;out vec3 vP,vN,vC;out float vM;
void main(){vec4 w=uM*vec4(aPos,1.);vP=w.xyz;vN=mat3(uM)*aNor;vC=aCol;vM=aMat;gl_Position=uVP*w;}`,
`in vec3 vP,vN,vC;in float vM;out vec4 o;
uniform vec3 uEye,uPaint,uRim,uFog,uHead,uHeadDir;uniform float uFogK,uTime,uWet,uFlash;uniform sampler2D uAds,uWin,uSigns;
${SKY}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  int m=int(vM+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;
  vec3 base=vC;float refl=0.,spec=0.,gloss=40.;
  if(m==1){base=uPaint;refl=.16;spec=1.;gloss=120.;}
  else if(m==2){base=vec3(.015,.025,.045);refl=.55;spec=1.3;gloss=300.;}
  else if(m==3){refl=.6;spec=1.;gloss=90.;}
  else if(m==5){base=vec3(.92);refl=.16;spec=1.;gloss=120.;}
  else if(m==6){base=uRim;refl=.45;spec=1.;gloss=80.;}
  else if(m==7){base*=.9+.2*hash(floor(vP.xz*9.));spec=uNight*.35;gloss=18.;refl=uNight*.1;}
  else if(m==8){base*=.86+.24*hash(floor(vP.xz*2.5));}
  if(m==7&&uWet>0.){float pud=smoothstep(.2,.9,sin(vP.x*.23+sin(vP.z*.17)*2.)*sin(vP.z*.29+sin(vP.x*.11)*3.)*.5+.5);base*=1.-.45*uWet;refl=uWet*(.22+.3*pud);spec=uWet*1.4;gloss=160.;}
  if(m==14){
    vec2 q=vP.xz;float t=uTime;
    vec2 gr=vec2(cos(q.x*.21+t*1.3)*.05+cos((q.x+q.y)*.53+t*2.1)*.035+cos(q.x*1.7-q.y*.9+t*3.)*.02,
                 cos(q.y*.17-t*1.1)*.05+cos((q.x-q.y)*.47+t*1.7)*.035+cos(q.y*1.9+q.x*.6-t*2.6)*.02);
    n=normalize(vec3(-gr.x,1.,-gr.y));base=vec3(.012,.15,.24);refl=.3;spec=.9;gloss=140.;
  }
  if(m==15){base=vec3(.93,.96,1.)*(.55+.45*smoothstep(.2,.9,sin(vP.x*.7+uTime*2.)*sin(vP.z*.7-uTime*1.6)*.5+.5));}
  float dif=max(dot(n,uSunDir),0.);
  vec3 amb=mix(vec3(.25,.2,.18),uTop*.5+uLow*.5,n.y*.5+.5);
  vec3 c=base*(amb*mix(.75,.6,uNight)+uSunCol*dif*mix(.85,.3,uNight));
  vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),4.);
  if(refl>0.){
    vec3 env=sky(r);if(r.y<0.)env=mix(uLow*.35,vec3(.03),min(-r.y*3.,1.));
    env+=vec3(.55)*smoothstep(.06,0.,abs(r.y-.32))*(1.-uNight*.5);
    env+=uNight*(vec3(.1,.8,1.)*smoothstep(.93,1.,sin(r.x*9.+r.z*4.))+vec3(1.,.15,.7)*smoothstep(.93,1.,sin(r.z*8.-r.x*3.)))*smoothstep(.5,0.,abs(r.y-.15))*.8;
    c=mix(c,env,clamp(refl+f*.6,0.,.9));
  }
  if(m==1||m==5||m==6)c+=base*uNight*.16;
  c+=uSunCol*spec*pow(max(dot(r,uSunDir),0.),gloss);
  if(uNight>.3){vec3 L=vP-uHead;float d=length(L);float cone=smoothstep(.82,.97,dot(L/d,uHeadDir));c+=base*vec3(1.,.93,.75)*cone*uNight*2.2/(1.+d*d*.002);}
  if(m==4)c=vC*1.25;
  if(m==9)c=vC*mix(.35,1.3,uNight);
  if(m==10){float k=mod(vC.z+floor(uTime/5.+vC.z*.37),8.);vec2 q=(vec2(mod(k,4.),floor(k/4.))+clamp(vC.xy,.004,.996))/vec2(4.,4.);c=textureGrad(uAds,q,dFdx(vC.xy)/4.,dFdy(vC.xy)/4.).rgb*(1.02+.06*sin(vP.y*14.+uTime*9.));}
  if(m==12){vec2 q=vec2((mod(vC.z,8.)+clamp(vC.x,.01,.99))/8.,.5+clamp(vC.y,.004,.996)*.5);c=textureGrad(uAds,q,dFdx(vC.xy)/vec2(8.,2.),dFdy(vC.xy)/vec2(8.,2.)).rgb*1.12;}
  if(m==11){vec3 t=texture(uWin,vC.xy).rgb;int k=int(vC.z+.5);vec3 tint=k==0?vec3(1.,.86,.62):k==1?vec3(.65,.85,1.):vec3(1.,.66,.9);c=vec3(.018,.018,.04)+t*tint;}
  if(m==13){vec4 t=texture(uSigns,vec2(clamp(vC.x,0.,1.),(floor(vC.z+.5)+clamp(vC.y,.01,.99))/5.));if(t.a<.4)discard;c=t.rgb*1.05;}
  c+=base*uFlash;
  float dist=length(uEye-vP);float fog=1.-exp(-pow(dist*uFogK,2.));
  o=vec4(mix(c,uFog,(m==4||m>=10)?fog*.45:fog),1.);
}`);
const skyProg=program(`
out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p*2.-1.;gl_Position=vec4(vUv,.99999,1.);}`,
`in vec2 vUv;out vec4 o;uniform vec3 uF,uR,uU,uFog;uniform vec2 uTan,uShift;uniform float uTime;
${SKY}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vUv-uShift;vec3 d=normalize(uF+uR*p.x*uTan.x+uU*p.y*uTan.y);
  vec3 c=sky(d);
  if(d.y>0.){
    vec2 q=d.xz/(d.y+.12)*1.4+uTime*.008;float n=noise(q)*.55+noise(q*2.7)*.3+noise(q*6.1)*.15;
    c=mix(c,mix(uLow,vec3(1.),.45)*(1.-uNight*.75),smoothstep(.52,.85,n)*smoothstep(0.,.18,d.y)*.75);
    vec2 s=floor(vec2(atan(d.x,d.z)*220.,d.y*260.));c+=vec3(step(.9975,hash(s)))*uNight*smoothstep(.05,.3,d.y);
  }
  o=vec4(mix(c,uFog,smoothstep(.06,-.01,d.y)),1.);
}`);
const fx=program(`
layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUv;layout(location=2) in vec4 aCol;uniform mat4 uVP;out vec2 vUv;out vec4 vC;
void main(){vUv=aUv;vC=aCol;gl_Position=uVP*vec4(aPos,1.);}`,
`in vec2 vUv;in vec4 vC;out vec4 o;void main(){float a=smoothstep(1.,0.,length(vUv));o=vec4(vC.rgb,vC.a*a*a);}`);
const post=program(`
out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
`in vec2 vUv;out vec4 o;uniform sampler2D uTex,uBloom;uniform vec2 uStep;uniform int uMode;uniform float uBoost;
void main(){
  if(uMode==0){vec3 c=texture(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.72,1.,l),1.);return;}
  if(uMode==1){vec3 c=texture(uTex,vUv).rgb*.227;for(int i=1;i<5;i++){float w=i==1?.195:i==2?.122:i==3?.054:.016;c+=(texture(uTex,vUv+uStep*float(i)).rgb+texture(uTex,vUv-uStep*float(i)).rgb)*w;}o=vec4(c,1.);return;}
  vec2 d=vUv-.5;vec3 c=texture(uTex,vUv).rgb;
  if(uBoost>0.){float k=uBoost*dot(d,d)*.05;for(int i=1;i<6;i++)c+=texture(uTex,vUv-d*k*float(i)).rgb;c/=6.;}
  c+=texture(uBloom,vUv).rgb*.75;
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12);c=(c-.5)*1.06+.5;
  o=vec4(c*(1.-dot(d,d)*.55),1.);
}`);

/* si la carte graphique lâche : retour aux graphismes automatiques */
glc.addEventListener("webglcontextlost",e=>{e.preventDefault();try{const d=JSON.parse(localStorage.getItem("moxdrive"))||{};d.set={...d.set,quality:"auto"};localStorage.setItem("moxdrive",JSON.stringify(d))}catch(x){}setTimeout(()=>location.reload(),600)});

/* matrices */
function perspective(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function lookAt(e,t){const f=norm(sub(t,e)),r=norm(cross(f,[0,1,0])),u=cross(r,f);
  return{f,r,u,m:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1])}}
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
/* placement d'un objet : position, cap (yaw), pente (pitch) ; l'avant de l'objet est +z */
function place(p,yaw,pitch=0,s=1){const c=Math.cos(yaw),n=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  return new Float32Array([c*s,0,-n*s,0, -n*sp*s,cp*s,-c*sp*s,0, n*cp*s,sp*s,c*cp*s,0, p[0],p[1],p[2],1])}
const IDENT=place([0,0,0],0);

/* construction de maillages */
class Builder{
  constructor(){this.v=[]}
  vert(p,n,c,m){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m)}
  tri(a,b,d,c,m){const n=norm(cross(sub(b,a),sub(d,a)));this.vert(a,n,c,m);this.vert(b,n,c,m);this.vert(d,n,c,m)}
  quad(a,b,d,e,c,m=0){this.tri(a,b,d,c,m);this.tri(a,d,e,c,m)}
  box(x,y,z,w,h,d,c,m=0,yaw=0){const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const p=(i,j,k)=>{const lx=i*w/2,lz=k*d/2;return[x+lx*cs+lz*sn,y+j*h/2,z-lx*sn+lz*cs]};
    this.quad(p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1),c,m);this.quad(p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1),c,m);
    this.quad(p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1),c,m);this.quad(p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1),c,m);
    this.quad(p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1),c,m)}
  cone(x,y,z,r0,r1,h,n,c,m=0){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(t,r,yy)=>[x+Math.cos(t)*r,yy,z+Math.sin(t)*r];
    this.quad(p(a,r0,y),p(b,r0,y),p(b,r1,y+h),p(a,r1,y+h),c,m)}}
  mesh(){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,3,24],[3,1,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});
    return{vao,b,n:this.v.length/10}}
}
function freeMesh(m){gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.b)}
function drawMesh(m,mat){if(hdList){hdList.push([m,mat,curPaint,curRim]);return}gl.uniformMatrix4fv(main.u.uM,false,mat);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}

/* halos, ombres */
const fxVao=gl.createVertexArray(),fxBuf=gl.createBuffer();
gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);
[[0,3,0],[1,2,12],[2,4,20]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
let glows=[],shades=[];
function quadFx(list,c,ax,ay,col,a){for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])list.push(c[0]+ax[0]*u+ay[0]*v,c[1]+ax[1]*u+ay[1]*v,c[2]+ax[2]*u+ay[2]*v,u,v,col[0],col[1],col[2],a)}
function flushFx(list,vp){if(!list.length)return;gl.useProgram(fx.p);gl.uniformMatrix4fv(fx.u.uVP,false,vp);gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(list),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,list.length/9)}

/* cibles de rendu : antialiasing + bloom */
let fb=null;
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}}
function setSize(w,h){
  if(fb&&fb.w===w&&fb.h===h)return;
  if(fb){for(const x of[fb.res,fb.a,fb.b]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}gl.deleteFramebuffer(fb.ms);fb.rb.forEach(r=>gl.deleteRenderbuffer(r))}
  glc.width=w;glc.height=h;
  const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),ms=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h);
  gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
  const q=Math.min(480,w>>2);
  fb={w,h,ms,rb:[c,d],res:target(w,h),a:target(q,q*h/w|0),b:target(q,q*h/w|0)};
}
function postProcess(boost){
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb.res.f);gl.blitFramebuffer(0,0,fb.w,fb.h,0,0,fb.w,fb.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.useProgram(post.p);gl.bindVertexArray(null);gl.uniform1i(post.u.uTex,0);gl.uniform1i(post.u.uBloom,1);
  const pass=(src,dst,mode,sx=0,sy=0)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:fb.w,dst?dst.h:fb.h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(post.u.uMode,mode);gl.uniform2f(post.u.uStep,sx,sy);gl.drawArrays(gl.TRIANGLES,0,3)};
  pass(fb.res,fb.a,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
  for(const k of[1,2.2]){pass(fb.a,fb.b,1,k/fb.a.w,0);pass(fb.b,fb.a,1,0,k/fb.a.h)}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fb.a.t);gl.uniform1f(post.u.uBoost,boost);pass(fb.res,null,2);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
}
