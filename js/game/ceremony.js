"use strict";
/* ---------- Cérémonie de fin de coupe ---------- */
let cer=null,cerMeshes=null;
const SKIN=[[.45,.27,.17],[.85,.62,.46],[.66,.44,.3],[.3,.18,.12]];
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1])};
const RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1])};
function driverMesh(suit,skin){
  const body=new Builder(),leg=new Builder(),arm=new Builder(),white=[.92,.93,.95],dark=[.05,.05,.07];
  body.cone(0,.82,0,.23,.29,.66,10,suit,0);body.cone(0,1.48,0,.29,.1,.09,10,suit);body.box(0,1.18,0,.56,.09,.52,white,0);body.box(0,.86,0,.46,.1,.4,dark,0);
  body.cone(0,1.55,0,.08,.08,.1,8,skin);puff(body,0,1.82,0,.21,skin);body.cone(0,1.89,0,.225,.19,.1,10,dark);body.cone(0,1.99,0,.19,.02,.07,10,dark);
  for(const s of[-1,1])body.box(s*.075,1.84,.205,.045,.035,.02,dark,0);body.box(0,1.74,.205,.1,.025,.02,[.35,.08,.08],0);
  leg.cone(0,-.82,0,.095,.13,.82,8,suit);leg.box(0,-.82,.06,.2,.12,.34,dark,0);
  arm.cone(0,-.58,0,.065,.095,.58,8,suit);puff(arm,0,-.64,0,.075,skin);
  return{body:body.mesh(),leg:leg.mesh(),arm:arm.mesh()};
}
function cerBuild(){
  if(cerMeshes)return cerMeshes;
  const st=new Builder();
  st.quad([-60,-.02,-60],[-60,-.02,60],[60,-.02,60],[60,-.02,-60],[.05,.05,.08],0);
  st.quad([-3.4,0,-.5],[-3.4,0,5],[3.4,0,5],[3.4,0,-.5],[.55,.02,.07],0);
  st.box(0,2.5,-13.3,30,5,.3,[.07,.07,.13],0);screen(st,[0,3.6,-13],13,3.25,[0,0,1],0,13);
  for(const s of[-1,1]){screen(st,[s*11,3,-12.9],6,3,[0,0,1],s>0?1:5);
    for(const x of[8,15]){st.box(s*x,3.5,-12,.25,7,.25,[.2,.2,.25],3);st.box(s*x,7.1,-11.8,1.6,.7,.5,[1,.95,.8],4)}}
  for(let i=-14;i<=14;i++)st.box(i,.03,-12,.7,.06,.2,i%2?[.1,.9,1]:[1,.15,.7],4);
  const cups=[[1,.72,.12],[.82,.85,.9],[.8,.45,.2]].map(c=>{const b=new Builder();b.box(0,.05,0,.3,.1,.3,[.08,.06,.05],0);const k=c.map(v=>v*.75);b.cone(0,.1,0,.06,.06,.2,10,k,4);b.cone(0,.3,0,.08,.26,.34,14,k,4);b.cone(0,.62,0,.28,.28,.04,14,c,4);
    for(const s of[-1,1]){b.box(s*.3,.52,0,.14,.04,.05,k,4);b.box(s*.35,.44,0,.04,.19,.05,k,4);b.box(s*.27,.36,0,.18,.04,.05,k,4)}return b.mesh()});
  return cerMeshes={stage:st.mesh(),cups,drivers:{},doors:{}};
}
function startCeremony(rows,C,done){
  cerBuild();
  const name=r=>r.me?"you":r.name,prize=i=>Math.round(C.prize*[1,.6,.35][i]);
  const [p1,p2,p3]=rows,losers=rows.slice(3,8),l1=losers[0]||p3,l2=losers[1]||losers[0]||p2;
  const lines=[
    {w:0,r:p1,v:[1.05,1,0],en:"What a race! You two really pushed me to the limit.",fr:"Quelle course ! Vous m'avez vraiment poussé à fond."},
    {w:1,r:p2,v:[.8,.98,1],shake:true,en:"Congratulations! That last lap was amazing.",fr:"Félicitations ! Ce dernier tour était incroyable."},
    {w:2,r:p3,v:[1.35,1.05,2],en:"Great driving. But next time, I'm coming for that gold!",fr:"Bien conduit. Mais la prochaine fois, l'or est pour moi !"},
    {w:3,r:l1,v:[.65,1,3],en:"Did you see that overtake? I still can't believe it.",fr:"Tu as vu ce dépassement ? Je n'en reviens pas."},
    {w:4,r:l2,v:[1.2,1.08,4],en:"Relax. We'll get them in the next cup.",fr:"Du calme. On les aura à la prochaine coupe."},
    {w:-1,who:"Speaker",v:[.9,.92,5],d:8.5,award:true,en:`Third place, ${name(p3)}! Second place, ${name(p2)}! And your champion... ${name(p1)}!`,fr:`3e : ${p3.name} (+${prize(2)}) · 2e : ${p2.name} (+${prize(1)}) · Champion : ${p1.name} (+${prize(0)} crédits)`},
    {w:0,r:p1,v:[1.05,1,0],d:5,en:"This one is for the whole team. Thank you!",fr:"Celle-ci, c'est pour toute l'équipe. Merci !"}];
  let t=9;for(const l of lines){l.t=t;l.d=l.d||4.2;t+=l.d}
  cer={rows,lines,end:t+2,t0:performance.now(),line:-1,done,title:`${C.name} · Podium`,prize};
  show("ceremony");$("cerTitle").textContent=cer.title;$("cerWho").textContent=$("cerEn").textContent=$("cerFr").textContent="";$("cerSkip").textContent="Passer";
  if(musicBus)musicBus.gain.value=.18;
}
function endCeremony(){if(!cer)return;const d=cer.done;cer=null;window.speechSynthesis&&speechSynthesis.cancel();if(musicBus)musicBus.gain.value=.55;d()}
$("cerSkip").onclick=endCeremony;
$("cerDemo").onclick=()=>{startAudio();const C=CUPS[0];
  startCeremony(["Toi","Awa","Kenji","Lucas","Inès","Moussa","Sofia","Diego"].map((n,i)=>({name:n,me:!i,model:i?[7,3,6,2,5,1,4][i-1]:save.car,look:i?{paint:(i+1)%8,stripe:0,wing:i%3,rim:i%4,neon:0}:save.look[save.car]})),C,()=>go("cups"))};
function speak(l){
  if(!window.speechSynthesis||!save.set.sound)return;speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(l.en),en=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
  u.lang="en-US";if(en.length)u.voice=en[l.v[2]%en.length];u.pitch=l.v[0];u.rate=l.v[1];speechSynthesis.speak(u);
}
const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
function renderCeremony(now){
  if(!cer)return;
  const t=(now-cer.t0)/1000,M=cerBuild(),rows=cer.rows;
  let cur=-1;cer.lines.forEach((l,i)=>{if(t>=l.t&&t<l.t+l.d)cur=i});
  if(cur!==cer.line){cer.line=cur;const l=cer.lines[cur];
    if(l){$("cerWho").textContent=l.r?(l.r.me?"Toi":l.r.name):l.who;$("cerEn").textContent=`« ${l.en} »`;$("cerFr").textContent=l.fr;speak(l);if(l.award)boom()}}
  if(t>cer.end)$("cerSkip").textContent="Voir le classement";
  const line=cer.lines[cur],award=t>=cer.lines[5].t,aw=t-cer.lines[5].t;
  /* places : voitures et pilotes */
  const CAR=[[0,-4.6,0],[-5,-3.8,.18],[5,-3.8,-.18],[-10.5,-2.5,.8],[10.5,-2.5,-.8],[-11.5,3,1.35],[11.5,3,-1.35],[-13,-7,.6]];
  const LINE=[[0,.6],[-1.55,.9],[1.55,.9]],LOSE=[[-6.6,.2,1.1],[6.6,.2,-1.1],[-7.6,1.1,2.4],[7.6,1.1,-2.4],[-8.6,-.4,.7]];
  const people=rows.slice(0,8).map((r,i)=>{
    const c=CAR[i],top=i<3;let x,z,yaw,walk=0,show_=true;
    if(top){const k=ease((t-5.8)/2.6),dx=c[0]+1.65,dz=c[1]+(t<4.6?0:0);x=lerp(dx,LINE[i][0],k);z=lerp(dz,LINE[i][1],k);show_=t>4.9;walk=k>0&&k<1?Math.sin(t*9)*.6:0;
      yaw=k<1?Math.atan2(LINE[i][0]-dx,LINE[i][1]-dz):0;
      if(line&&line.shake&&i<2)yaw=i?1.35:-1.35}
    else{const p=LOSE[i-3];x=p[0];z=p[1];yaw=p[2]}
    return{r,i,c,x,z,yaw,walk,show:show_,top};
  });
  const speaker=line&&line.w>=0?people[Math.min(line.w,people.length-1)]:null;
  let eye=[Math.sin(t*.25)*3.5,3.4,12.5],to=[0,1.1,-2],fov=.82;
  if(speaker&&!award){const s=speaker.top?1:(speaker.x<0?1:-1);
    if(speaker.top){eye=[speaker.x*.5+1.1,1.95,speaker.z+4.4];to=[speaker.x,1.45,speaker.z];fov=.7;if(line.shake){eye=[-.78,1.8,5.2];to=[-.78,1.3,.7]}}
    else{eye=[speaker.x+s*2.6,2.1,speaker.z+4.2];to=[speaker.x,1.3,speaker.z];fov=.75}}
  else if(award){eye=[Math.sin(aw*.4)*1.4,1.8,8.6-ease(aw/10)];to=[0,1.8,0];fov=.75}
  const env={top:[.02,.025,.09],low:[.4,.3,.55],fog:[.03,.02,.07],sunDir:norm([.35,.65,.7]),sunCol:[1.4,1.3,1.2],night:.12,fogK:.008};
  const cam={eye,at:to,fov};
  render(cam,env,()=>{
    drawMesh(M.stage,IDENT);
    for(const p of people){
      const {c,i,r}=p,park=ease((t-i*.25)/4),cz=c[1]-(p.top?(1-park)*7:0);
      car(r.model,r.look,[c[0],0,cz],c[2],0,cam,{showroom:true,spin:park*14,brake:t>3&&t<4.6});
      if(p.top){const col=hex(PAINTS[r.look.paint]),key=r.look.paint;
        if(!M.doors[key]){const b=new Builder();b.box(0,.68,-.55,.07,.5,1.15,col,3);M.doors[key]=b.mesh()}
        const open=ease((t-4.4)/.6)*(1-ease((t-8)/.8));if(open>0)drawMesh(M.doors[key],place([c[0]+.98,0,cz+.5],-open*1.15))}
      if(!p.show)continue;
      const key=r.look.paint+"-"+i%4;const D=M.drivers[key]||(M.drivers[key]=driverMesh(hex(PAINTS[r.look.paint]),SKIN[i%4]));
      const talk=speaker===p,bob=talk?Math.sin(t*7)*.02:Math.sin(t*1.7+i)*.008,base=place([p.x,bob,p.z],p.yaw);
      drawMesh(D.body,base);
      for(const s of[-1,1]){
        drawMesh(D.leg,mul(base,mul(place([s*.13,.84,0],0),RX(s*p.walk))));
        let fwd=-s*p.walk*.7,out=s*.12;
        if(talk)fwd=.5+Math.sin(t*5+s*2)*.45;
        else if(!p.top&&Math.sin(t*1.9+i*2.1)>.55&&s>0)fwd=.6+Math.sin(t*6)*.3;
        if(line&&line.shake&&i<2){const right=i?s>0:s<0;if(right)fwd=1.25+Math.sin(t*9)*.18;else fwd=0}
        if(p.top&&award&&aw>[5.2,3,1][i])fwd=2.75;
        drawMesh(D.arm,mul(base,mul(place([s*.34,1.47,0],0),mul(RZ(out),RX(-fwd)))));
      }
      quadFx(shades,[p.x,.02,p.z],[.55,0,0],[0,0,.55],[0,0,0],.8);
      if(p.top&&award&&aw>[5.2,3,1][i]){const sc=[1.25,1,.9][i];drawMesh(M.cups[i],place(add([p.x,2.08,p.z],[Math.sin(p.yaw)*.35,0,Math.cos(p.yaw)*.35]),p.yaw,0,sc));
        quadFx(glows,[p.x,2.5,p.z+.4],[cam.r[0]*.8,0,cam.r[2]*.8],[0,.8,0],[[1,.8,.3],[.8,.85,1],[1,.55,.25]][i],.3)}
    }
    if(award)for(let k=0;k<150;k++){const x=((k*7.31)%16)-8,y=6-((k*3.17+aw*(1+k%4*.3))%6),z=((k*5.77)%9)-3,a=Math.sin(aw*5+k);
      quadFx(glows,[x+Math.sin(aw+k)*.4,y,z],[.06*a,.02,0],[0,.04,0],NEONC[k%5],.85)}
  });
}
