// Per-run effects live on the survivor. Individual zombies own their timers.
const snapSound=effectSound('snap.wav',.53)
const flashSound=effectSound('flash.wav',.48)
function visibleZombie(z){
  return z.hp>0&&z.x>=0&&z.x<=W&&z.y>=0&&z.y<=H
}
function flashbang(){
  const group=enemies.filter(visibleZombie)
  const end=grenadeTarget(group,95,.32)||{x:p.x,y:p.y}
  p.flash={...end,fromX:p.x,fromY:p.y,at:t+.32}
  p.flash.copies=p.team?.actors.map(c=>({x:end.x+c.x-p.x,y:end.y+c.y-p.y,fromX:c.x,fromY:c.y,at:t+.32}))||[]
}
function updateFlash(){
  const f=p.flash
  if(!f.fired&&t>=f.at){
    f.fired=true
    flashSound.play()
    for(const z of enemies){
      if(!visibleZombie(z)||dist(z,f)>95&&!f.copies.some(a=>dist(z,a)<=95))continue
      z.blindUntil=t+(p.gear?.flash??5)
      z.turnAt=0
      z.heading=rand()*Math.PI*2
    }
  }
  if(t>=f.at+.45)p.flash=null
}
function wander(z,d,step=z.speed*d){
  if(t>=z.turnAt){
    z.heading=rand()*Math.PI*2
    z.turnAt=t+.35+rand()*.55
  }
  z.x+=Math.cos(z.heading)*step
  z.y+=Math.sin(z.heading)*step
  if(z.x<5||z.x>W-5)z.heading=Math.PI-z.heading
  if(z.y<5||z.y>H-5)z.heading=-z.heading
  z.x=clamp(z.x,5,W-5)
  z.y=clamp(z.y,5,H-5)
}
function drawCanister(){
  g.rotate(.33)
  oval(g,2,-6,2,2,null,ink,1)
  path(g,'M-3 -5V-7H1L5 -3V2','#acbdcf',ink,1)
  path(g,'M-4 -5H4V6H-4Z','#4b514d',ink,1)
  for(const x of [-2,0,2])for(const y of [-3,4])disc(x,y,.68,'#182437')
  path(g,'M-4 -2H4V3H-4Z','#deae58')
  path(g,'M0 -4L1 0L5 1L1 2L0 5L-1 2L-5 1L-1 0Z','#ffffff')
}
function drawControlPickup(a){
  g.save()
  pickupBase(a)
  drawCanister()
  g.restore()
}
function drawThrow(a,duration,paint){
  const k=clamp(1+(t-a.at)/duration,0,1)
  g.save()
  g.translate(a.fromX+(a.x-a.fromX)*k,a.fromY+(a.y-a.fromY)*k-24*Math.sin(PI*k))
  g.rotate(k*PI*2)
  paint()
  g.restore()
}
function drawControls(){
  const f=p.flash
  if(!f)return
  if(!f.fired){
    for(const a of f.copies)drawThrow(a,.32,drawCanister)
    return drawThrow(f,.32,drawCanister)
  }
  const k=clamp((t-f.at)/.45,0,1)
  g.save();g.translate(f.x,f.y)
  g.globalAlpha=(1-k)**2
  glow(g,0,0,105,'#d4faffec')
  oval(g,0,0,95*Math.sqrt(k),95*Math.sqrt(k),null,'#b6faff',2)
  for(let i=0;i<14;i++){
    g.rotate(PI/7)
    line(9+k*49,0,24+k*72,0,'#f8ffff',i%2?1:3)
  }
  g.restore()
}
function drawCondition(z){
  if(z.blindUntil>t){
    g.save();g.translate(z.x,z.y-(z.crawler?11:z.big?21:17))
    for(let i=0;i<3;i++){
      const a=5*t+i*2*PI/3
      g.save();g.translate(Math.cos(a)*8,Math.sin(a)*2)
      path(g,'M0 -3L1 -1L3 0L1 1L0 3L-1 1L-3 0L-1 -1Z','#fffbc0','#295381',.65)
      g.restore()
    }
    g.restore()
  }
}
// The reach takes the first part of each cycle. Only the planted hand
// pulls the body forward. Integrate displacement so frame rate is irrelevant.
function crawlStep(z,d){
  const old=z.stroke||0
  z.stroke=old+d/.96
  const travel=u=>{
    const k=clamp((u%1-.4)/.52,0,1)
    return Math.floor(u)+k*k*(3-2*k)
  }
  return (travel(z.stroke)-travel(old))*z.speed*.96
}
function crawlerBody(z,coat,skin){
  const fall=clamp((t-z.fellAt)/.26,0,1)
  const phase=(z.stroke||0)%1
  const reach=clamp(phase/.4,0,1)
  const k=clamp((phase-.4)/.52,0,1)
  const pull=k*k*(3-2*k)
  const lift=Math.sin(reach*PI)
  const hand=7+z.speed*.96*(reach-pull)
  const lean=z.blindUntil>t?z.heading:Math.atan2(p.y-z.y,p.x-z.x)
  const tilt=Math.atan2(Math.sin(lean),Math.abs(Math.cos(lean)))
  g.rotate(tilt*fall)
  oval(g,-3,1,13,5,'#1b121959')
  // Ripped trouser ends and trailing arm lie flat behind the shoulders.
  for(const side of [-1,1]){
    if(fall<1){
      const offset=fall*10
      line(-4-offset,side*(2+offset*.45),-9-offset,side*(2+offset*.45),'#2c3440',3)
    }
    line(-6,side*2,-12,side*3,ink,4.5)
    line(-6,side*2,-12,side*3,'#47494b',2.9)
    oval(g,-13,side*3,1.8,1.5,'#873933',ink)
  }
  line(-2,-3,-9,-6,ink,3.6)
  line(-2,-3,-9,-6,coat,2.2)
  oval(g,-10,-6,1.8,1.4,skin,ink)
  g.save();g.rotate(.12*(reach-pull))
  path(g,'M-10 -3Q0 -7 5 -3L5 4Q-2 6 -10 3Z',coat,ink,1.2)
  line(-9,-3,-9,3,'#383433',1.7)
  line(-6,-2,-2,-3,'#ffffff55',.8)
  g.restore()
  // A single working arm reaches out, plants, then bends at the elbow.
  const elbow=hand*.48-3, bend=10-3*(reach-pull), palm=6-3*lift
  for(const [colour,size] of [[ink,4.7],[coat,3]]){
    line(0,2,elbow,bend,colour,size)
    line(elbow,bend,hand,palm,colour===ink?ink:skin,size-.4)
  }
  oval(g,hand,palm,2.7,2,skin,ink,1)
  for(let j=-1;j<=1;j++)line(hand+1,palm+j,hand+4,palm+j*1.6,skin,1)
  // Keep the face readable when travelling vertically.
  g.translate(5*fall,0)
  g.rotate(-tilt*fall*.72)
  g.scale(.91,.84)
  g.translate(0,4*fall)
}
