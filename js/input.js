"use strict";
/* ---------- Commandes ---------- */
let turned=false;
function resize(){
  const sw=innerWidth,sh=innerHeight;turned=sh>sw&&matchMedia("(pointer:coarse)").matches;
  stageK=turned?Math.min(sh/W,sw/H):Math.min(sw/W,sh/H);
  stage.style.transform=`translate(-50%,-50%)${turned?" rotate(90deg)":""} scale(${stageK})`;
}
addEventListener("resize",resize);resize();
function toStage(e){const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;return turned?[W/2+dy/stageK,H/2-dx/stageK]:[W/2+dx/stageK,H/2+dy/stageK]}
const pointers=new Map(),keys={},input={steer:0,stick:0,gas:false,brake:false,nitro:false,held:{}};
const hit=(x,y)=>visible().find(n=>Math.hypot(x-BTN[n][0],y-BTN[n][1])<BTN[n][2]+14);
addEventListener("pointerdown",e=>{
  startAudio();
  if(state==="intro"){if(!e.target.closest("#wheel"))introTap();return}
  if(state!=="race"&&state!=="explore")return;
  const [x,y]=toStage(e),b=hit(x,y);
  if(state==="explore"&&nearSpot&&x>300&&x<670&&y>96&&y<158){useSpot();return}
  if(b==="pause"){if(state==="race")show("pause");else go("home");return}
  pointers.set(e.pointerId,{x,y,ox:x,oy:y,stick:!b&&save.set.touch==="glissière"&&x<W/2&&y>130});
});
addEventListener("pointermove",e=>{const p=pointers.get(e.pointerId);if(p)[p.x,p.y]=toStage(e)});
const up=e=>pointers.delete(e.pointerId);addEventListener("pointerup",up);addEventListener("pointercancel",up);
addEventListener("keydown",e=>{const n=e.key.toLowerCase();keys[n]=true;startAudio();
  if(state==="intro"){if(shot>=0&&(n===" "||n==="enter"))endIntro();else introTap()}
  else if(n==="p"||n==="escape"){if(state==="race")show("pause");else if(state==="pause")show("race");else if(state==="explore")go("home")}
  else if(n==="enter"&&state==="explore"){e.preventDefault();useSpot()}
  if(n.startsWith("arrow")||(n===" "&&(state==="race"||state==="explore")))e.preventDefault()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
addEventListener("blur",()=>{pointers.clear();for(const x in keys)keys[x]=false});
addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(state==="race")show("pause");audio&&audio.suspend();userSong&&userSong.pause()}
  else{audio&&audio.resume();userSong&&save.set.music&&userSong.play().catch(()=>{})}});
function readInput(){
  const held={};let stick=0;
  for(const p of pointers.values()){
    if(p.stick){if(p.x-p.ox>80)p.ox=p.x-80;if(p.ox-p.x>80)p.ox=p.x+80;stick=(p.x-p.ox)/80}
    else{const b=hit(p.x,p.y);if(b)held[b]=true}
  }
  input.held=held;input.stick=stick;
  const key=(held.right||keys.arrowright||keys.d?1:0)-(held.left||keys.arrowleft||keys.q||keys.a?1:0);
  input.steer=key||Math.sign(stick)*Math.abs(stick)**1.25;
  input.brake=!!(held.brake||keys.arrowdown||keys.s);
  input.gas=!input.brake&&!!(save.set.auto||held.gas||keys.arrowup||keys.z||keys.w);
  input.nitro=!!(held.nitro||keys[" "]||keys.shift);
}
