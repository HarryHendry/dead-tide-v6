// Local time keeps the five-second sequence independent of combat timers.
const cloudPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#cloud'
const cloudSound=effectSound('cloud.wav',.68)
const cloudEase=x=>{const k=clamp(x,0,1);return k*k*(3-2*k)}
class DarkCloud{
  constructor(){
    this.age=0
    this.from={x:p.x,y:p.y}
    this.cast=enemies.filter(z=>z.hp>0).map((z,i)=>({
      z,phase:i*2.39996,body:{...z,x:0,y:0,stunUntil:0,
        blindUntil:0,mode:'suspended',crawler:false,big:z.grenadier?false:z.big,
        boss:z.boss&&!z.grenadier,face:z.face||1,airborne:true}
    }))
    p.running=false
    this.sound(true)
  }
  sound(on){
    this.source?.stop()
    this.source=null
    if(!on||!cloudSound.buffer||this.age>=5)return
    this.source=ac.createBufferSource()
    this.source.buffer=cloudSound.buffer
    this.source.connect(cloudSound.bus)
    this.source.start(0,this.age)
  }
  update(d){
    this.age+=d
    const drift=cloudEase(this.age/1.65)
    p.x=this.from.x+(W/2-this.from.x)*drift
    p.y=this.from.y+(H/2-this.from.y)*drift
    if(this.age>=3.1&&!this.released){
      this.released=true
      for(const {z} of this.cast){
        if(z.hp<=0)continue
        if(z.boss)z.legendaryHit(this,Infinity)
        else{z.hp=0;kills++}
      }
      enemies=enemies.filter(z=>z.hp>0)
      updateHUD()
    }
    if(this.age<5-1e-8)return
    this.sound(false)
    p.cloud=null
    if(p.boss){
      p.boss=p.bosses.find(z=>z.hp>0)||p.boss
      inv=Math.max(inv,.6)
    }
    if(this.cast.length){
      for(let i=0;i<p.gear.cloud;i++){
        if(++p.air.count===tokenCost){p.air.count=0;p.air.dispatch()}
      }
    }
    updateHUD()
    if(p.boss&&p.bosses.every(z=>z.hp<=0))show('traits')
  }
}
// Draw inside the face transform so the glow follows either facing direction.
function drawPossessedEyes(power){
  for(const x of [-.7,3.6])oval(g,x,.15,.6,.95,ink)
  g.save()
  g.globalAlpha=power
  path(g,'M-5 -1.1L0 -1.7L5 -1.1L5 2L1 3L-4 2Z','#100609ea')
  for(const [x,tilt] of [[-1,.32],[3.3,-.32]]){
    g.save();g.translate(x,.2);g.rotate(tilt)
    glow(g,0,0,4.6,'#ff0014e8')
    oval(g,0,0,1.75,1.18,'#ff0016')
    oval(g,0,0,1.1,.5,'#ffb793')
    g.restore()
  }
  g.restore()
}
function stormBank(age,front){
  // Stack rolling charcoal edges over a solid ink-black centre.
  const width=front?23:30
  oval(g,0,front?10:0,width,front?6:13,'#030305')
  for(let i=0;i<14;i++){
    const a=i*2.4+age*(front?.71:-.55)
    const x=Math.cos(a)*width,y=Math.sin(a)*(front?3:10)+(front?11:0)
    const r=9+2.3*Math.cos(3*a+age)
    const smoke=g.createRadialGradient(x,y+2,0,x,y,r)
    smoke.addColorStop(0,'#000002')
    smoke.addColorStop(.65,'#030305')
    smoke.addColorStop(.91,i%3?'#18171d':'#29252b')
    smoke.addColorStop(1,'#08080b00')
    disc(x,y,r,smoke)
  }
}
function shadowWisps(age){
  for(let i=0;i<12;i++){
    const side=i%2?1:-1,q=(age*.57+i*.382)%1
    const x=side*(14+q*26),y=7-q*40+4*Math.sin(age*3+i)
    const bend=x+side*12*Math.sin(age*2+i)
    g.beginPath();g.moveTo(side*14,9)
    g.bezierCurveTo(side*50,7,bend,y+15,x,y)
    g.strokeStyle='#020205b8';g.lineWidth=5*(1-q)+.4;g.stroke()
    glow(g,x,y,11-6*q,'#000002db')
    disc(x,y,1-q,'#ea2b1b')
  }
}
function drawCloudPickup(a){
  g.save();pickupBase(a)
  if(p.showcase){
    const y=-21+2*Math.sin(5*t)
    path(g,'M-5 '+y+'l5 5 5 -5',null,ink,4)
    path(g,'M-5 '+y+'l5 5 5 -5',null,'#ffdc84',2)
    glow(g,0,0,20,'#ff463a88')
    g.scale(1.35,1.35)
  }
  g.scale(.28,.38)
  stormBank(clock,false)
  path(g,'M-9 0Q0 -13 9 0Q0 10 -9 0Z','#ff291e','#42070a',2)
  disc(0,-1,3,'#0a0000')
  path(g,'M-9 7L-14 14H-9L-15 22M9 7L5 12H9L5 18',null,'#b43930',2.8)
  g.restore()
}
function cloudArms(body,skin,coat){
  const {limp,beat}=body
  if(body.short)line(-3,6,3,6,'#6a353c',2)
  if(!limp){
    oval(g,0,1,6,1.6,null,'#a13032',1.2)
    oval(g,1.5,-2,1.55,1.68,'#301624',ink,.5)
  }
  for(const side of [-1,1]){
    const elbow=side*(limp?6:9+beat*side)
    const hand=side*(limp?7:3+beat*side)
    const y=limp?10:.5+beat*side
    for(const [colour,width] of [[ink,4.2],[coat,2.6]]){
      line(side*4,1,elbow,5,colour,width)
      line(elbow,5,hand,y,colour===ink?ink:skin,width-.35)
    }
    oval(g,hand,y,1.7,1.9,skin,ink,.8)
    if(!limp)line(hand-side,y+.5,hand+side,y+.5,'#657250',.5)
  }
}
function suspendedEnemy(v,age){
  const {z,body,phase}=v,limp=age>=3.1
  const rise=cloudEase((age-.39-.11*Math.cos(phase))/.99)
  const fall=clamp((age-3.45)/.49,0,1)
  const drop=fall*fall
  const scale=z.grenadier?1.3:z.boss?3:z.big?1.34:1
  const x=clamp(z.x,11*scale,W-11*scale),y=clamp(z.y,17*scale,H-12*scale)
  const beat=limp?0:Math.sin(age*16+phase)*rise
  const high=rise*(1-drop)
  // Pull edge victims slightly inward so their heads remain visible.
  const top=clamp(y-49-8*Math.cos(phase),17*scale,H-20)
  const ax=x+high*((W/2-x)*.09+beat*2),ay=y+(top-y)*high
  const fade=1-cloudEase((age-4.08)/.46)
  if(!fade)return
  g.save();g.globalAlpha=fade
  oval(g,x,y+5+high*Math.max(0,37-(y-top)),scale*(9-4*high),scale*3,'#000000ee')
  if(!limp){
    line(x,y,ax,ay,'#10060ac9',1.5)
    const spark=(age*1.3+phase)%1
    disc(x+(ax-x)*spark,y+(ay-y)*spark,1.1*rise,'#d94837')
  }
  g.translate(ax,ay)
  g.rotate((limp?.13:beat*.18)+drop*(phase%2>1?1:-1)*1.42)
  if(z.grenadier)g.scale(scale,scale)
  body.beat=beat;body.limp=limp;body.short=z.crawler
  if(z.title)drawPierBoss(body)
  else if(z.zomcroc)drawCroc(body)
  else if(z.horselord)drawHorselord(body)
  else sprite(body)
  g.restore()
  if(age>=3.94&&fade>0){
    const q=clamp((age-3.94)/.42,0,1)
    oval(g,x,y+4,(6+11*q)*scale,5*q*scale,null,'#8a696686',1-q+.1)
  }
}
function drawDarkCloud(cast){
  const age=cast.age
  const power=cloudEase(age/.65)*(1-cloudEase((age-4)/1))
  const h=Math.min(66,H*.24)*cloudEase(age/1.65)*(1-cloudEase((age-3.72)/1.28))
  g.save();g.globalAlpha=power
  const night=g.createRadialGradient(p.x,p.y-h,0,p.x,p.y-h,Math.hypot(W,H)*.62)
  night.addColorStop(0,'#170d14aa')
  night.addColorStop(.55,'#030306c5')
  night.addColorStop(1,'#000001f5')
  box(0,0,W,H,night)
  glow(g,p.x,p.y-h,86,'#64101288')
  for(let i=0;i<44;i++){
    const q=(i*.618+age*.48)%1,a=i*2.4+age*.4
    const r=30+q*Math.min(W,H)*.56
    const x=p.x+Math.cos(a)*r,y=p.y-h+Math.sin(a)*r*.6
    line(x,y,x+4*Math.sin(a),y-6,'#a6302766',1)
  }
  g.restore()
  for(const v of cast.cast)suspendedEnemy(v,age)
  g.save();g.globalAlpha=power;box(0,0,W,H,"#03020748");g.restore()
  oval(g,p.x,p.y+6,10+power*15,5,'#000000bd')
  g.save();g.translate(p.x,p.y-h)
  g.scale(1+.25*power,1+.25*power)
  g.save();g.globalAlpha=power;shadowWisps(age);stormBank(age,false);g.restore()
  for(const s of [-1,1]){
    const y=3-power*12
    line(s*4,2,s*13,y,ink,5);line(s*4,2,s*13,y,'#e98937',3)
    disc(s*13,y,2,'#ffda94');glow(g,s*13,y,power*12+.1,'#b30009de')
    if(power>.3)disc(s*13,y,1.7,'#ff432a')
  }
  sprite({...p,x:0,y:0,hammer:true,airborne:true,possession:power},true)
  g.globalAlpha=power;stormBank(age,true)
  g.restore()
}
