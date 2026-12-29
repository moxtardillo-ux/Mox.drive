"use strict";
/* ---------- Circuits en boucle ---------- */
let T,track,N,LEN,world=[],far=null,floods=[],lamps=[],shines=[],mapPts=[];
function setTrack(i){
  if(T===TRACKS[i])return;T=TRACKS[i];T.sunDir=norm(T.sun);
  let seed=T.seed*7919;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const ph=[r()*6.28,r()*6.28,r()*6.28,r()*6.28],dense=[];
  for(let k=0;k<=4000;k++){const a=k/4000*6.28318;let R=500*(1+.18*Math.sin(2*a+ph[0])+.1*Math.sin(3*a+ph[1])+.04*Math.sin(5*a+ph[2])+.016*Math.sin(9*a+ph[3]));for(const [a0,amp] of T.bumps||[]){const d=Math.atan2(Math.sin(a-a0),Math.cos(a-a0));R+=amp*Math.exp(-((d/.085)**2))}dense.push([Math.sin(a)*R,Math.cos(a)*R])}
  const cum=[0];for(let k=1;k<dense.length;k++)cum[k]=cum[k-1]+Math.hypot(dense[k][0]-dense[k-1][0],dense[k][1]-dense[k-1][1]);
  N=Math.floor(cum[cum.length-1]);const step=cum[cum.length-1]/N;LEN=N*step*UM;
  track=[];
  for(let i=0,k=1;i<N;i++){const d=i*step;while(cum[k]<d)k++;const t=(d-cum[k-1])/(cum[k]-cum[k-1]);
    track.push({x:lerp(dense[k-1][0],dense[k][0],t),z:lerp(dense[k-1][1],dense[k][1],t),y:T.scenery==="city"||T.sea?0:2.6*Math.sin(i/N*6.28318*3+ph[3])+1.4*Math.sin(i/N*6.28318*5)})}
  track.forEach((s,i)=>{const a=track[(i+N-2)%N],b=track[(i+2)%N];s.h=Math.atan2(b.x-a.x,b.z-a.z)});
  track.forEach((s,i)=>{let d=track[(i+3)%N].h-track[(i+N-3)%N].h;d=Math.atan2(Math.sin(d),Math.cos(d));s.c=clamp(-d/(6*step)/.0022,-5,5)});
  mapPts=track.filter((_,i)=>i%8===0).map(s=>[-s.x,s.z]);
  setupHazards();
  buildWorld(r);
}
/* position sur la piste : s en mètres de jeu (dist/UM), lat en mètres vers la droite */
function at(s,lat=0,up=0){
  const u=(((s*UM/LEN)%1)+1)%1*N,i=Math.floor(u)%N,t=u-Math.floor(u),a=track[i],b=track[(i+1)%N];
  const h=a.h+Math.atan2(Math.sin(b.h-a.h),Math.cos(b.h-a.h))*t;
  return{p:[lerp(a.x,b.x,t)-Math.cos(h)*lat,lerp(a.y,b.y,t)+up,lerp(a.z,b.z,t)+Math.sin(h)*lat],h,pitch:Math.atan(b.y-a.y),c:a.c};
}
const makeRng=s=>{let v=(s*7919+17)%2147483647||1;return()=>(v=(v*16807)%2147483647)/2147483647};
const CH=60;
function buildWorld(r){
  world.forEach(c=>{freeMesh(c.base);freeMesh(c.lo);c.hi&&freeMesh(c.hi)});world=[];floods=[];lamps=[];shines=[];if(far)freeMesh(far);
  const P=(i,lat,up=0)=>{const s=track[((i%N)+N)%N];return[s.x-Math.cos(s.h)*lat,s.y+up,s.z+Math.sin(s.h)*lat]};
  const sea=!!T.sea;
  for(let c0=0;c0<N;c0+=CH){
    const b=new Builder(),lo=new Builder(),items=[],end=Math.min(N,c0+CH);
    const item=(far_,near)=>{const seed=T.seed*31+items.length*977+c0*13;far_&&far_(lo,makeRng(seed));items.push({near,seed})};
    for(let i=c0;i<end;i++){
      const h=track[i].h,f=[Math.sin(h),0,Math.cos(h)];
      const strip=(a,c,col,m,up=0,up2=up)=>b.quad(P(i,a,up),P(i,c,up2),P(i+1,c,up2),P(i+1,a,up),col,m);
      const band=Math.floor(i/4)%2;
      strip(-HW,HW,T.road,7);
      for(const s of[-1,1]){
        const ocean=sea&&s>0,gap=railGap(i,s);
        strip(s*HW,s*(HW+1.1),band?[.75,.04,.08]:[.82,.82,.82],0,.03);
        strip(s*(HW+1.1),s*(HW+5),T.ground,8,0,-.05);
        if(ocean){strip(HW+5,30,T.ground,8,-.05,-3);strip(24.6,27.2,[1,1,1],15,-2.16,-2.17)}
        else strip(s*(HW+5),s*55,T.ground.map(v=>v*(band?.97:.9)),8,-.05,sea?-1:-6);
        strip(s*(HW-.45),s*(HW-.2),T.night>.5?(s<0?[.1,.9,1]:[1,.15,.75]):[.85,.85,.85],T.night>.5?4:0,.012);
        if(sea)strip(s*(HW+1.1),s*(HW+3.4),[.55,.5,.44],8,.02);
        /* garde-corps : bas et ajouré côté océan pour voir l'eau */
        if(gap){}
        else if(ocean){b.quad(P(i,13.6,.62),P(i+1,13.6,.62),P(i+1,13.6,.72),P(i,13.6,.72),[.85,.87,.9],3);
          if(i%3===0){const p=P(i,13.6);b.box(p[0],p[1]+.35,p[2],.1,.7,.1,[.8,.82,.86],3,h)}}
        else{b.quad(P(i,s*13.6,.45),P(i+1,s*13.6,.45),P(i+1,s*13.6,.85),P(i,s*13.6,.85),[.5,.52,.56],3);
          if(i%3===0){const p=P(i,s*13.75);b.box(p[0],p[1]+.35,p[2],.14,.8,.14,[.2,.2,.22],0)}}
      }
      if(Math.floor(i/3)%2===0)for(const l of[-HW/3,HW/3])strip(l-.09,l+.09,[.8,.8,.8],0,.012);
      if(i<3)for(let k=0;k<16;k++)strip(-HW+k,-HW+k+1,(k+i)%2?[.02,.02,.02]:[.9,.9,.9],0,.025);
      if(sea){
        if(i%48===6){const n=add([-Math.cos(h),0,Math.sin(h)],f,-1.1);screen(b,P(i,-13.1,1.75),7.2,2.1,n,(i/48|0)%4,13)}
        if(i%150===20){const p=P(i,-16),top=P(i,-16,15);b.box(p[0],p[1]+7,p[2],.35,16,.35,[.3,.3,.34],3,h);
          b.box(top[0],top[1],top[2],3.4,1.9,.3,[.14,.14,.17],0,h);floods.push(add(top,f,-.4))}}
      if(T.scenery==="city")cityDeco(b,P,i,item);
      else{
        const every=T.scenery==="snow"?5:T.scenery==="europe"?6:sea?7:9;
        if(T.scenery==="dakar")dakarDeco(b,P,i,item);
        if(T.scenery==="sahara")saharaDeco(b,P,i,item);
        if(T.volcano&&i%23===5){const side=r()<.5?1:-1,p=P(i,side*(20+r()*18),-.7);if(!nearCut(p))b.cone(p[0],p[1],p[2],3+r()*4,.1,.5,9,[1,.32+r()*.2,.02],4)}
        if(T.scenery==="sakura")sakuraDeco(b,P,i,item);
        if(i%every===4)for(const s of[-1,1]){if(r()<.2)continue;const ocean=sea&&s>0;if(ocean&&r()<.6)continue;
          const lat=s*(ocean?16+r()*3:17+r()*24),p=P(i,lat,-.8);
          if(!nearCut(p))item((q,rr)=>decoFar(q,p,rr),(q,rr)=>deco(q,p,rr,h,s))}
        if(T.scenery==="europe"){if(i%230===60){const s=(i/230|0)%2?1:-1;item((q)=>q.box(...P(i,s*22,2.5),7,5,22,[.55,.57,.62],0,h),(q,rr)=>grandstand(q,P(i,s*19),h,s,rr))}
          if(i%75===30){const s=r()<.5?1:-1,p=P(i,s*(24+r()*10),-.8);item(q=>q.box(p[0],p[1]+2,p[2],7,4,6,[.8,.7,.55],0,h),(q,rr)=>house(q,p,h,rr))}}
        if(T.scenery==="snow"){if(i%95===40){const s=r()<.5?1:-1,p=P(i,s*(21+r()*12),-.8);item(q=>q.box(p[0],p[1]+2,p[2],7,4,6,[.34,.18,.09],0,h),(q,rr)=>house(q,p,h,rr,true))}
          if(i%2===0){const a=P(i,-14.8),c=P(i,14.8);item(null,(q,rr)=>{for(const p of[a,c])q.cone(p[0],p[1]-.2,p[2],1.3,.1,.8+rr()*.7,6,[.86,.9,.97])})}}}
      if(i%40===0){const s=(i/40)%2?1:-1,p=P(i,sea?-11.5:s*11.5),q=P(i,sea?-8:s*8,7.2),m=P(i,sea?-9.7:s*9.7,7.35);
        b.cone(p[0],p[1],p[2],.17,.11,7.4,6,[.22,.23,.28],3);
        b.box(m[0],m[1],m[2],3.8,.13,.13,[.22,.23,.28],3,h);b.box(q[0],q[1]+.05,q[2],.9,.2,.45,[1,.86,.55],9,h);
        if(T.night>.1)lamps.push({head:q,pool:P(i,s*6,.06)})}
      let turn=0;for(let k=15;k<50;k+=5)turn+=track[(i+k)%N].c;
      if(i%7===0&&Math.abs(turn)>9){const s=-Math.sign(turn),p=P(i,s*12.4),q=P(i,s*12.4,1.5),rt=[-Math.cos(h),0,Math.sin(h)],v=(x,y)=>[q[0]+rt[0]*x-f[0]*.07,q[1]+y,q[2]+rt[2]*x-f[2]*.07];
        b.box(p[0],p[1]+1.5,p[2],1.5,1,.1,[1,.75,0],9,h);const d=-s;b.tri(v(-.45*d,.36),v(.45*d,0),v(-.45*d,-.36),[.02,.02,.02],0)}
    }
    hazardWorld(b,c0,end);
    /* portique de départ */
    if(c0===0){const h=track[0].h;for(const s of[-1,1]){const p=P(0,s*10);b.box(p[0],p[1]+3.6,p[2],.6,7.2,.6,[.1,.1,.14],3,h)}
      const p=P(0,0,7);b.box(p[0],p[1],p[2],20.6,1.5,.5,[.09,.09,.14],0,h);
      for(let k=0;k<20;k++)for(let j=0;j<2;j++){const q=P(0,k-9.5,6.65+j*.7);b.box(q[0]-Math.sin(h)*.28,q[1],q[2]-Math.cos(h)*.28,.98,.68,.05,(k+j)%2?[.02,.02,.02]:[1,1,1],(k+j)%2?0:9,h)}}
    const mid=track[Math.min(N-1,c0+CH/2|0)];
    world.push({base:b.mesh(),lo:lo.mesh(),hi:null,items,cx:mid.x,cz:mid.z});
  }
  buildFar(r,P);
}
/* dessine le monde : silhouettes au loin, détails construits quand on approche (un tronçon par image) */
function drawWorld(x,z,range){
  let best=null,bd=1e9;
  for(const c of world){const d=Math.hypot(c.cx-x,c.cz-z);c.d=d;
    if(d<330&&!c.hi&&d<bd){best=c;bd=d}
    if(d>520&&c.hi){freeMesh(c.hi);c.hi=null}}
  if(best){const b=new Builder();for(const it of best.items)it.near(b,makeRng(it.seed));best.hi=b.mesh()}
  for(const c of world)if(c.d<range){drawMesh(c.base,IDENT);drawMesh(c.hi||c.lo,IDENT)}
}
/* le lointain garde une brume légère pour que les montagnes restent visibles */
function drawFar(){if(hdList){drawMesh(far,IDENT);return}const e=weatherEnv();gl.uniform1f(main.u.uFogK,e.fogK*(g.wx.type==="sand"&&g.wx.k>.3?.6:.2));drawMesh(far,IDENT);gl.uniform1f(main.u.uFogK,e.fogK)}
