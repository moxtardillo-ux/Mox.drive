"use strict";
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const stage=$("stage"),hud=$("hud"),ctx=hud.getContext("2d");ctx.scale(2,2);
