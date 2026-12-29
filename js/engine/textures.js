"use strict";
/* ---------- Écrans publicitaires et fenêtres, dessinés par le code (marques inventées) ---------- */
function texture(cv,unit,wrap){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.activeTexture(gl.TEXTURE0);return t}
{
  const cv=document.createElement("canvas");cv.width=cv.height=2048;const c=cv.getContext("2d");c.textAlign="center";c.textBaseline="middle";
  const word=(t,x,y,size,col,max)=>{c.font=`900 ${size}px system-ui,sans-serif`;c.fillStyle=col;c.fillText(t,x,y,max)};
  [["MOX","DRIVE","#ff1f5a","#40106a"],["東京","ネオン","#05c8ff","#06134a"],["SODA","ZÉNITH","#ffd000","#e0005a"],["ラーメン","24H","#ff3b1f","#2a0606"],
   ["DAKAR","NIGHTS","#14e08a","#04282a"],["MOX","SUPERCAR","#ffffff","#0b0b14"],["ÉCLAIR","MOBILE","#c13cff","#0a0630"],["夢","DREAM","#ff5fd0","#1a0533"]].forEach(([a,b,col,bg],i)=>{
    const x=(i%4)*512,y=(i>>2)*512,g=c.createLinearGradient(x,y,x+512,y+512);g.addColorStop(0,bg);g.addColorStop(1,"#05050c");c.fillStyle=g;c.fillRect(x,y,512,512);
    c.globalAlpha=.35;c.strokeStyle=col;c.lineWidth=16;for(let k=0;k<4;k++){c.beginPath();c.arc(x+390,y+120,50+k*55,0,7);c.stroke()}c.globalAlpha=1;
    word(a,x+256,y+215,170,"#fff",470);word(b,x+256,y+365,105,col,470);c.strokeStyle=col;c.lineWidth=12;c.strokeRect(x+14,y+14,484,484)});
  [["カラオケ","#ff2e9a"],["ホテル","#2ee6ff"],["寿司","#ffb020"],["MOTEL","#ff4040"],["ゲーム","#7cff5a"],["CAFÉ","#ffe14a"],["音楽","#b060ff"],["MOX","#3df5ff"]].forEach(([t,col],i)=>{
    const x=i*256;c.fillStyle="#08060f";c.fillRect(x,1024,256,1024);c.strokeStyle=col;c.lineWidth=14;c.strokeRect(x+20,1044,216,984);
    const L=[...t];L.forEach((ch,k)=>word(ch,x+128,1536+(k-(L.length-1)/2)*190,170,col,180))});
  texture(cv,2,gl.CLAMP_TO_EDGE);
  const w=document.createElement("canvas");w.width=w.height=512;const d=w.getContext("2d");d.fillStyle="#000";d.fillRect(0,0,512,512);
  let seed=99;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let j=0;j<8;j++){const floor=r();for(let i=0;i<10;i++){const lit=r()<(floor>.7?.85:.33),v=lit?150+r()*105:14+r()*16;d.fillStyle=`rgb(${v},${v*(.92+r()*.08)},${v*(.85+r()*.15)})`;d.fillRect(i*51.2+7,j*64+12,38,40);
    if(lit){d.fillStyle="rgba(0,0,0,.35)";d.fillRect(i*51.2+7,j*64+12,38,8+r()*18);d.fillRect(i*51.2+25,j*64+12,3,40)}}}
  texture(w,3,gl.REPEAT);
  const sg=document.createElement("canvas");sg.width=1024;sg.height=1280;const q=sg.getContext("2d");q.textAlign="center";q.textBaseline="middle";
  const t=(txt,y,size,col,max=940)=>{q.font=`italic 900 ${size}px system-ui,sans-serif`;q.fillStyle=col;q.fillText(txt,512,y,max)};
  const panel=(k,bg,edge)=>{q.fillStyle=bg;q.fillRect(0,k*256,1024,256);q.strokeStyle=edge;q.lineWidth=16;q.strokeRect(10,k*256+10,1004,236)};
  panel(0,"#15101c","#ff1f5a");t("MOX DRIVE WORLD",132,110,"#fff");
  panel(1,"#f4f1ea","#c70f1f");t("MOX",354,150,"#c70f1f");t("SUPERCAR MOTORS",456,66,"#181820");
  const gr=q.createLinearGradient(0,512,1024,768);gr.addColorStop(0,"#ff2e8a");gr.addColorStop(1,"#ff9a00");panel(2,gr,"#fff");t("SODA ZÉNITH",644,140,"#fff");
  panel(3,"#08263a","#3df5ff");t("MOX ANIMATION",900,120,"#3df5ff");
  t("MOX",1102,170,"#fff");t("DRIVE",1220,100,"#fff");
  texture(sg,4,gl.CLAMP_TO_EDGE);
  gl.useProgram(main.p);gl.uniform1i(main.u.uSigns,4);gl.uniform1i(main.u.uAds,2);gl.uniform1i(main.u.uWin,3);
}
