// ── Wetter und Leben in der Luft: Libellen, Blüten, Funken, Regen, Vögel, Blitze, Nordlicht ──
const Fx=(()=>{
const BIT={dragon:1,petals:2,sparks:4,rain:8,bolt:16,aurora:32,spirit:64};
const VS=HEAD.replace(/vec3 rayDir.*\n/,'')+`uniform int uK; out vec4 vA; out vec4 vB;
float h(float n){return fract(sin(n*91.73+7.31)*43758.5453);}
vec4 proj(vec3 p){vec3 r=(p-uCam)*uBas;const float n=.001,f=900.;return vec4(r.x/uTan.x,r.y/uTan.y,((f+n)*r.z-2.*f*n)/(f-n),r.z);}
vec3 dragon(float f,float t){ // ruckartig: stehen, dann rasch zum nächsten Punkt
 float s=t*(.35+.2*h(f))+h(f+1.)*9.,i=floor(s),k=smoothstep(.45,.95,fract(s));
 vec3 a=vec3(h(f*7.+i),h(f*11.+i),h(f*13.+i)),b=vec3(h(f*7.+i+1.),h(f*11.+i+1.),h(f*13.+i+1.));vec3 q=mix(a,b,k);
 float an=q.x*6.2831853,R=uRad*1.1+.3+q.z*2.6;return vec3(uC.x+cos(an)*R,.35+q.y*(uRad*1.6+1.),uC.z+sin(an)*R)+.02*vec3(sin(t*31.+f),sin(t*37.+f*2.),cos(t*29.+f));}
void main(){int i=gl_VertexID;float f=float(uK==3?i/2:i),t=uTime;vec3 p;float size=.05,px=1.;vA=vec4(0);vB=vec4(0);
 if(uK==0){p=dragon(f,t);vec3 q=dragon(f,t+.25);vec3 r=(p-uCam)*uBas,s=(q-uCam)*uBas;vec2 d=s.xy/max(s.z,.05)-r.xy/max(r.z,.05);
  d=length(d)>2e-3?normalize(d):vec2(cos(h(f+3.)*6.28),sin(h(f+3.)*6.28));vA=vec4(d,fract(t*23.+f*.37),h(f+4.));size=.17;}
 else if(uK==1){float W=13.,T=.28+.2*h(f+1.);p=vec3(uC.x+(h(f+2.)-.5)*2.*W,0.,uC.z+(h(f+3.)-.5)*2.*W);
  p.y=mod(h(f+4.)*9.-t*T,9.);p.x+=sin(t*.6+f)*.6+mod(t*.22,2.)*.0+sin(p.y*1.7+f*3.)*.35;p.z+=cos(t*.5+f*2.)*.6;
  vA=vec4(t*(1.+2.*h(f+5.))+f,t*(.7+h(f+6.))+f*2.,h(f+7.),0);size=.040+.022*h(f+8.);if(mod(f,17.)<1.){size*=1.9;vA.w=1.;}}
 else if(uK==2){float T=.6+1.3*h(f+1.),life=fract(t*T*.11+h(f+2.)),an=h(f+3.)*6.2831853,R=uRad*.9+.2+pow(h(f+4.),.7)*7.;
  p=vec3(uC.x+cos(an)*R,life*(5.+6.*h(f+5.)),uC.z+sin(an)*R);p.x+=sin(t*1.7+f+p.y*2.)*.25*life*3.;p.z+=cos(t*1.3+f*2.+p.y*1.6)*.25*life*3.;
  vA=vec4(life,.6+.4*sin(t*13.+f*7.),h(f+6.),0);size=.022+.035*h(f+7.)*(1.-life);}
 else if(uK==3){float W=11.,v=9.+4.*h(f+1.);vec3 c=uCam+uBas[2]*6.;p=vec3(c.x+(mod(h(f+2.)*2.*W-c.x,2.*W)-W),0.,c.z+(mod(h(f+3.)*2.*W-c.z,2.*W)-W));
  p.y=mod(h(f+4.)*16.-t*v,16.);if(i%2==1){p.y+=.22+.12*h(f+5.);p.x+=.03;}vA=vec4(float(i%2),h(f+6.),0,0);}
 else if(uK==6){int k=i/6,v=i%6;vec2 co=vec2(v==1||v==2||v==4?1.:-1.,v==2||v==4||v==5?1.:-1.);
  vec3 base=k==0?vec3(-6.0,.12,-4.8):k==1?vec3(7.4,.12,-7.6):vec3(3.2,.12,10.6);vec3 rt=normalize(vec3(uBas[0].x,0,uBas[0].z));
  vec3 to=normalize(vec3(uCam.x-base.x,0,uCam.z-base.z));vec3 w=base+to*.35+rt*co.x*.85+vec3(0,(co.y*.5+.5)*1.9-.1,0);
  vA=vec4(co.x*.85,(co.y*.5+.5)*1.9-.1,float(k),0);gl_Position=proj(w);vec3 rr=(w-uCam)*uBas;vB=vec4(depthOf(rr.z),smoothstep(.8,3.,rr.z),rr.z,0);return;}
 else if(uK==5){int k=i/6,v=i%6;float fk=float(k);vec2 co=vec2(v==1||v==2||v==4?1.:-1.,v==2||v==4||v==5?1.:-1.);
  float dir=k%2==0?1.:-1.,R=k==3?6.5:7.2+fk*1.1,a=t*dir*(k==3?.14:.035+.008*fk)+fk*1.9;
  float sz=k==1?1.15:k==3?1.2:1.;p=vec3(cos(a)*R,k==3?4.6+.5*sin(t*.23):.76*sz,sin(a)*R);
  vec3 rt=uBas[0];float face=sign(dot(vec3(-sin(a),0,cos(a))*dir,rt)+1e-4);vec3 w=p+normalize(vec3(rt.x,0,rt.z))*co.x*sz+vec3(0,co.y*sz,0);
  vA=vec4(co.x*face,co.y,fk,t*(2.2+.3*fk));gl_Position=proj(w);vec3 rr=(w-uCam)*uBas;vB=vec4(depthOf(rr.z),smoothstep(.5,2.,rr.z),rr.z,0);return;}
 else{float g=floor(f/5.),a=t*(.16+.03*g)*(mod(g,2.)<.5?1.:-1.)+g*2.4+h(f)*.55,R=7.5+2.5*g+h(f+1.)*1.5;
  p=vec3(uC.x+cos(a)*R,min(uRoom.y-1.2,4.+1.6*g+h(f+2.)*1.4+sin(t*.7+f)*.4),uC.z+sin(a)*R);vA=vec4(sin(t*(7.+h(f+3.)*3.)+f*2.),0,0,0);size=.26;}
 gl_Position=proj(p);vec3 r=(p-uCam)*uBas;float z=max(r.z,.05);
 if(uK!=3){float s=size*uRes.y/uTan.y/z;gl_PointSize=clamp(s,2.,96.);px=smoothstep(.15,.9,z);}
 vB=vec4(depthOf(r.z),px,z,0);}`;
const FS=HEAD+`uniform int uK; in vec4 vA; in vec4 vB; out vec4 o;
float lit(){return clamp((uAmbKey.r+uAmbKey.g+uAmbKey.b)*.55+.22,.16,1.2);}
float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r0,r1,h);}
float smin(float a,float b){float h=clamp(.5+.5*(b-a)/.07,0.,1.);return mix(b,a,h)-.07*h*(1.-h);}
float leg(vec2 q,vec2 hip,float len,float sw,float r){vec2 knee=hip+vec2(sw*.5+.03,-len*.52),foot=hip+vec2(sw,-len);return min(cap(q,hip,knee,r*1.7,r),cap(q,knee,foot,r,r*.8));}
// Bär, Hirsch, Wolf, Adler; Blick nach +x
float beast(vec2 q,float k,float ph){float s=sin(ph)*.13,c=cos(ph)*.13,d;
 if(k<.5){d=smin(cap(q,vec2(-.40,.02),vec2(.14,.04),.34,.31),length(q-vec2(-.06,.18))-.24);d=smin(d,cap(q,vec2(.20,.04),vec2(.50,.06),.22,.15));
  d=smin(d,cap(q,vec2(.52,.05),vec2(.76,-.07),.10,.055));d=smin(d,length(q-vec2(.47,.25))-.055);
  d=smin(d,leg(q,vec2(-.45,-.12),.60,s,.075));d=smin(d,leg(q,vec2(-.22,-.14),.58,-s,.07));d=smin(d,leg(q,vec2(.14,-.14),.58,c,.075));d=smin(d,leg(q,vec2(.33,-.10),.60,-c,.07));}
 else if(k<1.5){d=smin(cap(q,vec2(-.36,-.04),vec2(.12,-.02),.17,.18),cap(q,vec2(.17,.0),vec2(.40,.38),.10,.055));d=smin(d,cap(q,vec2(.40,.40),vec2(.62,.32),.075,.03));
  d=min(d,cap(q,vec2(.39,.45),vec2(.30,.53),.028,.008));d=min(d,cap(q,vec2(.42,.47),vec2(.36,.80),.022,.016));d=min(d,cap(q,vec2(.37,.66),vec2(.54,.80),.016,.008));
  d=min(d,cap(q,vec2(.36,.80),vec2(.20,.90),.016,.008));d=min(d,cap(q,vec2(.39,.58),vec2(.55,.64),.015,.007));d=min(d,cap(q,vec2(.36,.80),vec2(.44,.95),.013,.006));
  d=smin(d,leg(q,vec2(-.40,-.10),.66,s,.026));d=smin(d,leg(q,vec2(-.28,-.10),.66,-s,.024));d=smin(d,leg(q,vec2(.09,-.08),.68,c,.026));d=smin(d,leg(q,vec2(.19,-.08),.68,-c,.024));
  d=smin(d,cap(q,vec2(-.45,.02),vec2(-.56,.09),.05,.02));}
 else if(k<2.5){d=smin(cap(q,vec2(-.34,-.04),vec2(.10,.0),.15,.21),cap(q,vec2(.16,.06),vec2(.46,.28),.16,.09));d=smin(d,cap(q,vec2(.47,.30),vec2(.79,.20),.10,.028));
  d=min(d,cap(q,vec2(.45,.37),vec2(.43,.55),.045,.004));d=min(d,cap(q,vec2(.53,.37),vec2(.55,.52),.038,.004));
  d=smin(d,leg(q,vec2(-.38,-.12),.62,s,.038));d=smin(d,leg(q,vec2(-.24,-.12),.62,-s,.035));d=smin(d,leg(q,vec2(.10,-.12),.63,c,.042));d=smin(d,leg(q,vec2(.22,-.10),.63,-c,.037));
  d=smin(d,cap(q,vec2(-.43,-.01),vec2(-.66,-.14),.08,.11));d=smin(d,cap(q,vec2(-.66,-.14),vec2(-.82,-.34),.11,.01));}
 else{float fl=sin(ph*.8);vec2 m=vec2(abs(q.x),q.y);d=cap(q,vec2(0,-.20),vec2(0,.14),.07,.09);d=smin(d,length(q-vec2(0,.23))-.065);d=min(d,cap(q,vec2(0,.27),vec2(0,.34),.028,.004));
  vec2 el=vec2(.45,.14+.20*fl),tip=vec2(.90,.10+.42*fl);d=smin(d,cap(m,vec2(.05,.04),el,.13,.095));d=smin(d,cap(m,el,tip,.095,.02));
  for(int j=0;j<4;j++){float fj=float(j);d=min(d,cap(m,mix(el,tip,.3+fj*.2),tip+vec2(.06-fj*.07,-.10-fj*.045),.028,.004));}
  d=smin(d,cap(q,vec2(0,-.18),vec2(0,-.42),.06,.13));}
 return d;}
float vnz(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=vec4(fract(sin(vec4(dot(i,vec2(41.3,289.1)),dot(i+vec2(1,0),vec2(41.3,289.1)),dot(i+vec2(0,1),vec2(41.3,289.1)),dot(i+1.,vec2(41.3,289.1))))*43758.5453));return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
void main(){gl_FragDepth=vB.x;
 if(uK==6){float fi=vA.z,x=vA.x,y=vA.y,fl=.80+.32*vnz(vec2(uTime*3.1+fi*13.,fi))*vnz(vec2(uTime*1.3,fi*5.)),acc=0.;
  for(int k=0;k<3;k++){float fk=float(k),H=(k==1?1.35:.85)*(.8+.3*fl),h=y/H;if(h<0.||h>1.)continue;
   float sx=x-(fk-1.)*.22*(1.-h)+(vnz(vec2(y*3.6-uTime*2.9,fi*9.+fk*5.))-.5)*.42*h;
   float w=.25*sqrt(h+.08)*(1.-h)*1.7;acc+=smoothstep(w,w*.15,abs(sx))*(1.-h*.55)*smoothstep(0.,.08,h)*(.7+.6*vnz(vec2(sx*9.,y*7.-uTime*5.+fk)));}
  o=vec4(mix(vec3(1.5,.30,.02),vec3(2.4,1.45,.45),smoothstep(.55,1.5,acc))*min(acc,1.5)*.75*vB.y,0);return;}
 if(uK==5){float d=beast(vA.xy,vA.z,vA.w),px=fwidth(vA.x)*1.2;
  float body=smoothstep(px,-px,d),rim=exp(-abs(d)*38.),halo=exp(-max(d,0.)*13.)*(1.-body);
  float n=.72+.28*sin(vA.y*14.-uTime*1.7+sin(vA.x*9.+uTime))*sin(vA.x*11.+uTime*.6);
  vec3 col=vec3(.36,.60,1.0)*(body*(.13+.14*smoothstep(-.3,.6,vA.y))*n+rim*.55+halo*.10);
  if(vA.z<2.5){vec2 ey=vA.z<.5?vec2(.60,.09):vA.z<1.5?vec2(.49,.41):vec2(.59,.31);col+=vec3(.9,.95,1.)*exp(-dot(vA.xy-ey,vA.xy-ey)*2500.);}
  o=vec4(col*vB.y*(.85+.15*sin(uTime*.7+vA.z*2.)),0);return;}
 vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;
 if(uK==0){vec2 q=vec2(dot(p,vA.xy),dot(p,vec2(-vA.y,vA.x)));
  float tail=1.-smoothstep(.045,.085,abs(q.y)+max(abs(q.x+.28)-.50,0.)*2.),thorax=1.-smoothstep(.8,1.2,length((q-vec2(.26,0))/vec2(.15,.10))),head=1.-smoothstep(.8,1.2,length((q-vec2(.47,0))/vec2(.09,.11)));
  float body=max(tail,max(thorax,head));
  float fl=.85+.15*sin(vA.z*6.2831853),w=0.,vein=0.;
  for(int k=0;k<2;k++)for(int s=0;s<2;s++){float sd=s==0?1.:-1.,x0=k==0?.30:.14;vec2 c=vec2(x0-(k==0?.0:.08),sd*.46*fl),a=normalize(vec2(k==0?.12:-.22,sd));
   vec2 e=q-c;vec2 u=vec2(dot(e,a),dot(e,vec2(-a.y,a.x)));float m=1.-smoothstep(.85,1.05,length(u/vec2(.46,.085)));w=max(w,m);vein=max(vein,m*(1.-smoothstep(.0,.025,abs(u.y))));}
  vec3 bc=mix(vec3(.02,.35,.55),vec3(.10,.55,.20),step(.5,vA.w));bc=mix(bc,vec3(.60,.16,.05),step(.82,vA.w));
  bc*=(.7+.5*step(.5,fract(q.x*7.)))*lit()*1.3;bc+=vec3(.2,.5,.5)*head*.4*lit();
  float a=max(body,w*.34+vein*.4);if(a<.02)discard;o=vec4(mix(vec3(.62,.80,.90)*lit(),bc,body),a*vB.y);}
 else if(uK==1){float c=cos(vA.x),s=sin(vA.x);vec2 q=mat2(c,-s,s,c)*p;q.y/=.35+.65*abs(cos(vA.y));
  float a,edge;
  if(vA.w>.5){float r=length(q),an=atan(q.y,q.x),k=fract(an*5./6.2831853)-.5;           // ganze Blüte: fünf Blätter mit Kerbe
   float rim=.90*(.62+.38*sqrt(max(1.-4.*k*k,0.)))-.13*exp(-k*k*260.);a=1.-smoothstep(rim-.07,rim+.02,r);edge=r;}
  else{vec2 u=vec2(q.x+.05,q.y);float w=.56*sqrt(max(u.x+.82,0.)/1.65)*sqrt(max(1.-u.x*u.x/.72,0.))*1.35;  // ein Blütenblatt
   a=(1.-smoothstep(w-.07,w+.03,abs(u.y)))*step(-.82,u.x)*smoothstep(.0,.12,length((u-vec2(.86,0))*vec2(.8,1.3))-.04);edge=u.x*.5+.5;}
  if(a<.02)discard;vec3 col=mix(vec3(.99,.965,.965),vec3(.98,.885,.905),vA.z*.8);
  if(vA.w>.5)col=mix(vec3(.86,.50,.58),col,smoothstep(.08,.36,edge));else col=mix(vec3(.93,.74,.79),col,smoothstep(.0,.35,edge));
  col*=.86+.18*(q.y*.5+.5);o=vec4(col*min(1.,lit()*1.2),a*.88*vB.y);}
 else if(uK==2){float r=length(p),a=(exp(-r*r*9.)+.28*exp(-r*3.2))*(1.-smoothstep(.6,1.,r));
  vec3 col=mix(vec3(1.,.82,.36),vec3(.85,.16,.02),clamp(vA.x*1.3,0.,1.));o=vec4(col*a*vA.y*(1.-smoothstep(.65,1.,vA.x))*smoothstep(0.,.05,vA.x)*1.7*vB.y,0);}
 else if(uK==3){float a=(.10+.16*vA.y)*(1.-vA.x*.75)*smoothstep(.5,2.5,vB.z)*(1.-smoothstep(9.,16.,vB.z));o=vec4(vec3(.62,.72,.85)*a*(.45+lit()*.55),0);}
 else{vec2 q=p;float y=q.y-abs(q.x)*vA.x*.55+q.x*q.x*.25;float a=(1.-smoothstep(.05,.11,abs(y)+max(abs(q.x)-.55,0.)*.5))*(1.-smoothstep(.8,.95,abs(q.x)));
  a=max(a,1.-smoothstep(.8,1.15,length(q/vec2(.10,.17))));if(a<.02)discard;o=vec4(vec3(.015,.014,.018)+uAmbKey*.03,a*vB.y);}}`;
const SKY=HEAD+`uniform sampler2D uNoise; uniform int uAur,uBolt; uniform float uBack; uniform vec2 uStrike; out vec4 o;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=texelFetch(uNoise,ivec2(i)&255,0);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float h(float n){return fract(sin(n*91.73+7.31)*43758.5453);}
void main(){vec3 d=rayDir(),c=vec3(0);float hh=max(d.y,0.);
 if(uAur>0&&d.y>.02){vec2 q=d.xz/(hh+.22);float x=q.x*.9+q.y*.35+1.6*vn(q*.55+uTime*.012),fold=vn(vec2(x*1.6,uTime*.03))+.5*vn(vec2(x*4.1+3.,uTime*.05));
  float a=exp(-pow((q.y*.55-q.x*.30-.9+fold*1.4)*1.25,2.)),b=exp(-pow((q.x*.5+q.y*.4+.7-fold*1.2)*1.5,2.)),ray=.45+.65*vn(vec2(x*15.+fold*5.,uTime*.09));
  c+=(a+.6*b)*ray*smoothstep(.02,.2,hh)*mix(vec3(.05,.42,.24),vec3(.30,.08,.36),smoothstep(.22,.7,hh))*.75;}
 if(uBolt>0){float slot=uStrike.y,t=uStrike.x;
  if(t>0.&&t<.6){float I=exp(-t*11.)+.7*exp(-abs(t-.2)*28.)+.3*exp(-abs(t-.34)*40.);
   float az=atan(uBas[2].x,uBas[2].z)+(h(slot+1.)-.5)*1.6,da=atan(d.x,d.z)-az;da=atan(sin(da),cos(da))*sqrt(max(1.-d.y*d.y,0.));
   float y=d.y,jag=(vn(vec2(y*11.,slot))-.5)*.16+(vn(vec2(y*37.,slot+9.))-.5)*.05+(vn(vec2(y*113.,slot+4.))-.5)*.016,top=.55+.3*h(slot+2.);
   float line=exp(-abs(da-jag)/.0028)+.22*exp(-abs(da-jag)/.03);
   float fork=step(y,top*.6)*exp(-abs(da-jag-(top*.6-y)*.55-(vn(vec2(y*61.,slot+2.))-.5)*.03)/.0022)*.55*smoothstep(top*.18,top*.4,y);
   c+=vec3(.75,.82,1.)*I*((line+fork)*step(-.01,y)*(1.-smoothstep(top*.85,top,y))*1.6+.07+.16*exp(-da*da*3.)*smoothstep(-.1,.4,y));}}
 o=vec4(c,0);gl_FragDepth=uBack;}`;
let P=null,Q=null;const strike={t:-9,n:0,next:0};
const fx={BIT,
 // Zeitpunkt der Blitze; der Donner folgt dem Licht
 step(t){if(!(S.fx&BIT.bolt)||t<strike.next&&strike.next-t<12)return;if(strike.next){strike.t=t;strike.n++;Sound.thunder(.3+Math.random()*2)}strike.next=t+2.5+Math.random()*5},
 on:()=>S.fx>0||S.scene===6||S.birds&&(S.scene===0||S.scene===5),
 draw(c){if(!fx.on())return;if(!P){P=prog(VS,FS);Q=prog(VS_FULL,SKY)}
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.depthMask(false);gl.bindVertexArray(empty);
  if(S.fx&(BIT.aurora|BIT.bolt)){gl.blendFunc(gl.ONE,gl.ONE);common(Q,c);gl.uniform1i(Q.u('uAur'),S.fx&BIT.aurora?1:0);gl.uniform1i(Q.u('uBolt'),S.fx&BIT.bolt?1:0);
   // gleich hinter dem Kristall, so bleibt er frei davor
   gl.uniform2f(Q.u('uStrike'),time-strike.t,strike.n);
   const z=V3.len(V3.sub(center,c.pos))+rad*1.7;gl.uniform1f(Q.u('uBack'),Math.min(.9999,Math.log(z/.001)/Math.log(900000)));gl.drawArrays(gl.TRIANGLES,0,3)}
  common(P,c);const run=(k,n,add,mode)=>{gl.blendFunc(add?gl.ONE:gl.SRC_ALPHA,add?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(P.u('uK'),k);gl.drawArrays(mode??gl.POINTS,0,n)};
  if(S.birds&&(S.scene===0||S.scene===5))run(4,15,false);
  if(S.fx&BIT.dragon)run(0,lite?9:16,false);
  if(S.fx&BIT.petals)run(1,lite?170:400,false);
  if(S.fx&BIT.sparks)run(2,lite?260:650,true);
  if(S.scene===6)run(6,18,true,gl.TRIANGLES);
  if(S.fx&BIT.spirit)run(5,24,true,gl.TRIANGLES);
  if(S.fx&BIT.rain)run(3,lite?1400:3600,true,gl.LINES);
  gl.disable(gl.BLEND);gl.depthMask(true)}};
document.querySelectorAll('[data-fx]').forEach(e=>e.onchange=()=>{const b=BIT[e.dataset.fx];S.fx=e.checked?S.fx|b:S.fx&~b;dirty=true});
fx.sync=()=>document.querySelectorAll('[data-fx]').forEach(e=>e.checked=!!(S.fx&BIT[e.dataset.fx]));
fx.sync();return fx})();
