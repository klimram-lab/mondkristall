// ── Schwingende Regler: Wort antippen, senkrecht aufziehen (Tempo), waagrecht den Rahmen stellen ──
const Mod=(()=>{
const IDS=['led','trail','fhue','bright','glow','refl','see','sky','tint','bounce','pal','hue','spiral','dash','speed','fstr','kick','fshift','drift','bpm','brake'];
const map=new Map(),rows={};
const num=(el,k)=>+el[k]||0;
const period=sp=>60*Math.pow(1/40,(sp-1)/99); // Tempo 1 … 100: ein Zug dauert 60 bis 1,5 Sekunden
const r=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// weicher Zufall (Catmull-Rom durch zufällige Stützpunkte), 0 … 1
const wave=(x,seed)=>{const i=Math.floor(x),t=x-i,a=r(seed+i-1),b=r(seed+i),c=r(seed+i+1),d=r(seed+i+2);
 return Math.max(0,Math.min(1,b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))))};
const write=()=>{S.mod=IDS.filter(id=>map.has(id)).map(id=>{const m=map.get(id);return[id,m.sp,Math.round(m.lo*1000),Math.round(m.hi*1000)].join()}).join(';')};
const value=(id,frac)=>{const el=$(id),min=num(el,'min'),max=+el.max;let p=min+(max-min)*frac;
 if(id==='frame')return FRAMES[Math.round(p)];if(LOG[id])return fromPos(id,p);
 const q=id==='speed'?.01:id==='hue'?.002:1;return +(Math.round(p/q)*q).toFixed(3)};
const fracOf=id=>{const el=$(id),min=num(el,'min'),max=+el.max,p=LOG[id]?toPos(id,S[id]):S[id];return Math.max(0,Math.min(1,(p-min)/(max-min)))};
function show(id){const R=rows[id],m=map.get(id);R.row.classList.toggle('swing',!!m);if(!m)return;R.lo.value=m.lo*1000;R.hi.value=m.hi*1000;R.band.style.left=m.lo*100+'%';R.band.style.width=(m.hi-m.lo)*100+'%'}
function set(id,sp){let m=map.get(id);
 if(sp<=0){if(m){map.delete(id);$(id).value=LOG[id]?toPos(id,S[id]):S[id];label(id)}}
 else{if(!m){const f=fracOf(id);let lo=Math.max(0,f-.25),hi=Math.min(1,lo+.5);lo=Math.max(0,hi-.5);m={lo,hi,ph:Math.random()*9,seed:IDS.indexOf(id)*97};map.set(id,m)}m.sp=Math.min(100,sp)}
 show(id);write();dirty=true}
// senkrechter Regler neben dem Wort
const pop=document.createElement('div');pop.id='vpop';pop.hidden=true;pop.innerHTML='<b></b><div class="vt" role="slider" aria-label="Tempo der Schwingung" tabindex="0"><i></i></div><small></small>';document.body.appendChild(pop);
const vt=pop.querySelector('.vt'),vi=pop.querySelector('i'),vs=pop.querySelector('small');let cur=null,hideT=0,drag=null;
const paint=()=>{const m=map.get(cur);vi.style.height=(m?m.sp:0)+'%';vs.textContent=m?`alle ${period(m.sp)<10?de(period(m.sp),1):Math.round(period(m.sp))} s`:'aus';vt.setAttribute('aria-valuenow',m?m.sp:0)};
const later=()=>{clearTimeout(hideT);hideT=setTimeout(()=>pop.hidden=true,3000)};
function open(id,word){cur=id;pop.querySelector('b').textContent=word.textContent;pop.hidden=false;const b=word.getBoundingClientRect();
 pop.style.left=Math.max(4,Math.min(innerWidth-84,b.left))+'px';pop.style.top=Math.max(4,Math.min(innerHeight-200,b.top-170))+'px';paint();later()}
const at=y=>{const b=vt.getBoundingClientRect();return Math.round(Math.max(0,Math.min(1,(b.bottom-y)/b.height))*100)};
const slide=y=>{set(cur,at(y));paint();later()};
vt.addEventListener('pointerdown',e=>{e.preventDefault();vt.setPointerCapture(e.pointerId);drag=e.pointerId;slide(e.clientY)});
vt.addEventListener('pointermove',e=>{if(drag===e.pointerId)slide(e.clientY)});
for(const k of['pointerup','pointercancel'])vt.addEventListener(k,()=>drag=null);
vt.addEventListener('keydown',e=>{const d={ArrowUp:5,ArrowDown:-5}[e.key];if(d){e.preventDefault();set(cur,Math.max(0,(map.get(cur)?.sp||0)+d));paint();later()}});
addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('.word'))pop.hidden=true},true);
for(const id of IDS){const el=$(id),row=el.closest('.row');
 const word=document.createElement('button');word.type='button';word.className='word';word.textContent=row.firstChild.textContent;word.title='Schwingen lassen';row.replaceChild(word,row.firstChild);
 const dual=document.createElement('span');dual.className='dual';dual.innerHTML='<u></u><input type="range" min="0" max="1000" aria-label="von"><input type="range" min="0" max="1000" aria-label="bis"><s></s>';el.after(dual);
 const[lo,hi]=dual.querySelectorAll('input');el.setAttribute('aria-label',word.textContent);rows[id]={row,word,lo,hi,band:dual.querySelector('u'),dot:dual.querySelector('s')};
 const move=e=>{const m=map.get(id);if(!m)return;let a=lo.value/1000,b=hi.value/1000;if(a>b){if(e.target===lo)b=a;else a=b}m.lo=a;m.hi=b;show(id);write();dirty=true};lo.oninput=hi.oninput=move;
 // Wort antippen öffnet den Regler; gleich weiterziehen stellt ihn ein
 let from=null;
 word.addEventListener('click',e=>e.preventDefault());
 word.addEventListener('pointerdown',e=>{e.preventDefault();open(id,word);word.setPointerCapture(e.pointerId);from=e.clientY});
 word.addEventListener('pointermove',e=>{if(from!=null&&Math.abs(e.clientY-from)>8)slide(e.clientY)});
 for(const k of['pointerup','pointercancel'])word.addEventListener(k,()=>from=null)}
const api={active:()=>map.size>0,
 step(dt){if($('pLight').hidden)pop.hidden=true;if(!map.size)return;const seen=!$('pLight').hidden;
  for(const[id,m]of map){m.ph+=dt/period(m.sp);const f=m.lo+(m.hi-m.lo)*wave(m.ph,m.seed);S[id]=value(id,f);
   if(seen){const R=rows[id];R.dot.style.left=f*100+'%';label(id)}}},
 load(){map.clear();for(const part of String(S.mod||'').split(';')){const[id,sp,lo,hi]=part.split(',');if(!IDS.includes(id)||!(+sp>0))continue;
   map.set(id,{sp:Math.min(100,+sp),lo:Math.min(1,+lo/1000),hi:Math.min(1,+hi/1000),ph:Math.random()*9,seed:IDS.indexOf(id)*97})}
  IDS.forEach(show)}};
return api})();
