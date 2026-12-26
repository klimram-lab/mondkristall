// ── „Spiegel öffnen“: ein geschlossener Raum. Jede angetippte Fläche wird zum Spiegel oder wieder blind.
// Die Welt ist dann genau das, was die Spiegelungen an den offenen Flächen erzeugen (Spiegelungsgruppe).
const Pick=(()=>{
const P={on:false,open:new Set(),yaw:.6,pit:-.25,found:new Set(),goals:[]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Kammer aus den offenen Ebenen: stehen zwei an einer gemeinsamen Kante, muss der Winkel 180°/m sein
function meets(F,set,i,j){const a=F[i],b=F[j],c=dot(a.n,b.n),q=1-c*c;if(q<1e-6)return false;
 const x=(a.d-c*b.d)/q,y=(b.d-c*a.d)/q,p=V3.add(V3.mul(a.n,x),V3.mul(b.n,y)),u=V3.norm(V3.cross(a.n,b.n));
 let lo=-1e9,hi=1e9;for(const k of set){if(k===i||k===j)continue;const den=dot(F[k].n,u),num=F[k].d-dot(F[k].n,p);
  if(Math.abs(den)<1e-9){if(num<-1e-7)return false}else if(den>0)hi=Math.min(hi,num/den);else lo=Math.max(lo,num/den)}
 return hi-lo>1e-6}
// Ergebnis: Zahl der Räume, Infinity = endlos, oder {bad:Winkel in Grad}
function count(F,set){const L=[...set];
 for(let s=0;s<L.length;s++)for(let t=s+1;t<L.length;t++){if(!meets(F,L,L[s],L[t]))continue;
  const th=Math.PI-Math.acos(Math.max(-1,Math.min(1,dot(F[L[s]].n,F[L[t]].n)))),m=Math.PI/th;
  if(Math.abs(m-Math.round(m))>2e-3||Math.round(m)<2)return{bad:th*180/Math.PI}}
 // alle Lagen der Welt durch Aneinanderhängen der Spiegelungen (x → x − 2(n·x − d)n)
 const G=L.map(i=>{const{n,d}=F[i],M=[];for(let r=0;r<3;r++)M.push((r===0?1:0)-2*n[r]*n[0],(r===1?1:0)-2*n[r]*n[1],(r===2?1:0)-2*n[r]*n[2],2*d*n[r]);return M});
 const mul=(A,B)=>{const C=new Array(12);for(let r=0;r<12;r+=4){for(let c=0;c<4;c++)C[r+c]=A[r]*B[c]+A[r+1]*B[4+c]+A[r+2]*B[8+c];C[r+3]+=A[r+3]}return C};
 const key=M=>M.map(v=>Math.round(v*2000)).join(),I=[1,0,0,0,0,1,0,0,0,0,1,0],seen=new Set([key(I)]),todo=[I];
 while(todo.length){const M=todo.pop();for(const g of G){const N=mul(M,g),k=key(N);if(!seen.has(k)){seen.add(k);todo.push(N);if(seen.size>130)return Infinity}}}
 return seen.size}
// Welche Größen gibt dieser Körper her? Alle Paare und Dreiergruppen, mit je einer Startfläche je Art.
function sizes(F,faces){const out=new Set([2]),memo=new Map(),n=F.length,starts=[],kinds=new Set();
 faces.forEach((f,i)=>{if(!kinds.has(f.length)){kinds.add(f.length);starts.push(i)}});
 const ang=(i,j)=>Math.round(dot(F[i].n,F[j].n)*1000),good=(i,j)=>{const c=dot(F[i].n,F[j].n);if(Math.abs(c)>.9999)return true;const m=Math.PI/(Math.PI-Math.acos(c));return Math.abs(m-Math.round(m))<2e-3||!meets(F,[i,j],i,j)};
 const add=set=>{const r=count(F,set);if(typeof r==='number')out.add(r)};
 let budget=900;
 for(const i of starts)for(let j=0;j<n;j++){if(j===i||!good(i,j))continue;add([i,j]);
  for(let k=j+1;k<n&&budget>0;k++){if(k===i)continue;const sig=[ang(i,j),ang(i,k),ang(j,k)].sort().join();if(memo.has(sig))continue;memo.set(sig,1);budget--;add([i,j,k])}}
 return[...out].sort((a,b)=>a-b)}
const name=r=>r===Infinity?'endlos viele':String(r);
const task=()=>P.goals.find(g=>!P.found.has(g));
function say(){const r=count(solid.P,P.open),g=task(),$n=id=>$(id);let line;
 if(typeof r==='number'){line=r===1?'Alles zu: 1 Raum':'Räume: '+name(r);if(r>1&&P.goals.includes(r))P.found.add(r)}
 else line='Zersplittert: zwei Spiegel stehen im Winkel '+r.bad.toFixed(1).replace('.',',')+'°, der geht nicht auf';
 const g2=task(),done=P.goals.filter(x=>P.found.has(x));
 $n('pickName').textContent=solid.name;$n('pickCount').textContent=line;
 $n('pickTask').textContent=(g!==g2&&g!==undefined?'Geschafft! ':'')+(g2===undefined?'Alle Größen dieses Körpers gefunden. Nimm einen anderen.':'Aufgabe: Baue '+(g2===Infinity?'eine Welt ohne Ende':'genau '+g2+' Räume'))+(done.length?' · gefunden: '+done.map(x=>x===Infinity?'∞':x).join(', '):'')}
P.reset=()=>{P.open=new Set();P.found=new Set();P.goals=sizes(solid.P,solid.f);P.r0=Math.min(...solid.P.map(p=>p.d));say();dirty=true};
P.start=()=>{if(Chain.on)Chain.stop();leaveViews();showPanel('');outside=null;if(solid.f.length>256){S.fam='platonisch';S.idx=1;famUI();buildSolid()}P.on=true;document.body.classList.add('pick');$('pick').hidden=false;P.reset()};
P.stop=()=>{P.on=false;document.body.classList.remove('pick');$('pick').hidden=true;dirty=true};
P.fwd=()=>[Math.sin(P.yaw)*Math.cos(P.pit),Math.sin(P.pit),Math.cos(P.yaw)*Math.cos(P.pit)];
P.eye=()=>V3.mul(P.fwd(),-.82*P.r0); // im Körpermaß, nahe an der Wand im Rücken
P.cam=()=>basis(V3.add(center,V3.mul(P.eye(),rad)),P.fwd(),[0,1,0]);
P.drag=(dx,dy)=>{P.yaw+=dx*.005;P.pit=Math.max(-1.45,Math.min(1.45,P.pit+dy*.005));dirty=true};
P.tap=(x,y)=>{const b=cv.getBoundingClientRect(),c=P.cam(),tn=tans(),nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2;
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
