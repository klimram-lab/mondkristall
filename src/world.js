// ═══ BEREICH 2a: WELTEN (Orte, Licht, Luft) ════════════════════════
// Je Ort wird ein eigenes, schlankes Programm übersetzt (uScene ist darin eine Konstante).
// Rauschen kommt aus einer Textur: ein Texel enthält gleich alle vier Gitterecken.
const ROOM=`
uniform int uBirds; uniform float uAge, uPix0, uLamp, uFine;
uniform sampler2D uNoise; uniform float uBlood;
float gMir=0.;   // Spiegelkraft des Bodens an diesem Bildpunkt (für das gespiegelte Objekt)
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 rn(vec2 i){return texelFetch(uNoise,ivec2(i)&255,0);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=rn(i);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13+7.)*.3+vn(p*4.7+19.)*.15;}
float fbm5(vec2 p){float s=0.,a=.5;for(int i=0;i<(LITE?3:5);i++){s+=a*vn(p);p=mat2(1.62,1.18,-1.18,1.62)*p+17.3;a*=.5;}return s*(LITE?1.14:1.03);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float sq(float x){return x*x;}
vec3 moodMix(vec3 a,vec3 b,vec3 c,vec3 d){return a*uMood.x+b*uMood.y+c*uMood.z+d*uMood.w;}
float moodF(vec4 a){return dot(a,uMood);}
float cells(vec2 p,out float id){vec2 i=floor(p),f=p-i;float a=9.,b=9.;id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(rn(i+g).x,rn(i+g+vec2(31,57)).x);float l=length(g+o-f);
  if(l<a){b=a;a=l;id=rn(i+g+vec2(83,19)).x;}else b=min(b,l);}
 return b-a;}

// ── Der Lichtkörper zeichnet seine eigene Geometrie in den Raum ──
// Von der Mitte aus gesehen: Welche Fläche liegt in Richtung des beleuchteten Punkts, wie nah ist
// ihr Rahmen? Der Rahmen wirft einen Schatten, der mit der Entfernung weicher wird.
vec3 ledTint(vec3 q){
 if(uColMode==1)return mix(vec3(1),hsv(uHue),.8);
 if(uColMode==2||uColMode==4||uColMode==6||uColMode==7)return mix(vec3(.8),pal(q.y*.35+q.x*.15+uTime*.04)*1.35,.8);
 return mix(vec3(1.,.90,.80),vec3(.80,.92,1.06),.5+.5*sin(q.x*2.3+q.z*1.7));}
vec3 bodyLight(vec3 p,vec3 n){
 vec3 l=uC-p;float d2=dot(l,l),D=sqrt(d2)/uRad;vec3 q=-l/sqrt(d2);
 float nl=max(dot(n,-q),0.);if(nl<=0.||D>40.)return vec3(0);
 int ed,f=walk(q,guess(q));vec4 pl=tx(uFace,f*2);float e=edgeDist(q*pl.w/max(dot(pl.xyz,q),.05),f,ed);
 float w=.03+.045*max(D-1.,0.);
 float con=clamp(uFine/(w*1.1),0.,1.)*.85,m=smoothstep(uB*.6,uB+w+.05,e);
 float lit=mix(.62,.12+m*1.05,con);
 return ledTint(q)*lit*nl*uLamp/(1.+D*D*.55)*(1.+.9*uMood.w);}

// ── Himmel ──
const vec3 SUNW=vec3(-.592,.090,-.801);
float stars(vec3 d,float dens){vec2 s=vec2(atan(d.z,d.x)*130.,asin(clamp(d.y,-1.,1.))*180.),i=floor(s);float r=h21(i+9.);
 if(r<dens)return 0.;vec2 o=vec2(h21(i+1.),h21(i+2.))*.6+.2;float m=h21(i+4.);
 return smoothstep(.17,.0,length(s-i-o))*(.12+2.2*m*m*m*m)*(.8+.2*sin(uTime*(.7+m)+m*40.));}
vec3 night(vec3 d,float h){ // Sterne und Milchstraße
 vec3 c=vec3(0);if(d.y<=0.)return c;float x=dot(d,normalize(vec3(.62,.30,-.72)));
 vec3 e1=normalize(cross(vec3(.62,.30,-.72),vec3(0,1,0))),e2=normalize(cross(e1,vec3(.62,.30,-.72)));vec2 q=vec2(cos(atan(dot(d,e1),dot(d,e2)))*3.+atan(dot(d,e1),dot(d,e2))*2.,x*6.);x+=(fbm(q*.8)-.5)*.16;float n=fbm5(q*1.7+3.),band=exp(-x*x*20.);
 float dust=smoothstep(.46,.74,fbm5(q*1.5+11.))*exp(-x*x*70.)*.75;
 c+=mix(vec3(.10,.12,.20),vec3(.26,.19,.17),exp(-x*x*60.))*band*(.25+n*n*1.6)*(1.-.8*dust);
 c+=mix(vec3(1.,.86,.72),vec3(.75,.86,1.),h21(floor(d.xz*170.)))*stars(d,.955-.05*band)*1.3;
 return c*smoothstep(0.,.22,h);}
vec3 flocks(vec3 c,vec3 d){
 if(d.y>.02&&uMood.w<.9){vec2 s=vec2(atan(d.z,d.x),d.y);
  for(int k=0;k<9;k++){float fk=float(k),g=floor(fk/3.),m=mod(fk,3.);
   float a=mod(uTime*(.010+.004*g)+g*2.3-abs(m-1.)*.022,6.2831)-3.14159;
   vec2 b=vec2(a,.13+.09*g+(m-1.)*.012+sin(uTime*.2+g)*.02);vec2 q=s-b;if(q.x>3.14)q.x-=6.283;if(q.x<-3.14)q.x+=6.283;
   if(abs(q.x)<.02&&abs(q.y)<.02){float gl=smoothstep(-.2,.5,sin(uTime*.5+fk*1.7)),flap=mix(.22,sin(uTime*(4.+m)+fk*2.)*.5,gl);float wy=q.y-abs(q.x)*flap+q.x*q.x*14.;
    c*=1.-.75*smoothstep(.0020,.0006,abs(wy)+max(abs(q.x)-.010,0.))*(1.-uMood.w);}}}
 return c;}
// Blutrotes Firmament: schwere Gewitterwolken, dazwischen glüht es
vec3 bloodSky(vec3 d){float h=max(d.y,0.);vec2 q=d.xz/(h+.17)*.62+vec2(uTime*.006,uTime*.0025);
 q+=(vec2(vn(q*1.4),vn(q*1.4+31.))-.5)*1.1;float n=fbm5(q),m=fbm5(q*2.4+vec2(-uTime*.012,0.)+n*1.7);
 float dens=smoothstep(.22,.62,n*.68+m*.40);
 vec3 gap=mix(vec3(.55,.030,.012),vec3(.17,.002,.008),smoothstep(0.,.8,pow(h,.6)))+vec3(.70,.12,.02)*exp(-h*9.);
 vec3 cloud=mix(vec3(.070,.012,.016),vec3(.012,.007,.011),smoothstep(.35,.75,m))+vec3(.16,.010,.004)*exp(-h*5.);
 float rim=smoothstep(.05,.45,dens)*(1.-smoothstep(.45,.95,dens));
 return mix(gap*.82,cloud,dens*.98)+vec3(.55,.045,.012)*rim*rim*.45;}
vec3 skyMood(vec3 d){
 float h=max(d.y,0.);vec2 az=normalize(d.xz+1e-5);float ca=dot(az,normalize(SUNW.xz)),west=ca*.5+.5,anti=smoothstep(.2,-.9,ca);
 // Abend: Gold am Horizont, darüber Aprikose, Malve, kühles Blau; gegenüber der Erdschatten mit Venusgürtel
 vec3 warm=mix(vec3(.62,.40,.36),vec3(.085,.12,.27),smoothstep(0.,.75,pow(h,.62)))+vec3(1.15,.44,.10)*exp(-h*7.5)*(.12+.88*west*west)
  +vec3(1.6,.75,.25)*pow(west,26.)*exp(-h*6.);
 vec3 belt=vec3(.52,.25,.30)*exp(-sq((h-.17)/.085))-vec3(.30,.13,.03)*exp(-sq(h/.075));
 warm+=belt*anti*.8;
 vec3 dusk=mix(vec3(.115,.20,.46),vec3(.006,.014,.075),smoothstep(0.,.9,pow(h,.60)))+vec3(.95,.33,.12)*exp(-h*15.)*(.06+.94*pow(west,5.))*mix(1.,.5,clamp(uAge/120.,0.,1.))
  +vec3(.16,.09,.22)*exp(-sq((h-.10)/.09))*(.4+.6*west);
 vec3 cold=mix(vec3(.50,.575,.64),vec3(.16,.22,.31),pow(h,.55))+vec3(.35,.30,.24)*pow(west,9.)*exp(-h*4.);
 vec3 dark=mix(vec3(.012,.018,.034),vec3(.0015,.0025,.008),pow(h,.5));
 return moodMix(warm,dusk,cold,dark);}
vec3 skyBase(vec3 d){vec3 c=skyMood(d);if(uBlood>0.)c=mix(c,bloodSky(d),uBlood);return c;}
vec3 skyColor(vec3 d){
 float h=max(d.y,0.);if(uBlood>.999)return bloodSky(d);vec3 c=skyMood(d);float ca=dot(normalize(d.xz+1e-5),normalize(SUNW.xz)),west=ca*.5+.5;
 float nt=uMood.w+uMood.y*clamp(uAge/90.,.05,1.)*.55+uMood.z*.05;
 c+=night(d,h)*nt;
 // Schleierwolken, vom Wind gekämmt; von unten beleuchtet
 if(d.y>.0){vec2 q=d.xz/(h+.10);q=mat2(.86,.5,-.5,.86)*q;vec2 w=vec2(q.x*.42,q.y*1.35)+vec2(uTime*.004,0.);
  w+=(vec2(vn(w*.9),vn(w*.9+31.))-.5)*1.5;float n=fbm5(w),fil=fbm5(vec2(w.x*1.1,w.y*5.)+n*2.);
  float dens=smoothstep(.40,.78,n*.72+fil*.34)*smoothstep(0.,.13,h)*(.35+.65*smoothstep(.9,.2,h));
  float bank=smoothstep(.47,.60,fbm5(vec2(atan(d.z,d.x)*3.2,h*17.)+vec2(uTime*.002,0.)))*exp(-sq((h-.055)/.045));
  vec3 lit=moodMix(mix(vec3(.72,.42,.42),vec3(1.75,.78,.32),west*west)*(1.1-.5*h),mix(vec3(.10,.11,.22),vec3(.75,.26,.20),pow(west,4.)),vec3(.62,.67,.72),vec3(.010,.013,.022));
  c=mix(c,lit,dens*moodF(vec4(.72,.60,.75,.5)));
  c=mix(c,mix(c*.55,lit,.35),bank*moodF(vec4(.65,.75,.5,.6)));}
 vec3 sd=normalize(vec3(.4,.35,-.85));
 float s=max(dot(d,SUNW),0.),m=max(dot(d,sd),0.);
 c+=uMood.x*(vec3(3.4,1.9,.8)*smoothstep(.99955,.99975,s)+vec3(.8,.35,.10)*pow(s,90.));
 // Kälte: blasse Scheibe mit 22-Grad-Ring aus Eiskristallen
 float hal=exp(-sq((acos(min(m,1.))-.384)/.022));
 c+=uMood.z*(vec3(1.0,.98,.92)*smoothstep(.9994,.9998,m)*1.3+vec3(.40,.42,.42)*pow(m,110.)+mix(vec3(.16,.09,.06),vec3(.07,.10,.15),smoothstep(.37,.40,acos(min(m,1.))))*hal);
 if(uBlood>0.)c=mix(c,bloodSky(d),uBlood);
 return c;}
// Schwebeteilchen auf drei Zylinderschalen: Staub, Schnee, Glut, Plankton
float motes(vec3 o,vec3 d,float tmax,float fall,float sz,float dens){
 float s=0.,a2=max(dot(d.xz,d.xz),1e-4),b=dot(o.xz,d.xz);
 for(int k=0;k<(LITE?1:3);k++){float R=LITE?5.:k==0?3.3:k==1?6.:10.;float h=b*b-a2*(dot(o.xz,o.xz)-R*R);if(h<0.)continue;h=sqrt(h);
  for(int j=0;j<2;j++){float t=(j==0?-b-h:-b+h)/a2;if(t<1.4||t>tmax)continue;vec3 p=o+d*t;
   vec2 q=vec2(atan(p.z,p.x)*floor(R*3.),p.y*3.+uTime*fall*3.+float(k)*7.);q.x+=.35*sin(uTime*.23+q.y*.8);vec2 i=floor(q),f=q-i;
   float r=h21(i+float(k)*13.);if(r<1.-dens)continue;vec2 c=vec2(h21(i+3.),h21(i+5.))*.6+.2;
   float w=sz*(.35+.65*h21(i+8.))*min(1.,t*.22),px=t*uPix0*3.;s+=smoothstep(w+px,w*.2,length(f-c))*w/(w+px)*(.5+.5*sin(uTime*.6+r*90.));}}
 return s;}

float flick(float k){return .80+.32*vn(vec2(uTime*3.1+k*13.,k))*vn(vec2(uTime*1.3,k*5.))+.05*sin(uTime*7.+k*7.);}
float ringR(){return max(min(uRoom.x*.82,11.),uRad+.35);}
vec3 torchPos(int i){float a=float(i)*1.047198+.5;return vec3(cos(a)*ringR(),min(1.7,uRoom.y*.6),sin(a)*ringR());}
const int NLAN=uScene==0?(LITE?6:12):uScene==1?5:4, NTOR=uScene==1?0:6;
vec3 lanternPos(int i){float f=float(i);float a=f*2.39996,r=mix(uRad+1.,min(uRoom.x*.9,22.),h21(vec2(f,2.)));
 float y=uScene!=0?2.4+2.6*h21(vec2(f,5.)):uRoom.y*(.6+.28*h21(vec2(f,5.)));
 r=min(r,uRoom.x*.9);return vec3(cos(a)*r+sin(uTime*.3+f)*.05,y+.03*sin(uTime*.4+f*2.),sin(a)*r);}
vec3 lanternCol(float f){float k=h21(vec2(f,8.));return k<.33?vec3(1.25,.34,.11):k<.7?vec3(1.35,.62,.20):vec3(1.30,.86,.50);}

// ── Galerie: hohe Bogenfenster ──
float archMask(float u,float y,float soft){float W=clamp(uRoom.x*.55,1.3,4.5),a=(fract(u/W+.5)-.5)*W,top=uRoom.y*.66,w=W*.34;
 float f=y<top?abs(a)-w:length(vec2(a,(y-top)*1.25))-w;
 float bar=min(abs(a),abs(fract(y/.9)-.5)*.9);
 return step(abs(u-a)+w,uRoom.x)*smoothstep(soft,-soft,f)*smoothstep(.55-soft,.55+soft,y)*mix(1.,.25,smoothstep(.022+soft,.022,bar)/(1.+soft*30.));}
// Abendrest, der schräg durch die Fenster fällt
float windowSun(vec3 p){vec3 L=normalize(vec3(-.60,.30,-.74));float tx_=(uRoom.x+p.x)/-L.x,tz=(uRoom.x+p.z)/-L.z,t=min(tx_,tz);
 vec3 q=p+L*t;return archMask(tx_<tz?q.z:q.x,q.y,.02+t*.018)/(1.+t*.05);}

vec3 sunW(){return moodMix(vec3(1.22,.98,.66),vec3(.24,.42,.80),vec3(.72,.98,1.08),vec3(.05,.09,.16));}
vec3 waterCol(float up){vec3 deep=moodMix(vec3(.004,.042,.056),vec3(.002,.011,.050),vec3(.014,.070,.095),vec3(.0006,.003,.010));
 vec3 lit=moodMix(vec3(.050,.27,.27),vec3(.016,.075,.22),vec3(.11,.34,.39),vec3(.003,.014,.032));
 return mix(deep,lit,smoothstep(-.15,.9,up));}
// Brennlinien des Lichts: zwei gegeneinander wandernde Netze, an den Rändern in Farben zerlegt
float web(float e){return exp(-e*9.)+.35*exp(-e*2.6);}
vec3 caustic(vec2 p,float blur){float id;vec2 w=vec2(vn(p*.6+uTime*.13),vn(p*.6+5.-uTime*.11));
 float a=cells(p*.80+w*1.5+vec2(uTime*.07,0),id),b=cells(p*1.13-w*1.3+vec2(3.7,-uTime*.06),id);
 float patch_=.35+1.1*vn(p*.23+vec2(uTime*.03,9.));
 vec3 s=vec3(web(a+.025)*web(b+.02),web(a)*web(b),web(abs(a-.03))*web(abs(b-.03)));
 return mix(s*1.7,vec3(.32),blur)*patch_;}

vec3 lightAt(vec3 p,vec3 n){
 vec3 L=vec3(0);
 if(uMood.x>.01&&(uScene<3||uScene==5)){vec3 f=vec3(.035,.014,.006);
  for(int i=0;i<NTOR;i++){vec3 l=torchPos(i)+vec3(0,.2,0)-p;float d2=dot(l,l);f+=vec3(2.6,.98,.26)*flick(float(i))*max(dot(n,l*inversesqrt(d2))*.85+.15,0.)/(1.+d2*.9);}
  for(int i=0;i<NLAN;i++){vec3 l=lanternPos(i)-p;float d2=dot(l,l);f+=lanternCol(float(i))*.62*max(dot(n,l*inversesqrt(d2))*.75+.25,0.)/(1.+d2*.8);}
  L+=f*uMood.x;}
 if(uScene==0){
  float H=uRoom.y,s=max(3.2,H*1.15);vec2 g=floor(p.xz/s);float spots=0.;
  for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec2 c=(g+vec2(x,y))*s;if(max(abs(c.x),abs(c.y))>uRoom.x)continue;
   vec3 l=vec3(c.x,H-.05,c.y)-p;float d2=dot(l,l),cs=max(l.y*inversesqrt(d2),0.);
   spots+=pow(cs,6.)*max(dot(n,l*inversesqrt(d2))*.9+.1,0.)*(.55+.9*h21(c))/(1.+d2/(H*H*.55));}
  float far=1./(1.+dot(p.xz,p.xz)/max(400.,uRoom.x*uRoom.x*.5));
  // Raumecken sammeln Dunkelheit
  vec3 e=vec3(uRoom.x-abs(p.x),min(p.y,H-p.y),uRoom.x-abs(p.z));e+=abs(n)*9.;
  float ao=(.45+.55*smoothstep(0.,H*.28,e.x))*(.45+.55*smoothstep(0.,H*.28,e.y))*(.45+.55*smoothstep(0.,H*.28,e.z));
  L+=(vec3(.62,.36,.19)*.18+vec3(.05,.03,.02))*uMood.x*spots;
  if(uMood.y>.01){float up=clamp(n.y*.5+.7,0.,1.),win=windowSun(p)*max(dot(n,vec3(-.60,.30,-.74))+.12,0.);
   L+=(vec3(.075,.125,.31)*(.30+.7*up)+vec3(1.7,.60,.34)*win*.95+vec3(.55,.35,.22)*spots*.12)*uMood.y;}
  L+=(vec3(.70,.80,.90)*spots*1.05+vec3(.15,.19,.24))*uMood.z*(.35+.65*far);
  L+=(vec3(.05,.035,.025)*spots*.30+vec3(.0025,.003,.005))*uMood.w;
  L*=(.45+.55*far)*ao;}
 else if(uScene==3){float low=exp(-max(p.y,0.)*.22),pulse=.85+.15*vn(p.xz*.3+uTime*.09);
  L+=moodMix(vec3(1.10,.27,.045),vec3(.72,.16,.20),vec3(.16,.46,.72),vec3(.22,.05,.008))*(.25+.75*clamp(.5-n.y*.5+.25*length(n.xz),0.,1.))*(.35+.8*low)*pulse
    +moodMix(vec3(.05,.022,.015),vec3(.03,.025,.075),vec3(.05,.08,.11),vec3(.003,.002,.002));}
 else if(uScene==4){float r=length(p.xz);
  L+=sunW()*(.26+caustic(p.xz+vec2(p.y*.4,-p.y*.3),smoothstep(5.,24.,r))*1.15)*clamp(n.y*.75+.35,0.,1.)+waterCol(.6)*.8;}
 else if(uScene==5){float vis=1.;{vec2 q=p.xz+vec2(.33,-.39)*(23.-p.y)/.86;vis=smoothstep(9.8,8.2,length(q));}
  vec3 sc=moodMix(vec3(1.35,.86,.46),vec3(.26,.42,.90),vec3(.86,.95,1.08),vec3(.07,.11,.21)),am=moodMix(vec3(.26,.17,.12),vec3(.075,.10,.22),vec3(.27,.31,.39),vec3(.008,.011,.022));
  L+=sc*max(dot(n,vec3(.33,.86,-.39)),0.)*vis*1.25+am*(.62+.38*n.y)+sc*.10*max(dot(n,vec3(-.55,.2,.6)),0.);}
 else if(uScene==6){ // Mondlicht kalt, Feuer warm, sonst tiefe Nacht
  L+=vec3(.16,.25,.46)*max(dot(n,vec3(-.437,.372,-.819)),0.)*.95+vec3(.007,.011,.022)*(.7+.3*n.y);
  for(int i=0;i<3;i++){vec3 l=vec3(i==0?-6.:i==1?7.4:3.2,.55,i==0?-4.8:i==1?-7.6:10.6)-p;float d2=dot(l,l),fl=.8+.32*vn(vec2(uTime*3.1+float(i)*13.,float(i)))*vn(vec2(uTime*1.3,float(i)*5.));
   L+=vec3(3.4,1.05,.22)*fl*max(dot(n,l*inversesqrt(d2))*.85+.15,0.)/(1.+d2*.42);}}
 else if(uScene==8){L+=vec3(1.7,1.62,1.52)*max(dot(n,vec3(.905,.122,.408)),0.)+vec3(.03,.045,.08);}
 else if(uScene==9){L+=vec3(1.5,.75,.28)*max(dot(n,vec3(-.119,.149,-.981)),0.)+vec3(.55,.52,.50)*max(dot(n,vec3(.55,.62,.35)),0.)+vec3(.05,.12,.18)*max(dot(n,vec3(.38,.20,.90)),0.)+.02;}
 else if(uScene==7){L+=moodMix(vec3(1.6,.80,.36),vec3(.14,.10,.16),vec3(.6,.66,.72),vec3(.04,.05,.10))*max(dot(n,vec3(-.585,.215,-.782))*1.2,0.)+moodMix(vec3(.20,.14,.13),vec3(.07,.10,.20),vec3(.22,.26,.31),vec3(.007,.010,.019));}
 else if(uScene==2){vec3 m=vec3(-.438,.302,-.847);
  L+=moodMix(vec3(1.25,.60,.24),vec3(.32,.58,.60),vec3(.60,.72,.88),vec3(.10,.06,.05))*max(dot(n,m)*1.2,0.)
    +moodMix(vec3(.17,.12,.13),vec3(.035,.055,.10),vec3(.15,.19,.26),vec3(.005,.007,.012))*(.6+.4*n.y);}
 else{vec3 sun=normalize(vec3(-.6,.22,-.8));
  L+=(vec3(1.35,.60,.24)*max(dot(n,sun)*1.2,0.)+vec3(.20,.15,.20))*uMood.x+(vec3(.075,.12,.27)+vec3(.35,.12,.06)*max(dot(n,sun),0.))*uMood.y
    +(vec3(.42,.50,.58)*max(dot(n,normalize(vec3(.4,.35,-.85))),0.)+vec3(.22,.26,.31))*uMood.z+vec3(.007,.011,.021)*uMood.w;}
 if(uBlood>0.)L=mix(L,lum(L)*vec3(1.9,.55,.45),uBlood*.7);
 return L+bodyLight(p,n);}

// Lampions aus Papier und Fackelflammen (bis zur Entfernung tmax)
vec3 glows(vec3 o,vec3 d,float tmax){
 if(uMood.x<.01)return vec3(0);vec3 c=vec3(0);
 for(int i=0;i<NLAN;i++){float f=float(i);vec3 l=lanternPos(i)-o;float t=dot(l,d);if(t<0.||t>tmax)continue;vec3 q=d*t-l;q.y*=.86;float r=length(q)/.17,px=uPix0*t/.17;vec3 col=lanternCol(f);
  if(r<1.+px){float z=sqrt(max(1.-r*r,0.)),y=q.y/.17;
   float rib=.86+.14*sin(asin(clamp(y,-1.,1.))*26.),cap_=smoothstep(.97,.90,abs(y));
   // Kerze innen: unten heller, zum Rand hin sattes Papier
   float core=exp(-(q.x*q.x+q.z*q.z+sq(q.y+.045))*60.);
   c+=(col*(.55+.55*z)*rib+vec3(1.2,.72,.30)*core*.9)*cap_*smoothstep(1.+px,1.-px,r);}
  c+=col*.055*exp(-r*.95);}
 for(int i=0;i<NTOR;i++){vec3 top=torchPos(i);vec3 l=top-o;float t=dot(l,d);
  if(t>0.&&t<tmax){vec3 q=d*t-l;q.y-=.10;float s=length(q.xz)*sign(q.x+q.z),f=float(i);
   s+=(vn(vec2(q.y*5.-uTime*2.6,f*9.))-.5)*.16*smoothstep(-.02,.35,q.y);
   float h=q.y/(.34+.08*sin(uTime*1.9+f)),w=.075*sqrt(max(h+.12,0.))*(1.-h)*1.75;
   float fl=h>-.12&&h<1.?smoothstep(w,w*.25,abs(s)):0.;
   c+=mix(vec3(2.6,1.5,.55),vec3(1.9,.52,.08),clamp(h*1.2+abs(s)*7.,0.,1.))*fl*(1.05-.5*h)+vec3(.12,.20,.55)*fl*smoothstep(.10,-.1,h)*.6
     +vec3(1.6,.50,.10)*.11*exp(-length(q)*3.6)*flick(f);}}
 return c*uMood.x;}

uniform int uPed; uniform float uPedH;
// Ellipsoid bzw. Zylinder (r.y sehr groß), oben und unten flach abgeschnitten
void ellHit(vec3 o,vec3 d,vec3 c,vec3 r,float y0,float y1,inout float best,inout vec3 bn){
 vec3 q=(o-c)/r,v=d/r;float a=dot(v,v),b=dot(q,v),h=b*b-a*(dot(q,q)-1.);if(h<0.)return;h=sqrt(h);
 float t0=(-b-h)/a,t1=(-b+h)/a;vec3 n=(q+v*t0)/r;
 if(abs(d.y)>1e-6){float ta=(y0-o.y)/d.y,tb=(y1-o.y)/d.y,lo=min(ta,tb),hi=max(ta,tb);if(lo>t0){t0=lo;n=vec3(0,-sign(d.y),0);}t1=min(t1,hi);}
 else if(o.y<y0||o.y>y1)return;
 if(t0<t1&&t0>0.&&t0<best){best=t0;bn=normalize(n);}}
// Sechskantsäule
void hexHit(vec3 o,vec3 d,vec2 c,float a,float h,inout float best,inout vec3 bn){
 float t0=0.,t1=best;vec3 n=vec3(0,1,0);vec3 q=o-vec3(c.x,0,c.y);
 for(int i=0;i<8;i++){vec3 m;float k;
  if(i<6){float g=float(i)*1.0471976;m=vec3(cos(g),0,sin(g));k=a;}else if(i==6){m=vec3(0,1,0);k=h;}else{m=vec3(0,-1,0);k=0.;}
  float den=dot(m,d),num=k-dot(m,q);
  if(abs(den)<1e-6){if(num<0.)return;}else{float x=num/den;if(den<0.){if(x>t0){t0=x;n=m;}}else t1=min(t1,x);}}
 if(t0<t1&&t0>0.&&t0<best){best=t0;bn=n;}}
float pedHit(vec3 o,vec3 d,float tmax,out vec3 pn){
 pn=vec3(0,1,0);if(uPed>=7)return -1.;
 float best=tmax,R=uPedR,H=uPedH;vec3 c=vec3(uC.x,0,uC.z);
 // grobe Hülle: Strahlen weit daneben sofort verwerfen
 {vec2 q=o.xz-c.xz;float a=dot(d.xz,d.xz),b=dot(q,d.xz),e=R*2.8;if(b*b-a*(dot(q,q)-e*e)<0.)return -1.;}
 if(uPed==1)ellHit(o,d,c,vec3(R,1e4,R),0.,H,best,pn);
 else if(uPed==2){float s=R*.42;
  for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){int ring=(abs(i)+abs(j)+abs(i+j))/2;if(ring>2)continue;
   vec2 g=vec2(float(i)+float(j)*.5,float(j)*.8660254)*s*2.;float h=h21(vec2(float(i),float(j))+4.);
   float hh=ring==0?H:ring==1?H*(.86+.13*h):H*(.3+.45*h);
   hexHit(o,d,c.xz+g,s*.97,hh,best,pn);}}
 else if(uPed==3){float t0=0.,t1=tmax;vec3 n=vec3(0,1,0);vec3 q=o-c;
  for(int i=0;i<13;i++){vec3 m;float k;
   if(i<11){float g=float(i)*.5712,h=h21(vec2(float(i),9.));float t=.2+.9*h21(vec2(float(i),2.))*R/max(H,.05)*.5;
    m=vec3(cos(g+h*.3),t,sin(g+h*.3));k=R*(.98+.38*h)+t*H*.75;}
   else if(i==11){m=vec3(0,1,0);k=H;}else{m=vec3(0,-1,0);k=0.;}
   float den=dot(m,d),num=k-dot(m,q);
   if(abs(den)<1e-6){if(num<0.)return -1.;}else{float x=num/den;if(den<0.){if(x>t0){t0=x;n=m;}}else t1=min(t1,x);}}
  if(t0<t1&&t0>0.){best=t0;pn=normalize(n);}}
 else if(uPed==4){
  ellHit(o,d,c+vec3(R*.10,H*.23,0),vec3(R*1.55,H*.30,R*1.35),0.,H*.47,best,pn);
  ellHit(o,d,c+vec3(-R*.12,H*.59,R*.06),vec3(R*1.15,H*.19,R*1.25),H*.45,H*.74,best,pn);
  ellHit(o,d,c+vec3(R*.04,H*.86,-R*.03),vec3(R*1.0,H*.19,R*.95),H*.72,H,best,pn);}
 else if(uPed==5)ellHit(o,d,c,vec3(R*2.3,H*1.35,R*2.3),0.,H,best,pn);
 else if(uPed==6)ellHit(o,d,c,vec3(R*1.35,1e4,R*1.35),0.,H,best,pn);
 else{float t0=0.,t1=tmax;
  for(int i=0;i<12;i++){vec3 m;float k;
   if(i<10){float a=float(i)*.6283185;m=vec3(cos(a),0,sin(a));k=R+dot(m.xz,uC.xz);}else if(i==10){m=vec3(0,1,0);k=H;}else{m=vec3(0,-1,0);k=0.;}
   float den=dot(m,d),num=k-dot(m,o);
   if(abs(den)<1e-6){if(num<0.)return -1.;}else{float x=num/den;if(den<0.){if(x>t0){t0=x;pn=m;}}else t1=min(t1,x);}}
  if(t0<t1&&t0>0.)best=t0;}
 return best<tmax?best:-1.;}
// Raureif: feine, gefiederte Kristalle, die sich an Kanten und in Mulden sammeln
vec3 frost(vec3 alb,vec2 p,float amt){if(amt<.01)return alb;
 float mask=smoothstep(.25,.80,fbm(p*.45+3.)*.75+vn(p*2.1)*.3);
 vec2 q=p*7.+(vec2(vn(p*3.),vn(p*3.+9.))-.5)*3.;float fe=1.-abs(vn(q)*2.-1.),f2=1.-abs(vn(q*2.7+5.)*2.-1.);
 float ice=mask*(.35+.65*smoothstep(.55,1.,fe*.6+f2*.45));
 float g=dot(alb,vec3(.33));return mix(mix(alb,vec3(g)*vec3(.93,1.,1.08),amt*.55),vec3(.50,.55,.60),amt*ice*.72);}

// Farbe des Sockels je nach Material; n darf für das Relief verändert werden
vec3 pedColor(vec3 p,inout vec3 n,float fp){
 vec3 q=p-vec3(uC.x,0,uC.z);float a=atan(q.z,q.x),r=length(q.xz),det=clamp(1.5-fp*25.,0.,1.);
 vec2 s=abs(n.y)>.6?q.xz:vec2(a*uPedR,q.y);vec3 alb=vec3(.028,.022,.019);
 if(uPed==1){ // Nussholz: Jahresringe oben, Faser seitlich
  float g=n.y>.6?r*38.+fbm(q.xz*5.)*5.:a*uPedR*30.+fbm(vec2(a*uPedR*7.,q.y*2.))*7.;
  float ring=mix(.5,smoothstep(.15,.85,.5+.5*sin(g)),det);
  alb=mix(vec3(.050,.022,.009),vec3(.20,.095,.035),ring)*(.8+.4*vn(s*40.));
  if(n.y>.6)alb*=.7+.5*smoothstep(uPedR,uPedR*.9,r);}
 else if(uPed>=2&&uPed<=4){
  float h=fbm(s*7.),hx=fbm(s*7.+vec2(.25,0)),hy=fbm(s*7.+vec2(0,.25));
  vec3 t1=abs(n.y)>.6?vec3(1,0,0):vec3(-sin(a),0,cos(a)),t2=abs(n.y)>.6?vec3(0,0,1):vec3(0,1,0);
  n=normalize(n+(t1*(h-hx)+t2*(h-hy))*1.6*det);
  if(uPed==2)alb=vec3(.050,.046,.052)*(.55+.9*h);
  else if(uPed==3&&uScene==5)alb=vec3(.50,.48,.45)*(.55+.9*h);
  else if(uPed==3){float strata=abs(fract(q.y*11.+h*1.8)-.5)*2.;
   alb=(uScene==2?vec3(.24,.11,.05):uScene==3?vec3(.085,.050,.038):vec3(.15,.135,.12))*(.45+1.0*h)*(.72+.28*smoothstep(0.,.3,strata));}
  else{float id=floor(min(q.y/uPedH,.99)*3.2);alb=mix(vec3(.11,.105,.10),vec3(.19,.15,.11),h21(vec2(id,5.)))*(.55+.9*h);
   alb*=1.+(h21(floor(s*150.))-.5)*.7*det;}}
 else if(uPed==5){float rip=sin((q.x*.87+q.z*.49)*34.+fbm(q.xz*3.)*7.);
  alb=vec3(.52,.40,.24)*(.75+.35*fbm(s*5.))*(1.+rip*.14*det)*(1.+(h21(floor(s*130.))-.5)*.45*det);}
 else if(uPed==6)alb=vec3(.012,.012,.016);
 if(n.y>.5&&uScene!=4&&uPed!=6)alb=frost(alb,q.xz,uMood.z*.6);
 return alb;}

// Fackelstiele
vec3 poles(vec3 o,vec3 d,inout float t,vec3 c){
 if(uMood.x<.05)return c;
 for(int i=0;i<6;i++){vec3 p=torchPos(i);vec2 oc=o.xz-p.xz;float a=dot(d.xz,d.xz),b=dot(oc,d.xz),h=b*b-a*(dot(oc,oc)-.0016);
  if(h<0.)continue;float x=(-b-sqrt(h))/a;if(x<0.||x>t||o.y+d.y*x>p.y||o.y+d.y*x<0.)continue;t=x;c=vec3(.03,.018,.01);}
 return c;}

// Presskork: Granulat verschiedener Größe, Poren, kaum sichtbare Plattenfugen
vec3 cork(vec2 p,float fp){
 vec2 pan=floor(p/vec2(.6,.9));vec3 base=mix(vec3(.112,.062,.036),vec3(.138,.079,.045),h21(pan));
 float detail=clamp(1.3-fp*40.,0.,1.);
 if(detail>0.){float id;vec2 q=p*44.+vec2(vn(p*17.),vn(p*19.+4.))*1.6;float e=cells(q,id);
  vec3 grain=base*(.50+1.15*id*id)*(.80+.30*smoothstep(0.,.3,e));
  grain=mix(grain,vec3(.27,.17,.095),smoothstep(.91,.97,id)*.6);
  grain*=1.-min(smoothstep(.70,.86,vn(p*37.+11.))*.65+smoothstep(.72,.84,vn(p*120.))*.5,.8);base=mix(base*.92,grain,detail);}
 base*=.70+.36*fbm(p*.9)+.22*fbm(p*3.3+4.);
 vec2 e=abs(fract(p/vec2(.6,.9)+.5)-.5)*vec2(.6,.9);
 return base*(1.-.20*smoothstep(.006,0.,min(e.x,e.y))*detail);}
// Geölte Dielen mit Jahresringen, Ästen und Fugen; tilt: kleine Neigung je Diele für die Spiegelung
vec3 planks(vec2 p,float fp,out vec2 tilt,out float gloss){float row=floor(p.y/.17);float x=p.x/2.3+h21(vec2(row,3.));
 float id=h21(vec2(row,floor(x)));tilt=vec2(h21(vec2(row,floor(x)+5.))-.5,(id-.5)*.6+(fract(p.y/.17)-.5)*.5)*.022;
 vec3 c=mix(vec3(.30,.150,.062),vec3(.49,.285,.135),id*.75+.12);c=mix(c,vec3(lum(c))*vec3(1.18,.98,.78),.22);
 float det=clamp(1.25-fp*22.,0.,1.);vec2 g=vec2(p.x*.55+id*40.,p.y*6.);
 float kn=vn(vec2(p.x*.9+id*60.,row*.7+id*9.)),ring=vn(g+vec2(0,kn*4.))*7.+smoothstep(.72,.95,kn)*9.;
 float line=.5+.5*sin(ring*6.2831853);
 c*=mix(1.,.80+.24*line+.16*(vn(vec2(p.x*9.,p.y*260.))-.3),det);c*=.88+.24*vn(vec2(p.x*.5+id*7.,row));
 float seam=smoothstep(0.,.004,abs(fract(p.y/.17+.5)-.5)*.17)*smoothstep(0.,.004,abs(fract(x+.5)-.5)*2.3);
 gloss=mix(.85,seam*(.75+.25*line),det);return c*mix(.95,.35+.65*seam,det);}

vec3 windows(vec3 o,vec3 d){ // Abendhimmel samt Hügelkette hinter den Fenstern
 vec3 s=skyColor(normalize(vec3(d.x,max(d.y,0.)*.85+.012,d.z)));float u=atan(d.z,d.x);
 float far=.060+.05*fbm(vec2(u*5.,4.)),near=.022+.045*fbm(vec2(u*9.,1.))+.012*vn(vec2(u*70.,3.));
 s=mix(s,vec3(.045,.060,.145)+skyBase(vec3(d.x,.02,d.z))*.16,smoothstep(.004,-.004,d.y-far));
 if(uBirds==1)s=flocks(s,d);if(d.y<near){s=vec3(.006,.010,.026);vec2 g=vec2(u*230.,d.y*300.),i=floor(g);float l=h21(i);
  s+=(l>.995?vec3(.7,.85,1.):vec3(1.,.58,.22))*step(.975,l)*smoothstep(.45,.0,length(g-i-.5))*1.1*(.85+.15*sin(uTime+l*900.));}
 return s;}
vec3 gallery(vec3 o,vec3 d,out float t){
 vec3 lo=vec3(-uRoom.x,0,-uRoom.x),hi=vec3(uRoom.x,uRoom.y,uRoom.x);
 vec3 tt=(mix(lo,hi,step(0.,d))-o)/d;t=min(tt.x,min(tt.y,tt.z));
 vec3 n=t==tt.x?vec3(-sign(d.x),0,0):t==tt.y?vec3(0,-sign(d.y),0):vec3(0,0,-sign(d.z));
 vec3 p=o+d*t;float fp=t*uPix0/max(abs(dot(n,d)),.15);vec3 c;vec2 tilt=vec2(0);float gloss=0.,open=0.;
 if(uMood.y>0.){if(abs(n.y)<.5)open=archMask(abs(n.x)>.5?p.z:p.x,p.y,.012+fp*.5);
  else if(n.y<-.5){float m=max(abs(p.x),abs(p.z));open=smoothstep(.02,-.02,m-uRoom.x*.62)*smoothstep(.02,.05,min(abs(fract(p.x/1.6)-.5),abs(fract(p.z/1.6)-.5))*1.6);}}
 if(n.y>.5)c=planks(p.xz,fp,tilt,gloss);else if(n.y<-.5)c=vec3(.035,.026,.020);else c=cork(abs(n.x)>.5?p.zy:p.xy,fp);
 float edge=n.y>.5?1.:mix(1.,.55,smoothstep(0.,uRoom.y*.7,p.y));
 c=frost(c,abs(n.x)>.5?p.zy:abs(n.y)>.5?p.xz:p.xy,uMood.z*(n.y<-.5?.2:edge));
 float con=1.;if(n.y>.5)con=mix(.22,1.,smoothstep(uPedR*.85,uPedR*2.,length(p.xz-uC.xz)));
 c*=lightAt(p,n)*con;
 if(n.y>.5){ // Politur: Fenster und Lampions spiegeln sich, je Diele leicht versetzt
  vec3 r=reflect(d,normalize(vec3(tilt.x,1.,tilt.y)));r.y=abs(r.y);
  float fr=(.035+.60*pow(1.-max(-d.y,0.),5.))*gloss*(1.-uMood.z*.45);gMir=(.10+fr*.9)*con;
  vec3 e=vec3(0);
  if(uMood.y>.01){float rx=(r.x>0.?uRoom.x-p.x:-uRoom.x-p.x)/r.x,rz=(r.z>0.?uRoom.x-p.z:-uRoom.x-p.z)/r.z,rt=min(rx,rz);vec3 q=p+r*rt;
   e+=windows(p,r)*archMask(rx<rz?q.z:q.x,q.y,.05+rt*.02)*step(q.y,uRoom.y)*uMood.y;}
  e+=glows(p,r,60.);c+=e*fr*con*1.5;}
 if(n.y<-.5){float s=max(3.2,uRoom.y*1.15);vec2 q=p.xz-floor(p.xz/s+.5)*s;
  c+=moodMix(vec3(1.6,1.,.55)*.35,vec3(1.6,1.,.55)*.3,vec3(1.8,2.,2.2),vec3(.12,.08,.05))*smoothstep(.11,.07,length(q))*(1.-open*uMood.y);}
 if(open*uMood.y>0.)c=mix(c,windows(o,d)*1.1,open*uMood.y);
 // Luft: warmer Dunst, kalter Hauch
 c+=(vec3(.050,.020,.008)*uMood.x+vec3(.010,.014,.032)*uMood.y)*(1.-exp(-t*.045));
 c=mix(c,vec3(.20,.24,.285),uMood.z*(1.-exp(-t*.020))*.62*(1.2-.5*clamp(p.y/uRoom.y,0.,1.)));
 c+=moodMix(vec3(.85,.42,.16),vec3(.40,.34,.45),vec3(.75,.80,.85),vec3(.0))*motes(o,d,t,uMood.z>.5?.05:-.006,.035,.07+.10*uMood.z)*.28;
 return c;}

// ── Offene See ──
vec2 waves(vec2 p,float t){vec2 gr=vec2(0);
 for(int i=0;i<7;i++){float f=float(i),ang=.55+sin(f*2.4)*.95;vec2 k=vec2(cos(ang),sin(ang))*(.42*pow(1.58,f));
  float l=length(k),ph=dot(k,p)+uTime*sqrt(9.81*l)*.62+vn(p*.11*(f+1.)+f*9.)*5.;
  gr+=k*(cos(ph)+.35*cos(2.*ph+.6))*(.082*pow(.555,f))*clamp(1.7-l*t*uPix0*12.,0.,1.);}
 float k=clamp(1.4-t*uPix0*60.,0.,1.);
 gr+=((vec2(vn(p*3.1+uTime*.6),vn(p*3.1-uTime*.5+5.))-.5)*.10+(vec2(vn(p*8.3-uTime*.9),vn(p*8.3+uTime*.8+5.))-.5)*.07)*k;return gr;}
vec3 seascape(vec3 o,vec3 d,out float t){
 float Rs=max(uPedR*3.,3.2);vec3 c;t=600.;
 if(d.y<-1e-4){float ts=-o.y/d.y;vec3 p=o+d*ts;float a=atan(p.z,p.x),r=length(p.xz);vec2 u=p.xz/max(r,1e-4);
  float shore=Rs*(1.+.34*(vn(u*1.7+4.)-.5)+.16*(vn(u*4.1)-.5)+.05*(vn(u*13.)-.5));
  // Auflaufende Wellen: langsam herauf, langsamer zurück, jede Stelle zu ihrer Zeit
  float ph=uTime*.085+vn(u*1.3)*1.7,k=fract(ph),surge=(k<.3?smoothstep(0.,.3,k):1.-smoothstep(.3,1.,k))*(.45+.55*h21(vec2(floor(ph),2.)));
  float edge=shore+surge*.85-.30+.10*(vn(p.xz*3.)-.5);
  if(r<edge){t=ts;float fp=t*uPix0/max(-d.y,.1),near=clamp(1.-fp*80.,0.,1.);
   float w=r*.9+vn(p.xz*.7)*3.2+vn(p.xz*2.)*.35,rp=vn(vec2(w*5.,3.));
   float x=(p.x*.8+p.z*.6)*13.+vn(p.xz*1.1)*9.,rip=abs(fract(x/6.2831853)-.5)*2.;
   float slope=cos(x)*.13*clamp(1.-fp*14.,0.,1.)*smoothstep(shore-.3,shore-1.6,r);
   vec3 n=normalize(vec3(-slope*.8+u.x*.10,1.,-slope*.6+u.y*.10));
   vec3 sand=mix(vec3(.42,.315,.20),vec3(.56,.45,.30),fbm(p.xz*1.3))*(.86+.2*vn(p.xz*21.))*(1.+(h21(floor(p.xz*170.))-.5)*.34*near);
   sand*=1.-.22*rip*rip*clamp(1.-fp*14.,0.,1.)*smoothstep(shore-.3,shore-1.6,r);
   // Spülsaum: dunkler Tang und Muschelbruch in alten Hochwasserlinien
   float line=exp(-sq((r-shore+1.05+.45*(vn(u*6.)-.5))/.05))*smoothstep(.50,.80,vn(p.xz*23.))*smoothstep(.3,.6,vn(u*4.+9.));sand=mix(sand,vec3(.085,.065,.040),line*.65);
   sand=frost(sand,p.xz,uMood.z*.85*smoothstep(shore-.2,shore-1.4,r));
   float wet=smoothstep(shore-.75,shore-.1,r);sand*=mix(1.,.42,wet);
   c=sand*lightAt(p,n)*mix(.25,1.,smoothstep(uPedR*.8,uPedR*1.8,r));
   // nasser Sand hält den Himmel fest
   float film=wet*(.45+.55*smoothstep(edge-.9,edge,r)),fr=.04+.8*pow(1.-max(-d.y,0.),4.);vec3 rr=reflect(d,normalize(vec3(slope*.05,1.,0.)));
   c=mix(c,skyColor(rr),film*fr);gMir=film*(.03+fr*.6);
   float id,lace=cells(p.xz*5.+(vec2(vn(p.xz*3.+uTime*.1),vn(p.xz*3.+7.))-.5)*2.,id);
   float foam=smoothstep(.10,0.,edge-r)+smoothstep(.75,0.,edge-r)*(1.-smoothstep(.02,.20,lace))*.75*(k<.3?1.:1.-k*.8);
   vec3 fc=skyBase(vec3(0,.35,0))*.75+lightAt(p,vec3(0,1,0))*.42;
   c=mix(c,fc,clamp(foam,0.,1.)*.85)+vec3(.015,.33,.42)*uMood.w*foam*.8*vn(p.xz*13.);}
  else{ts=(-.04-o.y)/d.y;p=o+d*ts;t=ts;vec2 gr=waves(p.xz,t);
   vec3 n=normalize(vec3(-gr.x,1,-gr.y));vec3 rd=reflect(d,n);rd.y=abs(rd.y)+.012+.05*smoothstep(20.,200.,t);rd=normalize(rd);
   float nv=max(dot(n,-d),0.),fr=.02+.98*pow(1.-nv,5.);fr=mix(fr,fr*.75,smoothstep(20.,250.,t));
   vec3 deep=moodMix(vec3(.010,.040,.050),vec3(.004,.016,.042),vec3(.045,.075,.085),vec3(.0006,.003,.005));
   vec3 body=moodMix(vec3(.10,.16,.12),vec3(.015,.06,.10),vec3(.10,.17,.17),vec3(.001,.006,.009));
   // Licht scheint durch die Wellenkämme, vor der Sandbank wird es flach und hell
   float crest=clamp(dot(gr,normalize(SUNW.xz))*2.2+.15,0.,1.),shal=smoothstep(edge+3.2,edge,r);
   c=mix(deep+body*(crest*.55+shal*.8),skyColor(rd),fr);
   float sp=max(dot(rd,SUNW),0.),gl=vn(p.xz*vec2(5.,5.)+uTime*.8);
   c+=vec3(2.2,1.05,.42)*uMood.x*pow(sp,160.)*(.35+1.6*gl*gl*gl)+vec3(.55,.20,.10)*uMood.y*pow(sp,40.)*.5+vec3(.8,.85,.85)*uMood.z*pow(max(dot(rd,normalize(vec3(.4,.35,-.85))),0.),220.)*(.3+gl);
   vec3 tl=normalize(uC-p);c+=ledTint(vec3(0,0,1))*uLamp*pow(max(dot(rd,tl),0.),90.)*.55*min(1.,uRad*uRad*14./dot(uC-p,uC-p));
   float id,lace=cells(p.xz*2.6+(vec2(vn(p.xz*1.7+uTime*.12),vn(p.xz*1.7+7.-uTime*.1))-.5)*2.4,id),zone=smoothstep(edge+1.9,edge,r);
   float foam=zone*(1.-smoothstep(.02,.16+.2*zone,lace))*(.35+.65*surge)+smoothstep(edge+.22,edge+.02,r)*.8;
   float caps=smoothstep(.62,.80,crest+vn(p.xz*1.4+uTime*.2)*.35)*smoothstep(90.,12.,t)*(1.-smoothstep(.05,.3,lace))*.5*uMood.z;
   vec3 fc=skyBase(vec3(0,.35,0))*.75+vec3(.10,.07,.05)*uMood.x+vec3(.003);
   c=mix(c,fc,clamp(foam+caps,0.,1.)*.8);
   // Meeresleuchten in der Nacht: Plankton glimmt, wo Wasser sich bewegt
   float bio=zone*(.12+surge)*vn(p.xz*3.)+smoothstep(.55,.95,crest+vn(p.xz*.6+uTime*.05)*.45)*.35*smoothstep(40.,5.,t);
   c+=vec3(.010,.30,.40)*uMood.w*bio*(.45+1.4*pow(vn(p.xz*17.+uTime*.3),3.));
   vec3 hz=skyBase(normalize(vec3(d.x,.012,d.z)));
   c=mix(c,hz,smoothstep(60.,560.,t)*.92);
   // Seerauch bei Frost
   float sm=fbm(vec2(atan(d.z,d.x)*9.,t*.03)+vec2(uTime*.02,-uTime*.01));c=mix(c,hz*1.02,uMood.z*smoothstep(6.,70.,t)*(.25+.75*sm));}}
 else{c=skyColor(d);if(uBirds==1)c=flocks(c,d);float a=atan(d.z,d.x);
  c=mix(c,skyBase(vec3(d.x,.02,d.z)),uMood.z*smoothstep(.10,0.,d.y+.05*(fbm(vec2(a*11.+uTime*.02,uTime*.015))-.5))*.8);}
 c+=vec3(.55,.60,.64)*uMood.z*motes(o,d,t,.16,.05,.30)*.55;
 return c;}

// ── Felsenreich unter großem Mond: gemeißelte Türme über einem Wolkenmeer ──
const vec3 MOON=vec3(-.438,.302,-.847);
vec3 moonCol(){return moodMix(vec3(1.45,.82,.36),vec3(.66,.96,.92),vec3(.95,1.05,1.18),vec3(.34,.15,.08));}
vec3 rockBase(vec3 d){float h=max(d.y,0.),m=max(dot(d,MOON),0.);
 vec3 hor=moodMix(vec3(.86,.47,.22),vec3(.20,.37,.41),vec3(.52,.61,.69),vec3(.026,.030,.044));
 vec3 mid=moodMix(vec3(.36,.25,.24),vec3(.075,.13,.23),vec3(.25,.35,.48),vec3(.008,.011,.022));
 vec3 zen=moodMix(vec3(.060,.080,.130),vec3(.014,.020,.080),vec3(.060,.11,.21),vec3(.002,.003,.009));
 vec3 c=mix(mix(hor,mid,smoothstep(0.,.28,h)),zen,smoothstep(.12,.85,h));
 c+=moonCol()*(.22*pow(m,14.)+.10*pow(m,3.));if(uBlood>0.)c=mix(c,bloodSky(d),uBlood);return c;}
vec3 rockSky(vec3 d){
 float h=max(d.y,0.);vec3 c=rockBase(d);c+=night(d,h)*moodF(vec4(.10,.55,.12,.9))*(1.-uBlood);
 vec3 ex=normalize(cross(MOON,vec3(0,1,0))),ey=cross(ex,MOON);vec2 m=vec2(dot(d,ex),dot(d,ey))/.155;float front=step(0.,dot(d,MOON)),r=length(m);
 float disk=smoothstep(1.,1.-uPix0*9.,r)*front;
 if(r<1.02&&front>0.){float z=sqrt(max(1.-r*r,0.));vec2 s=m/(.55+.45*z);
  float mare=smoothstep(.42,.62,fbm5(s*1.35+vec2(4.3,1.2))),id,cr=cells(s*4.2+2.,id),c2=cells(s*9.,id);
  float rough=fbm5(s*7.);float ray=smoothstep(.75,.0,length(s-vec2(.25,-.55)))*.25*vn(vec2(atan(s.y+.55,s.x-.25)*7.,1.));
  float rel=mix(1.05,.60,mare)*(.82+.34*rough)*(.93+.12*smoothstep(0.,.12,cr))*(.96+.08*smoothstep(0.,.12,c2))+ray;
  c=mix(c,moonCol()*rel*(.50+.50*pow(z,.45)),disk);}
 for(int k=0;k<2;k++){vec3 P=k==0?vec3(.820,.480,-.311):vec3(.250,.640,.727);float R=k==0?.042:.020;
  vec3 a=normalize(cross(P,vec3(0,1,0))),b=cross(a,P);vec2 q=vec2(dot(d,a),dot(d,b))/R;float l=dot(q,q);
  if(l<1.&&dot(d,P)>0.){vec3 n=vec3(q,sqrt(1.-l));vec3 sun=normalize(vec3(dot(MOON,a),dot(MOON,b),.25));
   float band=.75+.4*vn(vec2(q.y*6.+float(k)*9.,q.x*.8));c=mix(c,moonCol()*band*smoothstep(-.05,.9,dot(n,sun))*.75+c*.5,smoothstep(1.,.88,l));}}
 // Nordlicht in kalten und blauen Stunden: langsam wehende Vorhänge
 float au=uMood.z*.75+uMood.y*.55+uMood.w*.20;
 if(d.y>.05&&au>.01){vec2 q=d.xz/(h+.22);float x=q.x*.9+q.y*.35+1.6*vn(q*.55+uTime*.012),fold=vn(vec2(x*1.6,uTime*.02))+.5*vn(vec2(x*4.1+3.,uTime*.03));
  float cur=exp(-sq((q.y*.55-q.x*.30-.9+fold*1.4)*1.25)),ray=.55+.45*vn(vec2(x*15.+fold*5.,uTime*.05));
  c+=au*cur*ray*smoothstep(.05,.28,h)*mix(vec3(.05,.34,.22),vec3(.24,.08,.30),smoothstep(.25,.75,h))*.75;}
 // ruhige Wolkenbänke mit Lichtsaum zur Mondseite
 if(d.y>-.02){vec2 q=d.xz/(h+.17);q=mat2(.8,.6,-.6,.8)*q*vec2(.42,.95)+vec2(uTime*.003,0);
  q+=(vec2(vn(q*.8),vn(q*.8+5.2))-.5)*1.1;float n=fbm5(q),n2=fbm5(q+normalize(MOON.xz)*vec2(.12,-.16));
  float dens=smoothstep(.50,.80,n)*smoothstep(.01,.16,d.y)*(1.-.7*smoothstep(.40,.85,h));
  float rim=clamp((n-n2)*3.5+.25,0.,1.),nm=pow(max(dot(d,MOON),0.),6.);
  vec3 body=rockBase(d)*moodF(vec4(.52,.50,.62,.6));
  c=mix(c,body+moonCol()*(rim*(.10+.55*nm)),dens*(.85-.35*disk));}
 return c;}
// Geländehöhe außerhalb des Plateaus
float terr(vec2 p){float r=length(p),n1=vn(p*.0135+vec2(3.3,8.1)),n2=vn(p*.043+vec2(11.,2.)),n3=vn(p*.16+5.);
 // Schneise unter dem Mond: dort bleiben die Türme niedrig und lassen ihn frei
 float gap=smoothstep(.80,.97,dot(p/max(r,1e-3),vec2(-.459,-.888)))*(1.-smoothstep(200.,380.,r)*.55);
 float m=n2+(n1-.5)*.40+(n3-.5)*.20*smoothstep(420.,140.,r),s=smoothstep(.50,.62,m),s2=smoothstep(.60,.75,m),s3=smoothstep(.72,.86,m);
 float g=(.45+.55*smoothstep(35.,150.,r))*(1.-.80*gap);
 float h=-16.+s*11.+(s*18.*n1+s2*(9.+30.*n1)+s3*(8.+26.*n1))*g+n3*5.*s+(vn(p*.33)*2.6*smoothstep(260.,90.,r)+vn(p*.9)*.9*smoothstep(130.,50.,r))*s;
 float far=smoothstep(190.,430.,r);h+=far*(16.+56.*n1*n1+vn(p*.03+9.)*26.)*(1.-.5*gap);
 return mix(-20.,h,smoothstep(34.,56.,r));}
vec3 rockscape(vec3 o,vec3 d,out float t){
 t=600.;vec3 hz=rockBase(normalize(vec3(d.x,.035,d.z)));float md=max(dot(d,MOON),0.);
 float tg=d.y<-1e-4?-o.y/d.y:-1.;
 if(tg>0.){vec3 p=o+d*tg;float r=length(p.xz);vec2 u=p.xz/max(r,1e-4);
  float edge=19.+5.*(vn(u*3.)-.5)+2.5*(vn(u*11.)-.5)+.6*(vn(p.xz*2.)-.5);
  if(r<edge){t=tg;float fp=t*uPix0/max(-d.y,.1),det=clamp(1.3-fp*9.,0.,1.);
   // Sandstein: vom Wind angeschliffene Schichten als fließende Linien
   vec2 q=p.xz*.20;q+=(vec2(vn(q*1.4+2.),vn(q*1.4+9.))-.5)*1.0;float H0=fbm(q+3.)*1.0,hx=fbm(q+vec2(.05,0.)+3.),hz_=fbm(q+vec2(0.,.05)+3.);
   float lay=H0*24.+vn(p.xz*2.7)*.22,f=fract(lay),ly=floor(lay);
   float step_=smoothstep(.0,.12,f)*smoothstep(1.,.80,f);
   vec3 n=normalize(vec3((H0-hx)*5.,1.,(H0-hz_)*5.)+vec3(vn(p.xz*9.)-.5,0.,vn(p.xz*9.+5.)-.5)*.22*det);
   vec3 rock=mix(vec3(.27,.135,.075),vec3(.47,.30,.175),h21(vec2(ly,3.)));rock=mix(rock,vec3(.36,.20,.15),vn(vec2(ly*1.7,2.))*.5);
   rock*=mix(.90,.70+.31*step_,det)*(.84+.22*vn(p.xz*31.)*det+.12*fbm(p.xz*4.));
   float id,e=cells(p.xz*.23+(vec2(vn(p.xz*.9),vn(p.xz*.9+4.))-.5)*.9,id);rock*=1.-.75*(1.-smoothstep(.004,.022+fp*.3,e))*det*smoothstep(.35,.6,vn(p.xz*.3+7.));
   rock=frost(rock,p.xz,uMood.z*.8);
   float con=mix(.22,1.,smoothstep(uPedR*.85,uPedR*2.,r));
   vec3 c=rock*lightAt(p,n)*con;
   // Regenwasser in den Mulden: stiller Spiegel für Mond und Lichtkörper
   float lake=smoothstep(.405,.375,H0+.018*vn(p.xz*5.))*smoothstep(uPedR*1.2,uPedR*1.7,r)*smoothstep(edge,edge-2.,r);
   float damp=smoothstep(.45,.385,H0);c*=mix(1.,.55,damp);
   if(lake>.001){vec2 w=(vec2(vn(p.xz*2.+uTime*.12),vn(p.xz*2.-uTime*.1+7.))-.5)*.012;vec3 rr=reflect(d,normalize(vec3(w.x,1.,w.y)));rr.y=abs(rr.y);
    float fr=.05+.95*pow(1.-max(-d.y,0.),4.);c=mix(c,c*.35+rockSky(rr)*fr,lake);gMir=lake*(.12+fr*.8);}
   c+=moonCol()*.10*smoothstep(edge-.45,edge,r)*(.3+.7*max(-dot(u,normalize(d.xz)),0.));
   return mix(c,hz,smoothstep(12.,26.,r)*.16);}}
 // Wolkenmeer
 float cy=-9.5,tc=d.y<-1e-3?(cy-o.y)/d.y:1e9;
 float x=18.,px=x;bool hit_=false;float maxT=min(tc,440.);
 if(d.y<.42)for(int i=0;i<MARCH;i++){vec3 p=o+d*x;if(x>maxT||p.y>92.)break;float g=p.y-terr(p.xz);if(i==MARCH-1&&g<x*.12){hit_=true;break;} // Schritte verbraucht: streift den Grat
   if(g<0.){float a=px,b=x;for(int j=0;j<6;j++){float m=(a+b)*.5;vec3 q=o+d*m;if(q.y<terr(q.xz))b=m;else a=m;}x=b;hit_=true;break;}
   px=x;x+=max(x*.017,min(g*.32,x*.075));}
 vec3 mc=moonCol();
 if(hit_&&x<maxT){t=x;vec3 p=o+d*x;float e=max(.25,x*.006);
  vec3 n=normalize(vec3(terr(p.xz-vec2(e,0))-terr(p.xz+vec2(e,0)),2.*e,terr(p.xz-vec2(0,e))-terr(p.xz+vec2(0,e))));
  float tw=smoothstep(-.25,.25,abs(n.x)-abs(n.z));vec2 s=p.xy,s_=p.zy+31.;float k=clamp(1.4-x*.004,0.,1.);
  float rg=mix(fbm(s*vec2(.42,.10)+3.),fbm(s_*vec2(.42,.10)+3.),tw)-.5,cr=mix(fbm(s*vec2(1.7,.40)),fbm(s_*vec2(1.7,.40)),tw)-.5;
  n=normalize(n+vec3(n.z,.0,-n.x)*(rg*2.4+cr*1.5*k)+vec3(0,.8,0)*cr*k);float cv_=clamp(.62+rg*1.5+cr*1.2*k,.15,1.15);
  float st=vn(vec2(p.y*.50+vn(p.xz*.05)*1.6,1.))*.6+vn(vec2(p.y*1.7+vn(p.xz*.08)*2.,5.))*.4;
  vec3 rock=mix(moodMix(vec3(.24,.105,.055),vec3(.075,.075,.115),vec3(.15,.175,.215),vec3(.030,.026,.030)),moodMix(vec3(.46,.26,.14),vec3(.14,.155,.19),vec3(.33,.36,.40),vec3(.055,.045,.045)),st)*(.95+.5*cr)*cv_;
  rock=mix(rock,vec3(.55,.60,.66),uMood.z*smoothstep(.45,.75,n.y+.2*vn(p.xz*.5))*.8);
  // Streiflicht mit echtem Schlagschatten
  float sh=1.;for(int i=1;i<(LITE?5:9);i++){float l=float(i*i)*(LITE?2.2:.75);vec3 q=p+MOON*l+vec3(0,.4,0);sh=min(sh,clamp(1.+(q.y-terr(q.xz))/(l*.10+.5),0.,1.));}
  float df=max(dot(n,MOON),0.),ao=smoothstep(-14.,18.,p.y)*.6+.4;
  vec3 c=rock*(mc*df*sh*1.9+rockBase(vec3(0,1,0))*1.5*(.5+.5*n.y)*ao+hz*.30*ao+mc*.10*max(dot(n.xz,-MOON.xz),0.));
  c+=mc*pow(1.-max(dot(n,-d),0.),4.)*pow(md,3.)*.35*sh;
  float fog=1.-exp(-x*moodF(vec4(.0046,.0050,.0062,.0042)));vec3 fc=mix(hz,rockBase(d),.5)+mc*.10*pow(md,6.);
  c=mix(c,fc,fog);
  float mist=smoothstep(3.+x*.03,-9.,p.y+3.*(vn(p.xz*.05+uTime*.02)-.5));return mix(c,fc*.92+mc*.05,mist*.92);}
 if(tc<1e8){t=min(tc,600.);vec3 p=o+d*tc;vec2 q=p.xz*.030+vec2(uTime*.004,uTime*.0015);q+=(vec2(vn(q*1.3),vn(q*1.3+3.))-.5)*.9;
  float n=fbm5(q),n2=fbm5(q+normalize(MOON.xz)*.13),l=clamp((n-n2)*4.2+.42,0.,1.);
  vec3 lo=rockBase(vec3(0,1,0))*1.1+hz*.22,hi=hz*.62+mc*.42;
  vec3 c=mix(lo,hi,l*(.35+.65*smoothstep(.30,.70,n)));return mix(c,hz,1.-exp(-length(p.xz)*.0065));}
 vec3 c=rockSky(d);
 if(uBirds==1)c=flocks(c,d);
 return c;}
vec3 rockAir(vec3 o,vec3 d,float t){return vec3(.55,.62,.70)*uMood.z*motes(o,d,t,.12,.045,.26)*.5;}

// ── Lavahöhle: Tropfsteine als echter Raum, darunter langsam fließende Lava ──
vec3 heat(float x){return x<.35?mix(vec3(.0),vec3(.42,.022,.0),x/.35):x<.7?mix(vec3(.42,.022,0),vec3(1.45,.30,.018),(x-.35)/.35):mix(vec3(1.45,.30,.018),vec3(2.3,1.25,.26),clamp((x-.7)/.3,0.,1.));}
// Abend: Glut; Dämmerung: Rubin und Violett; Kühl: Gletscherlicht; Dunkel: letzte Glut
vec3 lavaTint(vec3 c){float l=lum(c),x=clamp(l*1.25,0.,1.);
 return c*uMood.x+(c*vec3(.72,.55,1.)+vec3(.20,.01,.34)*sqrt(x)*.8)*uMood.y+mix(vec3(.0,.10,.26),vec3(.42,1.05,1.12),x)*sqrt(x)*1.05*uMood.z+c*vec3(.34,.24,.2)*uMood.w;}
vec3 lava(vec2 p,float fp){
 float T=uTime*.016,det=clamp(1.4-fp*3.,0.,1.);
 vec2 q=p*.115;vec2 w=vec2(fbm(q+vec2(T,0)),fbm(q+vec2(5.2,1.3)-vec2(0,T*.8)));
 vec2 w2=vec2(fbm(q*1.7+w*2.6+vec2(T*.6,T)),fbm(q*1.7+w*2.6+9.-T));
 float river=fbm(q*1.1+w2*2.1+vec2(T*1.1,-T*.4));
 float id,e=cells(p*.42+w2*2.6+vec2(uTime*.010,uTime*.004),id),id2,e2=cells(p*1.5+w2*7.+vec2(uTime*.010,0.),id2);
 float open=smoothstep(.505,.60,river+(id-.5)*.10);
 // Seile und Falten der erstarrten Haut
 float rope=vn(p*.9+w2*6.)*5.+river*9.,rl=.5+.5*sin(rope*6.2831853);
 float br=.35+.65*vn(p*.35-uTime*.02);
 float seam=exp(-e*(13.-6.*open))*br+exp(-e2*22.)*.42*det*smoothstep(.30,.55,river);
 float flow=fbm(p*.55+w2*5.+vec2(uTime*.045,0.));
 float hot=mix(seam*.86,.44+.62*(flow-.28)+seam*.25,open*(.75+.25*smoothstep(0.,.25,e)));
 hot+=.045*sin(uTime*.35+id*30.)*(1.-open);
 vec3 c=vec3(.020,.015,.015)*(.45+.95*rl*det+.4*vn(p*11.)*det)*(1.-open)*(uMood.x+uMood.y+uMood.z*1.5+uMood.w*.4);
 return c+lavaTint(heat(clamp(hot,0.,1.)));}
vec3 caveAir(){return moodMix(vec3(.085,.024,.010),vec3(.045,.014,.056),vec3(.018,.048,.072),vec3(.007,.0025,.0015));}
vec2 caveLH(vec2 p){float r=length(p),H=uRoom.y+2.;
 float a=vn(p*.17+vec2(3.,11.)),b=vn(p*.23+vec2(41.,7.)),c=vn(p*.71+9.),e=vn(p*2.3);
 float wall=smoothstep(30.,43.,r)*22.,far=smoothstep(8.,15.,r),pil=smoothstep(.76,.90,vn(p*.105+vec2(20.,33.)))*far;
 float lo=-1.3+(a*a*a*a*14.+pil*11.)*far+c*1.0*far+e*.22+wall*(.6+.6*a);
 float hi=H+1.-b*b*b*b*(6.+13.*far)-pil*12.-c*1.5-e*.35-wall*(.5+.5*b)-pow(vn(p*.95+70.),6.)*6.;
 return vec2(lo,hi);}
float caveF(vec3 p){vec2 h=caveLH(p.xz);return min(p.y-h.x,h.y-p.y);}
vec3 cave(vec3 o,vec3 d,out float t){
 t=600.;vec3 air=caveAir();float tg=d.y<-1e-4?-o.y/d.y:1e9,x=.4,px=0.;bool hit_=false;
 for(int i=0;i<MARCH+8;i++){if(x>tg||x>75.)break;float f=caveF(o+d*x);
  if(f<0.){float a=px,b=x;for(int j=0;j<6;j++){float m=(a+b)*.5;if(caveF(o+d*m)<0.)b=m;else a=m;}x=b;hit_=true;break;}
  px=x;x+=max(.05+x*.014,min(f*.40,1.6));}
 vec3 c;
 if(hit_&&x<tg){t=x;vec3 p=o+d*x;float e=.05+x*.006;vec2 k=vec2(e,0);float f0=caveF(p);
  vec3 n=normalize(vec3(caveF(p+k.xyy)-f0,caveF(p+k.yxy)-f0,caveF(p+k.yyx)-f0));
  vec2 s=abs(n.y)>.75?p.xz:vec2(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-4)),p.y);float det=clamp(1.5-x*uPix0*26.,0.,1.);
  float b0=fbm(s*vec2(1.5,.8)),bx=fbm(s*vec2(1.5,.8)+vec2(.08,0)),by=fbm(s*vec2(1.5,.8)+vec2(0,.08)),dr=vn(vec2(s.x*4.5,s.y*.35));
  n=normalize(n+(vec3(-n.z,0,n.x)*(b0-bx)+vec3(0,1,0)*(b0-by))*3.2*det+vec3(-n.z,0,n.x)*(dr-.5)*.45*det);
  float ao=clamp(caveF(p+n*.9)/.9,0.,1.)*.6+clamp(caveF(p+n*3.)/3.,0.,1.)*.4;
  vec3 rock=mix(vec3(.085,.055,.045),vec3(.21,.145,.115),b0)*(.7+.5*dr);rock=mix(rock,vec3(.30,.235,.18),smoothstep(.62,.80,fbm(s*.35+7.))*.55);
  rock=mix(rock,vec3(.22,.30,.36)*(.6+.8*b0),uMood.z*.75);
  float low=exp(-max(p.y,0.)*.115),pulse=.88+.12*vn(p.xz*.12+uTime*.07);
  vec3 gl=moodMix(vec3(1.75,.43,.085),vec3(1.15,.20,.42),vec3(.24,.80,1.05),vec3(.30,.060,.010))*pulse;
  vec3 L=gl*(max(-n.y*.75+.30,0.)*low*low*2.3+.03)*(.08+.92*ao*ao)+moodMix(vec3(.055,.045,.070),vec3(.045,.045,.13),vec3(.09,.13,.17),vec3(.004,.004,.006))*(.4+.6*max(n.y,0.))*ao+bodyLight(p,n)*2.2;
  c=rock*L;
  // nasser Kalk: Glanz, vereinzelt Kristalle
  float fr=pow(1.-max(dot(n,-d),0.),5.);vec3 rr=reflect(d,n);
  c+=gl*(fr*.22+pow(max(-rr.y,0.),14.)*.10)*low*ao*(.3+dr);
  vec2 cg=floor(s*26.);float cr=h21(cg);if(cr>.988)c+=(gl*.7+ledTint(n)*.4)*det*smoothstep(.35,.95,.5+.5*sin(cr*999.+dot(d,vec3(41.,57.,33.))))*.55*smoothstep(.45,.6,b0);
  float ln=smoothstep(.55,0.,p.y);if(n.y>-.2)c+=gl*ln*ln*.55;
  c=mix(c,air*(.12+1.3*low*low),1.-exp(-x*.020));}
 else{t=min(tg,75.);vec3 p=o+d*t;float r=length(p.xz);vec2 u=p.xz/max(r,1e-4);float fp=t*uPix0/max(-d.y,.12);
  float shore=max(uPedR*3.,3.4)*(1.+.35*(vn(u*2.1)-.5)+.15*(vn(u*7.)-.5)+.06*(vn(p.xz*3.)-.5));
  c=lava(p.xz,fp);
  if(r<shore){float id,e=cells(p.xz*1.1+(vec2(vn(p.xz*1.7),vn(p.xz*1.7+5.))-.5)*.9,id),b0=fbm(p.xz*3.);
   vec3 n=normalize(vec3(b0-fbm(p.xz*3.+vec2(.12,0)),.30,b0-fbm(p.xz*3.+vec2(0,.12))));
   vec3 rk=vec3(.060,.050,.050)*(.55+.6*id)*(.55+.9*b0);
   c=rk*(lightAt(p,n)*1.5+.05*air)*(.35+.65*smoothstep(0.,.07,e))*mix(.3,1.,smoothstep(uPedR*.8,uPedR*2.2,r));
   float nr=smoothstep(shore-1.5,shore,r);c+=lavaTint(vec3(1.2,.26,.018))*(sq(smoothstep(.40,0.,shore-r))*.7+exp(-e*34.)*nr*nr*.75);}
  else c*=mix(.5,1.,smoothstep(0.,.25,r-shore));
  c=mix(c,air*1.2,1.-exp(-t*.020));}
 // Glutluft über dem Boden, wenige aufsteigende Funken
 float y0=o.y,y1=o.y+d.y*t,hz=(exp(-max(min(y0,y1),0.)*.35)-exp(-max(max(y0,y1),0.)*.35))/max(abs(d.y)*.35,.02);
 c+=air*min(hz,40.)*.018;
 c+=moodMix(vec3(2.2,.70,.12),vec3(1.4,.3,.9),vec3(.5,1.,1.2),vec3(.8,.18,.03))*motes(o,d,t,-.09,.03,.035)*.8;
 return c;}

// ── Meeresgrund: Rippelmarken, Lichtnetze, Riff im Dunst, Oberfläche von unten ──
float ripple(vec2 p){float warp=fbm(p*.33)*7.+vn(p*1.1)*1.6,x=dot(p,vec2(.87,.49))*7.5+warp;
 return (1.-abs(sin(x*.5)))*(.75+.5*vn(p*.8+3.))*(.55+.6*vn(p*.21+8.));}
vec3 undersea(vec3 o,vec3 d,out float t){
 float H=uRoom.y;t=600.;vec3 c;vec3 sun=normalize(vec3(-.35,.75,-.55));
 if(d.y<-1e-4){t=-o.y/d.y;vec3 p=o+d*t;float r=length(p.xz),fp=t*uPix0/max(-d.y,.12),det=clamp(1.4-fp*5.,0.,1.);
  float h=ripple(p.xz),hx=ripple(p.xz+vec2(.04,0)),hz=ripple(p.xz+vec2(0,.04));
  vec3 n=normalize(vec3((h-hx)*2.6*det+(vn(p.xz*.35)-.5)*.35,1.,(h-hz)*2.6*det+(vn(p.xz*.35+5.)-.5)*.35));
  vec3 sand=mix(vec3(.46,.375,.24),vec3(.64,.55,.38),fbm(p.xz*.55))*(.84+.24*fbm(p.xz*4.))*(1.+(h-.35)*.34*det);
  sand*=1.+(h21(floor(p.xz*110.))-.5)*.38*clamp(1.-fp*70.,0.,1.);
  // Algenflaum in den Tälern, Kiesel und Schalen
  sand=mix(sand,vec3(.10,.13,.06),smoothstep(.55,.78,fbm(p.xz*.4+13.))*(1.-h)*.45);
  float id,e=cells(p.xz*2.1,id);if(id>.93)sand=mix(sand,id>.97?vec3(.74,.62,.54):vec3(.15,.125,.11),smoothstep(.40,.50,e)*det);
  c=sand*lightAt(p,n)*mix(.3,1.,smoothstep(uPedR*.8,uPedR*2.2,r));}
 else if(d.y>1e-4&&(H-o.y)/d.y<140.){t=(H-o.y)/d.y;vec3 p=o+d*t;
  float fade=clamp(1.5-t*uPix0*3./d.y,0.,1.);vec2 gr=vec2(0);
  for(int i=0;i<5;i++){float f=float(i),ang=.4+f*1.33;vec2 k=vec2(cos(ang),sin(ang))*(.45*pow(1.75,f));
   gr+=k*cos(dot(k,p.xz)+uTime*sqrt(9.81*length(k))*.42+vn(p.xz*.2+f*7.)*3.)*(.15*pow(.55,f));}
  gr+=(vec2(vn(p.xz*2.3+uTime*.45),vn(p.xz*2.3-uTime*.4+8.))-.5)*.14+(vec2(vn(p.xz*5.7-uTime*.6),vn(p.xz*5.7+uTime*.6+3.))-.5)*.09;
  vec3 n=normalize(vec3(gr.x*fade,-1.,gr.y*fade));
  vec3 rf=refract(d,n,1.333),rr=reflect(d,n);vec3 under=waterCol(-rr.y*.7)*(.85+1.9*abs(gr.x-gr.y)*fade);
  if(dot(rf,rf)>0.){float cs=max(dot(rf,-n),0.),fr=.02+.98*pow(1.-cs,5.);
   vec3 air=skyBase(normalize(vec3(rf.x,abs(rf.y)+.02,rf.z)))*1.0+sunW()*(pow(max(dot(rf,sun),0.),500.)*5.+pow(max(dot(rf,sun),0.),24.)*.5)+vec3(.05,.08,.08)*uMood.x;
   c=mix(air,under,max(fr,smoothstep(.26,0.,cs)));}
  else c=under;}
 else{t=140.;c=waterCol(d.y);}
 vec3 keep=exp(-min(t,140.)*vec3(.080,.030,.022));vec3 fogc=waterCol(d.y*.8+.12);
 c=c*keep+fogc*(1.-exp(-min(t,140.)*.050));
 // ferne Riffe und Tangwald, vom Wasser verschluckt
 float a2=max(dot(d.xz,d.xz),1e-5),bq=dot(o.xz,d.xz);
 for(int k=2;k>=0;k--){float R=k==0?17.:k==1?27.:40.,x=(-bq+sqrt(max(bq*bq-a2*(dot(o.xz,o.xz)-R*R),0.)))/a2;vec3 p=o+d*x;if(p.y<-.2||p.y>H)continue;
  vec2 u=p.xz/R;float f=float(k),az=atan(p.z,p.x),hz=exp(-x*.052);vec3 base=mix(fogc,waterCol(.1)*.30,hz*1.5*.85);float cov=0.;
  float rf=pow(vn(u*(2.2+f)+f*13.),2.5)*(k==0?3.:7.+f*2.)+(fbm(vec2(az*R*.9,f*7.))-.5)*1.5+(vn(vec2(az*R*3.1,p.y*2.6))-.5)*.55-(k==0?.9:.5);
  float px=x*uPix0*1.5+.03+f*.05;cov=smoothstep(px,-px,p.y-rf);
  float tex_=cov*(fbm(vec2(az*R*1.2,p.y*1.2))-.45);
  if(k<2){float sx=az*R/.55,i=floor(sx),g=smoothstep(.52,.70,vn(u*3.3+f*5.+21.));
   for(int j=-1;j<=1;j++){float ii=i+float(j),hh=h21(vec2(ii,f+3.)),top=(2.+hh*8.)*g;
    float sw=sin(p.y*.55-uTime*.35+ii*1.7)*.22*p.y*.20+sin(uTime*.17+az*3.)*p.y*.07;float dx=(sx-ii-.5-(hh-.5)*.7)*.55-sw;
    float leaf=.035+.13*abs(sin(p.y*2.6+ii*3.+dx*9.))*smoothstep(0.,1.,top-p.y);
    if(g>.02)cov=max(cov,smoothstep(px*.6,-px*.6,abs(dx)-leaf)*step(p.y,top)*.9);}}
  vec3 rc=base*(1.+tex_*1.6)+sunW()*.05*hz*cov*clamp(tex_*3.,0.,1.);
  c=mix(c,rc,cov*step(x,t+R*.06));}
 // Lichtfinger laufen auf den Sonnenpunkt zu
 vec3 sx=normalize(cross(sun,vec3(0,0,1))),sy=cross(sx,sun);vec2 su=vec2(dot(d,sx),dot(d,sy));float sl=length(su);su/=max(sl,1e-3);
 float s=vn(su*7.+uTime*.035)*vn(su*17.-uTime*.05+9.),sd=dot(d,sun);
 c+=sunW()*s*s*.95*smoothstep(-.45,.55,sd)*smoothstep(.0,.25,sl)*(.35+.65*smoothstep(-.35,.3,d.y))*smoothstep(1.,16.,t);
 c+=sunW()*.16*pow(max(sd,0.),5.);
 // Fischschwärme in verschiedenen Entfernungen
 if(uBirds==1)for(int k=0;k<14;k++){float f=float(k),g=floor(f/7.),R=g<.5?9.:19.;
  float a=uTime*(g<.5?.11:-.07)+g*2.6+(h21(vec2(f,3.))-.5)*.55;
  vec3 pos=vec3(cos(a)*R,3.+g*3.+(h21(vec2(f,4.))-.5)*2.6+sin(uTime*.7+f)*.25,sin(a)*R);
  vec3 fw=vec3(-sin(a),0,cos(a))*(g<.5?1.:-1.),rt=vec3(-fw.z,0,fw.x),w=o-pos;
  float near=dot(-w,d);if(near<0.||near>t+1.)continue;
  vec3 ro=vec3(dot(w,fw),w.y,dot(w,rt))/1.5,rd=vec3(dot(d,fw),d.y,dot(d,rt))/1.5;
  float wag=sin(uTime*9.+f*2.)*.05;
  vec3 S3=vec3(.32,.095,.075),A=ro/S3,B=rd/S3;float x=-dot(A,B)/dot(B,B);vec3 m3=A+B*x;
  float soft=uPix0*near/.12;
  float m=smoothstep(1.+soft,1.-soft,length(m3));
  float tx=-(ro.z-wag)/(abs(rd.z)<1e-4?1e-4:rd.z);vec3 q=ro+rd*tx;
  float tail=max(abs(q.y)-(-.27-q.x)*.9,max(q.x+.27,-.43-q.x));
  float mt=smoothstep(soft*.08,-soft*.08,tail);
  if(m+mt<=0.)continue;
  float belly=clamp(.5-(ro.y+rd.y*x)*5.,0.,1.);
  vec3 fc=waterCol(d.y)*.22+sunW()*.10*belly*keep;
  c=mix(c,fc,max(m,mt*.9)*(g<.5?.95:.65));}
 // Schwebstoffe; nachts glimmt das Plankton
 c+=(sunW()*.30+vec3(.02,.40,.45)*uMood.w)*motes(o,d,min(t,12.),.012,.030,.30);
 return c;}

// ── Felsentempel: weiße Säulen, offene Decke. Bewusst keiner Kultur zuzuordnen ──
const vec3 TSUN=vec3(.33,.86,-.39);
const float TH=15.,TROOF=23.,TWALL=31.,TEYE=9.;
vec3 tsunCol(){return moodMix(vec3(1.35,.86,.46),vec3(.26,.42,.90),vec3(.86,.95,1.08),vec3(.07,.11,.21));}
vec3 tairCol(){return moodMix(vec3(.19,.12,.085),vec3(.052,.072,.16),vec3(.20,.235,.30),vec3(.006,.008,.016));}
// Fällt das Licht durch die runde Öffnung auf diesen Punkt?
float tvis(vec3 p){vec2 q=p.xz+TSUN.xz*(TROOF-p.y)/TSUN.y;return smoothstep(TEYE+.8,TEYE-.8,length(q));}
vec3 whiteRock(vec2 s,float fp){
 float det=clamp(1.3-fp*6.,0.,1.),n=fbm(s*.55),lay=fbm(vec2(s.x*.22,s.y*1.9)+n*2.),vein=1.-smoothstep(.0,.09,abs(fbm(s*.8+vec2(n*3.,0.))-.5));
 vec3 c=mix(vec3(.46,.44,.41),vec3(.70,.68,.63),n*.7+lay*.5);c=mix(c,vec3(.42,.40,.40),vein*.35*det);
 return c*(1.+(vn(s*23.)-.5)*.22*det);}
void tcolumn(vec3 o,vec3 d,vec2 c,float id,inout float best,inout vec3 bn,inout float kind){
 vec2 q=o.xz-c;float a=max(dot(d.xz,d.xz),1e-6),b=dot(q,d.xz);
 if(b*b-a*(dot(q,q)-3.3)<0.||-b<-2.*a)return;
 float was=best;vec3 C=vec3(c.x,0,c.y);
 ellHit(o,d,C,vec3(1.62,1e4,1.62),0.,.45,best,bn);
 ellHit(o,d,C,vec3(1.30,1e4,1.30),.45,.95,best,bn);
 ellHit(o,d,C+vec3(0,1.2,0),vec3(1.18,.55,1.18),.95,1.75,best,bn);
 ellHit(o,d,C,vec3(.88,1e4,.88),.95,TH-2.6,best,bn);
 // Kapitell: eine Knospe, darüber eine flache Schale und die Deckplatte
 ellHit(o,d,C+vec3(0,TH-2.2,0),vec3(1.22,.95,1.22),TH-2.9,TH-1.55,best,bn);
 ellHit(o,d,C+vec3(0,TH-.65,0),vec3(1.60,1.05,1.60),TH-1.55,TH-.55,best,bn);
 ellHit(o,d,C,vec3(1.62,1e4,1.62),TH-.55,TH,best,bn);
 if(best<was)kind=2.+id;}
vec3 temple(vec3 o,vec3 d,out float t){
 float best=900.,kind=0.;vec3 n=vec3(0,1,0);
 if(d.y<-1e-4){best=-o.y/d.y;kind=1.;}
 float A=max(dot(d.xz,d.xz),1e-6),B=dot(o.xz,d.xz),C0=dot(o.xz,o.xz);
 // Rückwand
 {float h=B*B-A*(C0-TWALL*TWALL);if(h>0.){float x=(-B+sqrt(h))/A,y=o.y+d.y*x;if(x>0.&&x<best&&y<TROOF){best=x;kind=40.;vec3 p=o+d*x;n=-normalize(vec3(p.x,0,p.z));}}}
 if(d.y>1e-4){float x=(TROOF-o.y)/d.y;vec3 p=o+d*x;float r=length(p.xz);if(x>0.&&x<best&&r>TEYE&&r<TWALL+.5){best=x;kind=41.;n=vec3(0,-1,0);}}
 // zwei Ringe aus Säulen
 for(int i=0;i<14;i++){float an=(float(i)+.5)*.4487990;tcolumn(o,d,vec2(cos(an),sin(an))*19.,float(i),best,n,kind);}
 for(int i=0;i<(LITE?14:22);i++){float an=float(i)*(LITE?.4487990:.2855993);tcolumn(o,d,vec2(cos(an),sin(an))*25.,float(i)+14.,best,n,kind);}
 // Gebälk auf den Säulen: je ein steinerner Ring
 for(int k=0;k<2;k++){float R=k==0?19.:25.,y0=TH,y1=TH+1.3;
  if(abs(d.y)>1e-4)for(int j=0;j<2;j++){float yy=j==0?y0:y1,x=(yy-o.y)/d.y;if(x>0.&&x<best){float r=length((o+d*x).xz);if(abs(r-R)<1.25){best=x;kind=42.;n=vec3(0,j==0?-1.:1.,0);}}}
  for(int j=0;j<4;j++){float r=R+(j<2?-1.25:1.25),h=B*B-A*(C0-r*r);if(h<0.)continue;float x=(-B+(j==0||j==2?-1.:1.)*sqrt(h))/A,y=o.y+d.y*x;
   if(x>0.&&x<best&&y>y0&&y<y1){best=x;kind=42.;vec3 p=o+d*x;n=normalize(vec3(p.x,0,p.z))*(j<2?-1.:1.);if(dot(n,d)>0.)n=-n;}}}
 t=min(best,600.);vec3 p=o+d*t,c;float fp=t*uPix0/max(abs(dot(n,d)),.15);
 if(kind==0.){c=skyColor(d)+night(d,d.y)*.5*(1.-uBlood);if(uBirds==1)c=flocks(c,d);t=600.;}
 else{
  vec3 alb;vec2 s=abs(n.y)>.6?p.xz:vec2(atan(p.z,p.x)*length(p.xz),p.y);
  float ao=1.;
  if(kind==1.){float r=length(p.xz),a=atan(p.z,p.x),det=clamp(1.4-fp*12.,0.,1.);
   alb=whiteRock(p.xz*.7,fp)*(.93+.14*h21(floor(vec2(r/2.4,a*floor(r/2.4+1.)*1.9))));
   float ring=abs(fract(r/2.4)-.5)*2.4,ray=abs(fract(a*floor(r/2.4+1.)*1.9)-.5)*r/(floor(r/2.4+1.)*1.9);
   alb*=1.-.35*det*max(smoothstep(.035+fp,0.,1.2-ring),smoothstep(.03+fp,0.,.5*r/(floor(r/2.4+1.)*1.9)-ray));
   // eingelegte dunkle Kreise um die Mitte
   alb=mix(alb,vec3(.20,.16,.14),(smoothstep(.10,.02,abs(r-6.2))+smoothstep(.07,.02,abs(r-6.7)))*.8);}
  else if(kind<40.){ // Säule: Kanneluren am Schaft, Blätter am Kapitell
   float id=kind-2.,an=(id<14.?(id+.5)*.4487990:(id-14.)*(LITE?.4487990:.2855993)),R=id<14.?19.:25.;
   vec2 rel=p.xz-vec2(cos(an),sin(an))*R;float ph=atan(rel.y,rel.x);
   alb=whiteRock(vec2(ph*1.1+id*7.,p.y),fp)*(.92+.16*h21(vec2(id,3.)));
   float sm=clamp(1.3-fp*9.,0.,1.);
   if(p.y>1.75&&p.y<TH-2.9){n=normalize(n+vec3(-n.z,0,n.x)*sin(ph*18.)*.42*sm);
     float band=smoothstep(.16,.10,abs(mod(p.y+id*.9,3.6)-1.8));alb*=1.-.30*band*step(.5,fract(ph*5.7+floor(p.y/3.6)*.5))*sm;}
   else if(p.y>TH-2.9&&p.y<TH-.55){n=normalize(n+vec3(-n.z,0,n.x)*sin(ph*9.+p.y*2.)*.55*sm);alb*=.9+.2*abs(sin(ph*9.));}
   ao=smoothstep(0.,1.4,p.y)*.35+.65;}
  else if(kind==40.){float a=atan(p.z,p.x),seg=a*14./6.2831853,u=(fract(seg)-.5)*TWALL*6.2831853/14.;
   alb=whiteRock(vec2(a*TWALL,p.y),fp);
   // Nischen mit Spitzbogen, darüber ein Fries aus Zeichen, die niemand lesen kann
   float arch=p.y<8.?abs(u)-2.6:length(vec2(abs(u)+1.6,p.y-8.))-4.2;float niche=smoothstep(.06,-.06,arch)*step(1.2,p.y);
   alb*=mix(1.,.42+.25*smoothstep(-1.6,0.,arch),niche);alb*=1.+.35*smoothstep(.22,.0,abs(arch-.25))*step(1.2,p.y);
   if(p.y>14.&&p.y<16.6){vec2 g=vec2(a*TWALL/1.1,(p.y-14.)/1.3),i=floor(g),f=fract(g)-.5;float k=h21(i+17.);
    float m=k<.25?abs(length(f)-.28):k<.5?abs(max(abs(f.x),abs(f.y))-.27):k<.75?abs(abs(f.x)+abs(f.y)-.34):max(abs(f.x)-.05,abs(f.y)-.36);
    if(h21(i+5.)>.5)m=min(m,max(abs(f.y)-.045,abs(f.x)-.3));
    alb*=1.-.55*smoothstep(.07,.03,m)*clamp(1.4-fp*5.,0.,1.);}
   alb*=1.-.25*smoothstep(.12,0.,abs(p.y-13.6))-.25*smoothstep(.12,0.,abs(p.y-17.));
   ao=smoothstep(0.,3.,p.y)*.4+.6;ao*=1.-.35*smoothstep(17.,TROOF,p.y);}
  else{alb=whiteRock(s*.8,fp)*.9;
   if(kind==42.&&abs(n.y)<.5){float a=atan(p.z,p.x)*length(p.xz);alb*=1.-.35*step(.5,fract(a/.55))*smoothstep(.22,.18,abs(p.y-TH-.35))-.3*smoothstep(.05,.02,abs(p.y-TH-.85));}
   ao=kind==41.?.55:.8;}
  alb=frost(alb,s,uMood.z*.25*step(.6,n.y));
  float con=kind==1.?mix(.3,1.,smoothstep(uPedR*.85,uPedR*2.,length(p.xz-uC.xz))):1.;
  c=alb*lightAt(p,n)*ao*con;
  if(kind==1.){vec3 rr=reflect(d,n);float fr=.025+.45*pow(1.-max(-d.y,0.),5.);gMir=(.05+fr*.7)*con;c+=(tairCol()*.8+glows(p,rr,60.))*fr*con;}}
 c=mix(c,tairCol(),(1.-exp(-t*.014))*.75*step(t,599.));
 // Lichtschacht im Dunst
 float beam=0.,len=min(t,45.);for(int i=0;i<(LITE?5:9);i++){vec3 q=o+d*(len*(float(i)+.5)/(LITE?5.:9.));beam+=tvis(q)*(.75+.5*vn(q.xz*.3+vec2(uTime*.05,q.y*.2)));}
 c+=tsunCol()*beam/(LITE?5.:9.)*len*.0022;
 c+=tsunCol()*motes(o,d,min(t,20.),.004,.026,.10)*.22;
 return c;}

// ── Nachtwald: Totempfähle, Lagerfeuer, Vollmond ───────────────────
const vec3 FMOON=vec3(-.437,.372,-.819);
vec3 firePos(int i){return i==0?vec3(-6.0,0,-4.8):i==1?vec3(7.4,0,-7.6):vec3(3.2,0,10.6);}
vec3 forestSky(vec3 d){float h=max(d.y,0.),m=dot(d,FMOON);
 vec3 c=mix(vec3(.016,.030,.055),vec3(.0012,.0022,.008),pow(h,.45))+vec3(1.,.9,.8)*stars(d,.965)*.55*smoothstep(.02,.25,h);
 vec3 ex=normalize(cross(FMOON,vec3(0,1,0))),ey=cross(ex,FMOON);vec2 q=vec2(dot(d,ex),dot(d,ey))/.070;float r=length(q);
 float disk=smoothstep(1.,1.-uPix0*14.,r)*step(0.,m);
 if(disk>0.){float z=sqrt(max(1.-r*r,0.));vec2 s=q/(.55+.45*z);float mare=smoothstep(.40,.64,fbm5(s*1.5+vec2(4.3,1.2)));
  c=mix(c,vec3(.93,.95,1.02)*mix(1.05,.62,mare)*(.86+.26*fbm5(s*7.))*(.6+.4*z),disk);}
 c+=vec3(.30,.40,.60)*(pow(max(m,0.),700.)*.30+pow(max(m,0.),40.)*.09);
 float cl=smoothstep(.52,.80,fbm5(vec2(atan(d.z,d.x)*2.2+uTime*.004,h*7.)));c=mix(c,vec3(.010,.016,.030)+vec3(.20,.26,.38)*pow(max(m,0.),24.),cl*.55*smoothstep(.04,.3,h));
 if(uBlood>0.)c=mix(c,bloodSky(d)*.6+vec3(.7,.12,.05)*disk,uBlood);
 return c;}
// Nadelwald in drei Tiefen: wo der Strahl den Ring der Stämme trifft, steht Baum oder Lücke
float firs(vec3 o,vec3 d,float R,float gap,float h0,float h1,float seed,out float th){
 float A=max(dot(d.xz,d.xz),1e-6),B=dot(o.xz,d.xz),h=B*B-A*(dot(o.xz,o.xz)-R*R);th=-1.;if(h<0.)return 0.;
 float x=(-B+sqrt(h))/A;if(x<=0.)return 0.;vec3 p=o+d*x;if(p.y<0.||p.y>h1*1.1)return 0.;
 float N=floor(6.2831853*R/gap),s=(atan(p.z,p.x)/6.2831853+.5)*N,soft=x*uPix0*1.2,cover=0.;
 for(int k=-1;k<=1;k++){float i=mod(floor(s)+float(k),N),H=mix(h0,h1,h21(vec2(i,seed))),dx=abs(fract(s)-float(k)-.5-(h21(vec2(i,seed+3.))-.5)*.7)*gap;
  float u=clamp(1.-p.y/H,0.,1.),w=gap*.75*u*(.62+.38*fract(p.y*(1.5+h21(vec2(i,seed+5.)))))+(vn(vec2(dx*9.,p.y*13.+i))-.5)*.28*u;
  float trunk=smoothstep(.13+soft,.13-soft,dx)*step(p.y,H*.3);
  cover=max(cover,max(smoothstep(soft,-soft,dx-w)*step(p.y,H),trunk));}
 if(cover>.01)th=x;return cover;}
float totemH(int i){return 3.5+2.1*h21(vec2(float(i),41.));}
vec3 totemPos(int i){float a=(float(i)+.5)*.8975979+.25,r=8.8+1.4*h21(vec2(float(i),43.));return vec3(cos(a)*r,0,sin(a)*r);}
// Totempfähle nach Art der Haida: übereinander sitzende Wesen, tief eingeschnürt, schwere Brauen, ovale Augen
void totemSeg(float y,float fi,out float y0,out float hk,out float k){y0=0.;k=0.;hk=1.;
 for(int j=0;j<5;j++){hk=.85+.80*h21(vec2(fi,float(j)+61.));if(y<y0+hk||j==4)break;y0+=hk;k+=1.;}}
float capsule(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r0,r1,h);}
float totemSDF(vec3 q,float fi,float H){
 float y0,hk,k;totemSeg(min(q.y,H-.01),fi,y0,hk,k);
 float v=clamp((q.y-y0)/hk,0.,1.),ty=h21(vec2(fi,k+51.)),th=atan(q.x,q.z),au=abs(th),front=smoothstep(1.55,.75,au);
 float neck=min(v,1.-v)*hk,R=.23+.23*smoothstep(0.,.26,neck)+.035*sin(3.14159*v);
 R+=.12*exp(-sq((v-.77-.06*cos(th*2.6))/.042))*front;
 vec2 e=vec2((au-.50)*.40,(v-.61)*hk);float eye=length(e*vec2(.78,1.3));
 R+=(-.075*smoothstep(.19,.10,eye)+.060*smoothstep(.095,.03,eye))*front;
 float mo=length(vec2(th*.25,(v-.20)*hk*2.2));R+=(-.085*smoothstep(.23,.15,mo)+.055*exp(-sq((mo-.255)/.04)))*front;
 R+=.055*exp(-sq((au-1.70)/.11))*smoothstep(.08,.22,v)*smoothstep(.78,.55,v);
 float d=(length(q.xz)-R)*.62,yc=y0+hk*.47;
 if(ty<.45)d=min(d,capsule(q,vec3(0,yc+.10,.30),vec3(0,yc-.24,.70),.125,.012));          // Rabenschnabel
 else if(ty<.70)d=min(d,(length((q-vec3(0,yc-.02,.36))/vec3(1.55,.85,1.))-.11)*.85);      // Bärenschnauze
 else d=min(d,capsule(q,vec3(0,yc+.16,.36),vec3(0,yc-.04,.50),.05,.085));                 // gebogene Nase
 d=max(d,q.y-H);
 if(mod(fi,3.)!=1.){float r=.19-.035*smoothstep(.34,.5,abs(fract((q.y-H)*5.)-.5))*1.6,hat=max(length(q.xz)-r,max(H-q.y,q.y-H-.85));d=min(d,hat*.8);} // Wächterhut
 else d=min(d,capsule(q,vec3(-.62,H+.06,0),vec3(.62,H+.06,0),.035,.035));
 return d;}
vec3 totemLocal(vec3 p,int i){vec3 c=totemPos(i),f=-normalize(vec3(c.x,0,c.z)),r=p-c;return vec3(dot(r,vec3(f.z,0,-f.x)),r.y,dot(r,f));}
// Treffer an Pfählen, Holzscheiten und Steinen; kind 1 Pfahl, 4 Scheit, 5 Stein
void forestSolids(vec3 o,vec3 d,inout float best,inout vec3 bn,inout float kind,inout float id){
 float A=max(dot(d.xz,d.xz),1e-6);
 for(int i=0;i<7;i++){vec3 c=totemPos(i);vec2 oc=o.xz-c.xz;float B=dot(oc,d.xz),h=B*B-A*(dot(oc,oc)-.62);if(h<0.)continue;h=sqrt(h);
  float x=max((-B-h)/A,0.),x1=min((-B+h)/A,best),H=totemH(i),fi=float(i);if(x>=x1)continue;
  vec3 ro=totemLocal(o,i),rd=totemLocal(o+d,i)-ro;bool hit=false;
  for(int s=0;s<(LITE?34:56);s++){vec3 q=ro+rd*x;if(q.y>H+1.&&rd.y>0.)break;float sd=totemSDF(q,fi,H);if(sd<.0025+x*uPix0*.3){hit=true;break;}x+=max(sd,.006);if(x>x1)break;}
  if(!hit||x>=best)continue;best=x;kind=1.;id=fi;
  vec3 q=ro+rd*x;vec2 e=vec2(.008,-.008);
  vec3 nl=normalize(e.xyy*totemSDF(q+e.xyy,fi,H)+e.yyx*totemSDF(q+e.yyx,fi,H)+e.yxy*totemSDF(q+e.yxy,fi,H)+e.xxx*totemSDF(q+e.xxx,fi,H));
  vec3 f=-normalize(vec3(c.x,0,c.z));bn=vec3(f.z,0,-f.x)*nl.x+vec3(0,nl.y,0)+f*nl.z;}
 for(int i=0;i<3;i++){vec3 c=firePos(i);vec2 oc=o.xz-c.xz;float B=dot(oc,d.xz);if(dot(oc,oc)-B*B/A>1.5)continue;float was=best;
  ellHit(o,d,c+vec3(.05,.10,0),vec3(.55,.09,.10),0.,.3,best,bn);ellHit(o,d,c+vec3(0,.17,.04),vec3(.10,.09,.55),0.,.4,best,bn);if(best<was){kind=4.;id=float(i);}
  was=best;for(int k=0;k<9;k++){float a=float(k)*.698+float(i);ellHit(o,d,c+vec3(cos(a)*.72,.03,sin(a)*.72),vec3(.17,.12,.17),0.,.2,best,bn);}
  if(best<was){kind=5.;id=float(i);}}}
// Verwittertes Zedernholz mit Resten der Formlinien: Schwarz führt, Rot begleitet, Blaugrün füllt
vec3 totemPaint(vec3 p,float id,float fp){
 int i=int(id);vec3 q=totemLocal(p,i);float H=totemH(i),th=atan(q.x,q.z),au=abs(th),y0,hk,k;totemSeg(min(q.y,H-.01),id,y0,hk,k);
 float v=clamp((q.y-y0)/hk,0.,1.),ty=h21(vec2(id,k+51.)),det=clamp(1.4-fp*14.,0.,1.);
 float grain=vn(vec2(th*5.+id*7.,q.y*1.7)),crack=smoothstep(.74,.88,vn(vec2(th*13.+id*3.,q.y*1.6)));
 vec3 wood=mix(vec3(.060,.040,.028),vec3(.150,.140,.128),smoothstep(.2,.9,grain*.45+vn(vec2(th*3.,q.y*.8))*.6))*(1.-.4*crack*det);
 vec3 black=vec3(.008,.008,.010),red=vec3(.19,.022,.014),teal=vec3(.018,.095,.092),col=wood;
 vec2 e=vec2((au-.50)*.40,(v-.61)*hk);float eye=length(e*vec2(.78,1.3)),front=step(au,1.45);
 col=mix(col,teal,front*step(eye,.185)*step(.10,eye));col=mix(col,black,step(abs(eye-.20),.028));
 col=mix(col,black,front*step(eye,.048));col=mix(col,black,front*step(abs(v-.77-.06*cos(th*2.6)),.040));
 float mo=length(vec2(th*.25,(v-.20)*hk*2.2));col=mix(col,red,front*step(abs(mo-.255),.045));col=mix(col,black,front*step(mo,.15));
 col=mix(col,wood*2.1,front*step(mo,.15)*step(abs(v-.20)*hk,.035)*step(abs(fract(th*5.)-.5),.34)*step(.45,ty));
 // Ovoide an den Seiten
 vec2 ov=vec2((au-2.15)*.40,(v-.45)*hk*.8);float o2=pow(pow(abs(ov.x)/.17,3.)+pow(abs(ov.y)/.22,3.),1./3.);
 col=mix(col,black,step(abs(o2-1.),.14));col=mix(col,red,step(o2,.52));
 if(q.z>.42&&abs(v-.47)<.22)col=ty<.45?mix(black,red,step(q.y,y0+hk*.40)*step(.5,fract(q.y*9.))):col;
 col=mix(col,black,step(min(v,1.-v)*hk,.045));
 if(q.y>H)col=mix(wood,black,step(.5,fract((q.y-H)*5.))*.8);
 return mix(wood,col,.55+.35*vn(vec2(th*5.,q.y*3.+id)));}
vec3 flames(vec3 o,vec3 d,float tmax){vec3 c=vec3(0);
 for(int i=0;i<3;i++){vec3 l=firePos(i)+vec3(0,.12,0)-o;float t=dot(l.xz,d.xz)/max(dot(d.xz,d.xz),1e-5);if(t<=0.)continue;
  vec3 q=d*t-l;c+=vec3(1.6,.46,.08)*.14*exp(-length(q*vec3(1,.8,1))*1.7)*flick(float(i)+2.)*step(t-.9,tmax);}
 return c;}
vec3 forest(vec3 o,vec3 d,out float t){
 float best=900.,kind=0.,id=0.;vec3 n=vec3(0,1,0);
 if(d.y<-1e-4){float x=-o.y/d.y;if(length(o.xz+d.xz*x)<44.)best=x;}
 forestSolids(o,d,best,n,kind,id);
 t=min(best,600.);vec3 p=o+d*t,c;float fp=t*uPix0/max(abs(dot(n,d)),.15);
 vec3 air=mix(vec3(.007,.013,.024),vec3(.040,.004,.004),uBlood);
 if(best>=899.){c=forestSky(d);if(uBirds==1)c=flocks(c,d);t=600.;}
 else{vec3 alb;float ao=1.;vec3 emit=vec3(0);
  if(kind==0.){float g=fbm(p.xz*.55),det=clamp(1.3-fp*12.,0.,1.);
   alb=mix(vec3(.026,.042,.024),vec3(.062,.042,.024),smoothstep(.35,.65,g))*(.6+.8*vn(p.xz*7.)*det+.4*(1.-det));
   alb*=1.+(vn(vec2(p.x*38.+p.z*9.,p.z*11.))-.5)*.9*det;
   for(int i=0;i<3;i++){float r=length(p.xz-firePos(i).xz);if(r<.62){float e=vn(p.xz*11.+float(i))*vn(p.xz*23.-uTime*.35);
     emit+=vec3(3.4,.62,.05)*smoothstep(.16,.55,e)*smoothstep(.62,.15,r)*flick(float(i));alb*=.3;}}
   for(int i=0;i<7;i++){float r=length(p.xz-totemPos(i).xz);ao*=mix(.35,1.,smoothstep(.3,1.3,r));}
   ao*=mix(.4,1.,smoothstep(uPedR*.6,uPedR*1.9,length(p.xz-uC.xz)));}
  else if(kind==1.){alb=totemPaint(p,id,fp);ao=.55+.45*smoothstep(0.,1.2,p.y);}
  else if(kind==4.)alb=vec3(.050,.028,.016)*(.5+vn(p.xz*23.+p.y*31.));
  else alb=vec3(.085,.085,.09)*(.6+.8*vn(p.xz*13.+p.y*9.));
  if(kind==4.)emit+=vec3(2.2,.35,.03)*smoothstep(.55,.82,vn(p.xz*17.+p.y*23.-uTime*.2))*(1.-smoothstep(.1,.6,length(p.xz-firePos(int(id)).xz)))*flick(id);
  c=alb*lightAt(p,n)*ao+emit;
  if(kind==1.)c+=vec3(.035,.060,.115)*pow(clamp(1.+dot(d,n),0.,1.),3.)*.6;}
 // Waldrand, von nah nach fern
 for(int k=0;k<3;k++){float th,R=k==0?17.:k==1?27.:41.,cv_=firs(o,d,R,k==0?2.3:k==1?2.6:3.1,k==0?2.8:k==1?4.5:7.,k==0?5.8:k==1?9.:14.,7.+float(k)*13.,th);
  if(th>0.&&th<t){vec3 q=o+d*th;vec3 tc=vec3(.0022,.0042,.0055)*(1.+float(k)*.9)+vec3(.010,.020,.035)*float(k)*.5;
   for(int i=0;i<3;i++){vec3 l=firePos(i)+vec3(0,.6,0)-q;tc+=vec3(.075,.020,.005)*flick(float(i))/(1.+dot(l,l)*.045);}
   tc=mix(tc,air*2.4,exp(-max(q.y,0.)*.75)*.6);c=mix(c,tc,cv_);if(cv_>.6){t=th;break;}}}
 c=mix(c,air,(1.-exp(-t*.012))*step(t,599.)*.6);
 // Bodennebel im Mondlicht
 if(t<599.){float y1=max(o.y+d.y*t,0.),dens=.5*(exp(-max(o.y,0.)*1.8)+exp(-y1*1.8))*(1.-exp(-t*.05));c+=vec3(.020,.032,.056)*dens*(.5+vn((o.xz+d.xz*min(t,18.))*.35+uTime*.05))*(1.-uBlood*.6);}
 c+=flames(o,d,t);
 c+=vec3(1.6,.55,.10)*motes(o,d,min(t,14.),-.05,.022,.05)*.20;
 return c;}

// ── Canyon und Wüste: Oase auf der einen Seite, Dünen und Stufenpyramiden auf der anderen ──
const vec3 DSUN=vec3(-.480,.290,-.828);
const vec2 POND=vec2(-12.5,-4.5);
float dterr(vec2 p){
 float r=length(p),side=smoothstep(6.,-12.,p.x),dune=0.,h=0.;
 // Osten: Dünen mit scharfem Kamm, Luvseite flach, Leeseite steil
 if(side<1.&&r>14.){float w=p.x*.085+p.y*.040+3.1*vn(p*.028)+1.1*vn(p*.075+5.),f=fract(w),ridge=f<.72?f/.72:(1.-f)/.28;
  dune=pow(ridge,1.5)*(1.3+3.4*vn(p*.021+3.))*smoothstep(14.,34.,r)*smoothstep(12.,24.,r);}
 // Westen: Tafelberge in Stufen, dazwischen die Schlucht
 if(side>0.&&r>22.){float m=fbm(p*.030+vec2(7.,2.))+.10*vn(p*.13)-.05;
  if(m>.34){float gorge=smoothstep(2.,11.,abs(p.y+6.*sin(p.x*.047)+9.*vn(p*.02)-4.));
   h=(m-.34)*78.*smoothstep(22.,46.,r)*gorge;float k=floor(h/3.6),q=fract(h/3.6);
   h=(k+smoothstep(.62,.93,q))*3.6+q*.5+.35*vn(p*.7);}}
 return mix(dune,h,side);}
// Stufenpyramide: sieben Absätze, von Wind und Sand rund geschliffen, eine Flanke eingestürzt
float zsdf(vec3 p,float a,float H,float seed){
 float th=H/7.,k0=clamp(floor(p.y/th),0.,6.),d=1e5;
 for(int i=-1;i<=1;i++){float k=clamp(k0+float(i),0.,6.),w=a*(1.-k*.118);
  vec3 q=abs(p-vec3(0,th*(k+.5),0))-vec3(w,th*.5,w)+.28;d=min(d,length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.28);}
 d+=(vn(vec2(p.x+p.z*.63,p.y*1.3+p.z*.41-p.x*.23)*.36+seed)-.5)*.62+(vn(vec2(p.x*.71-p.z*.82,p.y*2.1+p.x*.33+p.z*.27)*1.1+seed*7.)-.5)*.26+(vn(p.xz*2.3+p.y*1.7)-.5)*.12;
 return max(d,a*.30-length(p-vec3(-a*.55,H*.62,a*.50*(seed>1.5?-1.:1.)))+(vn(vec2(p.x+p.z,p.y)*.8)-.5)*.9);}
void zikkurat(vec3 o,vec3 d,vec3 c,float a,float H,float seed,inout float best,inout vec3 bn,inout float hit_){
 vec3 ro=o-c,id_=1./(d+vec3(1e-5));float g=a+1.;
 vec3 t0=(vec3(-g,0,-g)-ro)*id_,t1=(vec3(g,H+1.,g)-ro)*id_,n0=min(t0,t1),n1=max(t0,t1);
 float x=max(max(max(n0.x,n0.y),n0.z),0.),far=min(min(n1.x,n1.y),min(n1.z,best));if(x>=far)return;
 for(int i=0;i<(LITE?48:64);i++){float s=zsdf(ro+d*x,a,H,seed);if(s<.002+.0012*x){best=x;hit_=seed;vec3 p=ro+d*x;const vec2 e=vec2(.07,-.07);
    bn=normalize(e.xyy*zsdf(p+e.xyy,a,H,seed)+e.yyx*zsdf(p+e.yyx,a,H,seed)+e.yxy*zsdf(p+e.yxy,a,H,seed)+e.xxx*zsdf(p+e.xxx,a,H,seed));return;}
  x+=s*.48;if(x>far)return;}}
void pyramids(vec3 o,vec3 d,inout float best,inout vec3 bn,inout float hit_){
 zikkurat(o,d,vec3(44.,-1.,-20.),15.,15.5,1.,best,bn,hit_);
 zikkurat(o,d,vec3(62.,-1.,22.),11.,10.5,2.,best,bn,hit_);}
// Strecke zwischen Strahl und Stück: Abstand und Lage
vec3 nearSeg(vec3 o,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=o-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),E=dot(u,w),den=C-B*B;
 float s=clamp(den>1e-5?(E-B*D)/den:0.,0.,1.),t=max(0.,B*s-D);s=clamp(dot(o+d*t-a,u)/C,0.,1.);return vec3(length(o+d*t-a-u*s),t,s);}
// Palmwedel: eine gebogene, zur Mitte gefaltete Blattfläche, in schräge Fiedern geschlitzt. Strahl und Fläche: quadratisch
void wedel(vec3 o,vec3 d,vec3 T,float fa,float L,float a,float b,vec3 farbe,inout float best,inout vec3 col){
 vec3 dir=vec3(cos(fa),0,sin(fa)),side=vec3(-dir.z,0,dir.x),ro=o-T;
 {vec3 m=dir*L*.45+vec3(0,L*(a*.45-b*.22),0)-ro;float tc=dot(m,d),R=L*.62+.5+L*abs(a-b)*.3;if(tc<-R||dot(m,m)-tc*tc>R*R||tc-R>best)return;}
 float s0=dot(ro,dir),ds=dot(d,dir),w0=dot(ro,side),dw=dot(d,side),k=.55,q=b/L,A=q*ds*ds;
 for(int j=0;j<2;j++){float g=j==0?1.:-1.,B=d.y-a*ds+2.*q*s0*ds+k*g*dw,C=ro.y-a*s0+q*s0*s0+k*g*w0,x0=-1.,x1=-1.;
  if(A<1e-5){if(abs(B)>1e-5)x0=-C/B;}else{float D=B*B-4.*A*C;if(D<0.)continue;D=sqrt(D);x0=(-B-D)/(2.*A);x1=(-B+D)/(2.*A);}
  for(int r=0;r<2;r++){float x=r==0?x0:x1;if(x<=0.||x>=best)continue;float s=s0+ds*x,w=w0+dw*x;if(s<0.||s>L||g*w<0.)continue;
   float aw=abs(w),breit=.66*pow(max(sin(3.14159*clamp(s/L*.88+.10,0.,1.)),0.),.6);
   float fieder=fract((s-aw*1.1)*6.5+fa*3.),zerzaust=h21(vec2(floor((s-aw*1.1)*6.5+fa*3.),fa+g));
   if(!(aw<.035*(1.3-s/L)||aw<breit*(.65+.5*zerzaust)&&fieder<.66-.3*aw/breit))continue;
   vec3 n=normalize(vec3(0,1,0)-dir*(a-2.*q*s)+side*k*g);best=x;col=farbe*(.65+.55*abs(dot(n,DSUN))+.25*zerzaust)*(aw<.035?1.5:1.);}}}
// Palmen am fernen Ufer: schief, struppig, mit herabhängendem altem Laub
void palms(vec3 o,vec3 d,inout float best,inout vec3 col){
 {vec3 l=vec3(POND.x,4.,POND.y)-o;float tc=dot(l,d);if(tc<-18.||dot(l,l)-tc*tc>290.)return;}
 float weg=atan(POND.y,POND.x);
 for(int i=0;i<6;i++){float fi=float(i),an=weg+(fi-2.5)*.56+.3*(h21(vec2(fi,3.))-.5);
  float ab=7.0+2.6*h21(vec2(fi,4.));vec3 base=vec3(POND.x+cos(an)*ab,0,POND.y+sin(an)*ab);
  float H=4.0+3.6*h21(vec2(fi,6.));vec3 lean=vec3(cos(fi*2.6),0,sin(fi*2.6))*(.6+1.3*h21(vec2(fi,7.)));
  vec3 mid=base+lean*.30+vec3(0,H*.55,0),top=base+lean+vec3(0,H,0);
  vec3 l=base+lean*.5+vec3(0,H*.6,0)-o;float tc=dot(l,d),R=H*.6+3.8;if(tc<-R||dot(l,l)-tc*tc>R*R)continue;
  for(int s=0;s<2;s++){vec3 a=s==0?base:mid,b=s==0?mid:top,n=nearSeg(o,d,a,b);float y=mix(a.y,b.y,n.z),rad_=.20-.012*y+.025*step(.55,fract(y*4.));
   if(n.x<rad_&&n.y<best){best=n.y;col=vec3(.075,.048,.028)*(.7+.6*fract(y*4.));}}
  for(int f=0;f<11;f++){float ff=float(f),fa=ff*2.39996+fi*1.7,r1=h21(vec2(fi+ff,8.)),r2=h21(vec2(ff,fi+9.)),sway=.04*sin(uTime*.9+ff+fi*2.);
   if(f<8){float L=2.5+1.1*r1,a=.15+1.25*ff/8.+.2*r2+sway;wedel(o,d,top,fa,L,a,1.05+.35*r2,vec3(.040,.085,.026)*(.8+.4*r1),best,col);}
   else wedel(o,d,top-vec3(0,.15,0),fa,1.8+.8*r1,-.5-.7*r2,.7,vec3(.15,.095,.040),best,col);}}}
vec3 desert(vec3 o,vec3 d,out float t){
 vec3 sky=skyColor(d);if(uBirds==1)sky=flocks(sky,d);
 vec3 hz=skyBase(normalize(vec3(d.x,.03,d.z)));
 // Gelände: bis zum Treffer schreiten
 float x=.05,px=x,tt=1e9,maxT=230.;
 if(d.y<.30){int N=LITE?64:88;for(int i=0;i<N;i++){vec3 p=o+d*x;if(x>maxT||(d.y>0.&&p.y>26.))break;float g=p.y-dterr(p.xz);
   if(g<.004*x){float a=px,b=x;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 q=o+d*m;if(q.y<dterr(q.xz))b=m;else a=m;}tt=b;break;}
   px=x;x+=clamp(g*.55,.10+x*.042,1.6+x*.12);}
  if(tt>1e8&&d.y<.001)tt=min(x,600.);}
 vec3 bn=vec3(0,1,0);float pyr=0.,tp=min(tt,900.);pyramids(o,d,tp,bn,pyr);
 t=pyr>0.?tp:min(tt,600.);vec3 c=sky;
 float sunk=clamp(uMood.x+uMood.y*.45+uMood.z*.7+uMood.w*.2,0.,1.);
 if(t<599.){vec3 p=o+d*t,n;float fp=t*uPix0,det=clamp(1.3-fp*6.,0.,1.),east=smoothstep(-10.,8.,p.x);vec3 alb;float wet=0.;
  if(pyr>0.){n=bn;vec2 s=abs(n.y)>.72?p.xz:vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y);
   // verwitterte Lehmziegel und Sandstein
   float row=floor(s.y/.42),bx=s.x/1.1+h21(vec2(row,2.)),stone=h21(vec2(row,floor(bx)));
   float joint_=max(smoothstep(.44,.50,abs(fract(s.y/.42)-.5)),smoothstep(.46,.50,abs(fract(bx)-.5)));
   alb=mix(vec3(.34,.20,.11),vec3(.52,.36,.20),stone*.55+fbm(s*.35)*.6);alb*=1.-.45*joint_*det;alb*=.72+.45*fbm(s*1.7)+.2*vn(s*9.)*det;
   alb=mix(alb,alb*.55,smoothstep(.55,.8,vn(vec2(s.x*.9,s.y*.12))));                      // Regenrinnen
   alb=mix(alb,vec3(.55,.40,.23),smoothstep(2.6,0.,p.y+1.4*vn(p.xz*.4)));                  // Sandverwehung am Fuß
   n=normalize(n+vec3(vn(s*2.3)-.5,vn(s*2.3+7.)-.5,vn(s*2.3+13.)-.5)*.26*det);}
  else{float e=max(.08,t*.004),h0=p.y;
   h0=dterr(p.xz);n=normalize(vec3(h0-dterr(p.xz+vec2(e,0)),e,h0-dterr(p.xz+vec2(0,e))));
   // Sand mit Windrippeln
   float rip=sin((p.x*.91+p.z*.41)*9.+fbm(p.xz*.6)*7.)*clamp(1.2-fp*14.,0.,1.);
   vec3 sand=mix(vec3(.47,.31,.16),vec3(.60,.43,.24),fbm(p.xz*.19))*(1.+.10*rip)*(.93+.14*vn(p.xz*23.)*det);
   n=normalize(n+vec3(.91,0,.41)*cos((p.x*.91+p.z*.41)*9.+fbm(p.xz*.6)*7.)*.10*clamp(1.2-fp*14.,0.,1.)*east);
   // Gesteinsschichten im Canyon
   float lay=p.y*.62+vn(p.xz*.06)*1.4,ly=floor(lay);vec3 rock=mix(vec3(.28,.085,.040),vec3(.50,.23,.09),h21(vec2(ly,3.)));
   rock=mix(rock,vec3(.55,.40,.26),step(.76,h21(vec2(ly,11.))));rock*=(.78+.35*vn(vec2(lay*7.,vn(p.xz*.4)*3.)))*(.85+.3*fbm(p.xz*.8+p.y));
   float steep=smoothstep(.93,.68,n.y),canyon=1.-east;
   alb=mix(sand,rock,max(steep*canyon,canyon*smoothstep(.8,2.6,p.y)));
   // Oase: Grün und dunkle Erde um das Wasser
   float od=length((p.xz-POND)*vec2(.92,1.12))/1.35+1.3*(vn(p.xz*.45)-.5);
   float green=smoothstep(8.6,4.6,od)*smoothstep(.45,.62,vn(p.xz*1.7)+.22*smoothstep(7.,4.4,od));
   alb=mix(alb,mix(vec3(.050,.085,.022),vec3(.13,.15,.045),vn(p.xz*7.))*(.6+.8*vn(p.xz*31.)*det+.4*(1.-det)),green);
   alb=mix(alb,alb*.45,smoothstep(5.4,4.4,od));wet=smoothstep(4.45,4.25,od)*step(p.y,.3);
   }
  float sh=1.;for(int i=1;i<(LITE?4:6);i++){float l=float(i*i)*(LITE?1.5:.95);vec3 q=p+DSUN*l+vec3(0,.12,0);sh=min(sh,clamp(1.+(q.y-dterr(q.xz))/(l*.12+.35),0.,1.));}
  if(sh>.05){float st=300.;vec3 sn;float sp=0.;pyramids(p+n*.45+DSUN*.3,DSUN,st,sn,sp);if(sp>0.)sh*=.3;}
  float ndl=max(dot(n,DSUN),0.);
  vec3 sunc=moodMix(vec3(2.05,1.02,.45),vec3(.20,.14,.20),vec3(.85,.92,1.0),vec3(.05,.07,.13));
  vec3 amb_=skyBase(vec3(0,.6,0))*.75+moodMix(vec3(.10,.06,.05),vec3(.05,.07,.14),vec3(.12,.14,.18),vec3(.006,.008,.015));
  c=alb*(sunc*(ndl*sh+.20*max(dot(n,vec3(.80,.10,.59)),0.))+amb_*(.55+.45*n.y));   // zweite Zahl: Widerschein der Wände
  c=mix(c,lum(c)*vec3(1.9,.55,.45),uBlood*.6)+alb*bodyLight(p,n);
  if(pyr<.5)c*=mix(.35,1.,smoothstep(uPedR*.7,uPedR*2.,length(p.xz-uC.xz)));
  if(wet>0.){vec2 w=(vec2(vn(p.xz*1.7+uTime*.14),vn(p.xz*1.7-uTime*.11+7.))-.5)*.035;vec3 rr=reflect(d,normalize(vec3(w.x*.5,1.,w.y*.5)));rr.y=abs(rr.y);
   float fr=.12+.88*pow(1.-max(-d.y,0.),3.);vec3 refl=skyColor(rr),ro_=p+vec3(0,.02,0);
   // im Wasser stehen auch die Wände des Canyons, die Dünen und die Pyramiden
   {float y_=.5;for(int i=0;i<(LITE?18:28);i++){vec3 q=ro_+rr*y_;if(q.y>26.||y_>160.)break;float g=q.y-dterr(q.xz);if(g<.0){refl=mix(vec3(.30,.13,.06),hz,.35)*(.5+.5*amb_.r*2.);break;}y_+=clamp(g*.6,.6+y_*.06,3.+y_*.2);}}
   {float st=300.;vec3 sn=vec3(0,1,0);float sp=0.;pyramids(ro_,rr,st,sn,sp);if(sp>0.)refl=mix(vec3(.42,.27,.14)*(sunc*max(dot(sn,DSUN),0.)*.6+amb_),hz,.2);}
   float bt=300.;vec3 pc=refl;palms(ro_,rr,bt,pc);if(bt<299.)refl=pc*.8;
   c=mix(c,vec3(.006,.024,.020)*(.4+sunk)+refl*fr,wet);gMir=wet*(.22+fr*.7);}
  c=mix(c,hz*.95,max((1.-exp(-t*.0030))*.9,smoothstep(70.,210.,t)));}
 // Palmen davor
 float bt=t<599.?t:600.;vec3 pc=c;palms(o,d,bt,pc);
 if(bt<t-.001){t=bt;gMir=0.;vec3 p=o+d*bt;vec3 amb_=skyBase(vec3(0,.6,0))*.8+.02;c=pc*(moodMix(vec3(1.7,.85,.40),vec3(.14,.12,.20),vec3(.8,.85,.9),vec3(.05,.07,.13))*(.35+.3*vn(p.xz*3.+p.y))+amb_*1.3);c=mix(c,hz,(1.-exp(-bt*.0030))*.9);}
 // Staub in der tiefen Sonne
 c+=moodMix(vec3(.55,.26,.09),vec3(.06,.05,.10),vec3(.10,.11,.13),vec3(.0))*pow(max(dot(d,DSUN),0.),8.)*(1.-exp(-t*.012))*.28;
 c+=moodMix(vec3(.9,.55,.25),vec3(.3,.3,.45),vec3(.7,.75,.8),vec3(.0))*motes(o,d,min(t,14.),-.004,.016,.04)*.14;
 return c;}

// ── Mond, Südpol: flach stehende Sonne, Krater in Krater, im großen Kessel ewige Nacht mit Wassereis ──
const vec3 LSUN=vec3(.905,.122,.408);
const vec2 ICEC=vec2(-19.,-17.);
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float krater(vec2 p,float cell,float salt){
 vec2 g=p/cell,i=floor(g-.5);float h=0.;
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec2 c=i+vec2(x,y);float a=h21(c+salt),b=h21(c+salt+7.3),e=h21(c+salt+13.1);if(e<.25)continue;
  float R=.11+.21*a*a,d=length(g-c-.5-(vec2(b,h21(c+salt+3.7))-.5)*.36)/R;if(d>1.9)continue;
  float frisch=.45+.55*h21(c+salt+5.);
  h+=R*cell*frisch*((d<1.?-.34*(1.-d*d):0.)+.11*exp(-sq((d-1.)/.28)));}
 return h;}
float mterr(vec2 p,float far){
 float r=length(p);
 float h=(fbm(p*.025+4.)-.5)*5.*smoothstep(14.,60.,r)+krater(p,46.,1.)*smoothstep(12.,26.,r)+krater(p,15.,2.)*smoothstep(uPedR+2.,9.,r);
 if(far<70.)h+=krater(p,4.6,3.)*smoothstep(uPedR,uPedR+2.5,r);
 if(far<22.)h+=krater(p,1.35,4.)*.45+(vn(p*2.2)-.5)*.025;
 // der große Kessel
 float d=length(p-ICEC)/13.;if(d<1.9)h=h*smoothstep(.6,1.3,d)+(d<1.?-5.2*(1.-d*d*d*d):0.)+1.5*exp(-sq((d-1.05)/.26));
 // ferne Berge, darunter ein Tafelberg wie der Mons Mouton
 float m=length((p-vec2(-30.,-150.))*vec2(1.,1.5));h+=17.*smoothstep(70.,32.,m)*(1.+.12*fbm(p*.06));
 h+=max(0.,fbm(p*.012+11.)-.45)*55.*smoothstep(90.,170.,r);
 return h;}
// Erde, tief über dem Horizont, von derselben Sonne beschienen
vec3 erde(vec3 d,vec3 c){
 const vec3 E=vec3(-.352,.190,-.916);vec3 a=normalize(cross(E,vec3(0,1,0))),b=cross(a,E);
 vec2 q=vec2(dot(d,a),dot(d,b))/.050;if(dot(d,E)<0.)return c;float r=length(q);
 if(r<1.){vec3 n=a*q.x+b*q.y-E*sqrt(1.-r*r);float dl=smoothstep(-.08,.25,dot(n,LSUN));
  vec2 s=vec2(atan(n.x,n.z)*2.2,n.y*3.2);float land=smoothstep(.52,.60,fbm5(s+3.)),cl=smoothstep(.45,.75,fbm5(s*vec2(1.3,2.1)+vec2(uTime*.002,9.)+fbm(s*2.)));
  vec3 col=mix(vec3(.015,.075,.22),vec3(.13,.12,.06),land);col=mix(col,vec3(.75,.78,.82),max(cl,smoothstep(.78,.92,abs(n.y))));
  col=col*dl*1.25+vec3(.10,.22,.55)*pow(r,4.)*(.25+dl);return col;}
 return c+vec3(.10,.24,.60)*exp(-(r-1.)*14.)*.5*smoothstep(-.4,.4,dot(a*q.x+b*q.y,LSUN));}
vec3 mondHimmel(vec3 d){
 vec3 c=vec3(.0006,.0007,.0010);
 vec3 g=d*190.;vec3 i=floor(g);float h=h31(i);if(h>.988){float s=length(g-i-.5);c+=vec3(.8,.85,1.)*smoothstep(.38,.08,s)*(h-.988)*45.;}
 c=erde(d,c);
 float mu=dot(d,LSUN);if(mu>0.)c+=vec3(1.,.95,.85)*(smoothstep(.99994,.99997,mu)*6.+pow(mu,900.)*.5+pow(mu,60.)*.05);
 return c;}
// Landefähre in der Ferne: hoch, schlank, silbern, auf vier Beinen
float starship(vec3 p){
 float y=p.y,r=length(p.xz),R=1.5*(y>11.?sqrt(max(1.-sq((y-11.)/5.2),0.)):1.);
 float body=max(r-R,max(1.6-y,y-16.2))*.8;
 vec2 q=abs(p.xz);if(q.x<q.y)q=q.yx;vec3 l=vec3(q.x,y,q.y),A=vec3(1.3,3.0,0),B=vec3(3.1,.15,0),pa=l-A,ba=B-A;
 float leg=length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-.13;
 return min(min(body,leg),length(vec3(l.x-3.1,y-.1,l.z))-.3);}
vec3 moon(vec3 o,vec3 d,out float t){
 float x=.05,px=x,tt=1e9,maxT=320.;
 if(d.y<.22){int N=LITE?84:110;for(int i=0;i<N;i++){vec3 p=o+d*x;if(x>maxT||(d.y>0.&&p.y>24.))break;float g=p.y-mterr(p.xz,x);
   if(g<.003*x){float a=px,b=x;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 q=o+d*m;if(q.y<mterr(q.xz,m))b=m;else a=m;}tt=b;break;}
   px=x;x+=clamp(g*.55,.08+x*.032,1.4+x*.14);}
  if(tt>1e8&&d.y<.0)tt=min(x,maxT);}
 t=min(tt,600.);vec3 c;
 if(tt<599.){vec3 p=o+d*tt;float e=max(.03,tt*.003);float h0=mterr(p.xz,tt);
  vec3 n=normalize(vec3(h0-mterr(p.xz+vec2(e,0),tt),e,h0-mterr(p.xz+vec2(0,e),tt)));
  float fp=tt*uPix0,det=clamp(1.4-fp*9.,0.,1.);
  // Regolith: feiner grauer Staub mit hellem Auswurf und dunklen Körnern
  float alb=.135+.06*(fbm(p.xz*.13)-.5)+.035*(vn(p.xz*5.)-.5)*det+.03*(vn(p.xz*23.)-.5)*det;
  n=normalize(n+vec3(vn(p.xz*11.)-.5,0.,vn(p.xz*11.+5.)-.5)*.24*det);
  float id,ce=cells(p.xz*1.7,id);if(det>0.&&id>.86){float st=smoothstep(.16,.05,ce);alb*=1.+st*.3;}
  float sh=1.;{float s=.45;for(int i=0;i<(LITE?14:24);i++){vec3 q=p+LSUN*s+vec3(0,.03,0);float g=q.y-mterr(q.xz,tt+s*.5);sh=min(sh,clamp(.5+g/(s*.014+.03),0.,1.));if(sh<.02)break;s+=max(.22+s*.13,g*.8);}}
  float ndl=max(dot(n,LSUN),0.);
  // Hapke in Kurzform: rückwärts zur Sonne hin heller
  float opp=1.+.55*pow(max(dot(-d,LSUN),0.),6.),ls=2.*ndl/(ndl+max(dot(n,-d),0.)+.08);
  c=vec3(1.,.97,.93)*alb*ls*sh*3.0*opp*(.45+.55*smoothstep(0.,.25,ndl));
  c+=alb*(vec3(.030,.040,.062)+vec3(.05,.045,.04)*max(-dot(n.xz,LSUN.xz),0.))*(.6+.4*n.y);
  // Wassereis im ewigen Schatten
  float dk=length(p.xz-ICEC)/13.;if(dk<.86){float f=smoothstep(.55,.74,fbm(p.xz*.55)+.25*vn(p.xz*2.3))*smoothstep(.86,.55,dk)*(1.-sh);
   float glit=step(.93,h21(floor(p.xz*14.)))*(.6+.4*sin(uTime*1.3+h21(floor(p.xz*14.)+2.)*40.));
   c=mix(c,vec3(.035,.085,.150)*(.6+.9*vn(p.xz*3.)*vn(p.xz*11.)),f*.85)+vec3(.55,.8,1.)*glit*f*.6*det;}
  c+=alb*bodyLight(p,n)*.6;
  c*=mix(.45,1.,smoothstep(uPedR*.6,uPedR*1.9,length(p.xz-uC.xz)));
 }else c=mondHimmel(d);
 // die Fähre am Rand des Kessels
 {vec3 base=vec3(-47.,0.,-50.);base.y=1.0;vec3 m=base+vec3(0,8.,0)-o;float tc=dot(m,d),R=9.5;
  if(tc>0.&&dot(m,m)-tc*tc<R*R){float s=max(tc-R,0.);for(int i=0;i<48;i++){vec3 p=o+d*s-base;float g=starship(p);
     if(g<.004*(1.+s*.03)){if(s<t){t=s;vec2 e=vec2(.05,0);vec3 n=normalize(vec3(starship(p+e.xyy)-g,starship(p+e.yxy)-g,starship(p+e.yyx)-g));
       float ndl=max(dot(n,LSUN),0.),sp=pow(max(dot(reflect(d,n),LSUN),0.),24.);vec3 alb=p.y>1.7&&p.y<11.&&n.z>.3?vec3(.10):vec3(.62,.63,.66);
       if(abs(fract(p.y*.75)-.5)>.47)alb*=.6;c=alb*(vec3(2.2,2.1,2.0)*ndl+vec3(.035,.042,.06))+vec3(1.,.95,.85)*sp*1.3;
       if(p.y>12.4&&p.y<13.&&fract(atan(p.x,p.z)*2.5)<.35&&n.z>0.)c+=vec3(.9,.7,.4);}break;}
     s+=g;if(s>tc+R)break;}}}
 gMir=0.;
 c=mix(c,lum(c)*vec3(1.9,.55,.45),uBlood*.7);
 return c;}

// ── Trümmerfeld vor einem Schwarzen Loch ──
const vec3 BHD=vec3(-.119,.149,-.981); const vec3 BHN=vec3(.219,.942,.253);
float vn3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){float s=0.,a=.5;for(int i=0;i<(LITE?3:5);i++){s+=a*vn3(p);p=p*2.03+1.7;a*=.5;}return s/(LITE?.875:.97);}
// Spiralgalaxie: logarithmische Arme in ihrer eigenen geneigten Ebene
vec3 galaxie(vec3 d,vec3 c,float size,float tilt,float roll,float arms,vec3 tint){
 float m=dot(d,c);if(m<cos(size*2.6))return vec3(0);vec3 a=normalize(cross(c,vec3(0,1,0))),b=cross(a,c);
 vec2 q=vec2(dot(d,a),dot(d,b))/size;q=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q;q.y/=tilt;
 float r=length(q),an=atan(q.y,q.x);if(r>2.4)return vec3(0);
 float arm=.5+.5*cos(arms*(an-log(r+.02)*3.1)+uTime*.01),n=vn(q*7.+3.),n2=vn(q*19.);
 float disk=exp(-r*2.3),a_=pow(arm,2.2)*smoothstep(.06,.3,r);
 vec3 col=vec3(1.,.86,.62)*(exp(-r*r*26.)*1.3+exp(-r*7.)*.35);
 col+=tint*disk*(a_*(.55+.9*n*n)+.07);
 col+=vec3(1.,.45,.60)*disk*a_*smoothstep(.72,.88,n2)*.7;
 col*=1.-.55*disk*smoothstep(.45,.75,pow(.5+.5*cos(arms*(an-log(r+.02)*3.1)+1.3),2.)*n+.1)*smoothstep(.05,.2,r);
 return col*smoothstep(2.4,1.2,r);}
vec3 sterne(vec3 d,float sc,float thr_,float gain){vec3 g=d*sc,i=floor(g);float h=h31(i);if(h<thr_)return vec3(0);
 vec3 off=vec3(h31(i+1.7),h31(i+4.1),h31(i+9.3))*.5+.25;float s=length(g-i-off);float k=(h-thr_)/(1.-thr_);
 return mix(vec3(1.,.75,.55),vec3(.65,.80,1.),h31(i+2.9))*smoothstep(.30,.02,s)*(.15+k*k*k*2.)*gain;}
vec3 weltall(vec3 d){
 vec3 c=vec3(.0016,.0018,.0042);
 // Milchstraße: ein schräges Band mit Staubschleiern und hellem Kern
 const vec3 MN=vec3(.48,.80,-.36);const vec3 MC=vec3(.80,-.30,.52);
 float lat=dot(d,normalize(MN)),band=exp(-sq(lat/.17)),core=pow(max(dot(d,normalize(MC)),0.),5.);
 if(band>.01){float n=fb3(d*5.5),dust=fb3(d*11.+3.7);
  c+=mix(vec3(.085,.100,.165),vec3(.34,.23,.13),core)*band*(.25+1.7*n*n)*(1.+1.6*core);
  c*=1.-.82*smoothstep(.46,.66,dust)*exp(-sq((lat+.015*sin(d.x*9.))/.075));}
 c+=sterne(d,260.,.985-.02*band,.55)+sterne(d,120.,.993-.006*band,1.0)+sterne(d,46.,.996,2.2);
 // Emissionsnebel in der Gegenrichtung zum Loch
 float neb=smoothstep(.05,.92,dot(d,normalize(vec3(.38,.20,.90))));
 if(neb>0.){vec3 w=d*3.2+(vec3(fb3(d*2.6+1.),fb3(d*2.6+5.),fb3(d*2.6+9.))-.5)*2.4;float a=fb3(w+uTime*.004),b=fb3(w*1.9+11.);
  float gas=smoothstep(.42,.80,a)*neb;
  c+=mix(vec3(.55,.06,.16),vec3(.03,.32,.40),smoothstep(.35,.68,b))*gas*(.35+1.1*smoothstep(.5,.75,fb3(w*4.)))*.85;
  c+=vec3(1.,.72,.42)*smoothstep(.62,.86,a*b*2.)*neb*.20;
  c*=1.-.7*smoothstep(.52,.70,fb3(w*2.7+21.))*neb;
  c+=sterne(d,80.,.985,1.6)*gas;}
 c+=galaxie(d,normalize(vec3(-.80,.36,-.48)),.135,.46,.5,2.,vec3(.42,.58,1.));
 c+=galaxie(d,normalize(vec3(.66,.52,-.54)),.075,.80,2.1,3.,vec3(.62,.55,1.))*.9;
 c+=galaxie(d,normalize(vec3(-.45,.66,.60)),.052,.28,-.7,2.,vec3(.9,.7,.55))*.9;
 c+=galaxie(d,normalize(vec3(.20,-.55,-.55)),.10,.62,1.2,4.,vec3(.35,.75,.9))*.8;
 return c;}
// Das Loch: der Sehstrahl wird wirklich gekrümmt (Schwarzschild, in Einheiten des Horizontradius).
// Die Scheibe erscheint darum auch über und unter dem Schatten
vec3 schwarzesLoch(vec3 d){
 float cosA=dot(d,BHD);const float D=23.;
 if(cosA<.74){return weltall(d);}
 vec3 p=-BHD*D,v=d;float s0=max(0.,D*cosA-16.);p+=v*s0;
 float h2=dot(cross(p,v),cross(p,v));vec3 col=vec3(0);float a=1.;
 vec3 e1=normalize(cross(BHN,vec3(0,0,1))),e2=cross(BHN,e1);
 float side=dot(p,BHN);bool fell=false;
 int N=LITE?70:130;float stepk=LITE?1.5:1.;
 for(int i=0;i<N;i++){float r=length(p);if(r<1.){fell=true;break;}if(r>18.&&dot(p,v)>0.)break;
  float dt=clamp((r-1.)*.11,.04,1.3)*stepk;
  v+=-1.5*h2*p/pow(r,5.)*dt;vec3 q=p+v*dt;float s2=dot(q,BHN);
  if(side*s2<0.){vec3 h=mix(p,q,side/(side-s2));float rr=length(h);
   if(rr>2.6&&rr<12.&&a>.02){float an=atan(dot(h,e2),dot(h,e1)),om=uTime*1.6/pow(rr,1.5);
    vec2 sp=vec2(cos(an+om),sin(an+om));float st=fbm(sp*(2.+rr*.15)+vec2(rr*2.6,rr*.7))*.6+vn(sp*9.+rr*6.5)*.4;
    float dens=smoothstep(2.6,3.3,rr)*smoothstep(12.,6.5,rr)*(.25+1.5*smoothstep(.32,.72,st));
    // wer auf uns zukommt, leuchtet heller und bläulicher
    vec3 orb=normalize(cross(BHN,h));float beta=.52/sqrt(max(rr-1.,.6)),dop=sqrt(1.-beta*beta)/(1.-beta*dot(orb,-normalize(v)));
    float heat=pow(3./rr,1.35)*dop;
    vec3 hot=mix(vec3(.85,.22,.04),vec3(1.,.62,.22),smoothstep(.25,.7,heat));hot=mix(hot,vec3(1.,.94,.85),smoothstep(.7,1.25,heat));hot=mix(hot,vec3(.75,.85,1.),smoothstep(1.3,1.9,heat));
    float al=clamp(dens*.85,0.,.96);col+=a*al*hot*heat*heat*dop*1.7*(1.-.3*smoothstep(8.,12.,rr));a*=1.-al;}}
  side=s2;p=q;}
 // zum Rand des Feldes hin läuft die Ablenkung aus, ohne Kante
 if(!fell){col+=a*weltall(normalize(mix(d,normalize(v),smoothstep(.74,.93,cosA))));}
 return col;}
// Brocken: Lage und Größe fest gewürfelt, ein dichter Haufen und lose Stücke ringsum
vec4 brocken(int i){float f=float(i),a=h21(vec2(f,1.)),b=h21(vec2(f,2.)),c=h21(vec2(f,3.)),e=h21(vec2(f,4.));
 if(i<26){vec3 u=vec3(a-.5,b-.5,c-.5);u*=1.+1.6*e*e;return vec4(vec3(19.,3.,-13.)+u*vec3(15.,9.,13.),.35+1.9*pow(h21(vec2(f,5.)),3.)+.25*e);}
 float an=a*6.2831853,r=9.+38.*b*b+6.*e;return vec4(cos(an)*r,2.+(c-.42)*(7.+r*.55),sin(an)*r,.20+1.6*pow(e,4.)+r*.012);}
float fels(vec3 p,float R,float seed){
 float a=uTime*.05*(h21(vec2(seed,8.))-.5)+seed;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.xy=mat2(cos(a*.7),sin(a*.7),-sin(a*.7),cos(a*.7))*p.xy;
 vec3 q=p/R;float l=length(q*vec3(1.,1.25,.9));
 float bump=(vn3(q*1.6+seed)-.5)*.75+(vn3(q*3.7+seed*3.)-.5)*.28+(vn3(q*9.+seed)-.5)*.08;
 return (l-.82-bump)*R*.55;}
vec3 space(vec3 o,vec3 d,out float t){
 t=600.;int hit_=-1;
 for(int i=0;i<(LITE?44:70);i++){vec4 s=brocken(i);vec3 m=s.xyz-o;float tc=dot(m,d),R=s.w*1.35;
  if(tc<0.||tc-R>t||dot(m,m)-tc*tc>R*R)continue;
  float x=max(tc-R,0.);for(int k=0;k<(LITE?20:34);k++){vec3 p=o+d*x-s.xyz;float g=fels(p,s.w,float(i));
   if(g<.003*(1.+x*.05)){if(x<t){t=x;hit_=i;}break;}x+=g;if(x>tc+R||x>t)break;}}
 vec3 c;
 if(hit_>=0){vec4 s=brocken(hit_);vec3 p=o+d*t-s.xyz;float sd=float(hit_),g=fels(p,s.w,sd);vec2 e=vec2(.02+s.w*.012,0);
  vec3 n=normalize(vec3(fels(p+e.xyy,s.w,sd)-g,fels(p+e.yxy,s.w,sd)-g,fels(p+e.yyx,s.w,sd)-g));
  float gr=vn3(p*7./max(s.w,.6)+sd),alb=.09+.10*gr+.05*h21(vec2(sd,9.));
  vec3 rock=mix(vec3(1.,.93,.85),vec3(.8,.85,1.),h21(vec2(sd,11.)))*alb*(.8+.4*vn3(p*19./max(s.w,.8)));
  // warmes Licht von der Scheibe, kaltes vom Nebel
  float warm=max(dot(n,BHD),0.),cold=max(dot(n,normalize(vec3(.38,.20,.90))),0.),key=max(dot(n,normalize(vec3(.55,.62,.35))),0.);
  c=rock*(vec3(3.2,1.55,.55)*warm+vec3(.20,.55,.75)*cold+vec3(.85,.80,.75)*key+.07);
  c+=vec3(1.,.55,.2)*pow(1.-max(dot(n,-d),0.),3.)*max(dot(d,BHD),0.)*.55;
  c+=rock*bodyLight(o+d*t,n);
 }else c=schwarzesLoch(d);
 // feiner Staub und Splitter
 c+=vec3(.9,.6,.35)*motes(o,d,min(t,18.),.0,.02,.05)*.10;
 gMir=0.;
 c=mix(c,lum(c)*vec3(1.9,.55,.45),uBlood*.7);
 return c;}

// liefert Farbe, t = Trefferentfernung
vec3 roomColorLit(vec3 o,vec3 d,out float t){
 vec3 c;
 if(uScene==1)c=seascape(o,d,t);else if(uScene==2)c=rockscape(o,d,t);else if(uScene==3)c=cave(o,d,t);else if(uScene==4)c=undersea(o,d,t);else if(uScene==5)c=temple(o,d,t);else if(uScene==6)c=forest(o,d,t);else if(uScene==7)c=desert(o,d,t);else if(uScene==8)c=moon(o,d,t);else if(uScene==9)c=space(o,d,t);else c=gallery(o,d,t);
 vec3 pn;float tp=pedHit(o,d,t,pn);
 if(tp>0.){t=tp;vec3 p=o+d*t;vec3 alb=pedColor(p,pn,t*uPix0);gMir=0.;
  c=alb*(lightAt(p,pn)*(uPed==5?1.:1.5)+uAmbFill*(uPed==5?.4:1.))+ledTint(vec3(0,-1,0))*uLamp*alb*max(pn.y,0.)*.9;
  if(uPed==6){float r=length(p.xz-uC.xz),R=uPedR*1.35;
   float ring=pn.y>.9?exp(-pow((r-R*.92)/(R*.035),2.))+.25*exp(-pow((r-R*.6)/(R*.02),2.)):exp(-pow((p.y-uPedH*.55)/(uPedH*.18),2.));
   c+=ledRoom()*ring*2.2;}}
 else if(gMir>0.){vec3 q=o+d*t,r=vec3(d.x,-d.y,d.z),m;if(pedHit(q+r*.002,r,1e3,m)>0.){c*=1.-min(gMir*2.2,.55);gMir=0.;}} // Sockel verdeckt das Spiegelbild
 if(uScene==0||uScene==2||uScene==5)c=poles(o,d,t,c);
 if(uScene==2)c+=rockAir(o,d,t);
 if(uScene<3||uScene==5)c+=glows(o,d,t);
 return c;}
// Schlanke Umgebung für Spiegelungen auf dem Glas: nur Himmel, Wasser oder Raumton
vec3 graded(vec3 c,vec3 d,float sky);
vec3 envLite(vec3 d){vec3 c;
 if(uScene==8)c=mondHimmel(d)+(d.y<0.?vec3(.09,.087,.083)*smoothstep(0.,-.3,d.y):vec3(0));else if(uScene==9)c=weltall(d);else if(uScene==1||uScene==7)c=skyBase(d);else if(uScene==2)c=rockBase(d);else if(uScene==3)c=caveAir()*(1.6-d.y);else if(uScene==4)c=waterCol(d.y);else if(uScene==6)c=mix(vec3(.010,.016,.030),vec3(.055,.030,.016),smoothstep(.35,-.3,d.y));else if(uScene==5)c=moodMix(vec3(.34,.23,.15),vec3(.08,.11,.23),vec3(.30,.34,.42),vec3(.012,.015,.026))*(1.+.4*d.y);
 else c=moodMix(vec3(.16,.075,.035),vec3(.07,.09,.19),vec3(.17,.20,.24),vec3(.008,.007,.007))*(1.+.4*d.y);
 if(uScene==0||uScene==5)c=mix(c,vec3(.14,.014,.012)*(1.+.4*d.y),uBlood);
 return graded(c,d,.5)*(1.-uVoid);}
// Die hellen Stimmungen: angehoben und getönt, dazu am Himmel grüne Schleier mit Ring oder gelbe Strahlen mit Hof
uniform vec4 uGrade;
vec3 wonders(vec3 d){if(abs(uGrade.w)<.01)return vec3(0);vec3 S0=normalize(vec3(-.45,.42,-.79)),e1=normalize(cross(S0,vec3(0,1,0))),e2=cross(e1,S0);
 float m=acos(clamp(dot(d,S0),-1.,1.)),a=atan(d.z,d.x),up=smoothstep(-.02,.12,d.y);
 if(uGrade.w>0.){float w=sin(a*3.+uTime*.11+sin(a*7.-uTime*.17)),h=(d.y-.30-.11*w)/.15,f=.5+.5*sin(a*29.+uTime*.6+w*5.),k=(d.y-.55-.08*sin(a*5.-uTime*.07))/.09;
  vec3 c=vec3(.10,.80,.32)*exp(-h*h)*(.25+.75*f*f)+vec3(.35,.85,.20)*exp(-k*k)*(.3+.7*f)*.5+vec3(.45,.95,.55)*exp(-pow((m-.36)/.016,2.))*.45;
  return c*up*uGrade.w*1.3;}
 float an=atan(dot(d,e2),dot(d,e1)),ray=pow(.5+.5*sin(an*13.+uTime*.12+sin(an*5.-uTime*.09)*2.),3.),ring=exp(-pow((m-.38)/.018,2.)),
  dogs=ring*pow(max(cos(an*2.),0.),24.);
 vec3 c=vec3(1.,.80,.26)*(ray*exp(-m*2.2)*.75+exp(-m*m*26.)*.55+ring*.28+dogs*.9)+vec3(.9,.95,.35)*exp(-pow((d.y-.10)/.06,2.))*.22;
 return c*up*(-uGrade.w)*1.2;}
vec3 graded(vec3 c,vec3 d,float sky){return c*uGrade.rgb+wonders(d)*sky;}
vec3 roomColor(vec3 o,vec3 d,out float t){vec3 c=roomColorLit(o,d,t);return graded(c,d,uScene==0||uScene==5?.22:uScene==3?.3*smoothstep(4.,30.,t):smoothstep(18.,60.,t))*(1.-uVoid);}
`;
