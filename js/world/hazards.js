"use strict";
/* ---------- Mode fantastique : raccourcis, tremplins, bidons explosifs, trains ---------- */
var fanSel=false,cuts=[],hazards=[],trains=[];
const parts=[];
const metres=()=>LEN/UM;
const wrapD=(a,b)=>{const L=metres();return(((a-b)%L)+L*1.5)%L-L/2};
const TRAIN_L=36,trainQ=(tr,t)=>(((t*22+tr.ph)%170)+170)%170-70;
function setupHazards(){
  cuts=[];hazards=[];trains=[];if(!T.fantasy)return;
  const r=makeRng(T.seed+5),step=LEN/UM/N;
  const near=a0=>{let best=0,bd=9;for(let i=0;i<N;i++){const d=Math.abs(Math.atan2(Math.sin(Math.atan2(track[i].x,track[i].z)-a0),Math.cos(Math.atan2(track[i].x,track[i].z)-a0)));if(d<bd){bd=d;best=i}}return best};
  for(const [a0] of T.bumps){
    const i0=near(a0-.21),i1=near(a0+.21),A=track[i0],B=track[i1],len=Math.hypot(B.x-A.x,B.z-A.z),h=Math.atan2(B.x-A.x,B.z-A.z);
    const c={i0,i1,A,B,len,h,s0:i0*step,s1:i1*step,arc:((i1-i0+N)%N)*step};
    const p=cutAt(c,30/len,0).p,q=track[(i0+30)%N];
    c.side=Math.sign(-(p[0]-q.x)*Math.cos(q.h)+(p[2]-q.z)*Math.sin(q.h))||1;cuts.push(c);
  }
  const free=[];for(let s=150;s<metres()-120;s+=75)if(!cuts.some(c=>s>c.s0-70&&s<c.s1+30))free.push(s);
  for(let i=free.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[free[i],free[j]]=[free[j],free[i]]}
  for(let k=0;k<T.trains&&free.length;k++){const s=free.pop();trains.push({s,i:Math.round(s/step)%N,ph:r()*170});
    hazards.push({type:"ramp",s:s-27,x:k%2?.45:-.45,t:0})}
  const usable=free.filter(s=>!trains.some(t=>Math.abs(s-t.s)<80));
  for(let k=0;k<T.ramps&&usable.length;k++)hazards.push({type:"ramp",s:usable.pop(),x:[-.5,0,.5][Math.floor(r()*3)],t:0});
  let left=T.barrels;
  for(const s of usable){if(left<=0)break;const x=[-.62,-.2,.2,.62][Math.floor(r()*4)];hazards.push({type:"barrel",s,x,t:0});left--;
    if(left>0&&r()<.7){hazards.push({type:"barrel",s:s+9,x:clamp(x+(x>0?-.55:.55),-.7,.7),t:0});left--}}
}
function cutAt(c,u,lat=0){
  const h=c.h;
  return{p:[lerp(c.A.x,c.B.x,u)-Math.cos(h)*lat,lerp(c.A.y,c.B.y,u)+Math.sin(clamp(u,0,1)*3.14159)*3.2,lerp(c.A.z,c.B.z,u)+Math.sin(h)*lat],h,pitch:Math.atan(Math.cos(clamp(u,0,1)*3.14159)*3.2*3.14159/c.len),c:0};
}
const mePos=()=>g.cut?cutAt(g.cut.c,g.cut.u,g.x*HW):at(g.dist/UM,g.x*HW);
const railGap=(i,s)=>trains.some(t=>Math.abs(i-t.i)<4)||cuts.some(c=>s===c.side&&((i-c.i0+N)%N<55||(c.i1-i+N)%N<55));
function nearCut(p){
  const seg=(ax,az,bx,bz,d)=>{const dx=bx-ax,dz=bz-az,t=clamp(((p[0]-ax)*dx+(p[2]-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(p[0]-ax-dx*t,p[2]-az-dz*t)<d};
  return cuts.some(c=>seg(c.A.x,c.A.z,c.B.x,c.B.z,15))||trains.some(t=>{const s=track[t.i],x=Math.cos(s.h)*95,z=-Math.sin(s.h)*95;return seg(s.x-x,s.z-z,s.x+x,s.z+z,9)});
}
/* ponts des raccourcis et voies ferrées, construits avec le tronçon */
function hazardWorld(b,c0,end){
  for(const c of cuts){
    const n=Math.ceil(c.len/3);
    for(let k=0;k<n;k++){const i=(c.i0+Math.floor(k/n*((c.i1-c.i0+N)%N)))%N;if(i<c0||i>=end)continue;
      const u=k/n,v=(k+1)/n,P=(q,l,up=0)=>add(cutAt(c,q,l).p,[0,up,0]);
      b.quad(P(u,-5,.06),P(u,5,.06),P(v,5,.06),P(v,-5,.06),k%2?[.24,.17,.1]:[.3,.21,.12],0);
      for(const s of[-1,1]){b.quad(P(u,s*4.6,.08),P(u,s*5,.08),P(v,s*5,.08),P(v,s*4.6,.08),[1,.82,.1],4);
        if(k>5&&k<n-6){b.quad(P(u,s*5.1,.8),P(v,s*5.1,.8),P(v,s*5.1,1),P(u,s*5.1,1),[.8,.1,.08],0);
          if(k%3===0){const p=P(u,s*5.1,.45);b.box(p[0],p[1],p[2],.22,1,.22,[.8,.1,.08],0,c.h);
            const q=P(u,s*4,0);b.box(q[0],(q[1]-7)/2,q[2],.6,Math.max(.5,q[1]+7),.6,[.25,.22,.22],0,c.h)}}}
    }
    if(c.i0>=c0&&c.i0<end){const t=track[c.i0],sg=(x,y)=>[t.x-Math.cos(t.h)*x,t.y+y,t.z+Math.sin(t.h)*x],p=sg(c.side*11.5,0),q=sg(c.side*11.5,5);
      b.box(p[0],p[1]+2,p[2],.3,4.5,.3,[.2,.2,.22],0,t.h);b.box(q[0],q[1],q[2],4.4,1.8,.2,[1,.8,0],9,t.h);
      const f=[Math.sin(t.h)*-.14,0,Math.cos(t.h)*-.14],A=(x,y)=>add(sg(c.side*11.5+x*c.side,5+y),f);
      b.tri(A(-1.4,.25),A(.3,.25),A(.3,-.25),[.02,.02,.02],0);b.tri(A(-1.4,.25),A(.3,-.25),A(-1.4,-.25),[.02,.02,.02],0);b.tri(A(.3,.7),A(1.5,0),A(.3,-.7),[.02,.02,.02],0)}
  }
  for(const tr of trains){if(tr.i<c0||tr.i>=end)continue;const t=track[tr.i],P=(lat,ds,up)=>[t.x-Math.cos(t.h)*lat+Math.sin(t.h)*ds,t.y+up,t.z+Math.sin(t.h)*lat+Math.cos(t.h)*ds];
    for(const d of[-1.1,1.1])b.quad(P(-90,d-.12,.09),P(90,d-.12,.09),P(90,d+.12,.09),P(-90,d+.12,.09),[.65,.66,.72],3);
    for(let l=-90;l<90;l+=2.2){const p=P(l,0,.03);b.box(p[0],p[1],p[2],.7,.08,3.4,[.2,.12,.07],0,t.h)}
    for(const s of[-1,1]){const p=P(s*10,-4,0);b.box(p[0],p[1]+1.8,p[2],.22,3.6,.22,[.9,.9,.9],0,t.h);b.box(p[0],p[1]+3.6,p[2],1.5,.6,.3,[.08,.08,.08],0,t.h)}}
}
let fanMesh=null;
function fanMeshes(){
  if(fanMesh)return fanMesh;
  const ramp=new Builder();{const P=(x,y,z)=>[x,y,z],w=2.3;
    ramp.quad(P(-w,.02,-3),P(w,.02,-3),P(w,1.3,2),P(-w,1.3,2),[1,.55,0],0);
    for(let k=0;k<3;k++){const z=-2.4+k*1.5,y=.04+(z+3)*.256;for(const s of[-1,1])ramp.quad(P(0,y+.22,z+.8),P(0,y+.09,z+.3),P(s*1.6,y-.04,z-.2),P(s*1.6,y+.09,z+.3),[1,1,.6],4)}
    for(const s of[-w,w])ramp.tri(P(s,0,-3),P(s,0,2),P(s,1.3,2),[.15,.15,.17],0);ramp.quad(P(-w,0,2),P(w,0,2),P(w,1.3,2),P(-w,1.3,2),[.12,.12,.14],0)}
  const barrel=new Builder();barrel.cone(0,0,0,.75,.75,1.6,12,[.85,.06,.03]);barrel.cone(0,.55,0,.78,.78,.45,12,[1,.8,0],9);barrel.cone(0,1.6,0,.75,.05,.12,12,[.3,.03,.02]);
  const train=new Builder();
  train.box(4,2,0,8,2.8,3,[.75,.07,.05],3);train.box(6,3.7,0,3.4,1,2.9,[.12,.12,.14],0);train.box(1.3,3.8,0,.8,1.2,.8,[.1,.1,.1],0);train.box(-.05,2.1,0,.15,.6,1.6,[1,.95,.7],4);train.box(0,.8,0,.6,.7,3.2,[1,.75,0],0);
  [[13.5,[.12,.3,.6]],[22.5,[.1,.45,.22]],[31.5,[.7,.45,.08]]].forEach(([x,c])=>{train.box(x,2.1,0,8.4,2.9,3,c,3);train.box(x,3.65,0,8.6,.25,3.1,[.15,.15,.17],0);for(let k=-3;k<=3;k+=2)train.box(x+k,2.5,0,1.2,.8,3.06,[1,.85,.5],9)});
  for(let x=1.5;x<35;x+=3)train.box(x,.5,0,1.1,1,3.1,[.05,.05,.06],0);
  return fanMesh={ramp:ramp.mesh(),barrel:barrel.mesh(),train:train.mesh()};
}
function drawHazards(cam,me){
  if(!g.fan)return;const M=fanMeshes(),near=p=>Math.hypot(p[0]-me[0],p[2]-me[2])<420;
  for(const h of hazards){if(h.type==="barrel"&&h.t>0)continue;const q=at(h.s,h.x*HW);if(!near(q.p))continue;drawMesh(M[h.type],place(q.p,q.h,q.pitch));
    if(h.type==="barrel")quadFx(glows,add(q.p,[0,1.9,0]),[cam.r[0]*.7,0,cam.r[2]*.7],[0,.7,0],[1,.45,.05],.5+.4*Math.sin(performance.now()/120))}
  for(const tr of trains){const q=trainQ(tr,g.time),o=at(tr.s,q);if(!near(o.p))continue;drawMesh(M.train,place(o.p,o.h));
    quadFx(glows,add(at(tr.s,q+.3).p,[0,2.1,0]),[cam.r[0]*3,0,cam.r[2]*3],[0,3,0],[1,.9,.6],.8);
    if(q>-55&&q-TRAIN_L<10){const b=Math.floor(performance.now()/220)%2;for(const s of[-1,1])quadFx(glows,add(at(tr.s-4,s*10+(b?.45:-.45)).p,[0,3.6,0]),[cam.r[0]*1.2,0,cam.r[2]*1.2],[0,1.2,0],[1,.05,.02],1)}}
}
/* explosions, étincelles, fumée */
function part(p,v,life,size,col,a,smoke,grav=0){if(parts.length<600)parts.push({p,v,life,size,col,a,smoke,grav,t:performance.now()})}
function boomFx(p){for(let i=0;i<34;i++)part(add(p,[0,.8,0]),[rnd(-9,9),rnd(1,12),rnd(-9,9)],rnd(.35,.8),rnd(.6,1.8),[1,rnd(.25,.8),.05],1,false,9);
  for(let i=0;i<16;i++)part(add(p,[0,1,0]),[rnd(-4,4),rnd(2,7),rnd(-4,4)],rnd(.9,1.8),rnd(1.1,2.4),[.08,.07,.07],.75,true);
  for(let i=0;i<30;i++)part(add(p,[0,.6,0]),[rnd(-18,18),rnd(3,16),rnd(-18,18)],rnd(.5,1.1),.12,[1,.8,.3],1,false,25);boom()}
function sparks(p,n){for(let i=0;i<n;i++)part(add(p,[0,.5,0]),[rnd(-8,8),rnd(1,7),rnd(-8,8)],rnd(.2,.5),.09,[1,rnd(.6,.9),.2],1,false,22)}
function puffFx(p,d){part(add(p,[rnd(-.4,.4),0,rnd(-.4,.4)]),[rnd(-1,1),rnd(2,4),rnd(-1,1)],rnd(.5,1),rnd(.35,.8),d>.6?[.05,.05,.05]:[.4,.4,.42],.6,true);if(d>.7)part(p,[0,rnd(1,3),0],.25,rnd(.3,.6),[1,.45,.05],1,false)}
function drawParts(cam){
  const now=performance.now();
  for(let i=parts.length-1;i>=0;i--){const q=parts[i],t=(now-q.t)/1000,k=t/q.life;if(k>=1){parts.splice(i,1);continue}
    const p=[q.p[0]+q.v[0]*t,q.p[1]+q.v[1]*t-q.grav*t*t/2,q.p[2]+q.v[2]*t],s=q.size*(q.smoke?1+k*1.6:1);
    quadFx(q.smoke?shades:glows,p,[cam.r[0]*s,cam.r[1]*s,cam.r[2]*s],[cam.u[0]*s,cam.u[1]*s,cam.u[2]*s],q.col,q.a*(1-k))}
}
function thud(){if(!audio||!save.set.sound)return;const t=audio.currentTime+.01;hit_(t,500,"lowpass",.25,.7)}
const say2=m=>{g.msg=m;g.msgT=2};
function hurt(d){
  if(!g.fan||g.wreck>0||g.done)return;g.hp=Math.max(0,g.hp-d);
  if(g.hp<=0){g.wreck=2.4;g.speed*=.25;g.shake=1;boomFx(mePos().p);say2("VOITURE DÉTRUITE !")}
}
function hurtAI(a,d,byMe){
  if(a.dead>0)return;a.hp-=d;
  if(a.hp<=0){a.hp=0;a.dead=3.5;a.y=.01;a.vy=7;boomFx(at(a.d/UM,a.x*HW).p);if(byMe){g.kills++;say2(a.name.toUpperCase()+" DÉTRUIT ! +50")}}
}
const trainHits=(tr,lat)=>{const q=trainQ(tr,g.time);return lat>q-TRAIN_L-1&&lat<q+1};
const crossed=(s,a,b)=>wrapD(s,a)>0&&wrapD(s,b)<=0;
function playerHazards(a,b){
  if(g.cut)return;
  for(const c of cuts){const d=wrapD(b,c.s0);if(d>=0&&d<14&&g.x*c.side>.3&&g.y<=0){g.cut={c,u:d/c.arc,base:g.dist-d*UM};say2("RACCOURCI !");return}}
  const lat=g.x*HW;
  for(const h of hazards){
    if(!crossed(h.s,a,b)||g.y>1)continue;const d=Math.abs(lat-h.x*HW);
    if(h.type==="ramp"&&d<2.9&&g.y<=0&&g.speed>60){g.vy=Math.min(13,g.speed*.055);g.y=.02;g.nitro=clamp(g.nitro+.25,0,1);say2("SAUT !")}
    if(h.type==="barrel"&&d<1.9&&h.t<=0){h.t=14;boomFx(at(h.s,h.x*HW).p);g.speed*=.5;g.shake=1;g.vy=6;g.y=.02;hurt(30)}
  }
  for(const tr of trains)if(Math.abs(wrapD(tr.s,b))<2.4||crossed(tr.s,a,b))if(g.y<2&&g.wreck<=0&&trainHits(tr,lat)&&!(tr.cd>g.time)){
    tr.cd=g.time+1.5;g.speed*=.2;g.shake=1;g.vy=8;g.y=.02;boomFx(mePos().p);say2("PERCUTÉ PAR LE TRAIN !");hurt(55)}
}
function trainAhead(a){
  const s=a.d/UM,lat=a.x*HW;
  return trains.some(tr=>{const d=wrapD(tr.s,s);if(d<4||d>65||a.y>0)return false;const eta=d/(Math.max(a.v,60)*.275),q=trainQ(tr,g.time+eta);return lat>q-TRAIN_L-5&&lat<q+5});
}
function aiHazards(a,before){
  const s=a.d/UM;
  for(const h of hazards){
    const d=wrapD(h.s,s);
    if(crossed(h.s,before,s)&&Math.abs(a.x-h.x)*HW<(h.type==="ramp"?2.9:1.9)){
      if(h.type==="ramp"&&a.y<=0){a.vy=Math.min(13,a.v*.055);a.y=.02}
      else if(h.type==="barrel"&&h.t<=0&&a.y<=1){h.t=14;boomFx(at(h.s,h.x*HW).p);a.v*=.5;a.vy=6;a.y=.02;hurtAI(a,35,false)}
    }
    if(h.type==="barrel"&&h.t<=0&&d>0&&d<45&&Math.abs(a.x-h.x)<.32)return h.x>0?h.x-.55:h.x+.55;
  }
  return null;
}
