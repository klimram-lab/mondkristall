// ═══ BEREICH 2: SHADER (Optik) ══════════════════════════════════════
const HEAD=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec3 uCam; uniform mat3 uBas; uniform vec2 uTan; uniform vec2 uRes;
uniform vec3 uC; uniform float uRad; uniform float uTime;
uniform vec3 uAmbKey, uAmbFill; uniform float uPedR; uniform vec2 uRoom; uniform vec4 uMood; uniform float uVoid;
const float NEARZ=.001, FARZ=900.;
float depthOf(float z){return clamp(log(max(z,NEARZ)/NEARZ)/log(FARZ/NEARZ),0.,1.);}
vec3 rayDir(){vec2 n=gl_FragCoord.xy/uRes*2.-1.;return normalize(uBas*vec3(n*uTan,1.));}
`;

const LEDCOL=`
uniform int uColMode; uniform float uHue; uniform float uDash, uFlow, uRattle; uniform int uRule; uniform float uSpiral, uTwist;
vec3 hsv(float h){return clamp(abs(fract(h+vec3(0,2./3.,1./3.))*6.-3.)-1.,0.,1.);}
uniform int uPal;
vec3 poly6(float t,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e,vec3 f,vec3 g){return a+t*(b+t*(c+t*(d+t*(e+t*(f+t*g)))));}
// Farbverläufe: Spektrum, OKLCH, Turbo (Google), Viridis, Inferno, Glühfarben, Druckfarben, Pastell
vec3 pal(float h){
 if(uPal==0)return hsv(h);
 float x=1.-abs(2.*fract(h)-1.);vec3 c;
 if(uPal==1){float a=.15*cos(6.2831853*h),b=.15*sin(6.2831853*h);
   vec3 l=vec3(.75)+a*vec3(.39633778,-.10556135,-.08948418)+b*vec3(.21580376,-.06385417,-1.29148555);l=l*l*l;
   return clamp(mat3(4.0767417,-1.268438,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*l,0.,1.);}
 if(uPal==2){vec4 v4=vec4(1,x,x*x,x*x*x);vec2 v2=v4.zw*v4.z;
   c=vec3(dot(v4,vec4(.13572138,4.6153926,-42.66032258,132.13108234))+dot(v2,vec2(-152.94239396,59.28637943)),
          dot(v4,vec4(.09140261,2.19418839,4.84296658,-14.18503333))+dot(v2,vec2(4.27729857,2.82956604)),
          dot(v4,vec4(.1066733,12.64194608,-60.58204836,110.36276771))+dot(v2,vec2(-89.90310912,27.34824973)));}
 else if(uPal==3)c=poly6(x,vec3(.2777273,.0054073,.3340998),vec3(.105093,1.4046135,1.3845902),vec3(-.3308618,.2148476,.0950952),vec3(-4.6342305,-5.799101,-19.332441),vec3(6.2282699,14.179933,56.690553),vec3(4.776385,-13.745145,-65.353033),vec3(-5.4354559,4.6458526,26.312435));
 else if(uPal==4)c=poly6(.25+.75*x,vec3(.0002189,.001651,-.0194809),vec3(.1065134,.5639564,3.9327124),vec3(11.602493,-3.972854,-15.942394),vec3(-41.703996,17.436399,44.354145),vec3(77.162936,-33.402359,-81.807309),vec3(-71.319428,32.626064,73.20952),vec3(25.131126,-12.242669,-23.070325));
 else if(uPal==5)c=x<.4?mix(vec3(1,.35,.05),vec3(1,.68,.35),x/.4):x<.7?mix(vec3(1,.68,.35),vec3(1,.96,.92),(x-.4)/.3):mix(vec3(1,.96,.92),vec3(.62,.75,1),(x-.7)/.3);
 else if(uPal==6){float k=fract(h)*3.;vec3 a=vec3(0,.68,.94),b=vec3(.93,0,.55),d=vec3(1,.92,0);
   c=k<1.?mix(a,b,smoothstep(.6,1.,k)):k<2.?mix(b,d,smoothstep(.6,1.,k-1.)):mix(d,a,smoothstep(.6,1.,k-2.));}
 else c=mix(vec3(1),hsv(h),.45);
 return pow(clamp(c,0.,1.),vec3(2.2));}
vec3 ledBase(vec3 q){
 if(uColMode==2||uColMode==4||uColMode==6)return mix(vec3(1),pal(q.y*.35+q.x*.15+uTime*.04),.92);
 if(uColMode==1)return mix(vec3(1),hsv(uHue),.92);
 if(uColMode==0)return mix(vec3(1.,.93,.90),vec3(.93,.97,1.),.5+.5*sin(q.x*2.3+q.z*1.7));
 return vec3(1);}
vec3 ledRoom(){return uColMode==1?mix(vec3(1),hsv(uHue),.7)*.8:vec3(.75,.8,.85);}
`;

// ── 2b: Spiegelinneres (Strahlverfolgung im konvexen Körper) ───────
const INNER=`
uniform sampler2D uFace,uEdge,uGuess;
uniform vec3 uBend; uniform int uMark, uWall; uniform ivec2 uEnd; uniform vec4 uM0, uM1; uniform int uCell; uniform float uSpan;
// Strecke: jede Fuge j hat ihre eigene Spiegelebene (abwechselnd auf Endfläche 0 und 1), Muster wiederholt sich
uniform vec4 uJ[48]; uniform ivec2 uGate;
vec4 joint(int j){return uJ[j-48*int(floor(float(j)/48.))];} uniform float uTint; uniform float uW,uB,uPix,uRefl,uBright,uGlow; uniform int uBounce; uniform float uCut;
vec4 tx(sampler2D s,int i){return texelFetch(s,ivec2(i&1023,i>>10),0);}
// Krümmung: Die Flächen bleiben, wo sie sind, nur gespiegelt wird minimal gekippt. Gegenüber liegende
// Spiegel sind dadurch nicht mehr parallel. Würde der Strahl hinausführen, gilt die gerade Spiegelung.
vec3 bounceDir(vec3 v,vec3 n){vec3 w=reflect(v,normalize(n+uBend));return dot(w,n)<-1e-4?w:reflect(v,n);}
// Tunnel: je mehr Seiten die Fläche hat, desto satter die Farbe (0 bei Dreiecken und ohne Gegenfläche)
vec3 markCol(float s){return mix(vec3(.35),vec3(.0,1.,.55),s);}
// Deckende Tunnelwände: Nur die beiden Endspiegel uM0 und uM1 spiegeln, alles andere ist Wand. Für eine Kurve
// sind sie wirklich gegeneinander gekippt (Keil), die Zelle liegt dabei ganz im Körper. Die Farbe folgt der
// fortlaufenden Nummer des Abteils; bei Winkel 180°/m schließt sich der Ring nach 2m Abteilen exakt.
vec3 wallCol(float s,vec3 v,vec3 n,float side){
 vec3 c=uWall>=2?pow(hsv(s/uSpan),vec3(2.2)):markCol(side);
 return c*(.10+.16*abs(dot(v,n))+.12*max(dot(n,vec3(.33,.79,.52)),0.));}
int guess(vec3 d){vec3 a=abs(d);int s;vec2 uv;
 if(a.x>=a.y&&a.x>=a.z){s=d.x>0.?0:1;uv=d.yz/a.x;}else if(a.y>=a.z){s=d.y>0.?2:3;uv=d.xz/a.y;}else{s=d.z>0.?4:5;uv=d.xy/a.z;}
 ivec2 p=ivec2(clamp((uv*.5+.5)*64.,0.,63.));return int(texelFetch(uGuess,ivec2(s*64+p.x,p.y),0).r+.5);}
// Gang zur Fläche, deren Kegel (vom Zentrum) q enthält
int walk(vec3 q,int f){
 for(int it=0;it<24;it++){vec4 h=tx(uFace,f*2+1);int e0=int(h.x),n=int(h.y);float worst=-1e-6;float nxt=-1.;
  for(int j=0;j<n;j++){vec4 c=tx(uEdge,(e0+j)*5);float s=dot(c.xyz,q);if(s<worst){worst=s;nxt=c.w;}}
  if(nxt<0.)return f;f=int(nxt);}
 return f;}
float edgeDist(vec3 q,int f,out int edge){vec4 h=tx(uFace,f*2+1);int e0=int(h.x),n=int(h.y);float m=9.;edge=e0;
 for(int j=0;j<n;j++){vec4 e=tx(uEdge,(e0+j)*5+1);float d=dot(e.xyz,q)-e.w;if(d<m){m=d;edge=e0+j;}}return m;} // mit Vorzeichen: negativ außerhalb der Fläche
// Strichlierung. uRule 0: je halbe Kante ganze Perioden. Sonst: Bogenlänge entlang geschlossener
// Wege über die Knoten. Die Spirale verschiebt die Phase um ganze Umläufe um die Hochachse.
float dashOne(float ph,float w,vec3 seed){
 if(uColMode==8){float x=ph*2.,n=floor(x),f=x-n,a=.38196601;
   // Fibonacci-Wort: lange und kurze Striche, die sich nie wiederholen
   float shortOne=floor((n+2.)*a)-floor((n+1.)*a),len=shortOne>.5?.26:.78;
   float on=clamp(min(f-.08,.08+len-f)/max(w*2.,1e-5)+.5,0.,1.);
   return mix(on,.55,clamp(w*2.5-.6,0.,1.));}
 if(uColMode==5){float cell=floor(ph*2.),step_=floor(uRattle+fract(cell*.37));
   float r=fract(sin(cell*12.9898+step_*78.233+dot(seed,vec3(3.1,5.7,9.2))*.13)*43758.5453);
   return mix(r*r*1.8,.6,clamp(w*2.-.5,0.,1.));}
 float on=clamp((abs(fract(ph)-.5)-.25)/max(w,1e-5)+.5,0.,1.);
 return mix(on,.5,clamp(w*2.5-.6,0.,1.));}
// Färbt einen Strichabschnitt. 6: weiß und Regenbogen im Wechsel.
// 7: heller Regenbogen läuft vorwärts, dunkler rückwärts.
vec3 strip(float ph,float w,vec3 seed,vec3 col,float hue){
 if(uColMode==7){float A=dashOne(ph-uFlow,w,seed),B=dashOne(ph+uFlow+.5,w,seed);
  vec3 a=mix(vec3(1),pal(hue+ph*.09-uTime*.06),.85),b=pal(hue+.5+ph*.09+uTime*.06)*.22;
  return mix(b*B,a,A);}
 float on=dashOne(ph-uFlow,w,seed);
 if(uColMode==6)return mix(col,vec3(1),on);
 if(uColMode==8)return pal(fract(floor((ph-uFlow)*2.)*.61803399))*on;
 return col*on;}
vec3 dashes(vec3 q,int edge,float fp){
 if(uColMode<3)return ledBase(q);
 vec4 t=tx(uEdge,edge*5+2);float len=length(t.xyz),u=dot(t.xyz,q)-t.w;
 float spiral=uSpiral*atan(q.z,q.x)/6.2831853+(uSpiral>0.?q.y*uTwist:0.);
 float sw=uSpiral>0.?uSpiral*.16+abs(uTwist):0.;
 if(uRule==0){float k=max(1.,floor(uRad/len/(2.*uDash)+.5));
   return strip(abs(u)*k+spiral,fp*(len*k+sw),t.xyz,ledBase(q),q.y*.35+q.x*.15);}
 vec4 a=tx(uEdge,edge*5+3),h=tx(uEdge,edge*5+4);
 bool own=uColMode==4||uColMode==6;
 vec3 ca=own?mix(vec3(1),pal(h.x+uTime*.02),.92):ledBase(q);
 vec3 A=strip(a.x+a.y*u+spiral,fp*(len*abs(a.y)+sw),t.xyz,ca,h.x);
 if(h.z<.5)return A;
 vec3 cb=own?mix(vec3(1),pal(h.y+uTime*.02),.92):ledBase(q);
 vec3 B=strip(a.z+a.w*u+spiral+.25,fp*(len*abs(a.w)+sw),t.xyz+1.,cb,h.y);
 if(uColMode>=6)return (A+B)*.5;
 // zwei Wege auf derselben Kante: hell, wo genau einer leuchtet
 return A*(1.-min(max(B.r,max(B.g,B.b)),1.)*.85)+B*(1.-min(max(A.r,max(A.g,A.b)),1.)*.85);}
// ── Mond und Faden (siehe moon.js). uEcho = Sekunden je Längeneinheit Lichtweg ──
uniform sampler2D uPose,uKnot; uniform int uMoon,uLast; uniform ivec2 uThread; uniform float uNow,uEcho,uDepth,uKeepLit,uVeil,uCall;
uniform float ORB;
vec3 hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// Krater: Rückgabe xyz = Neigung der Oberfläche, w = Helligkeit
vec4 craters(vec3 b,float f){vec3 p=b*f+17.,i=floor(p);vec4 s=vec4(0);
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 c=i+vec3(x,y,z),h=hash3(c),o=p-(c+h);
  float r=.18+.42*h.x*h.y,d=length(o)/r;if(d>1.5)continue;
  s+=vec4(o/r*(d<1.?.85:-1.1*(1.5-d)),d<1.?-.10:.16*(1.5-d));}
 return s;}
// kiesiger Vollmond; b = Richtung im eigenen Körper des Mondes, dadurch kehren sich die Krater beim Spiegeln um
// Der Stern gehört zum Gitter: Durch Gitterflächen bleibt er stehen, jede andere Fläche spiegelt ihn mit.
// Beide Richtungen sind im Bezugssystem der Kamerazelle angegeben.
uniform vec3 uStar,uAim; uniform vec3 uNext; uniform float uArc,uWon,uRing; uniform int uLinkF[4];
uniform sampler2D uWorld; uniform int uGrid; uniform mat3 uTurn; uniform vec3 uShiftW; uniform float uAwake,uSoft,uFlash,uSheet; uniform vec4 uLink[4]; uniform ivec2 uLine;
const float DIM=.15;
// Beim Anhalten erwachen die Spiegel, die nächsten zuerst
float awake(float L){return 1.-smoothstep(uAwake-1.5,uAwake,L);}
vec3 star(vec3 v,vec3 e){float c=dot(v,e),a=acos(clamp(c,-1.,1.));
 return vec3(1.,.93,.78)*(5.*smoothstep(.030,.022,a)+.55*exp(-a/.05)+.04*exp(-a/.28));}
// Platz, an den der Stern gehört: ein dünner Ring; steht der Stern darin, geht ein Strahlenkranz auf
vec3 ring(vec3 v){float a=acos(clamp(dot(v,uAim),-1.,1.)),w=max(.0022,uPix*1.6);
 return vec3(.75,.85,1.)*.55*smoothstep(w*2.,w,abs(a-.062))+uWon*vec3(1.,.85,.6)*(.10*exp(-a/.22)+.5*smoothstep(.03,.0,abs(a-.062)));}
// Hilfe: Der Bogen läuft vom Ring über die Sonne hinaus bis zur Mitte des gesuchten Spiegels
vec3 arc(vec3 v){vec3 k=cross(uAim,uStar);float l=length(k);if(l<1e-3)return vec3(0);k/=l;
 float x=atan(dot(v,cross(k,uAim)),dot(v,uAim)),th=acos(clamp(dot(uAim,uStar),-1.,1.)),end=1.5707963+th*.5,d=abs(asin(clamp(dot(v,k),-1.,1.))),w=max(.0018,uPix*1.4);
 if(x<.066||x>end||abs(x-th)<.05)return vec3(0);
 float dash=x<th?1.:smoothstep(.35,.45,abs(fract(x*14.-uTime*.8)-.5)*2.);
 return vec3(1.,.82,.45)*.6*dash*smoothstep(w*2.,w,d);}
vec3 moonSkin(vec3 b,vec3 n,vec3 v,mat3 B,float glow,float px,vec3 l){
 float sea=0.;sea+=smoothstep(.55,.32,length(b-normalize(vec3(-.55,.45,.6))));sea+=smoothstep(.42,.25,length(b-normalize(vec3(-.1,.62,.7))));
 sea+=smoothstep(.36,.2,length(b-normalize(vec3(.42,.25,.85))));sea+=smoothstep(.6,.3,length(b-normalize(vec3(.3,.5,-.8))));sea+=smoothstep(.4,.2,length(b-normalize(vec3(-.8,-.3,-.4))));
 float ray=smoothstep(.16,.03,length(b-normalize(vec3(.35,-.72,.55))));float alb=.86-.42*min(sea,1.)+.35*ray;vec3 g=vec3(0);
 if(px<.25){vec4 a=craters(b,3.2),c=craters(b,8.5);g=a.xyz*.55+c.xyz*.35*smoothstep(.25,.08,px);alb+=a.w+c.w;}
 vec3 m=normalize(n+B*g);float lit=pow(max(dot(m,l),0.),.75)*smoothstep(-.08,.12,dot(n,l))+.05,rim=pow(1.-max(dot(n,-v),0.),2.5);
 alb*=mix(.16,1.1,smoothstep(-.10,.10,b.z));vec3 warm=vec3(1.,.90,.74)*alb*lit*mix(.6,1.25,glow)*(1.+uWon);return warm+vec3(.55,.70,1.)*rim*.10;}
vec4 poseAt(float t){float k=min(t*30.,float(uLast)+.999);int i=int(floor(k));return mix(texelFetch(uPose,ivec2(i&1023,0),0),texelFetch(uPose,ivec2((i+1)&1023,0),0),fract(k));}
void moonHit(mat3 Q,vec3 lt,vec3 p,vec3 v,float t,float len,bool first,inout vec3 col,inout vec3 thr){
 float s=t*.5,tm;vec4 O;
 for(int k=0;k<3;k++){tm=uNow-(len+s)*uEcho;if(tm<0.||tm*30.<float(uLast-1020))return;O=poseAt(tm);s=dot(O.xyz-p,v);}
 float L=len+s;if(s<-ORB||s>t+ORB)return;
 float near=first?smoothstep(.08,.24,L):smoothstep(.14,.32,L)*smoothstep(uVeil-.5,uVeil+.6,L);if(near<=0.)return;
 if(!first&&L<1.7)O.w=mix(O.w,1.7,uCall);
 vec3 q=p+v*s-O.xyz;float d=length(q),fp=max(L,.01)*uPix/.7,R=max(ORB,fp*.7),part=ORB/R;part*=part;
 if(s>0.&&s<t)col+=thr*vec3(1.,.86,.62)*O.w*near*.10*(.1+.45*(1.-dot(v,lt)))*exp(-max(d-ORB,0.)/(ORB*.55))*part;
 float a=clamp((R-d)/fp+.5,0.,1.)*part*near;if(a<=0.)return;
 float h=sqrt(max(ORB*ORB-d*d,0.));if(s-h>t||s-h<0.)return;
 vec3 n=normalize(q-v*h);int i=int(floor(tm*30.))&1023;vec3 r=texelFetch(uPose,ivec2(i,1),0).xyz;vec4 u=texelFetch(uPose,ivec2(i,2),0);
 mat3 B=mat3(r,u.xyz,cross(r,u.xyz)*u.w);
 mat3 W=uTurn*Q;B=transpose(W)*B; // Krater liegen in der aufgefalteten Welt fest
 col+=thr*a*moonSkin(n*B,n,v,B,O.w,fp/ORB,lt)*1.5;thr*=1.-a;}
// Faden: heller Kopf, der zu roter Glut abkühlt und nie ganz erlischt
vec3 thread(vec3 p,vec3 v,float t,float len){
 float best=0.,age=0.;vec4 A=texelFetch(uKnot,ivec2((uThread.x-1)&1023,(uThread.x-1)>>10),0);
 for(int i=uThread.x;i<uThread.y;i++){vec4 Z=texelFetch(uKnot,ivec2(i&1023,i>>10),0);vec4 A0=A;A=Z;if(Z.w<0.)continue;
  vec3 D=Z.xyz-A0.xyz,r=p-A0.xyz,n=cross(v,D);float m=dot(n,r);if(m*m>.0036*dot(n,n))continue;
  float e=max(dot(D,D),1e-12),f=dot(D,r),c=dot(v,r),b=dot(v,D),q=e-b*b;
  float s=q>1e-9?clamp((b*f-c*e)/q,0.,t):0.,u=clamp((b*s+f)/e,0.,1.);s=clamp(b*u-c,0.,t);
  float d=length(r+v*s-D*u);if(d>.06)continue;
  float L=len+s,g=uNow-L*uEcho-(mix(abs(A0.w),Z.w,u)-1.);if(g<0.)continue;
  float w=max(.0028,L*uPix*.8),x=clamp(1.5-d/w,0.,1.)*(.0028/w)*smoothstep(.03,.12,L)+.085*(exp(-d/.014)-.0138)*smoothstep(.1,.55,L);
  if(uThread.x>1)x*=min(float(i-uThread.x+1)/8.,1.); // ältestes sichtbares Stück klingt aus
  x*=(uKeepLit+(1.-uKeepLit)*exp(-g/9.)+1.4*exp(-g/.35))*smoothstep(0.,.05,g);
  if(x>best){best=x;age=g;}}
 vec3 hot=vec3(1.,.80,.50),ember=vec3(1.,.13,.045);return mix(ember,hot,exp(-age/5.))*best*2.2;}
// Der eigene Faden, aufgefaltet: Der Strahl bleibt dort gerade, deshalb genügt ein einziger Vergleich ohne Spiegelbilder.
// Bis zum ersten Dreieck (L1) gilt das eigene Blatt, danach bis L2 das Blatt hinter diesem Dreieck, falls der Faden hindurchführt.
vec3 lone(vec3 p,vec3 v,float L1,float link,float L2){
 float best=0.,age=0.;vec4 A=texelFetch(uWorld,ivec2((uLine.x-1)&1023,(uLine.x-1)>>10),0);
 for(int i=uLine.x;i<uLine.y;i++){vec4 Z=texelFetch(uWorld,ivec2(i&1023,i>>10),0),A0=A;A=Z;
  float lo=0.,hi=L1;if(Z.w!=uSheet){if(link<0.||Z.w!=link)continue;lo=L1;hi=L2;}
  vec3 D=Z.xyz-A0.xyz,r=p-A0.xyz,n=cross(v,D);float m=dot(n,r);if(m*m>.09*dot(n,n))continue;
  float e=max(dot(D,D),1e-12),f=dot(D,r),c=dot(v,r),b=dot(v,D),q=e-b*b;
  float s=q>1e-9?clamp((b*f-c*e)/q,lo,hi):lo,u=clamp((b*s+f)/e,0.,1.);s=clamp(b*u-c,lo,hi);
  float d=length(r+v*s-D*u),w=max(.0034,s*uPix*1.1),g=.012+s*.006;if(d>g*5.)continue;
  float x=(clamp(1.5-d/w,0.,1.)*max(.0034/w,.35)*smoothstep(.12,.6,s)+.11*(exp(-d/g)-.0067)*smoothstep(.2,.9,s))*exp(-s*.05);
  if(x>best){best=x;age=uNow+1.-abs(texelFetch(uKnot,ivec2(i&1023,i>>10),0).w);}}
 return mix(vec3(1.,.20,.06),vec3(1.,.80,.50),exp(-age/9.))*best*2.4;}
// Durchsicht: Wo der Strahl zum ersten Mal auf eine Wand trifft, liegt dahinter die Welt. Er merkt sich die Stelle,
// der Aufrufer rechnet die Welt dort und legt sie nur in die Schwärze zwischen den Linien.
uniform float uClear; bool gSee=false; vec3 gSeeP,gSeeD;
// Angedockte Kristalle: je Teil ein Flächenbereich; wo zwei sich berühren, geht der Strahl ungespiegelt durchs Tor
uniform int uParts,uStartPart; uniform ivec2 uPart[24]; int gPart=0;
uniform int uDark; uniform ivec2 uTimeF; // schwarze Kristalle (ein Bit je Teil), Zeit-Tor von beiden Seiten
uniform int uPainted; uniform vec3 uPaint[24];
// Zugedeckte Flächen: dort endet das Licht, dunkel oder in einer eigenen Farbe je Richtung
uniform int uShutOn,uShutLook; uniform highp uint uShut[8];
// „Fenster öffnen“: zugedeckt ist Wand, aufgedeckt ist Glas zur Umgebung, das nur leise spiegelt
uniform int uWin; bool gWin=false; vec3 gWinP,gWinD,gWinW=vec3(0);
bool shutFace(int f){return uShutOn>0&&f<256&&(uShut[f>>5]&(1u<<uint(f&31)))!=0u;}
vec3 shutColor(vec3 n,vec3 v){return uShutLook==1?(vec3(.10,.085,.11)+.075*n)*(.45+.75*abs(dot(v,n))):vec3(.0035,.003,.004)*(1.+abs(dot(v,n)));}
// Nabelschnur im aufgeklappten Raum: dort ist jeder Sehstrahl eine Gerade, die Schnur liegt genau einmal da
uniform int uCordN; uniform vec3 uCord[64],uCordO; uniform mat3 uCordM;
vec3 cord(vec3 o,vec3 d,float far){float best=0.,home=0.;
 for(int i=0;i+1<uCordN;i++){vec3 a=uCord[i],e=uCord[i+1]-a,r=o-a;float ee=dot(e,e),b=dot(d,e),c=dot(d,r),f=dot(e,r),q=ee-b*b;if(ee<1e-8)continue;
  float s=q>1e-9?clamp((b*f-c*ee)/q,0.,far):0.,u=clamp((b*s+f)/ee,0.,1.);s=clamp(b*u-c,0.,far);
  float dist=length(r+d*s-e*u),w=max(.006,s*uPix*1.2);
  if(s>.12)best=max(best,(smoothstep(w*1.7,w*.4,dist)+.16*exp(-dist/(w*2.5)))*exp(-s*.045)*smoothstep(.12,.5,s));}
 vec3 h=uCord[0]-o;float s=dot(h,d);if(s>.2&&s<far)home=exp(-length(h-d*s)/max(.035,s*uPix*4.))*exp(-s*.02);
 return vec3(.95,.012,.006)*best*1.1+vec3(1.,.72,.35)*home*1.6;}
// Zeit-Tor: eine halb durchsichtige rote Wand mit schwarz-weiß gestricheltem Rahmen
vec4 torWand(vec3 q,float e,float w){if(e<w*8.)return vec4(vec3(step(.5,fract(dot(q,vec3(1.,.73,1.31))*9.))*.95),.94);return vec4(.80,.015,.03,.24);}
bool isTor(int f){return uParts>0&&(f==uTimeF.x||f==uTimeF.y);}
void enterPart(int f){for(int k=0;k<uParts;k++)if(f>=uPart[k].x&&f<uPart[k].x+uPart[k].y)gPart=k;}
vec3 traceInner(vec3 p,vec3 v,float len){
 vec3 col=vec3(0),thr=vec3(1);vec3 p0=p,v0=v,gc=vec3(0),es=uStar;mat3 Q=mat3(1.);float L1=1e3,L2=1e3,link=-1.,lead=1.;int tris=0;bool fresh=true;
 if(uGrid>0){lead=mix(DIM,1.,uSoft);thr*=lead;}
 int cell=uCell;bool gated=false;
 for(int b=0;b<uBounce;b++){
  float t;vec3 q;int f;vec4 pl;
  if(uParts>0){t=1e9;f=uPart[gPart].x;for(int i=uPart[gPart].x;i<uPart[gPart].x+uPart[gPart].y;i++){vec4 h=tx(uFace,i*2);float den=dot(h.xyz,v);if(den>1e-6){float x=max((h.w-dot(h.xyz,p))/den,0.);if(x<t){t=x;f=i;}}}q=p+v*t;}
  else{float pv=dot(p,v);t=-pv+sqrt(max(pv*pv-dot(p,p)+1.0001,0.));q=p+v*t;f=walk(q,guess(q));
  for(int k=0;k<12;k++){pl=tx(uFace,f*2);float den=dot(pl.xyz,v);if(den<=1e-7)break;
   t=(pl.w-dot(pl.xyz,p))/den;q=p+v*t;int g=walk(q,f);if(g==f)break;f=g;}}
  pl=tx(uFace,f*2);bool mir=false;
  vec4 M0=uM0,M1=uM1;if(uWall==3){M0=joint(cell+(cell&1));M1=joint(cell+1-(cell&1));}
  if(uWall>0){float d0=dot(M0.xyz,v),d1=dot(M1.xyz,v);
   if(d0>1e-7){float t2=max((M0.w-dot(M0.xyz,p))/d0,0.);if(t2<=t+1e-5){t=t2;f=uEnd.x;pl=M0;mir=true;}}
   if(d1>1e-7){float t2=max((M1.w-dot(M1.xyz,p))/d1,0.);if(t2<=t+1e-5){t=t2;f=uEnd.y;pl=M1;mir=true;}}
   q=p+v*t;}
  if(uMoon>0){float aw=awake(len);if(aw>0.&&uThread.y>uThread.x&&max(thr.r,max(thr.g,thr.b))>uCut*4.)col+=thr*aw*thread(p,v,t,len);if(b>0||uEcho==0.)moonHit(Q,es*Q,p,v,t,len,uEcho==0.,col,thr);}
  len+=t;
  int edge;float e=edgeDist(q,f,edge);e=mir?abs(e):max(e,0.); // der gekippte Spiegel ragt über die Fläche hinaus
  float fp=len*uPix/max(abs(dot(v,pl.xyz)),.25);
  float we=max(uW,fp*.55),part=uW/we;
  float cov=clamp((we-e)/max(fp,1e-6)+.5,0.,1.);
  vec3 lc=dashes(q,edge,fp);
  float mk=uMark>0?tx(uFace,f*2+1).z:0.;
  if(mk>0.){lc=mix(lc,markCol(mk)*max(lc.r,max(lc.g,lc.b))*1.3,mk);col+=thr*markCol(mk)*mk*.022;}
  // Kristallfarbe: Licht und Glas des Kristalls, in dem der Strahl gerade läuft
  if(uPainted>0){vec3 pc=uPaint[gPart];if(pc.x+pc.y+pc.z<2.99){lc=mix(lc,pc*max(lc.r,max(lc.g,lc.b))*1.15,.9);col+=thr*pc*.011;thr*=mix(vec3(1),pc,.10);}}
  col+=thr*lc*uBright*(cov*part+uGlow*.16*exp(-e/(uW*3.+.004+max(uGlow-1.,0.)*.011)));
  if(isTor(f)){vec4 T=torWand(q,e,uW);if(b>0&&T.r<.85&&e>=uW*8.)T.a=.07;col+=thr*T.rgb*T.a;thr*=1.-T.a;}
  if(uParts>0){float w=tx(uFace,f*2+1).w;if(w<-.5){gPart=int(-w+.5)-1;thr*=1.-cov*part;p=q;continue;}} // Tor
  if((uDark&(1<<gPart))!=0){col+=thr*vec3(.004,.0035,.005)*(1.-cov*part);break;} // schwarzer Kristall: nichts spiegelt
  if(shutFace(f)){col+=thr*shutColor(pl.xyz,v)*(1.-cov*part);break;}
  if(uWin>0){float fr=.06+.55*pow(1.-abs(dot(v,pl.xyz)),4.);
   if(!gWin){gWin=true;gWinP=q;gWinD=v;gWinW=thr*(1.-fr)*(1.-cov*part);}
   thr*=fr;}
  if(uGrid>0){
   // Hilfe: Die gesuchte Fläche der eigenen Zelle leuchtet, mit hellem Rahmen
   if(tris==0&&tx(uFace,f*2+1).w<.5&&abs(dot(Q*pl.xyz,uNext))>.9999)col+=thr*vec3(1.,.62,.18)*(.07+.55*exp(-e/.035))*(.8+.2*sin(uTime*2.2))*exp(-max(len-1.6,0.)*2.5);
   if(fresh){col+=thr*star(v0,es)*(tris==0?1.:tris==1?4.:0.)*(1.-cov*part);fresh=false;}
   if(tx(uFace,f*2+1).w<.5){tris++;fresh=true; // kippende Fläche: ab hier das gekippte Gitter, stark gedämpft
    if(tris==1){L1=len;bool last=false;for(int k=0;k<4;k++)if(uLinkF[k]==f&&length(gc-uLink[k].xyz)<.05){link=uLink[k].w;last=k==0;}
     float dim=mix(DIM,1.,awake(len));thr*=last?mix(1.,dim,uSoft)/lead:dim;}
    else if(tris==2)L2=len;
    es=reflect(es,Q*pl.xyz);}}
  gc+=2.*pl.w*(Q*pl.xyz); // Ort der nächsten Zelle, aufgefaltet
  Q=Q*(mat3(1.)-2.*outerProduct(pl.xyz,pl.xyz));
  int odd=cell&1;
  if(uWall>0&&!mir){float a0=max(M0.w-dot(M0.xyz,q),0.),a1=max(M1.w-dot(M1.xyz,q),0.),x=a0/max(a0+a1,1e-6);
   col+=sqrt(thr)*wallCol(float(cell)+(odd==0?x:1.-x),v,pl.xyz,tx(uFace,f*2+1).z)*(1.-cov*part);break;}
  // Wegweiser nach dem Verlassen der Strecke: orange = hier durch, blau = Gegenrichtung
  if(!gated&&(f==uGate.x||f==uGate.y)){gated=true;col+=thr*(f==uGate.x?vec3(.75,.24,0.):vec3(0.,.08,.45));} // nur das erste Tor im Blick
  if(mir)cell+=(f==uEnd.y?1:-1)*(odd==0?1:-1);
  if(b==0&&uClear>0.){gSee=true;gSeeP=q;gSeeD=v;}
  // Verlust je Spiegelung, leicht grünlich-kühl (Glas + Metallschicht)
  thr*=(1.-cov*part)*uRefl*mix(vec3(.91,.985,.975),uTint>0.?vec3(1.,.90,.70):vec3(.70,.90,1.),abs(uTint));
  thr*=clamp(uDepth-float(b+1),0.,1.); // die Unendlichkeit lässt sich ausblenden, das Fernste zuerst
  if(max(thr.r,max(thr.g,thr.b))<uCut)break;
  v=bounceDir(v,pl.xyz);p=q;}
 if(uCordN>1)col+=cord(uCordM*p0+uCordO,uCordM*v0,len);
 if(uGrid>0){if(uLine.y>uLine.x)col+=lead*lone(uTurn*p0+uShiftW,uTurn*v0,L1,link,L2);col+=vec3(.5,.7,1.)*.008*uFlash;if(uRing>0.)col+=ring(v0);if(uArc>0.)col+=arc(v0);}
 return col;}
`;

// Film: weiche Lichter, Farbe bleibt bis in die Spitzen erhalten; feines Korn gegen Farbstufen
const FILM=`vec3 film(vec3 c){vec3 a=1.-exp(-c*1.12);float m=max(c.r,max(c.g,c.b));vec3 b=c/max(m,1e-5)*(1.-exp(-m*1.12));c=mix(a,b,.45);
 c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.16);
 return c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;}
`;
const TONE=`vec3 tone(vec3 c){c=mix(c,vec3(dot(c,vec3(.25,.6,.15)))*vec3(.92,1.,1.1),uMood.z*.45);c/=1.+max(c.r,max(c.g,c.b))*.2;c/=max(1.,max(c.r,max(c.g,c.b)));return pow(c,vec3(.4545));}
`;
const VS_FULL=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const VS_OBJ=`#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in float aF;
uniform vec3 uCam; uniform mat3 uBas; uniform vec2 uTan; uniform vec3 uC; uniform float uRad;uniform float uMir;
out vec3 vP; flat out int vF;
void main(){vP=aP;vF=int(aF+.5);vec3 w=uC+aP*uRad;if(uMir>.5)w.y=-w.y;vec3 r=(w-uCam)*uBas;const float n=.001,f=900.;
 gl_Position=vec4(r.x/uTan.x,r.y/uTan.y,((f+n)*r.z-2.*f*n)/(f-n),r.z);}`;

const SCN=(k,n,l)=>HEAD+'#define HASWORLD\nconst int uScene='+k+',MARCH='+n+';const bool LITE='+!!l+';\n';
const FS_ROOM=(k,l)=>SCN(k,l?(k===2?60:40):(k===2?104:64),l)+LEDCOL+INNER+ROOM+FILM+`out vec4 o;
void main(){vec3 d=rayDir();float t;vec3 c=roomColor(uCam,d,t);
 gl_FragDepth=depthOf(t*dot(d,uBas[2]));o=vec4(film(c),pow(clamp(gMir,0.,1.)*(1.-uVoid),.4545));}`;

// Raumbild in kleinerer Auflösung samt Tiefe auf den Schirm bringen
const FS_BLIT=`#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D uCol,uDep; uniform vec2 uRes; out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes;o=texture(uCol,u);gl_FragDepth=texture(uDep,u).r;}`;

const FS_OBJ=(k,l)=>SCN(k,30,l)+LEDCOL+INNER+ROOM+TONE+`uniform float uOpen,uSky; in vec3 vP; flat in int vF; out vec4 o;
void main(){
 vec3 cam=(uCam-uC)/uRad;vec3 v=normalize(vP-cam);vec4 pl=tx(uFace,vF*2);vec3 n=pl.xyz;
 int ed_;float e=max(edgeDist(vP,vF,ed_),0.);float len=length(vP-cam);float fp=len*uPix;
 vec3 wp=uC+vP*uRad,wr=reflect(v,n);float t;
 vec3 env;if(LITE)env=envLite(wr);else env=roomColor(wp,wr,t);
 // Gehäuse: mattschwarzes Profil mit Fase
 float bevel=smoothstep(uB*.16+fp,uB*.16-fp,abs(e-uB*.86));
 vec3 frame=vec3(.008,.007,.007)+uAmbKey*.012*max(n.y,0.)+env*(.01+.05*bevel);
 frame*=dot(uMood,vec4(1.,.7,.8,.12))*(1.-uVoid);
 float inFrame=smoothstep(uB+fp,uB-fp,e)*min(1.,uB/max(fp,1e-6))*(1.-uOpen);
 vec3 glass=vec3(0);
 if(inFrame<.999){float fr=.06+.94*pow(1.-abs(dot(v,n)),5.);
   fr=mix(fr,.06,uOpen);if(uParts>0)enterPart(vF);glass=shutFace(vF)?shutColor(n,v):traceInner(vP,v,len);
   // „Welt im Glas“: die Facetten werfen die Umgebung stärker zurück
   glass=glass*(1.-fr)*.92*(1.-uSky*.55)+env*(fr*.6+uSky*.8)*(1.-uOpen);}
 vec3 c=mix(glass,frame,inFrame);
 if(isTor(vF)){vec4 T=torWand(vP,e,uW);c=mix(c,T.rgb,T.a*(1.-uOpen));}
 float mk=uMark>0?tx(uFace,vF*2+1).z:0.;c+=markCol(mk)*mk*.06*(1.-inFrame)*(1.-uOpen); // Eingänge von außen erkennen
 gl_FragDepth=depthOf(dot(wp-uCam,uBas[2]));o=vec4(tone(c),1);}`;

// ── Insekten ── je Punkt ein Tier: 0 Biene, 1 Hummel, 2 Wespe, 3 Hornisse; jedes mit eigener Bahn und eigenem Wesen
const VS_SWARM=HEAD.replace(/vec3 rayDir.*\n/,'')+`out vec4 vK; flat out int vT;
float h(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
vec3 path(int i,int T,float t){float f=float(i),dir=h(f+2.)<.5?-1.:1.,R=uRad*1.05+.12+h(f+1.)*h(f+1.)*1.7;
 float sp=(T==1?.22:T==2?.62:T==3?.40:.45)*(.7+.6*h(f+3.)),a=f*2.39996+dir*t*sp+sin(t*(.5+h(f+4.))+f)*.9;
 vec3 p=vec3(cos(a)*R,uC.y+(h(f+5.)-.45)*(uRad*1.8+.5)+sin(t*(.6+h(f+6.))+f*3.)*.22,sin(a)*R);
 float j=T==2?.11:T==1?.035:.055,w=T==2?5.5:T==1?2.1:3.6;
 p+=j*vec3(sin(t*w*1.3+f)+.5*sin(t*w*3.1+f*2.),sin(t*w*1.7+f*5.)*.7,cos(t*w+f*7.)+.5*cos(t*w*2.7+f));
 p.y=max(p.y,.12);return p+vec3(uC.x,0,uC.z);}
void main(){int i=gl_VertexID,T=i%8<3?0:i%8<5?1:i%8<7?2:3;vT=T;vec3 p=path(i,T,uTime),q=path(i,T,uTime+.06);
 vec3 r=(p-uCam)*uBas,s=(q-uCam)*uBas;const float n=.001,f=900.;
 gl_Position=vec4(r.x/uTan.x,r.y/uTan.y,((f+n)*r.z-2.*f*n)/(f-n),r.z);
 float len=(T==0?.045:T==1?.062:T==2?.05:.072);gl_PointSize=clamp(len/max(r.z,.05)*uRes.y/uTan.y*.5*1.7,4.,90.);
 vec2 dir=s.xy/max(s.z,.05)-r.xy/max(r.z,.05);dir=length(dir)>1e-6?normalize(dir):vec2(1,0);
 vK=vec4(dir,fract(uTime*17.+float(i)*.37),depthOf(r.z));}`;
const FS_SWARM=HEAD+`in vec4 vK; flat in int vT; out vec4 o;
void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;vec2 q=vec2(dot(p,vK.xy),dot(p,vec2(-vK.y,vK.x)));
 float fat=vT==1?.34:vT==2?.17:vT==3?.25:.23,len=vT==2?.62:.58,aa=.08;
 float body=1.-smoothstep(1.-aa*3.,1.+aa,length(q/vec2(len,fat)));
 // Taille der Wespe und Hornisse
 if(vT>=2)body*=smoothstep(.04,.10,abs(q.x-.05)+max(fat*.3-abs(q.y),0.));
 float st=step(.5,fract((q.x+1.)*(vT==1?2.1:vT==0?3.6:3.1)));
 vec3 c=vT==0?mix(vec3(.13,.08,.03),vec3(.78,.48,.08),st):vT==1?(q.x<-.34?vec3(.93,.90,.80):mix(vec3(.05,.04,.03),vec3(1.,.72,.04),st)):vT==2?mix(vec3(.03),vec3(1.,.87,.0),st):mix(vec3(.30,.09,.02),vec3(.98,.62,.08),st);
 if(q.x>.34)c=vT==3?vec3(.55,.17,.04):vec3(.07,.05,.03);
 c*=.55+.45*clamp(1.+q.y/fat*.6,0.,1.4);c*=max(.35,min(1.3,uAmbKey.r+uAmbKey.g+uAmbKey.b))*.8+.15;
 // schwirrende Flügel
 float fl=.55+.45*sin(vK.z*6.283),wing=0.;
 for(int k=0;k<2;k++){float side=k==0?1.:-1.;vec2 w=q-vec2(-.02,side*(fat+.22*fl+.06));wing=max(wing,1.-smoothstep(.8,1.1,length(w/vec2(.34,.12+.20*fl))));}
 float a=max(body,wing*.38);if(a<.02)discard;
 o=vec4(mix(vec3(.80,.86,.92),c,body),a);gl_FragDepth=vK.w;}`;

// Spiegelbild des Lichtkörpers in Politur, nassem Sand und Regenwasser (Kraft liegt im Alpha des Raums)
const FS_MIR=HEAD+LEDCOL+INNER+TONE+`uniform int uScn; in vec3 vP; flat in int vF; out vec4 o;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 C=vec3(uCam.x,-uCam.y,uCam.z),cam=(C-uC)/uRad,wp=uC+vP*uRad,v=normalize(vP-cam);
 vec2 f=(C+(wp-C)*(C.y/(C.y-wp.y+1e-5))).xz,k;
 if(uScn==0){float row=floor(f.y/.17),x=floor(f.x/2.3+h21(vec2(row,3.)));float id=h21(vec2(row,x));k=vec2(h21(vec2(row,x+5.))-.5,(id-.5)*.6+(fract(f.y/.17)-.5)*.5)*.05;}
 else k=vec2(sin(f.x*7.+f.y*3.+uTime*.5),sin(f.y*8.-f.x*2.+uTime*.4))*.006;
 vec4 pl=tx(uFace,vF*2);vec3 v2=normalize(v+vec3(k.x,0,k.y));if(dot(v2,pl.xyz)>-.01)v2=v;
 int ed_;float e=max(edgeDist(vP,vF,ed_),0.),fr=.06+.94*pow(1.-abs(dot(v,pl.xyz)),5.),len=length(vP-cam);
 if(uParts>0)enterPart(vF);
 vec3 c=(shutFace(vF)?shutColor(pl.xyz,v):traceInner(vP,v2,len))*(1.-fr)*smoothstep(uB-.004,uB+.004,e);
 o=vec4(tone(c*exp(-wp.y*.30)),1);}`;

// ── 2c: Flug in die Unendlichkeit (Kamera innerhalb) ───────────────
// Innen dieselbe Rechnung wie durchs Fenster (gleiche Durchlassfaktoren = kein Sprung)
const FS_DIVE=(k,l)=>SCN(k,30,l)+LEDCOL+INNER+ROOM+FILM+TONE+`uniform vec3 uEye; out vec4 o;
void main(){vec3 d=rayDir();gPart=uStartPart;vec3 c=tone(traceInner((uCam-uC)/uRad,d,0.)*(1.-.06)*.92);
 // die Welt spiegelt nicht mit: Blick und Ort gehören zum aufgefalteten, geraden Weg
 if(gSee){float t;vec3 wd=normalize(uTurn*d);vec3 w=film(LITE?envLite(wd):roomColor(uEye,wd,t));c+=clamp(w,0.,1.)*uClear*(1.-c);}
 if(gWin){float t;vec3 w=film(roomColor(uC+uRad*gWinP,gWinD,t));c+=clamp(w,0.,1.)*clamp(gWinW,0.,1.)*(1.-c*.5);}
 o=vec4(c,1);}`;

// ── 2e: Lichtfahnen (helle Spuren der letzten Bilder) ──────────────
const FS_TRAIL=`#version 300 es
precision highp float; uniform sampler2D uCur,uPrev; uniform float uKeep,uTone; uniform mat3 uRot; uniform vec2 uTan; out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),e=textureSize(uPrev,0)-1;vec3 c=texelFetch(uCur,p,0).rgb,q=texelFetch(uPrev,p,0).rgb;
 // weich nachziehen: die alte Spur mischt sich mit ihren Nachbarn, so entstehen keine Treppen
 vec3 n=texelFetch(uPrev,min(p+ivec2(1,0),e),0).rgb+texelFetch(uPrev,max(p-ivec2(1,0),ivec2(0)),0).rgb+texelFetch(uPrev,min(p+ivec2(0,1),e),0).rgb+texelFetch(uPrev,max(p-ivec2(0,1),ivec2(0)),0).rgb;
 q=mix(q,n*.25,.34);
 // Schwenk zwischen zwei Bildern: die Lücke wird mit dem neuen Bild entlang des Weges gefüllt
 {vec2 size=vec2(e+1),s=gl_FragCoord.xy/size*2.-1.;vec3 was=uRot*vec3(s*uTan,1.);
  if(was.z>.1){vec2 m=(s-was.xy/(was.z*uTan))*.5*size;float len=length(m);
   if(len>1.5&&len<160.){int N=int(min(len/1.5,12.));for(int k=1;k<=N;k++){float f=float(k)/float(N+1);vec2 at=gl_FragCoord.xy+m*f;
     if(all(greaterThan(at,vec2(0)))&&all(lessThan(at,size))){vec3 h=texelFetch(uCur,ivec2(at),0).rgb;if(max(h.r,max(h.g,h.b))>.3)c=max(c,h*mix(1.,uKeep,f));}}}}}
 float l=max(q.r,max(q.g,q.b));
 // Fahnenglut: je älter, desto mehr von Gold nach Rot
 vec3 k=mix(vec3(1),vec3(1.,.94,.86),uTone);
 o=vec4(max(c,q*uKeep*k*smoothstep(.20,.62,l)-.0022),1);}`;

// ── 2f: Masterfilter mit Rückkopplung (Prinzip klassischer Musik-Visualizer) ──
// 1 Lichttunnel, 2 Spiralnebel, 3 Interferenz, 4 Ölfilm, 5 Neonzeichnung, 6 Kaleidoskop, 7 Glutwind,
// 8 Glutkern, 9 Flüssiges Licht, 10 Prisma, 11 Wandel im Takt, 12 Farbzeit
const MASTER_LIB=`#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uImg,uFb,uNoise; uniform vec2 uRes; uniform int uMode;
uniform float uTime,uStrength,uShift,uKick,uDrift,uBeat,uPulse,uStep,uBrake,uTop,uBlend; out vec4 o;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=texelFetch(uNoise,ivec2(i)&255,0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
// Farbton drehen, Helligkeit behalten
vec3 hue(vec3 c,float a){vec3 k=vec3(.57735);return max(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)),0.);}
vec3 sat(vec3 c,float s){return max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,s),0.);}
vec3 rainbow(float x){return .5+.5*cos(6.2831853*(x+vec3(0.,.33,.67)));}
vec2 curl(vec2 p,float t){float e=.12;p+=vec2(0.,t);float a=vn(p+vec2(0,e))-vn(p-vec2(0,e)),b=vn(p+vec2(e,0))-vn(p-vec2(e,0));return vec2(a,-b)/(2.*e);}
vec2 asp(){return vec2(uRes.x/uRes.y,1.);}
// Taktschlag: schneller Anstieg, weiches Ausklingen; läuft als Welle nach außen. Ohne Takt ein ruhiger Atem.
float hitAt(float r){float x=fract(uBeat-r*.35);return uPulse>.5?smoothstep(0.,.06,x)*exp(-x*3.6)*1.12:.35+.15*sin(uTime*.5-r*2.);}
int stage(out float x){if(uMode!=11){x=0.;return uMode;}int L[8]=int[8](1,4,6,9,3,10,2,7);float p=uBeat/8.;if(uPulse<.5)p=uTime/14.;x=smoothstep(.80,1.,fract(p));return L[int(p)&7];}
int stage2(){int L[8]=int[8](1,4,6,9,3,10,2,7);float p=uPulse<.5?uTime/14.:uBeat/8.;return L[(int(p)+1)&7];}
`;
const FS_FEED=MASTER_LIB+`
void main(){
 vec2 uv=gl_FragCoord.xy/uRes,A=asp(),p=(uv-.5)*A;float r=length(p),x;int m=stage(x);if(x>.5)m=stage2();
 float h=hitAt(r*.6),v=.45+3.*uShift,dt=uStep,go=v*(.45+1.1*h*(.4+uKick));
 vec2 q=p;float keep=mix(.86,.982,uKick),gain=1.;vec3 tint=vec3(1);
 if(m==1){q=rot(.0016*go*dt)*p*(1.-.0105*go*dt);}
 else if(m==2){float a=atan(p.y,p.x);q=rot((.006+.007*exp(-r*3.))*go*dt)*p*(1.-(.005+.003*sin(a*3.-uTime*.4))*go*dt);}
 else if(m==3){q=rot(-.004*go*dt)*p*(1.+.0060*go*dt);keep=mix(.80,.965,uKick);}
 else if(m==4){q=p-curl(p*1.6,uTime*.05)*.0011*go*dt;keep=mix(.80,.95,uKick);}
 else if(m==5){q=p*(1.-.0045*go*dt)-curl(p*3.,uTime*.1)*.0007*go*dt;keep=mix(.62,.90,uKick);}
 else if(m==6){q=rot(-.003*go*dt)*p*(1.-.006*go*dt);keep=mix(.80,.970,uKick);}
 else if(m==7){vec2 c=curl(p*vec2(3.4,2.2),-uTime*.32);q=p-(vec2(0.,.0048)+c*vec2(.0030,.0016))*go*dt;keep=mix(.88,.980,uKick);tint=vec3(1.,.955,.86);}
 else if(m==8){q=rot(.0012*go*dt)*p*(1.-.0050*go*dt);keep=mix(.84,.972,uKick);}
 else if(m==9){vec2 c=curl(p*1.9,uTime*.07)+.55*curl(p*4.3+7.,-uTime*.09);q=p-c*.0042*go*dt;keep=mix(.90,.988,uKick);}
 else if(m==10){q=p*(1.-.007*go*dt);keep=mix(.78,.955,uKick);}
 else if(m==12){q=p-vec2(.0010,.0004)*go*dt;}
 else if(m>=13){keep=mix(.55,.90,uKick);}
 vec2 e=q/A+.5;vec3 f;
 // Kanäle laufen minimal auseinander, dadurch zerlegt sich die Spur in Farben
 float ca=(m==10?.0038:m==1||m==2?.0011:.0004)*go*dt;
 f=vec3(texture(uFb,(e-.5)*(1.+ca)+.5).r,texture(uFb,e).g,texture(uFb,(e-.5)*(1.-ca)+.5).b);
 f=hue(f,uDrift*uDrift*.085*dt*(m==7?.15:1.));
 vec3 k=pow(vec3(keep)*tint,vec3(dt));if(m==12)k=pow(vec3(mix(.70,.90,uKick),mix(.84,.960,uKick),mix(.90,.986,uKick)),vec3(dt));
 vec3 a=textureLod(uImg,uv,.6).rgb;
 // nur was heller ist als seine Umgebung speist die Spur: Lichtlinien ja, Himmel und Wände nein
 vec3 hi=max(a-textureLod(uImg,uv,5.5).rgb*.95-.04,0.);float l=mx(hi);
 vec3 s=sat(hi,1.35)*1.7*smoothstep(.05,.34,l)*(.62+.6*h*(.3+uKick));
 if(m==5){vec2 d=1.2/uRes;float gx=mx(textureLod(uImg,uv+vec2(d.x,0),.4).rgb)-mx(textureLod(uImg,uv-vec2(d.x,0),.4).rgb),gy=mx(textureLod(uImg,uv+vec2(0,d.y),.4).rgb)-mx(textureLod(uImg,uv-vec2(0,d.y),.4).rgb);
  s=rainbow(atan(gy,gx)/6.2831853+uTime*.02+r*.3)*smoothstep(.05,.34,length(vec2(gx,gy)))*(.75+.6*h);}
 if(m==7)s=mix(s,vec3(1.,.42,.10)*mx(s),.55);
 f=max(f*k-.0012*dt,s);
 o=vec4(min(f,vec3(1.6)),1);}`;
const FS_MASTER=MASTER_LIB+`
vec3 scr(vec3 a,vec3 b){return 1.-(1.-a)*(1.-clamp(b,0.,1.));}
// Kaleidoskop B: Eschers Kreislimit. Hyperbolisches Parkett {p,q} in der Kreisscheibe (Poincaré-Modell);
// außerhalb geht es mit derselben Logik weiter, gespiegelt am Grenzkreis (Inversion).
vec3 circleLimit(vec2 p,vec3 a,float V,float K,float h){
 float R=.46,P=V<.34?6.:V<.67?8.:4.,Q=V<.34?4.:V<.67?3.:5.;
 vec2 z=rot(uTime*.025)*p/R;float rr=dot(z,z),out_=step(1.,rr);if(rr>1.)z/=rr;
 vec2 b=.34*vec2(cos(uTime*.071),sin(uTime*.053));                       // langsames Gleiten in der Ebene
 vec2 nu=z+b,de=vec2(1.+dot(b,z),b.x*z.y-b.y*z.x);z=vec2(dot(nu,de),nu.y*de.x-nu.x*de.y)/dot(de,de);
 float cq=cos(3.14159265/Q),sp=sin(3.14159265/P),n=sqrt(cq*cq-sp*sp),cx=cq/n,cr=sp/n,sec=3.14159265/P,flips=0.,depth=0.;
 for(int i=0;i<28;i++){
  float an=atan(z.y,z.x),k=floor((an+sec)/(2.*sec)),m=an-k*2.*sec;flips+=abs(k)*2.+step(m,0.);z=length(z)*vec2(cos(abs(m)),sin(abs(m)));
  vec2 d=z-vec2(cx,0);float l=dot(d,d);if(l>=cr*cr)break;z=vec2(cx,0)+d*cr*cr/l;flips+=1.;depth+=1.;}
 float zmax=cx-cr;vec2 t=rot(uTime*.05)*(z/zmax-vec2(.55,.22))*.34+vec2(.07*sin(uTime*.11),0.);
 vec3 c=texture(uImg,t/asp()+.5).rgb,g=texture(uFb,t/asp()+.5).rgb;c=max(c,g*.75);
 float par=mod(flips,2.),ed=min(length(z-vec2(cx,0))-cr,min(z.y,abs(z.x*sin(sec)-z.y*cos(sec))));
 float line=smoothstep(.018,.002,ed)*smoothstep(1.02,.9,out_>.5?1./max(rr,1.):rr);
 vec3 comp=sat(hue(c,3.14159),.8);                                      // Eschers Wechsel: jedes zweite Feld im Gegenton
 c=mix(c,mix(c*.55,comp*.8,.5),par*(.45+.5*K));
 c+=vec3(.80,.68,.46)*line*(.16+.22*h);
 float edge=exp(-abs(length(p)-R)*260.);
 return c*(1.-.28*out_)+vec3(.85,.72,.48)*edge*.45;}
// Kaleidoskop C: Spiralgalerie nach Eschers Prinzip. Winkeltreue Abbildung über den Logarithmus:
// jeder Ring ist das Spiegelbild des nächsten, das Ganze dreht sich spiralig in die Tiefe.
vec3 droste(vec2 p,float V,float K,float h){
 float r=max(length(p),1e-4),an=atan(p.y,p.x),k=log(2.6),arms=1.+floor(V*3.999);
 float u=log(r)+an*arms*k/3.14159265-uTime*(.10+.18*K);
 float m=mod(u,2.*k),ring=abs(m-k),v=an-log(r)*(.7+.9*V)+uTime*.03;
 float sec=6.2831853/6.,w=abs(mod(v,sec)-sec*.5);
 vec2 q=.11*exp(ring*1.25)*vec2(cos(w),sin(w));q=rot(uTime*.013)*q;
 vec3 c=texture(uImg,q/asp()+.5).rgb,g=texture(uFb,q/asp()+.5).rgb;c=max(c,g*.7);
 float seam=exp(-min(ring,k-ring)*34.);
 c*=.62+.55*(ring/k);c+=vec3(.55,.70,.95)*seam*(.07+.16*h);
 return c*smoothstep(.0,.05,r);}
vec3 softlight(vec3 a,vec3 b){return mix(2.*a*b+a*a*(1.-2.*b),sqrt(max(a,0.))*(2.*b-1.)+2.*a*(1.-b),step(.5,b));}
// Figuren für den Spiralstich, als Abstand in Bildpunkten
float kasten(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return abs(length(max(d,0.))+min(max(d.x,d.y),0.)-r);}
float bogen(vec2 p,vec2 c,float r,float oben){vec2 d=p-c;return d.y*oben>=0.?abs(length(d)-r):min(length(d-vec2(r,0)),length(d+vec2(r,0)));}
float figur(int k,vec2 p,float R){
 if(k==0)return length(p);
 if(k==1){float d=1e9;vec2 w=rot(length(p)/R*.7)*p;                                   // Triskele
  for(int i=0;i<3;i++){vec2 q=rot(float(i)*2.0943951)*w;d=min(d,min(min(bogen(q,vec2(R*.50,0),R*.50,1.),bogen(q,vec2(R*.68,0),R*.32,-1.)),bogen(q,vec2(R*.56,0),R*.20,1.)));}
  return d;}
 if(k==2){vec2 q=rot(.7853982)*p;                                                        // endloser Knoten
  return min(min(kasten(q,vec2(R,R*.33),R*.14),kasten(q,vec2(R*.33,R),R*.14)),kasten(q,vec2(R*.66),R*.14));}
 if(k==3){float d=1e9;for(int i=0;i<3;i++){float a=float(i)*2.0943951+1.5707963;d=min(d,abs(length(p-R*.48*vec2(cos(a),sin(a)))-R*.72));}return d;}
 if(k==4){vec2 c=vec2(R*.72,0);return abs(sqrt(length(p-c)*length(p+c))-R*.72);}
 return length(p)*(1.+.30*cos(6.*atan(p.y,p.x)));}
// „Sanft überblendet“: das Bild bleibt erkennbar, das Kaleidoskop liegt wie eine zweite Ebene darin
vec3 layer(vec3 a,vec3 c){if(uBlend<.5||uBlend>1.5)return c;
 vec3 s=softlight(a,clamp(c*.9+.28,0.,1.));float l=mx(c);
 return scr(mix(a,s,.75),c*smoothstep(.12,.85,l)*.42);}
vec3 look(int m,vec2 uv,vec3 a){
 vec2 A=asp(),p=(uv-.5)*A;float r=length(p),h=hitAt(r*.6),K=uKick;vec3 f=texture(uFb,uv).rgb;float V=uShift;
 if(m==1)return scr(a,f*(.55+.55*K))+f*f*.18*h*K;
 if(m==2){vec3 g=texture(uFb,rot(3.14159)*p*.8/A+.5).rgb;vec3 neon=max(max(a,f*.95),hue(g,1.2)*.55*K);
  float s=smoothstep(.15,1.,uStrength),l=dot(neon,vec3(.3,.59,.11));
  // Schmalband-Palette der Astrofotografie: Tiefen blaugrün, Mitten kupfern, Lichter elfenbein; dazu Lichthof und Korn
  vec3 toned=mix(vec3(.004,.010,.022),vec3(.050,.135,.165),smoothstep(0.,.22,l));
  toned=mix(toned,vec3(.56,.31,.17),smoothstep(.16,.55,l));toned=mix(toned,vec3(1.,.93,.80),smoothstep(.50,.98,l));
  toned=mix(toned,sat(neon,.55),.30);
  vec3 halo=textureLod(uImg,uv,4.).rgb;toned=scr(toned,vec3(.60,.22,.10)*smoothstep(.10,.60,mx(halo))*(.35+.35*h));
  toned*=.90+.20*vn(gl_FragCoord.xy*.9+fract(uTime*7.)*61.);
  return mix(neon,toned,s);}
 if(m==3){ // zwei gegenläufig gedrehte Echos löschen sich mit dem Bild gegenseitig aus
  float w=.02+.22*V+.02*h;vec3 g=texture(uFb,rot(w)*p*(1.-.10*V)/A+.5).rgb,j=texture(uFb,rot(-w)*p*(1.+.07*V)/A+.5).rgb;
  vec3 d=abs(abs(a-g)-j*.9);d=mix(d,abs(d-f*.5),.6*K);return sat(d,1.+.9*K)*(1.+.45*K);}
 if(m==4){ // Interferenzfarben dünner Schichten: Schichtdicke folgt der weichgezeichneten Helligkeit
  float th=mx(textureLod(uImg,uv,4.).rgb)*1.6+mx(f)*.7+vn(p*2.2+curl(p*1.3,uTime*.04)*.5+uTime*.03)*(.7+1.6*V)+uTime*.03+h*.18*K;
  // Dünnschichtfarben wie auf Wasser: höhere Ordnungen bleichen aus, dadurch Perlmutt statt Neon
  vec3 ir=.5+.5*cos(6.2831853*th*vec3(1.,1.21,1.47)+vec3(0.,.4,.9));
  float wash=.5+.5*sin(th*2.1);ir=mix(ir,vec3(dot(ir,vec3(.3,.59,.11))),.48+.30*wash);
  ir=mix(ir,ir*vec3(1.06,.96,.86)+vec3(.03,.02,.04),.6);float l=mx(a);
  vec3 c=a*mix(vec3(1),ir*1.55,.60+.30*K);c=scr(c,ir*ir*(.02+.10*K)*smoothstep(.06,.6,l+mx(f)*.5)+sat(f,.25)*ir*.09*K);
  c=mix(c,sat(c,.55),.45+.4*smoothstep(.5,.05,l));return c/(1.+.12*c*c)*1.08;}
 if(m==5){vec3 c=a*mix(.55,.12,K);return scr(c,f*(1.05+.4*K));}
 if(m==6){ // Spiegelkeile; die Kante atmet mit dem Takt
  float n=floor(4.+6.*V)*2.,sg=6.2831853/n,an=atan(p.y,p.x)+uTime*.035*(.4+V);an=abs(mod(an,sg)-sg*.5);
  float rr=abs(r*(1.-.10*h*K)-.0);rr=.62-abs(.62-rr);vec2 q=vec2(cos(an),sin(an))*rr;q=rot(uTime*.021)*q;
  vec3 c=texture(uImg,q/A+.5).rgb,g=texture(uFb,q/A+.5).rgb;return layer(a,scr(c,hue(g,.8+r*2.)*(.25+.55*K)));}
 if(m==13)return layer(a,circleLimit(p,a,V,K,h));
 if(m==14)return layer(a,droste(p,V,K,h));
 if(m==15){ // Chrom: die Helligkeit wird zum Relief, darauf spiegelt sich ein Fotostudio
  vec2 px=1./uRes;float L0=1.3+2.2*(1.-K);
  #define HGT(o) (mx(textureLod(uImg,uv+(o)*px,L0).rgb)+.7*mx(textureLod(uImg,uv+(o)*px,L0+2.).rgb))
  float st=pow(2.,L0);vec2 gr=vec2(HGT(vec2(st,0))-HGT(vec2(-st,0)),HGT(vec2(0,st))-HGT(vec2(0,-st)));
  vec3 n=normalize(vec3(-gr*(2.6+2.*K)-p*.45,1.)),rd=reflect(vec3(0,0,-1),n);
  rd.xy=rot(uTime*.07+V*6.2831853)*rd.xy;float y=rd.y+.12*sin(rd.x*4.+uTime*.2);
  vec3 env=mix(vec3(.030,.028,.034),vec3(.30,.24,.20),smoothstep(-.9,-.08,y));       // Boden
  env=mix(env,vec3(.96,.97,1.),smoothstep(-.06,.03,y));env=mix(env,vec3(.20,.27,.40),smoothstep(.06,.34,y));
  env=mix(env,vec3(.62,.72,.88),smoothstep(.40,.90,y));env+=vec3(1.)*pow(max(dot(rd,normalize(vec3(-.5,.6,.6))),0.),40.)*.8;
  vec3 tone=mix(vec3(.93,.96,1.),vec3(1.,.80,.46),smoothstep(.55,.95,V));            // Silber bis Gold
  float ht=mx(a),body=smoothstep(.015,.20,ht+mx(f)*.4);
  vec3 c=env*tone*(.08+.74*body)+a*.30+vec3(1.)*smoothstep(.7,1.,ht)*.12;return c/(1.+.30*c*c)*1.12;}
 if(m==16){ // Wellengang: Ringwellen aus wandernden Quellen überlagern sich und brechen das Bild wie Wasser
  vec2 gr=vec2(0);float hh=0.;
  for(int i=0;i<4;i++){float fi=float(i);vec2 s=vec2(.55*sin(uTime*.09*(1.+fi*.31)+fi*2.4),.34*cos(uTime*.07*(1.+fi*.23)+fi*1.7));
   if(i==3)s=vec2(0);vec2 d=p-s;float l=length(d)+1e-4,fr=18.+26.*V+fi*5.,ph=l*fr-uTime*(1.6+.3*fi)-(i==3?uBeat*6.2831853:0.);
   float amp=(i==3?.35+1.2*h:1.)/(1.+l*3.2);hh+=amp*sin(ph);gr+=d/l*amp*cos(ph)*fr;}
  vec2 off=gr*(.0005+.0015*K);
  vec3 c=vec3(texture(uImg,uv+off*1.06/A).r,texture(uImg,uv+off/A).g,texture(uImg,uv+off*.94/A).b);
  float crest=pow(max(0.,.5+.5*hh*.55),5.),slope=clamp(dot(gr,vec2(.5,.8))*.006,-1.,1.);
  c*=1.+slope*(.45+.30*K);c=scr(c,vec3(.62,.80,.92)*crest*(.12+.30*mx(textureLod(uImg,uv,3.).rgb)));
  return scr(c,texture(uFb,uv+off/A).rgb*.25*K);}
 if(m==17){ // Kupferstich: helle Linien auf Nachtpapier, die Strichstärke folgt dem Licht
  float l=dot(textureLod(uImg,uv,.7).rgb,vec3(.3,.59,.11)),soft=dot(textureLod(uImg,uv,3.5).rgb,vec3(.3,.59,.11));
  float dens=uRes.y/(3.2+5.*(1.-V));
  float wave=p.y+.022*sin(p.x*9.+uTime*.12+soft*7.)+soft*.085+.010*sin(r*31.-uTime*.3);  // Guilloche wie auf Banknoten
  float tone=pow(clamp(l*1.35,0.,1.),1.15),aa=fwidth(wave*dens)*.8;
  float ln=smoothstep(tone+aa,tone-aa,abs(fract(wave*dens)-.5)*2.);
  float cross_=smoothstep(.55,.95,tone)*smoothstep(.5+aa,.5-aa,abs(fract((p.x*.8+p.y*.6+soft*.06)*dens)-.5)*2.);
  vec3 ink=mix(vec3(.93,.86,.70),sat(a/max(mx(a),.05),.8),.25+.55*K);
  vec3 c=mix(vec3(.022,.020,.030),ink*(.55+.55*tone),max(ln,cross_*.7));
  return scr(c,f*.18*h);}
 if(m==18){ // Linoldruck: satte Flächen, dazwischen lange Schnitte des Hohleisens, die sich um die Form legen
  float l=dot(textureLod(uImg,uv,1.2).rgb,vec3(.3,.59,.11)),soft=dot(textureLod(uImg,uv,4.5).rgb,vec3(.3,.59,.11));
  float per=max(7.,uRes.y/(78.-42.*V));vec2 g=gl_FragCoord.xy,sc=g/(uRes.y*.16);
  vec2 warp=vec2(vn(sc),vn(sc+17.3))-.5;
  float line=(g.y*.90+g.x*.43)/per+warp.x*5.5+warp.y*2.+soft*6.;
  // jede Bahn hat eigene Ansätze: kurze Züge, spitz auslaufend
  float lane=floor(line),along=(g.x*.90-g.y*.43)/(per*6.)+vn(vec2(lane*7.13,1.));
  float stroke=sin(fract(along)*3.14159),stripe=abs(fract(line)-.5)*2.;
  float tone=smoothstep(.05,.78,l*1.2),aa=fwidth(line)*1.3;
  float w=tone*(.45+.75*stroke),cut=smoothstep(w+aa,w-aa,stripe);cut=max(cut,smoothstep(.70,.88,tone));
  cut*=smoothstep(.02,.10,tone);
  vec3 paper=vec3(.92,.87,.74),ink=vec3(.035,.028,.040);
  vec3 spot=sat(textureLod(uImg,uv,4.).rgb,1.8);spot/=max(mx(spot),.12);          // zweite Druckplatte in Farbe
  paper=mix(paper,paper*mix(vec3(1),spot,.75),K);
  float grain=vn(gl_FragCoord.xy*.55);ink+=.05*smoothstep(.62,.95,vn(gl_FragCoord.xy*.23)*grain*1.6);
  return mix(ink,paper*(.90+.16*grain),cut);}
 if(m==19){ // Punktstich: Punkte auf den Plätzen des Goldenen Winkels, ihre Größe ist das Licht.
  // Jeder Ring kreist in eigenem Tempo und Sinn, dazu verdreht sich das Ganze: die Spiralarme lösen sich und finden sich neu
  float cell=max(7.,uRes.y/(115.-65.*V)),W=cell*4.5,c=cell*.5642;vec2 g=gl_FragCoord.xy-.5*uRes;float rg=length(g);
  float j0=floor(rg/W),j1=fract(rg/W)<.5?j0-1.:j0+1.,bd=1e9;vec2 at=vec2(0),rest=vec2(0);
  for(int s_=0;s_<2;s_++){float ring=s_==0?j0:j1;if(ring<0.)continue;
   float phi=uTime*(.025+(.05+.45*K*K)*sin(ring*2.39996+.9));
   float twist=(.15+1.4*K)*sin(uTime*(.07+.08*K))*(ring*.11);                       // Arme biegen sich
   vec2 u=rot(-phi-twist)*g;float rr=rg,an=atan(u.y,u.x),tn=max(0.,rr*rr/(c*c)-.5),k=max(2.,floor(log(max(rr/c,1.)*3.6)/.4812+.5));
   float F1=floor(pow(1.618034,k)/2.236068+.5),F2=floor(pow(1.618034,k+1.)/2.236068+.5);
   float t1=6.2831853*(fract(F1*.3819660113+.5)-.5),t2=6.2831853*(fract(F2*.3819660113+.5)-.5),det=t1*F2-t2*F1;
   float la=floor((an*F2-t2*tn)/det),lb=floor((t1*tn-an*F1)/det);
   for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){float n=(la+float(i))*F1+(lb+float(j))*F2;if(n<0.)continue;
    float rn=c*sqrt(n+.5);if(floor(rn/W)!=ring)continue;
    float turn=fract(floor(n/256.)*.78329889+mod(n,256.)*.3819660113)*6.2831853;
    vec2 q=rot(phi+twist)*(rn*vec2(cos(turn),sin(turn)));float dd=dot(g-q,g-q);if(dd<bd){bd=dd;at=q;}}}
  vec2 suv=(at+.5*uRes)/uRes;vec3 s=textureLod(uImg,suv,max(0.,log2(cell)-1.)).rgb;
  float l=dot(s,vec3(.3,.59,.11)),rad_=cell*.54*sqrt(clamp(l*1.35+.015,0.,1.));
  float dot_=smoothstep(rad_+.8,rad_-.8,sqrt(bd));
  vec3 ink=mix(vec3(.93,.86,.70),sat(s/max(mx(s),.05),1.1),.30+.65*K);
  // Schmackes: zwei Gegenfarben Ring um Ring, dazu wandern Wellen nach außen, in denen sich Punkt und Grund verkehren
  float am=smoothstep(0.,.6,K),ringc=floor(length(at)/W);
  vec3 warm=hue(vec3(.98,.52,.14),uTime*.07),kalt=hue(vec3(.08,.58,.95),uTime*.07),eins=mod(ringc,2.)<1.?warm:kalt,zwei=mod(ringc,2.)<1.?kalt:warm;
  vec3 tinte=mix(ink,eins*(.55+.75*l),am*.85),grund=vec3(.020,.018,.028);
  float um=smoothstep(.35,.65,.5+.5*sin(rg/W*1.15-uTime*(.3+.7*K)))*smoothstep(.15,.55,K);
  vec3 normal=mix(grund,tinte*(.65+.45*l),dot_),verkehrt=mix(mix(vec3(.93,.87,.74),zwei,am*.8),grund+tinte*.12,dot_);
  return mix(normal,verkehrt,um);}
 if(m==20){ // Spiralstich nach Claude Mellan: eine Linie, deren Breite das Bild zeichnet. Sie atmet ruhig, ohne Stoß.
  // Die Spirale verwandelt sich: Dreischenkel (Triskele), endloser Knoten, drei verschlungene Ringe, Lemniskate, Rosette
  float pitch=max(6.,uRes.y/(95.-50.*V));vec2 g=gl_FragCoord.xy-.5*uRes;float rr=length(g),an=atan(g.y,g.x);
  float l=dot(textureLod(uImg,uv,1.).rgb,vec3(.3,.59,.11));
  float atem=.5+.5*sin(uTime*.45),ph=uTime*(.05+.06*K),x=smoothstep(.45,1.,fract(ph));int k0=int(mod(floor(ph),6.));
  vec2 q=rot(uTime*(.02+.07*K))*g;float R=uRes.y*(.40+.03*K*atem);
  float F=mix(figur(k0,q,R),figur((k0+1)%6,q,R),x);
  F+=K*pitch*1.1*sin(an*3.+rr/(pitch*5.)-uTime*.55)*(.45+.3*atem);                         // Schmackes: die Linie schlägt Wellen
  float w=F/pitch-an/6.2831853-uTime*(.05+.18*K)+(l-.5)*.22,d=abs(fract(w)-.5)*2.,aa=min(.6,fwidth(F/pitch)+1./pitch);
  float tone=clamp(pow(l,.9)*1.25+.04+(.03+.06*K)*atem,0.,.96),ln=smoothstep(tone+aa,tone-aa,d);
  vec3 ink=mix(vec3(.94,.87,.70),sat(a/max(mx(a),.05),1.),.20+.65*K);
  return mix(vec3(.024,.020,.030),ink*(.60+.45*tone),ln);}
 if(m==7){vec3 g=f*(.55+.5*K);vec3 c=min(a/max(1.-g*.78,.12),1.4);return scr(min(c,1.),g*g*.55);}
 if(m==8){ // farbig nachbelichten gegen das gezoomte Echo, dazu ein nachglühender Kern
  float w=V*.07*(.45+.55*h);vec3 b=texture(uImg,rot(w)*p*(1.-V*.12*(.45+.55*h))/A+.5).rgb;
  vec3 c=1.-min((1.-a)/max(b+.22+.12*K,.02),1.);c=sat(c,1.+.8*K);vec3 g=sat(f,1.7);return scr(c,g*g*(.25+.75*K)*(.55+.6*h));}
 if(m==9){vec2 w=curl(p*1.7,uTime*.06)*(.006+.05*V)*(.6+.6*h*K)*(.4+K);vec3 c=texture(uImg,uv+w/A).rgb;return scr(c*(1.-.25*K),f*(.45+.55*K));}
 if(m==10){vec3 s=vec3(0),wt=vec3(0);float sp=(.012+.10*V)*(.5+.8*h*(.3+K));
  for(int i=0;i<14;i++){float x=(float(i)+.5)/14.;vec3 w=clamp(1.5-abs(x-vec3(.80,.50,.20))*5.,0.,1.);w.r+=.35*smoothstep(.14,.0,x);
   s+=texture(uImg,.5+(uv-.5)*(1.+(x-.5)*sp*(.4+2.*r))).rgb*w;wt+=w;}
  return scr(s/wt,f*.75*K);}
 if(m==12)return max(a,sat(f,1.5+K)*(1.0));
 return a;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec3 a=texture(uImg,uv).rgb,col=a;
 if(uMode>0){float x;int m=stage(x);vec3 f=look(m,uv,a);if(x>0.)f=mix(f,look(stage2(),uv,a),x);
  col=mix(a,f,m==19?pow(uStrength,2.5):uStrength);   // Punktstich: unten fein dosierbar
  if(uBlend>1.5){ // Ebenenumkehr: die Linien des Kristalls, die den Effekt speisen, liegen vorne
   vec3 um=textureLod(uImg,uv,3.).rgb;float vor=smoothstep(.07,.24,mx(a)-mx(um));
   col=mix(col,min(a*1.15+.03,1.),vor);}}
 float mean=dot(textureLod(uImg,vec2(.5),uTop).rgb,vec3(.3,.59,.11));
 col*=1./(1.+uBrake*4.*max(0.,mean-.22));
 o=vec4(col,1);}`;

// ── 2d: Menschen als Graphit-Schemen ───────────────────────────────
// Drei übereinanderliegende Zeichenversuche, je Blatt neu und grob schraffiert, ohne Kontur
const FS_PEOPLE=HEAD+`uniform vec4 uPpl[18]; uniform int uPplN; out vec4 o;
float h21(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float figure(vec2 q,float s,float seed){
 vec2 j=vec2(h21(vec2(seed,1.)),h21(vec2(seed,2.)))-.5;
 float sd=length((q-vec2(j.x*.09,1.6+j.y*.06))*vec2(1.+j.y*.4,1.))-.12;
 sd=min(sd,cap(q,vec2(j.x*.08,1.0),vec2(-j.x*.05,1.34),.15+j.y*.07));
 sd=min(sd,cap(q,vec2(.07,.96),vec2(.07+s*.22+j.x*.14,.03),.062));sd=min(sd,cap(q,vec2(-.07,.96),vec2(-.07-s*.22-j.y*.14,.03),.062));
 sd=min(sd,cap(q,vec2(.17,1.34),vec2(.25-s*.12+j.y*.2,.8),.038));sd=min(sd,cap(q,vec2(-.17,1.34),vec2(-.25+s*.12+j.x*.2,.8),.038));
 return sd;}
void main(){vec3 d=rayDir();float best=1e9,al=0.;vec3 col=vec3(0);
 for(int i=0;i<uPplN;i++){vec3 c=vec3(uPpl[i].x,0,uPpl[i].y);vec3 n=uCam-c;n.y=0.;n=normalize(n);
  float den=dot(d,n);if(den>-.05)continue;float t=dot(c-uCam,n)/den;if(t<.3)continue;
  vec3 p=uCam+d*t-c;vec2 q0=vec2(dot(p,vec3(n.z,0,-n.x)),p.y);
  float H=1.55+.3*h21(vec2(float(i),7.));q0/=H/1.75;if(abs(q0.x)>.75||q0.y>2.05||q0.y<-.1)continue;
  float keep=1.,tone=0.,wsum=0.,fk0=float(i)*7.3+floor(uTime*3.);
  for(int k=0;k<3;k++){float fk=float(k);
   float sheet=floor(uTime*(2.8+fk*.55)+fk*.37),seed=h21(vec2(sheet,float(i)*9.+fk*31.))*97.;
   // mal mehr Figur, mal mehr Gekritzel
   float loose=.5+.5*sin(uTime*(.7+fk*.23)+float(i)*2.+fk*2.1);
   vec2 q=q0+(vec2(vn(q0*5.+seed),vn(q0*5.+seed+19.))-.5)*(.015+.11*loose)+(vec2(h21(vec2(seed,4.)),h21(vec2(seed,5.)))-.5)*.06;
   float sd=figure(q,sin(uPpl[i].z-fk*.35),seed)+(vn(q*17.+seed)-.5)*.07*loose;
   float ang=1.02+(h21(vec2(seed,8.))-.5)*.16+fk*.05;vec2 r=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*q;
   r.y+=(vn(r*4.+seed)-.5)*.022;
   float stroke=vn(vec2(r.x*4.,r.y*40.)+seed),stroke2=vn(vec2(r.x*10.,r.y*90.)+seed*2.);
   float hatch=smoothstep(.34,.6,stroke*.75+stroke2*.25);
   float body=smoothstep(.03+.05*loose,-.04,sd);
   // Ausläufer der Striche über die Form hinaus
   float tail=smoothstep(.16*loose+.02,0.,sd)*smoothstep(.62,.8,stroke);
   float a=clamp(body*(.16+.95*hatch)*(1.08-.3*loose)+tail*.6,0.,1.);
   keep*=1.-a*.78;tone+=a*(.3+.7*stroke2);wsum+=a;}
  float a=(1.-keep)*smoothstep(.3,1.1,t)*smoothstep(-.03,.34,q0.y+(vn(q0*vec2(26.,9.)+fk0)-.5)*.17);if(a<.004)continue;
  float g=tone/max(wsum,1e-4);
  float grain=.75+.5*vn(q0*260.+floor(uTime*3.));
  vec3 cc=mix(vec3(.004,.004,.005),vec3(.13,.127,.132),g*g)*grain;
  if(t<best){col=cc*a+col*(1.-a);al=a+al*(1.-a);best=t;}else{col+=cc*a*(1.-al);al+=a*(1.-al);}}
 vec3 gp=uCam+d*(-uCam.y/min(d.y,-1e-4));float shade=0.,gt=-uCam.y/min(d.y,-1e-4);
 if(d.y<-1e-3)for(int i=0;i<uPplN;i++){vec2 r=gp.xz-uPpl[i].xy;shade=max(shade,.58*exp(-dot(r,r)*13.));}
 if(al<.03&&shade<.03)discard;col/=max(al,1e-4);
 col*=uMood.x*vec3(1.15,.95,.8)+uMood.y*vec3(.7,.85,1.25)+uMood.z*vec3(1.1,1.25,1.45)+uMood.w*.22;col*=1.-uVoid;
 // Figur über Schatten; ohne Figur bleibt nur der weiche Fleck am Boden
 float a2=al+shade*(1.-al);vec3 c2=col*al/a2;float z=al>.03?best:gt*.996;
 gl_FragDepth=depthOf(z*dot(d,uBas[2]));o=vec4(c2,a2);}`;
