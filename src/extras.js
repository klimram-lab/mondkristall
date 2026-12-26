// ═══ BEREICH 3: MENSCHEN ══════════════════════════════════
const People={list:[],
 init(){this.list=[];for(let i=0;i<18;i++){const lead=i===2||i===4||i>5&&i%3===1?this.list[i-1]:null;
  this.list.push({lead,a:Math.random()*6.28,r:4.2+Math.random()*(i<5?2.6:7.5),dir:lead?lead.dir:(Math.random()<.5?1:-1),speed:.3+Math.random()*.2,
   v:1,cur:0,wait:0,next:15+Math.random()*30,ph:Math.random()*6,off:(Math.random()<.5?-1:1)*.55,x:0,z:0})}},
 update(dt,minR,maxR){for(const p of this.list){
  if(p.lead){p.a=p.lead.a-p.lead.dir*.16;p.v=p.lead.v}
  else{p.next-=dt;if(p.wait>0)p.wait-=dt;else if(p.next<0){p.wait=3+Math.random()*5;p.next=25+Math.random()*40}
   // sanft anhalten und anlaufen
   p.v+=((p.wait>0?0:1)-p.v)*Math.min(1,dt*1.2);p.a+=p.dir*p.speed*p.v*dt/(p.cur||p.r)}
  const base=p.lead?p.lead.r+p.off:p.r,r=Math.min(maxR,Math.max(base*Math.max(1,maxR/9),minR));
  p.cur=p.cur?p.cur+Math.max(-.5*dt,Math.min(.5*dt,r-p.cur)):r;p.x=Math.cos(p.a)*p.cur;p.z=Math.sin(p.a)*p.cur;
  p.ph+=dt*p.speed*p.v*5.5}}};
