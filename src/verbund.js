// Verbünde: gespeicherte Kristallgruppen zusammensetzen und zeigen.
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
 return s};
// die ganze Kette um die Mitte rücken
function recentre(){const all=C.list.flatMap(B=>B.v),m=[0,1,2].map(i=>(Math.min(...all.map(v=>v[i]))+Math.max(...all.map(v=>v[i])))/2);
 for(const B of C.list){B.v=B.v.map(v=>sub(v,m));B.c=sub(B.c,m);for(const f of B.faces){f.c=sub(f.c,m);f.d-=dot(f.n,m)}}}
C.draw=C.reset=C.stop=C.step=C.drag=C.tap=C.fly=C.shuffle=()=>{};C.cam=()=>null;
$('dockOff2').onclick=()=>{S.dock='';switchBody()};
return C})();
