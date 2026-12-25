// ═══ BEREICH 7: MOND, FADEN, ECHO AUS LICHT ═════════════════════════
// Der Mond ist der Spieler selbst; zu sehen ist er nur in den Spiegeln. Licht braucht hier Zeit: Ein Spiegelbild
// in der Weglänge L zeigt den Mond, wie er vor L/LIGHT Sekunden war. Weil jedes Spiegelbild nach demselben
// Gesetz berechnet wird wie die Lichtlinien, ist seine Verzögerung exakt, nicht gestaffelt nachgestellt.
// Längen in Körpermaß (Umkugel = 1).
const LIGHT=1.1,FASTEST=.6*LIGHT,ORB=.06,HANG=.028;
const RATE=30,POSES=1024,KNOTS=8192,PAST=24,VEIL=3.2;
let outside=null; // nach dem Ausstieg: {t} Sekunden seit dem Verlassen
let depthNow=99;  // so viele Spiegelungen leben gerade; beim Ausstieg sinkt die Zahl auf 1
const Moon={on:false,t:0,lit:false,pulling:false,knots:[],gone:null,glow:1,mids:[],
 veil:0,data:new Float32Array(POSES*3*4),kdata:new Float32Array(KNOTS*4),step:-1,prev:null,ptex:null,ktex:null,dirtyFrom:0,
 start(F){Object.assign(this,{on:true,t:0,lit:false,pulling:false,knots:[],gone:null,glow:1,mids:[],step:-1,prev:null,dirtyFrom:0,tip:null});this.history(F);this.veil=VEIL;this.upload()},
 // Die Monde ziehen schon, wenn man eintaucht: Der Weg davor wird rückwärts geflogen und als Vergangenheit eingetragen
 history(F){const G={...F,speed:-Math.abs(F.speed)},n=PAST*RATE,q=[];this.glow=this.shade(F.p);
  for(let i=n;i>=0;i--){q[i]={p:G.p,r:G.r,u:G.u,s:V3.dot(G.f,V3.cross(G.r,G.u))<0?-1:1,g:this.shade(G.p)};fly(1/RATE,G)}
  q.forEach((x,i)=>this.write(i,x));this.t=PAST;this.step=n;this.prev=q[n];this.write(n+1,q[n])},
 stop(){this.on=false;this.knots=[];this.tip=null;this.gone=null},
 // Leuchtkraft als Gegenstück zur Umgebung: hell in der dunklen Mitte, dunkel dicht am Licht
 shade(p){let m=9;for(const[a,b]of lightEdges()){const d=V3.sub(b,a),k=Math.max(0,Math.min(1,V3.dot(V3.sub(p,a),d)/V3.dot(d,d)));m=Math.min(m,V3.len(V3.sub(p,V3.add(a,V3.mul(d,k)))))}
  const x=Math.max(0,Math.min(1,(m-.07)/.2));return x*x*(3-2*x)},
 pose(F,dt){this.glow+=(this.shade(F.p)-this.glow)*Math.min(1,dt*3);this.prev={p:F.p,r:F.r,u:F.u,s:V3.dot(F.f,V3.cross(F.r,F.u))<0?-1:1,g:this.glow}},
 write(i,q){const c=i%POSES,D=this.data;D.set([...q.p,q.g],c*4);D.set([...q.r,0],(POSES+c)*4);D.set([...q.u,q.s],(2*POSES+c)*4)},
 // Aufhängepunkt des Fadens: knapp unter dem Mond, an den Wänden mitgespiegelt
 hook(p,u){let q=V3.sub(p,V3.mul(u,HANG));for(let k=0;k<2;k++)for(const P of solid.P){const o=V3.dot(P.n,q)-P.d;if(o>0)q=V3.sub(q,V3.mul(P.n,2*o))}return q},
 // neuer Punkt des Weges; gerade und gleich schnell geflogene Stücke bleiben ein einziges Fadenstück
 note(p,u,t,corner){if(!this.pulling)return;const q=this.hook(p,u),K=this.knots;
  if(!this.tip){K.push({q,t,cut:true});this.tip={q,t};this.mids=[];return}
  const a=K[K.length-1],span=t-a.t;
  if(span>1e-6&&this.mids.some(m=>V3.len(V3.sub(m.q,V3.add(a.q,V3.mul(V3.sub(q,a.q),(m.t-a.t)/span))))>.005))this.fix();
  this.tip={q,t};this.mids.push(this.tip);if(corner||this.mids.length>240)this.fix()},
 fix(){if(this.tip&&this.tip.t>this.knots[this.knots.length-1].t+1e-6){this.knots.push(this.tip);if(this.knots.length>KNOTS-2){this.knots.splice(0,1024);this.knots[0].cut=true;this.dirtyFrom=0}}this.mids=[]},
 pull(){this.pulling=this.lit=true;this.tip=null;dirty=true},
 // Vor dem Faden sind nur ferne Monde zu sehen; danach lichtet sich der Schleier bis zum nächsten Spiegel
 clear(F,dt){if(this.lit||F.age>30)this.veil=Math.max(-1,this.veil-dt*1.1)},
 // Man hält an, die Echos kommen zur Ruhe: Dann atmen die nächsten Monde und lassen sich berühren
 call(){const F=flight;if(!F||!this.lit||!F.halt||F.leaving!=null)return 0;const x=F.still-3;return x<0?0:Math.min(1,x/2)*(.5-.5*Math.cos(x*2.4))},
 after(F,dt){const a=this.prev,t0=this.t;this.t+=dt;this.pose(F,dt);this.note(F.p,F.u,this.t,false);
  const last=Math.floor(this.t*RATE);for(let i=this.step+1;i<=last;i++){const k=dt?(i/RATE-t0)/dt:1;this.write(i,{...this.prev,p:lerp3(a.p,this.prev.p,k),g:a.g+(this.prev.g-a.g)*k})}
  this.write(last+1,this.prev);this.step=last;this.upload()},
 upload(){const mk=(u,w,h)=>{const t=tex(u,w,h,gl.RGBA32F,gl.RGBA,null);return t};
  if(!this.ptex){this.ptex=mk(10,POSES,3);this.ktex=mk(11,1024,KNOTS/1024)}
  gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,this.ptex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,POSES,3,gl.RGBA,gl.FLOAT,this.data);
  const K=this.list(),n=K.length;if(!n)return;const D=this.kdata,from=Math.min(this.dirtyFrom,n-1);
  for(let i=from;i<n;i++)D.set([...K[i].q,K[i].cut?-K[i].t-1:K[i].t+1],i*4);this.dirtyFrom=Math.max(0,this.knots.length-1);
  const r0=from>>10,r1=(n-1)>>10;gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,this.ktex);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,r0,1024,r1-r0+1,gl.RGBA,gl.FLOAT,D.subarray(r0*4096,(r1+1)*4096))},
 list(){return this.gone||(this.tip?[...this.knots,this.tip]:this.knots)},
 // für draußen: der ganze Weg, bei sehr langen Flügen behutsam vereinfacht
 whole(max){let K=this.list().slice(),eps=.008;while(K.length>max){const o=[K[0]];let i=0;
   while(i<K.length-1){let j=i+1;for(;j+1<K.length&&!K[j].cut&&!K[j+1].cut&&j-i<40;j++){const a=K[i].q,d=V3.sub(K[j+1].q,a),L=V3.dot(d,d)||1e-9;let ok=true;
     for(let m=i+1;m<=j&&ok;m++){const w=V3.sub(K[m].q,a),k=Math.max(0,Math.min(1,V3.dot(w,d)/L));ok=V3.len(V3.sub(w,V3.mul(d,k)))<eps}if(!ok)break}
    o.push(K[j]);i=j}
   K=o;eps*=1.6;if(eps>1)break}return K},
 // Mond zur Zeit t (null: damals gab es ihn noch nicht)
 at(t){const k=t*RATE;if(k<0)return null;const i=Math.min(this.step,Math.floor(k)),f=Math.min(1,k-i),D=this.data,a=(i%POSES)*4,b=((i+1)%POSES)*4;return[0,1,2].map(j=>D[a+j]*(1-f)+D[b+j]*f)},
 // Trifft ein Strahl von p nach v ein nahes eigenes Spiegelbild? Dieselbe Rechnung wie im Shader.
 touched(p,v,slack){let len=0;for(let b=0;b<6&&len<1.7;b++){let t=1e9,n=null;for(const P of solid.P){const d=V3.dot(P.n,v);if(d>1e-9){const x=(P.d-V3.dot(P.n,p))/d;if(x<t){t=x;n=P.n}}}t=Math.max(0,t);if(!n)return false;
   if(b){let s=t/2,O;for(let k=0;k<3;k++){O=this.at(this.t-(len+s)/LIGHT);if(!O)break;s=V3.dot(V3.sub(O,p),v)}
    if(O&&s>0&&s<=t+ORB&&len+s>.14&&V3.len(V3.sub(V3.add(p,V3.mul(v,s)),O))<ORB+slack*(len+s))return true}
   p=V3.add(p,V3.mul(v,t));len+=t;v=V3.sub(v,V3.mul(n,2*V3.dot(v,n)))}return false}};
// Offener Spalt: Stehen zwei Tunnelflächen genau senkrecht aufeinander, setzen sich ihre Spiegelbilder nahtlos fort.
// Dort braucht es keine Lichtkante. Nur bei Körpern, die auch andere Flächen haben (sonst bliebe nichts übrig).
function isGap(i,j){if(!solid.mixed)solid.mixed=solid.f.some((f,k)=>!tunnelStrength(k))?1:-1;
 return solid.mixed>0&&tunnelStrength(i)>0&&tunnelStrength(j)>0&&Math.abs(V3.dot(solid.P[i].n,solid.P[j].n))<1e-6}
function lightEdges(){if(!solid.lit){solid.lit=[];solid.f.forEach((f,i)=>f.forEach((v,j)=>{if(solid.nb[i][j]>i&&!isGap(i,solid.nb[i][j]))solid.lit.push([solid.v[v],solid.v[f[(j+1)%f.length]]])}))}return solid.lit}
// Werte für den Shader; außerhalb des Fluges ohne Mond, nach dem Ausstieg ohne Verzögerung und mit ganzem Weg
function moonUniforms(p){const M=Moon,on=M.on,n=on?M.list().length:0,most=outside?1600:lite?28:56;
 gl.uniform1i(p.u('uPose'),10);gl.uniform1i(p.u('uKnot'),11);gl.uniform1f(p.u('uDepth'),depthNow);
 gl.uniform1i(p.u('uMoon'),on?1:0);gl.uniform1f(p.u('uNow'),M.t);gl.uniform1i(p.u('uLast'),M.step);gl.uniform1f(p.u('uVeil'),outside?-1:M.veil);gl.uniform1f(p.u('uCall'),M.call());
 gl.uniform1f(p.u('uEcho'),outside?0:1/LIGHT);gl.uniform1f(p.u('uKeepLit'),outside?.55:.17);
 gl.uniform2i(p.u('uThread'),Math.max(1,n-most),n);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(flight||anim&&anim.type==='dive'||outside)?gapTex:textures[1])}
// ── Ausstieg: erst geht die Unendlichkeit aus, dann steht man draußen ──
function letGo(){Moon.fix();Moon.tip=null;Moon.upload();flight.leaving=0;flight.from=Math.min(S.bounce,Math.round(cap),lite?14:24);flight.speed=0;flight.spin=0;stopSwing();dirty=true}
function moonFrame(dt){
 if(flight&&flight.leaving!=null){const F=flight;F.leaving+=dt;const k=Math.min(1,F.leaving/2.6);depthNow=1+(F.from-1)*Math.pow(1-k,2.2);if(k>=1)stepOut()}
 else if(outside){depthNow=1;outside.t+=dt;if(!outside.held&&!anim)S.az+=dt*.12}
 else if(depthNow<60){depthNow=Math.min(60,1+(depthNow-1)*Math.exp(dt*2.2)+dt*2)}}
// Rückwärts aus dem eigenen Mond heraus, durch die Wand, bis man vor dem einen Kristall steht
function stepOut(){const F=flight,back=V3.mul(F.f,-1);let r=F.r;
 if(V3.dot(F.f,V3.cross(F.r,F.u))>0){fadeCut();r=V3.mul(r,-1)} // innen gerade gespiegelt: weich zurückstülpen
 const from={pos:V3.add(center,V3.mul(F.p,rad)),r,u:F.u,f:F.f};
 const K=Moon.whole(lite?500:1500);wakeQuiet();Moon.gone=K;Moon.dirtyFrom=0;outside={t:0};Moon.upload();
 if(Math.hypot(back[0],back[2])>.2)S.az=Math.atan2(back[0],back[2])+.8; // schräg davor, so entfaltet sich der Weg vom Strich zum Gewebe
 S.dist=Math.min(half()-.2,rad*(tans()[0]<.4?3.6:2.2));S.eye=Math.min(ceil()-.15,center[1]+rad*.35);S.pitch=0;$('eye').value=S.eye;label('eye');depthNow=1;
 anim={type:'out',t:0,from,to:orbitCamera()};dirty=true}
// Liegt ein Ort (in Metern) im Körper?
const within=q=>{const p=V3.mul(V3.sub(q,center),1/rad);return solid.P.every(P=>V3.dot(P.n,p)<P.d-1e-4)};
function comeBack(){outside=null;Moon.stop();dirty=true}
