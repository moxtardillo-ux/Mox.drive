"use strict";
/* ---------- Route de montagne à l'ouest d'Ocean Beach ---------- */
const MW=8,road=[],loop=[];
{ const access=[[-248,0,0],[-330,0,0],[-385,14,3],[-440,42,9],[-500,82,17],[-560,92,25],[-620,66,31],[-660,28,34],[-680,0,34]];
  for(let i=0;i<=72;i++){const a=i/72*6.28318,R=200+26*Math.sin(3*a)*Math.sin(a/2)**2;
    loop.push([-880+Math.cos(a)*R,Math.sin(a)*R,34+22*Math.sin(a/2)**2])}
  for(const l of[access,loop])for(let i=0;i<l.length-1;i++)road.push([l[i],l[i+1]]);
}
function nearRoad(x,z){
  let best=null;
  for(const [a,b] of road){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);
    if(!best||d<best.d)best={d,x:px,z:pz,y:lerp(a[2],b[2],t),h:Math.atan2(dx,dz),slope:(b[2]-a[2])/Math.hypot(dx,dz)}}
  return best;
}
function buildMountain(b,r){
  const snow=[.86,.89,.96],rock=[.36,.33,.34],grass=[.34,.42,.26],tone=y=>y>24?snow:y>9?rock:grass;
  const keep=T;T=TRACKS[4];
  road.forEach(([a,c],i)=>{
    const h=Math.atan2(c[0]-a[0],c[1]-a[1]),nx=-Math.cos(h),nz=Math.sin(h),P=(p,l,up=0)=>[p[0]+nx*l,p[2]+up,p[1]+nz*l];
    b.quad(P(a,-MW,.03),P(a,MW,.03),P(c,MW,.03),P(c,-MW,.03),[.12,.13,.15],7);
    b.quad(P(a,-.12,.05),P(a,.12,.05),P(c,.12,.05),P(c,-.12,.05),[.95,.8,.2],0);
    const y=(a[2]+c[2])/2;
    for(const s of[-1,1]){
      const out=p=>{const w=MW+3+p[2]*1.3;return[p[0]+nx*s*w,-1,p[1]+nz*s*w]};
      b.quad(P(a,s*MW),P(c,s*MW),P(c,s*(MW+2.5),-.2),P(a,s*(MW+2.5),-.2),tone(y),8);
      b.quad(P(a,s*(MW+2.5),-.2),P(c,s*(MW+2.5),-.2),out(c),out(a),tone(y*.8),8);
      if(y>6){b.quad(P(a,s*(MW+.4),.55),P(c,s*(MW+.4),.55),P(c,s*(MW+.4),.9),P(a,s*(MW+.4),.9),[.6,.62,.66],3);
        const q=P(a,s*(MW+.5));b.box(q[0],q[1]+.4,q[2],.16,.9,.16,[.2,.2,.22],0)}
      if(i%2===0){const k=r()*.7+.15,w=MW+4+k*a[2]*1.3,q=[a[0]+nx*s*w,a[2]*(1-k)-1,a[1]+nz*s*w];if(nearRoad(q[0],q[2]).d>MW+5)deco(b,q,r,h,s)}
    }
  });
  /* le grand sommet et la chaîne autour */
  b.cone(-880,-2,0,155,52,110,28,rock,8);b.cone(-880,108,0,52,1,80,28,snow,8);
  for(const [x,z,s] of[[-1350,-350,300],[-1400,250,360],[-1100,560,260],[-1050,-580,280],[-650,-560,200],[-620,520,190]]){
    b.cone(x,-3,z,s,s*.3,s*.55,18,rock,8);b.cone(x,s*.55-3,z,s*.3,2,s*.25,18,snow,8)}
  T=keep;
  const s=loop[36];
  spots.push({x:s[0],z:s[1],y:s[2],name:"Circuit Alpine Summit",hint:"Lancer la course",col:[.3,.7,1],track:4});
}
