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
   this.apply();for(const k in this.vol)k==='birds'?this.loadBirds():k==='thunder'?this.loadThunder():k==='fire'||k==='chat'?this.loadSynth(k):this.load(k)}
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
 async loadBirds(){const c=this.ctx,g=c.createGain();g.gain.value=this.vol.birds;g.connect(this.dry);g.connect(this.send);this.gain.birds=g;
  const bufs=[];for(const f of['birds'])try{bufs.push(await c.decodeAudioData(await(await fetch('snd/'+f+'.mp3')).arrayBuffer()))}
   catch(e){toast('Aufnahme „'+f+'“ konnte nicht geladen werden.')}
  if(!bufs.length)return;
  const X=4,up=Float32Array.from({length:64},(_,i)=>Math.sin(i/63*Math.PI/2)),down=up.slice().reverse();
  let next=c.currentTime+.05,which=Math.random()*bufs.length|0;
  const plan=()=>{while(next<c.currentTime+12){const b=bufs[which],len=Math.min(b.duration-.1,18+Math.random()*22),
     src=c.createBufferSource(),e=c.createGain();src.buffer=b;src.connect(e);e.connect(g);
     const t=Math.max(next,c.currentTime);e.gain.setValueCurveAtTime(up,t,X);e.gain.setValueCurveAtTime(down,t+len-X,X-.01);
     src.start(t,Math.random()*(b.duration-len),len);next=t+len-X;which=(which+1)%bufs.length}};
  plan();setInterval(plan,1000);this.plan=plan},
 // ── Selbst erzeugte Klänge (keine Aufnahmen): Donner, Lagerfeuer, Stimmengemurmel ──
 channel(k){const g=this.ctx.createGain();g.gain.value=this.vol[k];g.connect(this.dry);g.connect(this.send);this.gain[k]=g;return g},
 loadSynth(k){const g=this.channel(k),b=k==='fire'?synthFire(this.ctx):synthChat(this.ctx),src=this.ctx.createBufferSource();
  src.buffer=b;src.loop=true;src.connect(g);src.start()},
 loadThunder(){const c=this.ctx,g=this.channel('thunder');this.claps=[0,1,2].map(()=>synthThunder(c));
  // ohne Blitze im Bild grollt es von selbst ab und zu
  let next=c.currentTime+1;setInterval(()=>{if(!this.on||!this.vol.thunder||S.fx&16||c.currentTime<next)return;this.thunder(0);next=c.currentTime+9+Math.random()*18},500)},
 thunder(delay){if(!this.on||!this.claps||!this.vol.thunder)return;const c=this.ctx,src=c.createBufferSource(),e=c.createGain();
  src.buffer=this.claps[Math.random()*3|0];src.playbackRate.value=.8+Math.random()*.35;e.gain.value=Math.max(.35,1-delay*.25);
  src.connect(e);e.connect(this.gain.thunder);src.start(c.currentTime+delay)},
 // Raummaße -> Hallparameter (mittlere freie Weglänge 4V/S, Nachhall nach Sabine)
 room(){const W=this.roomW,H=roomHeight(W),V=W*W*H,S=2*W*W+4*W*H;return{mfp:4*V/S,rt:Math.min(14,.161*V/(S*.12)*this.hall),pre:W/2/343}},
 apply(){if(!this.ctx)return;const t=this.ctx.currentTime,r=this.room();
  for(const k in this.gain)this.gain[k].gain.setTargetAtTime(this.vol[k],t,.1);
  this.wet.gain.setTargetAtTime(this.sea?.04:Math.min(.85,.22+Math.sqrt(this.roomW)/28)*Math.sqrt(this.hall),t,.15);
  this.dry.gain.setTargetAtTime(this.sea?.9:Math.max(.3,.85-this.roomW/450-this.hall*.1),t,.15);
  this.pre.delayTime.setTargetAtTime(r.pre,t,.3);
  if(this.rev){this.rev.parameters.get('mfp').setTargetAtTime(r.mfp,t,.4);this.rev.parameters.get('rt').setTargetAtTime(Math.max(.1,r.rt),t,.3)}}};

const noiseBuf=(c,sec,rate)=>c.createBuffer(2,Math.floor(sec*rate),rate);
// Donner: tiefes Rauschen, erst ein Schlag, dann rollende Nachschläge
function synthThunder(c){const r=22050,b=noiseBuf(c,9,r),hits=[[0,1]];for(let i=0;i<7;i++)hits.push([.15+Math.random()*3.8,.25+Math.random()*.7]);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let a=0,a2=0,br=0;
  for(let i=0;i<d.length;i++){const t=i/r;let env=0;for(const[t0,h]of hits)if(t>t0)env+=h*Math.min(1,(t-t0)/.04)*Math.exp(-(t-t0)*1.4);
   const w=Math.random()*2-1,cut=.012+.16*Math.exp(-t*3.5);br=br*.998+w*.05;a+=(br*.8+w*.2-a)*cut;a2+=(a-a2)*cut*1.6;
   d[i]=Math.tanh(a2*env*9)*.9*Math.min(1,(9-t)/1.5)}}
 return b}
// Lagerfeuer: leises Fauchen, dazu Knacken und Prasseln
function synthFire(c){const r=22050,sec=23,b=noiseBuf(c,sec,r);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0,lp2=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;lp+=(w-lp)*.035;lp2+=(lp-lp2)*.035;const t=i/r*2*Math.PI/sec;
   d[i]=lp2*(.55+.2*Math.sin(t*9+ch)+.12*Math.sin(t*23))}
  const crack=(n,amp,len)=>{for(let k=0;k<n;k++){const at=Math.random()*(d.length-r/4)|0,a=amp*Math.random()**2,L=r*len*(.3+Math.random())|0,tone=.25+Math.random()*.7;let p=0;
    for(let i=0;i<L;i++){const w=Math.random()*2-1;d[at+i]+=(w-p*tone)*a*Math.exp(-i/L*6);p=w}}};
  crack(sec*9,.22,.004);crack(sec*2,.55,.012);crack(sec>>2,.8,.03)}
 return b}
// Geplauder: acht Stimmen aus Silben mit wandernden Vokalen, man versteht kein Wort
function synthChat(c){const r=16000,sec=31,b=noiseBuf(c,sec,r),N=b.length,L=b.getChannelData(0),R=b.getChannelData(1);
 const VOW=[[730,1090],[530,1840],[270,2290],[570,840],[300,870],[490,1350]];
 const band=(f,q)=>{const w=2*Math.PI*f/r,al=Math.sin(w)/(2*q),a0=1+al;return[al/a0,-2*Math.cos(w)/a0,(1-al)/a0]};
 for(let v=0;v<8;v++){const base=v%2?185+Math.random()*60:100+Math.random()*40,pan=.15+.7*v/7,loud=.5+Math.random()*.5;let pos=Math.random()*r*3|0,ph=0;
  while(pos<N){const syll=3+Math.random()*12|0;let pitch=base*(1+Math.random()*.25);
   for(let s=0;s<syll&&pos<N;s++){const n=r*(.09+Math.random()*.16)|0,V=VOW[Math.random()*VOW.length|0],F=[band(V[0],7),band(V[1],10)],z=[[0,0,0,0],[0,0,0,0]],p0=pitch;pitch*=.94+Math.random()*.11;
    for(let i=0;i<n;i++){const u=i/n,f=p0+(pitch-p0)*u;ph=(ph+f/r)%1;const x=(ph<.6?ph/.6:(1-ph)/.4)*2-1+(Math.random()-.5)*(u<.18?1.2:.12);let y=0;
     F.forEach((k,j)=>{const m=z[j],o=k[0]*(x-m[1])-k[1]*m[2]-k[2]*m[3];m[1]=m[0];m[0]=x;m[3]=m[2];m[2]=o;y+=o*(j?.5:1)});
     const a=y*Math.sin(Math.PI*u)*loud*.3,at=(pos+i)%N;L[at]+=a*(1-pan);R[at]+=a*pan}
    pos+=n+(Math.random()<.3?r*.04:0)|0}
   pos+=r*(.3+Math.random()*3.5)|0}}
 let max=0;for(let i=0;i<N;i++)max=Math.max(max,Math.abs(L[i]),Math.abs(R[i]));for(let i=0;i<N;i++){L[i]*=.6/max;R[i]*=.6/max}
 return b}
