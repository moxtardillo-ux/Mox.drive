"use strict";
function decoFar(b,p,r){
  const [x,y,z]=p,k=T.scenery;
  if(k==="snow")b.cone(x,y,z,2.2,.05,7,5,[.06,.18,.16]);
  else if(k==="palm"||k==="dakar"){b.cone(x,y,z,.3,.2,8,4,[.3,.2,.12]);b.cone(x,y+7,z,2.8,.1,1.6,6,[.06,.25,.1])}
  else if(k==="sahara")b.cone(x,y,z,1.3,.4,1.6,5,[.55,.3,.17]);
  else b.cone(x,y+1,z,2.2,.3,5,6,k==="sakura"?[1,.62,.75]:k==="baobab"?[.2,.3,.09]:[.1,.27,.08]);
}
/* décor lointain : montagnes en relief, océan, volcan, gratte-ciel */
const vnoise=(x,y)=>{const h=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),f=x-i,g_=y-j,u=f*f*(3-2*f),v=g_*g_*(3-2*g_);
  return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
function mountains(b,R0,width,height,rock,snowLine,phase,arcFrom=0,arcTo=6.28318){
  const NA=220,NR=16,grid=[];
  for(let i=0;i<=NA;i++){const a=arcFrom+(arcTo-arcFrom)*i/NA,col=[];
    for(let j=0;j<=NR;j++){const t=j/NR,R=R0+t*width,x=Math.sin(a)*R,z=Math.cos(a)*R;
      let n=0,amp=.55,fr=1/170;for(let o=0;o<4;o++){const v=1-Math.abs(vnoise(x*fr+phase,z*fr)*2-1);n+=v*v*amp;amp*=.5;fr*=2.15}
      const edge=Math.min(1,Math.sin(Math.min(t*1.35,1)*3.14159*.62)*1.08),ends=arcTo-arcFrom<6?Math.min(1,i/20,(NA-i)/20):1;
      col.push([x,-8+height*n*edge*ends*1.25,z])}
    grid.push(col)}
  const color=(y,n)=>{const s=snowLine!=null&&y>snowLine+vnoise(y*.2,n[0]*7)*30&&n[1]>.42;return s?[.93,.95,1]:rock.map(v=>v*(.75+.5*vnoise(y*.09,3)))};
  for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const A=grid[i][j],B=grid[i+1][j],C=grid[i+1][j+1],D=grid[i][j+1];
    for(const [p,q,s] of[[A,B,C],[A,C,D]]){let n=norm(cross(sub(q,p),sub(s,p)));if(n[1]<0)n=n.map(v=>-v);b.tri(p,q,s,color((p[1]+q[1]+s[1])/3,n),0)}}
}
function buildFar(r){
  const b=new Builder(),k=T.scenery;
  if(T.sea){
    b.quad([-3200,-2.2,-3200],[-3200,-2.2,3200],[3200,-2.2,3200],[3200,-2.2,-3200],[.02,.15,.24],14);
    const n=N/8|0,ring=[];for(let i=0;i<=n;i++){const s=track[(i*8)%N];ring.push([s.x+Math.cos(s.h)*54,-1,s.z-Math.sin(s.h)*54])}
    for(let i=0;i<n;i++)b.tri([0,-1,0],ring[i],ring[i+1],T.ground.map(v=>v*.8),8);
    mountains(b,60,230,k==="palm"?55:80,T.hill,null,T.seed);
    for(const [a,R] of[[1.1,1500],[2.3,1750],[-.9,1600]])b.cone(Math.sin(a)*R,-4,Math.cos(a)*R,170,30,70,9,T.hill.map(v=>v*1.1));
    if(k==="palm")for(let i=0;i<6;i++){const a=r()*1.6-.8,R=850+r()*400,x=Math.sin(a)*R,z=Math.cos(a)*R;
      b.box(x,-1,z,14,2.4,3.5,[.92,.93,.95],0,r()*3);b.cone(x,0,z,.25,.2,13,5,[.9,.9,.92]);b.tri([x,13,z],[x,2,z],[x+7,2,z],[.95,.95,.97],0)}
  }else{
    b.quad([-3200,-5.5,-3200],[-3200,-5.5,3200],[3200,-5.5,3200],[3200,-5.5,-3200],T.ground.map(v=>v*.85),8);
    if(k==="snow"){mountains(b,850,520,330,T.hill,70,3);mountains(b,1500,600,520,T.hill.map(v=>v*1.25),150,9);mountains(b,40,330,120,T.hill,45,17)}
    else if(T.volcano){mountains(b,900,420,140,T.hill,null,5);for(const [a,R,w] of[[.5,800,330],[3.4,900,250]]){const x=Math.sin(a)*R,z=Math.cos(a)*R;b.cone(x,-8,z,w,w*.16,w*.8,24,T.hill);b.cone(x,w*.8-9,z,w*.16,w*.1,6,16,[1,.4,.03],4)}}
    else if(k==="sahara"){mountains(b,900,420,110,T.hill,null,5);for(const [a,R,w] of[[.6,820,120],[.85,930,90]])b.cone(Math.sin(a)*R,-8,Math.cos(a)*R,w,.1,w*1.05,4,[.78,.48,.2])}
    else if(k!=="city"){mountains(b,900,450,k==="sakura"?120:90,T.hill,null,T.seed);if(k==="europe")mountains(b,1550,500,260,[.32,.4,.52],170,21)}
  }
  if(k==="sakura")for(const z of[1700,-1700]){b.cone(0,-8,z,720,190,390,48,[.3,.32,.56]);b.cone(0,382,z,190,40,110,48,[.95,.95,1])}
  if(k==="city")for(let i=0;i<260;i++){const a=r()*6.28318,R=800+r()*500,h=60+r()*190;facadeBox(b,[Math.sin(a)*R,h/2-8,Math.cos(a)*R],30+r()*36,h,30+r()*36,a,Math.floor(r()*3));
    if(r()<.22)b.box(Math.sin(a)*R,h-6,Math.cos(a)*R,8,3,8,NEONC[Math.floor(r()*5)],4,a)}
  far=b.mesh();
}
function deco(b,p,r,h,side){
  const [x,y,z]=p,kind=T.scenery==="dakar"?(r()<.55?"palm":"baobab"):T.scenery==="sahara"?(T.volcano?"cactus":r()<.25?"palm":"cactus"):T.scenery;
  if(kind==="sakura"){const s=.8+r()*.6;b.cone(x,y,z,.32*s,.2*s,2.6*s,7,[.24,.13,.11]);
    for(const [dx,dy,dz,R] of[[0,4,0,2],[1.5,3.3,.6,1.4],[-1.4,3.5,-.5,1.5],[.2,5.2,-.3,1.2]])puff(b,x+dx*s,y+dy*s,z+dz*s,R*s,r()<.5?[1,.52,.68]:[1,.7,.8]);return}
  if(kind==="cactus"){puff(b,x,y+.3,z,.6+r()*1.2,[.55,.3,.17]);return}
  if(kind==="palm"){
    const H0=7+r()*4;let px=x,pz=z;
    for(let k=0;k<6;k++){b.cone(px,y+H0*k/6,pz,.3-k*.025,.27-k*.025,H0/6,7,[.3,.19,.11]);px+=side*k*.05;}
    const top=[px,y+H0,pz];
    for(let f=0;f<8;f++){const a=f*.785+r()*.3;let prev=top;
      for(let k=1;k<=4;k++){const d=k*1.05,cur=[px+Math.cos(a)*d,y+H0+Math.sin(k/4*2.6)*1.2-k*k*.09,pz+Math.sin(a)*d],w=.55*(1-k/4.6),o=[-Math.sin(a)*w,0,Math.cos(a)*w],o0=k===1?[0,0,0]:[o[0]*1.25,0,o[2]*1.25];
        b.quad(add(prev,o0),add(prev,o0,-1),add(cur,o,-1),add(cur,o),[.04,.22+k*.025,.1]);prev=cur}}
  }else if(kind==="baobab"){
    const s=.7+r()*.7;
    b.cone(x,y,z,1.7*s,1.1*s,3*s,9,[.34,.23,.16]);b.cone(x,y+3*s,z,1.1*s,.75*s,3*s,9,[.36,.25,.17]);
    for(let k=0;k<6;k++){const a=k*1.05,cx=x+Math.cos(a)*2.1*s,cz=z+Math.sin(a)*2.1*s,cy=y+(6.4+r())*s;
      b.cone(x,y+5.8*s,z,.3*s,.1,1*s,5,[.34,.23,.16]);
      b.cone(cx,cy-.6*s,cz,.4*s,1.7*s,.8*s,8,[.14,.26,.06]);b.cone(cx,cy+.2*s,cz,1.7*s,.15*s,.9*s,8,[.21,.36,.09])}
    for(let k=0;k<5;k++)b.cone(x+rnd(-7,7),y,z+rnd(-7,7),.5,0,.9,5,[.5,.42,.13]);
  }else if(kind==="snow"){
    const s=.8+r()*.8;b.cone(x,y,z,.3*s,.22*s,1.5*s,6,[.25,.16,.1]);
    for(let k=0;k<4;k++){const yy=y+(1.1+k*1.35)*s,rr=(2.5-k*.45)*s;b.cone(x,yy,z,rr,rr*.28,1.5*s,10,[.05,.19,.15]);b.cone(x,yy+.95*s,z,rr*.52,.04,.75*s,10,[.88,.92,1])}
  }else{
    const s=.8+r()*.7;
    if(r()<.3){b.cone(x,y,z,.22,.18,1.6*s,6,[.28,.19,.12]);b.cone(x,y+1.4*s,z,.9*s,1.25*s,3*s,9,[.07,.22,.07]);b.cone(x,y+4.4*s,z,1.25*s,.05,4.2*s,9,[.09,.27,.08])}
    else{b.cone(x,y,z,.35*s,.25*s,2.6*s,7,[.29,.2,.12]);
      const blob=(cx,cy,cz,R,col)=>{for(let k=0;k<6;k++){const a0=-1.5708+k*.5236,a1=a0+.5236;b.cone(cx,cy+Math.sin(a0)*R,cz,Math.cos(a0)*R+.01,Math.cos(a1)*R+.01,(Math.sin(a1)-Math.sin(a0))*R,11,col.map(v=>v*(.75+k*.07)))}};
      blob(x,y+4*s,z,2*s,[.14,.33,.08]);blob(x+1.2*s,y+3.3*s,z+.5,1.3*s,[.18,.38,.09]);blob(x-1.1*s,y+3.5*s,z-.6,1.4*s,[.12,.29,.07])}
  }
}
function house(b,p,h,r,chalet){
  const [x,y,z]=p,w=6+r()*3,d=5+r()*2,H0=3.4+r()*1.4,cs=Math.cos(h),sn=Math.sin(h),P=(lx,ly,lz)=>[x+lx*cs+lz*sn,y+ly,z-lx*sn+lz*cs];
  const wall=chalet?[.34,.18,.09]:[[.83,.76,.62],[.9,.86,.78],[.74,.56,.4]][Math.floor(r()*3)],roof=chalet?[.9,.93,1]:[.55,.16,.08],W2=w/2+.5,D2=d/2+.4;
  b.box(x,y+H0/2,z,w,H0,d,wall,0,h);
  for(const s of[-1,1]){b.quad(P(s*W2,H0-.1,-D2),P(s*W2,H0-.1,D2),P(0,H0+2.4,D2),P(0,H0+2.4,-D2),roof,0);
    b.tri(P(-w/2,H0,s*d/2),P(w/2,H0,s*d/2),P(0,H0+2.2,s*d/2),wall,0)}
  for(const s of[-1,1])for(const k of[-.26,.26]){const q=P(s*(w/2+.03),H0*.55,k*d);b.box(q[0],q[1],q[2],.06,1.1,.9,chalet?[1,.72,.32]:[.12,.2,.32],chalet?9:2,h);
    const t=P(k*w,H0*.55,s*(d/2+.03));b.box(t[0],t[1],t[2],.9,1.1,.06,chalet?[1,.72,.32]:[.12,.2,.32],chalet?9:2,h)}
  const ch=P(w*.22,H0+1.9,0);b.box(ch[0],ch[1],ch[2],.6,1.3,.6,[.3,.24,.22],0,h);
}
function grandstand(b,p,h,side,r){
  const [x,y,z]=p,cs=Math.cos(h),sn=Math.sin(h),out=[-cs*side,0,sn*side],f=[sn,0,cs],P=(d,up,along)=>add(add(add(p,out,d),f,along),[0,1,0],up);
  for(let k=0;k<6;k++){const q=P(k*1.1,.5+k*.6,0);b.box(q[0],q[1],q[2],1.1,.5,22,[.55,.57,.62],0,h);
    for(let j=-10;j<=10;j++){if(r()<.2)continue;const m=P(k*1.1,1.15+k*.6,j+r()*.3);b.box(m[0],m[1],m[2],.4,.7,.5,[[.8,.1,.1],[.1,.3,.8],[.95,.8,.1],[.9,.9,.9],[.1,.6,.3]][Math.floor(r()*5)],0,h)}}
  b.quad(P(-.8,5.4,-12),P(-.8,5.4,12),P(7.5,6.6,12),P(7.5,6.6,-12),[.75,.06,.1],0);
  for(const a of[-11,11]){const q=P(7,3,a);b.box(q[0],q[1],q[2],.25,7,.25,[.4,.42,.46],3,h)}
}
/* ----- décors des trois nouveaux circuits ----- */
function puff(b,x,y,z,R,col){for(let k=0;k<5;k++){const a0=-1.5708+k*.6283,a1=a0+.6283;b.cone(x,y+Math.sin(a0)*R,z,Math.cos(a0)*R+.01,Math.cos(a1)*R+.01,(Math.sin(a1)-Math.sin(a0))*R,10,col.map(v=>v*(.78+k*.07)))}}
function dakarDeco(b,P,i,item){
  const h=track[i].h;
  /* barques peintes au bord de l'eau */
  if(i%55===25)item(null,(q,r)=>{const p=P(i,19+r()*3,-1.6),C=[[.9,.12,.08],[.1,.45,.9],[1,.78,.05],[.05,.62,.3]];
    for(let k=0;k<3;k++)q.box(p[0],p[1]+.25+k*.3,p[2],1+k*.35,.3,5+k*.9,C[(i+k)%4],0,h+.5)});
  /* maisons colorées à toit plat, côté terre */
  if(i%38===10){const r=makeRng(i),p=P(i,-(30+r()*12),-2),w=6+r()*4,hh=5+r()*5,C=[[.95,.62,.25],[.92,.9,.82],[.85,.36,.28],[.3,.62,.75],[.97,.82,.4]][Math.floor(r()*5)];
    item(q=>q.box(p[0],p[1]+hh/2,p[2],w,hh,w,C,0,h),q=>{q.box(p[0],p[1]+hh/2,p[2],w,hh,w,C,0,h);q.box(p[0],p[1]+hh+.2,p[2],w+.4,.4,w+.4,[.9,.88,.82],0,h);
      for(const k of[-1,1]){const t=add(p,[-Math.cos(h),0,Math.sin(h)],w/2+.05);q.box(t[0]+Math.sin(h)*k*w*.22,t[1]+hh*.6,t[2]+Math.cos(h)*k*w*.22,.08,1.4,1.1,[.08,.2,.3],2,h)}})}
  /* phare */
  if(i%600===200){const p=P(i,30,-3);for(let k=0;k<6;k++)b.cone(p[0],p[1]+k*3.6,p[2],2.3-k*.2,2.1-k*.2,3.6,16,k%2?[.85,.08,.06]:[.95,.94,.9]);
    b.cone(p[0],p[1]+21.6,p[2],1,1,1.8,12,[1,.92,.6],4);b.cone(p[0],p[1]+23.4,p[2],1.4,.05,1.4,12,[.8,.08,.05])}
}
function saharaDeco(b,P,i,item){
  const h=track[i].h,f=[Math.sin(h),0,Math.cos(h)];
  if(i%11===0)for(const s of[-1,1]){const r=makeRng(i*3+s),p=P(i,s*(38+r()*14),-6),R=9+r()*10;b.cone(p[0],p[1],p[2],R,R*.45,R*.3,10,[.9,.57,.23]);b.cone(p[0],p[1]+R*.3,p[2],R*.45,.05,R*.14,10,[.98,.67,.3])}
  /* arches de roche au-dessus de la route */
  if(i%230===90&&!T.fantasy){const r=makeRng(i);for(let k=0;k<=14;k++){const a=k/14*3.14159,p=P(i,Math.cos(a)*15,Math.sin(a)*11);puff(b,p[0],p[1],p[2],2.1+r()*.9,[.68,.3,.14])}
    for(const s of[-1,1]){const p=P(i,s*16,-1);b.cone(p[0],p[1],p[2],3.6,2,4,9,[.62,.27,.12])}}
  /* dromadaires */
  if(!T.volcano&&i%85===40)item(null,(t,r)=>{const s=r()<.5?1:-1;for(let n=0;n<3;n++){const p=add(P(i,s*(18+r()),-.5),f,n*3.6),c=[.45,.27,.13],Q=(u,v)=>add(add(p,f,u),[0,1,0],v);
    for(const u of[-.7,.7]){const q=Q(u,.7);t.box(q[0],q[1],q[2],.5,1.5,.2,c,0,h)}
    let q=Q(0,1.7);t.box(q[0],q[1],q[2],.8,.8,2,c,0,h);puff(t,...Q(0,2.2),.55,c);
    q=Q(1.15,2.3);t.box(q[0],q[1],q[2],.3,1.2,.3,c,0,h);q=Q(1.45,2.95);t.box(q[0],q[1],q[2],.36,.36,.75,c,0,h)}});
}
function sakuraDeco(b,P,i,item){
  const h=track[i].h,red=[.86,.09,.05];
  if(i%170===70)for(let n=0;n<3;n++){const j=i+n*5;for(const s of[-1,1]){const p=P(j,s*10.6);b.cone(p[0],p[1],p[2],.45,.4,8,10,red)}
    const m=P(j,0,8.2),m2=P(j,0,6.8);b.box(m[0],m[1],m[2],25,.6,.8,red,0,h);b.box(m[0],m[1]+.45,m[2],26,.3,1,[.08,.05,.07],0,h);b.box(m2[0],m2[1],m2[2],22.4,.4,.45,red,0,h)}
  if(i%12===6)item(null,q=>{for(const s of[-1,1]){const p=P(i,s*14.8);q.box(p[0],p[1]+.6,p[2],.22,1.2,.22,[.5,.5,.52],0,h);q.box(p[0],p[1]+1.45,p[2],.6,.55,.6,[1,.62,.3],4,h);q.cone(p[0],p[1]+1.72,p[2],.6,.05,.4,4,[.25,.25,.28])}});
  if(i%320===180){const p=P(i,(i/320|0)%2?36:-36,-3);for(let k=0;k<5;k++){const w=9-k*1.2,y=p[1]+k*3.6;b.box(p[0],y+1.3,p[2],w*.65,2.6,w*.65,[.8,.18,.1],0,h);b.cone(p[0],y+2.6,p[2],w*.85,w*.3,1.2,4,[.12,.14,.2])}
    b.cone(p[0],p[1]+18,p[2],.2,.05,4,6,[1,.8,.2],3)}
}

/* ----- ville de nuit : façades, écrans géants, enseignes ----- */
function facadeBox(b,c,w,h,d,yaw,tint){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),P=(i,j,k)=>[c[0]+i*w/2*cs+k*d/2*sn,c[1]+j*h/2,c[2]-i*w/2*sn+k*d/2*cs];
  const face=(a,e,nx,nz,len)=>{const n=[nx*cs+nz*sn,0,-nx*sn+nz*cs],u=len/13,v=h/13,pts=[[a(-1),[0,v]],[e(-1),[u,v]],[e(1),[u,0]],[a(-1),[0,v]],[e(1),[u,0]],[a(1),[0,0]]];
    for(const [p,uv] of pts)b.vert(p,n,[uv[0],uv[1],tint],11)};
  face(j=>P(-1,j,1),j=>P(1,j,1),0,1,w);face(j=>P(1,j,-1),j=>P(-1,j,-1),0,-1,w);face(j=>P(1,j,1),j=>P(1,j,-1),1,0,d);face(j=>P(-1,j,-1),j=>P(-1,j,1),-1,0,d);
  b.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),[.03,.03,.05],0);
}
/* panneau lumineux ; n = direction vers laquelle il regarde */
function screen(b,c,w,h,n,phase,mat=10){
  n=norm(n);const rt=norm(cross([-n[0],-n[1],-n[2]],[0,1,0])),P=(u,v)=>add(add(c,rt,(u-.5)*w),[0,1,0],(.5-v)*h);
  for(const [u,v] of[[0,1],[1,1],[1,0],[0,1],[1,0],[0,0]])b.vert(P(u,v),n,[u,v,phase],mat);
  const back=add(c,n,-.14),B=(u,v)=>add(add(back,rt,(u-.5)*(w+.3)),[0,1,0],(.5-v)*(h+.3));
  b.quad(B(0,1),B(1,1),B(1,0),B(0,0),[.04,.04,.06],0);
}
const NEONC=[[1,.15,.65],[.15,.85,1],[1,.7,.2],[.55,.3,1],[.25,1,.5]];
function cityDeco(b,P,i,item){
  if(i%13===3&&T.fantasy&&[-28,28].some(l=>nearCut(P(i,l))))return;
  const h=track[i].h,f=[Math.sin(h),0,Math.cos(h)];
  const toRoad=s=>[Math.cos(h)*s,0,-Math.sin(h)*s];
  if(i%13===3)for(const s of[-1,1]){
    const r=makeRng(i*5+s+9),w=10+r()*4,hh=20+r()*42,lat=s*(20+w/2+r()*3),p=P(i,lat,hh/2-.8),tint=Math.floor(r()*3),nc=NEONC[Math.floor(r()*5)];
    const face=P(i,s*(20+r()*.1),0),front=add(face,toRoad(s),.5),seed=i*11+s;
    if(r()<.75)shines.push({p:P(i,s*5,.05),h,c:NEONC[Math.floor(r()*5)]});
    item(q=>{facadeBox(q,p,w,hh,13,h,tint);q.box(p[0],p[1]+hh/2+.2,p[2],w+.3,.25,13.3,nc,4,h)},q=>{const r=makeRng(seed+77);
      facadeBox(q,p,w,hh,13,h,tint);q.box(p[0],p[1]+hh/2+.2,p[2],w+.3,.25,13.3,nc,4,h);
      for(let k=-2;k<=2;k++){const t=add(add(front,f,k*2.2),[0,1,0],1.4);q.box(t[0],t[1],t[2],.15,2,1.6,(k&1?[1,.75,.45]:nc).map(v=>v*.42),9,h);
        const sg=add(add(t,[0,1,0],1.45),toRoad(s),.15);q.box(sg[0],sg[1],sg[2],.2,.45,1.9,NEONC[(k+7+i)%5].map(v=>v*.7),9,h)}
      /* grand écran face à la route */
      const sz=6.5+r()*4.5,c=add(add(front,[0,1,0],5+sz/2+r()*2),toRoad(s),.6);screen(q,c,sz,sz*(r()<.5?.58:.95),add(toRoad(s),f,-.85),Math.floor(r()*8));
      if(hh>30&&r()<.7)screen(q,add(add(front,[0,1,0],17+r()*(hh-26)),toRoad(s),.5),w*.8,w*.45,add(toRoad(s),f,-.5),Math.floor(r()*8));
      /* enseignes verticales empilées */
      for(let n=0;n<2;n++){const c=add(add(front,[0,1,0],6+r()*9),toRoad(s),1.1+n*.3);screen(q,add(c,f,(n?-1:1)*(2+r()*3)),1.7,6.8,[-f[0],0,-f[2]],Math.floor(r()*8),12)}
    })
  }
  /* portiques avec écrans au-dessus de la route */
  if(i%240===120){for(const s of[-1,1]){const p=P(i,s*14.6,4.3);b.box(p[0],p[1],p[2],.45,8.8,.45,[.12,.12,.17],3,h)}
    const m=P(i,0,8.7);b.box(m[0],m[1],m[2],29.6,.4,.4,[.12,.12,.17],3,h);
    for(let k=-1;k<=1;k++)screen(b,add(P(i,k*7.6,7.1),f,-.3),7,3.1,[-f[0],0,-f[2]],(i/240|0)*3+k+1,10);
    shines.push({p:P(i,0,.05),h,c:NEONC[(i/240|0)%5]})}
}
