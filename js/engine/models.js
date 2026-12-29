"use strict";
/* ---------- Modèles 3D des voitures ---------- */
/* sections de la carrosserie de l'arrière (z<0) vers l'avant : [z, demi-largeur, bas, ceinture, toit, demi-largeur toit] */
const SHAPES=[
 [[-2.05,.80,.45,.90,.95,.50],[-1.9,.90,.32,.98,1.02,.55],[-1.5,.93,.28,.98,1.12,.55],[-1.0,.93,.28,.94,1.42,.60],[-.2,.92,.28,.90,1.48,.62],[.45,.92,.28,.88,1.40,.60],[1.05,.92,.28,.86,.93,.56],[1.6,.90,.30,.78,.83,.55],[2.0,.78,.34,.62,.66,.45],[2.1,.62,.40,.52,.55,.35]],
 [[-2.15,.92,.55,1.22,1.28,.66],[-2.05,1.0,.42,1.25,1.70,.72],[-1.2,1.03,.40,1.20,1.86,.76],[0,1.02,.40,1.16,1.88,.76],[.6,1.02,.40,1.14,1.80,.74],[1.1,1.02,.40,1.12,1.22,.66],[1.7,1.0,.42,1.05,1.12,.66],[2.1,.94,.46,.92,.98,.60],[2.2,.80,.52,.80,.84,.50]],
 [[-2.2,.88,.40,.82,.86,.55],[-2.05,.99,.26,.90,.94,.60],[-1.45,1.03,.22,.92,.97,.60],[-.8,.99,.22,.84,1.20,.56],[-.15,.96,.22,.78,1.24,.55],[.5,.97,.22,.76,1.14,.52],[1.15,1.0,.22,.76,.80,.55],[1.75,.98,.22,.68,.71,.58],[2.2,.86,.24,.50,.52,.48],[2.32,.66,.28,.38,.40,.36]],
 [[-2.2,.98,.42,.80,.84,.55],[-2.08,1.07,.22,.88,.91,.62],[-1.5,1.10,.18,.90,.93,.62],[-.85,1.04,.18,.80,1.04,.50],[0,.98,.18,.70,1.12,.50],[.55,.98,.18,.66,1.06,.48],[1.2,1.05,.18,.68,.70,.55],[1.75,1.05,.18,.62,.64,.60],[2.25,.95,.18,.40,.42,.55],[2.4,.75,.20,.30,.31,.45]],
 [[-1.75,.80,.45,.98,1.05,.55],[-1.62,.88,.32,1.05,1.42,.60],[-1.2,.90,.30,1.00,1.60,.64],[-.3,.90,.30,.95,1.62,.64],[.35,.90,.30,.93,1.52,.62],[.95,.90,.30,.90,.99,.56],[1.4,.87,.32,.80,.85,.55],[1.7,.76,.36,.65,.70,.46],[1.8,.60,.42,.54,.58,.36]],
 [[-2.35,.80,.44,.90,.94,.50],[-2.2,.90,.30,.96,1.00,.55],[-1.65,.94,.28,.96,1.02,.55],[-1.05,.95,.28,.92,1.34,.60],[-.3,.95,.28,.89,1.45,.62],[.45,.95,.28,.87,1.39,.60],[1.1,.95,.28,.85,.93,.58],[1.85,.92,.29,.78,.83,.58],[2.3,.82,.33,.63,.68,.50],[2.42,.64,.40,.52,.55,.40]],
 [[-2.25,.92,.42,.94,.98,.60],[-2.1,1.02,.28,1.02,1.06,.64],[-1.55,1.05,.26,1.00,1.08,.62],[-1.0,1.01,.26,.90,1.28,.56],[-.45,.99,.26,.86,1.32,.55],[.15,.99,.26,.85,1.25,.54],[.7,1.0,.26,.84,.90,.60],[1.7,1.01,.26,.82,.90,.62],[2.25,.95,.28,.68,.72,.60],[2.34,.80,.34,.56,.60,.52]],
 [[-2.3,.98,.30,.62,.66,.40],[-2.15,1.08,.16,.78,.80,.50],[-1.5,1.10,.14,.86,.88,.55],[-.9,1.02,.14,.62,.90,.36],[-.3,.96,.14,.52,1.06,.38],[.3,.97,.14,.52,1.04,.38],[.9,1.02,.14,.56,.66,.40],[1.55,1.10,.14,.78,.72,.40],[2.1,1.04,.14,.50,.46,.40],[2.45,.90,.16,.28,.29,.50]]];
const carCache={};
/* courbe lisse (Catmull-Rom) */
const spline=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function carMesh(model,look,low){
  const dent=look.dent||0,key=[model,look.stripe,look.wing,low?1:0,dent].join();if(carCache[key])return carCache[key];
  const S=SHAPES[model],b=new Builder(),black=[.025,.025,.03],z0=S[0][0],z1=S[S.length-1][0];
  const axR=z0+(model===4?.6:.78),axF=z1-(model===4?.62:.82),wr=model===1?.46:model===4?.34:.37;
  const at=z=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;const p=S[Math.max(i-1,0)],a=S[i],c=S[i+1],q=S[Math.min(i+2,S.length-1)],t=clamp((z-a[0])/(c[0]-a[0]),0,1);
    return a.map((v,k)=>k?lerp(lerp(v,c[k],t),clamp(spline(p[k],v,c[k],q[k],t),Math.min(v,c[k])-.025,Math.max(v,c[k])+.025),.45):z)};
  const SUB=low?1:3,SEGS=low?36:104;
  const ring=z=>{
    let [,w,bot,belt,roof,rw]=at(z);
    for(const ax of[axR,axF]){const d=Math.abs(z-ax),R=wr+.085;if(d<R)bot=Math.max(bot,Math.min(wr+Math.sqrt(R*R-d*d),belt-.07))}
    const sh=Math.max(belt,bot+.06),cab=roof-belt>.12,gw=cab?w*.84:w*.72,top=Math.max(roof,sh+.03);
    const half=[[0,bot],[w*.93,bot],[w*1.02,bot+.05],[w*1.025,lerp(bot,sh,.7)],[w*.99,sh],[gw*1.04,sh+.03],[cab?rw*1.08:w*.66,top-.035],[rw*.86,top-.002],[.34,top+.008],[.14,top+.01],[0,top+.01]];
    const pts=[],tags=[];
    for(let h=0;h<10;h++){const p0=half[Math.max(h-1,0)],p1=half[h],p2=half[h+1],p3=half[Math.min(h+2,10)],sharp=h<6;
      for(let k=0;k<SUB;k++){const t=k/SUB;pts.push(sharp?[lerp(p1[0],p2[0],t),lerp(p1[1],p2[1],t)]:[Math.max(0,spline(p0[0],p1[0],p2[0],p3[0],t)),spline(p0[1],p1[1],p2[1],p3[1],t)]);tags.push(h)}}
    pts.push(half[10]);
    return{p:[...pts,...pts.slice(1,-1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[x,y,z]),tags:[...tags,...tags.slice().reverse()],cab,roof:top,belt:sh};
  };
  const zs=new Set(S.map(s=>s[0]));for(let i=0;i<=SEGS;i++)zs.add(+(z0+(z1-z0)*i/SEGS).toFixed(3));
  if(!low)for(const ax of[axR,axF])for(let k=0;k<=18;k++){const z=ax+Math.cos(k/18*3.14159)*(wr+.085);if(z>z0&&z<z1)zs.add(+z.toFixed(3))}
  const Z=[...zs].sort((a,c)=>a-c).filter((z,i,a)=>!i||z-a[i-1]>.006),R=Z.map(ring),n=R[0].p.length;
  const N=R.map((r,i)=>r.p.map((p,j)=>{
    const u=sub(r.p[(j+1)%n],r.p[(j+n-1)%n]),v=sub(R[Math.min(i+1,R.length-1)].p[j],R[Math.max(i-1,0)].p[j]);return norm(cross(u,v))}));
  const maxRoof=Math.max(...S.map(s=>s[4]));
  for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,h=R[i].tags[j],zm=(Z[i]+Z[i+1])/2,s=at(zm),cabin=s[4]-s[3];
    let m=1;
    if(h===0||h===1)m=0;
    if(h===5&&cabin>.16&&Math.abs(zm+.25)>.055)m=2;
    const slope=Math.abs(R[i+1].roof-R[i].roof)/(Z[i+1]-Z[i]);
    if(h>=6&&cabin>.1&&slope>.22&&s[4]>maxRoof*.62&&zm<1.3&&zm>-1.7)m=2;
    if(m===1&&((look.stripe===1&&h>=8)||(look.stripe===2&&h===8)))m=5;
    /* joints de portières et de capot */
    let c=m===0?black:[.6,.6,.6];
    if(!low&&m===1&&h>=2&&h<=4&&(Math.abs(zm-.72)<.014||Math.abs(zm+.42)<.014)){m=0;c=[.02,.02,.02]}
    const P=[[i,j],[i,k],[i+1,k],[i,j],[i+1,k],[i+1,j]];
    for(const [a,q] of P){let nn=N[a][q];
      if(!low&&q%SUB===0&&[1,2,3,4,5].includes(q===k?R[i].tags[j]+1:R[i].tags[q%n])){
        const u=sub(R[a].p[k],R[a].p[j]),v=sub(R[Math.min(a+1,R.length-1)].p[q],R[Math.max(a-1,0)].p[q]),f=norm(cross(u,v));if(Math.hypot(...u)>1e-4&&dot(f,nn)>.2)nn=norm(add(f,nn,.25))}
      b.vert(R[a].p[q],nn,c,m);}
  }
  /* faces avant et arrière */
  for(const [i,dir] of[[0,-1],[R.length-1,1]]){const r=R[i].p,c=[0,(r[0][1]+r[10*SUB][1])/2,Z[i]];
    for(let j=0;j<n;j++){const k=(j+1)%n;for(const p of[c,r[j],r[k]])b.vert(p,[0,0,dir],[.6,.6,.6],1)}}
  const [rw,rbot,rbelt]=[S[0][1],S[0][2],S[0][3]],[fw,fbot,fbelt]=[S[S.length-1][1],S[S.length-1][2],S[S.length-1][3]];
  /* arrière : bandeau de feux, plaque, diffuseur, échappements */
  b.box(0,rbelt-.12,z0-.01,rw*1.7,.14,.05,black,0);
  for(const s of[-1,1]){b.box(s*rw*.57,rbelt-.12,z0-.04,rw*.52,.075,.04,[1,.04,.03],4);
    b.box(s*rw*.5,rbot+.03,z0+.02,.19,.13,.16,[.75,.76,.8],3);b.box(s*rw*.5,rbot+.03,z0-.065,.12,.08,.01,black,0);
    b.box(s*fw*.66,fbelt-.07,z1+.005,fw*.42,.065,.05,[1,.98,.85],4)}
  b.box(0,rbelt-.12,z0-.045,rw*.5,.03,.02,[.7,.02,.02],4);
  b.box(0,rbelt-.32,z0-.02,.46,.13,.03,[.85,.86,.82],0);
  b.box(0,rbot+.02,z0+.04,rw*1.75,.14,.14,black,0);
  for(const x of[-.3,0,.3])b.box(x,rbot-.05,z0+.02,.04,.1,.22,black,0);
  b.box(0,fbot+.02,z1-.08,fw*2.1,.05,.3,black,0);
  b.box(0,(fbot+fbelt)/2-.03,z1,fw*1.1,.09,.04,black,0);
  if(!low){
    for(const y of[-.03,.03])b.box(0,(fbot+fbelt)/2-.03+y,z1+.022,fw*1.05,.012,.012,[.7,.72,.76],3);
    b.box(0,fbelt-.05,z1+.015,.13,.07,.02,[.75,.76,.8],3);
    for(const s of[-1,1]){const d=at(-.2);b.box(s*d[1]*1.012,d[3]-.11,-.25,.035,.035,.17,[.75,.76,.8],3);
      b.box(s*fw*.7,fbot+.1,z1-.01,fw*.26,.09,.04,black,0);b.box(s*fw*.66,fbelt-.115,z1+.012,fw*.36,.018,.03,[.8,.92,1],4)}
  }
  /* jupes, rétroviseurs */
  const mid=at(.95);
  for(const s of[-1,1]){b.box(s*.97,S[2][2]+.02,(axR+axF)/2,.09,.11,axF-axR-.95,black,0);
    b.box(s*(mid[1]+.09),mid[3]+.11,.9,.22,.13,.17,[.6,.6,.6],1);b.box(s*(mid[1]-.02),mid[3]+.05,.93,.16,.04,.07,black,0)}
  if(look.wing){const y=rbelt+(look.wing===2?.45:.17),ww=look.wing===2?1.08:.86,zz=z0+.22;
    for(const s of[-.55,.55])b.box(s,(y+rbelt)/2,zz,.06,y-rbelt+.06,.14,black,0);
    b.box(0,y,zz,ww*2,.05,.36,look.wing===2?black:[.6,.6,.6],look.wing===2?3:1);
    if(look.wing===2)for(const s of[-ww,ww])b.box(s,y,zz,.04,.2,.42,[.6,.6,.6],1)}
  /* prises d'air latérales, calandre, poignées, essuie-glaces */
  if(!low){for(const s of[-1,1]){const d=at(-.85);for(let k=0;k<3;k++)b.box(s*d[1]*1.028,d[2]+.22+k*.085,-.85,.02,.035,.36-k*.05,black,0)}
    for(let k=-4;k<=4;k++)b.box(k*fw*.11,(fbot+fbelt)/2-.03,z1+.028,.012,.09,.012,[.55,.57,.62],3)}
  /* passages de roue et étriers (fixes) */
  for(const ax of[axR,axF])for(const s of[-1,1]){const w=at(ax)[1];
    for(let k=0;k<12;k++){const a=k/12*3.14159,c=(k+1)/12*3.14159,p=(t,r,x)=>[s*x,wr+Math.sin(t)*r,ax+Math.cos(t)*r];
      b.quad(p(a,wr+.07,w*1.035),p(c,wr+.07,w*1.035),p(c,wr+.125,w*1.02),p(a,wr+.125,w*1.02),black,0);
      b.quad(p(a,wr+.07,w*1.035),p(c,wr+.07,w*1.035),p(c,wr+.07,w-.3),p(a,wr+.07,w-.3),[.012,.012,.014],0)}
    b.box(s*(w-.05),wr+.07,ax+wr*.4,.04,.17,.08,[.95,.08,.05],0)}
  /* tôle froissée : le même point bouge pareil, donc aucun trou */
  if(dent)for(let i=0;i<b.v.length;i+=10){const x=b.v[i],y=b.v[i+1],z=b.v[i+2],h=k=>{const q=Math.sin(Math.round(x*9)*12.9+Math.round(y*9)*78.2+Math.round(z*7)*37.7+k)*43758.5;return q-Math.floor(q)-.5},amp=dent*.07*(Math.abs(z)>1.2?1.8:.7);
    b.v[i]+=h(1)*amp;b.v[i+1]+=h(2)*amp*.8;b.v[i+2]+=h(3)*amp}
  return carCache[key]=Object.assign(b.mesh(),{z0,z1,tail:rbelt-.12,head:fbelt-.07,rw,fw,wr,wheels:[axR,axF].flatMap((ax,i)=>[-1,1].map(s=>({s,x:s*(at(ax)[1]+.035),z:ax,front:i===1})))});
}
/* une roue seule, axe = x, face visible vers +x : elle peut tourner */
const wheelCache={};
function wheelMesh(wr,low){
  const key=wr+"|"+(low?1:0);if(wheelCache[key])return wheelCache[key];
  const b=new Builder(),NS=low?14:40,black=[.022,.022,.026],pt=(x,r,a)=>[x,Math.sin(a)*r,Math.cos(a)*r];
  for(let i=0;i<NS;i++){const a=i/NS*6.2832,c=(i+1)/NS*6.2832;
    const q=(x1,r1,x2,r2,col,m)=>b.quad(pt(x1,r1,a),pt(x1,r1,c),pt(x2,r2,c),pt(x2,r2,a),col,m);
    q(-.32,wr,-.04,wr,i%2?black:[.05,.05,.056],0);q(-.04,wr,0,wr-.05,black,0);q(0,wr-.05,0,wr*.7,[.035,.035,.04],0);
    if(i%10<3)q(.002,wr*.86,.002,wr*.8,[.32,.32,.34],0);
    q(0,wr*.7,-.01,wr*.62,[1,1,1],6);q(-.01,wr*.62,-.09,wr*.6,[.3,.3,.32],3);
    b.tri(pt(-.11,0,0),pt(-.11,wr*.6,a),pt(-.11,wr*.6,c),i%5===0?[.22,.22,.24]:[.09,.09,.1],3);
    b.tri(pt(-.004,0,0),pt(-.004,wr*.14,a),pt(-.004,wr*.14,c),[1,1,1],6);
    q(-.32,0,-.32,wr,black,0);
  }
  for(let i=0;i<5;i++)for(const d of[-.13,.13]){const a=i/5*6.2832+d;
    b.quad(pt(-.012,wr*.1,a-d*.9-.16),pt(-.028,wr*.64,a-.05),pt(-.028,wr*.64,a+.05),pt(-.012,wr*.1,a-d*.9+.16),[1,1,1],6)}
  return wheelCache[key]=b.mesh();
}
function car(model,look,pos,yaw,pitch,cam,o={}){
  const dmg=o.dmg||0;if(dmg>.25)look={...look,dent:dmg>.6?2:1,wing:dmg>.6?0:look.wing};
  const m=carMesh(model,look,o.low);
  curPaint=hex(PAINTS[look.paint]).map(v=>v*(1-dmg*.6));curRim=hex(RIMS[look.rim]);
  if(!hdList){gl.uniform3fv(main.u.uPaint,curPaint);gl.uniform3fv(main.u.uRim,curRim)}
  const M=place(pos,yaw,pitch);if(dmg>.3&&Math.random()<dmg*.5)puffFx(add(pos,[Math.sin(yaw)*1.4,1,Math.cos(yaw)*1.4],1),dmg);drawMesh(m,M);
  const wm=wheelMesh(m.wr,o.low),spin=o.spin||0;
  for(const w of m.wheels){const th=(w.s<0?Math.PI:0)+(w.front?-(o.steer||0)*.42:0),c=Math.cos(spin*w.s),s=Math.sin(spin*w.s);
    const T0=place([w.x,m.wr,w.z],th),Rx=new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
    drawMesh(wm,mul(M,mul(T0,Rx)));}
  const f=[Math.sin(yaw),Math.sin(pitch),Math.cos(yaw)],r=[-Math.cos(yaw),0,Math.sin(yaw)],P=(x,y,z)=>add(add(add(pos,r,x),f,z),[0,1,0],y);
  const sc=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
  quadFx(shades,P(0,.03,0),sc(r,1.55),sc(f,3.1),[0,0,0],1);quadFx(shades,P(0,.035,0),sc(r,1.15),sc(f,2.5),[0,0,0],.9);
  if(look.neon)quadFx(glows,P(0,.07,0),sc(r,2.3),sc(f,3.4),hex(NEONS[look.neon]),o.showroom?.55:.9);
  const bill=(p,w,h,col,a)=>quadFx(glows,p,sc(cam.r,w),sc(cam.u,h),col,a);
  if(dot(sub(cam.eye,pos),f)<0)for(const s of[-1,1])bill(P(s*m.rw*.57,m.tail,m.z0-.12),o.brake?.75:.45,o.brake?.4:.24,[1,.08,.04],o.brake?.95:.3+T.night*.4);
  else for(const s of[-1,1])bill(P(s*m.fw*.66,m.head,m.z1+.12),.55,.3,[1,.95,.75],.25+T.night*.6);
  if(!o.showroom&&T.night>.1)quadFx(glows,P(0,.08,m.z1+7),sc(r,3.2),sc(f,7),[1,.9,.65],.3*T.night);
  if(o.drift)for(const s of[-1,1]){
    for(let j=0;j<16;j++)bill(P(s*m.rw*.9+rnd(-.15,.15)+o.drift*rnd(0,1.1),rnd(.03,.35),m.z0+rnd(-1.4,.5)),.05,.03,[1,rnd(.45,.85),.1],1);
    for(let j=0;j<5;j++)bill(P(s*m.rw*.85+o.drift*j*.2,.2+j*.09,m.z0-j*.4),.3+j*.13,.2+j*.08,[.75,.75,.8],.22-j*.03)}
  if(o.boost)for(const s of[-1,1]){const k=rnd(.8,1.3);bill(P(s*m.rw*.5,.36,m.z0-.35),.42*k,.3*k,[.15,.45,1],1);bill(P(s*m.rw*.5,.36,m.z0-.22),.15,.12,[1,1,1],1);bill(P(s*m.rw*.5,.36,m.z0-.75),.22*k,.18*k,[.4,.3,1],.7);
    for(let j=0;j<7;j++){const d=.45+j*.24,w=.3*(1-j/9)*k;bill(P(s*m.rw*.5,.36,m.z0-d),w,w*.7,j<4?[.25,.55,1]:[.8,.25,.9],.85-j*.09)}
    for(let j=0;j<14;j++){const z=m.z0-rnd(0,3.2),x=s*(m.rw*.9+rnd(-.1,.6));bill(P(x,rnd(.04,.5),z),.035,.022,[1,rnd(.5,.85),.2],1)}}
}
/* salle d'exposition du garage */
let room=null;
function renderShowroom(t){
  buildRoom();
  const a=t/5200,env={top:[.02,.025,.07],low:[.42,.45,.68],fog:[.02,.02,.05],sunDir:norm([Math.sin(a+.6)*.7,.75,Math.cos(a+.6)*.7]),sunCol:[1.3,1.25,1.3],night:.05,fogK:.012};
  const l=save.look[view];
  render({eye:[Math.sin(a)*8.6,2.6,Math.cos(a)*8.6],at:[0,.45,0],fov:.7,shift:.43},env,()=>{
    drawMesh(room,IDENT);const cam={eye:[Math.sin(a)*8.6,2.6,Math.cos(a)*8.6],r:[Math.cos(a),0,-Math.sin(a)],u:[0,1,0]};
    car(view,l,[0,0,0],0,0,cam,{showroom:true});
  });
}
function buildRoom(){
  if(!room){const b=new Builder();
    b.cone(0,-.4,0,4.3,4.2,.38,48,[.09,.1,.16],3);
    for(let i=0;i<48;i++){const a=i/48*6.2832,c=(i+1)/48*6.2832,p=(q,rr,y)=>[Math.cos(q)*rr,y,Math.sin(q)*rr];
      b.tri([0,-.02,0],p(c,4.2,-.02),p(a,4.2,-.02),[.035,.04,.07],3);b.quad(p(a,4.3,0),p(c,4.3,0),p(c,4.5,0),p(a,4.5,0),i%2?[.1,.9,1]:[1,.15,.7],4)}
    b.quad([-60,-.42,-60],[-60,-.42,60],[60,-.42,60],[60,-.42,-60],[.012,.013,.028],0);
    for(let i=0;i<20;i++){const a=i/20*6.2832;b.box(Math.cos(a)*17,4,Math.sin(a)*17,.16,8.8,.16,i%2?[.1,.9,1]:[1,.15,.7],4)}
    room=b.mesh()}
}
