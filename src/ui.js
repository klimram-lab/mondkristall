// ═══ BEREICH 5: BEDIENUNG UND MATERIALLISTE ═════════════════════════
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e.h);e.h=setTimeout(()=>e.classList.remove('on'),3200)}
function updateInfo(){let E=0;solid.f.forEach(f=>E+=f.length);
 $('name').textContent=Namen(solid.name);$('dockOff2').hidden=!solid.parts;const I=solid.info;$('counts').textContent=`${solid.f.length} Flächen · ${E/2} Kanten · ${solid.v.length} Ecken`;
 if(I){$('world').textContent=worldText(I);$('sunny').textContent=sunText(I);$('lanes').textContent=laneText(I);$('brief').textContent=brief(I)}
 else{$('world').textContent=solid.parts.length+' Kristalle, an den Berührflächen ein Tor statt eines Spiegels.';$('sunny').textContent='Sonne, Monde und Tunnelwände ruhen im Verbund.';$('lanes').textContent='';$('brief').textContent='Verbund'}
 document.querySelectorAll('#allRows button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.at===S.fam+S.idx));
 if(painting)Paint.sync()}
let painting=false;
// Aus den Zahlen von bodyInfo (geo.js) werden Sätze
const SHAPE={3:'Dreieck',4:'Viereck',5:'Fünfeck',6:'Sechseck',7:'Siebeneck',8:'Achteck',10:'Zehneck',12:'Zwölfeck'},shape=n=>SHAPE[n]||n+'-Eck';
const REACHES=['Insel','Schacht','Ebene','Raum'];
const worldText=I=>`Welt: ${REACHES[I.reach]}. `+(!I.mirrors?'Alles geht nahtlos weiter, nichts kippt.':['Keine Richtung geht endlos weiter, schnell kippt alles.','Unendlich nur geradeaus, seitlich kippt alles.','Unendlich in einer Ebene, sonst kippt alles.','Unendlich in alle Richtungen, dazwischen Spiegel.'][I.reach]);
const sunText=I=>I.mirrors?`Sonne und Mond: ja, ${I.mirrors} Spiegel und ${I.doors} ${I.doors>1?'Türen':'Tür'}.`:'Sonne und Mond: kein Rätsel, weil kein Spiegel die Welt kippt.';
function laneText(I){const n=I.lanes.length;if(!n)return'Rennbahn: keine, also auch keine Kulissen.';const g=new Map();for(const l of I.lanes){const k=l.other<l.sides?`${shape(l.sides)} auf ${shape(l.other)}`:shape(l.sides);g.set(k,(g.get(k)||0)+1)}
 return `Rennbahn: ${n>1?n+' Bahnen':'eine Bahn'} (${[...g].map(([k,c])=>(n>1&&g.size>1?c+'× ':'')+k).join(', ')}). `+(I.mirrors?'Hinter den Kulissen scheint die Sonne.':'Hinter den Kulissen ohne Sonne.')}
const brief=I=>`${REACHES[I.reach]} · ${I.mirrors?'☀ ja':'☀ nein'} · ${I.lanes.length||'keine'} ${I.lanes.length===1?'Bahn':'Bahnen'}`;
// Vergleichsliste, erst beim Aufklappen gerechnet
function fillAll(){const box=$('allRows');if(box.firstChild)return;for(const k in FAM){const f=FAM[k];if(f.mn)continue;const h=document.createElement('h4');h.textContent=f.label;box.append(h);
  for(let i=0;i<f.count;i++){const s=finalize(f.make(i)),b=document.createElement('button'),t=document.createElement('span'),d=document.createElement('small');t.textContent=Namen(s.name);d.textContent=brief(bodyInfo(s,gridFaces(s)));b.append(t,d);b.dataset.at=k+i;
   b.onclick=()=>{S.fam=k;S.idx=i;famUI();switchBody()};box.append(b)}}updateInfo()}

// ── 5a: Gesten ─────────────────────────────────────────────────────
const ptr=new Map();let pinch=0,midY=0,twist=0,moved=0,downAt=0;
const pair=()=>{const[a,b]=[...ptr.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:(a[1]+b[1])/2,w:Math.atan2(b[1]-a[1],b[0]-a[0])}};
// Rechte Maustaste im Flug: Rotationshebel. Abstand zur Mitte = Tempo, links/rechts = Richtung.
// Loslassen: dreht weiter. Links festhalten bremst auch den Drall.
let lever=false;
function pull(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,
 r=Math.min(1,Math.hypot(x,y)/(Math.min(b.width,b.height)/2));flight.spin=(x<0?-1:1)*Math.max(.08,r*r*3);dirty=true;hudText()}
cv.addEventListener('contextmenu',e=>e.preventDefault());
// iPadOS blendet die Lupe nur dann nicht ein, wenn auch die Berührung selbst abgefangen ist (Zeigerereignisse bleiben)
for(const k of['touchstart','touchend'])cv.addEventListener(k,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('selectstart',e=>{if(!e.target.closest?.('textarea,input'))e.preventDefault()});
// Kurzer Rechtsklick oder Tippen mit zwei Fingern: Menü auf und zu, draußen wie im Flug
let lastPanel='pBody',right=null;const HOLD=300;
const menu=()=>showPanel(openPanel()?'':lastPanel);
cv.addEventListener('mousedown',e=>{if(e.button===2)right={x:e.clientX,y:e.clientY,t:e.timeStamp}});
addEventListener('mousemove',e=>{if(!(e.buttons&2)||!flight||flight.leaving!=null)return;if(right&&Math.hypot(e.clientX-right.x,e.clientY-right.y)>8){lever=true;right=null}if(lever)pull(e)});
addEventListener('mouseup',e=>{if(e.button!==2)return;if(right&&e.timeStamp-right.t<500)menu();lever=false;right=null});
// Drehen mit Glättung und Nachschwingen (Werte in Pixeln bzw. Pixeln pro Sekunde)
const GLIDE={min:40,stop:4,tau:6,smooth:.09,smoothOut:.04};
let dragRest=[0,0],glide=[0,0],glideIn=false,trace=[],caught=false;
function turn(dx,dy){
 if(flight){if(flight.leaving!=null)return;flight.steered=true;look(-dx*.005,dy*.005)}
 else{S.az-=dx*.006;S.eye=clamp(S.eye+dy*.008,.12,camTop());$('eye').value=S.eye;label('eye')}
 dirty=true}
const stopSwing=()=>{dragRest=[0,0];glide=[0,0];trace=[]};
const coasting=()=>!!(dragRest[0]||dragRest[1]||glide[0]||glide[1]);
// je Bild: geglättet nachführen, ruckartige Mausschritte (Haft-/Gleitreibung) verteilen sich
function steer(dt){
 if(!coasting())return;
 if(glideIn!==!!flight||(!flight&&(view>=0||anim))){stopSwing();return}
 if(glide[0]||glide[1]){dragRest[0]+=glide[0]*dt;dragRest[1]+=glide[1]*dt;const f=Math.exp(-dt/GLIDE.tau);glide=[glide[0]*f,glide[1]*f];
  if(Math.hypot(...glide)<GLIDE.stop)glide=[0,0]}
 const k=1-Math.exp(-dt/(flight?GLIDE.smooth:GLIDE.smoothOut));let dx=dragRest[0]*k,dy=dragRest[1]*k;
 if(Math.hypot(dragRest[0]-dx,dragRest[1]-dy)<.05){dx=dragRest[0];dy=dragRest[1]}
 dragRest=[dragRest[0]-dx,dragRest[1]-dy];turn(dx,dy)}
// Loslassen: Geschwindigkeit der letzten 120 ms; nach einer Pause kein Schwung
function release(t){
 const last=trace[trace.length-1],part=trace.filter(q=>t-q[0]<=120);trace=[];
 if(!last||t-last[0]>80||!part.length)return;
 const span=Math.max(.05,(t-part[0][0]+16)/1000),v=[part.reduce((s,q)=>s+q[1],0)/span,part.reduce((s,q)=>s+q[2],0)/span];
 if(Math.hypot(...v)>GLIDE.min){glide=v;glideIn=!!flight}}
// Zwei Finger im Flug: zuerst wird erkannt, was gemeint ist (Zoomen oder Drehen), dabei bleibt es bis zum Abheben.
// Auflegen hält eine laufende Drehung an; wird daraus ein Zoomen, läuft sie weiter.
const TOL={look:24,zoom:14,twist:.16}; // Pixel bzw. Bogenmaß, bevor etwas reagiert
let multi=false,two=null,start=[0,0];
function twoStart(){const p=pair();pinch=p.d;midY=p.m;twist=p.w;moved=99;multi=true;
 two={d0:p.d,w0:p.w,m0:p.m,mode:null,t:performance.now(),spin:flight?flight.spin:0,trace:[]};if(flight){flight.spin=0;dirty=true}}
function roll(w){const F=flight,r=F.r,u=F.u;F.r=V3.add(V3.mul(r,Math.cos(w)),V3.mul(u,Math.sin(w)));F.u=V3.add(V3.mul(u,Math.cos(w)),V3.mul(r,-Math.sin(w)));dirty=true}
const turnAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function twoMove(t){const q=pair();
 if(!two.mode){const radial=Math.abs(q.d-two.d0),angle=Math.abs(turnAngle(q.w,two.w0)),arc=angle*two.d0;
  if(angle>TOL.twist&&arc>radial*1.3){two.mode='turn';twist=q.w;two.trace=[[t,0]]}
  else if(radial>TOL.zoom&&radial>=arc*.8){two.mode='zoom';pinch=two.d0;flight.spin=two.spin}
  else return}
 if(two.mode==='zoom')throttle(Math.log((q.d||1)/(pinch||1))*2.2,0);
 else{const dw=turnAngle(q.w,twist);roll(dw);two.trace.push([t,dw]);if(two.trace.length>40)two.trace.shift()}
 pinch=q.d;twist=q.w}
// Abheben nach dem Drehen: mit dem Schwung der Finger weiterdrehen; kurz stillhalten heißt Halt
function twoEnd(t){if(two&&two.mode==='turn'&&flight){const last=two.trace[two.trace.length-1],part=two.trace.filter(q=>t-q[0]<=140);
  let v=0;if(part.length&&t-last[0]<100)v=part.reduce((s,q)=>s+q[1],0)/Math.max(.08,(t-part[0][0]+16)/1000);
  flight.spin=Math.abs(v)<.25?0:clamp(v,-5,5);dirty=true}
 two=null}
let holdT=0,pushed=false;
cv.addEventListener('pointerdown',e=>{if(outside)outside.held=true;if(e.pointerType==='mouse'&&e.button!==0)return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);
 // ein Klick fängt den Schwung nur ab, ohne gleich aufzuwachen
 caught=Math.hypot(...glide)>12;stopSwing();clearTimeout(holdT);pushed=false;
 if(Pick.on&&ptr.size===1)holdT=setTimeout(()=>{if(ptr.size===1&&moved<=8){pushed=true;Pick.push(true)}},260);
 if(ptr.size===1){moved=0;multi=false;two=null;start=[e.clientX,e.clientY];downAt=e.timeStamp}if(ptr.size===2)twoStart()});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];
 ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 // Nach zwei Fingern schaut der übrig gebliebene nicht um, sonst kippt am Ende die Richtung
 if(Chain.flying){if(ptr.size===1&&!multi&&moved>8)Chain.drag(dx,dy);return}
 if(Pick.on){if(ptr.size===1&&!multi&&moved>8){if(!pushed)clearTimeout(holdT);Pick.drag(dx,dy)}dirty=true;return}
 if(ptr.size===1&&!multi&&moved>8){
  if(flight&&e.pointerType!=='mouse'&&!trace.length&&!coasting()&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<TOL.look)return;
  if(!flight&&(view>=0||anim))leaveViews();
  glideIn=!!flight;dragRest[0]+=dx;dragRest[1]+=dy;trace.push([e.timeStamp,dx,dy]);if(trace.length>40)trace.shift()}
 else if(ptr.size===2&&two){trace=[];
  if(flight)twoMove(e.timeStamp);
  else{const q=pair();if(view>=0||anim)leaveViews();zoom(pinch/(q.d||1));S.pitch=clamp(S.pitch+(q.m-midY)*.003,-1,1);pinch=q.d;midY=q.m}}
 dirty=true});
const up=e=>{if(!ptr.has(e.pointerId))return;
 clearTimeout(holdT);if(pushed){pushed=false;Pick.push(false);ptr.delete(e.pointerId);return}
 if(ptr.size===2){const p=pair(),tap2=two&&!two.mode&&e.type==='pointerup'&&performance.now()-two.t<350&&Math.abs(p.d-two.d0)<TOL.zoom&&Math.abs(p.m-two.m0)<TOL.zoom;if(tap2&&flight)flight.spin=two.spin;twoEnd(e.timeStamp);if(tap2)menu()}
 if(ptr.size===1&&e.type==='pointerup'&&!multi){if(moved<=8){if(!caught&&e.timeStamp-downAt<(flight?HOLD:600))tap(e.clientX,e.clientY)}else release(e.timeStamp)}
 ptr.delete(e.pointerId)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
// Maus: Rad = Tempo bzw. Zoom, Umschalt+Rad = Drall
cv.addEventListener('wheel',e=>{e.preventDefault();if(Pick.on||Chain.flying)return;const d=e.deltaY||e.deltaX;
 const s=clamp(d,-120,120); // das Mausrad sanft, ein einzelner Ruck zählt nur begrenzt
 if(flight){e.shiftKey?throttle(0,s*.001):throttle(-s*.0009,0)}else{if(view>=0)leaveViews();zoom(Math.exp(d*.001))}},{passive:false});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Zoomen: Abstand zur Körperoberfläche skalieren, so kommt man sehr nah heran
function zoom(k){const min=rad*.75;S.dist=clamp(min+(Math.max(S.dist-min,.02))*k,min,camHalf()-.2);dirty=true}

// ── 5b: Regler ─────────────────────────────────────────────────────
const de=(v,n)=>(+v).toFixed(n).replace('.',',');
// Lichtstab und Helligkeit sind logarithmisch geregelt (Reglerstellung 0…1000)
const LOG={dash:[.1,60],led:[.05,1000],bright:[.2,120],room:[3,300]};
const toPos=(id,v)=>Math.round(Math.log(v/LOG[id][0])/Math.log(LOG[id][1]/LOG[id][0])*1000);
const fromPos=(id,p)=>LOG[id][0]*Math.pow(LOG[id][1]/LOG[id][0],p/1000);
const FRAMES=[...Array(51).keys()].concat([55,60,65,70,75,80,85,90,95,100],[110,120,130,140,150,160,170,180,190,200]);
const PALS=['Spektrum','OKLCH','Turbo','Viridis','Inferno','Glühen','Druck','Pastell'];
const frameIdx=v=>FRAMES.reduce((b,x,i)=>Math.abs(x-v)<Math.abs(FRAMES[b]-v)?i:b,0);
const FMT={fhue:v=>+v?v+' %':'aus',ambl:v=>+v?(v>0?'heller ':'dunkler ')+Math.abs(v):'normal',see:v=>+v?v+' %':'aus',sky:v=>+v?v+' %':'aus',reach:v=>de(REACH[v],REACH[v]<1?2:REACH[v]%1?1:0)+(REACH[v]>1?' Kanten':' Kante'),spiral:v=>+v?v+(v>1?' Arme':' Arm'):'aus',size:v=>de(v,2)+' m',eye:v=>de(v,2)+' m',frame:v=>v+' mm',led:v=>v<1?de(v,2)+' mm':v<100?de(v,1)+' mm':v<995?de(v/10,0)+' cm':de(v/1000,2)+' m',tint:v=>+v?(v>0?'warm ':'kalt ')+Math.abs(v):'neutral',bright:v=>de(v,1)+'×',glow:v=>v+' %',refl:v=>v+' %',
 bounce:v=>v,hue:v=>'',dash:v=>de(v,v<2?2:v<10?1:0)+' cm',pal:v=>PALS[v],fstr:v=>v+' %',fshift:v=>v,kick:v=>v+' %',drift:v=>+v?v:'aus',bpm:v=>+v?v+' /min':'ruhig',brake:v=>+v?v+' %':'aus',speed:v=>+v?de(v,2):'steht',trail:v=>+v?v+' %':'aus',room:v=>de(v,v<10?1:0)+' m',m:v=>v,n:v=>v,idx:v=>(+v+1)+' / '+FAM[S.fam].count,kx:v=>bendText(v),ky:v=>bendText(v),kz:v=>bendText(v),span:v=>v+' Zellen',oper:v=>v+' s',oamp:v=>v+' %',ohold:v=>+v?v+' %':'nur kurz'};
function bendText(v){return +v?(v>0?'+':'−')+de(Math.abs(v)*BEND*180/Math.PI,1)+'°':'gerade'}
function label(id){$(id+'V').textContent=FMT[id](S[id])}
let rebuildTimer=0;const rebuild=()=>{clearTimeout(rebuildTimer);rebuildTimer=setTimeout(switchBody,90)};
for(const id of Object.keys(FMT)){const el=$(id);if(id==='frame'){el.min=0;el.max=FRAMES.length-1}el.value=id==='frame'?frameIdx(S[id]):LOG[id]?toPos(id,S[id]):S[id];el.addEventListener('input',()=>{S[id]=id==='frame'?FRAMES[+el.value]:LOG[id]?fromPos(id,+el.value):+el.value;
 if(id==='m'||id==='n'){limitMN(id);rebuild()}else if(id==='idx'||id==='reach')rebuild();else if(id==='size'){if(!flight)leaveViews();rescale();S.dist=Math.min(Math.max(S.dist,rad*2.8),camHalf()-.2);$('roomV2').textContent=roomInfo()}
 else if(id==='room')roomChanged();
 label(id);dirty=true})}
function roomChanged(){if(!flight)leaveViews();Sound.roomW=S.room;Sound.sea=S.scene>0&&S.scene!==5;Sound.apply();if(solid)rescale();S.dist=Math.min(S.dist,camHalf()-.2);
 hoverUI();const H=camTop();$('eye').max=H;S.eye=Math.min(S.eye,H);label('eye');$('roomV2').textContent=roomInfo();$('rowRoom').hidden=!!S.scene;}
const roomInfo=()=>{if(S.scene&&S.scene!==5)return 'Im Freien: fast ohne Hall';if(S.scene===5)return 'Weiter Tempel mit offener Decke';const r=Sound.room();return `Höhe ${de(ceil(),1)} m · Nachhall ${de(r.rt,1)} s`+(typeof rad==='number'&&S.size/2>rad+.01?` · Körper auf ${de(rad*2,2)} m verkleinert`:'')};
function limitMN(changed){const max=FAM[S.fam].mn;
 while(Tnum(S.m,S.n)>max){if(changed==='n'&&S.m>1)S.m--;else if(S.n>0)S.n--;else S.m--}
 $('m').value=S.m;$('n').value=S.n;label('m');label('n')}
function famUI(){const f=FAM[S.fam];$('rowIdx').hidden=!!f.mn;$('rowMN').hidden=!f.mn;
 if(f.mn)limitMN('m');else{$('idx').max=f.count-1;S.idx=Math.min(S.idx,f.count-1);$('idx').value=S.idx;label('idx')}
 document.querySelectorAll('[data-fam]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fam===S.fam))}
for(const k in FAM){const b=document.createElement('button');b.textContent=FAM[k].label;b.dataset.fam=k;
 b.onclick=()=>{S.fam=k;S.idx=0;famUI();switchBody()};$('fams').appendChild(b)}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const n=FAM[S.fam].count;S.idx=(S.idx+ +b.dataset.step+n)%n;$('idx').value=S.idx;label('idx');switchBody()});
$('all').addEventListener('toggle',()=>{if($('all').open)fillAll()});
// Reiter: Der aktive ist hervorgehoben; nochmals antippen, ✕, Escape oder Tippen mit zwei Fingern schließt das Menü.
// Das Bild rückt zur Seite (Computer) oder nach oben (Handy), damit der Kristall beim Einstellen immer ganz zu sehen ist
const openPanel=()=>document.querySelector('.panel:not([hidden])');
function showPanel(id){document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.panel===id));if(id)lastPanel=id;document.body.classList.toggle('menu',!!id);placeRing();dirty=true;if(id&&!S.dir)drawWave();showControls()}
function placeRing(){const b=cv.getBoundingClientRect(),d=Math.min(b.width,b.height)*.34,e=$('ring').querySelector('i').style;e.left=b.left+b.width/2+'px';e.top=b.top+b.height/2+'px';e.width=e.height=d+'px';e.margin=-d/2+'px'}
addEventListener('resize',placeRing);
document.querySelectorAll('[data-panel]').forEach(b=>{const p=$(b.dataset.panel),h=document.createElement('div'),t=document.createElement('b'),x=document.createElement('button');
 h.className='ph';t.textContent=b.textContent;x.textContent='✕';x.setAttribute('aria-label','Menü schließen');x.onclick=()=>{showPanel('');b.focus({preventScroll:true})};h.append(t,x);p.prepend(h);
 b.setAttribute('aria-controls',p.id);b.setAttribute('aria-expanded',false);b.onclick=()=>showPanel(p.hidden?p.id:'')});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!$('about').open&&!$('saveDlg').open){if(openPanel())showPanel('');else if(Pick.on)Pick.stop();else if(Chain.on){Chain.flying?Chain.fly():Chain.stop()}else goOut()}});
// Tastatur im Flug: Leertaste hält an und fliegt weiter, Pfeile rauf und runter ändern das Tempo
addEventListener('keydown',e=>{if(!flight||flight.done||flight.leaving!=null||e.target.closest('input,select,textarea,button,summary,dialog'))return;
 if(e.key===' '){if(Chrono.hold()){e.preventDefault();return}if(flight.halt&&Math.abs(flight.speed)<.1*rad)thrust();else flight.halt=!flight.halt;dirty=true;e.preventDefault()}
 else if(e.key==='ArrowUp'||e.key==='ArrowDown'){throttle(e.key==='ArrowUp'?.25:-.25,0);e.preventDefault()}});
// Hinaus geht es immer über den Blick auf den ganzen Weg; beim zweiten Mal sofort
function goOut(){if(!flight)return;if(play&&flight.leaving==null&&Moon.list().length>2)letGo();else wake()}
$('wakeUp').onclick=goOut;
// Monde, Faden, Sonne und Ring an oder aus, auch mitten im Flug
const HINT=$('hud').textContent;
function playUI(){$('rowHelp').hidden=!play;$('hud').textContent=play?HINT:HINT.slice(HINT.indexOf('Ziehen'));dirty=true}
$('play').checked=play;playUI();$('play').onchange=e=>{play=e.target.checked;try{localStorage.setItem(STORE+'-spiel',play?'1':'0')}catch(x){}
 if(outside)comeBack();const F=flight;if(F&&F.leaving==null){F.goal=F.done=F.halt=false;F.turn=F.awake=F.won=0;F.todo=[];if(!F.speed)F.speed=.3*rad;
  if(play&&(!S.wall||(S.wall===3&&F.lost))){F.sheet=newSheet();setGoal(F,{f:F.f,r:F.r,u:F.u})}}playUI()};
// „Fenster öffnen“: im Kristall stehen, jede angetippte Fläche gibt den Blick nach draußen frei
$('winGo').onclick=()=>{before=JSON.parse(JSON.stringify(snapshot()));presetUI();
 if(Pick.on){Pick.compound=false;Pick.stop()}if(Chain.on)Chain.stop();Shut.window(false);leaveViews();outside=null;
 if(solid.parts){S.dock='';buildSolid()}
 $('straight').click();S.wall=0;$('wall').value=0;showPanel('');plunge();if(!flight)return;
 flight.halt=true;flight.goal=false;{const F=flight,c=basis([0,0,0],V3.norm([F.f[0],0,F.f[2]+1e-6]),[0,1,0]);Object.assign(F,{p:[0,0,0],r:c.r,u:c.u,f:c.f,h:c.f})}Shut.window(true);Moon.on=false;$('hud').hidden=true;
 toast('Tippe eine Fläche an, sie wird zum Fenster. Ziehen: umschauen.')};
// Zeittour: direkt vor die rote Wand der selbst gebauten Strecke, der erste Schub startet den Countdown
$('tourGo').onclick=()=>{if(Chain.on)Chain.stop();if(!solid.gate){toast('Noch keine Strecke: Unter „Körper“ Kristalle andocken, einen antippen und „Zeit-Tor“ drücken.');return}
 before=JSON.parse(JSON.stringify(snapshot()));presetUI();Shut.window(false);if(Pick.on){Pick.compound=false;Pick.stop()}Shut.setMode(false);leaveViews();outside=null;
 $('straight').click();S.wall=0;$('wall').value=0;showPanel('');plunge();if(!flight)return;
 const g=solid.gate[0],P=solid.P[g],k=solid.part[g],own=solid.parts[k],vs=[];for(let i=own.first;i<own.first+own.count;i++)vs.push(...solid.f[i].map(v=>solid.v[v]));
 const mid=V3.mul(vs.reduce(V3.add,[0,0,0]),1/vs.length),in_=V3.sub(mid,P.c);let far=1e9;for(let i=own.first;i<own.first+own.count;i++){const Q=solid.P[i],den=V3.dot(Q.n,in_);if(i!==g&&den>1e-6)far=Math.min(far,(Q.d-V3.dot(Q.n,P.c))/den)}
 const p=V3.add(P.c,V3.mul(in_,Math.min(far*.9,2.2))),f=V3.norm(V3.sub(P.c,p)),c=basis([0,0,0],f,Math.abs(f[1])>.95?[0,0,1]:[0,1,0]);
 Object.assign(flight,{p,b:k,r:c.r,u:c.u,f:c.f,h:c.f,halt:true,run:0,goal:false});Moon.on=false;$('hud').hidden=true;Chrono.arm();dirty=true};
const INFO={pick:'Tippe Flächen an und sieh zu, wie die Spiegelwelt mit jeder wächst.',
 sun:'Du fliegst als kleiner Mond durch den Kristall. Bring die Sonne in den Ring: Flieg durch die leuchtende Fläche.',
 win:'Du stehst im Kristall. Jede angetippte Fläche wird zum Fenster in die Umgebung.',
 tour:'Die Rennstrecke baust du selbst: Unter „Körper“ Kristalle andocken, einen antippen, „Zeit-Tor“. „Tor drehen“ schaltet die rote Fläche weiter. „Zeittour“ setzt dich vor die rote Wand, Antippen zählt 3, 2, 1. Die Uhr läuft, bis du wieder durch die rote Wand fliegst.'};
for(const b of document.querySelectorAll('.info'))b.onclick=()=>{const p=$('gameInfo'),same=!p.hidden&&p.dataset.k===b.dataset.info;p.dataset.k=b.dataset.info;p.textContent=INFO[b.dataset.info];p.hidden=same};
// „Der Sonne hinterher“: stellt alles ein, was das Spiel braucht, und taucht ein. Vorher gemerkt unter „↶ Vorheriges“.
$('sunGo').onclick=()=>{before=JSON.parse(JSON.stringify(snapshot()));presetUI();
 Shut.window(false);if(Pick.on){Pick.compound=false;Pick.stop()}if(Chain.on)Chain.stop();Shut.setMode(false);leaveViews();outside=null;
 if(solid.parts){S.dock='';buildSolid()}if(Shut.any())Shut.all(false);
 if(!solid.info?.mirrors){Object.assign(S,{fam:'johnson',idx:14});famUI();buildSolid();toast('Dieser Körper hat kein Sonnenrätsel, darum J15.')}
 $('straight').click();S.wall=0;$('wall').value=0;
 help=true;$('help').checked=true;try{localStorage.setItem(STORE+'-hilfe','1')}catch(e){}
 if(!play){$('play').checked=true;$('play').onchange({target:$('play')})}
 showPanel('');plunge()};
const ambUI=()=>{$('ambl').disabled=!!S.ambosc;$('ambosc').checked=!!S.ambosc};
$('ambosc').onchange=e=>{S.ambosc=e.target.checked?1:0;ambUI();dirty=true};ambUI();
$('bugs').onchange=e=>{S.bugs=e.target.checked?1:0;dirty=true};
// Doppelklick auf einen Regler: zurück auf seinen bewährten Ausgangswert
for(const el of document.querySelectorAll('.panel input[type=range]'))el.addEventListener('dblclick',()=>{const id=el.id;if(id==='idx')return;
 if(id==='hover'){S.hover=-1;roomChanged();dirty=true;return}
 const v=id.startsWith('v_')?FACTORY.vol[id.slice(2)]??0:id==='hall'?FACTORY.hall:FACTORY.S[id];if(v==null)return;
 el.value=id==='frame'?frameIdx(v):LOG[id]?toPos(id,v):v;el.dispatchEvent(new Event('input',{bubbles:true}))});
$('pickRound').onclick=()=>Pick.flight?Pick.land():Pick.round();$('pickFly').onclick=()=>Pick.fly();$('pickHalt').onclick=()=>Pick.halt();$('pickMoon').onclick=()=>Pick.toggle('mond');$('pickTrail').onclick=()=>Pick.toggle('spur');
$('gameMoon').onchange=e=>Pick.toggle('mond',e.target.checked);$('gameTrail').onchange=e=>{Pick.toggle('spur',e.target.checked);Shut.setCord(e.target.checked)};
try{$('gameMoon').checked=localStorage.getItem(STORE+'-mond')!=='0'}catch(e){}$('pickGo').onclick=()=>{if(Shut.win){wake()}Pick.start()};$('pickBuild').onclick=()=>Pick.build();$('pickShuffle').onclick=()=>{Chain.shuffle();$('chain').hidden=true;Pick.reset()};$('pickEnd').onclick=()=>Pick.stop();$('pickClose').onclick=()=>Pick.reset();
const pickBody=(fam,idx)=>{S.fam=fam;S.idx=idx;famUI();switchBody()};
const pickStep=d=>{const f=FAM[S.fam];f.mn?pickBody('platonisch',1):pickBody(S.fam,(S.idx+d+f.count)%f.count)};
$('pickPrev').onclick=()=>pickStep(-1);$('pickNext').onclick=()=>pickStep(1);
$('pickCube').onclick=()=>pickBody('platonisch',1);$('pickTri').onclick=()=>pickBody('prisma',0);$('pickHex').onclick=()=>pickBody('prisma',3);
$('help').checked=help;$('help').onchange=e=>{help=e.target.checked;try{localStorage.setItem(STORE+'-hilfe',help?'1':'0')}catch(x){}dirty=true};
$('quality').value=quality;$('quality').onchange=e=>{quality=e.target.value;try{localStorage.setItem(QKEY,quality)}catch(x){}setLite(liteFor(quality));q=lite?.35:.5;dirty=true};
const kblendUI=()=>{$('kblend').value=S.kblend;$('rowKblend').hidden=!S.fmode};
$('fmode').onchange=e=>{S.fmode=+e.target.value;kblendUI();dirty=true};
$('kblend').onchange=e=>{S.kblend=+e.target.value;dirty=true};
$('straight').onclick=()=>{for(const k of['kx','ky','kz']){S[k]=0;$(k).value=0;label(k)}S.osc=0;$('osc').value=0;oscUI();dirty=true};
$('mark').onchange=e=>{S.mark=+e.target.value;dirty=true};
const oscUI=()=>$('oscRows').hidden=!S.osc;
$('osc').value=S.osc;oscUI();$('osc').onchange=e=>{S.osc=+e.target.value;oscU=0;oscUI();dirty=true};
$('wall').onchange=e=>{S.wall=+e.target.value;dirty=true};
$('col').onchange=e=>{S.col=+e.target.value;$('rowPal').hidden=![2,4,6,7,8].includes(S.col);$('rowHue').hidden=S.col!==1;$('dashRows').hidden=S.col<3;dirty=true};
$('rule').onchange=e=>{S.rule=+e.target.value;$('rowReach').hidden=!S.rule;$('rowDash').hidden=!!S.rule;buildSolid();dirty=true};
const waveUI=()=>{$('rowWave').hidden=$('rowWaveCv').hidden=!!S.dir;if(!S.dir)drawWave()};
$('dir').onchange=e=>{S.dir=+e.target.value;waveUI();dirty=true};
$('wave').onchange=e=>{S.wave=+e.target.value;drawWave();dirty=true};
for(const k in Sound.vol){const el=$('v_'+k);el.value=Sound.vol[k];el.oninput=()=>{Sound.vol[k]=+el.value;Sound.apply()}}
$('hall').value=Sound.hall;$('hallV').textContent=Math.round(Sound.hall*100)+' %';
$('hall').oninput=e=>{Sound.hall=+e.target.value;$('hallV').textContent=Math.round(Sound.hall*100)+' %';Sound.apply();$('roomV2').textContent=roomInfo()};
$('amb').onchange=e=>{S.amb=e.target.value;dirty=true};
const hoverUI=()=>{const h=hoverWish();$('hover').value=h;$('hoverV').textContent=h<.005?'liegt auf':de(h,2)+' m'};
$('hover').oninput=e=>{leaveViews();S.hover=+e.target.value;roomChanged();hoverUI();dirty=true};
$('scene').onchange=e=>{S.scene=+e.target.value;if(S.scene===1&&Sound.vol.waves<.3){Sound.vol.waves=.8;Sound.vol.stream=0;$('v_waves').value=.8;$('v_stream').value=0}if(S.scene===7){S.amb='abend';$('amb').value=S.amb}if(S.scene>=8){S.bugs=0;S.people=false;$('people').checked=false}if(S.scene===6){S.fx|=64;Fx.sync();S.amb='dunkel';$('amb').value=S.amb;if(!Sound.vol.fire){Sound.vol.fire=.7;$('v_fire').value=.7;Sound.apply()}}roomChanged();dirty=true};
$('birds').onchange=e=>{S.birds=e.target.checked;dirty=true};
$('crowd').onchange=e=>{S.crowd=e.target.checked?1:0;if(S.crowd){S.people=true;$('people').checked=true}dirty=true};
$('people').onchange=e=>{S.people=e.target.checked;dirty=true};
const soundSet=on=>{$('sound').checked=on;on?Sound.start():Sound.stop()};
$('sound').onchange=e=>{S.snd=e.target.checked?1:0;soundSet(e.target.checked)};
$('sound').checked=S.snd!==0;
// Browser lassen Ton erst nach der ersten Berührung zu
const firstTouch=e=>{if(e.target===$('sound')||e.target.closest?.('label')?.contains($('sound')))return;
 if(S.snd!==0&&!Sound.on)soundSet(true);for(const k of['pointerup','keydown'])removeEventListener(k,firstTouch,true)};
for(const k of['pointerup','keydown'])addEventListener(k,firstTouch,true);
document.addEventListener('visibilitychange',()=>{if(!Sound.ctx||!Sound.on)return;document.hidden?Sound.ctx.suspend():Sound.ctx.resume()});
addEventListener('pointerdown',()=>{if(Sound.on&&Sound.ctx&&Sound.ctx.state==='suspended')Sound.ctx.resume()},true);

$('reset').onclick=()=>restart('');
try{const g=localStorage.getItem(STORE+'-grund');if(g){localStorage.removeItem(STORE+'-grund');setTimeout(()=>toast('Neu gestartet. Überlast bei: '+Namen(g)),600)}}catch(e){}
// Kreis und Mauszeiger verschwinden bei Ruhe
let idleT=0;const active=()=>{document.body.classList.remove('idle');clearTimeout(idleT);idleT=setTimeout(()=>document.body.classList.add('idle'),2800)};
['pointermove','pointerdown','keydown','wheel'].forEach(k=>addEventListener(k,active,{passive:true,capture:true}));active();
// Ruhe im Bild: Reiter, Knöpfe und Name verschwinden nach einigen Sekunden, solange kein Menü offen ist.
// Zurück kommen sie nur durch Tippen in die obersten oder untersten rund 2 cm (oder mit der Tabulatortaste).
const about=$('about');let calmT=0;const hinted={flight:false};
const EDGE=touchDevice?120:80,atCorner=(x,y)=>x>innerWidth-Math.max(EDGE*2,innerWidth*.25)&&y<Math.max(EDGE,innerHeight*.22);
const atBottom=(x,y)=>y>innerHeight-Math.max(EDGE,innerHeight*.16);
let cornerT=0;
function calm(){clearTimeout(calmT);if(openPanel()||about.open||$('del').open||$('saveDlg').open)return;document.body.classList.add('calm','calmc');
 try{if(!localStorage.getItem(STORE+'-unten')){localStorage.setItem(STORE+'-unten','1');toast('Menü: unten tippen oder mit zwei Fingern')}}catch(e){}}
// Dasselbe Tippen, das die Knöpfe zurückholt, darf keinen davon auslösen.
let shownAt=-1e9;
document.addEventListener('click',e=>{if(e.detail&&performance.now()-shownAt<450&&e.target.closest('nav,#corner')){e.preventDefault();e.stopPropagation()}},true);
// Reiter (unten) und die Knöpfe rechts oben kommen getrennt
function showControls(){if(document.body.classList.contains('calm'))shownAt=performance.now();document.body.classList.remove('calm');clearTimeout(calmT);calmT=setTimeout(calm,4000)}
function showCorner(){const c=document.body.classList;if(c.contains('calmc'))shownAt=performance.now();c.remove('calmc');clearTimeout(cornerT);cornerT=setTimeout(()=>{if(!openPanel())c.add('calmc')},4000)}
addEventListener('keydown',e=>{if(e.key==='Tab'){showControls();showCorner()}},true);
for(const k of['pointerdown','focusin']){document.querySelector('nav').addEventListener(k,()=>showControls());for(const e of[$('fs'),$('wakeUp')])e.addEventListener(k,()=>showCorner())}
// Am iPad und iPhone bringt Vollbild nichts: Die Statusleiste bleibt dort immer stehen
if(/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1){$('fs').hidden=true;document.documentElement.classList.add('ios')}
// Solange die App sichtbar ist, bleibt der Bildschirm an (Beamer-Abende); nach dem Zurückkommen neu anfordern
let wake_=null;const stayAwake=()=>{if(!document.hidden&&navigator.wakeLock&&(!wake_||wake_.released))navigator.wakeLock.request('screen').then(w=>wake_=w).catch(()=>{})};
stayAwake();document.addEventListener('visibilitychange',stayAwake);addEventListener('pointerup',stayAwake,true);
// Vollbild (nicht jeder Browser und nicht jede Einbettung erlaubt es)
const noFS=()=>toast('Vollbild ist hier gesperrt. Am Computer hilft oft die Taste F11.');
$('fs').onclick=()=>{const d=document,e=d.documentElement;if(d.fullscreenElement){d.exitFullscreen();return}
 if(!e.requestFullscreen||!d.fullscreenEnabled){noFS();return}e.requestFullscreen().catch(noFS)};
document.addEventListener('fullscreenchange',()=>{$('fs').textContent=document.fullscreenElement?'⛶ Beenden':'⛶ Vollbild';dirty=true});
// ── 5c: Presets (im Browser gespeichert; „Werk“ ist fest eingebaut) ──
const PKEY=STORE+'-presets';
let presets=[];try{presets=JSON.parse(localStorage.getItem(PKEY))||[]}catch(e){}
const storePresets=()=>{try{localStorage.setItem(PKEY,JSON.stringify(presets))}catch(e){toast('Dieser Browser speichert gerade nicht.')}};
function syncUI(){
 for(const id of Object.keys(FMT)){$(id).value=id==='frame'?frameIdx(S[id]):LOG[id]?toPos(id,S[id]):S[id]}
 for(const id of['col','rule','dir','wave','amb','scene','fmode','mark','wall','osc'])$(id).value=S[id];
 Fx.sync();$('people').checked=S.people;$('crowd').checked=!!S.crowd;$('bugs').checked=!!S.bugs;$('wallcol').value=S.wallcol;ambUI();$('birds').checked=S.birds;
 $('rowHue').hidden=S.col!==1;$('rowPal').hidden=![2,4,6,7,8].includes(S.col);$('dashRows').hidden=S.col<3;$('rowReach').hidden=!S.rule;$('rowDash').hidden=!!S.rule;
 for(const k in Sound.vol)$('v_'+k).value=Sound.vol[k];$('hall').value=Sound.hall;$('hallV').textContent=Math.round(Sound.hall*100)+' %';
 oscUI();waveUI();kblendUI();famUI();Paint.sync();for(const id of Object.keys(FMT))label(id);Mod.load()}
function applyPreset(p){stopSwing();outside=null;leaveViews();Shut.window(false);for(const k of CODE_MORE)S[k]=FACTORY.S[k];/* ältere Presets: gerade und offen */for(const k of['thunder','fire','chat'])Sound.vol[k]=0;restore(JSON.parse(JSON.stringify(p)));soundSet(S.snd!==0);syncUI();buildSolid();roomChanged();syncUI();dirty=true}
let before=null; // Zustand vor dem letzten Einfügen
const shown=id=>$(id).checked;
for(const id of['showGame','showWork']){try{$(id).checked=localStorage.getItem(STORE+'-'+id)!=='0'}catch(e){}
 $(id).onchange=e=>{try{localStorage.setItem(STORE+'-'+id,e.target.checked?'1':'0')}catch(x){}presetUI()}}
function presetUI(){const box=$('presets');box.textContent='';
 const chip=(name,p,del)=>{const w=document.createElement('span');w.className='chip';const b=document.createElement('button');b.textContent=name;b.onclick=()=>{applyPreset(p.data?merged(p):p);toast(name+' geladen')};w.appendChild(b);
  if(del){const x=document.createElement('button');x.textContent='✕';x.setAttribute('aria-label',name+' löschen');x.onclick=del;w.appendChild(x)}box.appendChild(w)};
 if(shown('showGame'))[GAME1,GAME2,GAME3,GAME4,GAME5].forEach((g,i)=>chip('Spiel '+(i+1),g));
 if(shown('showWork'))[WORK1,FACTORY2,FACTORY3,FACTORY4,FACTORY5,FACTORY6,FACTORY].forEach((g,i)=>chip('Werk '+(i+1),g));
 if(before)chip('↶ Vorheriges',before);
 for(const art of['o','s','v',undefined])for(const p of presets.filter(p=>p.art===art))chip(presetName(p),p,()=>askDelete(p))}
// Eigene Speicherstände: Objekt (nur der Kristall), Visual (nur Licht und Ort) oder Spiel (alles)
const ARTS={o:'Objekt',s:'Spiel',v:'Visual'},presetName=p=>p.art?`${ARTS[p.art]} · ${p.name||'Nr. '+p.nr}`:'Preset '+p.nr;
const OBJEKT=['fam','idx','m','n','size','frame','dock','paint','shut','wallcol','ped'];
function merged(p){if(p.art!=='o'&&p.art!=='v')return p.data;const now=JSON.parse(JSON.stringify(snapshot())),obj=p.art==='o';
 for(const k in p.data.S)if(OBJEKT.includes(k)===obj)now.S[k]=p.data.S[k];
 if(!obj){now.vol=p.data.vol;now.hall=p.data.hall}return now}
// Löschen erst nach Rückfrage, das ✕ sitzt dicht neben dem Namen
let doomed=null;
function askDelete(p){doomed=p;$('delT').textContent=`${presetName(p)} wirklich löschen?`;$('del').showModal()}
$('delNo').onclick=()=>$('del').close();
$('delYes').onclick=()=>{presets=presets.filter(p=>p!==doomed);storePresets();presetUI();$('del').close()};
$('del').addEventListener('close',()=>{doomed=null;showControls()});
$('save').onclick=()=>{$('saveName').value='';$('saveDlg').showModal()};
$('saveNo').onclick=()=>$('saveDlg').close();$('saveDlg').addEventListener('close',()=>showControls());
for(const b of document.querySelectorAll('[data-art]'))b.onclick=()=>{S.snd=$('sound').checked?1:0;const p={nr:presets.reduce((m,p)=>Math.max(m,p.nr),0)+1,art:b.dataset.art,name:$('saveName').value.trim().slice(0,12),data:JSON.parse(JSON.stringify(snapshot()))};
 presets.push(p);storePresets();presetUI();$('saveDlg').close();toast(presetName(p)+' gespeichert')};
presetUI();
// ── 5d: Teilen und Einfügen ────────────────────────────────────────
// Auf GitHub Pages läuft die App unter eigener Adresse: Dort trägt der Link das Preset gleich mit.
const HOSTED=/\.github\.io$/.test(location.hostname)||!!document.querySelector('link[rel=manifest]');
const APP_URL=HOSTED?location.origin+location.pathname.replace(/index\.html$/,''):'https://klimram-lab.github.io/mondkristall/';
const send=(text,url,ok)=>{if(HOSTED&&touchDevice&&navigator.share)navigator.share({title:'Mondkristall',text,url}).catch(e=>{if(e.name!=='AbortError')copyText(text+'\n'+url,ok)});else copyText(text+'\n'+url,ok)};
// Preset-Code „LK1.<Daten>.<Prüfsumme>“. Die Reihenfolge der Felder darf sich nie ändern;
// neue Regler hinten anhängen, dann bleiben alte Codes lesbar.
const CODE_KEYS=['fam','idx','m','n','size','frame','led','bright','glow','refl','az','dist','eye','pitch','col','hue','dash','rule','reach','spiral','speed','dir','trail','pal','fmode','fstr','fshift','kick','drift','bpm','brake','room','amb','scene','ped','birds','people','bounce','wave','tint'];
const CODE_VOL=['birds','stream','waves','rain','thunder','fire','chat'];
// Später Dazugekommenes steht hinter Ton und Hall, damit ältere Codes und ältere Fassungen weiter lesen können
const CODE_MORE=['kx','ky','kz','mark','wall','span','osc','oper','oamp','ohold','see','sky','bugs','ambosc','ambl','dock','shut','wallcol','mod','fx','fhue','paint','hover','snd','crowd','kblend'];
const checksum=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36).padStart(7,'0')};
const short=v=>typeof v==='number'?+v.toPrecision(5):typeof v==='boolean'?+v:v;
function encodePreset(d){const a=[...CODE_KEYS.map(k=>short(d.S[k])),CODE_VOL.map(k=>short(d.vol[k])),short(d.hall)];
 if(CODE_MORE.some(k=>k in d.S&&d.S[k]!==FACTORY.S[k]))a.push(...CODE_MORE.map(k=>short(d.S[k]??FACTORY.S[k])));
 const t=btoa(JSON.stringify(a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return'LK1.'+t+'.'+checksum(t)}
// Fremde Werte nie ungeprüft übernehmen: Typ, Auswahl und Reglerbereich müssen passen
function cleanPreset(d){
 if(!d||typeof d!=='object'||!d.S||typeof d.S!=='object')return null;
 const o=JSON.parse(JSON.stringify(FACTORY)),num=(v,a,b,def)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):def;let known=0;
 for(const k of CODE_KEYS){let v=d.S[k];if(v===undefined)continue;known++;const def=o.S[k];
  if(k==='fam')o.S[k]=Object.keys(FAM).includes(v)?v:def;
  else if(k==='amb')o.S[k]=[...$('amb').options].some(x=>x.value===v)?v:def;
  else if(k==='ped')o.S[k]=Math.round(num(v,-1,8,def));else if(typeof def==='boolean')o.S[k]=!!v;
  else if($(k)?.tagName==='SELECT')o.S[k]=[...$(k).options].some(x=>+x.value===v)?v:def;
  else if(k==='az')o.S[k]=num(v,-1e4,1e4,def);else if(k==='pitch')o.S[k]=num(v,-1,1,def);else if(k==='dist')o.S[k]=num(v,.1,200,def);else if(k==='eye')o.S[k]=num(v,.12,100,def);
  else if(k==='frame')o.S[k]=num(v,0,200,def);else if(k==='idx')o.S[k]=Math.round(num(v,0,1e4,0));
  else{if(k==='reach'&&!d.v&&typeof v==='number')v+=3;const r=LOG[k]||[+$(k).min,+$(k).max];o.S[k]=num(v,r[0],r[1],def);if(['m','n','reach','pal','spiral','bounce'].includes(k))o.S[k]=Math.round(o.S[k])}}
 if(known<3)return null;
 o.S.dock=typeof d.S.dock==='string'&&d.S.dock.length<1500&&/^[a-z]+:\d+:\d+:\d+\|(\d+(,\d+){5}|c(,\d+){4}|g(,\d+){2})(;(\d+(,\d+){5}|c(,\d+){4}|g(,\d+){2})){0,23}$/.test(d.S.dock)?d.S.dock:'';
 o.S.shut=typeof d.S.shut==='string'&&d.S.shut.length<1400&&/^[^|<>]{1,200}\|\d{1,3}(,\d{1,3}){0,255}$/.test(d.S.shut)?d.S.shut:'';o.S.wallcol=d.S.wallcol===0?0:1;
 o.S.mod=typeof d.S.mod==='string'&&d.S.mod.length<500&&/^([a-z]+,\d{1,3},\d{1,4},\d{1,4}(;|$)){0,24}$/.test(d.S.mod)?d.S.mod:'';
 o.S.paint=typeof d.S.paint==='string'&&/^\d(,\d){0,23}$/.test(d.S.paint)?d.S.paint:'';
 for(const k of CODE_MORE){if(k==='dock'||k==='shut'||k==='wallcol'||k==='mod'||k==='paint'||k==='hover'||k==='snd')continue;const[lo,hi]={mark:[0,1],wall:[0,3],span:[2,64],osc:[0,6],oper:[3,60],oamp:[10,250],ohold:[0,80],see:[0,100],sky:[0,100],bugs:[0,1],ambosc:[0,1],fx:[0,127],crowd:[0,1],kblend:[0,2],fhue:[0,100]}[k]||[-100,100];o.S[k]=Math.round(num(d.S[k],lo,hi,FACTORY.S[k]))}
 o.S.hover=num(d.S.hover,-1,4,-1);o.S.snd=d.S.snd===0?0:1;
 const f=FAM[o.S.fam];if(!f.mn)o.S.idx=Math.min(o.S.idx,f.count-1);
 for(const k of CODE_VOL)o.vol[k]=num(d.vol?.[k],0,1.5,o.vol[k]??0);o.hall=num(d.hall,0,2.5,o.hall);return o}
// Sucht den Code in beliebigem Text (ganze Nachricht, Zeilenumbrüche) oder liest das alte Textformat
function decodePreset(text){
 const flat=text.replace(/\s+/g,''),m=flat.match(/LK1\.([A-Za-z0-9_-]+)\.([a-z0-9]{7})/);
 try{
  if(m){if(checksum(m[1])!==m[2])return{error:'Der Code ist unvollständig oder verändert. Bitte noch einmal ganz kopieren.'};
   const a=JSON.parse(atob(m[1].replace(/-/g,'+').replace(/_/g,'/'))),n=CODE_KEYS.length,S={},vol={};
   CODE_KEYS.forEach((k,i)=>S[k]=a[i]);CODE_MORE.forEach((k,i)=>S[k]=a[n+2+i]);CODE_VOL.forEach((k,i)=>vol[k]=a[n]?.[i]);
   const data=cleanPreset({v:2,S,vol,hall:a[n+1]});if(data)return{data}}
  else if(/LK1\./.test(flat))return{error:'Der Code ist unvollständig. Bitte die ganze Nachricht kopieren.'};
  else{const i=text.indexOf('{'),j=text.lastIndexOf('}');if(i>=0&&j>i){const data=cleanPreset(JSON.parse(text.slice(i,j+1).replace(/[“”„]/g,'"')));if(data)return{data}}}
 }catch(e){}
 return{error:'Darin steckt kein Mondkristall-Preset.'}}
const optionText=(id,v)=>([...$(id).options].find(o=>o.value===String(v))?.textContent||'').replace(/ \(.*/,'');
function describe(d){const f=FAM[d.S.fam];return[f.mn?`${f.label} (${d.S.m}, ${d.S.n})`:Namen(f.make(d.S.idx).name),optionText('scene',d.S.scene),optionText('amb',d.S.amb),...d.S.dock?['mit Anbau']:[]].join(' · ')}
// Kopieren mit Ausweichfeld, falls der Browser die Zwischenablage sperrt
function copyText(t,ok){const fallback=()=>{const a=$('code');a.hidden=false;a.value=t;a.focus();a.select();let done=false;try{done=document.execCommand('copy')}catch(e){}
  if(done){a.hidden=true;toast(ok)}else{a.scrollIntoView({block:'nearest'});toast('Bitte den markierten Text kopieren.')}};
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>{$('code').hidden=true;toast(ok)},fallback);else fallback()}
$('sharePreset').onclick=()=>{S.snd=$('sound').checked?1:0;const d=snapshot();if(HOSTED){send(`Mondkristall-Preset: ${describe(d)}`,APP_URL+'#'+encodePreset(d),'Link kopiert. Er öffnet die App gleich mit deinem Preset.');return}
 copyText(`Mondkristall-Preset: ${describe(d)}\n\n${encodePreset(d)}\n\nSo geht’s: ${APP_URL} öffnen, „Raum“ und „Preset einfügen“ wählen, diese Nachricht hineinkopieren.`,'Preset kopiert. Jetzt in eine Nachricht einfügen.')};
$('shareApp').onclick=()=>send('Mondkristall: ein Flug durch einen Kristall, der unendlich scheint.',APP_URL,'Link zur App kopiert. Jetzt in eine Nachricht einfügen.');
const readPaste=()=>{const t=$('pasteText').value.trim(),r=t?decodePreset(t):{};$('pasteGo').disabled=!r.data;
 $('pasteInfo').textContent=r.data?'Erkannt: '+describe(r.data)+'. Enter lädt es.':r.error||'Du kannst die ganze Nachricht einfügen, der Code wird darin gefunden.';return r.data};
const openPaste=on=>{$('pasteBox').hidden=!on;$('pastePreset').setAttribute('aria-expanded',on);if(on){$('pasteText').value='';readPaste();$('pasteText').focus()}};
function loadPasted(){const d=readPaste();if(!d)return;before=JSON.parse(JSON.stringify(snapshot()));openPaste(false);applyPreset(d);presetUI();toast('Geladen. Mit „Speichern“ behältst du es.')}
$('pastePreset').onclick=()=>openPaste($('pasteBox').hidden);
$('pasteText').oninput=readPaste;$('pasteGo').onclick=loadPasted;
$('pasteText').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();loadPasted()}else if(e.key==='Escape'){e.preventDefault();openPaste(false)}};
// Über die App; der Quelltext liegt als eigene Datei neben der Seite
let source='';
$('aboutBtn').onclick=()=>{about.showModal();about.scrollTop=0;if(!source)fetch('quelltext.txt').then(r=>r.ok?r.text():'').then(t=>{source=t;$('copySource').hidden=!t}).catch(()=>{})};
$('aboutClose').onclick=()=>about.close();about.addEventListener('close',()=>showControls());about.onclick=e=>{if(e.target===about)about.close()};
$('copySource').onclick=()=>navigator.clipboard?.writeText(source).then(()=>{$('copySource').textContent='Quelltext kopiert'},()=>{$('copySource').textContent='Kopieren ist hier gesperrt'});
// ── 5e: Start ──────────────────────────────────────────────────────
People.init();kblendUI();$('col').value=S.col;$('wave').value=S.wave;waveUI();$('fmode').value=S.fmode;$('mark').value=S.mark;$('wall').value=S.wall;$('rowPal').hidden=![2,4,6,7,8].includes(S.col);$('rule').value=S.rule;$('rowReach').hidden=!S.rule;$('rowDash').hidden=!!S.rule;$('dir').value=S.dir;$('amb').value=S.amb;$('scene').value=S.scene;hoverUI();$('people').checked=S.people;$('crowd').checked=!!S.crowd;$('bugs').checked=!!S.bugs;$('birds').checked=S.birds;
$('rowHue').hidden=S.col!==1;$('dashRows').hidden=S.col<3;famUI();for(const id of Object.keys(FMT))label(id);Mod.load();painting=true;Paint.sync();
buildSolid();roomChanged();requestAnimationFrame(loop);showControls();
// Preset aus dem Link übernehmen (nur unter eigener Adresse)
function fromLink(){if(!HOSTED||!location.hash.includes('LK1.'))return;const r=decodePreset(decodeURIComponent(location.hash.slice(1)));history.replaceState(null,'',location.pathname);
 if(!r.data){toast(r.error);return}before=JSON.parse(JSON.stringify(snapshot()));applyPreset(r.data);presetUI();toast('Geteiltes Preset geladen')}
fromLink();addEventListener('hashchange',fromLink);
if(HOSTED&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
window.APP={S,Moon,letGo,get outside(){return outside},get depth(){return depthNow},get anim(){return anim},buildSolid,famUI,tap,render,camera,get flight(){return flight},get view(){return view},roomChanged,frameState,get solid(){return solid},stop(){S.people=false}};
