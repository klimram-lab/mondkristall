// ═══ BEREICH 4: APP (Zustand, Kamera, Rendern) ══════════════════════
const $=id=>document.getElementById(id);
const FAM=families(DATA);
// Werks-Presets. FACTORY ist Werk 1 und liefert auch die Startwerte für neue Besucher.
const FACTORY2={"v":2,"S":{"fam":"johnson","idx":45,"m":5,"n":1,"size":5.55,"frame":15,"led":2.2416,"bright":6.0504,"glow":237,"refl":83,"az":-1.3459,"dist":13.8,"eye":13.85,"pitch":0.093943,"col":7,"hue":0.55,"dash":1.48,"rule":2,"reach":7,"spiral":32,"speed":0.45,"dir":1,"trail":76,"pal":4,"fmode":3,"fstr":27,"fshift":0,"kick":43,"drift":0,"bpm":0,"brake":0,"room":300,"amb":"wandel","scene":2,"ped":-1,"birds":true,"people":true,"bounce":43,"wave":1,"tint":0},"vol":{"birds":0.15,"stream":0.1,"waves":0.15,"rain":0.35},"hall":2.5};
const FACTORY3={"S":{"fam":"antiprisma","idx":0,"m":5,"n":1,"size":10,"frame":150,"led":0.05,"bright":78.67255659599972,"glow":47,"refl":89,"az":2.1227013715982257,"dist":15.8,"eye":4.148216219051032,"pitch":0,"col":7,"hue":0.55,"dash":16.692485217612376,"rule":0,"reach":3,"spiral":50,"speed":1.6,"dir":0,"trail":41,"pal":4,"fmode":5,"fstr":46,"fshift":67,"kick":37,"drift":100,"bpm":32,"brake":26,"room":103.07,"amb":"kuehl","scene":4,"ped":5,"birds":true,"people":true,"bounce":37,"wave":0,"tint":-65},"v":2,"vol":{"birds":0.05,"stream":0.6,"waves":0,"rain":0.05},"hall":1.75};
const FACTORY5={v:2,S:{kx:0,ky:0,kz:0,mark:0,wall:0,span:8,fam:'johnson',idx:41,m:5,n:1,size:2.95,frame:40,led:98.53,bright:.687,glow:61,refl:47,az:.997,dist:7.069,eye:1.352,pitch:0,
 col:3,hue:.55,dash:1.48,rule:1,reach:0,spiral:0,speed:.2,dir:-1,trail:89,pal:4,fmode:8,fstr:100,fshift:15,kick:45,drift:20,bpm:14,brake:60,
 room:300,amb:'wandel',scene:2,ped:-1,birds:false,people:true,bounce:11,wave:1,tint:-100},vol:{birds:.15,stream:.1,waves:.15,rain:.35},hall:2.5};
const FACTORY={v:2,S:{kx:0,ky:0,kz:0,osc:0,see:0,sky:0,bugs:1,dock:'',crowd:0,hover:-1,snd:1,kblend:0,mod:'',fx:0,fhue:0,shut:'',wallcol:1,paint:'',ambosc:0,ambl:0,oper:14,oamp:100,ohold:35,mark:0,wall:0,span:8,fam:'johnson',idx:14,m:5,n:1,size:3,frame:18,led:7,bright:1.25,glow:45,refl:88,az:.62,dist:6.2,eye:1.7,pitch:0,
 col:1,hue:.6,dash:1.48,rule:0,reach:0,spiral:0,speed:.2,dir:1,trail:0,pal:4,fmode:0,fstr:40,fshift:15,kick:45,drift:20,bpm:0,brake:0,
 room:14,amb:'dunkel',scene:0,ped:8,birds:false,people:false,bounce:30,wave:1,tint:-35},vol:{birds:0,stream:.1,waves:.15,rain:.15},hall:2.5};
const FACTORY4={"v":2,"S":{"fam":"johnson","idx":91,"m":5,"n":1,"size":10,"frame":150,"led":9.9,"bright":27.91,"glow":113,"refl":73,"az":11.3215,"dist":7.23,"eye":2.941,"pitch":0,"col":6,"hue":0.55,"dash":1.478,"rule":2,"reach":1,"spiral":35,"speed":3.65,"dir":0,"trail":65,"pal":4,"fmode":2,"fstr":45,"fshift":10,"kick":55,"drift":35,"bpm":118,"brake":95,"room":103.07,"amb":"kuehl","scene":0,"ped":8,"birds":true,"people":true,"bounce":33,"wave":0,"tint":85},"vol":{"birds":0.05,"stream":0.6,"waves":0,"rain":0.05},"hall":1.75};
// „Spiel 1“ bis „Spiel 5“: von Günter eingestellt
const GAME4={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":2,"oper":9,"oamp":120,"ohold":5,"mark":1,"wall":3,"span":49,"fam":"archimedisch","idx":0,"m":1,"n":4,"size":5,"frame":15,"led":0.05,"bright":2.5675,"glow":12,"refl":88,"az":-1.4519,"dist":5.7761,"eye":2.3678,"pitch":0,"col":3,"hue":0.56,"dash":1.48,"rule":0,"reach":0,"spiral":36,"speed":0.2,"dir":1,"trail":52,"pal":4,"fmode":9,"fstr":40,"fshift":15,"kick":45,"drift":20,"bpm":22,"brake":100,"room":14,"amb":"daemmerung","scene":2,"ped":8,"birds":false,"people":true,"bounce":36,"wave":1,"tint":5},"vol":{"birds":0,"stream":0.1,"waves":0.15,"rain":0.15},"hall":1.35};
const FACTORY6={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":0,"see":100,"sky":100,"bugs":1,"oper":9,"oamp":120,"ohold":5,"mark":0,"wall":0,"span":49,"fam":"archimedisch","idx":6,"m":1,"n":4,"size":10,"frame":0,"led":0.05,"bright":120,"glow":29,"refl":99,"az":7.0229,"dist":3.8334,"eye":4.9796,"pitch":0,"col":3,"hue":0.43,"dash":1.48,"rule":0,"reach":1,"spiral":52,"speed":0.75,"dir":0,"trail":0,"pal":1,"fmode":12,"fstr":100,"fshift":24,"kick":100,"drift":98,"bpm":8,"brake":51,"room":44.169,"amb":"wandel","scene":0,"ped":8,"birds":true,"people":true,"bounce":6,"wave":5,"tint":100},"vol":{"birds":0,"stream":0,"waves":0.8,"rain":0},"hall":1.35};
const GAME2={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":6,"see":100,"sky":100,"bugs":1,"oper":38,"oamp":250,"ohold":35,"mark":1,"wall":2,"span":49,"fam":"archimedisch","idx":0,"m":1,"n":4,"size":10,"frame":0,"led":0.05,"bright":120,"glow":29,"refl":99,"az":0.63363,"dist":6.2139,"eye":7.1669,"pitch":0,"col":3,"hue":0.43,"dash":1.48,"rule":0,"reach":1,"spiral":52,"speed":0.75,"dir":0,"trail":0,"pal":1,"fmode":12,"fstr":100,"fshift":24,"kick":100,"drift":98,"bpm":8,"brake":51,"room":44.169,"amb":"wandel","scene":0,"ped":8,"birds":true,"people":true,"bounce":6,"wave":5,"tint":100},"vol":{"birds":0,"stream":0,"waves":0.8,"rain":0},"hall":1.35};
const GAME3={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":6,"see":100,"sky":100,"bugs":1,"oper":38,"oamp":250,"ohold":35,"mark":1,"wall":2,"span":49,"fam":"johnson","idx":41,"m":1,"n":4,"size":10,"frame":0,"led":22.527,"bright":1.3285,"glow":300,"refl":93,"az":7.1007,"dist":16.404,"eye":4.9513,"pitch":0,"col":6,"hue":0.43,"dash":1.48,"rule":3,"reach":1,"spiral":0,"speed":2.55,"dir":-1,"trail":46,"pal":3,"fmode":1,"fstr":53,"fshift":7,"kick":100,"drift":0,"bpm":140,"brake":0,"room":44.169,"amb":"wandel","scene":0,"ped":8,"birds":true,"people":true,"bounce":18,"wave":5,"tint":-100},"vol":{"birds":0,"stream":0,"waves":0.8,"rain":0},"hall":1.35};
const WORK1={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":0,"see":0,"sky":50,"bugs":1,"dock":"antiprisma:21:5:1|4,30,0,15,0,0;4,29,1,11,10,0","crowd":0,"hover":0,"snd":1,"kblend":2,"mod":"","fx":67,"fhue":0,"shut":"","wallcol":1,"paint":"","ambosc":1,"ambl":0,"oper":14,"oamp":100,"ohold":35,"mark":0,"wall":0,"span":8,"fam":"antiprisma","idx":21,"m":5,"n":1,"size":10,"frame":150,"led":0.51252,"bright":3.3162,"glow":114,"refl":80,"az":10.586,"dist":16.685,"eye":2.1003,"pitch":-0.1145,"col":2,"hue":0.47,"dash":1.478,"rule":0,"reach":1,"spiral":35,"speed":3.65,"dir":0,"trail":32,"pal":5,"fmode":20,"fstr":11,"fshift":89,"kick":66,"drift":42,"bpm":14,"brake":0,"room":103.07,"amb":"blut","scene":7,"ped":8,"birds":true,"people":true,"bounce":33,"wave":0,"tint":55},"vol":{"birds":0.95,"stream":0,"waves":0,"rain":0,"thunder":0,"fire":0.5,"chat":0},"hall":2.5};
const GAME5={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":0,"see":25,"sky":0,"bugs":1,"oper":38,"oamp":250,"ohold":35,"mark":0,"wall":0,"span":49,"fam":"prisma","idx":2,"m":1,"n":4,"size":10,"frame":0,"led":10.825,"bright":120,"glow":0,"refl":82,"az":10.584,"dist":19.491,"eye":0.12,"pitch":-0.0315,"col":3,"hue":0.43,"dash":41.667,"rule":2,"reach":1,"spiral":0,"speed":0,"dir":1,"trail":50,"pal":1,"fmode":11,"fstr":24,"fshift":24,"kick":31,"drift":34,"bpm":60,"brake":51,"room":44.169,"amb":"abend","scene":1,"ped":7,"birds":true,"people":true,"bounce":27,"wave":5,"tint":0},"vol":{"birds":0.35,"stream":0,"waves":0.4,"rain":0.25},"hall":1.05};
const GAME1={"v":2,"S":{"kx":0,"ky":0,"kz":0,"osc":0,"see":0,"sky":0,"bugs":1,"dock":"","crowd":0,"hover":-1,"snd":1,"kblend":0,"mod":"","fx":0,"fhue":0,"shut":"","wallcol":1,"paint":"","ambosc":0,"ambl":0,"oper":14,"oamp":100,"ohold":35,"mark":0,"wall":0,"span":8,"fam":"johnson","idx":18,"m":5,"n":1,"size":10,"frame":150,"led":9.9,"bright":27.91,"glow":113,"refl":73,"az":5.8157,"dist":23.84,"eye":7.4682,"pitch":0.051,"col":6,"hue":0.55,"dash":1.478,"rule":2,"reach":1,"spiral":35,"speed":3.65,"dir":0,"trail":65,"pal":4,"fmode":18,"fstr":29,"fshift":49,"kick":100,"drift":39,"bpm":122,"brake":68,"room":103.07,"amb":"kuehl","scene":0,"ped":8,"birds":true,"people":true,"bounce":33,"wave":0,"tint":85},"vol":{"birds":0.05,"stream":0.6,"waves":0,"rain":0.05,"thunder":0,"fire":0,"chat":0},"hall":1.75};
const S={...FACTORY.S};
const roomHeight=w=>w<16?Math.max(3,Math.min(5,3+(w-3)*.2)):5*Math.sqrt(w/16);
// Orte: 0 Galerie, 1 See, 2 Felsenreich, 3 Lavahöhle, 4 Meeresgrund, 5 Felsentempel
// roomNeed: ein angedocktes Gebilde macht die Galerie so weit und hoch, wie es sie braucht
let roomNeed=[0,0];
const half=()=>S.scene?[0,30,14,14,16,27,15,16,16,16][S.scene]:Math.max(S.room/2,roomNeed[0]);
const ceil=()=>S.scene?(S.scene===5?23:S.scene===6?19:S.scene>=7?22:14):Math.max(roomHeight(S.room),roomNeed[1]);
// so weit darf man selbst hinaus und hinauf
const camHalf=()=>S.scene?[0,90,20,14,40,17.6,14.5,34,34,30][S.scene]:half();
const camTop=()=>S.scene?[0,45,30,13.7,13.8,21,17,20,20,20][S.scene]:ceil()-.15;
// ── Einstellungen merken (bleiben auch nach einer neuen Version) ───
const STORE='mondkristall1';
const BEND=.0005; // Regler ±100 entspricht rund 3° Kippung
const REACH=[.05,.1,.15,.25,.5,1,1.5,2,3,4,5,6,8,10,12];
const snapshot=()=>{return{S:{...S},v:2,vol:Sound.vol,hall:Sound.hall}};
function restore(d){if(!d||!d.S)return;if(!d.v&&typeof d.S.reach==='number')d={...d,S:{...d.S,reach:d.S.reach+3}};for(const k in d.S)if(k in S&&typeof d.S[k]===typeof S[k])S[k]=d.S[k];Object.assign(Sound.vol,d.vol||{});if(d.hall!=null)Sound.hall=d.hall}
try{restore(JSON.parse(localStorage.getItem(STORE)))}catch(e){}
restore(window.claude?.hot?.data);window.claude?.hot?.snapshot?.(snapshot);
setInterval(()=>{try{localStorage.setItem(STORE,JSON.stringify(snapshot()))}catch(e){}},1500);
Object.assign(Sound.vol,FACTORY.vol);Sound.hall=FACTORY.hall;
try{restore(JSON.parse(localStorage.getItem(STORE)))}catch(e){}
restore(window.claude?.hot?.data);
Sound.roomW=S.room;Sound.sea=S.scene>0&&S.scene!==5;
let solid,rad,center,meshCount,dirty=true,osc=0,flow=0,rattle=0;
const cv=$('cv');
const gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
if(!gl){$('err').hidden=false;$('err').textContent='Dieses Gerät bzw. dieser Browser unterstützt kein WebGL 2.';throw new Error('WebGL2 fehlt')}

// ── 4a: WebGL-Grundlagen ───────────────────────────────────────────
function prog(vs,fs){const p=gl.createProgram();for(const[t,src]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 p.loc={};p.u=n=>n in p.loc?p.loc[n]:(p.loc[n]=gl.getUniformLocation(p,n));return p}
// Jeder Ort hat sein eigenes Programmpaar und wird erst übersetzt, wenn man ihn betritt
const worlds={};function world(k){const id=k+(lite?'l':''),w=worlds[id]||(worlds[id]=[prog(VS_FULL,FS_ROOM(k,lite)),prog(VS_OBJ,FS_OBJ(k,lite)),prog(VS_FULL,FS_DIVE(k,lite))]);[PR,PO,PD]=w}
// Darstellung: „flüssig“ (Handy) oder „schön“. Automatisch entscheidet zuerst das Gerät, dann die gemessene Leistung.
const QKEY=STORE+'-darstellung';let quality='auto';try{quality=localStorage.getItem(QKEY)||'auto'}catch(e){}
const touchDevice=matchMedia('(pointer:coarse)').matches;// eco: wenig Pixel, 30 Bilder · lite: flüssig · deep: grobes Bild, sehr viele Spiegelungen · full: alles fein
const liteFor=v=>v==='auto'?touchDevice:v!=='full';let lite=liteFor(quality);const deep=()=>quality==='deep',eco=()=>quality==='eco';
let PR,PO,PX,PD,PP;
let PT,PM,PF,PB,mtex=null,beat=0;
try{PM=prog(VS_FULL,FS_MASTER);PT=prog(VS_FULL,FS_TRAIL);PF=prog(VS_FULL,FS_FEED);PB=prog(VS_FULL,FS_BLIT);PX=prog(VS_OBJ,FS_MIR);world(S.scene);PP=prog(VS_FULL,FS_PEOPLE)}
catch(e){$('err').hidden=false;$('err').textContent='Shader-Fehler: '+e.message;throw e}
function tex(unit,w,h,internal,format,data){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,gl.FLOAT,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t}
// Rauschtextur: 256×256 Zufallswerte, je Texel die vier Ecken einer Gitterzelle
{const N=256,r=new Uint8Array(N*N),d=new Uint8Array(N*N*4);let q=20261224;for(let i=0;i<r.length;i++){q=Math.imul(q^q>>>15,q|1);q^=q+Math.imul(q^q>>>7,q|61);r[i]=(q^q>>>14)>>>0;q=q+0x6D2B79F5|0}
 const at=(x,y)=>r[(y&255)*N+(x&255)];for(let y=0;y<N;y++)for(let x=0;x<N;x++)d.set([at(x,y),at(x+1,y),at(x,y+1),at(x+1,y+1)],(y*N+x)*4);
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}
let textures=[];const vao=gl.createVertexArray(),vbo=gl.createBuffer(),empty=gl.createVertexArray();

// ── 4b: Körper laden und auf die Grafikkarte bringen ───────────────
// Ein Tunnel entsteht, wo sich zwei parallele Flächen gegenüber liegen. Stärke nach Seitenzahl.
const TUNNEL={4:.35,5:.6,6:.72,7:.8,8:.88};
let opposite=null;
function tunnelStrength(i){const s=solid.f[i].length;if(s<4)return 0;
 if(!opposite||opposite.of!==solid){const key=n=>n.map(x=>Math.round(x*2000)||0).join();opposite={of:solid,set:new Set(solid.P.map(p=>key(p.n))),key}}
 return opposite.set.has(opposite.key(solid.P[i].n.map(x=>-x)))?TUNNEL[s]||1:0}
function buildSolid(){
 if(solid)leaveViews(); // Ansicht noch mit dem alten Körper verlassen, der neue hat vielleicht weniger Flächen
 const f=FAM[S.fam];
 solid=finalize(f.mn?f.make(S.m,S.n):f.make(Math.min(S.idx,f.count-1)));
 // angedockte Kristalle: ein gemeinsames Gebilde; gehört der Anbau zu einem anderen Grundkörper, fällt er weg
 if(S.dock){const made=Chain.compound(solid,S.dock);if(made)solid=made;else S.dock=''}
 const C=solid.parts;
 solid.grid=C?new Set():gridFaces(solid);solid.info=C?null:bodyInfo(solid,solid.grid);ORB=C?.05:Math.min(.06,.3*Math.min(...solid.P.map(p=>p.d)));
 const way=S.rule&&!C?trails(solid,S.rule,REACH[S.reach]):null;
 const F=solid.f.length;let E=0;solid.f.forEach(x=>E+=x.length);
 const rows=n=>Math.max(1,Math.ceil(n/1024));
 const fd=new Float32Array(1024*rows(F*2)*4),ed=new Float32Array(1024*rows(E*5)*4),tri=[];
 let e=0;solid.f.forEach((face,i)=>{const P=solid.P[i];fd.set([...P.n,P.d,e,face.length,C?0:tunnelStrength(i),C?(P.door>=0?-(P.door+1):0):solid.grid.has(i)?1:0],i*8);
  face.forEach((vi,j)=>{const a=solid.v[vi],b=solid.v[face[(j+1)%face.length]];
   const cone=V3.norm(V3.cross(a,b)),m=V3.norm(V3.cross(P.n,V3.sub(b,a)));
   const d=V3.sub(b,a),L=V3.len(d),t=V3.mul(d,2/(L*L));
   ed.set([...cone,solid.nb[i][j],...m,V3.dot(m,a),...t,V3.dot(t,V3.mul(V3.add(a,b),.5))],e*20);
   if(way){const vj=face[(j+1)%face.length],ps=way.passes.get(way.key(vi,vj))||[],A=ps[0],B=ps[1],sg=p=>p.from===vi?p.half:-p.half;
     if(A)ed.set([A.mid,sg(A),B?B.mid:0,B?sg(B):0,A.hue,B?B.hue:0,B?1:0,0],e*20+12)}
   e++;
   if(!(P.door>=0))tri.push(...P.c,i,...a,i,...b,i)})});
 const G=64,gd=new Float32Array(G*6*G);
 for(let s=0;s<6;s++){let last=0;for(let y=0;y<G;y++)for(let x=0;x<G;x++){const u=(x+.5)/G*2-1,w=(y+.5)/G*2-1,sg=s%2?-1:1;
   const d=s<2?[sg,u,w]:s<4?[u,sg,w]:[u,w,sg];if(!C){last=findFace(solid,d,last);gd[y*G*6+s*G+x]=last}}}
 textures.forEach(t=>gl.deleteTexture(t));outside=null;Moon.stop();
 textures=[tex(0,1024,rows(F*2),gl.RGBA32F,gl.RGBA,fd),tex(1,1024,rows(E*5),gl.RGBA32F,gl.RGBA,ed),tex(2,G*6,G,gl.R32F,gl.RED,gd)];
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,16,12);meshCount=tri.length/4;
 leaveViews();place();updateInfo();Shut.build();if(Pick.on)Pick.reset();if(Chain.on)Chain.reset();dirty=true}
// Sockel: -1 passend zum Ort; 0 klassisch, 1 Holz, 2 Basalt, 3 Fels, 4 Steine, 5 Sand, 6 Lichtscheibe, 7 ohne, 8 schwebend
const PEDH=[.25,.3,.36,.34,.42,.24,.035,.002,.45];
// Sockel gibt es nicht mehr: Der Kristall liegt auf (7) oder schwebt (8). S.hover in Metern, -1 = Höhe aus alten Presets
const oldHeight=()=>S.ped===7?0:PEDH[S.ped<0||S.ped>8?[1,4,3,2,5,3,3,5,5,8][S.scene]:S.ped];
const hoverWish=()=>S.hover>=0?S.hover:oldHeight();
let hov=0;
const pedType=()=>hov<.005?7:8;
function place(){
 // in kleinen Räumen wird der Körper automatisch verkleinert
 roomNeed=[0,0];rad=Math.min(S.size/2,S.scene?9:S.room/2*.55,(ceil()-.45)/2);
 const low=Math.min(...solid.v.map(p=>p[1])),high=Math.max(...solid.v.map(p=>p[1]));
 solid.low=low;solid.high=high;
 hov=Math.min(hoverWish(),Math.max(0,ceil()-(high-low)*rad-.15));
 if(solid.parts){rad=Math.min(rad,13/(high-low));const ext=Math.max(...solid.v.map(V3.len));if(!S.scene)roomNeed=[ext*rad*2.6+2,hoverWish()+(high-low)*rad+1]}
 center=[0,Math.max(.002,hov)-low*rad,0];dirty=true}

// ── 4c: Kamera (frei gehen; Ansichten und Flug: flight.js) ─────────
function orbitCamera(){
 let pos=[Math.sin(S.az)*S.dist,S.eye,Math.cos(S.az)*S.dist];
 // nicht in den Körper hineingehen
 for(let k=0;k<200;k++){const q=V3.mul(V3.sub(pos,center),1/rad);const m=Math.min(...partsOf().map(L=>Math.max(...L.map(p=>V3.dot(p.n,q)-p.d))));
  if(m*rad>.07)break;const l=Math.hypot(pos[0],pos[2])||1;pos=[pos[0]*(1+.05/l),pos[1],pos[2]*(1+.05/l)]}
 const w=camHalf()-.15;pos[1]=Math.min(pos[1],camTop()+.03);
 if(S.scene>=5){const l=Math.hypot(pos[0],pos[2]);if(l>w)pos=[pos[0]*w/l,pos[1],pos[2]*w/l]}pos=[Math.max(-w,Math.min(w,pos[0])),pos[1],Math.max(-w,Math.min(w,pos[2]))];
 const to=V3.sub(center,pos),yaw=Math.atan2(to[0],to[2]),
  pit=Math.max(-1.45,Math.min(1.45,Math.atan2(to[1],Math.hypot(to[0],to[2]))+S.pitch));
 const fw=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)];
 return basis(pos,fw,[0,1,0])}
function basis(pos,fw,up){const r=V3.norm(V3.cross(fw,up)),u=V3.cross(r,fw);return{pos,r,u,f:fw}}
function tans(){const a=cv.width/cv.height,t=Math.tan((Pick.on?36:26)*Math.PI/180); // im Spiegelrätsel weiter Blick
 return a<1?[t*1.25*a,t*1.25]:[t*a,t]}

// ── 4d: Tippen: Strahl gegen Körper ─────────────────
// die konvexen Teile des Gebildes (beim einzelnen Körper nur er selbst)
const partsOf=()=>solid.parts?solid.parts.map(q=>solid.P.slice(q.first,q.first+q.count)):[solid.P];
function hit(o,d){let best=null,base=0;for(const L of partsOf()){let t0=-1e9,t1=1e9,f=-1,miss=false;for(let i=0;i<L.length;i++){const p=L[i],den=V3.dot(p.n,d),num=p.d-V3.dot(p.n,o);
  if(Math.abs(den)<1e-12){if(num<0){miss=true;break}}else{const t=num/den;if(den<0){if(t>t0){t0=t;f=base+i}}else t1=Math.min(t1,t)}}
  if(!miss&&t0<t1&&t0>0&&(!best||t0<best.t))best={f,t:t0,p:V3.add(o,V3.mul(d,t0))};base+=L.length}
 return best}
// ── 4e: Zeichnen ───────────────────────────────────────────────────
// Stimmungen als Mischgewichte: [Abend, Dämmerung, Kühl, Dunkel]
// fünfter Wert: Finsternis (Raum ganz ausgelöscht)
// ab dem sechsten Wert: Aufhellung je Farbe (R, G, B) und Himmelserscheinung (+1 grün, −1 gelb)
const MOODS={abend:[1,0,0,0,0,1,1,1,0,0],daemmerung:[0,1,0,0,0,1,1,1,0,0],kuehl:[0,0,1,0,0,1,1,1,0,0],dunkel:[0,0,0,1,0,1,1,1,0,0],finsternis:[0,0,0,1,1,1,1,1,0,0],
 smaragd:[0,.25,.95,0,0,1.35,2.05,1.5,1,0],gold:[.75,0,.6,0,0,2.1,1.8,1.05,-1,0],blut:[0,.45,0,.55,0,1.45,.74,.70,0,1]};
const KEY=[[.95,.55,.27],[.25,.32,.7],[.6,.75,.95],[.05,.035,.025]],FILL=[[.2,.11,.06],[.07,.10,.24],[.15,.2,.28],[.006,.006,.01]];
let mood=(MOODS[S.amb]||MOODS.abend).slice(),amb=[[0,0,0],[0,0,0]],time=0,skyAge=0;
const wander={from:0,to:1,t:0,hold:4,fade:18};
// Helligkeit der gewählten Stimmung: fest nach Regler, oder sie atmet sanft (ein Zug dauert 40 Sekunden)
let breath=0,glow=1;
function ambience(dt){breath=(breath+dt/40)%1;glow+=(Math.pow(2,S.ambosc?.75*Math.sin(2*Math.PI*breath):S.ambl/100)-glow)*Math.min(1,dt*3);let t=MOODS[S.amb];
 if(!t){const w=wander;w.t+=dt;if(w.t>w.hold+w.fade){w.from=w.to;do{w.to=Math.random()*Object.keys(MOODS).length|0}while(w.to===w.from);w.t=0;w.hold=10+Math.random()*25;w.fade=14+Math.random()*16}
  const k=Math.max(0,(w.t-w.hold)/w.fade),f=k*k*(3-2*k);const M=Object.values(MOODS);t=M[w.from].map((v,i)=>v*(1-f)+M[w.to][i]*f)}
 mood=mood.map((m,i)=>m+(t[i]-m)*Math.min(1,dt*1.2));
 amb=[KEY,FILL].map((C,n)=>[0,1,2].map(c=>(mood.slice(0,4).reduce((s,m,i)=>s+m*C[i][c],0)*(1-mood[9])+mood[9]*[[.80,.10,.06],[.17,.018,.022]][n][c])*glow));
 skyAge=mood[1]>.05?skyAge+dt:0}
function common(p,c){gl.useProgram(p);gl.uniform3fv(p.u('uCam'),c.pos);gl.uniformMatrix3fv(p.u('uBas'),false,[...c.r,...c.u,...c.f]);
 gl.uniform2fv(p.u('uTan'),tans());gl.uniform2f(p.u('uRes'),cv.width,cv.height);gl.uniform3fv(p.u('uC'),center);gl.uniform1f(p.u('uRad'),rad);
 gl.uniform1f(p.u('uTime'),time);gl.uniform3fv(p.u('uAmbKey'),amb[0]);gl.uniform3fv(p.u('uAmbFill'),amb[1]);gl.uniform4fv(p.u('uMood'),mood.slice(0,4));gl.uniform1f(p.u('uVoid'),mood[4]);gl.uniform1f(p.u('uBlood'),mood[9]);gl.uniform4fv(p.u('uGrade'),mood.slice(5,9).map((x,i)=>x*Math.pow(glow,i<3?2.4:1.4)));
 gl.uniform1i(p.u('uNoise'),6);gl.uniform1f(p.u('uLamp'),lamp());gl.uniform1f(p.u('uFine'),smallest());gl.uniform1i(p.u('uBirds'),S.birds?1:0);gl.uniform1f(p.u('uAge'),skyAge);gl.uniform1f(p.u('uPix0'),2*tans()[1]/cv.height);
 gl.uniform1i(p.u('uPed'),pedType());gl.uniform1f(p.u('uPedH'),Math.max(.002,hov));
 gl.uniform1f(p.u('uPedR'),Math.max(.25,Math.min(pedType()<7?3:9,rad*(pedType()<7?.6:.75))));gl.uniform1i(p.u('uColMode'),S.col);gl.uniform1f(p.u('uHue'),S.hue);
 gl.uniform2f(p.u('uRoom'),half(),ceil());gl.uniform1f(p.u('uDash'),S.dash/100);gl.uniform1f(p.u('uFlow'),flow);gl.uniform1f(p.u('uRattle'),rattle);gl.uniform1i(p.u('uRule'),S.rule);gl.uniform1i(p.u('uPal'),S.pal);
 gl.uniform1f(p.u('uSpiral'),S.spiral);gl.uniform1f(p.u('uTwist'),2/REACH[S.reach])}
// Lichtmenge, die der Körper in den Raum wirft
const lamp=()=>Math.max(.12,Math.min(2.6,.5*Math.log2(1+S.bright*Math.min(S.led,220)/20)));
// kleinster Flächen-Inkreis: begrenzt Rahmen und Lichtstab bei vielen kleinen Flächen
function smallest(){return solid.small||(solid.small=Math.min(...solid.f.map((f,i)=>Math.min(...f.map((v,j)=>{const a=solid.v[v],b=solid.v[f[(j+1)%f.length]],m=V3.norm(V3.cross(solid.P[i].n,V3.sub(b,a)));return Math.abs(V3.dot(m,V3.sub(solid.P[i].c,a)))})))))}
// Tunnel als Flächenpaar [Spiegel 0, Spiegel 1]; die Farbfolge zählt von 0 nach 1
function partner(i){const n=solid.P[i].n;return solid.P.findIndex(P=>V3.dot(P.n,n)<-.9999)}
// Das Paar, das am ehesten in Blickrichtung liegt: Spiegel 1 ist der ferne
function tunnelFor(dir){let best=-1,at=-1;solid.f.forEach((f,i)=>{if(!tunnelStrength(i))return;const k=V3.dot(solid.P[i].n,dir)+f.length*1e-4;if(k>best){best=k;at=i}});
 return at<0?null:[partner(at),at]}
// ── Schwingende Kurven ──
// Alle drei Achsen laufen über dieselbe Uhr u. Jede Form ist so gebaut, dass bei jeder ganzen Zahl u alle drei Achsen
// zugleich durch null gehen: Dann ist der Raum exakt gerade. „Gerade halten“ lässt die Uhr dort kurz stehen.
let K=[S.kx,S.ky,S.kz],oscU=0;
const OSC=[null,
 u=>{const s=Math.sin(Math.PI*u);return[s,s,s]},                                             // Pendel
 u=>[1,2,3].map(n=>Math.sin(n*Math.PI*u)),                                                  // Lissajous 1:2:3
 u=>{const e=Math.sin(Math.PI*u);return[0,1,2].map(i=>e*Math.cos(Math.PI*(2*u+i*2/3)))},     // Drehstrom: drei Phasen, 120° versetzt
 u=>{const n=Math.floor(u),z=1-2*((n*.7548777+.5)%1),a=2*Math.PI*n*.61803399,r=Math.sqrt(1-z*z),e=1.4*Math.sin(Math.PI*(u-n));return[e*r*Math.cos(a),e*r*Math.sin(a),e*z]}, // goldener Winkel
 u=>{const s=Math.sin(Math.PI*u);return[s,s,s]}, // Wobbler, schneller werdende Uhr
 u=>[3,4,5].map(f=>Math.sin(Math.PI*u)*Math.sin(2*Math.PI*f*u))]; // Schwebung: je Achse zwei Töne der Höhe f−½ und f+½, die sich gemeinsam auslöschen
const oscHold=u=>{const n=Math.floor(u),h=S.ohold/100,x=Math.max(0,Math.min(1,(u-n-h/2)/(1-h)));return n+Math.min(x*x*(3-2*x),1-1e-9)};
function oscAt(u){const b=S.kx||S.ky||S.kz?[S.kx,S.ky,S.kz]:[70,70,70];return OSC[S.osc](oscHold(u)).map((v,i)=>v*b[i]*S.oamp/100)}
function swingCurve(dt){if(!S.osc){K=[S.kx,S.ky,S.kz];return}
 oscU+=dt/S.oper*(S.osc===5?Math.pow(2,(Math.floor(oscU)%6)/2):1);K=oscAt(oscU);drawOsc()}
// Vektorskop: die Bahn der drei Achsen schräg von oben, die Mitte ist die Gerade
function drawOsc(){const e=$('oscCv');if($('pBody').hidden||!e.offsetParent)return;const g=e.getContext('2d'),w=e.width,h=e.height,q=h/2/170,P=k=>[w/2+(k[0]-k[2]*.6)*q*1.5,h/2-(k[1]-(k[0]+k[2])*.28)*q];
 const m=1+S.oamp/100*Math.max(70,Math.abs(S.kx),Math.abs(S.ky),Math.abs(S.kz))/110,F=k=>P(k.map(x=>x/m*2.1));
 g.clearRect(0,0,w,h);g.strokeStyle='rgba(255,230,200,.25)';g.lineWidth=1;g.beginPath();g.moveTo(w/2-12,h/2);g.lineTo(w/2+12,h/2);g.moveTo(w/2,h/2-12);g.lineTo(w/2,h/2+12);g.stroke();
 g.strokeStyle='#e8a765';g.lineWidth=2;g.beginPath();const a=Math.floor(oscU/2)*2,n=S.osc===4?6:2;for(let i=0;i<=n*240;i++){const p=F(oscAt((S.osc===4?Math.floor(oscU):a)+i/240));i?g.lineTo(...p):g.moveTo(...p)}g.stroke();
 g.fillStyle=Math.hypot(...K)<.5?'#ffe9b0':'#fff';g.beginPath();g.arc(...F(K),Math.hypot(...K)<.5?8:5,0,7);g.fill()}
// Keil aus den beiden Endspiegeln. Die Kurve-Regler geben Richtung und ungefähren Winkel vor, gerastert wird
// auf genau 180°/m (höchstens m=500, also 1000 Abteile). Die gekippten Ebenen schneiden nur nach innen.
let wedgeKey='',wedgeVal=null;
function wedge(T){const key=[solid.name,T,K,S.osc].join();if(key===wedgeKey&&wedgeVal.of===solid)return wedgeVal;
 const a=solid.P[T[0]].n,k=K,w=V3.sub(k,V3.mul(a,V3.dot(k,a))),mag=V3.len(w);
 const free=S.osc>0,m=free||mag<1e-6?0:Math.max(2,Math.min(500,Math.round(Math.PI/(2*Math.atan(mag*BEND))))),h=free?mag*BEND:m?Math.tan(Math.PI/m/2):0; // schwingend: stufenlos statt auf ganze Ringe gerastert
 const planes=T.map(i=>{if(!h||mag<1e-9)return{n:solid.P[i].n,d:solid.P[i].d};const n=V3.norm(V3.add(solid.P[i].n,V3.mul(w,h/mag)));
  return{n,d:Math.min(...solid.f[i].map(v=>V3.dot(n,solid.v[v])))}});
 wedgeKey=key;return wedgeVal={of:solid,m,planes}}
// Strecke: an jeder Fuge eine eigene Kippung, mal nach links oder rechts, mal auf oder ab (48 Fugen, dann von vorn)
const TRACK=48,bendAt=j=>{const k=2*Math.PI*(((j%TRACK)+TRACK)%TRACK)/TRACK;return[.034*Math.sin(2*k),.034*Math.sin(3*k+1)]};
let trackKey='',trackVal=null;
function track(T){const key=solid.name+T;if(key===trackKey&&trackVal.of===solid)return trackVal;
 const a=solid.P[T[0]].n,e1=V3.norm(V3.cross(a,Math.abs(a[1])<.9?[0,1,0]:[1,0,0])),e2=V3.cross(a,e1);
 const joints=[...Array(TRACK).keys()].map(j=>{const[x,y]=bendAt(j),i=T[j&1],n=V3.norm(V3.add(solid.P[i].n,V3.add(V3.mul(e1,Math.tan(x)),V3.mul(e2,Math.tan(y)))));
  return{n,d:Math.min(...solid.f[i].map(v=>V3.dot(n,solid.v[v])))}});
 trackKey=key;return trackVal={of:solid,joints,data:new Float32Array(joints.flatMap(p=>[...p.n,p.d]))}}
const jointAt=(Y,j)=>Y.joints[((j%TRACK)+TRACK)%TRACK];
// bergauf langsamer, bergab schneller
const pace3=cell=>1-.45*bendAt(cell)[1]/.034;
let view0=[0,0,1],ringText='';
function ringInfo(W){const t=!S.wall?(gridOn()||!play?'':'Gebogener Raum: Sonne und Ring ruhen, solange die Kurve an ist.'):!W?'Dieser Körper hat keinen Tunnel.':S.wall===3?`Strecke aus ${TRACK} Abteilen, dann von vorn.`+(play?' Hier ist Nacht: Die Sonne steht hinter den Kulissen, fahr durch die Wand.':''):S.osc?'Schwingende Röhre.'+(play?' Sonne und Ring gibt es nur bei Spiegelwänden.':''):W.m?`Ring aus ${2*W.m} Abteilen, Winkel ${(180/W.m).toFixed(2).replace('.',',')}°`:'Gerade Röhre';
 if(t!==ringText){ringText=t;$('ringInfo').textContent=t}}
function wallUniforms(p){const T=S.wall&&!solid.parts&&!(outside&&S.wall===3)?(flight?flight.tunnel:tunnelFor(view0)):null,W=T&&wedge(T);ringInfo(W);
 const lost=!!(T&&S.wall===3&&flight&&flight.lost);
 // abseits der Strecke spiegelt wieder alles; die Tore zurück leuchten
 gl.uniform1i(p.u('uWall'),W&&!lost?S.wall:0);gl.uniform2i(p.u('uGate'),lost?T[(flight.cell+1)&1]:-1,lost?T[flight.cell&1]:-1);
 if(!W)return;if(lost){gl.uniform3f(p.u('uBend'),0,0,0);return}
 if(S.wall===3){gl.uniform4fv(p.u('uJ[0]'),track(T).data);gl.uniform2i(p.u('uEnd'),T[0],T[1]);gl.uniform1i(p.u('uCell'),flight?flight.cell:0);
  gl.uniform1f(p.u('uSpan'),TRACK/Math.max(1,Math.round(TRACK/S.span)));gl.uniform3f(p.u('uBend'),0,0,0);return}
 const[A,B]=W.planes;gl.uniform2i(p.u('uEnd'),T[0],T[1]);gl.uniform4f(p.u('uM0'),...A.n,A.d);gl.uniform4f(p.u('uM1'),...B.n,B.d);
 gl.uniform1i(p.u('uCell'),flight?flight.cell:0);
 // im Ring geht die Farbfolge ohne Naht auf: ganze Zahl von Regenbogen je Umlauf
 gl.uniform1f(p.u('uSpan'),W.m?2*W.m/Math.max(1,Math.round(2*W.m/S.span)):S.span);
 gl.uniform3f(p.u('uBend'),0,0,0)} // die Kurve steckt jetzt in den Spiegeln selbst
function inner(p,c){view0=c.f;gl.uniform1i(p.u('uFace'),0);gl.uniform1i(p.u('uEdge'),1);gl.uniform1i(p.u('uGuess'),2);
 const small=smallest(),B=Math.min(S.frame/1000/rad,small*.3),W=Math.min(S.led/2000/rad,small*1.05);
 gl.uniform1f(p.u('uB'),B);gl.uniform1f(p.u('uW'),W);gl.uniform1f(p.u('uPix'),2*tans()[1]/cv.height*.7);
 gl.uniform1f(p.u('uRefl'),deep()?1-(1-S.refl/100)*.35:S.refl/100);gl.uniform1f(p.u('uTint'),S.tint/100);gl.uniform3f(p.u('uBend'),K[0]*BEND,K[1]*BEND,K[2]*BEND);gl.uniform1i(p.u('uMark'),S.mark);gl.uniform1f(p.u('uClear'),0);gl.uniform1f(p.u('uSky'),S.sky/100);wallUniforms(p);moonUniforms(p);gl.uniform1i(p.u('uBounce'),Math.round((deep()?Math.round(cap):Math.min(S.bounce,Math.round(cap)))*depthShare(solid.parts?solid.parts.length:1)));
 gl.uniform1f(p.u('uCut'),deep()?.0012:lite?.03:.015);gl.uniform1f(p.u('uBright'),S.bright);gl.uniform1f(p.u('uGlow'),S.glow/100);
 const C=solid.parts;gl.uniform1i(p.u('uParts'),C?C.length:0);if(C){const a=new Int32Array(48);C.forEach((q,i)=>a.set([q.first,q.count],i*2));gl.uniform2i(p.u('uTimeF'),...(solid.gate||[-1,-1]));gl.uniform2iv(p.u('uPart[0]'),a);
  gl.uniform1i(p.u('uStartPart'),flight?flight.b||0:0);gl.uniform1i(p.u('uRule'),0)}
 Shut.uniforms(p);Paint.uniforms(p);}
// Ab dem fünften Kristall sinkt die Spiegelungstiefe sanft, damit das Bild flüssig bleibt
function depthShare(n){return n>4?Math.max(.6,1-.025*(n-4)):1}
function depthNote(n){if(n<=4)return'';const all=deep()?128:S.bounce;return`${n} Kristalle: Spiegelungstiefe ${Math.round(all*depthShare(n))} statt ${all}.`}
function render(c,inside,open){scene(c,inside,open);master(inside)}
// Masterfilter: das fertige Bild speist einen Rückkopplungspuffer (bewegt sich weiter, verblasst langsam),
// danach werden Bild und Puffer je Effekt miteinander verrechnet. Der Puffer hat eine feste Größe,
// damit die anpassungsfähige Auflösung ihn nicht löscht.
let feed=null,stepT=.016;const halfFloat=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
function feedTargets(){const k=Math.min(1,(lite?460:1100)/Math.max(1,cv.clientWidth)),w=Math.max(16,Math.round(cv.clientWidth*k)),h=Math.max(16,Math.round(cv.clientHeight*k));
 if(feed&&feed.w===w&&feed.h===h)return feed;
 if(feed)for(const x of[feed.a,feed.b]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.fb)}
 const make=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,halfFloat?gl.RGBA16F:gl.RGBA8,w,h);
  for(const[n,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]])gl.texParameteri(gl.TEXTURE_2D,n,v);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,fb}};
 return feed={w,h,a:make(),b:make()}}
function master(inside){const brake=inside&&flight?S.brake/100*Math.min(1,flight.age/2.5):0;if(!S.fmode&&!brake)return;
 const w=cv.width,h=cv.height,levels=1+Math.floor(Math.log2(Math.max(w,h)));gl.activeTexture(gl.TEXTURE5);
 if(!mtex||mtex.w!==w||mtex.h!==h){if(mtex)gl.deleteTexture(mtex.t);mtex={w,h,t:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,mtex.t);
  gl.texStorage2D(gl.TEXTURE_2D,levels,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT)}
 gl.bindTexture(gl.TEXTURE_2D,mtex.t);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);gl.generateMipmap(gl.TEXTURE_2D);
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);
 const set=P=>{gl.useProgram(P);gl.uniform1i(P.u('uImg'),5);gl.uniform1i(P.u('uFb'),7);gl.uniform1i(P.u('uNoise'),6);gl.uniform1i(P.u('uMode'),S.fmode);gl.uniform1f(P.u('uTime'),time);
  gl.uniform1f(P.u('uStrength'),S.fstr/100);gl.uniform1f(P.u('uBlend'),S.kblend);gl.uniform1f(P.u('uShift'),S.fshift/100);gl.uniform1f(P.u('uKick'),S.kick/100);gl.uniform1f(P.u('uDrift'),S.drift/100);
  gl.uniform1f(P.u('uBeat'),beat);gl.uniform1f(P.u('uPulse'),S.bpm?1:0);gl.uniform1f(P.u('uStep'),Math.max(.1,Math.min(4,stepT*60)))};
 if(S.fmode){const f=feedTargets();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,f.a.t);gl.bindFramebuffer(gl.FRAMEBUFFER,f.b.fb);gl.viewport(0,0,f.w,f.h);
  set(PF);gl.uniform2f(PF.u('uRes'),f.w,f.h);gl.drawArrays(gl.TRIANGLES,0,3);[f.a,f.b]=[f.b,f.a];gl.bindTexture(gl.TEXTURE_2D,f.a.t);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)}
 set(PM);gl.uniform2f(PM.u('uRes'),w,h);gl.uniform1f(PM.u('uBrake'),brake);gl.uniform1f(PM.u('uTop'),levels-1);gl.drawArrays(gl.TRIANGLES,0,3)}
// Flüssige Darstellung: Der Raum wird kleiner gerechnet und bei stehender Kamera nur in jedem zweiten Bild erneuert
let roomBuf=null,roomKey='',roomTick=0;
function roomLite(c){const w=Math.max(64,Math.round(cv.width*.62)),h=Math.max(64,Math.round(cv.height*.62));gl.activeTexture(gl.TEXTURE8);
 if(!roomBuf||roomBuf.w!==w||roomBuf.h!==h){if(roomBuf){gl.deleteTexture(roomBuf.c);gl.deleteTexture(roomBuf.d);gl.deleteFramebuffer(roomBuf.fb)}
  const mk=(f,q)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const[n,v]of[[gl.TEXTURE_MIN_FILTER,q],[gl.TEXTURE_MAG_FILTER,q],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,n,v);return t};
  roomBuf={w,h,c:mk(gl.RGBA8,gl.LINEAR),d:mk(gl.DEPTH_COMPONENT24,gl.NEAREST),fb:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,roomBuf.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,roomBuf.c,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,roomBuf.d,0);roomKey=''}
 const key=[...c.pos,...c.f,...c.u].map(x=>x.toFixed(4)).join()+S.scene+hov+rad+mood[4]+glow.toFixed(2);
 if(key!==roomKey||++roomTick>1){roomKey=key;roomTick=0;gl.bindFramebuffer(gl.FRAMEBUFFER,roomBuf.fb);gl.viewport(0,0,w,h);common(PR,c);inner(PR,c);gl.uniform2f(PR.u('uRes'),w,h);gl.uniform1f(PR.u('uPix0'),2*tans()[1]/h);
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height)}
 gl.useProgram(PB);gl.uniform1i(PB.u('uCol'),8);gl.uniform1i(PB.u('uDep'),9);gl.uniform2f(PB.u('uRes'),cv.width,cv.height);
 gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,roomBuf.c);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,roomBuf.d);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindTexture(gl.TEXTURE_2D,null)}
// Bienen, Hummeln, Wespen und Hornissen umschwirren den Körper; gezeichnet als kleine Punkte mit Tiefe
let PS=null;
function swarm(c){if(!PS)PS=prog(VS_SWARM,FS_SWARM);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);common(PS,c);
 gl.bindVertexArray(empty);gl.drawArrays(gl.POINTS,0,lite?24:48);gl.disable(gl.BLEND);gl.depthMask(true)}
// Wo steht man in der Außenwelt? Dort, wohin der gerade, ungespiegelte Weg führt. Über Meer und Meeresgrund endlos,
// an den anderen Orten läuft man sanft auf den Rand des begehbaren Platzes zu.
function eyeOutside(c){const F=flight;if(!F)return c.pos;const w=V3.mul(V3.add(mulM(F.M,F.p),F.o),rad),
  L=S.scene===1||S.scene===4?4000:S.scene===2?15:S.scene===3?6:Math.max(1,half()-.6),soft=(x,l)=>l*Math.tanh(x/l);
 return[center[0]+soft(w[0],L),Math.max(.4,center[1]+soft(w[1],S.scene===0||S.scene===5?Math.max(.5,ceil()-center[1]-.4):3)),center[2]+soft(w[2],L)]}
function scene(c,inside,open){world(S.scene);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
 if((Chain.on||Pick.on)&&inside){gl.disable(gl.DEPTH_TEST);Chain.draw(c,true);return}
 if(inside){gl.disable(gl.DEPTH_TEST);const t=S.trail>0&&flight&&flight.leaving==null?trailTargets():null;
  if(t)gl.bindFramebuffer(gl.FRAMEBUFFER,t.cur.fb);
  common(PD,c);inner(PD,c);gl.uniform1f(PD.u('uClear'),Pick.on?0:S.see/100*.85); /* nur von innen */gl.uniform3fv(PD.u('uEye'),eyeOutside(c));gl.uniform1f(PD.u('uPedR'),0);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);
  if(t)blendTrail(t,c);return}
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.depthFunc(gl.ALWAYS);
 if(lite)roomLite(c);else{common(PR,c);inner(PR,c);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3)}
 if((S.scene<3||S.scene===5||S.scene===7)&&mood[4]<.99&&!open&&!Chain.on){ // Spiegelbild am Boden
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.DST_ALPHA,gl.ONE,gl.ZERO,gl.ONE);common(PX,c);inner(PX,c);gl.uniform1i(PX.u('uBounce'),Math.min(S.bounce,lite?2:5));gl.uniform1i(PX.u('uScn'),S.scene);gl.uniform1f(PX.u('uMir'),1);
  gl.bindVertexArray(vao);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.drawArrays(gl.TRIANGLES,0,meshCount);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
 gl.colorMask(false,false,false,true);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.colorMask(true,true,true,true);
 gl.depthFunc(gl.LESS);if(Chain.on){Chain.draw(c,false);return}common(PO,c);inner(PO,c);gl.uniform1f(PO.u('uOpen'),open||0);gl.bindVertexArray(vao);gl.enable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,meshCount);gl.disable(gl.CULL_FACE);
 if(peopleOn()){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);common(PP,c);
  const some=People.list.slice(0,S.crowd?lite?12:18:5),a=new Float32Array(72);some.forEach((p,i)=>a.set([p.x,p.z,p.ph,0],i*4));
  gl.uniform4fv(PP.u('uPpl'),a);gl.uniform1i(PP.u('uPplN'),some.length);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}
 if(bugsOn()&&!open)swarm(c);
 if(!open)Fx.draw(c)}

const peopleOn=()=>S.people&&half()>rad+1.3;
const bugsOn=()=>S.bugs&&S.scene!==4&&mood[4]<.5;
// Auflösung passt sich der Rechenleistung an; ruhiges Bild wird scharf gerechnet
// Leistungsregler: q von 0 (sparsam) bis 1 (fein). Gemessen wird der Median von je 24 Bildabständen.
let slow=0,cap=48,last=0,still=0,sharp=false,q=lite?.35:.5;
const pace={d:[],good:0,wait:4,raised:false,stuck:0,prev:0,low:0,base:1/60};
const density=()=>{const m=Math.min(2.5,window.devicePixelRatio||1);if(eco())return .45+.2*q;if(deep())return .42+.4*q;return lite?.55+(Math.min(m,1.6)-.55)*q:Math.min(m,.45+(m-.45)*q)};
const bounceCap=()=>deep()?Math.round(44+40*q):eco()?8:lite?Math.round(7+15*q):Math.round(12+36*Math.min(1,q*1.6));
function govern(dt){
 if(dt>=.099){if(++slow>2){q*=.5;slow=0;pace.d=[]}return}slow=0;
 pace.d.push(dt);if(pace.d.length<24)return;
 const m=pace.d.sort((a,b)=>a-b)[12],goal=pace.base*1.28;pace.d=[];
 if(m>goal){ // zu langsam: Pixel und Spiegelungen zurücknehmen
  if(pace.raised)pace.wait=Math.min(60,pace.wait*2);pace.raised=false;pace.good=0;
  // Bildabstand ändert sich trotz weniger Arbeit nicht: Das Gerät selbst begrenzt (Stromsparmodus, 30 Hz)
  pace.stuck=pace.prev&&Math.abs(m-pace.prev)<.0012&&m>.030&&m<.036?pace.stuck+1:0;
  if(pace.stuck>=3){pace.base=m;pace.stuck=0;q=Math.min(1,q+.3)}
  else q=Math.max(0,q*Math.max(.7,Math.min(.94,Math.sqrt(goal/m)))-.015);
  if(!lite&&quality==='auto'&&q<.06&&m>.030&&++pace.low>3)setLite(true)}
 else{pace.low=0;if(++pace.good>=pace.wait&&q<1){q=Math.min(1,q+.07);pace.good=0;pace.raised=true}else if(pace.good>3)pace.raised=false}
 pace.prev=m}
function setLite(v){if(lite===v)return;lite=v;q=v?.35:.5;Object.assign(pace,{d:[],good:0,wait:4,raised:false,stuck:0,prev:0,low:0});roomKey='';dirty=true}
// ── 4f: Neustart, falls die Grafik aussteigt ───────────────────────
// Ansehen bleibt erhalten; nur Körper und rechenintensive Werte werden entschärft.
function restart(why){
 Object.assign(S,{fam:'johnson',idx:14,bounce:Math.min(S.bounce,9),fmode:0,dist:4.4,eye:1.65,az:.35,pitch:0});
 try{localStorage.setItem(STORE,JSON.stringify(snapshot()));if(why)localStorage.setItem(STORE+'-grund',why)}catch(e){}
 location.reload()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();const why=solid?solid.name:'';
 $('err').hidden=false;$('err').textContent='Die Grafik war überlastet und wird neu gestartet …';setTimeout(()=>restart(why),900)});
// Wellenformen der oszillierenden Richtung (t in Schwingungen, Ergebnis -1…1)
function waveAt(k,t){const x=t-Math.floor(t),smooth=a=>a*a*(3-2*a);
 if(k===1)return 1-4*Math.abs(x-.5);
 if(k===2)return 2*x-1;
 if(k===3)return Math.max(-1,Math.min(1,Math.sin(2*Math.PI*x)*5));
 if(k===4)return x<.4?2*smooth(x/.4)-1:1-2*smooth((x-.4)/.6);
 if(k===5){const i=Math.floor(t),r=n=>{const v=Math.sin(n*127.1)*43758.5453;return 2*(v-Math.floor(v))-1};return r(i)+(r(i+1)-r(i))*smooth(x)}
 return Math.sin(2*Math.PI*x)}
// Bild der Wellenform: zwei Schwingungen, der Punkt zeigt die Gegenwart
function drawWave(){const e=$('waveCv');if($('pLight').hidden||!e.offsetParent)return;const g=e.getContext('2d'),w=e.width,h=e.height,
 base=Math.floor(osc/2)*2,y=t=>h/2-waveAt(S.wave,t)*(h/2-6);
 g.clearRect(0,0,w,h);g.strokeStyle='#e8a765';g.lineWidth=2;g.beginPath();
 for(let x=0;x<=w;x++){const t=base+x/w*2;x?g.lineTo(x,y(t)):g.moveTo(x,y(t))}g.stroke();
 g.fillStyle='#fff';g.beginPath();g.arc((osc-base)/2*w,y(osc),4,0,7);g.fill()}
function loop(now){requestAnimationFrame(loop);if(lite&&now-last<(eco()?30:10))return; // 120-Hz-Handys: 60 Bilder genügen und halten das Gerät kühl
 const dt=Math.min(.1,(now-last)/1000||.016);
 const animLight=S.col===2||S.col===4||S.col===7||(S.col>=3&&S.speed>0);
 // Meer, Flammen und wandelndes Licht sind immer in Bewegung
 steer(dt);moonFrame(dt);Mod.step(dt);Fx.step(time);const moving=Mod.active()||Fx.on()&&!flight||Chain.flying||Pick.moving()||S.ambosc||mood[9]>.01||Math.abs(glow-Math.pow(2,S.ambl/100))>.01||bugsOn()&&!flight||S.osc||!!outside||depthNow<60||coasting()||S.fmode||anim||(flight||peopleOn()||S.scene||mood[0]>.05||S.amb==='wandel')||animLight;
 if(!moving&&!dirty&&(still+=dt)>.25&&sharp){last=now;return}
 last=now;time+=dt;stepT=dt;beat=(beat+dt*S.bpm/60)%4800;ambience(dt);if(S.dir)flow=(flow+dt*S.speed*1.5*S.dir)%1000;else{osc=(osc+dt*S.speed*.25)%1000;flow=1.25*waveAt(S.wave,osc);drawWave()}rattle=(rattle+dt*S.speed*9)%10000;
 if(peopleOn()&&!flight)People.update(dt,rad+1,Math.min(half()-.4,13));
 if(dirty)still=0;
 const wantSharp=!moving&&!dirty&&still>.25;
 if(moving||dirty)govern(dt);cap=wantSharp?(deep()?128:48):bounceCap();
 // Leinwand nur bei spürbarem Unterschied neu anlegen
 let d=wantSharp?Math.min(deep()?1.1:lite?1.8:2.5,window.devicePixelRatio||1):density();
 d=Math.min(d,Math.sqrt((lite?1.3e6:2.4e6)/Math.max(1,cv.clientWidth*cv.clientHeight)));
 const w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(Math.abs(cv.width/w-1)>.045||Math.abs(cv.width/cv.height-w/h)>.01||(wantSharp&&cv.width!==w)){cv.width=w;cv.height=h}
 const fr=frameState(dt);render(fr.cam,fr.inside,fr.open);dirty=false;sharp=wantSharp}
