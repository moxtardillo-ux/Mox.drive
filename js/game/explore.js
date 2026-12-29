"use strict";
/* ---------- Conduite libre ---------- */
const me={x:216,z:-60,y:0,pitch:0,yaw:0,v:0,steer:0,spin:0};let nearSpot=null;
function startExplore(){
  buildCity();initLife();if(!g.demo)newRace(true);
  Object.assign(me,{v:0,steer:0});nearSpot=null;show("explore");
}
function useSpot(){
  const s=nearSpot;if(!s)return;
  me.v=0;
  if(s.track!=null){newRace(false,{track:s.track,racers:8,laps:2,weather:"auto",hd:true});show("race")}
  else{go("garage");view=s.view;garage()}
}
function updateExplore(dt){
  const st=stats(save.car),top=Math.min(st.top,260)+(input.nitro?50:0);
  me.steer+=(input.steer-me.steer)*Math.min(1,dt*9);
  if(input.brake)me.v=Math.max(-40,me.v-(me.v>0?st.brake:35)*dt);
  else if(input.gas||input.nitro)me.v+=(me.v<0?90:st.acc*Math.max(-.6,1-me.v/top))*dt;
  else me.v-=Math.sign(me.v)*Math.min(Math.abs(me.v),22*dt);
  /* volant : vif à basse vitesse, stable à haute vitesse */
  me.yaw-=me.steer*save.set.sens*st.grip*Math.sign(me.v)*Math.min(1,Math.abs(me.v)/35)*(2-Math.min(1.25,Math.abs(me.v)/170))*dt;
  me.x+=Math.sin(me.yaw)*me.v*.275*dt;me.z+=Math.cos(me.yaw)*me.v*.275*dt;me.spin+=clamp(me.v*.11,-17,17)*dt;
  for(const [x,z,w,d] of solids){
    const dx=me.x-x,dz=me.z-z,ox=w+1.6-Math.abs(dx),oz=d+1.6-Math.abs(dz);
    if(ox>0&&oz>0){if(ox<oz)me.x+=ox*Math.sign(dx);else me.z+=oz*Math.sign(dz);me.v*=1-Math.min(1,dt*7)}
  }
  for(const p of parked){const dx=me.x-p.x,dz=me.z-p.z,d=Math.hypot(dx,dz);if(d<3.4&&d>0){me.x=p.x+dx/d*3.4;me.z=p.z+dz/d*3.4;me.v*=.9}}
  me.x=Math.min(me.x,286);me.z=clamp(me.z,-385,385);me.y=0;me.pitch=0;
  if(me.x<-248){
    const n=nearRoad(me.x,me.z);
    /* hors de la ville : la route est la seule sortie, bordée de glissières */
    if(n.x>-252&&n.d>MW-1){me.x=-248;me.v*=.9}
    else{if(n.d>MW-1.2){const k=(MW-1.2)/n.d;me.x=n.x+(me.x-n.x)*k;me.z=n.z+(me.z-n.z)*k;me.v*=1-Math.min(1,dt*1.5)}
      me.y=n.y;me.pitch=Math.atan(n.slope*Math.cos(me.yaw-n.h))}
  }
  updateLife(dt);
  nearSpot=spots.find(s=>Math.hypot(s.x-me.x,s.z-me.z)<11)||null;
  g.speed=Math.abs(me.v);g.rpm=1800+(g.speed%70)*70+g.speed*8;
}
function renderExplore(now){
  const e=TRACKS[0];e.sunDir=e.sunDir||norm(e.sun);
  const env={...e,night:.08,fogK:.0009,top:[.1,.3,.68],low:[1,.66,.45],fog:[.92,.68,.56],
    /* soleil bas, fin d'après-midi : longues ombres */
    sunDir:norm([.62,.3,.55]),sunCol:[1.25,.92,.66]};
  const p=[me.x,me.y,me.z],f=[Math.sin(me.yaw),0,Math.cos(me.yaw)];
  const climb=Math.tan(me.pitch),cam={eye:add(add(p,f,-7.5),[0,1,0],3-climb*7.5),at:add(add(p,f,6),[0,1,0],1+climb*6),fov:.95+Math.abs(me.v)/1600};
  const draw=HD_OK?(c,en,fn)=>renderHD(c,en,fn,p,clamp(Math.abs(me.v)/260,0,.8)):render;
  draw(cam,env,()=>{
    drawMesh(city,IDENT);
    car(save.car,save.look[save.car],p,me.yaw,me.pitch,cam,{steer:me.steer,spin:me.spin,brake:input.brake&&me.v>5,boost:input.nitro&&me.v>30});
    for(const q of parked){if(Math.hypot(q.x-me.x,q.z-me.z)<220)car(q.m,{paint:q.paint,stripe:0,wing:1,rim:q.m%4,neon:0},[q.x,.1,q.z],q.yaw,0,cam,{low:Math.hypot(q.x-me.x,q.z-me.z)>60,showroom:true})}
    drawLife(cam,now);
    for(const s of spots){const sy=s.y||0;quadFx(glows,[s.x,sy+.15,s.z],[8,0,0],[0,0,8],s.col,.8);
      for(let k=0;k<5;k++)quadFx(glows,[s.x,sy+1.5+k*2.4+(now/600%1),s.z],[cam.r[0]*1.4,0,cam.r[2]*1.4],[0,1.6,0],s.col,.5-k*.08)}
    if(me.y>22){const u=now/1000,mod=(v,m)=>((v%m)+m)%m;for(let i=0;i<160;i++){const q=add(add(add(p,cam.r,mod(i*7.31+u,36)-18),f,(i*11.93)%34-6),[0,1,0],mod(i*3.17-u*2,12)-2);quadFx(glows,q,[cam.r[0]*.05,0,cam.r[2]*.05],[0,.05,0],[.9,.93,1],.8)}}
    /* fumée du volcan */
    for(let k=0;k<14;k++){const u=(now/9000+k/14)%1,s=35+u*130;quadFx(shades,[1300-u*120,340+u*330,-120+u*90],[cam.r[0]*s,0,cam.r[2]*s],[0,s,0],[.2,.15,.17],.6*(1-u))}
  });
}
function exploreHud(){
  slant(0,22,230,44,10);text(me.y>9?"LA MONTAGNE":"OCEAN BEACH",18,45,me.y>9?24:26);
  slant(0,72,170,40,8);text(Math.round(Math.abs(me.v))+" km/h",18,93,22,"#8ef6ff");
  const mx=TOUCH?806:866,my=TOUCH?150:430,map=(x,z)=>[mx-(x-me.x)*.17,my+(z-me.z)*.17];
  box("rgba(8,24,44,.7)",mx-58,my-72,116,144,10);
  ctx.save();ctx.beginPath();ctx.rect(mx-58,my-72,116,144);ctx.clip();
  ctx.strokeStyle="#8aa0c0";ctx.lineWidth=2;ctx.beginPath();
  for(const x of XS){ctx.moveTo(...map(x,-360));ctx.lineTo(...map(x,360))}
  for(const z of ZS){ctx.moveTo(...map(-240,z));ctx.lineTo(...map(216,z))}
  for(const [a,c] of road){ctx.moveTo(...map(a[0],a[1]));ctx.lineTo(...map(c[0],c[1]))}
  ctx.stroke();
  for(const s of spots)disc(s.track===4?"#4ab8ff":s.track!=null?"#ff2e78":"#3df5ff",...map(s.x,s.z),4.5);
  disc("#ffd23f",mx,my,5);ctx.restore();
  if(nearSpot){slant(300,96,370,62,12);text(nearSpot.name,480,116,22,"#fff","center");text((TOUCH?"Touche ici":"Entrée")+" : "+nearSpot.hint,480,142,15,"#ffd23f","center")}
  else if(me.x>-200)text("Volcan Olomo Tumradoko au large · Montagne à l'ouest",480,30,15,"#fff","center");
  drawButtons();
}
