"use strict";
/* ---------- Son : musique composée en direct + moteur ---------- */
let audio,master,musicBus,reverb,noiseBuf,engine=null,nextNote=0,step=0,userSong=null;
function startAudio(){try{
  if(!audio){
    audio=new(window.AudioContext||window.webkitAudioContext)();
    const comp=audio.createDynamicsCompressor();comp.connect(audio.destination);
    master=audio.createGain();master.gain.value=.9;master.connect(comp);
    musicBus=audio.createGain();musicBus.gain.value=.55;musicBus.connect(master);
    reverb=audio.createConvolver();const n=audio.sampleRate*2.2|0,ir=audio.createBuffer(2,n,audio.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}
    reverb.buffer=ir;const wet=audio.createGain();wet.gain.value=.3;reverb.connect(wet);wet.connect(musicBus);
    noiseBuf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const f=audio.createBiquadFilter(),gn=audio.createGain();f.type="lowpass";f.frequency.value=380;gn.gain.value=0;f.connect(gn);gn.connect(master);
    engine={f,gn,osc:[["sawtooth",1],["triangle",.5],["triangle",1.503]].map(([t,m])=>{const o=audio.createOscillator();o.type=t;o.m=m;o.connect(f);o.start();return o})};
    nextNote=audio.currentTime+.1;setInterval(sequencer,40);
  }
  audio.resume();
}catch(e){}}
function tone(t,midi,dur,vol,type,cut,attack=.01,wet=0){
  const o=audio.createOscillator(),g1=audio.createGain(),f=audio.createBiquadFilter();o.type=type;o.frequency.value=440*2**((midi-69)/12);o.detune.value=rnd(-6,6);
  f.type="lowpass";f.frequency.value=cut;g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(vol,t+attack);g1.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(f);f.connect(g1);g1.connect(musicBus);if(wet){const s=audio.createGain();s.gain.value=wet;g1.connect(s);s.connect(reverb)}o.start(t);o.stop(t+dur+.05);
}
function hit_(t,freq,type,dur,vol){const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g1=audio.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;
  g1.gain.setValueAtTime(vol,t);g1.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g1);g1.connect(musicBus);s.start(t,Math.random()*.5,dur)}
function kick(t,vol){const o=audio.createOscillator(),g1=audio.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);
  g1.gain.setValueAtTime(vol,t);g1.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g1);g1.connect(musicBus);o.start(t);o.stop(t+.3)}
/* accords : la mineur 9, fa majeur 7, do majeur 7, sol 6 */
const CHORDS=[[45,57,60,64,71],[41,57,60,64,69],[48,55,59,64,67],[43,55,59,62,64]];
const MELODY=[76,0,0,72,0,74,0,0,71,0,0,0,69,0,71,0,72,0,0,76,0,79,0,0,76,0,0,0,74,0,0,0];
function sequencer(){
  if(!audio||audio.state!=="running")return;
  if(!save.set.music||userSong){nextNote=audio.currentTime+.1;return}
  if(nextNote<audio.currentTime)nextNote=audio.currentTime+.05;
  const race=state==="race",beat=60/(race?112:86)/4;
  while(nextNote<audio.currentTime+.2){
    const t=nextNote,i=step%16,bar=Math.floor(step/16),ch=CHORDS[bar%4];
    if(i===0)for(const n of ch.slice(1))tone(t,n,beat*17,.045,"sawtooth",race?1300:850,.35,.6);
    if([0,6,10].includes(i)||(race&&i===14))tone(t,ch[0]-(i===14?-12:0),beat*(i===0?5:3),.3,"triangle",420,.015);
    if(race?i%4===0:i===0||i===10)kick(t,race?.6:.42);
    if(i===4||i===12){hit_(t,1800,"bandpass",.18,race?.34:.2)}
    if(i%2===0)hit_(t+(i%4===2?beat*.18:0),7500,"highpass",i===14?.13:.035,race?.11:.06);
    if([2,7,11].includes(i))for(const n of ch.slice(2))tone(t,n+12,.7,.03,"sine",4000,.008,.5);
    const m=MELODY[(bar%2)*16+i];if(m&&bar%8>=2){tone(t,m,.8,.075,"sine",5000,.02,.9);tone(t,m+12,.35,.018,"sine",6000,.01,.9)}
    step++;nextNote+=beat;
  }
}
$("myMusic").onclick=()=>$("file").click();
$("file").onchange=e=>{const f=e.target.files[0];if(!f)return;if(userSong){userSong.pause();URL.revokeObjectURL(userSong.src)}
  userSong=new Audio(URL.createObjectURL(f));userSong.loop=true;userSong.volume=.6;if(save.set.music)userSong.play().catch(()=>{});$("songName").textContent=f.name.slice(0,22)};
