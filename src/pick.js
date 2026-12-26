// ── „Spiegel öffnen“: ein geschlossener Raum. Jede angetippte Fläche wird zum Spiegel oder wieder blind.
// Die Welt ist dann genau das, was die Spiegelungen an den offenen Flächen erzeugen (Spiegelungsgruppe).
const Pick=(()=>{
const P={on:false,open:new Set(),yaw:.6,pit:-.25,found:new Set(),goals:[],flight:null,travel:null,at:0,compound:false,seen:new Set()};
// bodies: Liste von Körpern {faces:[{n,d,c,door,plane}]}; planes: alle verschiedenen Spiegelebenen
let bodies=[],planes=[],c0=[0,0,0],title='';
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
// deckt sich eine Ebene mehrerer Flächen, ist es ein und derselbe Spiegel
function collect(){bodies=[];planes=[];
 if(!P.compound)Chain.single();const list=Chain.list,all=list.flatMap(B=>B.v);
 for(const B of list)bodies.push({faces:B.faces.map(f=>{// im Verbund zählt jede Wand für sich
   let k=P.compound?-1:planes.findIndex(q=>dot(q.n,f.n)>.99999&&Math.abs(q.d-f.d)<1e-4);
   if(k<0&&f.door<0){k=planes.length;planes.push({n:f.n,d:f.d,c:f.c,cut:all.some(v=>dot(f.n,v)>f.d+1e-3)})}
   return{n:f.n,d:f.d,c:f.c,ids:f.ids,door:f.door,plane:f.door<0?k:-1,src:f}})});
  bodies.forEach((B,i)=>{B.c=list[i].c;B.r=Math.min(...B.faces.map(f=>f.d-dot(f.n,B.c)));B.name=list[i].name});
 c0=list[0].c;title=list.map(B=>Namen(B.name)).join(' + ');P.r0=bodies[0].r;P.at=0;P.travel=null;trail=[]}
// Ein Spiegel, der mitten durch den Verbund schneidet, lässt die Spiegelbilder überlappen
const rooms=set=>[...set].some(k=>planes[k].cut)?{cut:true}:count(planes,set);
// .3 = schon gefunden, wieder zu
function marks(){Chain.marks(bodies.map(B=>B.faces.map(f=>f.plane<0?0:P.open.has(f.plane)?1:P.compound&&P.seen.has(f.plane)?.3:0)))}
// Verbund: je Kristall ein Knopf in seiner Farbe, mit dem man hinfliegt
const HUE=['#4f9dff','#ffa838','#ff5c8c','#59eb8c'];
function crystals(){const box=$('pickBodies');box.hidden=!P.compound;if(!P.compound)return;
 box.replaceChildren(...bodies.map((B,i)=>{const e=document.createElement('span'),walls=B.faces.filter(f=>f.plane>=0),got=walls.filter(f=>P.seen.has(f.plane)).length;
  e.textContent=(i+1)+' · '+got+'/'+walls.length;e.title=Namen(B.name);e.style.borderColor=HUE[i];e.className=i===P.here()?'now':'';return e}))}
function buttons(){$('pickHelp').textContent=P.flight&&P.flight.round?'Ziehen: umsehen':'Halten: fliegen · Ziehen: umsehen · Tippen: Spiegel auf oder zu';
 $('pickMoon').setAttribute('aria-pressed',moonOn);$('pickTrail').setAttribute('aria-pressed',trailOn);crystals()}
function sayWalls(){const n=planes.length,k=P.seen.size;
 $('pickName').textContent=title;$('pickCount').textContent=k===n?'Alle '+n+' Flächen gefunden!':'Flächen gefunden: '+k+' von '+n;
 $('pickList').hidden=true;$('pickRound').hidden=true;buttons()}
function say(){if(P.compound)return sayWalls();$('pickList').hidden=false;const r=rooms(P.open),k=keyOf(r);let line;
 if(r.cut)line='Dieser Spiegel schneidet durch den Körper: die Bilder überlappen';
 else if(r.bad)line='Zersplittert: zwei Spiegel stehen im Winkel '+r.bad.toFixed(1).replace('.',',')+'°, der geht nicht auf';
 else line=r===1?'Alles zu: 1 Raum':k[0]==='e'?['Ein Gang ohne Ende','Eine Ebene ohne Ende','Räume ohne Ende in alle Richtungen'][r.dim-1]:'Räume: '+r;
 if(P.goals.includes(k)&&!P.found.has(k)){P.found.add(k);store[title]=[...P.found];keep();line+=' · neu!'}
 $('pickName').textContent=title+' · '+P.found.size+' von '+P.goals.length;$('pickCount').textContent=line;
 $('pickList').replaceChildren(...P.goals.map(g=>{const e=document.createElement('span');e.textContent=label(g);e.className=(P.found.has(g)?'got':'')+(g===k?' now':'');return e}));
 $('pickRound').hidden=!(typeof r==='number'&&r>1);$('pickRound').textContent=P.flight&&P.flight.round?'Rundflug beenden':'Rundflug';buttons()}
P.reset=()=>{P.open=new Set();P.seen=new Set();P.flight=null;P.travel=null;collect();P.goals=P.compound?[]:sizes(planes.filter(q=>!q.cut));P.found=new Set((store[title]||[]).filter(k=>P.goals.includes(k)));marks();
 for(const id of['pickCube','pickTri','pickHex','pickPrev','pickNext'])$(id).hidden=P.compound;for(const id of['pickShuffle','pickBuild'])$(id).hidden=!P.compound;say();dirty=true};
P.start=compound=>{if(!compound&&solid.parts){Chain.start();compound=true}if(Chain.on&&!compound)Chain.stop();leaveViews();showPanel('');outside=null;P.compound=!!compound;
 if(!compound&&solid.f.length>256){S.fam='platonisch';S.idx=1;famUI();buildSolid()}
 if(compound)$('chain').hidden=true;P.on=true;document.body.classList.add('pick');$('pick').hidden=false;if(!compound)place();P.reset()};
// zurück zum Zusammenbauen
P.build=()=>{P.on=false;P.flight=null;P.travel=null;P.compound=false;$('pick').hidden=true;$('chain').hidden=false;Chain.marks(null);dirty=true};
P.stop=()=>{if(P.compound){P.build();Chain.stop();return}P.on=false;P.flight=null;P.travel=null;document.body.classList.remove('pick');$('pick').hidden=true;dirty=true};
P.fwd=()=>[Math.sin(P.yaw)*Math.cos(P.pit),Math.sin(P.pit),Math.cos(P.yaw)*Math.cos(P.pit)];
const spot=(i,f)=>V3.add(bodies[i].c,V3.mul(f,-.8*bodies[i].r)); // nahe an der Wand im Rücken
P.eye=()=>P.travel?P.travel.p:spot(P.at,P.fwd());
P.here=()=>P.flight?P.flight.b:P.travel?P.travel.b:P.at;
// ── Von Kristall zu Kristall: durch die Tore, weich geflogen ──
P.go=to=>{const from=P.here();P.flight=null;P.at=from;if(to===from){say();dirty=true;return}
 const prev=new Map([[from,null]]),queue=[from];
 while(queue.length){const i=queue.shift();for(const f of bodies[i].faces)if(f.door>=0&&!prev.has(f.door)){prev.set(f.door,[i,f]);queue.push(f.door)}}
 const way=[];for(let i=to;prev.get(i);i=prev.get(i)[0])way.unshift([prev.get(i)[1],i]);
 const pts=[{p:spot(from,P.fwd()),b:from}];let b=from;for(const[door,next]of way){pts.push({p:bodies[b].c,b},{p:door.c,b:next});b=next}
 const last=V3.norm(V3.sub(bodies[to].c,way[way.length-1][0].c));pts.push({p:spot(to,last),b:to});
 P.travel={pts,i:0,t:0,p:pts[0].p,b:from,to};say();dirty=true};
function ride(dt){const T=P.travel,a=T.pts[T.i],b=T.pts[T.i+1],d=V3.sub(b.p,a.p),l=V3.len(d);
 T.t+=dt*P.r0*2.6/Math.max(.05,l);T.b=a.b;T.p=V3.add(a.p,V3.mul(d,Math.min(1,T.t)));
 if(l>.05){const w=Math.min(1,dt*5),g=V3.norm(V3.add(V3.mul(P.fwd(),1-w),V3.mul(V3.norm(d),w)));P.pit=Math.asin(Math.max(-1,Math.min(1,g[1])));P.yaw=Math.atan2(g[0],g[2])}
 if(T.t>=1){T.t=0;T.i++;if(T.i>=T.pts.length-1){P.at=T.to;P.travel=null;say()}}}
// ── Mond und rote Spur, beides zuschaltbar ──
let moonOn=true,trailOn=true,trail=[];
try{moonOn=localStorage.getItem(STORE+'-mond')!=='0';trailOn=localStorage.getItem(STORE+'-spur')!=='0'}catch(e){}
P.toggle=(what,v)=>{if(what==='mond')moonOn=v===undefined?!moonOn:v;else trailOn=v===undefined?!trailOn:v;
 try{localStorage.setItem(STORE+'-mond',moonOn?'1':'0');localStorage.setItem(STORE+'-spur',trailOn?'1':'0')}catch(e){}
 $('gameMoon').checked=moonOn;$('gameTrail').checked=trailOn;if(P.on)say();dirty=true};
P.way=()=>trailOn?trail:[];
P.moving=()=>!!(P.on&&(P.flight&&(P.flight.speed||P.flight.round)||P.travel));
// Der Mond fliegt ein Stück voraus, auf genau dem Weg, den man selbst nehmen wird
P.moon=()=>{if(!moonOn)return null;const r=P.r0,mat=G=>new Float32Array([...G.r,...G.u,...G.f]);
 if(P.flight){let G;if(P.flight.round){const F={...P.flight,round:{...P.flight.round}};F.round.t+=1.1*r/Math.max(.05,F.round.R);circle(F);G=F}
   else{G={...P.flight};advance(G,1.1*r,null)}
  return{b:G.b,p:G.p,r:.085*r,m:mat(G)}}
 const i=P.here(),B=bodies[i];return{b:i,p:V3.add(B.c,[.14*B.r,-.22*B.r,.1*B.r]),r:.09*B.r,m:new Float32Array([1,0,0,0,1,0,0,0,1])}};
function note(F){const last=trail[trail.length-1];if(last){last.b=F.p.slice();if(last.body===F.b&&V3.len(V3.sub(last.b,last.a))<.04*P.r0)return}trail.push({a:F.p.slice(),b:F.p.slice(),body:F.b});if(trail.length>48)trail.shift()}
// ── Fliegen: an offenen Spiegeln klappt Blick und Kurs um, an blinden Wänden gleitet man entlang ──
const mirror=(v,n)=>V3.sub(v,V3.mul(n,2*dot(v,n))),turn=(a,b,w)=>V3.add(V3.mul(a,Math.cos(w)),V3.mul(b,Math.sin(w)));
function rot(G,a,b,w){const x=turn(G[a],G[b],w),y=turn(G[b],V3.mul(G[a],-1),w);G[a]=x;G[b]=y}
P.halt=()=>{const F=P.flight;if(F&&!F.round){F.speed=F.speed?0:.55;say();dirty=true}};
P.fly=()=>{const b=P.here();P.travel=null;const f=V3.norm(P.fwd()),r=V3.norm(V3.cross(f,[0,1,0]));
 P.flight={b,p:bodies[b].c.slice(),f,r,u:V3.cross(r,f),speed:.55};trail=[];note(P.flight);say();dirty=true};
// Landen: man bleibt in dem Kristall, in dem man gerade ist
P.push=on=>{if(P.travel)return;let F=P.flight;
 if(F&&F.round){if(on){F.round=null;F.speed=0}else return}
 if(on){if(!F){const b=P.here(),f=V3.norm(P.fwd()),r=V3.norm(V3.cross(f,[0,1,0]));F=P.flight={b,p:spot(b,f),f,r,u:V3.cross(r,f),speed:0};trail=[]}F.speed=.55;note(F)}else if(F)F.speed=0;
 say();dirty=true};
P.land=()=>{const F=P.flight;if(F){P.at=F.b;const g=F.f;P.pit=Math.asin(Math.max(-1,Math.min(1,g[1])));P.yaw=Math.atan2(g[0],g[2])}P.flight=null;say();dirty=true};
// Rundflug: ein Kreis um die Stelle, an der sich zwei Spiegel schneiden (bei einem Spiegel: um einen Punkt darauf),
// in die eine Zelle zurückgefaltet. Der Halbmesser wird so klein, dass er überall im Körper bleibt.
function fold(x,L){const M={p:x,flips:[]};for(let i=0;i<60;i++){const f=L.find(k=>dot(planes[k].n,M.p)>planes[k].d+1e-9);if(f===undefined)break;
  const{n,d}=planes[f];M.p=V3.sub(M.p,V3.mul(n,2*(dot(n,M.p)-d)));M.flips.push(n)}return M}
// In welchem Körper liegt der Punkt? Zu blinden Wänden bleibt Abstand.
function where(x){return bodies.findIndex(B=>B.faces.every(f=>dot(f.n,x)<=f.d+(f.door>=0||P.open.has(f.plane)?1e-6:-.05*P.r0)))}
P.round=()=>{const L=[...P.open];if(!L.length||typeof rooms(P.open)!=='number')return;
 let pair=null,best=0;for(const i of L)for(const j of L){if(i>=j)continue;const c=dot(planes[i].n,planes[j].n),m=Math.PI/(Math.PI-Math.acos(Math.max(-1,Math.min(1,c))));if(Math.abs(c)<.999&&m>best){best=m;pair=[i,j]}}
 let o,a;const n=planes[L[0]].n;
 if(pair){const A=planes[pair[0]],B=planes[pair[1]],c=dot(A.n,B.n),q=1-c*c;o=V3.add(V3.mul(A.n,(A.d-c*B.d)/q),V3.mul(B.n,(B.d-c*A.d)/q));a=V3.norm(V3.cross(A.n,B.n));o=V3.add(o,V3.mul(a,dot(c0,a)-dot(o,a)))}
 else{o=planes[L[0]].c;a=V3.norm(V3.cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0]))}
 if(a[1]<0)a=V3.mul(a,-1);
 let e1=V3.sub(c0,o);e1=V3.sub(e1,V3.mul(a,dot(e1,a)));const R0=V3.len(e1);e1=V3.norm(e1);const e2=V3.cross(a,e1);
 // nur blinde Wände brauchen Abstand, an den Spiegeln wird ja gefaltet
 const inside=R=>{for(let i=0;i<72;i++){const t=i/72*2*Math.PI,x=fold(V3.add(o,V3.mul(turn(e1,e2,t),R)),L).p;if(where(x)<0)return false}return true};
 let R;const o0=o;for(const h of[0,.25,-.25,.5,-.5,.75,-.75]){o=V3.add(o0,V3.mul(a,h*P.r0));R=[1,.9,1.1,.8,1.2,.7,1.35,.6,.5,1.5,.4,.3,.2,.12,.06].map(f=>f*R0).find(inside);if(R!==undefined)break}
 if(R===undefined){P.fly();return}
 trail=[];P.flight={round:{o,a,e1,e2,R,L,t:0},speed:.7,look:0,tilt:0};P.step(0);say();dirty=true};
function circle(F){const C=F.round,radial=turn(C.e1,C.e2,C.t),M=fold(V3.add(C.o,V3.mul(radial,C.R)),C.L);
  const G={f:turn(C.e2,V3.mul(C.e1,-1),C.t),r:null,u:C.a};G.r=V3.norm(V3.cross(G.f,G.u));
  // etwas zur Mitte schauen, damit man den Ring sieht
  if(dot(G.r,radial)<0)rot(G,'f','r',.45+F.look);else rot(G,'f','r',-.45+F.look);rot(G,'f','u',F.tilt);
  for(const n of M.flips){G.f=mirror(G.f,n);G.r=mirror(G.r,n);G.u=mirror(G.u,n)}
  F.p=M.p;F.folds=M.flips.map(n=>n.join()).join(';');F.b=Math.max(0,where(M.p));F.f=G.f;F.r=G.r;F.u=G.u}
function advance(F,rest,mark){
 for(let i=0;i<14&&rest>1e-7;i++){let t=1e9,face=null;for(const f of bodies[F.b].faces){const den=dot(f.n,F.f);if(den>1e-7){const lim=f.d-(f.door>=0||P.open.has(f.plane)?0:.12*P.r0),x=Math.max(0,(lim-dot(f.n,F.p))/den);if(x<t){t=x;face=f}}}
  const go=Math.min(t,rest);F.p=V3.add(F.p,V3.mul(F.f,go));rest-=go;if(go<t||!face)break;const n=face.n;
  if(face.door>=0){F.b=face.door;if(mark)mark(F)}
  else if(P.open.has(face.plane)){F.f=mirror(F.f,n);F.r=mirror(F.r,n);F.u=mirror(F.u,n);if(mark)mark(F)}
  else{// blinde Wand: Kurs in die Wandebene drehen
   let g=V3.sub(F.f,V3.mul(n,dot(F.f,n)));if(V3.len(g)<.05)g=V3.sub(F.u,V3.mul(n,dot(F.u,n)));g=V3.norm(g);
   const k=V3.cross(F.f,g),s=V3.len(k),c=dot(F.f,g);if(s>1e-6){const ax=V3.mul(k,1/s),q=v=>V3.add(V3.add(V3.mul(v,c),V3.mul(V3.cross(ax,v),s)),V3.mul(ax,dot(ax,v)*(1-c)));F.r=q(F.r);F.u=q(F.u)}F.f=g;if(mark)mark(F)}}
 if(mark&&trail.length)trail[trail.length-1].b=F.p.slice()}
P.step=dt=>{dt=Math.min(.1,dt||0);if(P.travel)return ride(dt);const F=P.flight;if(!F)return;
 if(F.round){F.round.t+=dt*F.speed*P.r0/Math.max(.05,F.round.R);const before=F.p,folds=F.folds;circle(F);const last=trail[trail.length-1];
  // an einer Faltung beginnt ein neues Stück, sonst liefe die Spur quer durch den Raum
  if(!last||folds!==F.folds)trail.push({a:F.p.slice(),b:F.p.slice(),body:F.b});
  else if(V3.len(V3.sub(last.b,last.a))>.15*P.r0)note(F);else last.b=F.p.slice();
  if(trail.length>48)trail.shift();return}
 if(F.speed)advance(F,F.speed*P.r0*dt,note)};
P.cam=()=>{const F=P.flight;return F?{pos:V3.add(center,V3.mul(F.p,rad)),r:F.r,u:F.u,f:F.f}:basis(V3.add(center,V3.mul(P.eye(),rad)),P.fwd(),[0,1,0])};
P.drag=(dx,dy)=>{if(P.travel)return;const F=P.flight;if(F&&F.round){F.look+=dx*.005;F.tilt=Math.max(-1.3,Math.min(1.3,F.tilt-dy*.005))}
 else if(F){rot(F,'f','r',-dx*.004);rot(F,'f','u',dy*.004);if(F.speed){clearTimeout(F.knee);F.knee=setTimeout(()=>{if(P.flight===F)note(F)},120)}}else{P.yaw+=dx*.005;P.pit=Math.max(-1.45,Math.min(1.45,P.pit+dy*.005))}dirty=true};
P.tap=(x,y)=>{if(P.travel)return;
 const b=cv.getBoundingClientRect(),F=P.flight,c=P.cam(),tn=tans(),nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2;
 const d=V3.norm(V3.add(c.f,V3.add(V3.mul(c.r,nx*tn[0]),V3.mul(c.u,ny*tn[1])))),o=P.eye();
 let body=P.here(),face=null,p=F?F.p:o;for(let i=0;i<6;i++){let t=1e9;face=null;for(const f of bodies[body].faces){const den=dot(f.n,d);if(den>1e-9){const x=(f.d-dot(f.n,p))/den;if(x<t){t=x;face=f}}}
  if(!face||face.door<0)break;p=V3.add(p,V3.mul(d,t));body=face.door}
 if(!face||face.plane<0)return;const k=face.plane;P.open.has(k)?P.open.delete(k):P.open.add(k);P.seen.add(k);marks();say();dirty=true};
P.count=count;P.sizes=sizes;P.rooms=rooms;P.planes=()=>planes;P.bodies=()=>bodies;
return P})();
