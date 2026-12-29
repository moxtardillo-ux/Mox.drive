"use strict";
/* ---------- Affichage tête haute ---------- */
function text(t,x,y,size=20,c="#fff",al="left"){ctx.fillStyle=c;ctx.font=`italic 900 ${size}px system-ui,sans-serif`;ctx.textAlign=al;ctx.textBaseline="middle";ctx.fillText(t,x,y)}
function box(c,x,y,w,h,r=0){ctx.fillStyle=c;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,Math.max(.5,w),h,r);else ctx.rect(x,y,w,h);ctx.fill()}
function disc(c,x,y,r){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function arc(c,x,y,r,a,b,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()}
const BTN={left:[80,465,58],right:[212,465,58],brake:[745,472,48],gas:[878,458,58],nitro:[880,338,46],pause:[918,40,24]};
const TOUCH=matchMedia("(pointer:coarse)").matches;
const visible=()=>TOUCH?["brake","nitro","pause",...(save.set.auto?[]:["gas"]),...(save.set.touch==="boutons"?["left","right"]:[])]:["pause"];
/* panneau incliné au liseré rose */
function slant(x,y,w,h,k=14){
  const path=()=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-k,y+h);ctx.lineTo(x,y+h);ctx.closePath()};
  const gr=ctx.createLinearGradient(x,y,x+w,y);gr.addColorStop(0,"rgba(8,14,34,.88)");gr.addColorStop(1,"rgba(22,48,82,.7)");path();ctx.fillStyle=gr;ctx.fill();
  ctx.strokeStyle="rgba(61,245,255,.45)";ctx.lineWidth=1.5;ctx.stroke();
  ctx.strokeStyle="#ff2e78";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+w+5,y);ctx.lineTo(x+w-k+5,y+h);ctx.stroke();
}
function glow(c,fn){ctx.save();ctx.shadowColor=c;ctx.shadowBlur=18;fn();ctx.restore()}
function drawHud(){
  slant(0,22,190,70,18);slant(0,96,158,32,8);slant(0,132,146,32,8);
  glow("#ff2e78",()=>{text(g.place,26,60,60);text(g.place===1?"er":"e",62,46,28)});text("/ "+g.cfg.racers,108,66,36,"#9ff");
  text("TOUR "+clamp(Math.floor(g.dist/LEN)+1,1,LAPS)+"/"+LAPS,22,113,21,"#8ef6ff");text(fmt(g.time),22,149,22);
  /* carte radar */
  const mx=TOUCH?806:866,my=TOUCH?92:446,map=(x,z)=>[mx+x*.092,my+z*.092];
  disc("rgba(8,24,44,.62)",mx,my,70);for(const q of[70,46,22])arc("rgba(61,245,255,.3)",mx,my,q,0,6.29,1);
  const road=(c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin="round";ctx.beginPath();mapPts.forEach((p,i)=>{const [x,y]=map(...p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.stroke()};
  road("#fff",7);road("#35506a",3);
  g.ai.forEach((a,i)=>{const p=at(a.d/UM).p;disc(i%2?"#ff4a5a":"#4ad8ff",...map(-p[0],p[2]),3.5)});
  for(const c of cuts){ctx.strokeStyle="#ffd23f";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(...map(-c.A.x,c.A.z));ctx.lineTo(...map(-c.B.x,c.B.z));ctx.stroke()}
  const me=mePos(),[px,py]=map(-me.p[0],me.p[2]);
  ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(-Math.sin(me.h),-Math.cos(me.h)));ctx.fillStyle="#ff1f5a";ctx.strokeStyle="#fff";ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(8,8);ctx.lineTo(0,4);ctx.lineTo(-8,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  /* compte-tours, vitesse, nitro */
  const ox=TOUCH?366:540,oy=TOUCH?440:436,lit=clamp(g.rpm/7500,0,1);
  for(let i=0;i<22;i++){const t=i/21,x=ox+(t<.3?t*140:42+(t-.3)*240),y=oy+(t<.3?38-t*127:0);
    ctx.fillStyle=t<=lit?(t>.8?"#ff3b50":"#7defff"):(t>.8?"rgba(255,59,80,.25)":"rgba(125,239,255,.2)");
    ctx.beginPath();ctx.moveTo(x+4,y);ctx.lineTo(x+14,y);ctx.lineTo(x+10,y+11);ctx.lineTo(x,y+11);ctx.fill()}
  for(let i=1;i<=8;i++)text(i,ox+32+i*22,oy-10,12,"#fff","center");
  slant(ox+22,oy+18,200,44,10);glow("#3df5ff",()=>text(Math.floor(g.speed),ox+112,oy+41,38,"#fff","right"));
  text("km/h",ox+118,oy+47,13,"#cde");text("R"+g.gear,ox+170,oy+41,24,"#8ef6ff");
  text("NITRO",ox+22,oy+78,15,"#8ef6ff");box("rgba(8,24,44,.75)",ox+84,oy+72,138,12,2);glow("#3df5ff",()=>box("#7defff",ox+84,oy+72,138*g.nitro,12,2));
  if(g.boost&&g.count<=-1){const gr=ctx.createLinearGradient(270,0,690,0);gr.addColorStop(0,"rgba(61,200,255,0)");gr.addColorStop(.5,"rgba(30,120,220,.75)");gr.addColorStop(1,"rgba(61,200,255,0)");
    box(gr,270,108,420,38);box("#8ef6ff",330,108,300,2);box("#8ef6ff",330,144,300,2);glow("#3df5ff",()=>text("NITRO BOOST !",480,128,28,"#fff","center"))}
  drawButtons();
  if(g.drift)glow("#ffb000",()=>text("DRIFT !  + NITRO",480,TOUCH?170:180,26,"#ffd23f","center"));
  if(g.count>-1){const t=g.count>0?Math.min(3,Math.ceil(g.count)):"PARTEZ !",k=g.count>0?1+(g.count%1)**3*.7:1;
    ctx.save();ctx.translate(W/2,180);ctx.scale(k,k);ctx.shadowColor="#ff1f5a";ctx.shadowBlur=40;text(t,0,0,g.count>0?110:72,"#fff","center");ctx.restore()}
  if(g.wx.type&&g.wx.k>.15)text({rain:"PLUIE",snow:"NEIGE",sand:"TEMPÊTE DE SABLE"}[g.wx.type],22,182,15,"#ffd23f");
  if(g.fan)fanHud();
  if(g.done)text("ARRIVÉE !",W/2,180,76,"#ffd23f","center");
}

function fanHud(){
  slant(0,194,172,32,8);text("ÉTAT",22,210,15,"#8ef6ff");box("rgba(0,0,0,.6)",74,204,82,12,2);box(g.hp>60?"#7cff5a":g.hp>30?"#ffd23f":"#ff3b50",74,204,82*g.hp/100,12,2);
  if(g.msgT>0)glow("#ff1f5a",()=>text(g.msg,480,TOUCH?215:225,30,"#fff","center"));
  if(g.cut||g.done)return;const s=g.dist/UM;
  for(const c of cuts){const d=wrapD(c.s0,s);if(d>0&&d<140)glow("#ffb000",()=>text(c.side>0?"RACCOURCI : SERRE À DROITE ›":"‹ RACCOURCI : SERRE À GAUCHE",480,80,24,"#ffd23f","center"))}
  for(const tr of trains){const d=wrapD(tr.s,s),q=trainQ(tr,g.time);if(d>0&&d<140&&q>-60&&q-TRAIN_L<10&&Math.floor(performance.now()/250)%2)text("⚠ TRAIN !",480,112,30,"#ff3b50","center")}
}
function drawButtons(){
  for(const n of visible()){
    const [x,y,r]=BTN[n];disc(input.held[n]?"rgba(255,255,255,.4)":"rgba(0,0,0,.35)",x,y,r);
    arc(n==="nitro"?"#3df5ff":n==="brake"?"#ff5060":"rgba(255,255,255,.5)",x,y,r,0,6.29,3);
    if(n==="left"||n==="right"){const d=n==="left"?-1:1;ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(x+22*d,y);ctx.lineTo(x-12*d,y-22);ctx.lineTo(x-12*d,y+22);ctx.fill()}
    else if(n==="pause"){box("#fff",x-8,y-9,5,18);box("#fff",x+3,y-9,5,18)}
    else{ctx.save();ctx.translate(x,y-8);ctx.strokeStyle="#fff";ctx.fillStyle="#fff";ctx.lineWidth=3;ctx.lineJoin="round";
      if(n==="nitro"){ctx.beginPath();[[4,-17],[-10,3],[-1,3],[-5,17],[11,-5],[2,-5]].forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill()}
      else if(n==="brake"){arc("#fff",0,0,10,0,6.29,3);arc("#fff",0,0,16,2.4,3.9,3);arc("#fff",0,0,16,-.75,.75,3)}
      else{ctx.beginPath();ctx.moveTo(-9,4);ctx.lineTo(0,-13);ctx.lineTo(9,4);ctx.moveTo(-9,14);ctx.lineTo(0,-3);ctx.lineTo(9,14);ctx.stroke()}
      ctx.restore();text(n==="brake"?"FREIN":n==="gas"?"GAZ":"NITRO",x,y+22,11,"#fff","center")}
  }
  if(TOUCH&&save.set.touch==="glissière"){
    const j=[...pointers.values()].find(p=>p.stick),ox=j?j.ox:150,oy=j?j.oy:472;
    box("rgba(0,0,0,.35)",ox-100,oy-22,200,44,22);disc(j?"#3df5ff":"rgba(255,255,255,.65)",ox+input.stick*78,oy,29);
    text("‹",ox-84,oy-2,30,"#fff","center");text("›",ox+84,oy-2,30,"#fff","center");
  }
}
