"use strict";
/* ---------- Écrans ---------- */
function show(name){state=name;for(const s of document.querySelectorAll(".screen"))s.classList.toggle("on",s.id===name);pointers.clear();ctx.clearRect(0,0,W,H)}
const ICONS={cup:'M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 20h8',flag:'M5 21V4M5 5h14l-3 4 3 4H5M10 5v8M5 9h11',
 car:'M3 15v-3l3-5h10l4 5h1v3h-2M3 15h2M10 16h5M5 17a2 2 0 104 0 2 2 0 10-4 0M15 17a2 2 0 104 0 2 2 0 10-4 0M6 12h13',versus:'M3 6l5 12 3-7M21 8c-1-3-7-3-6 1s6 2 5 6-7 3-7 0',
 bolt:'M13 2L4 14h6l-1 8 9-12h-6z',
 gear:'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',music:'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0M20 16a3 3 0 11-6 0 3 3 0 016 0',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',coin:'M12 3a9 9 0 100 18 9 9 0 000-18M9 16V8l3 4 3-4v8'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
for(const b of document.querySelectorAll("[data-icon]"))b.insertAdjacentHTML("afterbegin",icon(b.dataset.icon));
function home(){
  $("homeMoney").innerHTML=`<span style="color:#ffd23f">${icon("coin")}</span>${save.money}`;
  $("homeCups").innerHTML=`<span style="color:#ffd23f">${icon("cup")}</span>${Object.keys(save.cups).length} / ${CUPS.length}`;
  $("homeCar").innerHTML=`<div style="font:italic 900 28px system-ui;text-shadow:0 2px 8px #000">${CARS[save.car].name}</div><div style="letter-spacing:3px;font-weight:700;text-shadow:0 2px 6px #000">${stats(save.car).top} KM/H</div>`;
}
function go(name){
  if(["home","tracks","garage","settings","cups","modes","fantasy"].includes(name)&&!g.demo)newRace(true);
  if(name==="home")home();if(name==="garage"){view=save.car;garage()}if(name==="settings")settings();if(name==="tracks"){fanSel=false;setup()}if(name==="fantasy"){fanSel=true;setup();name="tracks"}if(name==="cups")cups();
  show(name);
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go)});
const rgb=c=>`rgb(${c.map(v=>Math.min(255,v*255|0))})`;
function setup(){
  const list=$("trackList"),o=$("raceOpts"),c=save.race;list.textContent="";o.textContent="";$("trTitle").textContent=fanSel?"Course fantastique":"Course normale";
  const key=fanSel?"fanTrack":"track";if(fanSel&&!TRACKS[c.fanTrack]?.fantasy)c.fanTrack=8;if(!fanSel&&TRACKS[c.track]?.fantasy)c.track=0;
  TRACKS.forEach((t,i)=>{if(!!t.fantasy!==fanSel)return;const b=el("button",null,()=>{c[key]=i;persist();setup()},"track"+(c[key]===i?" sel":""));
    b.style.background=`linear-gradient(${rgb(t.top)},${rgb(t.low)} 55%,${rgb(t.sea?[.03,.3,.45]:t.ground)} 56%,#0b0d18)`;b.innerHTML=`${t.name}<small>${t.tag}</small>`;list.append(b)});
  const row=(label,key,values,names)=>{const r=el("div",null,null,"row");r.style.justifyContent="center";const s=el("b",label);s.style.width="90px";r.append(s);
    values.forEach((v,i)=>r.append(el("button",names?names[i]:v,()=>{c[key]=v;persist();setup()},"opt"+(c[key]===v?" sel":""))));o.append(r)};
  row("Pilotes","racers",[2,3,4,5,6,8,10]);row("Tours","laps",[1,2,3,5]);
  if(!fanSel)row("Météo","weather",["auto","clear","on"],["Dynamique","Beau temps",{rain:"Orage",snow:"Neige",sand:"Tempête de sable"}[TRACKS[c.track].wx]]);
}
function cups(){
  const l=$("cupList");l.textContent="";
  CUPS.forEach((c,id)=>{const won=save.cups[id],b=el("button",null,()=>cupRace({id,step:0,pts:Array(8).fill(0)}),"tile");b.style.height="120px";
    b.innerHTML=`${icon("cup")}<span><span style="font-size:22px">${c.name}</span><small>${c.tracks.length} courses · 8 pilotes · prime ${c.prize}</small><small>${won?"Trophée "+["d'or","d'argent","de bronze"][won-1]:"Pas encore de trophée"}</small></span>`;
    if(won)b.querySelector("svg").style.color=["#ffd23f","#dfe6f2","#d8904f"][won-1];l.append(b)});
}
$("goExplore").onclick=()=>startExplore();
$("startRace").onclick=()=>{const c=save.race;newRace(false,fanSel?{track:c.fanTrack,racers:c.racers,laps:c.laps,weather:"auto"}:{...c});show("race")};
const replay=()=>{const c=g.cfg;if(c.cup)cupRace({...c.cup,step:c.step,pts:c.pts.slice()});else{newRace(false,{...c});show("race")}};
$("resume").onclick=()=>show("race");$("restart").onclick=$("again").onclick=replay;
function el(tag,txt,fn,cls){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(fn)e.onclick=fn;if(cls)e.className=cls;return e}
function settings(){
  const l=$("setList"),s=save.set;l.textContent="";
  const item=(label,val,fn)=>l.append(el("button",`${label} : ${val}`,()=>{fn();persist();settings()}));
  item("Direction tactile",s.touch,()=>s.touch=s.touch==="glissière"?"boutons":"glissière");
  item("Accélérateur auto",s.auto?"oui":"non",()=>s.auto=!s.auto);
  item("Aide à la conduite",s.assist?"oui":"non",()=>s.assist=!s.assist);
  item("Volant",{0.7:"doux",1:"normal",1.3:"vif"}[s.sens],()=>s.sens=s.sens===1?1.3:s.sens===1.3?.7:1);
  item("Adversaires",s.hard?"difficiles":"faciles",()=>s.hard=!s.hard);
  item("Graphismes",{auto:"automatiques",haute:"haute définition","4K":"4K (téléphone puissant)"}[s.quality],()=>{s.quality={auto:"haute",haute:"4K","4K":"auto"}[s.quality];perf=1});
  item("Musique",s.music?"oui":"non",()=>{s.music=!s.music;if(userSong)s.music?userSong.play().catch(()=>{}):userSong.pause()});
  item("Son moteur",s.sound?"oui":"non",()=>s.sound=!s.sound);
}
