"use strict";
/* ---------- Données ---------- */
const W=960,H=540,UM=200,HW=8;
let LAPS=2;
const CARS=[
  {name:"Mox Vif",price:0,top:240,acc:62,grip:1},
  {name:"Mox Baobab 4x4",price:1800,top:250,acc:66,grip:1.15},
  {name:"Mox Sirocco",price:3500,top:285,acc:78,grip:1.1},
  {name:"Mox Éclair",price:8000,top:330,acc:98,grip:1.22},
  {name:"Mox Pico",price:900,top:230,acc:70,grip:1.12},
  {name:"Mox Altesse",price:2600,top:265,acc:70,grip:1.08},
  {name:"Mox Tornade",price:5000,top:305,acc:90,grip:1.02},
  {name:"Mox Zénith",price:12000,top:350,acc:108,grip:1.32}];
const PAINTS=["#c70f1f","#0d55d6","#ffa800","#0b9a57","#e8eaf0","#101117","#7419e0","#ff3f8e"];
const RIMS=["#c9ccd4","#ffc81f","#ff2e63","#3df5ff"];
const NEONS=[null,"#3df5ff","#ff2ecb","#7cff3d","#ffb000"];
const TRACKS=[
  {name:"Sunset Beach",tag:"Bord d'océan au couchant",seed:11,top:[.24,.3,.66],low:[1,.62,.34],fog:[.95,.64,.48],sun:[.12,.1,.99],sunCol:[1.45,1,.62],night:.1,ground:[.83,.64,.38],road:[.19,.17,.17],hill:[.36,.24,.33],scenery:"palm",sea:true,fogK:.0016,wx:"rain"},
  {name:"Golden Plains",tag:"Grandes plaines",seed:23,top:[.14,.43,.85],low:[.74,.86,.97],fog:[.76,.82,.86],sun:[.45,.75,.48],sunCol:[1.1,1.02,.86],night:0,ground:[.62,.48,.2],road:[.15,.148,.15],hill:[.38,.4,.45],scenery:"baobab",fogK:.0021,wx:"rain"},
  {name:"Neon District",tag:"Écrans géants, de nuit",seed:5,top:[.008,.008,.04],low:[.2,.05,.27],fog:[.11,.04,.19],sun:[.3,.5,-.8],sunCol:[.35,.4,.75],night:1,ground:[.035,.035,.065],road:[.055,.055,.075],hill:[.05,.035,.11],scenery:"city",fogK:.0024,wx:"rain"},
  {name:"Old Europe",tag:"Campagne et village",seed:37,top:[.2,.42,.78],low:[.8,.86,.92],fog:[.74,.8,.86],sun:[-.5,.6,.6],sunCol:[1.08,1,.9],night:0,ground:[.17,.36,.09],road:[.13,.13,.14],hill:[.16,.3,.24],scenery:"europe",fogK:.0021,wx:"rain"},
  {name:"Alpine Summit",tag:"Sommets enneigés",seed:51,top:[.12,.3,.68],low:[.76,.85,.95],fog:[.72,.8,.92],sun:[.55,.45,.7],sunCol:[1.2,1.1,1],night:.02,ground:[.82,.86,.93],road:[.12,.13,.16],hill:[.25,.28,.36],scenery:"snow",fogK:.0019,wx:"snow"},
  {name:"Ocean Drive",tag:"Corniche tropicale",seed:221,top:[.05,.34,.84],low:[.72,.87,.97],fog:[.74,.84,.92],sun:[.3,.55,.78],sunCol:[1.25,1.14,.95],night:0,ground:[.8,.66,.42],road:[.15,.14,.14],hill:[.2,.33,.22],scenery:"dakar",sea:true,fogK:.0015,wx:"rain"},
  {name:"Desert Storm",tag:"Dunes et tempêtes de sable",seed:77,top:[.2,.12,.38],low:[1,.55,.2],fog:[.9,.52,.28],sun:[-.6,.2,.77],sunCol:[1.45,.9,.5],night:.12,ground:[.82,.5,.2],road:[.2,.15,.12],hill:[.62,.3,.16],scenery:"sahara",fogK:.0019,wx:"sand"},
  {name:"Sakura Valley",tag:"Cerisiers en fleurs",seed:88,top:[.3,.5,.86],low:[1,.8,.86],fog:[.93,.78,.84],sun:[.4,.55,.73],sunCol:[1.12,.98,.96],night:.05,ground:[.24,.45,.2],road:[.14,.13,.16],hill:[.36,.34,.55],scenery:"sakura",fogK:.002,wx:"rain"},
  {name:"Chaos City",tag:"Désordre total en ville",seed:61,top:[.02,.0,.06],low:[.45,.08,.2],fog:[.2,.04,.14],sun:[.3,.5,-.8],sunCol:[.5,.35,.6],night:1,ground:[.05,.035,.05],road:[.07,.06,.07],hill:[.06,.03,.1],scenery:"city",fogK:.0022,wx:"rain",fantasy:true,bumps:[[1.4,115],[3.8,100]],trains:1,ramps:9,barrels:24},
  {name:"Canyon Express",tag:"Les trains ne s'arrêtent pas",seed:93,top:[.16,.2,.5],low:[1,.62,.28],fog:[.92,.58,.32],sun:[-.5,.35,.78],sunCol:[1.45,.95,.55],night:.08,ground:[.72,.36,.16],road:[.19,.14,.12],hill:[.55,.24,.13],scenery:"sahara",fogK:.0018,wx:"sand",fantasy:true,bumps:[[2.0,120],[4.5,105]],trains:3,ramps:8,barrels:14},
  {name:"Île Volcan",tag:"Lave et météorites",seed:131,top:[.07,.01,.03],low:[.75,.18,.05],fog:[.32,.07,.04],sun:[.5,.4,.6],sunCol:[1.2,.6,.4],night:.55,ground:[.1,.07,.065],road:[.09,.08,.085],hill:[.14,.07,.06],scenery:"sahara",fogK:.002,wx:"sand",fantasy:true,volcano:true,bumps:[[1.2,105],[3.2,120],[5.0,95]],trains:1,ramps:11,barrels:22}];
const CUPS=[
  {name:"Coupe Découverte",tracks:[0,1,3],skill:0,prize:2000},
  {name:"Coupe des Néons",tracks:[2,7,0],skill:.015,prize:3500},
  {name:"Coupe Extrême",tracks:[4,6,5],skill:.03,prize:5000},
  {name:"World Grand Prix",tracks:[0,1,2,3,4,5,6,7],skill:.045,prize:12000}];
const RIVALS=["Awa","Kenji","Lucas","Inès","Moussa","Sofia","Diego","Lena","Omar"];
const POINTS=[15,12,10,8,6,5,4,3,2,1];
