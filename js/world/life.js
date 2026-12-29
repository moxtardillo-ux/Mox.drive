"use strict";
/* ---------- La ville vivante : circulation, passants, bateaux ---------- */
const traffic=[],walkers=[];let lifeMesh=null;
const nodePos=([i,j])=>[XS[i],ZS[j]];
function nextNode(from,at_){
  const [i,j]=at_,o=[[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(([a,b])=>a>=0&&a<XS.length&&b>=0&&b<ZS.length);
  const fwd=o.filter(n=>n[0]!==from[0]||n[1]!==from[1]);return fwd[Math.floor(Math.random()*fwd.length)]||from;
}
function initLife(){
  if(traffic.length)return;
  const r=makeRng(909);
  for(let k=0;k<26;k++){
    const a=[Math.floor(r()*XS.length),Math.floor(r()*ZS.length)],b=nextNode(a,a),c={a,b,t:r()*.8,v:0,cruise:8+r()*6,model:Math.floor(r()*7),x:0,z:0,yaw:0,spin:0,
      look:{paint:Math.floor(r()*8),stripe:0,wing:0,rim:Math.floor(r()*4),neon:0}};
    moveCar(c,0);if(Math.hypot(c.x-216,c.z+60)>30)traffic.push(c);
  }
  for(let k=0;k<110;k++){
    const i=Math.floor(r()*(XS.length-1)),j=Math.floor(r()*(ZS.length-1)),beach=k%6===0;
    const box_=beach?[232,285,ZS[j],ZS[j+1]]:[XS[i]+RW+1.6,XS[i+1]-RW-1.6,ZS[j]+RW+1.6,ZS[j+1]-RW-1.6];
    walkers.push({box:box_,u:r()*400,v:(1+r()*.9)*(r()<.5?-1:1),suit:Math.floor(r()*8),skin:Math.floor(r()*4),x:0,z:0,yaw:0,ox:0,oz:0});
  }
}
/* voie de droite, d'un carrefour au suivant */
function moveCar(c,dt){
  const [ax,az]=nodePos(c.a),[bx,bz]=nodePos(c.b),len=Math.hypot(bx-ax,bz-az)||1,dx=(bx-ax)/len,dz=(bz-az)/len;
  c.t+=c.v*dt/len;
  if(c.t>=1){const old=c.a;c.a=c.b;c.b=nextNode(old,c.a);c.t=0;return moveCar(c,0)}
  const tx=ax+dx*len*c.t-dz*4,tz=az+dz*len*c.t+dx*4,k=dt?Math.min(1,dt*6):1;
  c.x+=(tx-c.x)*k;c.z+=(tz-c.z)*k;
  const d=Math.atan2(dx,dz)-c.yaw;c.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k;
}
function updateLife(dt){
  for(const c of traffic){
    const f=[Math.sin(c.yaw),Math.cos(c.yaw)],ahead=o=>{const x=o.x-c.x,z=o.z-c.z,d=x*f[0]+z*f[1];return d>0&&d<10&&Math.abs(x*f[1]-z*f[0])<2.6};
    const stop=ahead(me)||traffic.some(o=>o!==c&&ahead(o)&&!(Math.cos(o.yaw-c.yaw)<-.5));
    c.v+=clamp((stop?0:c.cruise)-c.v,-22*dt,5*dt);moveCar(c,dt);c.spin+=c.v*2.6*dt;
    /* choc avec le joueur */
    const x=me.x-c.x,z=me.z-c.z,d=Math.hypot(x,z);
    if(d<3.6&&d>0&&me.y<2){me.x=c.x+x/d*3.6;me.z=c.z+z/d*3.6;if(Math.abs(me.v)>15)thud();me.v*=.6;c.v*=.5}
  }
  for(const w of walkers){
    const [x0,x1,z0,z1]=w.box,a=x1-x0,b=z1-z0,per=2*(a+b);w.u=((w.u+w.v*dt)%per+per)%per;let u=w.u,x,z,yaw;
    if(u<a){x=x0+u;z=z0;yaw=1.5708}else if(u<a+b){x=x1;z=z0+u-a;yaw=0}else if(u<2*a+b){x=x1-(u-a-b);z=z1;yaw=-1.5708}else{x=x0;z=z1-(u-2*a-b);yaw=3.14159}
    /* les passants s'écartent quand une voiture arrive : on ne les renverse pas */
    const dx=x+w.ox-me.x,dz=z+w.oz-me.z,d=Math.hypot(dx,dz);
    if(d<5){const k=(5-d)/(d||1);w.ox+=dx*k;w.oz+=dz*k}else{w.ox*=1-Math.min(1,dt);w.oz*=1-Math.min(1,dt)}
    w.x=x+w.ox;w.z=z+w.oz;w.yaw=w.v<0?yaw+3.14159:yaw;
  }
}
function drawLife(cam,now){
  const t=now/1000,M=lifeMesh||(lifeMesh=(()=>{const boat=new Builder();
    boat.box(0,.2,0,3,1,9,[.95,.95,.96],1);boat.box(0,1,-1.5,2.2,.9,3,[.2,.35,.55],2);boat.cone(0,.7,1.5,.1,.08,9,6,[.8,.8,.82],3);
    boat.tri([0,9.4,1.5],[0,2,1.5],[0,2,5],[.96,.94,.9],0);return{boat:boat.mesh(),people:{}}})());
  const dist=o=>Math.hypot(o.x-me.x,o.z-me.z);
  for(const c of traffic){const d=dist(c);if(d<240)car(c.model,c.look,[c.x,0,c.z],c.yaw,0,cam,{low:d>30,spin:c.spin,brake:c.v<2})}
  for(const w of walkers){
    if(dist(w)>110)continue;
    const key=w.suit+"-"+w.skin,D=M.people[key]||(M.people[key]=driverMesh(hex(PAINTS[w.suit]),SKIN[w.skin]));
    const sw=Math.sin(t*5*Math.abs(w.v)+w.u)*.5,base=place([w.x,w.x>232?-.15:.07,w.z],w.yaw,0,.92);
    drawMesh(D.body,base);
    for(const s of[-1,1]){drawMesh(D.leg,mul(base,mul(place([s*.13,.84,0],0),RX(s*sw))));drawMesh(D.arm,mul(base,mul(place([s*.34,1.47,0],0),mul(RZ(s*.1),RX(s*sw*.8)))))}
  }
  [[340,-220,1],[420,40,-1],[520,260,1],[380,190,-1],[700,-80,1]].forEach(([x,z,s],i)=>{const zz=((z+s*t*(3+i)+500)%1000+1000)%1000-500;
    drawMesh(M.boat,place([x,-.45+Math.sin(t+i)*.08,zz],s>0?0:3.14159,0,1.2))});
}
