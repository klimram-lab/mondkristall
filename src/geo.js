// ═══ BEREICH 1: GEOMETRIE ═══════════════════════════════════════════
// Reine Mathematik, keine Grafik. Ein Körper = {v:[[x,y,z]], f:[[Indizes, von außen gegen den Uhrzeiger]]}
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2]);return[a[0]/l,a[1]/l,a[2]/l]}};

// Flächennormale (Newell) und Abstand vom Ursprung
function facePlane(v,f){let n=[0,0,0],c=[0,0,0];for(let i=0;i<f.length;i++){const a=v[f[i]],b=v[f[(i+1)%f.length]];
 n=V3.add(n,V3.cross(a,b));c=V3.add(c,a)}n=V3.norm(n);c=V3.mul(c,1/f.length);return{n,d:V3.dot(n,c),c}}

// Orientierung aller Flächen nach außen, Schwerpunkt in den Ursprung
function tidy(s){let c=[0,0,0];for(const p of s.v)c=V3.add(c,p);c=V3.mul(c,1/s.v.length);
 s.v=s.v.map(p=>V3.sub(p,c));s.f=s.f.map(f=>facePlane(s.v,f).d<0?f.slice().reverse():f.slice());return s}

// Polare Dualität: Fläche n·x=d  ->  Ecke n/d. Ergebnis hat exakt ebene Flächen.
function dual(s){const P=s.f.map(f=>facePlane(s.v,f));const dv=P.map(p=>V3.mul(p.n,1/p.d));
 const next=s.v.map(()=>new Map());
 s.f.forEach((f,fi)=>f.forEach((v,i)=>{const prev=f[(i+f.length-1)%f.length];next[v].set(prev,{fi,to:f[(i+1)%f.length]})}));
 const df=next.map(m=>{const start=m.keys().next().value;let k=start;const ring=[];
  do{const e=m.get(k);ring.push(e.fi);k=e.to}while(k!==start&&ring.length<200);return ring});
 return tidy({v:dv,f:df})}

function prism(n){const r=0.5/Math.sin(Math.PI/n),v=[],f=[];
 for(let h of[-0.5,0.5])for(let i=0;i<n;i++)v.push([r*Math.cos(2*Math.PI*i/n),h,r*Math.sin(2*Math.PI*i/n)]);
 for(let i=0;i<n;i++){const j=(i+1)%n;f.push([i,j,j+n,i+n])}
 f.push([...Array(n).keys()]);f.push([...Array(n).keys()].map(i=>i+n));return tidy({v,f})}

function antiprism(n){const r=0.5/Math.sin(Math.PI/n);
 const h=Math.sqrt(1-Math.pow(2*r*Math.sin(Math.PI/(2*n)),2)),v=[],f=[];
 for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=2*Math.PI*(i+k*0.5)/n;v.push([r*Math.cos(a),(k-0.5)*h,r*Math.sin(a)])}
 for(let i=0;i<n;i++){const j=(i+1)%n;f.push([i,j,n+i]);f.push([n+i,n+j,j])}
 f.push([...Array(n).keys()]);f.push([...Array(n).keys()].map(i=>i+n));return tidy({v,f})}

// Konvexe Hülle für Punkte auf der Kugel (inkrementell, mit Nachbarschaft)
function sphereHull(P){
 const F=[],edge=new Map(),N=P.length,key=(a,b)=>a*65536+b;
 const make=(a,b,c)=>{const n=V3.cross(V3.sub(P[b],P[a]),V3.sub(P[c],P[a]));const u=V3.norm(n);
  const t={v:[a,b,c],n:u,d:V3.dot(u,P[a]),dead:false,mark:0};F.push(t);
  edge.set(key(a,b),t);edge.set(key(b,c),t);edge.set(key(c,a),t);return t};
 let i0=0,i1=1,i2=2,i3=-1;const far=(fn)=>{let b=-1,bv=-1;for(let i=0;i<N;i++){const x=fn(P[i]);if(x>bv){bv=x;b=i}}return b};
 i1=far(p=>V3.len(V3.sub(p,P[i0])));i2=far(p=>V3.len(V3.cross(V3.sub(P[i1],P[i0]),V3.sub(p,P[i0]))));
 let n=V3.norm(V3.cross(V3.sub(P[i1],P[i0]),V3.sub(P[i2],P[i0])));
 i3=far(p=>Math.abs(V3.dot(n,V3.sub(p,P[i0]))));
 if(V3.dot(n,V3.sub(P[i3],P[i0]))>0){[i1,i2]=[i2,i1]}
 make(i0,i1,i2);make(i0,i3,i1);make(i1,i3,i2);make(i2,i3,i0);
 let alive=F.slice(),stamp=0;const used=new Set([i0,i1,i2,i3]);
 for(let p=0;p<N;p++){if(used.has(p))continue;const q=P[p];stamp++;
  let seed=null,best=1e-12;for(const t of alive){const s=V3.dot(t.n,q)-t.d;if(s>best){best=s;seed=t}}
  if(!seed)continue;
  const vis=[seed],hor=[];seed.mark=stamp;
  for(let k=0;k<vis.length;k++){const t=vis[k];for(let e=0;e<3;e++){const a=t.v[e],b=t.v[(e+1)%3],o=edge.get(key(b,a));
    if(o.mark===stamp)continue;if(V3.dot(o.n,q)-o.d>1e-12){o.mark=stamp;vis.push(o)}else hor.push([a,b])}}
  for(const t of vis){t.dead=true}
  alive=alive.filter(t=>!t.dead);
  for(const[a,b]of hor)alive.push(make(a,b,p));
 }
 return{v:P,f:alive.map(t=>t.v)}}

// Geodätische Kugel {3,5+}(m,n): Dreiecksgitter auf die 20 Ikosaederflächen, radial projiziert
function geodesic(m,n){
 const g=(1+Math.sqrt(5))/2,iv=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]];
 const ifc=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 // Gitterkoordinaten (a,b) in der Basis (1, e^{i60°})
 const A=[0,0],B=[m,n],C=[-n,m+n],det=(B[0])*(C[1])-(C[0])*(B[1]);
 const lat=[];for(let a=-n;a<=m+n;a++)for(let b=0;b<=m+n;b++){
  const u=(a*C[1]-C[0]*b)/det,w=(B[0]*b-a*B[1])/det;
  if(u>=-1e-9&&w>=-1e-9&&u+w<=1+1e-9)lat.push([1-u-w,u,w])}
 const pts=[],grid=new Map();
 const addPt=p=>{const c=[Math.round(p[0]*2e4),Math.round(p[1]*2e4),Math.round(p[2]*2e4)];
  for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const l=grid.get((c[0]+x)+','+(c[1]+y)+','+(c[2]+z));
   if(l)for(const q of l)if(V3.len(V3.sub(q,p))<1e-6)return}
  const k=c.join(',');if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);pts.push(p)};
 for(const f of ifc){const[x,y,z]=f.map(i=>iv[i]);for(const[s,t,u]of lat)addPt(V3.norm([0,1,2].map(k=>s*x[k]+t*y[k]+u*z[k])))}
 return tidy(sphereHull(pts))}

const goldberg=(m,n)=>dual(geodesic(m,n));
const Tnum=(m,n)=>m*m+m*n+n*n;

// Auswahlfamilien für die Regler
function families(DATA){const fromData=k=>({count:DATA[k].length,make:i=>{const s=DATA[k][i];return{...tidy({v:s.v,f:s.f}),name:s.n}}});
 return{
 platonisch:{label:'Platonisch',...fromData('platonisch')},
 archimedisch:{label:'Archimedisch',...fromData('archimedisch')},
 catalanisch:{label:'Catalanisch',count:DATA.archimedisch.length,make:i=>({...dual(fromData('archimedisch').make(i)),name:'Dual: '+DATA.archimedisch[i].n})},
 johnson:{label:'Johnson',...fromData('johnson')},
 prisma:{label:'Prisma',count:58,make:i=>({...prism(i+3),name:(i+3)+'-seitiges Prisma'})},
 antiprisma:{label:'Antiprisma',count:58,make:i=>({...antiprism(i+3),name:(i+3)+'-seitiges Antiprisma'})},
 goldberg:{label:'Goldberg / Fulleren',mn:499,make:(m,n)=>{const T=Tnum(m,n);return{...goldberg(m,n),name:`Goldberg GP(${m},${n}) · C${20*T}`}}},
 geodaetisch:{label:'Geodätisch',mn:250,make:(m,n)=>({...geodesic(m,n),name:`Geodätisch (${m},${n}) · T=${Tnum(m,n)}`})}}}

// Fertigstellen: Umkugelradius 1, eine Fläche liegt unten, Nachbarschaften und Ebenen
function finalize(s){
 let R=0;for(const p of s.v)R=Math.max(R,V3.len(p));s.v=s.v.map(p=>V3.mul(p,1/R));
 let P=s.f.map(f=>facePlane(s.v,f));
 // größte, am nächsten beim Zentrum liegende Fläche nach unten drehen
 let b=0;P.forEach((p,i)=>{if(p.d<P[b].d-1e-9)b=i});
 const a=P[b].n,t=[0,-1,0],c=V3.dot(a,t);
 if(c<0.999999){let k=V3.cross(a,t),sn=V3.len(k);k=sn<1e-9?[1,0,0]:V3.mul(k,1/sn);
  s.v=s.v.map(p=>V3.add(V3.add(V3.mul(p,c),V3.mul(V3.cross(k,p),sn)),V3.mul(k,V3.dot(k,p)*(1-c))));
  P=s.f.map(f=>facePlane(s.v,f))}
 const em=new Map();s.f.forEach((f,i)=>f.forEach((v,j)=>em.set(v*65536+f[(j+1)%f.length],i)));
 s.nb=s.f.map(f=>f.map((v,j)=>em.get(f[(j+1)%f.length]*65536+v)));
 s.P=P;s.bottom=-Math.min(...s.v.map(p=>p[1]))===0?1:-Math.min(...s.v.map(p=>p[1]));
 return s}

// Welche Fläche liegt in Richtung d vom Zentrum aus? (exakter Gang über die Nachbarn)
function findFace(s,d,start){let f=start|0;for(let it=0;it<s.f.length;it++){const F=s.f[f];let worst=-1e-12,e=-1;
  for(let j=0;j<F.length;j++){const x=V3.dot(V3.cross(s.v[F[j]],s.v[F[(j+1)%F.length]]),d);if(x<worst){worst=x;e=j}}
  if(e<0)return f;f=s.nb[f][e]}return f}
// Geschlossene Wege über das Kantennetz. An jedem Knoten ist die Fortsetzung durch eine
// Drehregel eindeutig und umkehrbar, daher schließt sich jeder Weg exakt.
// rule 1: Flächenrundgang, 2: Zickzack (Petrie), 3: geradeaus (ungerader Grad: abwechselnd)
// reach: Länge eines Lichtstrichs in mittleren Kantenlängen (Periode = 2*reach)
function trails(s,rule,reach){
 const V=s.v.length,key=(a,b)=>a<b?a*V+b:b*V+a,around=s.v.map(()=>new Map());
 s.f.forEach(f=>f.forEach((v,i)=>around[v].set(f[(i+f.length-1)%f.length],f[(i+1)%f.length])));
 const rot=around.map(m=>{const st=m.keys().next().value,r=[];let k=st;do{r.push(k);k=m.get(k)}while(k!==st&&r.length<=m.size);return r});
 const at=rot.map(r=>new Map(r.map((u,i)=>[u,i])));
 const elen=(a,b)=>V3.len(V3.sub(s.v[a],s.v[b]));
 let mean=0,E=0;s.f.forEach(f=>f.forEach((a,i)=>{const b=f[(i+1)%f.length];if(a<b){mean+=elen(a,b);E++}}));mean/=E;
 const seen=new Set(),known=new Set(),passes=new Map(),list=[];
 for(let u0=0;u0<V;u0++)for(const v0 of rot[u0])for(let p0=0;p0<(rule===1?1:2);p0++){
  if(seen.has((u0*V+v0)*2+p0))continue;
  const steps=[];let u=u0,v=v0,p=p0;
  do{seen.add((u*V+v)*2+p);steps.push([u,v]);const d=rot[v].length;let k=1;
     if(rule===2){k=p?d-1:1;p^=1}else if(rule===3){if(d%2){k=p?(d+1)/2:(d-1)/2;p^=1}else k=d/2}
     const w=rot[v][(at[v].get(u)+k)%d];u=v;v=w}while(!seen.has((u*V+v)*2+p));
  const ids=steps.map(([a,b])=>key(a,b)),sig=ids.slice().sort((a,b)=>a-b).join();
  if(known.has(sig)||ids.every(i=>passes.has(i)&&passes.get(i).length>=(rule===3?1:2)))continue;known.add(sig);
  const L=steps.reduce((x,[a,b])=>x+elen(a,b),0),n=Math.max(1,Math.round(L/(2*reach*mean))),hue=(list.length*0.61803398875)%1;
  list.push({steps,L,n});let at_=0;
  steps.forEach(([a,b],i)=>{const l=elen(a,b),id=ids[i];if(!passes.has(id))passes.set(id,[]);
    passes.get(id).push({from:a,mid:(at_+l/2)*n/L,half:l/2*n/L,hue});at_+=l})}
 return{key,passes,list}}
// Welche Flächen lassen sich nahtlos zu einem Gitter auffalten? Je zwei müssen parallel gegenüberliegen oder sich
// (auch verlängert) unter 180°/k schneiden, dann schließen sich 2k Zellen genau um die Kante. Gesucht ist die größte
// solche Gruppe, bei Gleichstand die mit der größten Fläche. Alle übrigen Flächen kippen das ganze Gitter.
function gridFaces(s){const n=s.f.length,P=s.P;
 const area=s.f.map((f,i)=>{let a=[0,0,0];f.forEach((v,j)=>a=V3.add(a,V3.cross(s.v[v],s.v[f[(j+1)%f.length]])));return V3.dot(a,P[i].n)/2});
 const fits=(i,j)=>{const c=-V3.dot(P[i].n,P[j].n);if(c>1-1e-7)return true;if(c<-1e-5)return false;const k=Math.PI/Math.acos(c);return Math.abs(k-Math.round(k))<1e-4&&Math.round(k)<=12};
 const order=[...Array(n).keys()].sort((a,b)=>area[b]-area[a]).slice(0,240),next=new Map(order.map(i=>[i,new Set(order.filter(j=>j!==i&&fits(i,j)))]));
 let best=[order[0]],score=0,steps=0;const value=c=>c.length*1e3+c.reduce((x,i)=>x+area[i],0);
 const grow=(c,rest)=>{if(++steps>60000)return;const w=value(c);if(w>score+1e-6){score=w;best=c}if((c.length+rest.length)*1e3+99<score)return;
  rest.forEach((i,k)=>grow([...c,i],rest.slice(k+1).filter(j=>next.get(i).has(j))))};
 grow([],order);return new Set(best)}
// Was erlebt man in diesem Körper? Alles folgt aus den Flächen, nichts ist von Hand eingetragen.
// mirrors: Flächen, die die Welt kippen (ohne sie gibt es kein Sonnenrätsel). lanes: Rennbahnen, also Paare paralleler Flächen
// mit mindestens vier Ecken auf einer Seite, zwischen denen ein gerader Schacht frei ist. reach: in wie vielen Dimensionen
// die Türen ins Unendliche führen. Ein Bündel zusammenhängender Spiegel ist genau dann unendlich, wenn es mehr Flächen
// hat als Richtungen (Coxeter); senkrecht zueinander stehende Bündel zählen getrennt.
function bodyInfo(s,grid){const P=s.P,rank=L=>{const e=[];for(const i of L){let n=P[i].n;for(const x of e)n=V3.sub(n,V3.mul(x,V3.dot(n,x)));if(V3.len(n)>1e-3)e.push(V3.norm(n))}return e.length};
 let reach=0;const left=new Set(grid);while(left.size){const c=[left.values().next().value];left.delete(c[0]);
  for(let k=0;k<c.length;k++)for(const j of[...left])if(Math.abs(V3.dot(P[c[k]].n,P[j].n))>1e-5){left.delete(j);c.push(j)}
  const r=rank(c);if(c.length>r)reach+=r}
 // gemeinsame Öffnung zweier gegenüberliegender Flächen, auf die Ebene der ersten projiziert
 const shared=(i,j)=>{const n=P[i].n,flat=f=>s.f[f].map(v=>V3.sub(s.v[v],V3.mul(n,V3.dot(n,s.v[v]))));let q=flat(i);const w=flat(j).reverse(),size=a=>{let x=[0,0,0];a.forEach((p,k)=>x=V3.add(x,V3.cross(p,a[(k+1)%a.length])));return Math.abs(V3.dot(x,n))/2},big=Math.max(size(q),size(w));
  for(let k=0;k<w.length&&q.length;k++){const a=w[k],side=V3.cross(n,V3.sub(w[(k+1)%w.length],a)),d=q.map(p=>V3.dot(side,V3.sub(p,a))),o=[];
   q.forEach((p,m)=>{const z=(m+1)%q.length;if(d[m]>=0)o.push(p);if(d[m]*d[z]<0)o.push(V3.add(p,V3.mul(V3.sub(q[z],p),d[m]/(d[m]-d[z]))))});q=o}
  return q.length>2?size(q)/big:0};
 const lanes=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){if(V3.dot(P[i].n,P[j].n)>-.999999)continue;const a=s.f[i].length,b=s.f[j].length;if(Math.max(a,b)<4)continue;const open=shared(i,j);if(open>.02)lanes.push({sides:Math.max(a,b),other:Math.min(a,b),open})}
 return{doors:grid.size,mirrors:P.length-grid.size,reach,lanes}}
if(typeof module!=='undefined')module.exports={bodyInfo,gridFaces,trails,V3,families,finalize,findFace,facePlane,Tnum};
