// ── Andocken: mehrere Kristalle mit gleich großen regelmäßigen Flächen hängen aneinander.
// Wo zwei sich berühren, ist kein Spiegel, sondern ein Tor. Mathematisch: Lichtbahnen in der Vereinigung der Körper.
const Chain=(()=>{
const C={on:false,flying:false,list:[],sel:null,path:[],gate:null,from:null};
const MAX=24,nameOf=B=>B.conn?'Verbindungsstück':Namen(B.name);
const add=V3.add,sub=V3.sub,mul=V3.mul,dot=V3.dot,cross=V3.cross,norm=V3.norm,len=V3.len;
const mid=vs=>mul(vs.reduce(add,[0,0,0]),1/vs.length);
function regular(vs){const c=mid(vs),r=len(sub(vs[0],c)),e=len(sub(vs[1],vs[0]));
 return vs.every((v,i)=>Math.abs(len(sub(v,c))-r)<r*.01&&Math.abs(len(sub(vs[(i+1)%vs.length],v))-e)<e*.01)}
// Körper in Kettenmaß: Ecken, Flächen mit Ebene, Spiegel oder Tor
function body(name,v,f){const cen=mid(v),faces=f.map(ids=>{const vs=ids.map(i=>v[i]),c=mid(vs);let n=[0,0,0];
   vs.forEach((a,i)=>n=add(n,cross(sub(a,c),sub(vs[(i+1)%vs.length],c))));n=norm(n);let order=ids;
   if(dot(n,sub(c,cen))<0){n=mul(n,-1);order=[...ids].reverse()}
   return{ids:order,n,d:dot(n,c),c,door:-1,reg:regular(vs)?ids.length:0}});
 return{name,v,f,faces,c:cen}}
// Vorrat: alle Körper mit mindestens einer regelmäßigen Fläche
let pool=null;
function supply(){if(pool)return pool;pool=[];
 for(const[fam,count]of[['platonisch',5],['archimedisch',13],['prisma',6],['antiprisma',6],['johnson',92]])
  for(let i=0;i<count;i++){const s=finalize(FAM[fam].make(i)),b=body(s.name,s.v,s.f),ns=new Set(b.faces.map(x=>x.reg).filter(Boolean));
   if(ns.size&&s.f.length<=62)pool.push({name:s.name,v:s.v,f:s.f,ns,fam,i})}
 return pool}
const fits=n=>supply().filter(p=>p.ns.has(n));
// Überschneidung zweier konvexer Körper (trennende Achsen)
function overlap(A,B){const dirs=X=>{const out=[];for(const f of X.faces)for(let i=0;i<f.ids.length;i++){const d=norm(sub(X.v[f.ids[(i+1)%f.ids.length]],X.v[f.ids[i]]));if(!out.some(o=>Math.abs(dot(o,d))>.999))out.push(d)}return out};
 const gap=a=>{let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A.v){const x=dot(v,a);if(x<a0)a0=x;if(x>a1)a1=x}for(const v of B.v){const x=dot(v,a);if(x<b0)b0=x;if(x>b1)b1=x}return a1-b0<1e-3||b1-a0<1e-3};
 for(const X of[A,B])for(const f of X.faces)if(gap(f.n))return false;
 const da=dirs(A),db=dirs(B);for(const p of da)for(const q of db){const a=cross(p,q),l=len(a);if(l>1e-4&&gap(mul(a,1/l)))return false}
 return true}
// Körper spec mit seiner Fläche k an die Fläche (b,f) ansetzen, um turn Ecken gedreht
function dock(spec,b,f,k,turn){const P=C.list[b],pf=P.faces[f],n=pf.ids.length,pv=pf.ids.map(i=>P.v[i]);
 const s=body(spec.name,spec.v,spec.f),cf=s.faces[k];if(cf.reg!==n)return null;
 const scale=len(sub(pv[1],pv[0]))/len(sub(s.v[cf.ids[1]],s.v[cf.ids[0]]));
 const frame=(x,z)=>[x,cross(z,x),z],F=frame(norm(sub(s.v[cf.ids[0]],cf.c)),cf.n),G=frame(norm(sub(pv[turn%n],pf.c)),mul(pf.n,-1));
 const rot=p=>[0,1,2].reduce((r,i)=>add(r,mul(G[i],dot(p,F[i]))),[0,0,0]);
 const v=s.v.map(p=>add(pf.c,mul(rot(sub(p,cf.c)),scale)));
 const B=body(spec.name,v,spec.f);
 for(let i=0;i<C.list.length;i++)if(i!==b&&overlap(B,C.list[i]))return null;
 Object.assign(B,{spec,at:[b,f],k,turn});return B}
function link(){for(const X of C.list)for(const f of X.faces)f.door=-1;
 C.list.forEach((B,i)=>{for(const[at,k]of[[B.at,B.k],[B.to,B.k2]]){if(!at)continue;const[b,f]=at;C.list[b].faces[f].door=i;B.faces[k].door=b}});
 // liegen zwei Flächen genau aufeinander, hat sich ein Kreis von selbst geschlossen
 for(let i=0;i<C.list.length;i++)for(let j=i+1;j<C.list.length;j++)for(const a of C.list[i].faces)if(a.door<0)for(const b of C.list[j].faces)
  if(b.door<0&&a.ids.length===b.ids.length&&len(sub(a.c,b.c))<1e-3&&dot(a.n,b.n)<-.999){a.door=j;b.door=i;break}
 if(C.gate&&!C.list[C.gate[0]]?.faces[C.gate[1]])C.gate=null}
// ── Verbindungsstück: die konvexe Hülle zweier freier Flächen, gleich welche Ecken und Größen
function hull(pts){const faces=[],seen=new Set();
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)for(let k=j+1;k<pts.length;k++){
  let n=cross(sub(pts[j],pts[i]),sub(pts[k],pts[i]));const l=len(n);if(l<1e-6)continue;n=mul(n,1/l);
  const side=pts.map(p=>dot(n,sub(p,pts[i])));if(side.some(x=>x>2e-4)){if(side.some(x=>x<-2e-4))continue;n=mul(n,-1)}
  const ids=pts.map((p,q)=>q).filter(q=>Math.abs(dot(n,sub(pts[q],pts[i])))<=2e-4),key=ids.join();if(seen.has(key))continue;seen.add(key);
  const c=mid(ids.map(q=>pts[q])),x=norm(sub(pts[ids[0]],c)),y=cross(n,x),ang=q=>Math.atan2(dot(sub(pts[q],c),y),dot(sub(pts[q],c),x));
  faces.push(ids.sort((a,b)=>ang(a)-ang(b)))}
 return faces}
function connect(a,b){const A=C.list[a[0]]?.faces[a[1]],Z=C.list[b[0]]?.faces[b[1]];if(!A||!Z||a[0]===b[0])return null;
 const va=A.ids.map(i=>C.list[a[0]].v[i]),vz=Z.ids.map(i=>C.list[b[0]].v[i]);
 // die beiden Flächen müssen einander ansehen; eine gemeinsame Kante ist erlaubt (dann entsteht ein Keil)
 const faces_=(n,c,ps)=>{const d=ps.map(p=>dot(n,sub(p,c)));return d.every(x=>x>-2e-4)&&d.some(x=>x>1e-3)};
 if(!faces_(A.n,A.c,vz)||!faces_(Z.n,Z.c,va))return null;
 const pts=[],put=p=>{let i=pts.findIndex(q=>len(sub(p,q))<1e-3);if(i<0)i=pts.push(p)-1;return i},ia=va.map(put),iz=vz.map(put);
 if(pts.length<4)return null;
 const B=body('Verbindungsstück',pts,hull(pts));
 const find=ids=>B.faces.findIndex(f=>f.ids.length===ids.length&&f.ids.every(i=>ids.includes(i)));
 const k=find(ia),k2=find(iz);if(k<0||k2<0)return null;
 for(let i=0;i<C.list.length;i++)if(overlap(B,C.list[i]))return null;
 Object.assign(B,{conn:true,at:[...a],to:[...b],k,k2,spec:null});return B}
function free(){const out=[];C.list.forEach((B,b)=>B.faces.forEach((f,i)=>{if(f.door<0&&f.reg)out.push([b,i])}));return out}
// Ansetzen: erste Lage, die ohne Überschneidung passt. want = Körpername oder null (Zufall)
function attach(want){if(C.list.length>=MAX)return msg(`Mehr als ${MAX} werden es nicht.`);
 let spots=C.sel&&C.list[C.sel[0]]&&C.list[C.sel[0]].faces[C.sel[1]].door<0?[C.sel]:free();
 // von selbst lieber seitlich oder oben, damit man das neue Stück auch sieht
 const view=norm([Math.sin(S.az),0,Math.cos(S.az)]),score=([b,f])=>{const n=C.list[b].faces[f].n;return Math.abs(dot(n,view))-.3*n[1]+Math.random()*.5};
 if(!C.sel)spots=spots.map(s=>[score(s),s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 for(const[b,f]of spots){const n=C.list[b].faces[f].reg;if(!n)continue;
  let cand=want?supply().filter(p=>p.name===want):fits(n).slice().sort(()=>Math.random()-.5);
  for(const spec of cand.slice(0,12)){const S_=body(spec.name,spec.v,spec.f);
   for(let k=0;k<S_.faces.length;k++){if(S_.faces[k].reg!==n)continue;const B=dock(spec,b,f,k,0);if(B){C.list.push(B);C.sel=null;link();upload();msg('');return true}}}}
 msg(C.sel?'An dieser Fläche passt das nicht, ohne sich zu durchdringen.':'Kein Platz für diesen Kristall.');return false}
// Kristall i austauschen oder drehen. Was an ihm hängt, wird an eine gleich große Fläche wieder angesetzt.
function replace(i,spec,k0,turn0){const old=C.list.slice(),[pb,pf]=old[i].at,n=old[pb].faces[pf].reg;
 const faces=body(spec.name,spec.v,spec.f).faces.map((x,j)=>x.reg===n?j:-1).filter(j=>j>=0);
 const tries=[];for(let t=0;t<n;t++)for(const k of faces)tries.push([k,t]);
 let start=k0==null?0:tries.findIndex(([k,t])=>k===k0&&t===turn0)+1;
 for(let a=0;a<tries.length;a++){const[k,turn]=tries[(start+a)%tries.length];C.list=old.slice(0,i);link();
  const B=dock(spec,pb,pf,k,turn);if(!B)continue;C.list.push(B);link();let ok=true;
  for(let j=i+1;j<old.length&&ok;j++){const X=old[j],[b,f]=X.at;let N=null;
   if(X.conn)N=connect(X.at,X.to);
   else if(b!==i)N=dock(X.spec,b,f,X.k,X.turn);
   else{const m=old[i].faces[f].reg,order=C.list[i].faces.map((x,q)=>q).sort((p,q)=>(q===f)-(p===f));
    for(const q of order){const face=C.list[i].faces[q];if(face.reg!==m||face.door>=0)continue;if(N=dock(X.spec,i,q,X.k,X.turn))break}}
   if(N){C.list.push(N);link()}else ok=false}
  if(ok)return true}
 C.list=old;link();return false}
const fixed=()=>msg('Das Verbindungsstück ergibt sich aus den zwei Flächen.');
const chosen=()=>C.pick??(C.sel?C.sel[0]:null),onGate=()=>!!C.gate&&chosen()===C.gate[0];
function variant(){if(onGate()){C.gate=[C.gate[0],(C.gate[1]+1)%C.list[C.gate[0]].faces.length];upload();return msg(`Rot ist jetzt Fläche ${C.gate[1]+1} von ${C.list[C.gate[0]].faces.length}.`)}
 const i=C.pick??C.list.length-1;if(i<1)return;const B=C.list[i];if(B.conn)return fixed();if(replace(i,B.spec,B.k,B.turn)){upload();msg('')}else msg('Anders lässt er sich hier nicht drehen.')}
// Gewählt ist entweder ein angebauter Kristall (C.pick) oder eine freie Fläche (C.sel)
C.pick=null;
const sides=()=>{if(C.pick&&C.list[C.pick].conn)return 0;if(C.pick){const[b,f]=C.list[C.pick].at;return C.list[b].faces[f].reg}return C.sel?C.list[C.sel[0]].faces[C.sel[1]].reg:0};
// an die markierte Fläche anbauen oder die Art des gewählten Kristalls wechseln
C.put=spec=>{if(C.pick){if(C.list[C.pick].conn){fixed();return false}if(!replace(C.pick,spec,null)){msg(`${Namen(spec.name)} passt hier nicht, ohne sich zu durchdringen.`);return false}upload();msg('');return true}
 if(!C.sel)return false;if(C.list.length>=MAX){msg(`Mehr als ${MAX} werden es nicht.`);return false}
 const[b,f]=C.sel,n=sides(),faces=body(spec.name,spec.v,spec.f).faces;
 for(let t=0;t<n;t++)for(let k=0;k<faces.length;k++){if(faces[k].reg!==n)continue;const B=dock(spec,b,f,k,t);if(!B)continue;
  C.list.push(B);link();C.pick=C.list.length-1;C.sel=null;upload();msg('');return true}
 msg(`${Namen(spec.name)} passt hier nicht, ohne sich zu durchdringen.`);return false};
C.step1=dir=>{const n=sides();if(!n)return;const cand=fits(n),len_=cand.length;
 let at=C.pick?cand.findIndex(p=>p.name===C.list[C.pick].name):dir>0?-1:0;
 for(let t=1;t<=len_;t++){const spec=cand[((at+dir*t)%len_+len_)%len_];if(C.put(spec))return}
 msg('Hier passt kein anderer Kristall.')};
// Den gewählten (sonst den letzten) Kristall entfernen, samt allem, was nur an ihm hängt
C.undo=()=>{const i=C.pick??C.list.length-1;if(i<1)return;const gone=new Set([i]);
 C.list.forEach((B,j)=>{if(B.at&&(gone.has(B.at[0])||B.to&&gone.has(B.to[0])))gone.add(j)});
 const keep=C.list.map((B,j)=>j).filter(j=>!gone.has(j)),paint=Paint.list(),move=at=>[keep.indexOf(at[0]),at[1]];
 C.gate=C.gate&&!gone.has(C.gate[0])?move(C.gate):null;
 C.list=keep.map(j=>C.list[j]);for(const B of C.list){if(B.at)B.at=move(B.at);if(B.to)B.to=move(B.to)}
 S.paint=keep.map(j=>paint[j]).some(x=>x)?keep.map(j=>paint[j]).join():'';
 C.pick=null;C.sel=null;link();upload();msg(gone.size>1?`${gone.size} Kristalle entfernt.`:'')};
C.shuffle=()=>{C.sel=null;C.pick=null;C.gate=null;C.from=null;const total=2+Math.floor(Math.random()*3);C.list.length=1;link();for(let i=0;i<30&&C.list.length<total;i++)attach(null);upload();msg('')};
// Der Anbau als Text: Grundkörper | Familie,Nummer,an Körper,an Fläche,eigene Fläche,Drehung ; …
const FAMS=['platonisch','archimedisch','prisma','antiprisma','johnson'],baseKey=()=>S.fam+':'+S.idx+':'+S.m+':'+S.n;
const serialize=()=>C.list.length<2?'':baseKey()+'|'+[...C.list.slice(1).map(B=>B.conn?['c',...B.at,...B.to].join():[FAMS.indexOf(B.spec.fam),B.spec.i,...B.at,B.k,B.turn].join()),
 ...C.gate?[['g',...C.gate].join()]:[]].join(';');
function assemble(base,code){C.list=[body(base.name,base.v,base.f)];C.gate=null;let gate=null;const[key,rest]=(code||'').split('|');if(!rest||key!==baseKey())return false;
 for(const e of rest.split(';').slice(0,MAX)){const part=e.split(',');
  if(part[0]==='g'){gate=[+part[1],+part[2]];continue}
  if(C.list.length>=MAX)break;
  if(part[0]==='c'){const[,b,f,b2,f2]=part.map(Number);link();const B=connect([b,f],[b2,f2]);if(!B)break;C.list.push(B);link();continue}
  const[fn,i,b,f,k,turn]=part.map(Number),spec=supply().find(p=>p.fam===FAMS[fn]&&p.i===i);
  if(!spec||!C.list[b]||!C.list[b].faces[f]?.reg||!body(spec.name,spec.v,spec.f).faces[k])break;const B=dock(spec,b,f,k,turn);if(!B)break;C.list.push(B);link()}
 C.gate=gate;link();return C.list.length>1}
// Für die normale Ansicht: alle Körper als ein Gebilde, Tore sind Flächen ohne Spiegel
C.compound=(base,code)=>{if(!assemble(base,code))return null;recentre();
 const s={name:C.list.map(B=>B.name).join(' + '),v:[],f:[],P:[],nb:[],part:[],parts:[],base,gate:null};
 C.list.forEach((B,bi)=>{const v0=s.v.length,f0=s.f.length;s.v.push(...B.v);const edges=new Map();
  B.faces.forEach((face,i)=>face.ids.forEach((a,j)=>{const b=face.ids[(j+1)%face.ids.length];edges.set(a+','+b,f0+i)}));
  B.faces.forEach(face=>{s.f.push(face.ids.map(i=>i+v0));s.P.push({n:face.n,d:face.d,c:face.c,door:face.door});s.part.push(bi);
   s.nb.push(face.ids.map((a,j)=>edges.get(face.ids[(j+1)%face.ids.length]+','+a)??f0))});
  s.parts.push({first:f0,count:B.faces.length})});
 s.gate=gateFaces();
 return s};
// die Zeit-Ebene von beiden Seiten, als Flächennummern im ganzen Gebilde
function gateFaces(){if(!C.gate)return null;const[b,f]=C.gate,A=C.list[b]?.faces[f],d=A?.door;if(!A)return null;
 const first=i=>C.list.slice(0,i).reduce((n,B)=>n+B.faces.length,0),g=d>=0?C.list[d].faces.findIndex(x=>x.door===b&&len(sub(x.c,A.c))<1e-3):-1;
 // Tor zwischen zwei Kristallen: beide Seiten. Sonst eine Spiegelfläche, durch die man ins Spiegelbild fliegt.
 return[first(b)+f,g<0?first(b)+f:first(d)+g]}
// Daten für den Grafikchip: je Fläche Ebene und (Tor, erste Kante, Kantenzahl)
let tf=null,te=null,ext=1,low=0;
// die ganze Kette um die Mitte rücken
function recentre(){const all=C.list.flatMap(B=>B.v),m=[0,1,2].map(i=>(Math.min(...all.map(v=>v[i]))+Math.max(...all.map(v=>v[i])))/2);
 for(const B of C.list){B.v=B.v.map(v=>sub(v,m));B.c=sub(B.c,m);for(const f of B.faces){f.c=sub(f.c,m);f.d-=dot(f.n,m)}}}
function upload(){recentre();data();S.dock=serialize();const all=C.list.flatMap(B=>B.v),span=Math.max(...all.map(len));ext=span;low=Math.min(...all.map(v=>v[1]));C.path=[];
 rad=base.rad*Math.min(1,1.9/span);center=[0,base.floor-low*rad,0];
 S.dist=Math.max(base.dist,Math.min(half()-.2,rad*(span*2.8+1)));C.flying=false;say();dirty=true}
// open[b][i]: 1 = Spiegel (nur im Rätsel); ohne open spiegelt jede Wand
function data(open){const F_=C.list.reduce((n,B)=>n+B.faces.length,0),E_=C.list.reduce((n,B)=>n+B.faces.reduce((m,f)=>m+f.ids.length,0),0),
  rows=n=>Math.max(1,Math.ceil(n/1024)),fd=new Float32Array(1024*rows(F_*2)*4),ed=new Float32Array(1024*rows(E_)*4),ranges=[];let nf=0,ne=0;
 C.list.forEach((B,bi)=>{ranges.push(nf,B.faces.length);B.faces.forEach((f,i)=>{fd.set([...f.n,f.d,f.door,ne,f.ids.length,open?open[bi][i]:1],nf*8);
   f.ids.forEach((vi,j)=>{const a=B.v[vi],b=B.v[f.ids[(j+1)%f.ids.length]],m=norm(cross(f.n,sub(b,a)));ed.set([...m,dot(m,a)],ne*4);ne++});nf++})});
 gl.deleteTexture(tf);gl.deleteTexture(te);tf=tex(13,1024,rows(F_*2),gl.RGBA32F,gl.RGBA,fd);te=tex(14,1024,rows(E_),gl.RGBA32F,gl.RGBA,ed);
 C.ranges=ranges}
C.marks=open=>{data(open);dirty=true};
let base=null;
function msg(t){C.note=t;say()}
// „Zurück“: nach jeder Änderung wird der Stand davor gemerkt (Anbau, Farben, Zeit-Tor)
let past=[],now_=null;
const keep_=()=>{const k=[serialize(),S.paint||''];if(now_&&(k[0]!==now_[0]||k[1]!==now_[1])){past.push(now_);if(past.length>200)past.shift()}now_=k};
C.back=()=>{const k=past.pop();if(!k)return;[S.dock,S.paint]=k;C.gate=null;assemble(solid,S.dock);C.sel=null;C.pick=null;C.from=null;Paint.sync();now_=null;C.note='';upload();say()};
function say(){if(C.on&&!C.flying)keep_();$('chainBack').disabled=!past.length;const names=C.list.map(nameOf);$('chainName').textContent=names.length>4?`${names.length} Kristalle`:names.join(' + ');
 const slow=depthNote(C.list.length);
 const n=C.flying?0:sides();
 $('chainNote').textContent=(slow?slow+' ':'')+(C.note||(C.from?'Jetzt die zweite Fläche antippen, an einem anderen Kristall.':C.pick?`${C.list[C.pick].conn?'Verbindungsstück':'Kristall '+(C.pick+1)} gewählt.`+(C.list[C.pick].conn?'':' Pfeile wechseln die Art. Zum Anbauen eine freie Fläche an ihm antippen.'):C.sel?`Fläche gewählt (${n}-Eck): Pfeile oder Liste hängen einen Kristall an.`:'Fläche oder Kristall antippen. Ziehen: drehen'));
 const pick=$('chainPick');$('chainFlip').hidden=!n;
 if(n){if(pick.dataset.n!=n){pick.dataset.n=n;pick.replaceChildren(new Option('Kristall wählen …',''),...fits(n).map(p=>new Option(Namen(p.name),p.name)))}
  pick.value=C.pick?C.list[C.pick].name:''}
 $('chainEdit').hidden=C.flying;$('chainDel').disabled=C.list.length<2;
 $('chainJoin').disabled=!C.sel&&!C.from;$('chainJoin').textContent=C.from?'Verbinden abbrechen':'Verbinden';
 $('chainDark').disabled=!C.pick;$('chainDark').textContent=C.pick&&Paint.get(C.pick)===Paint.DARK?'Wieder spiegelnd':'Schwarz';
 const g=chosen();$('chainGate').disabled=g==null;$('chainGate').textContent=g!=null&&C.gate?.[0]===g?'Zeit-Tor weg':'Zeit-Tor';$('chainTurn').textContent=onGate()?'Tor drehen':'Drehen'}
// Schwarze Kristalle: ihre Wände spiegeln nicht
C.dark=()=>{if(!C.pick)return;Paint.set(C.pick,Paint.get(C.pick)===Paint.DARK?0:Paint.DARK);say();dirty=true};
// Jeden zweiten einfärben: erst die eine Hälfte, beim nächsten Druck rückt es um eins weiter, dann wieder klar.
// Farbig richtet sich nach der Eckenzahl der Fläche, mit der der Kristall angedockt ist.
const BY_CORNERS={3:1,4:6,5:4,6:3,8:7,10:5};
const corners=i=>{const B=C.list[i];if(i)return B.faces[B.k].ids.length;const X=C.list.find(x=>x.at?.[0]===0);return C.list[0].faces[X?X.at[1]:0].ids.length};
function every(colour){const half=r=>C.list.map((B,i)=>i).filter(i=>i%2===r),has=r=>half(r).length&&half(r).every(i=>Paint.get(i)===colour(i));
 const odd=has(1),even=has(0),set=(r,on)=>half(r).forEach(i=>Paint.set(i,on?colour(i):0));
 if(odd&&!even){set(1,false);set(0,true)}else if(even&&!odd){set(0,false)}else set(1,true);say();dirty=true}
C.darkEvery=()=>every(()=>Paint.DARK);C.colourEvery=()=>every(i=>BY_CORNERS[corners(i)]||2);
// Zeit-Tor: eine Fläche des gewählten Kristalls wird rot, „Drehen“ schaltet sie weiter
C.timeGate=()=>{const b=chosen();if(b==null)return;if(C.gate?.[0]===b){C.gate=null;upload();return msg('Zeit-Tor entfernt.')}
 if(C.list.length<2)return msg('Für eine Rennstrecke braucht es mindestens zwei Kristalle.');
 const door=C.list[b].faces.findIndex(f=>f.door>=0);C.gate=[b,C.sel?C.sel[1]:Math.max(0,door)];upload();msg('Zeit-Tor gesetzt. „Tor drehen“ schaltet die rote Fläche weiter.')};
C.joinTo=h=>joinTo(h);C.join=()=>{if(C.from){C.from=null;return msg('')}if(!C.sel)return;C.from=C.sel;C.sel=null;msg('')};
function joinTo(hit){const from=C.from;if(!hit||C.list[hit[0]].faces[hit[1]].door>=0||hit[0]===from[0])return msg('Bitte eine freie Fläche an einem anderen Kristall.');
 if(C.list.length>=MAX)return msg(`Mehr als ${MAX} werden es nicht.`);
 const B=connect(from,hit);if(!B)return msg('Diese zwei Flächen lassen sich nicht verbinden: Sie müssen einander ansehen, und dazwischen darf nichts liegen.');
 C.list.push(B);C.from=null;C.pick=null;C.sel=null;link();upload();msg('Verbunden.')}
C.start=()=>{if(Pick.on){Pick.compound=false;Pick.stop()}leaveViews();showPanel('');outside=null;
 const bs=solid.base||solid;if(bs.f.length>62||!body(bs.name,bs.v,bs.f).faces.some(f=>f.reg)){S.fam='platonisch';S.idx=1;S.dock='';famUI();buildSolid()}
 C.on=true;C.pick=null;C.from=null;base=null;C.list=[];past=[];now_=null;S.az+=.6;document.body.classList.add('pick','chain');$('chain').hidden=false;C.reset()};
C.reset=()=>{past=[];now_=null;if(solid.base)solid=solid.base;place();base={rad,floor:center[1]+solid.low*rad,dist:base?base.dist:S.dist,az:base?base.az:S.az-.6};assemble(solid,S.dock);C.sel=null;C.pick=null;C.from=null;C.note='';link();upload()};
C.stop=()=>{if(Pick.on&&Pick.compound)Pick.build();C.on=false;C.flying=false;document.body.classList.remove('pick','chain');$('chain').hidden=true;if(base){S.dist=base.dist;S.az=base.az}buildSolid();dirty=true};
// Anbauten wieder abnehmen
C.clear=()=>{S.dock='';C.gate=null;C.from=null;if(C.on){C.list.length=1;C.sel=null;link();upload();msg('')}else{switchBody()}};
// ── Flug: gerade aus; am Spiegel klappt Blick und Kurs um, am Tor geht es einfach weiter
let F=null;
function exit(b,p,d){const faces=C.list[b].faces;let t=1e9,face=null;
 for(const f of faces){const den=dot(f.n,d);if(den>1e-7){const x=Math.max(0,(f.d-dot(f.n,p))/den);if(x<t){t=x;face=f}}}return{t,face}}
C.fly=()=>{if(C.flying){C.flying=false;say();dirty=true;return}
 const c=C.list[0].c,f=norm([.82,.31,.48]),r=norm(cross(f,[0,1,0]));
 F={b:0,p:c.slice(),f,r,u:cross(r,f),speed:.28,yaw:0,pit:0};C.path=[{a:F.p.slice(),b:F.p.slice(),body:0}];C.flying=true;C.sel=null;C.note='';say();dirty=true};
C.step=dt=>{if(!F)return;let rest=F.speed*Math.min(.1,dt||0);const seg=()=>C.path[C.path.length-1];
 for(let i=0;i<12&&rest>1e-6;i++){const{t,face}=exit(F.b,F.p,F.f);const go=Math.min(t,rest);F.p=add(F.p,mul(F.f,go));seg().b=F.p.slice();rest-=go;
  if(go<t||!face)break;
  if(face.door>=0)F.b=face.door;else{const m=v=>sub(v,mul(face.n,2*dot(v,face.n)));F.f=m(F.f);F.r=m(F.r);F.u=m(F.u)}
  C.path.push({a:F.p.slice(),b:F.p.slice(),body:F.b});if(C.path.length>48)C.path.shift()}};
C.drag=(dx,dy)=>{const turn=(a,k,w)=>add(mul(a,Math.cos(w)),mul(k,Math.sin(w)));
 let w=-dx*.004,f=turn(F.f,F.r,w),r=turn(F.r,mul(F.f,-1),w);F.f=f;F.r=r;w=dy*.004;f=turn(F.f,F.u,w);F.u=turn(F.u,mul(F.f,-1),w);F.f=f;
 // Kurs ab hier neu: die Bahn bekommt einen Knick
 C.path.push({a:F.p.slice(),b:F.p.slice(),body:F.b});if(C.path.length>48)C.path.shift();dirty=true};
C.cam=()=>({pos:add(center,mul(F.p,rad)),r:F.r,u:F.u,f:F.f});
C.tap=(x,y)=>{if(C.flying){F.speed=F.speed>.5?.28:F.speed*1.5;return}
 const b=cv.getBoundingClientRect(),c=camera(),tn=tans(),nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2;
 const d=norm(add(c.f,add(mul(c.r,nx*tn[0]),mul(c.u,ny*tn[1])))),o=mul(sub(c.pos,center),1/rad);let best=1e9,hit=null;
 C.list.forEach((B,bi)=>{let t0=-1e9,t1=1e9,face=-1;for(let i=0;i<B.faces.length;i++){const f=B.faces[i],den=dot(f.n,d),num=f.d-dot(f.n,o);
    if(Math.abs(den)<1e-9){if(num<0)return}else{const t=num/den;if(den<0){if(t>t0){t0=t;face=i}}else t1=Math.min(t1,t)}}
  if(t0<t1&&t0>0&&t0<best){best=t0;hit=[bi,face]}});
 const f=hit&&C.list[hit[0]].faces[hit[1]],free_=f&&f.reg&&f.door<0;C.note='';
 if(C.from)return joinTo(hit);
 // erstes Tippen auf einen Anbau wählt den Kristall, das nächste eine seiner freien Flächen
 if(!hit){C.sel=null;C.pick=null}else if(hit[0]&&C.pick!==hit[0]&&C.sel?.[0]!==hit[0]){C.pick=hit[0];C.sel=null}
 else if(free_){C.sel=hit;C.pick=null}else{C.sel=null;C.pick=hit[0]||null;if(!f.reg)C.note='Diese Fläche ist nicht regelmäßig, hier passt nichts an.'}
 say();dirty=true};
// ── Zeichnen: ein eigenes Programm, die Rechnung von Sonne und Mond bleibt unberührt
let prg=null;
// ohne eigene Farbe bekommt jeder Kristall eine Hilfsfarbe, damit man sie auseinanderhält
const HELP=[[.30,.62,1],[1,.66,.22],[1,.36,.55],[.35,.92,.55]];
const FS=()=>HEAD+`uniform sampler2D uCF,uCE; uniform ivec2 uBody[24]; uniform vec4 uBall[24]; uniform int uDark; uniform ivec2 uTime2; uniform int uCount,uIn,uBounces,uSelF,uSelB,uSegs; uniform vec4 uSegA[48],uSegB[48]; uniform float uPix,uB,uBright,uMoonR; uniform int uPick,uMoonB; uniform vec3 uMoonP; uniform mat3 uMoonM;
out vec4 o;
vec4 T(sampler2D s,int i){return texelFetch(s,ivec2(i&1023,i>>10),0);}
uniform vec3 TINT[24];
void main(){
 vec3 ro=(uCam-uC)/uRad,d=rayDir(),p=ro,col=vec3(0),thr=vec3(1);int body=uIn;float travelled=0.,depth=0.,near=0.;
 if(uIn<0){float best=1e9;
  for(int b=0;b<uCount;b++){float t0=-1e9,t1=1e9;bool miss=false;
   {vec3 m=uBall[b].xyz-ro;float tc=dot(m,d);if(dot(m,m)-tc*tc>uBall[b].w*uBall[b].w)continue;}
   for(int i=uBody[b].x;i<uBody[b].x+uBody[b].y;i++){vec4 pl=T(uCF,i*2);float den=dot(pl.xyz,d),num=pl.w-dot(pl.xyz,ro);
    if(abs(den)<1e-8){if(num<0.)miss=true;}else{float t=num/den;if(den<0.)t0=max(t0,t);else t1=min(t1,t);}}
   if(!miss&&t0<t1&&t0>0.&&t0<best){best=t0;body=b;}}
  if(body<0)discard;p=ro+d*best;travelled=best;near=best;
  depth=depthOf(dot(d*best*uRad,uBas[2]));
  // Eintritt durch das Glas: Kanten der Außenfläche
  int face=-1;float worst=-1e9;
  for(int i=uBody[body].x;i<uBody[body].x+uBody[body].y;i++){vec4 pl=T(uCF,i*2);float s=dot(pl.xyz,p)-pl.w;if(dot(pl.xyz,d)<0.&&s>worst){worst=s;face=i;}}
  if(face>=0){vec4 h=T(uCF,face*2+1),pl=T(uCF,face*2);float e=1e9;for(int j=int(h.y);j<int(h.y+h.z);j++){vec4 m=T(uCE,j);e=min(e,dot(m.xyz,p)-m.w);}
   float w=max(uB,travelled*uPix);col+=TINT[body]*smoothstep(w*1.6,w*.4,e)*1.2;thr*=.92;
   col+=vec3(.05,.06,.08)*pow(1.-abs(dot(d,pl.xyz)),3.);
   if(face==uTime2.x||face==uTime2.y){col=mix(col,vec3(.8,.015,.03),.45);if(e<uB*8.)col=vec3(step(.5,fract(dot(p,vec3(1.,.73,1.31))*9.)));thr*=.6;}
   if(body==uSelB&&(uSelF<0||face-uBody[body].x==uSelF))col+=vec3(.9,.75,.3)*(.22+.5*smoothstep(w*6.,0.,e))*(.85+.15*sin(uTime*3.));}}
 vec3 v=d;
 for(int k=0;k<uBounces;k++){
  float t=1e9;int face=-1;
  for(int i=uBody[body].x;i<uBody[body].x+uBody[body].y;i++){vec4 pl=T(uCF,i*2);float den=dot(pl.xyz,v);if(den>1e-7){float x=max((pl.w-dot(pl.xyz,p))/den,0.);if(x<t){t=x;face=i;}}}
  if(face<0)break;
  // ein kleiner Mond: rechts hell, links dunkel, ein roter Krater. Im Spiegelbild sind die Seiten vertauscht.
  if(body==uMoonB){vec3 ob=p-uMoonP;float pv=dot(ob,v),h=pv*pv-dot(ob,ob)+uMoonR*uMoonR;
   if(h>0.){float x=-pv-sqrt(h);if(x>0.&&x<t){vec3 nb=(ob+v*x)/uMoonR,m=transpose(uMoonM)*nb;
     float grain=fract(sin(dot(floor(m*11.),vec3(12.99,78.23,37.72)))*43758.55);
     vec3 c=mix(vec3(.10,.11,.16),vec3(1.,.93,.76),smoothstep(-.08,.08,m.x))*(.82+.3*grain);
     c=mix(c,vec3(.95,.20,.10),smoothstep(.83,.87,dot(m,normalize(vec3(.45,.55,-.7)))));
     col+=thr*c*(.45+.55*abs(dot(nb,v)));break;}}}
  // der geflogene Weg, in jeder Spiegelung wieder zu sehen
  for(int s=0;s<uSegs;s++){if(int(uSegA[s].w)!=body)continue;vec3 a=uSegA[s].xyz,e=uSegB[s].xyz-a,r=p-a;
   float ee=dot(e,e),b=dot(v,e),c=dot(v,r),f=dot(e,r),q=ee-b*b;if(ee<1e-8)continue;
   float x=q>1e-9?clamp((b*f-c*ee)/q,0.,t):0.,u=clamp((b*x+f)/ee,0.,1.);x=clamp(b*u-c,0.,t);
   float dist=length(r+v*x-e*u),w=max(uIn<0?.012:.007,(travelled+x)*uPix);if(dist<w*8.&&travelled+x>.15)col+=thr*(uIn<0?vec3(2.4,.22,.14):vec3(1.3,.08,.06))*exp(-(travelled+x-near)*(uIn<0?.3:.2))*(smoothstep(w*1.6,w*.4,dist)+.15*exp(-dist/(w*2.)));}
  vec3 q=p+v*t;travelled+=t;vec4 pl=T(uCF,face*2),h=T(uCF,face*2+1);
  float e=1e9;for(int j=int(h.y);j<int(h.y+h.z);j++){vec4 m=T(uCE,j);e=min(e,dot(m.xyz,q)-m.w);}
  e=max(e,0.);float w=max(uB,travelled*uPix*.8),part=uB/w;
  bool door=h.x>=0.;vec3 led=door?vec3(1.):TINT[body];
  col+=thr*led*uBright*(smoothstep(w*1.5,w*.5,e)*part+.10*exp(-e/(uB*4.)));
  if(face==uTime2.x||face==uTime2.y){bool rim=e<uB*8.;vec3 tc=rim?vec3(step(.5,fract(dot(q,vec3(1.,.73,1.31))*9.))):vec3(.8,.015,.03);float ta=rim?.94:k>0?.1:.55;col+=thr*tc*ta;thr*=1.-ta;}
  if(door){
   body=int(h.x);p=q+v*1e-4;continue;} // Tor: nichts spiegelt, dahinter der nächste Kristall
  if((uDark&(1<<body))!=0){col+=thr*vec3(.004,.0035,.005);break;} // schwarzer Kristall
  // im Rätsel: blinde Wand, matt
  if(uPick>0&&h.w<.5){col+=thr*(vec3(.10,.085,.11)+.075*pl.xyz+.03*TINT[body]+(h.w>.1?vec3(.20,.03,.0):vec3(0)))*(.45+.75*abs(dot(v,pl.xyz)));break;}
  col+=thr*TINT[body]*.012;
  thr*=.87*vec3(.93,.97,.98);if(max(thr.r,max(thr.g,thr.b))<.02)break;
  v=reflect(v,pl.xyz);p=q;}
 gl_FragDepth=depth;
 col=col/(1.+col*.25);o=vec4(pow(col,vec3(.4545)),1);}`;
C.draw=(c,inside)=>{if(!prg)prg=prog(VS_FULL,FS());common(prg,c);const U=n=>prg.u(n);
 const dark=C.list.map((B,i)=>Paint.get(i)===Paint.DARK),tint=new Float32Array(72),ball=new Float32Array(96);let mask=0;
 C.list.forEach((B,i)=>{tint.set(dark[i]?[.34,.34,.42]:B.conn?[.9,.9,.95]:HELP[i%4],i*3);if(dark[i])mask|=1<<i;ball.set([...B.c,Math.max(...B.v.map(v=>len(sub(v,B.c))))+.01],i*4)});
 gl.uniform3fv(U('TINT[0]'),tint);gl.uniform4fv(U('uBall[0]'),ball);gl.uniform1i(U('uDark'),mask);gl.uniform2i(U('uTime2'),...(gateFaces()||[-1,-1]));
 gl.uniform1i(U('uCF'),13);gl.uniform1i(U('uCE'),14);const rg=new Int32Array(48);rg.set(C.ranges);gl.uniform2iv(U('uBody[0]'),rg);gl.uniform1i(U('uCount'),C.list.length);
 gl.uniform1i(U('uIn'),inside?(Pick.on?Pick.here():F.b):-1);gl.uniform1i(U('uBounces'),Pick.on?(lite?24:48):lite?14:28);gl.uniform1i(U('uSelB'),C.pick??(C.sel?C.sel[0]:-1));gl.uniform1i(U('uSelF'),C.sel?C.sel[1]:-1);
 const way=Pick.on?Pick.way():C.path,a=new Float32Array(192),b=new Float32Array(192);way.forEach((s,i)=>{a.set([...s.a,s.body],i*4);b.set([...s.b,0],i*4)});
 gl.uniform4fv(U('uSegA[0]'),a);gl.uniform4fv(U('uSegB[0]'),b);gl.uniform1i(U('uSegs'),way.length);gl.uniform1i(U('uPick'),Pick.on?1:0);const M=Pick.on?Pick.moon():null;gl.uniform1i(U('uMoonB'),M?M.b:-1);
 if(M){gl.uniform3fv(U('uMoonP'),M.p);gl.uniform1f(U('uMoonR'),M.r);gl.uniformMatrix3fv(U('uMoonM'),false,M.m)}
 gl.uniform1f(U('uPix'),2*tans()[1]/cv.height*.8);gl.uniform1f(U('uB'),.0045);gl.uniform1f(U('uBright'),.6);
 gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)};
$('chainGo').onclick=()=>C.start();$('chainBack').onclick=()=>C.back();$('chainJoin').onclick=()=>C.join();$('chainDark').onclick=()=>C.dark();$('chainDark2').onclick=()=>C.darkEvery();$('chainColor2').onclick=()=>C.colourEvery();$('chainGate').onclick=()=>C.timeGate();$('dockOff2').onclick=()=>C.clear();$('chainEnd').onclick=()=>C.stop();
$('chainPick').onchange=e=>{const p=supply().find(x=>x.name===e.target.value);if(p)C.put(p)};
$('flipPrev').onclick=()=>C.step1(-1);$('flipNext').onclick=()=>C.step1(1);$('chainTurn').onclick=()=>variant();$('chainDel').onclick=()=>C.undo();$('chainShuffle').onclick=()=>C.shuffle();
addEventListener('keydown',e=>{if(!C.on||C.flying||Pick.on||e.target.closest('input,select,textarea'))return;
 if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();return C.back()}
 const a={ArrowLeft:()=>C.step1(-1),ArrowRight:()=>C.step1(1),Delete:()=>C.undo(),Backspace:()=>C.undo()}[e.key];if(a){e.preventDefault();a()}});
// Für das Rätsel mit einem einzelnen Körper: genau dieser, an seinem Platz
C.single=()=>{const s=solid.base||solid;C.list=[body(s.name,s.v,s.f)];data()};
C.attach=attach;C.variant=variant;C.replace=replace;C.supply=supply;C.state=()=>F;
return C})();
