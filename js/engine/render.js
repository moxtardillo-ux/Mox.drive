"use strict";
/* ---------- Rendu ---------- */
let stageK=1,perf=1;
function renderSize(){
  const q=save.set.quality,dpr=devicePixelRatio||1;
  let w=W*stageK*dpr;
  if(q==="auto")w=Math.min(w,1600)*perf;else if(q==="4K")w=(navigator.deviceMemory||8)<=4?2560:3840;else w=Math.min(w,2880);
  w=Math.min(Math.round(w),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));setSize(w,Math.round(w*9/16));
}
function render(cam,env,scene,boost=0){
  renderSize();glows=[];shades=[];
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb.ms);gl.viewport(0,0,fb.w,fb.h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  const V=lookAt(cam.eye,cam.at),proj=perspective(cam.fov,16/9,.35,4500);
  proj[8]=-(cam.shift||0);
  if(cam.roll){const c=Math.cos(cam.roll),s=Math.sin(cam.roll);const Rz=new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);V.m=mul(Rz,V.m)}
  const vp=mul(proj,V.m);Object.assign(cam,{r:V.r,u:V.u});
  const common=u=>{gl.uniform3fv(u.uTop,env.top);gl.uniform3fv(u.uLow,env.low);gl.uniform3fv(u.uSunDir,env.sunDir);gl.uniform3fv(u.uSunCol,env.sunCol);gl.uniform1f(u.uNight,env.night)};
  const tan=Math.tan(cam.fov/2);
  gl.useProgram(skyProg.p);common(skyProg.u);gl.uniform3fv(skyProg.u.uFog,env.fog);gl.uniform3fv(skyProg.u.uF,V.f);gl.uniform3fv(skyProg.u.uR,V.r);gl.uniform3fv(skyProg.u.uU,V.u);
  gl.uniform2f(skyProg.u.uTan,tan*16/9,tan);gl.uniform2f(skyProg.u.uShift,cam.shift||0,0);gl.uniform1f(skyProg.u.uTime,performance.now()/1000);
  gl.bindVertexArray(null);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
  gl.useProgram(main.p);common(main.u);gl.uniformMatrix4fv(main.u.uVP,false,vp);gl.uniform3fv(main.u.uEye,cam.eye);gl.uniform3fv(main.u.uFog,env.fog);gl.uniform1f(main.u.uFogK,env.fogK);gl.uniform1f(main.u.uWet,env.wet||0);gl.uniform1f(main.u.uFlash,env.flash||0);
  gl.uniform1f(main.u.uTime,performance.now()/1000);gl.uniform3fv(main.u.uHead,cam.head||[0,-99,0]);gl.uniform3fv(main.u.uHeadDir,cam.headDir||[0,0,1]);
  scene();
  gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);flushFx(shades,vp);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);flushFx(glows,vp);
  gl.disable(gl.BLEND);gl.depthMask(true);postProcess(boost);
}
const skids=[];
function skid(p,yaw,m){const r=[-Math.cos(yaw),0,Math.sin(yaw)],f=[Math.sin(yaw),0,Math.cos(yaw)];
  for(const w of m.wheels)if(!w.front)skids.push({p:add(add(add(p,r,w.x*.92),f,w.z),[0,1,0],.025),r,f,t:performance.now()});
  while(skids.length>500)skids.shift()}
function drawSkids(){const now=performance.now();for(const s of skids){const a=1-(now-s.t)/6000;if(a<=0)continue;
  for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])shades.push(s.p[0]+s.r[0]*u*.17+s.f[0]*v*.75,s.p[1],s.p[2]+s.r[2]*u*.17+s.f[2]*v*.75,u*.45,0,.01,.01,.01,a*.8)}}
/* halos des projecteurs, lampadaires, néons */
function lightFx(cam,x,z){
  const near=(p,d)=>Math.hypot(p[0]-x,p[2]-z)<d;
  for(const q of floods)if(near(q,380))quadFx(glows,q,[cam.r[0]*3.2,0,cam.r[2]*3.2],[0,2.4,0],[1,.86,.62],.55);
  for(const l of lamps)if(near(l.head,360)){quadFx(glows,l.head,[cam.r[0]*1.6,0,cam.r[2]*1.6],[0,1.6,0],[1,.72,.35],T.night*.8+.05);quadFx(glows,l.pool,[6.5,0,0],[0,0,6.5],[1,.7,.35],T.night*.33)}
  for(const q of shines)if(near(q.p,260))quadFx(glows,q.p,[Math.cos(q.h)*1.7,0,-Math.sin(q.h)*1.7],[Math.sin(q.h)*13,0,Math.cos(q.h)*13],q.c,.3+g.wx.k*.15);
}
/* pétales, pluie, flocons, sable autour de la caméra */
function skyFx(cam,t){
  const u=t/1000,F=norm(sub(cam.at,cam.eye)),R=[cam.r[0],0,cam.r[2]];
  const cloud=(n,fn)=>{for(let i=0;i<n;i++){const [x,y,z,rx,up,col,a]=fn(i);const p=add(add(add(cam.eye,cam.r,x),F,z+3),[0,1,0],y);quadFx(glows,p,rx,up,col,a)}};
  const mod=(v,m)=>((v%m)+m)%m,X=(i,s)=>mod(i*7.31+u*s,36)-18,Z=i=>(i*11.93)%34;
  if(T.scenery==="sakura")cloud(110,i=>[X(i,1.5),mod(i*3.17-u*(.7+i%5*.15),9)-3,Z(i),[R[0]*.09,0,R[2]*.09],[0,.063,0],[1,.55,.72],.9]);
  const w=g.wx,k=w.k;if(!w.type||k<.03)return;
  if(w.type==="rain")cloud(k*420|0,i=>[X(i*1.7,0),mod(i*3.17-u*19,11)-4,Z(i),[R[0]*.012,0,R[2]*.012],[g.speed*.0004*(i%3-1),.42,0],[.7,.8,1],.5]);
  else if(w.type==="snow")cloud(k*340|0,i=>[X(i,Math.sin(i)*.9),mod(i*3.17-u*(2+i%5*.3),12)-4,Z(i),[R[0]*.06,0,R[2]*.06],[0,.06,0],[.92,.95,1],.85]);
  else{cloud(k*300|0,i=>[X(i,17+i%7),(i*3.17)%4.5-2.4+Math.sin(u*3+i)*.2,Z(i),[R[0]*.5,0,R[2]*.5],[0,.022,0],[1,.68,.35],.55*k]);
    cloud(k*16|0,i=>[X(i*5,7),(i*1.3)%3-1.5,8+Z(i),[R[0]*6,0,R[2]*6],[0,2.2,0],[.55,.33,.15],.1*k])}
}
function renderTrack(t){
  const s=g.dist/UM,me=mePos(),look=save.look[save.car],portrait=state==="home"||state==="settings"||state==="tracks"||state==="cups"||state==="modes";
  let cam;
  if(portrait){
    const a=t/6000+2.5,h=me.h;
    cam={eye:add(me.p,[Math.sin(h+a)*7.2,1.9+Math.sin(t/4100)*.5,Math.cos(h+a)*7.2]),at:add(me.p,[0,.7,0]),fov:.82,shift:state==="home"?.4:0};
  }else{
    const d=6.4+g.speed/300,k=g.cut,back=k?cutAt(k.c,k.u-d/k.c.len,g.x*HW*.9+g.steer*.8):at(s-d,g.x*HW*.9+g.steer*1.1),ahead=k?cutAt(k.c,k.u+9/k.c.len,g.x*HW*.75):at(s+9,g.x*HW*.75);
    const j=g.shake*.09;
    cam={eye:add(back.p,[rnd(-j,j),2.3+g.y*.7+rnd(-j,j),0]),at:add(ahead.p,[0,.9+g.y*.5,0]),fov:.93+g.speed/1600+(g.boost?.12:0),roll:g.steer*.018};
  }
  const yaw=me.h-(portrait?0:g.steer*.2+g.slip);
  cam.head=add(me.p,[Math.sin(yaw)*1.8,1,Math.cos(yaw)*1.8]);cam.headDir=norm([Math.sin(yaw),-.09,Math.cos(yaw)]);
  const draw=g.cfg.hd&&HD_OK?(c,e,fn,boost)=>renderHD(c,e,fn,me.p,boost*.6,false):render;
  draw(cam,weatherEnv(),()=>{
    drawFar();drawWorld(me.p[0],me.p[2],700);
    const braking=!portrait&&input.brake&&g.speed>60;
    car(save.car,look,add(me.p,[0,g.y,0]),yaw,me.pitch+g.vy*.012,cam,{dmg:g.fan?1-g.hp/100:0,brake:braking,drift:portrait?0:g.drift,boost:g.boost&&!portrait,spin:g.spin,steer:g.steer});
    if(!portrait&&(g.drift||(braking&&g.speed>130)))skid(me.p,yaw,carMesh(save.car,look));
    for(const a of g.ai){const rel=(((a.d-g.dist)%LEN)+LEN*1.5)%LEN-LEN/2;if(rel>-9*UM&&rel<420*UM){const p=at(a.d/UM,a.x*HW,a.y),d=Math.hypot(p.p[0]-cam.eye[0],p.p[2]-cam.eye[2]);if(d>3.5)car(a.model,a.look,p.p,p.h+(a.dead>0?a.dead*5:a.vx*.12),p.pitch,cam,{low:d>45,spin:a.spin,dmg:g.fan?a.dead>0?1:1-a.hp/100:0})}}
    drawHazards(cam,me.p);drawSkids();lightFx(cam,me.p[0],me.p[2]);skyFx(cam,t);drawParts(cam);
  },g.boost&&!portrait?1:0);
}
