// Three magazines in total. The loaded one is excluded from the spare count.
const reloadSound=effectSound('reload.wav',.8)
const rifle={
  capacity:30, magazines:3, reloadTime:.9, damage:2, speed:400,
  reset(){
    this.ammo=this.spares=this.reloadAt=this.burst=0
  },
  equip(){
    this.reset()
    this.ammo=this.capacity
    this.spares=this.magazines-1
    p.weapon=this
    p.firedAt=-1
    cd=0
  },
  update(){
    if(this.reloadAt && t>=this.reloadAt){
      this.ammo=this.capacity
      this.spares--
      this.reloadAt=0
      cd=0
    }
    if(t-p.firedAt>.4)this.burst=0
  },
  deviation(){return 0},
  report(){
    lmgSound.play(1.16+rand()*.06)
    this.burst=(this.burst+1)%3
  },
  fire(player,target){
    const angle=Math.atan2(target.y-player.y,target.x-player.x)+this.deviation()
    player.a=angle
    player.firedAt=t
    shots.push({x:player.x,y:player.y,u:this.speed*Math.cos(angle),
      v:this.speed*Math.sin(angle),damage:this.damage,born:t,tracer:true})
    this.report()
    this.ammo--
    if(!this.ammo){
      if(!this.spares){
        player.weapon=pistol
        player.firedAt=-1
        return pistol.interval
      }
      this.duration=this.reloadTime*(1-(player.stats?.reload||0)/100)
      this.reloadAt=t+this.duration
      reloadSound.play()
      return this.duration
    }
    return (this.interval??(this.burst?.085:.29))*(boost>0?.72:1)+Math.max(cd,-.025)
  },
  progress(){
    return this.reloadAt?clamp(1-(this.reloadAt-t)/this.duration,0,1):0
  }
}

function curvedMagazine(x,y,tilt){
  g.save()
  g.translate(x,y)
  g.rotate(tilt)
  path(g,'M-2 0H2Q2 4 4 7L0 8Q-2 5 -2 0Z','#666d6a',ink,.9)
  line(0,2,1.3,6,'#b4c1ce',.7)
  g.restore()
}

function rifleBody(){
  // Fixed stock, raised carry handle, tapered fore-end and front sight.
  path(g,'M1 -2L10 -1V1L1 4Z','#373c39',ink,1)
  line(1,-2,1,4,ink,1.3)
  path(g,'M10 0H13L11 5H8Z','#333933',ink,.85)
  line(21,0,36,0,ink,1.9)
  line(34,0,36,0,'#35394b',2.8)
  path(g,'M26 -1L29 -4V0',null,ink,1.2)
  path(g,'M10 -2L11 -5H17L18 -2',null,ink,1.6)
  path(g,'M8 -2H18L27 -1.4V1L18 1.6H8Z','#505451',ink,1)
  line(9,-1.5,18,-1.5,'#c8cbe0',.75)
  for(let x=19;x<27;x+=1.6)line(x,-1,x,.8,ink,.65)
}

function drawRiflePickup(a){
  g.save()
  pickupBase(a)
  g.rotate(-.48)
  g.scale(.49,.62)
  g.translate(-18,0)
  curvedMagazine(15,0,0)
  rifleBody()
  line(9,-1,18,-1,'#929891',2)
  g.restore()
}

function drawRifle(hero){
  const age=t-hero.firedAt, kick=Math.max(0,1-age/.08)**2
  const automatic=hero.weapon===ak47
  const mag=automatic?akMagazine:curvedMagazine
  const phase=hero.weapon.progress(), lift=Math.sin(phase*PI)
  const side=Math.cos(hero.a)<0?-1:1
  g.save()
  g.translate(hero.x,hero.y)
  g.rotate(hero.a)
  g.scale(1,side)
  g.translate(-(automatic?2.8:1.6)*kick-3*lift,0)
  g.rotate(-(automatic?.14:.09)*kick-.55*lift)
  // The support hand leaves the fore-end and seats a fresh magazine.
  const reach=clamp(Math.min(phase,1-phase)*6,0,1)
  const handX=22-7*reach, handY=2+reach*(1+7*Math.sin(phase*PI))
  for(const [x,y,start] of [[10,3,4],[handX,handY,-3]]){
    line(3,start,x,y,ink,4.5)
    line(3,start,x,y,'#ee9135',2.7)
  }
  if(phase && phase<.54){
    g.save()
    g.globalAlpha=1-phase/.54
    mag((automatic?16:15)-10*phase,phase*35,phase*2)
    g.restore()
  }
  if(!phase || phase>.34){
    const gap=phase?clamp((.82-phase)/.42,0,1):0
    mag((automatic?16:15)-3*gap,10*gap,.3*gap)
  }
  if(automatic)akBody()
  else rifleBody()
  oval(g,10,2.8,2,1.6,'#efb282',ink,.8)
  oval(g,handX,handY,2.2,1.75,'#efb282',ink,.8)
  if(age<.045){
    if(automatic){g.translate(2,0);glow(g,39,0,15,"#ff6b2bc0")}
    glow(g,38,0,11,'#ffaf30e0')
    path(g,'M36 0L40 -3L39 -1L46 0L39 1L40 3Z','#ffdb70')
  }
  g.restore()
}
