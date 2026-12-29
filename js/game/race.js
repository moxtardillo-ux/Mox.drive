"use strict";
/* ---------- Course ---------- */
let g,state="intro",trackId=0,view=save.car;
/* chaque adversaire roule avec SA voiture, proche de la tienne : jamais plus vite que sa fiche technique */
function rivalModels(n){
  const base=CARS[save.car].top,up=save.set.hard?25:10;
  const pool=CARS.map((_,i)=>i).filter(i=>CARS[i].top<=base+up&&CARS[i].top>=base-25).sort((a,b)=>CARS[b].top-CARS[a].top);
  return Array.from({length:n},(_,i)=>pool[(i*3+1)%pool.length]);
}
function newRace(demo,cfg){
  cfg=cfg||{track:trackId,racers:8,laps:2,weather:"auto"};
  trackId=cfg.track;LAPS=cfg.laps;setTrack(trackId);
  const n=cfg.racers-1,skill=cfg.cup?CUPS[cfg.cup.id].skill:0,models=rivalModels(n);
  hazards.forEach(h=>h.t=0);parts.length=0;
  g={demo,cfg,fan:!demo&&!!T.fantasy,y:0,vy:0,cut:null,hp:100,wreck:0,msg:"",msgT:0,kills:0,drift:0,slip:0,spin:0,dist:0,x:demo?0:.3,speed:0,steer:0,nitro:1,boost:false,time:0,count:demo?0:3.4,rpm:900,gear:1,shake:0,place:cfg.racers,done:false,cam:null,roll:0,
    wx:{type:cfg.weather==="clear"?null:T.wx,k:0,fixed:cfg.weather==="on",flash:0},
    ai:Array.from({length:n},(_,i)=>{const m=models[i],q=n>1?i/(n-1):1,
      sk=Math.min(1,(save.set.hard?.945+q*.045:.87+q*.07)+skill*.2);
      return{name:RIVALS[i],id:i,d:(7+Math.floor((i+1)/2)*7+i)*UM,x:i%2?.3:-.3,lane:i%2?.3:-.3,v:0,spin:0,model:m,top:CARS[m].top*sk,acc:CARS[m].acc*sk,
      y:0,vy:0,vx:0,hp:100,dead:0,stun:0,cd:0,
      look:{paint:(i+1+save.look[save.car].paint)%8,stripe:0,wing:(i+1)%3,rim:i%4,neon:TRACKS[trackId].night>.5?1+i%4:0}}})};
  weather(0,true);
}
/* météo dynamique : les averses, la neige et les tempêtes arrivent puis repartent */
function weather(dt,snap){
  const w=g.wx;if(!w.type){w.k=0;return}
  const t=g.time,base=w.type==="snow"?.45:0;
  const target=w.fixed?.95:clamp(base+Math.sin((t-14)/17)*1.5,base,1)*(t>10||base?1:0);
  w.k=snap?target:w.k+clamp(target-w.k,-dt*.12,dt*.12);
  w.flash=Math.max(0,w.flash-dt*4);
  if(w.type==="rain"&&w.k>.7&&Math.random()<dt*.07)w.flash=1;
}
const mixc=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function weatherEnv(){
  const w=g.wx,k=w.k,e={...T,wet:0,flash:w.flash*.8};
  if(!w.type||k<.01)return e;
  if(w.type==="rain"){const d=1-T.night*.8;e.top=mixc(T.top,[.16*d,.19*d,.25*d+.01],k);e.low=mixc(T.low,[.42*d+.05,.46*d+.03,.52*d+.08],k);e.fog=mixc(T.fog,e.low,k);
    e.sunCol=mixc(T.sunCol,[.35,.38,.45],k);e.fogK=T.fogK*(1+k*.9);e.wet=k}
  else if(w.type==="snow"){e.top=mixc(T.top,[.5,.56,.66],k*.8);e.low=mixc(T.low,[.8,.83,.9],k);e.fog=mixc(T.fog,[.8,.83,.9],k);e.fogK=T.fogK*(1+k*1.2);e.sunCol=mixc(T.sunCol,[.7,.72,.78],k*.7)}
  else{e.top=mixc(T.top,[.55,.3,.13],k);e.low=mixc(T.low,[.82,.5,.22],k);e.fog=mixc(T.fog,[.74,.45,.2],k);e.fogK=T.fogK*(1+k*4.2);e.sunCol=mixc(T.sunCol,[.8,.55,.3],k)}
  return e;
}
function update(dt,inp){
  if(g.count>0){g.count-=dt;g.rpm=inp.gas?4200+rnd(-150,150):900;return}
  if(!g.done)g.time+=dt;
  weather(dt);
  g.msgT=Math.max(0,g.msgT-dt);
  for(const h of hazards)h.t=Math.max(0,h.t-dt);
  const st={...stats(save.car)},slick=g.wx.type==="sand"?.08*g.wx.k:(g.wx.type==="snow"?.22:.18)*g.wx.k;
  st.grip*=1-slick;st.brake*=1-slick;
  let v=g.speed,x=g.x;
  const prevS=g.dist/UM,curve=g.cut?0:at(prevS+4).c,air=g.y>0;
  let steerIn=inp.steer,gas=inp.gas,brake=inp.brake;
  if(g.done){steerIn=clamp(-x*2,-1,1);gas=false;brake=v>90}
  if(g.wreck>0){g.wreck-=dt;steerIn=0;gas=false;brake=true;if(g.wreck<=0){g.hp=100;x=clamp(x,-.5,.5);say2("VOITURE RÉPARÉE")}}
  g.steer+=(steerIn-g.steer)*Math.min(1,dt*9);
  /* drift : frein + virage à grande vitesse */
  if(g.done||air||!brake||v<80||Math.abs(steerIn)<.2||(g.drift&&Math.sign(steerIn)!==g.drift))g.drift=0;
  else if(!g.drift&&v>130&&Math.abs(steerIn)>.35)g.drift=Math.sign(steerIn);
  g.slip+=(g.drift*.38-g.slip)*Math.min(1,dt*6);
  g.boost=!g.done&&g.wreck<=0&&inp.nitro&&g.nitro>.02&&v>30;
  g.nitro=clamp(g.nitro+(g.boost?-.4:.07)*dt,0,1);
  const top=(st.top+(g.boost?45:0))*(g.hp<35?.93:1);
  let f=gas||g.boost?st.acc*Math.max(0,1-(v/top)**2)+(g.boost?45:0):-22;
  if(g.drift){f=-28;g.nitro=clamp(g.nitro+.22*dt,0,1)}
  else if(brake)f-=st.brake;
  if(v>top)f=Math.min(f,-30);
  if(!g.cut&&!air&&Math.abs(x)>1.08){f-=v*.22;g.shake=Math.max(g.shake,Math.min(1,v/150))}
  v=clamp(v+f*dt,0,390);
  const ratio=v/300,assist=save.set.assist,turn=g.steer*(g.drift?2.2:1.8)*save.set.sens*st.grip*Math.min(1,v/60)*dt*(air?.4:1);
  x+=turn;
  if(!g.cut){
    x-=curve*ratio*ratio*(assist?.07:.19)*(g.drift?.6:1)/st.grip*dt*(air?.3:1);
    if(assist&&Math.abs(x)>.86&&g.steer*x<=.1)x-=Math.sign(x)*(Math.abs(x)-.86)*2.2*dt;
    x=clamp(x,-1.55,1.55);
    if(g.fan&&Math.abs(x)>1.45&&v>120&&!air){hurt(9*dt);sparks(mePos().p,1)}
  }else x=clamp(x,-.5,.5);
  g.speed=v;g.x=x;
  if(g.cut){const k=g.cut;k.u+=v*55*dt/UM/k.c.len;g.dist=k.base+Math.min(1,k.u)*k.c.arc*UM;if(k.u>=1)g.cut=null}
  else g.dist+=v*55*dt;
  g.spin+=Math.min(17,v*.11)*dt*(g.drift?1.5:1);
  if(g.y>0||g.vy>0){g.vy-=22*dt;g.y+=g.vy*dt;if(g.y<=0){if(g.vy<-6){g.shake=.8;sparks(mePos().p,8)}g.y=0;g.vy=0}}
  if(g.fan&&!g.done)playerHazards(prevS,g.dist/UM);
  for(const a of g.ai){
    a.cd=Math.max(0,a.cd-dt);a.stun=Math.max(0,a.stun-dt);
    if(a.dead>0){a.dead-=dt;a.v=Math.max(0,a.v-260*dt);a.d+=a.v*55*dt;a.spin+=9*dt;if(a.dead<=0){a.hp=100;a.dead=0}continue}
    const gap=a.d-g.dist;
    let target=a.top*(1-Math.abs(at(a.d/UM).c)*.012)*(1-slick*.35)*(a.hp<35?.93:1),dec=60;
    if(g.fan){const t=trainAhead(a);if(t){target=0;dec=230}}
    a.v+=clamp(target-a.v,-dec*dt,a.acc*Math.max(.15,1-(a.v/a.top)**2)*dt);
    const before=a.d/UM;a.d+=a.v*55*dt;a.spin+=Math.min(17,a.v*.11)*dt;
    if(a.y>0||a.vy>0){a.vy-=22*dt;a.y+=a.vy*dt;if(a.y<=0){a.y=0;a.vy=0}}
    if(gap<-600&&gap>-3000&&Math.abs(a.x-x)<.4&&a.v>v)a.lane=x>0?x-.55:x+.55;
    else if(Math.random()<dt*.15)a.lane=[-.6,-.2,.2,.6][Math.floor(rnd(0,4))];
    for(const o of g.ai)if(o!==a&&Math.abs(o.d-a.d)<1100&&Math.abs(o.x-a.x)<.3)a.x+=(a.x>=o.x?.5:-.5)*dt;
    let line=clamp(a.lane+clamp(at(a.d/UM+12).c*.12,-.35,.35),-.72,.72),agil=.45;
    if(g.fan){const o=aiHazards(a,before);if(o!=null){line=o;agil=save.set.hard?.9:.35}}
    if(a.stun<=0)a.x+=clamp(line-a.x,-agil*dt,agil*dt);
    a.x=clamp(a.x+a.vx*dt,-1.45,1.45);a.vx*=Math.max(0,1-4*dt);
    /* choc : l'adversaire est projeté sur le côté et ralentit, sans effet d'aimant */
    if(!g.cut&&Math.abs(gap)<900&&Math.abs(a.x-x)<.29&&Math.abs(a.y-g.y)<1.4){
      const side=x>=a.x?1:-1,rel=g.speed-a.v;
      a.vx=-side*(1.1+Math.max(0,rel)/120+(g.boost?1:0));g.x=clamp(g.x+side*.25*dt,-1.55,1.55);
      if(a.cd<=0){
        a.cd=.6;g.shake=.7;sparks(at(a.d/UM,a.x*HW).p,10);thud();
        if(gap>-150){a.x=clamp(a.x-side*.16,-1.45,1.45);a.v*=g.boost?.68:.82;a.stun=.45;g.speed*=.97;
          if(g.fan){hurtAI(a,20+Math.max(0,rel)*.3+(g.boost?38:0),true);hurt(4)}}
        else{a.v=Math.min(a.v,Math.max(40,g.speed*.93));if(g.fan){hurt(5);hurtAI(a,8,false)}}
      }
    }
  }
  const lim=[0,60,105,155,205,260,999];
  g.gear=1;while(g.gear<6&&g.speed>=lim[g.gear])g.gear++;
  const lo=lim[g.gear-1],hi=g.gear<6?lim[g.gear]:st.top+50;
  g.rpm+=(1800+5500*(g.speed-lo)/(hi-lo)-g.rpm)*Math.min(1,dt*10);
  if(!g.done){g.place=1+g.ai.filter(a=>a.d>g.dist).length;if(g.dist>=LAPS*LEN)finish()}
}
function finish(){
  g.done=true;const race=g,p=g.place,n=g.cfg.racers,cup=g.cfg.cup;
  const prize=Math.round([1500,1000,750,550,400,300,250,200,160,130][p-1]*(.5+n/16)*LAPS/2/10)*10+g.kills*50;
  save.money+=prize;if(p===1&&n>1)save.wins++;
  if(cup){const order=[...g.ai.map(a=>({id:a.id,d:a.d})),{id:-1,d:g.dist}].sort((a,b)=>b.d-a.d);order.forEach((o,i)=>cup.pts[o.id+1]=(cup.pts[o.id+1]||0)+POINTS[i]);cup.step++}
  persist();
  setTimeout(()=>{if(g!==race||state!=="race")return;
    if(cup){standings(cup,p,prize);return}
    $("resTitle").textContent=p===1?"VICTOIRE !":p+"e PLACE";
    $("resText").innerHTML=`${T.name}<br>Temps : ${fmt(g.time)}<br><b style="color:#ffd23f">+ ${prize} crédits</b> (total ${save.money})`;
    show("results")},1800);
}
function standings(cup,place,prize){
  const C=CUPS[cup.id],over=cup.step>=C.tracks.length;
  const rows=cup.pts.map((pts,i)=>{const a=i&&g.ai[i-1];return{pts,name:i?RIVALS[i-1]:"Toi",me:!i,model:a?a.model:save.car,look:a?a.look:save.look[save.car]}}).sort((a,b)=>b.pts-a.pts||b.me-a.me);
  const rank=rows.findIndex(r=>r.me)+1;
  let msg=`${place}${place===1?"re":"e"} place sur cette course · + ${prize} crédits`;
  if(over){const bonus=rank<=3?Math.round(C.prize*[1,.6,.35][rank-1]):0;save.money+=bonus;
    if(rank<=3)save.cups[cup.id]=Math.min(rank,save.cups[cup.id]||9);persist();
    msg=rank<=3?`Trophée ${["d'or","d'argent","de bronze"][rank-1]} · + ${bonus} crédits`:`${rank}e au classement. Retente ta chance !`}
  $("stTitle").textContent=over?(rank===1?"CHAMPION !":"Classement final"):`${C.name} · ${cup.step}/${C.tracks.length}`;
  $("stText").textContent=msg;
  $("stTable").innerHTML=rows.map((r,i)=>`<tr class="${r.me?"me":""}"><td>${i+1}</td><td>${r.name}</td><td>${r.pts} pts</td></tr>`).join("");
  $("nextRace").textContent=over?"Retour aux coupes":`Suivant : ${TRACKS[C.tracks[cup.step]].name}`;
  $("nextRace").onclick=()=>over?go("cups"):cupRace(cup);
  if(over)startCeremony(rows,C,()=>show("standings"));else show("standings");
}
function cupRace(cup){newRace(false,{track:CUPS[cup.id].tracks[cup.step],racers:8,laps:2,weather:"auto",cup,pts:cup.pts.slice(),step:cup.step});show("race")}
const fmt=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,"0")}`;
