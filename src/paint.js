// ── Kristallfarbe: jedem Kristall eine eigene Glasfarbe, als Voreinstellung gespeichert ──
const Paint=(()=>{
const NAMES=['klar','Rubin','Bernstein','Gold','Smaragd','Aquamarin','Saphir','Amethyst','Rosenquarz','schwarz (spiegelt nicht)'];
const RGB=[[1,1,1],[1,.10,.14],[1,.45,.05],[1,.78,.22],[.10,.85,.35],[.10,.85,.80],[.14,.30,1],[.58,.18,1],[1,.42,.62],[1,1,1]];
const P={NAMES,RGB,act:0,DARK:9};
P.list=()=>{const a=String(S.paint||'').split(',').map(Number);return Array.from({length:24},(_,i)=>a[i]>0&&a[i]<NAMES.length?a[i]|0:0)};
P.get=i=>P.list()[i];
P.set=(i,c)=>{const a=P.list();a[i]=(c+NAMES.length)%NAMES.length;while(a.length&&!a[a.length-1])a.pop();S.paint=a.join();P.sync();dirty=true};
P.uniforms=p=>{const a=P.list();let dark=0;a.forEach((c,i)=>{if(c===9)dark|=1<<i});gl.uniform1i(p.u('uDark'),dark);gl.uniform1i(p.u('uPainted'),a.some(x=>x&&x!==9)?1:0);gl.uniform3fv(p.u('uPaint[0]'),a.flatMap(i=>RGB[i]))};
// Zeile im Reiter „Körper“
P.sync=()=>{const n=solid?.parts?solid.parts.length:1;P.act=Math.min(P.act,n-1);$('paintWho').hidden=n<2;
 if(n>1&&$('paintPart').options.length!==n)$('paintPart').replaceChildren(...Array.from({length:n},(_,i)=>new Option('Kristall '+(i+1),i)));
 if(n>1){[...$('paintPart').options].forEach((o,i)=>o.textContent=`${i+1}: ${C_name(i)}`);$('paintPart').value=P.act}
 $('paint').value=P.get(P.act)};
const C_name=i=>Namen(solid.name.split(' + ')[i]||'');
$('paint').replaceChildren(...NAMES.map((n,i)=>new Option(n,i)));
$('paint').onchange=e=>P.set(P.act,+e.target.value);
$('paintPart').onchange=e=>{P.act=+e.target.value;P.sync()};
$('paintPrev').onclick=()=>P.set(P.act,P.get(P.act)-1);$('paintNext').onclick=()=>P.set(P.act,P.get(P.act)+1);
return P})();
