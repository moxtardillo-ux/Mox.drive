"use strict";
/* ---------- Boucle ---------- */
let last=performance.now(),slow=0;
function frame(now){
  requestAnimationFrame(frame);
  const raw=(now-last)/1000,dt=clamp(raw,0,.05);last=now;
  if(state==="race"){
    readInput();update(dt,input);g.shake=Math.max(0,g.shake-2.5*dt);
    slow=slow*.97+raw*.03;if(save.set.quality==="auto"&&slow>.027&&perf>.55){perf-=.15;slow=.016}
    renderTrack(now);ctx.clearRect(0,0,W,H);drawHud();
  }else if(state==="results"){update(dt,input);renderTrack(now)}
  else if(state==="explore"){readInput();updateExplore(dt);renderExplore(now);ctx.clearRect(0,0,W,H);exploreHud()}
  else if(state==="garage")renderShowroom(now);
  else if(state==="ceremony")renderCeremony(now);
  else if(state==="intro"){if(shot>=0)renderCine(now)}
  else if(state==="standings"){}
  else if(state!=="pause")renderTrack(now);
  if(engine){const on=(state==="race"||state==="explore")&&save.set.sound;
    for(const o of engine.osc)o.frequency.setTargetAtTime((34+g.rpm/62+(g.boost?18:0))*o.m,audio.currentTime,.04);
    engine.f.frequency.setTargetAtTime(220+g.rpm/14,audio.currentTime,.05);engine.gn.gain.setTargetAtTime(on?.075:0,audio.currentTime,.08)}
}
trackId=0;newRace(true,{track:0,racers:8,laps:2,weather:"clear"});runIntro();requestAnimationFrame(frame);
