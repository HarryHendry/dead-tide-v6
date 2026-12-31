// Round four. Enemy fuses run independently of the player's grenade queue.
class Grenadier extends Zomboss {
  constructor(x,y){
    super(x,y)
    this.grenadier=true
    this.big=false
    this.crawler=true
    this.speed=9
    this.maxArmour=this.armour=480
    this.maxHp=this.hp=180
    this.stroke=0
    this.bombs=[]
    this.nextThrow=t+1.5
    this.released=-10
    this.lastPlayer={x:p.x,y:p.y}
    this.mode='crawl'
    this.angle=Math.atan2(p.y-y,p.x-x)
  }
  hit(amount){
    if(this.hp<=0)return
    const absorbed=Math.min(this.armour,amount)
    this.armour-=absorbed
    if(absorbed&&this.armour===0){
      burst(this,'#9ecbda')
      this.brokenAt=t
      this.nextThrow=Math.min(this.nextThrow,t+1.35)
    }
    super.hit(amount-absorbed)
    if(!this.hp)this.bombs.length=0
  }
  move(d,bound=false){
    if(this.hp<=0)return
    const dx=p.x-this.lastPlayer.x,dy=p.y-this.lastPlayer.y
    this.lastPlayer.x=p.x;this.lastPlayer.y=p.y
    // Thrown grenades stay dangerous even if the thrower is stunned.
    while(this.bombs.length&&this.bombs[0].at<=t){
      const a=this.bombs.shift()
      grenade.blasts.push({...a,start:t,wall:clock})
      if(!a.second)grenadeSound.play()
      if(this.lastHit!==a.at&&dist(p,a)<=a.radius&&!p.ninja&&!p.hammer&&!p.brawler&&!p.blacktie&&!p.cowboy){
        this.lastHit=a.at
        takeDamage(3)
        inv=1.3
        burst(p,'#ff754c')
        if(!p.hp)return
      }
    }
    if(bound||emp.affects(this)||this.blindUntil>t||p.ninja){
      this.nextThrow=t+.8
      this.mode='stunned'
      return
    }
    this.angle=Math.atan2(p.y-this.y,p.x-this.x)
    this.face=Math.cos(this.angle)<0?-1:1
    this.mode=this.nextThrow-t<.43?'windup':'crawl'
    if(t>=this.nextThrow){
      const a=this.angle
      const volley={hostile:true,fromX:this.x+12*Math.cos(a)+10*Math.sin(a),
        fromY:this.y+12*Math.sin(a)-10*Math.cos(a),at:t+1.6,fuse:1.6,radius:75}
      const angle=Math.hypot(dx,dy)>.001?Math.atan2(dy,dx):p.y>H/2?-PI/2:PI/2
      // Cover the escape line. At an edge, turn the second throw into the arena.
      for(const turn of [0,PI/2,-PI/2,PI]){
        const x=clamp(p.x+104*Math.cos(angle+turn),20,W-20)
        const y=clamp(p.y+104*Math.sin(angle+turn),24,H-24)
        if(Math.hypot(x-p.x,y-p.y)<80)continue
        this.bombs.push({...volley,x:p.x,y:p.y},{...volley,x,y,second:true})
        break
      }
      this.released=t
      this.nextThrow=t+(this.armour?2.1:1.35)
      this.mode='crawl'
    }
    if(this.mode==='crawl'&&dist(p,this)>78){
      const step=crawlStep(this,d)
      this.x+=Math.cos(this.angle)*step
      this.y+=Math.sin(this.angle)*step
    }
    this.x=clamp(this.x,30,W-30)
    this.y=clamp(this.y,40,H-35)
  }
}

function drawGrenadier(z){
  const plated=z.armour>0,skin='#b1bd8d',cloth='#515a40'
  const phase=z.stroke%1,reach=clamp(phase/.4,0,1)
  const k=clamp((phase-.4)/.52,0,1),pull=k*k*(3-2*k)
  const extension=reach-pull
  g.save()
  g.translate(z.x,z.y)
  if(t-z.hurt<.09)glow(g,0,0,25,plated?'#80d9ffff':'#ff7244cb')
  if(t-z.brokenAt<.55)glow(g,0,0,36,'#fdbf5abc')
  if(z.mode==='stunned')glow(g,0,0,24,'#82efffa1')
  g.rotate(z.angle);g.scale(1.24,1.24)
  oval(g,-2,1,15,8,'#18172266')
  // Torn waist, two short stumps, one pulling arm and one throwing arm.
  for(const side of [-1,1]){
    line(-6,side*2,-12,side*3,ink,5)
    line(-6,side*2,-12,side*3,cloth,3.2)
    oval(g,-13,side*3,2,1.8,'#963d34',ink,1)
  }
  const hand=6+8.64*extension,elbow=hand*.48-3
  const palm=6-3*Math.sin(reach*PI)
  const wind=clamp(1-(z.nextThrow-t)/.43,0,1)
  const swing=clamp(1-(t-z.released)/.25,0,1)
  const throwX=2-10*wind+9*swing,throwY=-7-5*wind-2*swing
  for(const [colour,width] of [[ink,5],[cloth,3.2]]){
    const fore=colour===ink?ink:skin
    line(0,3,elbow,10-3*extension,colour,width)
    line(elbow,10-3*extension,hand,palm,fore,width-.5)
    line(-1,-3,-4,-8,colour,width)
    line(-4,-8,throwX,throwY,fore,width-.5)
  }
  oval(g,hand,palm,2.6,2,skin,ink,1)
  for(let j=-1;j<=1;j++)line(hand+1,palm+j,hand+4,palm+j*1.6,skin,1)
  disc(throwX,throwY,2.1,skin)
  if(wind){
    glow(g,throwX,throwY,9,'#ff8249de')
    oval(g,throwX,throwY,3,2.6,'#c45327',ink,1)
    line(throwX-2,throwY,throwX+2,throwY,ink,1)
    line(throwX,throwY-2,throwX,throwY+2,ink,1)
  }
  path(g,'M-10 -5L0 -6L5 -3V4L-5 6L-10 4Z',cloth,ink,1)
  if(plated){
    path(g,'M-10 -5L-2 -7L3 -5V5L-3 7L-10 5Z','#37434a',ink,1.1)
    for(let x=-9;x<0;x+=3)line(x,-4,x,4,'#758077',1.8)
    for(const s of [-1,1])oval(g,-1,5*s,3,2.4,'#58614c',ink,.9)
    line(-9,-4,-2,4,'#262b29',2.6)
    for(let i=0;i<3;i++)oval(g,-8+2*i,-3+2.4*i,1.3,1.7,'#ab9958',ink,.5)
    if(z.armour<240)path(g,'M-9 4L-5 2L-7 0L-3 -4',null,ink,1)
  }else line(-8,3,-3,-4,'#842e28',2.6)
  g.translate(5,0)
  g.rotate(-z.angle)
  g.scale(z.face,1)
  oval(g,0,0,5.9,6,skin,ink,1)
  for(const x of [-1,3.5]){disc(x,.5,1.4,ink);disc(x,.5,.75,'#ff492e')}
  line(0,3,3,3.6,ink,1)
  if(plated){
    path(g,'M-7 1L-7 -3Q-6 -9 1 -8Q7 -8 7 -2L8 -1L2 -2L-4 -1L-4 2Z','#657052',ink,1.2)
    line(-5,-3,6,-4,'#343c34',1.6)
    path(g,'M-1 -7H3V-3H-1Z','#414849',ink,.6)
    line(0,-5,2,-5,'#ffb356',1)
    line(-5,1,-2,5,'#3d443d',1.3)
  }else path(g,'M-5 -1Q-6 -6 0 -6L4 -4L-1 -3L-2 -1Z','#723933')
  g.restore()
}

function drawGrenadierBars(z){
  const width=Math.min(246,W-64)
  g.save();g.translate(W/2,H-28)
  if(p.y>H-62&&Math.abs(p.x-W/2)<width/2+10)g.globalAlpha=.48
  g.fillStyle='#111922f5';g.beginPath();g.roundRect(-width/2-6,-19,width+12,40,4);g.fill()
  g.font='bold 9px monospace';g.textAlign='center';g.fillStyle='#fff2ce'
  g.fillText(z.armour?'GRENADIER':'GRENADIER   •   ARMOUR BROKEN',0,-8)
  for(const [y,label,value,max,colour] of [[1,'ARMOUR',z.armour,z.maxArmour,'#78cfff'],[12,'HEALTH',z.hp,z.maxHp,'#ff6551']]){
    g.fillStyle=colour;g.textAlign='left';g.fillText(label,-width/2,y+3)
    g.textAlign='right';g.fillText(value+'/'+max,width/2,y+3)
    const length=width-98,x=42-width/2
    g.fillStyle='#3b404c';g.fillRect(x,y-3,length,6)
    g.fillStyle=colour;g.fillRect(x,y-3,length*value/max,6)
  }
  g.restore()
}
