"use strict";
/* ---------- Ocean Beach : région côtière à parcourir librement ---------- */
const XS=[-240,-120,0,120,216],ZS=[-360,-240,-120,0,120,240,360],RW=8;
const solids=[],spots=[];let city=null,parked=[];
const PASTEL=[[.98,.62,.68],[.55,.86,.82],[.99,.87,.6],[.72,.68,.94],[.98,.74,.55],[.93,.93,.9],[.6,.78,.96]];
/* prisme aux angles arrondis, normales lissées */
function rounded(b,x,y,z,w,h,d,R,col,m=0){
  const pts=[],nor=[];R=Math.min(R,w/2,d/2);
  [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([sx,sz],q)=>{for(let k=0;k<=10;k++){const a=(q+k/10)*1.5708,c=Math.cos(a),s=Math.sin(a);
    pts.push([x+sx*(w/2-R)+c*R,z+sz*(d/2-R)+s*R]);nor.push([c,0,s])}});
  const y0=y-h/2,y1=y+h/2,n=pts.length;
  for(let i=0;i<n;i++){const j=(i+1)%n,[ax,az]=pts[i],[bx,bz]=pts[j];
    for(const [px,py,pz,nn] of[[ax,y0,az,nor[i]],[bx,y0,bz,nor[j]],[bx,y1,bz,nor[j]],[ax,y0,az,nor[i]],[bx,y1,bz,nor[j]],[ax,y1,az,nor[i]]])b.vert([px,py,pz],nn,col,m);
    for(const p of[[x,y1,z],[ax,y1,az],[bx,y1,bz]])b.vert(p,[0,1,0],col,m);
    for(const p of[[x,y0,z],[bx,y0,bz],[ax,y0,az]])b.vert(p,[0,-1,0],col,m)}
}
function decoBlock(b,x,z,w,d,h,col){
  const R=Math.min(w,d)*.18,white=[.96,.95,.92];
  rounded(b,x,h/2,z,w,h,d,R,col);
  for(let y=3.2;y<h-1;y+=3.6){rounded(b,x,y,z,w+.12,1.5,d+.12,R+.06,[.1,.2,.3],2);rounded(b,x,y+1.1,z,w+.9,.22,d+.9,R+.45,white)}
  rounded(b,x,h+.25,z,w+.6,.5,d+.6,R+.3,white);
  /* auvent du rez-de-chaussée et couronnement art déco */
  rounded(b,x,2.9,z,w+2,.18,d+2,R+1,col);
  rounded(b,x,h+1.8,z,w*.28,3,d*.28,1.2,col);rounded(b,x,h+3.5,z,w*.34,.4,d*.34,1.5,[.2,.95,.9],4);
  solids.push([x,z,w/2,d/2]);
}
function dealer(b,x,z,name,col,models){
  /* hall vitré côté mer, voitures exposées devant */
  b.box(x-12,3.5,z,14,7,40,[.94,.94,.96],0);b.box(x-4.9,3,z,.3,5.4,37,[.1,.25,.35],2);
  b.box(x-10,7.4,z,20,.8,42,col,9);screen(b,[x-.2,9.6,z],17,4.25,[1,0,0],1,13);
  b.box(x+10,.06,z,24,.08,44,[.3,.31,.35],3);solids.push([x-12,z,7,20]);
  models.forEach((m,i)=>parked.push({m,x:x+8,z:z+(i-1)*13,yaw:1.2,paint:(m+i)%8}));
  spots.push({x:x+30,z,name:"Concession "+name,hint:"Voir le garage",col:hex("#3df5ff"),view:models[1]});
}
function buildCity(){
  if(city)return city;
  const b=new Builder(),r=makeRng(404),keep=T;
  T=TRACKS[0];
  b.quad([-1500,-.05,-1500],[-1500,-.05,1500],[224,-.05,1500],[224,-.05,-1500],[.42,.5,.32],8);
  b.quad([224,-.04,-1500],[224,-.04,1500],[300,-.6,1500],[300,-.6,-1500],[.95,.8,.55],8);
  b.quad([296,-.5,-2500],[296,-.5,2500],[3200,-.5,2500],[3200,-.5,-2500],[.02,.2,.3],14);
  b.quad([295,-.45,-1500],[295,-.45,1500],[301,-.45,1500],[301,-.45,-1500],[1,1,1],15);
  for(const x of XS){b.quad([x-RW,.01,-368],[x-RW,.01,368],[x+RW,.01,368],[x+RW,.01,-368],T.road,7);
    for(let z=-356;z<356;z+=9)b.box(x,.03,z,.22,.02,4,[.95,.85,.3],0)}
  for(const z of ZS){b.quad([-248,.015,z-RW],[-248,.015,z+RW],[224,.015,z+RW],[224,.015,z-RW],T.road,7);
    for(let x=-236;x<216;x+=9)b.box(x,.035,z,4,.02,.22,[.95,.95,.95],0)}
  for(let i=0;i<XS.length-1;i++)for(let j=0;j<ZS.length-1;j++){
    const cx=(XS[i]+XS[i+1])/2,cz=(ZS[j]+ZS[j+1])/2,sx=XS[i+1]-XS[i]-2*RW,sz=ZS[j+1]-ZS[j]-2*RW;
    b.box(cx,.04,cz,sx,.06,sz,[.78,.74,.68],8);
    if(i===2&&j===1)dealer(b,cx,cz,"Sirocco",[1,.5,.1],[2,6,3]);
    else if(i===1&&j===3)dealer(b,cx,cz,"Altesse",[.55,.3,1],[5,7,0]);
    else if(i===0&&j===2)dealer(b,cx,cz,"Baobab Motors",[.1,.8,.4],[4,1,0]);
    else for(const dx of[-1,1])for(const dz of[-1,1]){if(r()<.18)continue;
      const w=(sx/2-8)*(.65+r()*.35),d=(sz/2-8)*(.65+r()*.35),h=(i===3?9:14)+r()*(i===3?14:36);
      decoBlock(b,cx+dx*sx/4,cz+dz*sz/4,w,d,h,PASTEL[Math.floor(r()*PASTEL.length)])}
  }
  for(let z=-350;z<=350;z+=18){deco(b,[227,0,z],r,0,1);if(z%36)deco(b,[205,0,z+7],r,0,-1)}
  for(let z=-340;z<=340;z+=26){const x=250+r()*30,c=PASTEL[Math.floor(r()*PASTEL.length)];b.cone(x,-.3,z,.08,.08,2.4,6,[.9,.9,.9],3);b.cone(x,1.9,z,2,.05,.8,10,c)}
  /* jetée */
  b.box(330,.1,60,90,.4,7,[.4,.27,.16],0);for(let x=292;x<=375;x+=9)for(const s of[-3,3])b.box(x,-.6,60+s,.5,2.2,.5,[.3,.2,.12],0);
  /* le volcan Olomo Tumradoko, au large */
  b.cone(1300,-8,-120,520,90,330,40,[.16,.1,.09]);b.cone(1300,322,-120,90,62,14,24,[1,.38,.04],4);
  for(const [x,z,s] of[[-900,-700,300],[-1000,100,380],[-850,800,280]])b.cone(x,-4,z,s,20,s*.55,12,[.2,.34,.3]);
  T=keep;
  spots.push({x:216,z:-180,name:"Circuit Sunset Beach",hint:"Lancer la course",col:[1,.15,.45],track:0},
             {x:216,z:180,name:"Circuit Ocean Drive",hint:"Lancer la course",col:[1,.6,.05],track:5});
  return city=b.mesh();
}
