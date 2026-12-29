"use strict";
/* ---------- Sauvegarde ---------- */
const DEF={money:1000,car:0,owned:[0],look:CARS.map((_,i)=>({paint:i,stripe:0,wing:i?0:2,rim:0,neon:i?0:1,engine:0,tyres:0,brakes:0})),
  cups:{},race:{track:0,racers:8,laps:2,weather:"auto"},set:{touch:"glissière",auto:true,assist:true,sens:1,sound:true,music:true,quality:"auto",hard:false},wins:0};
let save=JSON.parse(JSON.stringify(DEF));
try{const s=JSON.parse(localStorage.getItem("moxdrive"));if(s)save={...save,...s,look:DEF.look.map((d,i)=>({...d,paint:i%8,...(s.look||[])[i]})),set:{...save.set,...s.set},cups:{...s.cups},race:{...save.race,...s.race}}}catch(e){}
if(!save.v){save.look.forEach(l=>l.stripe=0);save.v=2}
const idx=(v,n,d=0)=>Number.isInteger(v)&&v>=0&&v<n?v:d;
save.money=Number.isFinite(save.money)?save.money:DEF.money;
save.owned=[...new Set([0,...(Array.isArray(save.owned)?save.owned:[]).filter(i=>idx(i,CARS.length,-1)>=0)])];
save.car=save.owned.includes(save.car)?save.car:0;
save.look.forEach((l,i)=>{for(const [k,n] of[["paint",PAINTS.length],["stripe",3],["wing",3],["rim",RIMS.length],["neon",NEONS.length],["engine",4],["tyres",4],["brakes",4]])l[k]=idx(l[k],n,k==="paint"?i%PAINTS.length:DEF.look[i][k])});
const persist=()=>{try{localStorage.setItem("moxdrive",JSON.stringify(save))}catch(e){}};
const stats=i=>{const c=CARS[i],l=save.look[i];return{top:c.top+l.engine*10,acc:c.acc+l.engine*6,grip:c.grip+l.tyres*.08,brake:130+l.brakes*30}};
