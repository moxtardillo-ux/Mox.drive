"use strict";
function garage(){
  const o=$("options"),l=save.look[view],c=CARS[view],own=save.owned.includes(view);
  o.textContent="";$("money").textContent=`${save.money} crédits`;
  const row=label=>{const r=el("div",null,null,"row");if(label){const s=el("b",label);s.style.width="78px";r.append(s)}o.append(r);return r};
  const nav=row();nav.style.justifyContent="space-between";
  const name=el("b",c.name);name.style.cssText="font-size:26px;font-style:italic";
  const arrow=(n,d)=>{const b=el("button",null,()=>{view=(view+CARS.length+d)%CARS.length;garage()});b.innerHTML=icon(n);b.setAttribute("aria-label",d<0?"Voiture précédente":"Voiture suivante");return b};
  nav.append(arrow("left",-1),name,arrow("right",1));
  if(own){
    save.car=view;persist();
    const sw=row("Peinture");PAINTS.forEach((col,i)=>{const b=el("button","",()=>{l.paint=i;persist();garage()},l.paint===i?"sel":"");b.style.cssText=`background:${col};width:34px;height:34px;padding:0;clip-path:none;border:0;border-radius:6px`;b.setAttribute("aria-label","Couleur "+(i+1));sw.append(b)});
    const cyc=(label,key,names)=>{const b=el("button",`${label} : ${names[l[key]]}`,()=>{l[key]=(l[key]+1)%names.length;persist();garage()});b.style.cssText="padding:8px 14px;font-size:15px;width:200px";return b};
    row().append(cyc("Bandes","stripe",["aucune","large","double"]),cyc("Aileron","wing",["aucun","sport","GT"]));
    row().append(cyc("Jantes","rim",["argent","or","rouge","cyan"]),cyc("Néon","neon",["aucun","cyan","rose","vert","ambre"]));
    for(const [key,label] of[["engine","Moteur"],["tyres","Pneus"],["brakes","Freins"]]){
      const r=row(label),lv=l[key],cost=600*(lv+1);const pips=el("span");pips.innerHTML=[0,1,2].map(n=>`<i style="display:inline-block;width:16px;height:8px;margin-right:3px;transform:skewX(-20deg);background:${n<lv?"#3df5ff":"#ffffff30"}"></i>`).join("");r.append(pips);
      const b=el("button",lv<3?`Améliorer (${cost})`:"Maximum",()=>{if(lv<3&&save.money>=cost){save.money-=cost;l[key]++;persist();garage()}});
      b.style.cssText="padding:6px 12px;font-size:15px;margin-left:auto";b.disabled=lv>=3||save.money<cost;if(b.disabled)b.style.opacity=.5;r.append(b)}
  }else{
    o.append(el("button",save.money>=c.price?`Acheter — ${c.price} crédits`:`Verrouillée : ${c.price} crédits (gagne des courses)`,()=>{if(save.money>=c.price){save.money-=c.price;save.owned.push(view);save.car=view;persist();garage()}},"go"));
  }
  const s=stats(view),bar=(n,v)=>`<div style="display:flex;gap:10px;align-items:center;margin:6px 0"><b style="width:100px">${n}</b><div style="flex:1;height:10px;background:#0009"><div style="height:10px;width:${Math.min(100,v*100)}%;background:linear-gradient(90deg,#3df5ff,#ff2e63)"></div></div></div>`;
  $("stats").innerHTML=bar("Vitesse",s.top/385)+bar("Accélération",s.acc/128)+bar("Adhérence",s.grip/1.58);
}
