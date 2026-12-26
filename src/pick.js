// ── „Spiegel öffnen“: ein geschlossener Raum. Jede angetippte Fläche wird zum Spiegel oder wieder blind.
// Die Welt ist dann genau das, was die Spiegelungen an den offenen Flächen erzeugen (Spiegelungsgruppe).
const Pick=(()=>{
const P={on:false,open:new Set(),yaw:.6,pit:-.25,found:new Set(),goals:[],flight:null};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Kammer aus den offenen Ebenen: stehen zwei an einer gemeinsamen Kante, muss der Winkel 180°/m sein
function meets(F,set,i,j){const a=F[i],b=F[j],c=dot(a.n,b.n),q=1-c*c;if(q<1e-6)return false;
 const x=(a.d-c*b.d)/q,y=(b.d-c*a.d)/q,p=V3.add(V3.mul(a.n,x),V3.mul(b.n,y)),u=V3.norm(V3.cross(a.n,b.n));
 let lo=-1e9,hi=1e9;for(const k of set){if(k===i||k===j)continue;const den=dot(F[k].n,u),num=F[k].d-dot(F[k].n,p);
  if(Math.abs(den)<1e-9){if(num<-1e-7)return false}else if(den>0)hi=Math.min(hi,num/den);else lo=Math.max(lo,num/den)}
 return hi-lo>1e-6}
// Ergebnis: Zahl der Räume, bei endlosen Welten {dim:1|2|3} (Gang, Ebene, Raum), sonst {bad:Winkel in Grad}
function rank(vs){const basis=[];for(const v of vs){let w=v.slice();for(const b of basis)w=V3.sub(w,V3.mul(b,dot(w,b)));const l=V3.len(w);if(l>1e-4)basis.push(V3.mul(w,1/l))}return basis.length}
function count(F,set){const L=[...set];
 for(let s=0;s<L.length;s++)for(let t=s+1;t<L.length;t++){if(!meets(F,L,L[s],L[t]))continue;
  const th=Math.PI-Math.acos(Math.max(-1,Math.min(1,dot(F[L[s]].n,F[L[t]].n)))),m=Math.PI/th;
  if(Math.abs(m-Math.round(m))>2e-3||Math.round(m)<2)return{bad:th*180/Math.PI}}
 // Spiegel in unabhängige Gruppen teilen (senkrechte stören einander nicht). Eine Gruppe mit mehr
 // Spiegeln als Richtungen schließt sich nie: sie läuft in so vielen Richtungen endlos weiter.
 const rest=new Set(L);let dim=0;
 while(rest.size){const first=rest.values().next().value,group=[first];rest.delete(first);
  for(let i=0;i<group.length;i++)for(const j of rest)if(Math.abs(dot(F[group[i]].n,F[j].n))>1e-6){group.push(j);rest.delete(j)}
  const r=rank(group.map(i=>F[i].n));if(group.length>r)dim+=r}
 if(dim)return{dim};
 // endlich: alle Lagen der Welt durch Aneinanderhängen der Spiegelungen (x → x − 2(n·x − d)n)
 const G=L.map(i=>{const{n,d}=F[i],M=[];for(let r=0;r<3;r++)M.push((r===0?1:0)-2*n[r]*n[0],(r===1?1:0)-2*n[r]*n[1],(r===2?1:0)-2*n[r]*n[2],2*d*n[r]);return M});
 const mul=(A,B)=>{const C=new Array(12);for(let r=0;r<12;r+=4){for(let c=0;c<4;c++)C[r+c]=A[r]*B[c]+A[r+1]*B[4+c]+A[r+2]*B[8+c];C[r+3]+=A[r+3]}return C};
 const key=M=>M.map(v=>Math.round(v*2000)).join(),I=[1,0,0,0,0,1,0,0,0,0,1,0],seen=new Set([key(I)]),todo=[I];
 while(todo.length){const M=todo.pop();for(const g of G){const N=mul(M,g),k=key(N);if(!seen.has(k)){seen.add(k);todo.push(N);if(seen.size>240)return{dim:3}}}}
 return seen.size}
const keyOf=r=>typeof r==='number'?String(r):r.dim?'e'+r.dim:'';
const label=k=>k[0]==='e'?'∞ '+['Gang','Ebene','Raum'][k[1]-1]:k;
// Alles, was dieser Körper hergibt: jedes Paar, jedes Dreiergespann (mehr braucht keine endliche Welt),
// und für die endlosen Welten jede saubere Gruppe so weit wie möglich aufgefüllt.
function sizes(F){const out=new Set(),n=F.length,memo=new Set(),good=[];
 for(let i=0;i<n;i++)good[i]=[];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const c=Math.max(-1,Math.min(1,dot(F[i].n,F[j].n))),m=Math.PI/(Math.PI-Math.acos(c));
  good[i][j]=good[j][i]=c<-.99999||(Math.abs(m-Math.round(m))<2e-3&&Math.round(m)>1)?1:meets(F,[i,j],i,j)?0:2}
 const add=set=>{const k=keyOf(count(F,set));if(k)out.add(k);return k},ang=(i,j)=>Math.round(dot(F[i].n,F[j].n)*1000),pairs=[];
 add([0]);out.delete('1');
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(!good[i][j])continue;if(add([i,j]))pairs.push([i,j]);
  for(let k=j+1;k<n;k++){if(!good[i][k]||!good[j][k])continue;const sig=[ang(i,j),ang(i,k),ang(j,k)].sort().join();if(memo.has(sig))continue;memo.add(sig);add([i,j,k])}}
 const step=Math.max(1,Math.floor(pairs.length/40));
 for(let s=0;s<pairs.length;s+=step){const set=pairs[s].slice();for(let k=0;k<n&&set.length<8;k++){if(set.includes(k)||!set.every(i=>good[i][k]))continue;set.push(k);if(!add(set))set.pop()}}
 const val=k=>k[0]==='e'?1e6+ +k[1]:+k;
 return[...out].sort((a,b)=>val(a)-val(b))}
let store={};try{store=JSON.parse(localStorage.getItem(STORE+'-raeume')||'{}')}catch(e){}
const keep=()=>{try{localStorage.setItem(STORE+'-raeume',JSON.stringify(store))}catch(e){}};
// Anzeige: keine Reihenfolge, nur eine Liste zum Abhaken
function say(){const r=count(solid.P,P.open),k=keyOf(r);let line;
 if(r.bad)line='Zersplittert: zwei Spiegel stehen im Winkel '+r.bad.toFixed(1).replace('.',',')+'°, der geht nicht auf';
 else line=r===1?'Alles zu: 1 Raum':k[0]==='e'?['Ein Gang ohne Ende','Eine Ebene ohne Ende','Räume ohne Ende in alle Richtungen'][r.dim-1]:'Räume: '+r;
 if(P.goals.includes(k)&&!P.found.has(k)){P.found.add(k);store[solid.name]=[...P.found];keep();line+=' · neu!'}
 $('pickName').textContent=solid.name+' · '+P.found.size+' von '+P.goals.length;$('pickCount').textContent=line;
 $('pickList').replaceChildren(...P.goals.map(g=>{const e=document.createElement('span');e.textContent=label(g);e.className=(P.found.has(g)?'got':'')+(g===k?' now':'');return e}));
 $('pickRound').hidden=!P.flight&&!(typeof r==='number'&&r>1);$('pickRound').textContent=P.flight?'Landen':'Rundflug';
 $('pickFly').hidden=!!P.flight;$('pickHelp').textContent=P.flight?(P.flight.round?'Ziehen: umsehen':'Ziehen: lenken')+' · Tippen: schneller oder langsamer':'Fläche antippen: Spiegel auf oder zu · Ziehen: umsehen'}
P.reset=()=>{P.open=new Set();P.flight=null;P.goals=sizes(solid.P);P.found=new Set((store[solid.name]||[]).filter(k=>P.goals.includes(k)));P.r0=Math.min(...solid.P.map(p=>p.d));say();dirty=true};
P.start=()=>{if(Chain.on)Chain.stop();leaveViews();showPanel('');outside=null;if(solid.f.length>256){S.fam='platonisch';S.idx=1;famUI();buildSolid()}P.on=true;document.body.classList.add('pick');$('pick').hidden=false;P.reset()};
P.stop=()=>{P.on=false;P.flight=null;document.body.classList.remove('pick');$('pick').hidden=true;dirty=true};
P.fwd=()=>[Math.sin(P.yaw)*Math.cos(P.pit),Math.sin(P.pit),Math.cos(P.yaw)*Math.cos(P.pit)];
P.eye=()=>V3.mul(P.fwd(),-.82*P.r0); // im Körpermaß, nahe an der Wand im Rücken
// ── Fliegen: an offenen Spiegeln klappt Blick und Kurs um, an blinden Wänden gleitet man entlang ──
const mirror=(v,n)=>V3.sub(v,V3.mul(n,2*dot(v,n))),turn=(a,b,w)=>V3.add(V3.mul(a,Math.cos(w)),V3.mul(b,Math.sin(w)));
function rot(G,a,b,w){const x=turn(G[a],G[b],w),y=turn(G[b],V3.mul(G[a],-1),w);G[a]=x;G[b]=y}
P.fly=()=>{const f=V3.norm(P.fwd()),r=V3.norm(V3.cross(f,[0,1,0]));P.flight={p:[0,0,0],f,r,u:V3.cross(r,f),speed:.7};say();dirty=true};
P.land=()=>{P.flight=null;say();dirty=true};
// Rundflug: ein Kreis um die Stelle, an der sich zwei Spiegel schneiden (bei einem Spiegel: um einen Punkt darauf),
// in die eine Zelle zurückgefaltet. Der Halbmesser wird so klein, dass er überall im Körper bleibt.
function fold(x,L){const M={p:x,flips:[]};for(let i=0;i<60;i++){const f=L.find(k=>dot(solid.P[k].n,M.p)>solid.P[k].d+1e-9);if(f===undefined)break;
  const{n,d}=solid.P[f];M.p=V3.sub(M.p,V3.mul(n,2*(dot(n,M.p)-d)));M.flips.push(n)}return M}
P.round=()=>{const L=[...P.open];if(!L.length||typeof count(solid.P,P.open)!=='number')return;
 let pair=null,best=0;for(const i of L)for(const j of L){if(i>=j)continue;const c=dot(solid.P[i].n,solid.P[j].n),m=Math.PI/(Math.PI-Math.acos(Math.max(-1,Math.min(1,c))));if(Math.abs(c)<.999&&m>best){best=m;pair=[i,j]}}
 let o,a;const n=solid.P[L[0]].n;
 if(pair){const A=solid.P[pair[0]],B=solid.P[pair[1]],c=dot(A.n,B.n),q=1-c*c;o=V3.add(V3.mul(A.n,(A.d-c*B.d)/q),V3.mul(B.n,(B.d-c*A.d)/q));a=V3.norm(V3.cross(A.n,B.n));o=V3.add(o,V3.mul(a,-dot(o,a)))}
 else{o=solid.P[L[0]].c;a=V3.norm(V3.cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0]))}
 if(a[1]<0)a=V3.mul(a,-1);
 let e1=V3.sub([0,0,0],o);e1=V3.sub(e1,V3.mul(a,dot(e1,a)));const R0=V3.len(e1);e1=V3.norm(e1);const e2=V3.cross(a,e1);
 // nur blinde Wände brauchen Abstand, an den Spiegeln wird ja gefaltet
 const inside=R=>{for(let i=0;i<72;i++){const t=i/72*2*Math.PI,x=fold(V3.add(o,V3.mul(turn(e1,e2,t),R)),L).p;if(solid.P.some((p,k)=>dot(p.n,x)>p.d+(P.open.has(k)?1e-6:-.05*P.r0)))return false}return true};
 let R;const o0=o;for(const h of[0,.25,-.25,.5,-.5,.75,-.75]){o=V3.add(o0,V3.mul(a,h*P.r0));R=[1,.9,1.1,.8,1.2,.7,1.35,.6,.5,1.5,.4,.3,.2,.12,.06].map(f=>f*R0).find(inside);if(R!==undefined)break}
 if(R===undefined){P.fly();return}
 P.flight={round:{o,a,e1,e2,R,L,t:0},speed:.7,look:0,tilt:0};P.step(0);say();dirty=true};
P.step=dt=>{const F=P.flight;if(!F)return;dt=Math.min(.1,dt||0);
 if(F.round){const C=F.round;C.t+=dt*F.speed*P.r0/Math.max(.05,C.R);const radial=turn(C.e1,C.e2,C.t),M=fold(V3.add(C.o,V3.mul(radial,C.R)),C.L);
  const G={f:turn(C.e2,V3.mul(C.e1,-1),C.t),r:null,u:C.a};G.r=V3.norm(V3.cross(G.f,G.u));
  // etwas zur Mitte schauen, damit man den Ring sieht
  if(dot(G.r,radial)<0)rot(G,'f','r',.45+F.look);else rot(G,'f','r',-.45+F.look);rot(G,'f','u',F.tilt);
  for(const n of M.flips){G.f=mirror(G.f,n);G.r=mirror(G.r,n);G.u=mirror(G.u,n)}
  F.p=M.p;F.f=G.f;F.r=G.r;F.u=G.u;return}
 let rest=F.speed*P.r0*dt;
 for(let i=0;i<10&&rest>1e-7;i++){let t=1e9,face=-1;solid.P.forEach((p,k)=>{const den=dot(p.n,F.f);if(den>1e-7){const lim=p.d-(P.open.has(k)?0:.12*P.r0),x=Math.max(0,(lim-dot(p.n,F.p))/den);if(x<t){t=x;face=k}}});
  const go=Math.min(t,rest);F.p=V3.add(F.p,V3.mul(F.f,go));rest-=go;if(go<t||face<0)break;const n=solid.P[face].n;
  if(P.open.has(face)){F.f=mirror(F.f,n);F.r=mirror(F.r,n);F.u=mirror(F.u,n)}
  else{// blinde Wand: Kurs in die Wandebene drehen
   let g=V3.sub(F.f,V3.mul(n,dot(F.f,n)));if(V3.len(g)<.05)g=V3.sub(F.u,V3.mul(n,dot(F.u,n)));g=V3.norm(g);
   const k=V3.cross(F.f,g),s=V3.len(k),c=dot(F.f,g);if(s>1e-6){const ax=V3.mul(k,1/s),q=v=>V3.add(V3.add(V3.mul(v,c),V3.mul(V3.cross(ax,v),s)),V3.mul(ax,dot(ax,v)*(1-c)));F.r=q(F.r);F.u=q(F.u)}F.f=g}}};
P.cam=()=>{const F=P.flight;return F?{pos:V3.add(center,V3.mul(F.p,rad)),r:F.r,u:F.u,f:F.f}:basis(V3.add(center,V3.mul(P.eye(),rad)),P.fwd(),[0,1,0])};
P.drag=(dx,dy)=>{const F=P.flight;if(F&&F.round){F.look+=dx*.005;F.tilt=Math.max(-1.3,Math.min(1.3,F.tilt-dy*.005))}
 else if(F){rot(F,'f','r',-dx*.004);rot(F,'f','u',dy*.004)}else{P.yaw+=dx*.005;P.pit=Math.max(-1.45,Math.min(1.45,P.pit+dy*.005))}dirty=true};
P.tap=(x,y)=>{if(P.flight){P.flight.speed=P.flight.speed>1.3?.35:P.flight.speed*1.45;return}
 const b=cv.getBoundingClientRect(),c=P.cam(),tn=tans(),nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2;
 const d=V3.norm(V3.add(c.f,V3.add(V3.mul(c.r,nx*tn[0]),V3.mul(c.u,ny*tn[1])))),o=P.eye();let best=1e9,f=-1;
 solid.P.forEach((p,i)=>{const den=dot(p.n,d);if(den>1e-9){const t=(p.d-dot(p.n,o))/den;if(t<best){best=t;f=i}}});
 if(f<0)return;P.open.has(f)?P.open.delete(f):P.open.add(f);say();dirty=true};
P.uniforms=p=>{gl.uniform1i(p.u('uPick'),P.on?1:0);if(!P.on)return;const bits=new Uint32Array(8);for(const f of P.open)if(f<256)bits[f>>5]|=1<<(f&31);
 gl.uniform1uiv(p.u('uOpenBits[0]'),bits);const r=P.r0;gl.uniform3f(p.u('uBallA'),.30*r,-.34*r,.22*r);gl.uniform1f(p.u('uBallR'),.09*r);
 // gleiche Regeln für alle: nur gerade Spiegel, kein Faden, kein Gitter, keine Krümmung
 gl.uniform1i(p.u('uWall'),0);gl.uniform1i(p.u('uGrid'),0);gl.uniform1i(p.u('uMoon'),0);gl.uniform3f(p.u('uBend'),0,0,0);gl.uniform2i(p.u('uGate'),-1,-1);
 gl.uniform1f(p.u('uClear'),0);gl.uniform1f(p.u('uDepth'),99);gl.uniform1f(p.u('uRefl'),.93);gl.uniform1i(p.u('uBounce'),Math.max(24,Math.round(cap)))};
P.count=count;P.sizes=sizes;
return P})();
