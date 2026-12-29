"use strict";
/* ---------- Présentation puis cinématique de course ---------- */
const introTimers=[];
let shot=-1,cineStart=0;
const flash=()=>{const f=$("flash");f.classList.remove("on");void f.offsetWidth;f.classList.add("on")};
function card(n){for(const i of[1,2])$("card"+i).classList.toggle("live",i===n)}
function boom(){if(!audio||!save.set.sound)return;const t=audio.currentTime+.02;kick(t,.9);hit_(t,900,"lowpass",.7,.6)}
function rev(from,to,dur){if(!audio||!save.set.sound)return;const t=audio.currentTime+.02,f=audio.createBiquadFilter(),v=audio.createGain();
  f.type="lowpass";f.frequency.setValueAtTime(from*5,t);f.frequency.exponentialRampToValueAtTime(to*9,t+dur*.8);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.14,t+.08);v.gain.exponentialRampToValueAtTime(.001,t+dur);f.connect(v);v.connect(master);
  for(const m of[1,1.5,.5]){const o=audio.createOscillator();o.type="sawtooth";o.frequency.setValueAtTime(from*m,t);o.frequency.exponentialRampToValueAtTime(to*m,t+dur*.7);o.frequency.exponentialRampToValueAtTime(to*m*.6,t+dur);o.connect(f);o.start(t);o.stop(t+dur)}}
function startCine(){
  if(shot>=0)return;introTimers.forEach(clearTimeout);card(0);shot=0;cineStart=performance.now();
  $("intro").classList.add("cine");$("hint").textContent="TOUCHE LE PNEU";flash();boom();
}
function introTap(){if(shot<0)startCine()}
function endIntro(){if(state==="intro"){introTimers.forEach(clearTimeout);boom();rev(70,320,1.3);go("home")}}
$("wheel").onclick=()=>{startAudio();endIntro()};
function runIntro(){
  const step=(ms,fn)=>introTimers.push(setTimeout(fn,ms));
  step(300,()=>card(1));step(3600,()=>card(2));step(6900,startCine);
}
const SHOT=3.6,CAPS=["LE DÉPART","L'ACCÉLÉRATION","LA VITESSE","LE DRIFT","LA LÉGENDE"];
let lastShot=-1,cineSpin=0,cineLast=0;
function renderCine(now){
  const total=Math.max(0,now-cineStart)/1000,n=Math.floor(total/SHOT)%5,t=total%SHOT,dt=clamp((now-cineLast)/1000,0,.05);cineLast=now;
  if(n!==lastShot){lastShot=n;shot=n;flash();rev(55+n*12,190+n*30,2.2);skids.length=0;
    const c=$("cap");c.textContent=CAPS[n];c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop")}
  const base=[30,260,520,840,1150][n];
  /* distance parcourue par le peloton dans ce plan */
  const run=n===0?t*t*5.5:n===3?t*27:n===2?t*66:t*46;
  cineSpin+=dt*(n===0?Math.min(17,t*9):16);
  const LANE=[-.45,.3,-.1,.55,-.6,.15],OFF=[0,-4,-9,-13,-18,-23],drifting=n===3;
  const cars=LANE.map((l,i)=>{const s=base+run+OFF[i]+(n===0?0:Math.sin(total*1.3+i*2)*2.2),swing=drifting?Math.sin(t*2.1-i*.5):0;
    const p=at(s,(l+(drifting?swing*.22:Math.sin(total*.9+i)*.07))*HW);
    return{p,s,yaw:p.h-(drifting?swing*.5:Math.cos(total*.9+i)*.02),drift:drifting&&Math.abs(swing)>.35?Math.sign(swing):0,steer:-swing*.7,i}});
  const lead=cars[0],q=(ds,lat,up)=>add(at(base+ds,lat).p,[0,up,0]);
  let eye,to,fov=.8;
  if(n===0){eye=q(24-t*1.5,-3.5,.7);to=add(cars[1].p.p,[0,.7,0]);fov=.7}
  else if(n===1){eye=add(at(lead.s-3+t*1.6,-9.5).p,[0,1.3,0]);to=add(at(lead.s-5,0).p,[0,.6,0]);fov=.85}
  else if(n===2){eye=q(105,9.5,1.6);to=add(cars[1].p.p,[0,.8,0]);fov=.55+clamp(1-Math.abs(lead.s-base-105)/80,0,1)*.4}
  else if(n===3){eye=add(at(lead.s+8,-5+t*2).p,[0,2.6,0]);to=add(cars[1].p.p,[0,.4,0]);fov=.85}
  else{eye=add(at(lead.s-34+t*3,6).p,[0,11-t*1.6,0]);to=add(at(lead.s+6,0).p,[0,.5,0]);fov=.9}
  const cam={eye,at:to,fov};
  render(cam,{...T},()=>{
    drawFar();drawWorld(lead.p.p[0],lead.p.p[2],700);
    for(const c of cars){const model=[7,3,6,5,2,0][c.i],look={paint:[0,1,2,6,3,4][c.i],stripe:0,wing:2,rim:c.i%4,neon:0};
      car(model,look,c.p.p,c.yaw,c.p.pitch,cam,{spin:cineSpin,steer:c.steer,drift:c.drift,boost:n===2||(n===4&&c.i<2),low:c.i>3});
      if(c.drift)skid(c.p.p,c.yaw,carMesh(model,look))}
    drawSkids();lightFx(cam,lead.p.p[0],lead.p.p[2]);
  },n===2?.7:0);
}
