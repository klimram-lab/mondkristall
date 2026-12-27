// ── Zugedeckte Flächen und Nabelschnur, mitten in der gewohnten Ansicht ──
const Shut=(()=>{
const T={mode:false,win:false,cord:false,info:false,set:new Set(),pts:[]};
try{T.cord=localStorage.getItem(STORE+'-schnur')==='1';T.info=localStorage.getItem(STORE+'-info')==='1'}catch(e){}
const dot=V3.dot;
// Gemerkt wird „Name|Flächen“; gehört es zu einem anderen Stein, gilt es nicht
const read=()=>{const i=S.shut.lastIndexOf('|');T.set=new Set(i>0&&S.shut.slice(0,i)===solid.name?S.shut.slice(i+1).split(',').map(Number).filter(f=>f<solid.f.length&&!(solid.P[f].door>=0)):[])};
const write=()=>{S.shut=T.set.size?solid.name+'|'+[...T.set].join(','):''};
let sizes=null;
const allFaces=()=>solid.P.map((p,i)=>i).filter(i=>i<256&&!(solid.P[i].door>=0));
T.build=()=>{read();if(T.win&&!T.set.size){T.set=new Set(allFaces());write()}if(!T.set.size)S.shut='';sizes=null;info();say()};
const info=()=>{if(!T.set.size&&!T.win)return;$('world').textContent=T.win?`${solid.f.length-T.set.size} von ${solid.f.length} Fenstern offen.`:`${T.set.size} von ${solid.f.length} Flächen zugedeckt.`;$('sunny').textContent='Sonne und Monde ruhen, solange etwas zugedeckt ist.';$('lanes').textContent=''};
T.any=()=>T.set.size>0;
// auch schwarze Kristalle spiegeln den Flug nicht
T.has=P=>{if(T.win)return true;const i=solid.P.indexOf(P);return T.set.has(i)||i>=0&&Paint.get(solid.part?solid.part[i]:0)===Paint.DARK};
function changed(){write();if(flight){flight.goal=flight.done=false;Moon.on=false}updateInfo();info();say();dirty=true}
T.toggle=f=>{if(f>=256||solid.P[f].door>=0)return;T.set.has(f)?T.set.delete(f):T.set.add(f);changed()};
T.all=shut=>{T.set=new Set(shut?allFaces():[]);changed()};
// Fensterspiel an und aus; was vorher zugedeckt war, kommt danach wieder
let was=null;
T.window=v=>{if(v===T.win)return;if(v){was={shut:S.shut,wallcol:S.wallcol};S.wallcol=1;T.win=true;T.all(true)}else{T.win=false;S.shut=was.shut;S.wallcol=was.wallcol;read();changed()}
 $('wallcol').value=S.wallcol;$('shutAll').textContent=v?'Alle Fenster zu':'Alle zudecken';$('shutNone').textContent=v?'Alle Fenster auf':'Alle aufdecken';$('shutDone').textContent=v?'Spiel beenden':'Antippen beenden';
 T.mode=v;$('shutMode').checked=v;say();dirty=true};
// Welche Fläche liegt unter dem Finger? Drinnen geht der Blick durch die Tore.
T.tap=(x,y)=>{const b=cv.getBoundingClientRect(),c=flight?{pos:V3.add(center,V3.mul(flight.p,rad)),r:flight.r,u:flight.u,f:flight.f}:camera(),tn=tans(),
  nx=(x-b.left)/b.width*2-1,ny=1-(y-b.top)/b.height*2,d=V3.norm(V3.add(c.f,V3.add(V3.mul(c.r,nx*tn[0]),V3.mul(c.u,ny*tn[1]))));
 let p=V3.mul(V3.sub(c.pos,center),1/rad);
 if(!flight){const h=hit(p,d);if(h)T.toggle(h.f);return}
 let part=flight.b||0;for(let i=0;i<8;i++){const q=solid.parts?solid.parts[part]:{first:0,count:solid.P.length};let t=1e9,face=-1;
  for(let k=q.first;k<q.first+q.count;k++){const P=solid.P[k],den=dot(P.n,d);if(den>1e-9){const s=(P.d-dot(P.n,p))/den;if(s<t){t=s;face=k}}}
  if(face<0)return;const door=solid.P[face].door;if(!(door>=0)){T.toggle(face);return}p=V3.add(p,V3.mul(d,t));part=door}};
// ── Nabelschnur: der eigene Weg im aufgeklappten Raum. Ein gerader Flug ist dort ein einziger Strich. ──
T.restart=()=>{T.pts=[]};
// daheim ist die Mitte des ersten Kristalls
const home=()=>{const q=solid.parts?solid.parts[0]:{first:0,count:solid.P.length};let m=[0,0,0];for(let k=q.first;k<q.first+q.count;k++)m=V3.add(m,solid.P[k].c);return V3.mul(m,1/q.count)};
T.follow=F=>{if(S.wall||S.osc||S.kx||S.ky||S.kz){T.pts=[];return}
 const w=V3.add(F.o,mulM(F.M,F.p)),P=T.pts,n=P.length;
 if(n<2){if(!n)P.push(home());P.push(w);return}
 const a=P[n-2],b=P[n-1],u=V3.sub(b,a),v=V3.sub(w,b),lu=V3.len(u),lv=V3.len(v);
 if(lv<1e-6)return;
 if(lu<.05||dot(u,v)/(lu*lv)>.9995)P[n-1]=w;else if(lv>.06)P.push(w);
 // zu viele Knicke: den unscheinbarsten glätten, Anfang und Ende bleiben, so reicht die Schnur immer bis daheim
 if(P.length>64){let best=1e9,at=1;for(let i=1;i<P.length-1;i++){const area=V3.len(V3.cross(V3.sub(P[i],P[i-1]),V3.sub(P[i+1],P[i-1])));if(area<best){best=area;at=i}}P.splice(at,1)}};
T.uniforms=p=>{const bits=new Uint32Array(8);for(const f of T.set)bits[f>>5]|=1<<(f&31);gl.uniform1i(p.u('uShutOn'),T.set.size?1:0);gl.uniform1i(p.u('uWin'),T.win?1:0);gl.uniform1uiv(p.u('uShut[0]'),bits);gl.uniform1i(p.u('uShutLook'),S.wallcol);
 const F=flight,n=T.cord&&F&&T.pts.length>1?T.pts.length:0;gl.uniform1i(p.u('uCordN'),n);if(!n)return;
 const a=new Float32Array(192);T.pts.forEach((q,i)=>a.set(q,i*3));gl.uniform3fv(p.u('uCord[0]'),a);gl.uniformMatrix3fv(p.u('uCordM'),false,F.M.flat());gl.uniform3fv(p.u('uCordO'),V3.add(F.o,mulM(F.M,V3.mul(F.u,.055))))};
// ── Leise Anzeige, nur wenn man sie will: was dieser Stein an Räumen hergibt ──
const key=r=>typeof r==='number'?String(r):r.dim?'e'+r.dim:'',label=k=>k[0]==='e'?'∞ '+['Gang','Ebene','Raum'][k[1]-1]:k;
function say(){const bar=$('shutBar');bar.hidden=!(T.mode||T.info&&!solid.parts);$('shutTools').hidden=!T.mode;$('wallcol').closest('label').hidden=!(T.mode||T.set.size);const box=$('shutList');box.hidden=T.win||!T.info||!!solid.parts||solid.f.length>62;
 if(box.hidden)return;
 if(!sizes){sizes={of:solid,list:Pick.sizes(solid.P)}}
 const open=new Set(solid.P.map((p,i)=>i).filter(i=>!T.set.has(i))),r=open.size?Pick.count(solid.P,open):1,now=key(r);
 box.replaceChildren(...sizes.list.map(k=>{const e=document.createElement('span');e.textContent=label(k);if(k===now)e.className='now';return e}),
  ...(r.bad?[Object.assign(document.createElement('i'),{textContent:'jetzt zersplittert'})]:[]))}
T.say=say;
T.setMode=v=>{T.mode=v;$('shutMode').checked=v;if(v){showPanel('');let s=null;try{s=localStorage.getItem(STORE+'-schnur')}catch(e){}if(s==null)T.setCord(true)}say();dirty=true};
T.setCord=v=>{T.cord=v;$('gameTrail').checked=v;try{localStorage.setItem(STORE+'-schnur',v?'1':'0')}catch(e){}dirty=true};
T.setInfo=v=>{T.info=v;$('shutInfo').checked=v;try{localStorage.setItem(STORE+'-info',v?'1':'0')}catch(e){}say()};
$('shutMode').onchange=e=>{if(T.win&&!e.target.checked){wake();T.window(false)}else T.setMode(e.target.checked)};$('shutInfo').onchange=e=>T.setInfo(e.target.checked);$('shutInfo').checked=T.info;
$('shutDone').onclick=()=>{if(T.win){wake();T.window(false)}else T.setMode(false)};$('shutAll').onclick=()=>T.all(true);$('shutNone').onclick=()=>T.all(false);
$('gameTrail').checked=T.cord;
$('wallcol').onchange=e=>{S.wallcol=+e.target.value;dirty=true};
return T})();
