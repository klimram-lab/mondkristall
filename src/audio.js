// ═══ BEREICH 3b: KLANG (Naturaufnahmen + raumabhängiger Hall) ═══════
const Sound={ctx:null,on:false,buf:{},gain:{},vol:{birds:.6,stream:0,waves:.55,rain:.35,thunder:0,fire:0,chat:0},roomW:16,hall:1,sea:false,
 async start(){this.on=true;
  if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();c.resume();
   this.master=c.createGain();this.master.gain.value=1.1;
   // Begrenzer gegen Übersteuern
   const lim=c.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=4;lim.ratio.value=20;lim.attack.value=.003;lim.release.value=.25;
   this.master.connect(lim);lim.connect(c.destination);this.dry=c.createGain();this.dry.connect(this.master);
   this.send=c.createGain();this.wet=c.createGain();this.wet.connect(this.master);this.pre=c.createDelay(.5);
   try{await c.audioWorklet.addModule('reverb-worklet.js');this.rev=new AudioWorkletNode(c,'fdn',{outputChannelCount:[2]});
     this.send.connect(this.pre);this.pre.connect(this.rev);this.rev.connect(this.wet)}
   catch(e){toast('Hall wird von diesem Browser nicht unterstützt.')}
   this.asked=new Set();this.apply()}
  this.ctx.resume();this.apply()},
 stop(){this.on=false;if(this.ctx)this.ctx.suspend()},
 async load(k){const c=this.ctx;try{const a=await(await fetch('snd/'+k+'.mp3')).arrayBuffer(),b=await c.decodeAudioData(a);
   // nahtlose Schleife: Ende 4 s lang gleichmäßig in den Anfang blenden
   const x=Math.floor(4*b.sampleRate),n=b.length-x-4096,o=c.createBuffer(b.numberOfChannels,n,b.sampleRate);
   for(let ch=0;ch<b.numberOfChannels;ch++){const s=b.getChannelData(ch),d=o.getChannelData(ch);
     for(let i=0;i<n;i++){const j=i+2048;if(i<x){const t=i/x*Math.PI/2;d[i]=s[j]*Math.sin(t)+s[j+n]*Math.cos(t)}else d[i]=s[j]}}
   const src=c.createBufferSource(),g=c.createGain();src.buffer=o;src.loop=true;g.gain.value=this.vol[k];
   src.connect(g);g.connect(this.dry);g.connect(this.send);src.start();this.gain[k]=g}
  catch(e){toast('Aufnahme „'+k+'“ konnte nicht geladen werden.')}},
 // Vögel: zwei Aufnahmen, Abschnitte in Zufallsfolge und -lage, gleichmäßig überblendet,
 // damit sich keine Schleife heraushören lässt
 async loadRandom(f){const c=this.ctx,g=this.channel(f);
  const bufs=[];try{bufs.push(await c.decodeAudioData(await(await fetch('snd/'+f+'.mp3')).arrayBuffer()))}
   catch(e){toast('Aufnahme „'+f+'“ konnte nicht geladen werden.')}
  if(!bufs.length)return;
  const X=4,up=Float32Array.from({length:64},(_,i)=>Math.sin(i/63*Math.PI/2)),down=up.slice().reverse();
  let next=c.currentTime+.05,which=Math.random()*bufs.length|0;
  const plan=()=>{while(next<c.currentTime+12){const b=bufs[which],len=Math.min(b.duration-.1,18+Math.random()*22),
     src=c.createBufferSource(),e=c.createGain();src.buffer=b;src.connect(e);e.connect(g);
     const t=Math.max(next,c.currentTime);e.gain.setValueCurveAtTime(up,t,X);e.gain.setValueCurveAtTime(down,t+len-X,X-.01);
     src.start(t,Math.random()*(b.duration-len),len);next=t+len-X;which=(which+1)%bufs.length}};
  plan();setInterval(plan,1000)},
 // Vögel, Stimmen und Feuer laufen in zufälligen Abschnitten, Regen, Bach und Brandung als lange Schleife
 fetchFor(k){if(this.asked.has(k))return;this.asked.add(k);k==='birds'||k==='chat'||k==='fire'?this.loadRandom(k):k==='thunder'?this.loadThunder():this.load(k)},
 channel(k){const g=this.ctx.createGain();g.gain.value=this.vol[k];g.connect(this.dry);g.connect(this.send);this.gain[k]=g;return g},
 // Donner: drei aufgenommene Schläge, jedes Mal anders in Tonlage, Seite und Entfernung
 async loadThunder(){const c=this.ctx;this.channel('thunder');
  try{this.clap=await c.decodeAudioData(await(await fetch('snd/thunder.mp3')).arrayBuffer())}catch(e){toast('Aufnahme „thunder“ konnte nicht geladen werden.');return}
  // ohne Blitze im Bild grollt es von selbst ab und zu
  let next=c.currentTime+1;setInterval(()=>{if(!this.on||!this.vol.thunder||S.fx&16||c.currentTime<next)return;this.thunder(0);next=c.currentTime+11+Math.random()*24},500)},
 thunder(delay){if(!this.on||!this.clap||!this.vol.thunder)return;const c=this.ctx,src=c.createBufferSource(),e=c.createGain(),lp=c.createBiquadFilter(),t=c.currentTime+delay;
  let n=Math.random()*3|0;if(n===this.lastClap)n=(n+1)%3;this.lastClap=n;const[from,len]=[[.6,10],[20.9,11.5],[41.6,21]][n],rate=.74+Math.random()*.4;
  src.buffer=this.clap;src.playbackRate.value=rate;lp.type='lowpass';lp.frequency.value=600+9000*Math.random()**2/(1+delay);
  const v=Math.max(.3,1-delay*.28)*(.7+Math.random()*.3);e.gain.setValueAtTime(v,t);e.gain.setValueAtTime(v,t+len/rate-1.5);e.gain.linearRampToValueAtTime(0,t+len/rate);
  src.connect(lp);lp.connect(e);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.random()*1.4-.7;e.connect(p);p.connect(this.gain.thunder)}else e.connect(this.gain.thunder);
  src.start(t,from,len)},
 // Raummaße -> Hallparameter (mittlere freie Weglänge 4V/S, Nachhall nach Sabine)
 room(){const W=this.roomW,H=roomHeight(W),V=W*W*H,S=2*W*W+4*W*H;return{mfp:4*V/S,rt:Math.min(14,.161*V/(S*.12)*this.hall),pre:W/2/343}},
 apply(){if(!this.ctx||!this.asked)return;for(const k in this.vol)if(this.vol[k]>0)this.fetchFor(k);const t=this.ctx.currentTime,r=this.room();
  for(const k in this.gain)this.gain[k].gain.setTargetAtTime(this.vol[k],t,.1);
  this.wet.gain.setTargetAtTime(this.sea?.04:Math.min(.85,.22+Math.sqrt(this.roomW)/28)*Math.sqrt(this.hall),t,.15);
  this.dry.gain.setTargetAtTime(this.sea?.9:Math.max(.3,.85-this.roomW/450-this.hall*.1),t,.15);
  this.pre.delayTime.setTargetAtTime(r.pre,t,.3);
  if(this.rev){this.rev.parameters.get('mfp').setTargetAtTime(r.mfp,t,.4);this.rev.parameters.get('rt').setTargetAtTime(Math.max(.1,r.rt),t,.3)}}};

