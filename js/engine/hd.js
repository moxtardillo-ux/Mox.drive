"use strict";
/* ---------- Rendu HD (PC) : ombres douces, réflexion planaire, occlusion, brouillard volumétrique, flou, bloom, ACES ---------- */
let hdList=null,curPaint=[1,0,0],curRim=[.8,.8,.8];
const HD_OK=!!gl.getExtension("EXT_color_buffer_float");
const NOISE=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.13)*.3+vn(p*4.37)*.2;}`;
const SHADOW=`
uniform highp sampler2DShadow uShadow;uniform mat4 uLightVP;
float shadowAt(vec3 p,float bias,float rad,int n){
  vec4 l=uLightVP*vec4(p,1.);vec3 q=l.xyz/l.w*.5+.5;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
  float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.2832,s=0.;
  for(int i=0;i<n;i++){float r=sqrt((float(i)+.5)/float(n))*rad,t=a+float(i)*2.39996;
    s+=texture(uShadow,vec3(q.xy+vec2(cos(t),sin(t))*r/2048.,q.z-bias));}
  return s/float(n);
}`;
const hdMain=program(`
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aCol;layout(location=3) in float aMat;
uniform mat4 uVP,uM;out vec3 vP,vN,vC,vL;out float vM;
void main(){vec4 w=uM*vec4(aPos,1.);vP=w.xyz;vL=aPos;vN=mat3(uM)*aNor;vC=aCol;vM=aMat;gl_Position=uVP*w;}`,
`in vec3 vP,vN,vC,vL;in float vM;out vec4 o;
uniform vec3 uEye,uPaint,uRim;uniform float uTime;uniform int uMirror,uRefOn;uniform vec2 uRes;uniform sampler2D uRefl,uSigns;
${SKY}${NOISE}${SHADOW}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){
  if(uMirror==1&&vP.y<.09)discard;
  int m=int(vM+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;
  float dist=length(uEye-vP),near=1.-smoothstep(25.,110.,dist);
  vec3 base=vC;float rough=.75,metal=0.,coat=0.,mirror=0.,bump=0.;vec3 bp=vP*3.;
  if(m==1||m==5){base=m==1?uPaint:vec3(.9);rough=.38;metal=.35;coat=1.;}
  else if(m==2){base=vec3(.02,.05,.09);rough=.05;metal=.85;}
  else if(m==3){rough=.28;metal=.8;}
  else if(m==6){base=uRim;rough=.22;metal=.9;}
  else if(m==7){float g=fbm(vP*9.),wet=smoothstep(.52,.72,fbm(vec3(vP.x*.11,0.,vP.z*.07)));
    base*=.75+.5*g;rough=mix(.82+.15*g,.07,wet);mirror=.06+.5*wet;bump=.55*(1.-wet);bp=vP*14.;}
  else if(m==8){float g=fbm(vP*2.2);base*=.84+.3*g;rough=.9;bump=.3;bp=vP*5.+vec3(0.,0.,sin(vP.x*1.7+fbm(vP*.4)*6.)*.4);}
  else if(m==0){float g=fbm(vP*1.3);base*=.9+.2*g;rough=.6+.3*g;bump=.12;bp=vP*7.;}
  if(m==14){
    vec2 q=vP.xz;float t=uTime;
    vec2 gr=vec2(cos(q.x*.21+t*1.3)*.05+cos((q.x+q.y)*.53+t*2.1)*.035,cos(q.y*.17-t*1.1)*.05+cos((q.x-q.y)*.47+t*1.7)*.035);
    gr+=(vec2(fbm(vec3(q*.55,t*.6)),fbm(vec3(q*.55+19.,t*.6)))-.5)*.22*(1.-smoothstep(60.,500.,dist));
    n=normalize(vec3(-gr.x,1.,-gr.y));base=vec3(.015,.17,.24);rough=.09;metal=0.;mirror=.55;
  }
  if(m==15)base=vec3(.93,.96,1.)*(.55+.45*fbm(vec3(vP.xz*.8,uTime)));
  /* carte de relief : la normale suit la pente d'un bruit */
  if(bump>0.&&near>0.){float e=.35,h=vn(bp);vec3 g=(vec3(vn(bp+vec3(e,0,0)),vn(bp+vec3(0,e,0)),vn(bp+vec3(0,0,e)))-h)/e;
    n=normalize(n-(g-n*dot(g,n))*bump*near);}
  vec3 alb=lin(base),sun=lin(uSunCol)*3.6;
  float ndl=max(dot(n,uSunDir),0.),ndv=max(dot(n,v),1e-3);
  float sh=ndl>0.?shadowAt(vP+normalize(vN)*.08,.0006,3.5,uMirror==1?4:14):0.;
  /* lumière du ciel + rebond du sol */
  vec3 amb=mix(lin(vec3(.45,.3,.22)),lin(mix(uTop,uLow,.4)),n.y*.5+.5)*.85;
  float contact=(m==0||m==2)?mix(.55,1.,smoothstep(0.,3.5,vP.y)):1.;
  vec3 c=alb*(1.-metal*.6)*(amb*contact+sun*ndl*sh/3.1416*1.6);
  vec3 H=normalize(uSunDir+v);float nh=max(dot(n,H),0.),a2=pow(rough,4.),d=nh*nh*(a2-1.)+1.;
  vec3 F0=mix(vec3(.04),alb,metal),F=F0+(1.-F0)*pow(1.-max(dot(H,v),0.),5.);
  c+=sun*F*min(a2/(3.1416*d*d+1e-6),40.)*ndl*sh*.25;
  vec3 r=reflect(-v,n),env=lin(sky(r));if(r.y<0.)env=mix(lin(uLow)*.3,vec3(.02),min(-r.y*3.,1.));
  vec3 Fv=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-ndv,5.);
  c+=env*Fv*(1.-rough*.85);
  if(coat>0.){ /* vernis : seconde couche lisse au-dessus de la peinture, avec paillettes */
    float fc=.04+.96*pow(1.-ndv,5.),cd=nh*nh*(.0001-1.)+1.;
    c=c*(1.-fc*.7)+env*(fc+.06)+sun*min(.0001/(3.1416*cd*cd),60.)*ndl*sh*.12;
    c+=alb*sun*step(.985,h13(floor(vL*260.)))*pow(nh,30.)*sh*near*1.5;}
  if(mirror>0.&&uMirror==0&&uRefOn==1&&abs(vP.y)<1.5){vec2 uv=gl_FragCoord.xy/uRes+n.xz*(m==14?.09:.015);
    float lod=m==14?1.2:rough*5.;vec3 rf=textureLod(uRefl,clamp(uv,.002,.998),lod).rgb;
    float fr=.04+.96*pow(1.-ndv,4.);c=mix(c,rf,clamp(mirror*(.25+fr),0.,.85));}
  if(m==4)c=lin(vC)*5.;
  if(m==9)c=lin(vC)*mix(1.,3.,uNight);
  if(m==13){vec4 t=texture(uSigns,vec2(clamp(vC.x,0.,1.),(floor(vC.z+.5)+clamp(vC.y,.01,.99))/5.));if(t.a<.4)discard;c=lin(t.rgb)*2.;}
  o=vec4(c,1.);
}`);
const hdShadow=program(`layout(location=0) in vec3 aPos;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aPos,1.);}`,`out vec4 o;void main(){o=vec4(1.);}`);
const FULL=`out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const hdSky=program(`out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p*2.-1.;gl_Position=vec4(vUv,.99999,1.);}`,
`in vec2 vUv;out vec4 o;uniform vec3 uF,uR,uU;uniform vec2 uTan;uniform float uTime;
${SKY}${NOISE}
void main(){
  vec3 d=normalize(uF+uR*vUv.x*uTan.x+uU*vUv.y*uTan.y),c=sky(d);
  if(d.y>0.){vec2 q=d.xz/(d.y+.12)*1.3+uTime*.006;float n=fbm(vec3(q*1.6,0.))*.65+fbm(vec3(q*5.,3.))*.35;
    vec3 cl=mix(uLow*1.05,vec3(1.,.86,.8),smoothstep(0.,.4,d.y))+uSunCol*pow(max(dot(d,uSunDir),0.),6.)*.3;
    c=mix(c,cl,smoothstep(.48,.78,n)*smoothstep(0.,.14,d.y)*.8);}
  c=pow(max(c,0.),vec3(2.2))*1.15;c+=vec3(1.,.75,.45)*smoothstep(.9994,.9997,dot(d,uSunDir))*9.;
  o=vec4(c,1.);
}`);
/* composition : occlusion ambiante, brouillard volumétrique, flou de mouvement */
const hdComp=program(FULL,`in vec2 vUv;out vec4 o;
uniform sampler2D uColor,uDepth;uniform mat4 uInv,uPrev,uVP;uniform vec3 uEye,uSunDir,uSunCol,uFog;uniform float uBlur;
${SHADOW}
vec3 world(vec2 uv){float z=texture(uDepth,uv).r;vec4 p=uInv*vec4(vec3(uv,z)*2.-1.,1.);return p.xyz/p.w;}
void main(){
  float z=texture(uDepth,vUv).r;vec3 p=world(vUv),ray=p-uEye;float dist=length(ray);vec3 dir=ray/dist;
  float jit=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
  vec3 c=texture(uColor,vUv).rgb;
  vec4 pv=uPrev*vec4(p,1.);vec2 vel=(vUv-(pv.xy/pv.w*.5+.5))*uBlur*smoothstep(9.,18.,dist);
  float l=length(vel);if(l>.035)vel*=.035/l;
  if(l>.001&&pv.w>0.){for(int i=1;i<8;i++)c+=texture(uColor,vUv-vel*(float(i)+jit)/8.).rgb;c/=8.;}
  if(z<.99999&&dist<160.){
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,dir)>0.)n=-n;float occ=0.;
    for(int i=0;i<16;i++){float a=jit*6.2832+float(i)*2.39996,r=(float(i)+.5)/16.;
      vec2 off=vec2(cos(a),sin(a)*1.777)*r*min(.08,1.1/dist);
      vec3 d=world(vUv+off)-p;float ld=length(d);occ+=max(dot(n,d/(ld+1e-4))-.12,0.)*(1.-smoothstep(.6,2.6,ld));}
    c*=mix(1.,clamp(1.-occ/16.*2.6,0.,1.),.85*(1.-smoothstep(90.,160.,dist)));
  }
  /* brouillard volumétrique : rayons de soleil découpés par les ombres */
  float far=min(dist,260.),step_=far/28.,tr=1.;vec3 ins=vec3(0.);
  float mu=max(dot(dir,uSunDir),0.),phase=.25+1.6*pow(mu,8.);
  vec3 amb=pow(uFog,vec3(2.2))*.55,sc=pow(uSunCol,vec3(2.2))*phase;
  for(int i=0;i<28;i++){vec3 q=uEye+dir*(float(i)+jit)*step_;float dens=.0022*exp(-max(q.y,0.)/16.),t=exp(-dens*step_);
    ins+=tr*(1.-t)*(amb+sc*shadowAt(q,.001,0.,1));tr*=t;}
  if(z<.99999){float haze=1.-exp(-pow(dist*.0007,2.));c=mix(c,pow(uFog,vec3(2.2)),haze);}
  o=vec4(c*tr+ins,1.);
}`);
const hdBloom=program(FULL,`in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uStep;uniform int uMode;
void main(){
  if(uMode==0){vec3 c=texture(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*max(l-1.1,0.)/max(l,1e-3),1.);return;}
  vec3 c=texture(uTex,vUv).rgb*.227;for(int i=1;i<5;i++){float w=i==1?.195:i==2?.122:i==3?.054:.016;c+=(texture(uTex,vUv+uStep*float(i)).rgb+texture(uTex,vUv-uStep*float(i)).rgb)*w;}o=vec4(c,1.);
}`);
const hdFinal=program(FULL,`in vec2 vUv;out vec4 o;uniform sampler2D uTex,uB1,uB2;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uTex,vUv).rgb+texture(uB1,vUv).rgb*.35+texture(uB2,vUv).rgb*.55;vec2 d=vUv-.5;
  c=pow(aces(c*.82*(1.-dot(d,d)*.45)),vec3(1./2.2));
  c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;o=vec4(c,1.);}`);

function inverse(m){const o=new Float32Array(16),a=[];for(let r=0;r<4;r++){a[r]=[m[r],m[4+r],m[8+r],m[12+r],0,0,0,0];a[r][4+r]=1}
  for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];for(let k=0;k<8;k++)a[c][k]/=d;
    for(let r=0;r<4;r++)if(r!==c){const f=a[r][c];for(let k=0;k<8;k++)a[r][k]-=f*a[c][k]}}
  for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][4+c];return o}
let hd=null,prevVP=null;
function hdTex(w,h,int,fmt,type,filter,mip){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t}
function hdTarget(w,h,depth,mip){const f=gl.createFramebuffer(),t=hdTex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR,mip);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  const o={f,t,w,h,rb:[]};
  if(depth==="tex"){o.d=hdTex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.d,0)}
  else if(depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);o.rb.push(r)}
  return o}
function hdSize(w,h){
  if(hd&&hd.w===w&&hd.h===h)return;
  if(hd){for(const x of[hd.res,hd.out,hd.refl,...hd.bl]){gl.deleteFramebuffer(x.f);gl.deleteTexture(x.t);x.d&&gl.deleteTexture(x.d);x.rb.forEach(r=>gl.deleteRenderbuffer(r))}
    gl.deleteFramebuffer(hd.ms);hd.rb.forEach(r=>gl.deleteRenderbuffer(r));gl.deleteFramebuffer(hd.sf);gl.deleteTexture(hd.st)}
  const s=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),ms=gl.createFramebuffer(),rb=[gl.createRenderbuffer(),gl.createRenderbuffer()];
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms);
  [[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([fm,at_],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,rb[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,fm,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at_,gl.RENDERBUFFER,rb[i])});
  const st=hdTex(2048,2048,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.LINEAR),sf=gl.createFramebuffer();
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);
  const q=w>>2,qh=h>>2;
  hd={w,h,ms,rb,st,sf,res:hdTarget(w,h,"tex"),out:hdTarget(w,h),refl:hdTarget(w>>1,h>>1,true,true),bl:[hdTarget(q,qh),hdTarget(q,qh),hdTarget(q>>1,qh>>1),hdTarget(q>>1,qh>>1)]};
  prevVP=null;
}
const bindTex=(unit,t)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)};
function renderHD(cam,env,scene,focus,motion,reflect=true){
  renderSize();hdSize(fb.w,fb.h);glows=[];shades=[];
  const V=lookAt(cam.eye,cam.at),proj=perspective(cam.fov,16/9,.35,4500),vp=mul(proj,V.m);Object.assign(cam,{r:V.r,u:V.u});
  /* la scène est d'abord notée, puis dessinée trois fois : ombres, reflet, image */
  const list=hdList=[];scene();hdList=null;
  const draw=prog=>{for(const [m,M,paint,rim] of list){gl.uniformMatrix4fv(prog.u.uM,false,M);if(prog.u.uPaint){gl.uniform3fv(prog.u.uPaint,paint);gl.uniform3fv(prog.u.uRim,rim)}gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}};
  /* 1. ombres */
  const L=env.sunDir,fwd=[V.f[0],0,V.f[2]],c0=add(focus,fwd,45),lv=lookAt(add(c0,L,300),c0),E=90,texel=E*2/2048;
  const ox=dot(lv.r,c0),oy=dot(lv.u,c0),o=new Float32Array([1/E,0,0,0, 0,1/E,0,0, 0,0,-2/600,0, (ox%texel)/E,(oy%texel)/E,-1,1]),lvp=mul(o,lv.m);
  for(let i=5;i<9;i++)bindTex(i,null);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,hd.sf);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(hdShadow.p);gl.uniformMatrix4fv(hdShadow.u.uVP,false,lvp);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);draw(hdShadow);gl.disable(gl.POLYGON_OFFSET_FILL);
  const time=performance.now()/1000,tan=Math.tan(cam.fov/2);
  const common=u=>{gl.uniform3fv(u.uTop,env.top);gl.uniform3fv(u.uLow,env.low);gl.uniform3fv(u.uSunDir,env.sunDir);gl.uniform3fv(u.uSunCol,env.sunCol);gl.uniform1f(u.uNight,env.night)};
  const view=(target,mirror)=>{
    const flip=mirror?a=>[a[0],-a[1],a[2]]:a=>a;
    gl.bindFramebuffer(gl.FRAMEBUFFER,target.f||target);const w=target.w||hd.w,h=target.h||hd.h;gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(hdSky.p);common(hdSky.u);gl.uniform3fv(hdSky.u.uF,flip(V.f));gl.uniform3fv(hdSky.u.uR,flip(V.r));gl.uniform3fv(hdSky.u.uU,flip(V.u));gl.uniform2f(hdSky.u.uTan,tan*16/9,tan);gl.uniform1f(hdSky.u.uTime,time);
    gl.bindVertexArray(null);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
    const M=mirror?mul(vp,new Float32Array([1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1])):vp;
    gl.useProgram(hdMain.p);common(hdMain.u);gl.uniformMatrix4fv(hdMain.u.uVP,false,M);gl.uniformMatrix4fv(hdMain.u.uLightVP,false,lvp);
    gl.uniform3fv(hdMain.u.uEye,mirror?flip(cam.eye):cam.eye);gl.uniform1f(hdMain.u.uTime,time);gl.uniform1i(hdMain.u.uMirror,mirror?1:0);gl.uniform1i(hdMain.u.uRefOn,reflect?1:0);gl.uniform2f(hdMain.u.uRes,w,h);
    gl.uniform1i(hdMain.u.uShadow,5);gl.uniform1i(hdMain.u.uRefl,6);gl.uniform1i(hdMain.u.uSigns,4);
    bindTex(5,hd.st);bindTex(6,mirror?null:hd.refl.t);draw(hdMain);
    return M;
  };
  /* 2. reflet planaire */
  if(reflect){view(hd.refl,true);bindTex(6,hd.refl.t);gl.generateMipmap(gl.TEXTURE_2D)}
  /* 3. image */
  view(hd.ms,false);
  gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);flushFx(shades,vp);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);flushFx(glows,vp);
  gl.disable(gl.BLEND);gl.depthMask(true);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,hd.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hd.res.f);gl.blitFramebuffer(0,0,hd.w,hd.h,0,0,hd.w,hd.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  /* 4. effets sur l'image */
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
  const full=(dst)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:fb.w,dst?dst.h:fb.h);gl.drawArrays(gl.TRIANGLES,0,3)};
  gl.useProgram(hdComp.p);const u=hdComp.u;
  bindTex(6,hd.res.t);bindTex(7,hd.res.d);bindTex(5,hd.st);gl.uniform1i(u.uColor,6);gl.uniform1i(u.uDepth,7);gl.uniform1i(u.uShadow,5);
  gl.uniformMatrix4fv(u.uInv,false,inverse(vp));gl.uniformMatrix4fv(u.uPrev,false,prevVP||vp);gl.uniformMatrix4fv(u.uLightVP,false,lvp);
  gl.uniform3fv(u.uEye,cam.eye);gl.uniform3fv(u.uSunDir,env.sunDir);gl.uniform3fv(u.uSunCol,env.sunCol);gl.uniform3fv(u.uFog,env.fog);gl.uniform1f(u.uBlur,motion);
  full(hd.out);prevVP=vp;
  gl.useProgram(hdBloom.p);gl.uniform1i(hdBloom.u.uTex,6);
  const blur=(src,dst,mode,x,y)=>{bindTex(6,src.t);gl.uniform1i(hdBloom.u.uMode,mode);gl.uniform2f(hdBloom.u.uStep,x,y);full(dst)};
  const [a,b,c,d]=hd.bl;
  blur(hd.out,a,0,0,0);blur(a,b,1,1.2/a.w,0);blur(b,a,1,0,1.2/a.h);blur(a,c,1,2/a.w,0);blur(c,d,1,0,2/c.h);
  gl.useProgram(hdFinal.p);bindTex(6,hd.out.t);bindTex(7,a.t);bindTex(8,d.t);gl.uniform1i(hdFinal.u.uTex,6);gl.uniform1i(hdFinal.u.uB1,7);gl.uniform1i(hdFinal.u.uB2,8);full(null);
  for(let i=5;i<9;i++)bindTex(i,null);gl.activeTexture(gl.TEXTURE0);
}
