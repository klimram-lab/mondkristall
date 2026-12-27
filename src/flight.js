// ═══ BEREICH 6: ANSICHTEN, EINFLUG, FREIER FLUG ═════════════════════
let view=-1,views=null,anim=null,flight=null,entryCam=null;
const ease=x=>x*x*x*(x*(x*6-15)+10),lerp3=(a,b,k)=>V3.add(a,V3.mul(V3.sub(b,a),k));
const hasOpposite=i=>solid.P.some(p=>V3.dot(p.n,solid.P[i].n)<-.999999);

// ── 6a: Je Flächenart eine exakt frontale Ansicht ──────────────────
function viewCamera(i){const P=solid.P[i],n=P.n,fc=V3.add(center,V3.mul(P.c,rad));
 const fr=Math.max(...solid.f[i].map(v=>V3.len(V3.sub(solid.v[v],P.c))))*rad,t=tans();
 let d=Math.max(.12,fr/Math.min(t[0],t[1])*1.05);const w=half()-.15,H=ceil()-.1;
 for(let k=0;k<3;k++){const lim=[[0,-w,w],[1,.08,H],[2,-w,w]];for(const[a,lo,hi]of lim){if(n[a]>1e-6)d=Math.min(d,(hi-fc[a])/n[a]);if(n[a]<-1e-6)d=Math.min(d,(lo-fc[a])/n[a])}}
 if(d<.06)return null;
 return{...basis(V3.add(fc,V3.mul(n,d)),V3.mul(n,-1),Math.abs(n[1])>.95?[0,0,1]:[0,1,0]),face:i,d,full:fr/Math.min(t[0],t[1])}}
function listViews(){const g=new Map();
 solid.P.forEach((P,i)=>{const k=solid.f[i].length+'|'+P.d.toFixed(3),n=P.n;if(n[1]<-.75||P.door>=0)return;
  // gut erreichbar: Blick möglichst waagrecht bis leicht von oben, zuerst vorne
  const c=viewCamera(i);if(!c)return;const az=Math.atan2(n[0],n[2]),score=Math.abs(n[1]-.15)*3+Math.abs(Math.atan2(Math.sin(az-S.az),Math.cos(az-S.az)))*.15-(c.d/(c.full*1.05))*2;
  const o=g.get(k);if(!o||score<o.score)g.set(k,{face:i,score,sides:solid.f[i].length,tunnel:hasOpposite(i),d:P.d})});
 return[...g.values()].sort((a,b)=>b.tunnel-a.tunnel||b.sides-a.sides||a.d-b.d).slice(0,12)}
function slerp(a,b,k){const c=Math.max(-1,Math.min(1,V3.dot(a,b))),w=Math.acos(c);if(w<1e-4)return b;
 if(Math.PI-w<1e-3)b=V3.norm(V3.add(b,[.01,.013,0]));const s=Math.sin(w);return V3.norm(V3.add(V3.mul(a,Math.sin((1-k)*w)/s),V3.mul(b,Math.sin(k*w)/s)))}
function swing(A,B,k){const a=V3.sub(A.pos,center),b=V3.sub(B.pos,center),dir=slerp(V3.norm(a),V3.norm(b),k),
  r=V3.len(a)+(V3.len(b)-V3.len(a))*k+Math.sin(Math.PI*k)*rad*.15;
 const pos=V3.add(center,V3.mul(dir,r));pos[1]=Math.max(.08,pos[1]);
 return basis(pos,V3.norm(lerp3(A.f,B.f,k)),V3.norm(lerp3(A.u,B.u,k)))}
function goView(j){const from=camera();view=j;const to=viewCamera(views[j].face);anim={type:'swing',t:0,from,to};
 const v=views[j];$('ringT').textContent=`Ansicht ${j+1} von ${views.length} · ${v.sides}-Eck · ${v.tunnel?'Tunnel':'Kaleidoskop'}`;
 $('ringH').textContent=views.length>1?'Mitte: eintauchen · daneben: nächste Ansicht':'Mitte antippen: eintauchen';$('ring').hidden=false;active()}
// Ansichtsmodus verlassen und an derselben Stelle wieder frei gehen
function leaveViews(){Chrono.reset();if(view>=0&&solid&&center){const c=camera();S.az=Math.atan2(c.pos[0],c.pos[2]);S.dist=Math.hypot(c.pos[0],c.pos[2]);S.eye=Math.max(.12,c.pos[1]);S.pitch=0;$('eye').value=S.eye;label('eye')}
 view=-1;views=null;anim=null;flight=null;$('ring').hidden=true;$('hud').hidden=true;document.body.classList.remove('diving')}
function camera(){if(anim&&anim.now)return anim.now;if(view>=0)return viewCamera(views[view].face)||orbitCamera();return orbitCamera()}

// ── 6b: Einflug und freier Flug ────────────────────────────────────
function startDive(){fadeCut();const c=camera(),n=solid.P[c.face].n,fc=V3.add(center,V3.mul(solid.P[c.face].c,rad));
 entryCam=c;anim={type:'dive',t:0,from:c,to:{...c,pos:V3.add(fc,V3.mul(n,.0015))}};
 $('ring').hidden=true;document.body.classList.add('diving');calm()}
function enter(){const c=anim.to,P=solid.P[c.face];
 flight={p:V3.add(P.c,V3.mul(P.n,-.0004/rad)),r:c.r,u:c.u,f:c.f,b:solid.parts?solid.part[c.face]:0,speed:.3*rad,spin:0,age:0,run:1,halt:false,still:0,steered:false,h:c.f,awake:0,soft:1,flash:0,flips:0,sheet:null,behind:false};unfold(flight);flight.sheet=newSheet();setGoal(flight,c);if(S.wall)flight.goal=false;
 flight.cell=0;flight.lost=false;flight.tunnel=!solid.parts&&tunnelStrength(c.face)?[c.face,partner(c.face)]:tunnelFor(c.f);
 anim=null;clearTrail();Shut.restart();Moon.start(flight);if(!hinted.flight){hinted.flight=true;hud(9)}}
// Mitten im Flug den Körper wechseln: gleich im neuen weiterfliegen
function plunge(){views=listViews();if(!views.length)return;view=0;const c=viewCamera(views[0].face);entryCam=c;anim={type:'dive',t:0,from:c,to:c};$('ring').hidden=true;document.body.classList.add('diving');enter()}
function switchBody(){const on=flight&&flight.leaving==null;if(on)fadeCut();buildSolid();if(on)plunge()}
// Größe von Körper oder Raum ändern, ohne den Flug zu verlassen: gerechnet wird im Körpermaß, nur das Tempo hängt an rad
function rescale(){const r=rad;place();if(flight)flight.speed*=rad/r;updateInfo()}
function hud(sec){const h=$('hud');h.hidden=false;clearTimeout(h.t);h.t=setTimeout(()=>h.hidden=true,sec*1000)}
const hudText=()=>{}; // im Flug bleiben Zahlen und Worte aus dem Bild
function fadeCut(){const fr=frameState(0);render(fr.cam,fr.inside,fr.open);const f=$('fade'),g=f.getContext('2d');f.width=cv.width;f.height=cv.height;g.drawImage(cv,0,0);
 f.style.transition='none';f.style.opacity=1;f.offsetWidth;f.style.transition='opacity .9s';f.style.opacity=0}
// Nach dem Aufwachen nur das Objekt, am selben Standort wie vor dem Antippen
function wake(){Chrono.reset();fadeCut();Moon.stop();wakeQuiet();Shut.window(false)}
function wakeQuiet(){flight=null;view=-1;views=null;anim=null;$('hud').hidden=true;$('ring').hidden=true;document.body.classList.remove('diving');dirty=true}
const look=(yaw,pitch)=>{const F=flight,rot=(a,b,w)=>[V3.add(V3.mul(a,Math.cos(w)),V3.mul(b,Math.sin(w))),V3.add(V3.mul(b,Math.cos(w)),V3.mul(a,-Math.sin(w)))];
 [F.f,F.r]=rot(F.f,F.r,yaw);[F.f,F.u]=rot(F.f,F.u,pitch)};
// Das Mausrad oder zwei Finger: Je schneller man schon ist, desto größer der Schritt. Rückwärts geht es durch die Null.
function throttle(dv,dw){const F=flight,top=FASTEST*rad;if(F.leaving!=null||F.done||dv&&Chrono.hold())return;if(dv)F.halt=false;F.speed=clamp(F.speed+dv*(rad*.35+Math.abs(F.speed)*.7),-top,top);
 F.spin=clamp(F.spin+dw,-5,5);dirty=true;hudText()}
// Ein Klick gibt Schub, Festhalten bremst bis zum Stillstand
function thrust(){if(Chrono.hold())return;const F=flight,least=.3*rad;F.speed=F.halt||Math.abs(F.speed)<least?least*(F.speed<0?-1:1):clamp(F.speed*1.5,-FASTEST*rad,FASTEST*rad);F.halt=false;dirty=true}
// Stoppuhr am Zeit-Tor: durchfliegen startet, wieder in derselben Richtung stoppt.
// Zeittour: man steht vor der roten Wand, der erste Schub zählt 3, 2, 1 herunter, dann läuft die Uhr.
const Chrono=(()=>{let from=0,way=0,best=0,last=0,timer=0,armed=false,count=0;
 const box=()=>$('chrono'),fmt=ms=>{const s=ms/1000;return(s>=60?Math.floor(s/60)+':'+(s%60<10?'0':''):'')+(s%60).toFixed(1).replace('.',',')+' s'};
 const show=t=>{box().hidden=false;box().textContent=t};
 const run=dir=>{from=performance.now();way=dir;show(fmt(0));clearInterval(timer);timer=setInterval(()=>{if(from)show(fmt(performance.now()-from)+(best?'\nBest '+fmt(best):''))},100)};
 const off=()=>{clearInterval(timer);clearInterval(count);count=0;armed=false;from=0};
 return{cross(i){const g=solid.gate;if(!g||armed||count)return;const dir=i===g[0]?1:i===g[1]?-1:0;if(!dir)return;const now=performance.now();
   if(!from)return run(dir);
   if(!way){way=dir;if(now-from<6000)return} // das ist noch die Startlinie
   if(dir!==way||now-from<800)return;last=now-from;from=0;clearInterval(timer);const record=!best||last<best;if(record)best=last;show(fmt(last)+(record?'\nBestzeit':'\nBest '+fmt(best)))},
  arm(){off();armed=true;show('Antippen: Start')},
  // fängt den Schub ab, solange die Tour noch nicht läuft
  hold(){if(count)return true;if(!armed)return false;armed=false;let n=3;show(String(n));count=setInterval(()=>{if(--n)return show(String(n));clearInterval(count);count=0;
     if(!flight)return;flight.halt=false;flight.speed=.3*rad;dirty=true;run(0);show('Los!')},800);return true},
  reset(){off();best=0;box().hidden=true}}})();
const braking=()=>ptr.size===1&&!multi&&moved<=8&&performance.now()-downAt>HOLD;
function brake(dt){const F=flight,k=Math.exp(-dt*3);F.speed*=k;F.spin=Math.abs(F.spin)<.05?0:F.spin*k;if(Math.abs(F.speed)<.03*rad)F.halt=true}
// Geradeaus im Spiegelraum: an jeder Fläche wird Ort und Blick gespiegelt, es gibt keinen Ausgang
function fly(dt,F=flight){
 if(F.spin){const w=F.spin*dt,r=F.r,u=F.u;F.r=V3.add(V3.mul(r,Math.cos(w)),V3.mul(u,Math.sin(w)));F.u=V3.add(V3.mul(u,Math.cos(w)),V3.mul(r,-Math.sin(w)))}
 let rest=Math.abs(F.speed)*F.run*dt/rad,sg=Math.sign(F.speed)||1;
 const T=S.wall&&!solid.parts&&F.tunnel,W=T&&wedge(T),Y=W&&S.wall===3?track(T):null;if(!Y)F.lost=false;
 if(Y&&!F.lost)rest*=pace3(F.cell);const whole=rest;
 for(let k=0;k<40&&rest>1e-9;k++){
  // Spiegel dieses Abteils: beim Ring fest, auf der Strecke je Fuge, abseits davon die Flächen selbst
  const odd=F.cell&1,M=!W||F.lost?null:Y?[jointAt(Y,F.cell+odd),jointAt(Y,F.cell+1-odd)]:W.planes,
   faces=solid.parts?partsOf()[F.b]:M?solid.P.map((P,i)=>i===T[0]?M[0]:i===T[1]?M[1]:P):solid.P;const v=V3.mul(F.h,sg);let t=1e9,h=null;
  for(const P of faces){const den=V3.dot(P.n,v);if(den>1e-9){const x=(P.d-(P.door>=0?0:.0004/rad)-V3.dot(P.n,F.p))/den;if(x<t){t=x;h=P}}}
  t=Math.max(0,t);if(!h||t>=rest){F.p=V3.add(F.p,V3.mul(v,rest));break}
  F.p=V3.add(F.p,V3.mul(v,t));rest-=t;
  if(F===flight&&solid.gate)Chrono.cross(solid.P.indexOf(h));
  if(h.door>=0){F.b=h.door;continue} // durchs Tor: nichts spiegelt
  // zugedeckt: kein Spiegel, man gleitet an der Wand entlang
  if(Shut.has(h)){const n=h.n,f0=V3.mul(F.h,sg);let g=V3.sub(f0,V3.mul(n,V3.dot(f0,n)));if(V3.len(g)<.06)g=V3.sub(F.u,V3.mul(n,V3.dot(F.u,n)));g=V3.norm(V3.sub(g,V3.mul(n,.04)));
   const k=V3.cross(f0,g),s=V3.len(k),c=V3.dot(f0,g);if(s>1e-6){const a=V3.mul(k,1/s),q=v=>V3.add(V3.add(V3.mul(v,c),V3.mul(V3.cross(a,v),s)),V3.mul(a,V3.dot(a,v)*(1-c)));F.f=q(F.f);F.r=q(F.r);F.u=q(F.u);F.h=q(F.h)}continue}if(F===flight)Moon.note(F.p,F.u,Moon.t+dt*(1-rest/Math.max(whole,1e-9)),true);
  // der Flug spiegelt genau wie das Licht (siehe bounceDir im Shader)
  let N=W||F.lost?h.n:V3.norm(V3.add(h.n,[K[0]*BEND,K[1]*BEND,K[2]*BEND]));
  const mir=M?M.indexOf(h):-1;
  if(Y){if(M&&mir<0)F.lost=true; // Wand berührt: Strecke verlassen
   // zurück: möglichst gerade durch das orange Tor
   else if(F.lost&&h===solid.P[T[(F.cell+1)&1]]&&Math.abs(V3.dot(v,h.n))>.9){F.lost=false;F.cell++}}if(V3.dot(v,h.n)-2*V3.dot(v,N)*V3.dot(N,h.n)>=-1e-4)N=h.n;
  const m=x=>V3.sub(x,V3.mul(N,2*V3.dot(x,N)));F.r=m(F.r);F.u=m(F.u);F.f=m(F.f);F.h=V3.norm(m(F.h));const o0=F.o;foldAt(F,N,V3.dot(N,F.p));if(F===flight&&!M&&!solid.parts)cross(F,solid.P.indexOf(h),o0);if(mir>=0)F.cell+=(mir?1:-1)*(F.cell&1?-1:1)}
 F.f=V3.norm(F.f);F.r=V3.norm(V3.sub(F.r,V3.mul(F.f,V3.dot(F.r,F.f))));F.u=V3.norm(V3.sub(V3.sub(F.u,V3.mul(F.f,V3.dot(F.u,F.f))),V3.mul(F.r,V3.dot(F.u,F.r))))}
// Weich anhalten und wieder losfliegen. Im offenen Spalt dreht der Flug anfangs sanft in den goldenen Winkel:
// So schließt sich der Weg nie und webt immer neue Bahnen. Wer selbst lenkt, wird in Ruhe gelassen.
function pilot(dt){const F=flight;if(!F.done&&!F.halt&&braking())brake(dt);F.age+=dt;F.still=F.halt?F.still+dt:0;F.run+=((F.halt?0:1)-F.run)*Math.min(1,dt*3.5);if(F.halt&&F.run<.004)F.run=0;
 if(!F.steered&&!F.halt&&F.age>1&&F.age<5&&S.fam==='johnson'&&S.idx===14&&Math.abs(F.f[0])<.02){
  const w=.5536*dt/4*(V3.dot(F.f,V3.cross(F.r,F.u))<0?1:-1),c=Math.cos(w),s=Math.sin(w),R=a=>[a[0],a[1]*c-a[2]*s,a[1]*s+a[2]*c];F.f=R(F.f);F.h=R(F.h);F.r=R(F.r);F.u=R(F.u);F.p=V3.add(F.p,[.03*dt,0,0])} // leicht neben die Mitte: links und rechts sind nicht mehr gleich
 // Der Kurs folgt dem Blick, aber gemächlich. Wer sich umdreht, fliegt weiter und sieht seinen Faden entstehen.
 const g=V3.dot(F.h,F.f);if(!gridOn())F.h=F.f;else if(g>-.25&&g<1-1e-9)F.h=slerp(F.h,F.f,1-Math.exp(-dt*1.6));
 if(!Moon.lit&&F.age>1)Moon.pull();
 F.awake=F.done?F.awake+(F.run<.5?dt*2.6:0):Math.max(0,Math.min(F.awake,14)-dt*12);
 if(F.goal){if(!F.done&&aligned(F)){F.done=F.halt=true;F.turn=3.5;stopSwing()}
  F.won+=((aligned(F)?1:0)-F.won)*Math.min(1,dt*1.4);
  // geschafft: Der Flug hält an, der Blick schwenkt zur Sonne im Ring, dann erwachen die Spiegel
  if(F.turn>0){F.turn-=dt;const a=turnBack(F.M,F.aim),c=clamp(V3.dot(F.f,a),-1,1),w=Math.acos(c)*(1-Math.exp(-dt*1.7));let k=V3.cross(F.f,a);k=V3.len(k)<1e-4?F.u:V3.norm(k);
   const R=x=>V3.add(V3.add(V3.mul(x,Math.cos(w)),V3.mul(V3.cross(k,x),Math.sin(w))),V3.mul(k,V3.dot(k,x)*(1-Math.cos(w))));F.f=R(F.f);F.r=R(F.r);F.u=R(F.u)}}
 F.soft=Math.min(1,F.soft+dt/.9);F.flash*=Math.exp(-dt*4);
 Moon.clear(F,dt);Shut.follow(F)}
// Strecke: Vorn ist Nacht. Wer die Wand durchbricht, steht im geraden Kristall, und dort geht die Sonne auf.
function backstage(F){if(S.wall!==3||!!F.lost===F.behind)return;F.behind=!!F.lost;F.awake=0;
 if(F.behind){F.sheet=newSheet();F.soft=0;setGoal(F,{f:F.f,r:F.r,u:F.u})}else F.goal=F.done=false}
function frameState(dt){
 if(dt&&Shut.win&&!flight)Shut.window(false);
 if(Pick.on){Pick.step(dt);return{cam:Pick.cam(),inside:true}}
 if(Chain.on){if(Chain.flying){Chain.step(dt);return{cam:Chain.cam(),inside:true}}return{cam:orbitCamera()}}
 if(flight){if(dt&&flight.leaving==null)pilot(dt);fly(dt);backstage(flight);if(dt&&flight.leaving==null)Moon.after(flight,dt);return{cam:{pos:V3.add(center,V3.mul(flight.p,rad)),r:flight.r,u:flight.u,f:flight.f},inside:true}}
 if(anim){anim.t+=dt;
  if(anim.type==='swing'){const k=Math.min(1,anim.t/1.5);anim.now=swing(anim.from,anim.to,ease(k));const c=anim.now;if(k>=1)anim=null;return{cam:c}}
  if(anim.type==='out'){const k=Math.min(1,anim.t/5),e=ease(k),A=anim.from,B=anim.to,pos=lerp3(A.pos,B.pos,e);
   // dabei bleibt der Blick auf dem Mond und wandert erst draußen zur Mitte des Kristalls
   const at=V3.sub(lerp3(A.pos,center,e),pos),fw=V3.len(at)>1e-3?slerp(A.f,V3.norm(at),ease(Math.min(1,k*2.5))):A.f;
   const c=anim.now=basis(pos,fw,slerp(A.u,B.u,e)),inside=within(pos),open=1-.2*ease(clamp((k-.6)/.4,0,1));if(k>=1)anim=null;return{cam:c,inside,open:inside?0:open}}
  const k=Math.min(1,anim.t/2.4),e=k*k*(2-k),A=anim.from,B=anim.to;anim.now={...A,pos:lerp3(A.pos,B.pos,e)};
  const out={cam:anim.now,open:ease(Math.min(1,k*1.25))};if(k>=1)enter();return out}
 return outside?{cam:camera(),open:.8}:{cam:camera()}} // draußen kein schwarzer Rahmen vor dem Weg

// ── 6c: Tippen ─────────────────────────────────────────────────────
function tap(x,y){
 if(!openPanel()&&atCorner(x,y)){showCorner();return}
 if(!openPanel()&&atBottom(x,y)){showControls();return}
 if(outside){if(!anim)comeBack();return}
 if(Pick.on){Pick.tap(x,y);return}
 if(Chain.on){Chain.tap(x,y);return}
 if(Shut.mode&&!anim&&(!flight||flight.leaving==null&&!flight.done)){Shut.tap(x,y);return}
 // Im Flug gibt Tippen Schub. Erst nach dem Sieg führt es hinaus.
 if(flight){const F=flight;if(F.leaving!=null)return;if(F.done){if(F.won>.9)letGo()}else thrust();return}
 if(anim)return;
 const b=cv.getBoundingClientRect(),c=camera(),tn=tans(),nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2;
 const d=V3.norm(V3.add(c.f,V3.add(V3.mul(c.r,nx*tn[0]),V3.mul(c.u,ny*tn[1]))));
 const h=hit(V3.mul(V3.sub(c.pos,center),1/rad),d);
 if(view>=0){const off=Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2);
  if(off<Math.min(b.width,b.height)*.17){startDive();return}
  if(h&&views.length>1)goView((view+1)%views.length);return}
 if(!h)return;
 views=listViews();if(views.length)goView(0)}

// ── 6d: Lichtfahnen-Puffer ─────────────────────────────────────────
let trail=null;
function target(w,h){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,fb}}
function clearTrail(){if(trail)for(const x of[trail.cur,trail.a,trail.b]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.fb)}trail=null}
function trailTargets(){const w=cv.width,h=cv.height;if(!trail||trail.w!==w||trail.h!==h){const old=trail;trail={w,h,cur:target(w,h),a:target(w,h),b:target(w,h)};
  if(old){ // Größe geändert: Lichtfahnen mitnehmen
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old.b.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,trail.b.fb);gl.blitFramebuffer(0,0,old.w,old.h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.LINEAR);const now=trail;trail=old;clearTrail();trail=now}}return trail}
function blendTrail(t,c){gl.bindFramebuffer(gl.FRAMEBUFFER,t.a.fb);gl.useProgram(PT);
 // Drehung seit dem letzten Bild: heutige Blickrichtung, ausgedrückt in der Kamera von vorhin
 {const now=[c.r,c.u,c.f],was=t.was||now;t.was=now.map(v=>[...v]);const m=[];for(const a of now)for(const b of was)m.push(V3.dot(a,b));
  gl.uniformMatrix3fv(PT.u('uRot'),false,m);gl.uniform2fv(PT.u('uTan'),tans())}
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t.cur.t);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t.b.t);
 gl.uniform1i(PT.u('uCur'),3);gl.uniform1i(PT.u('uPrev'),4);gl.uniform1f(PT.u('uTone'),S.fhue/100);gl.uniform1f(PT.u('uKeep'),S.trail<=97?Math.pow(S.trail/100,.45):.9864+(S.trail-97)/13*.0106);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,t.a.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,t.w,t.h,0,0,t.w,t.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 [t.a,t.b]=[t.b,t.a];gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
