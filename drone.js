// Flight, fire and the fall all run on the simulation clock so pause freezes them.
const droneSound=effectSound('lmg.wav',.17)
const drone={
  duration:15,
  units:[],
  reset(){this.units=[]},
  get count(){return this.units.reduce((n,u)=>n+(u.state==='flying'),0)},
  launch(a){
    const unit=Object.create(flight)
    unit.duration=this.duration
    unit.launch(a)
    this.units.push(unit)
  },
  update(dt){
    if(!this.units.length)return
    let slot=0
    const n=this.count
    for(const u of this.units){
      if(u.state==='flying'){
        const ring=Math.floor(slot/8)
        const size=Math.min(8,n-ring*8)
        u.radius=33+ring*26
        u.phase=2*Math.PI*(slot%8)/size+ring*.4
        slot++
      }
      u.update(dt)
    }
    this.units=this.units.filter(u=>u.state!=='idle')
  }
}
const flight={
  launch(a){
    this.state='flying'
    this.until=t+this.duration
    this.x=a.x
    this.y=a.y
    this.angle=p.a
    this.nextShot=t
    this.flash=-1
    this.altitude=0
  },
  update(dt){
    if(this.state==='idle')return
    const age=t-this.until
    if(age>=0){
      if(this.state==='flying')this.state='falling'
      if(this.state==='falling' && age>=.5){
        this.state='wreck'
        burst(this,'#ffbf69')
      }
      if(age>=2.1)this.state='idle'
      return
    }
    const follow=1-Math.exp(-dt*9)
    const goalX=clamp(p.x+this.radius*Math.cos(t*1.65+this.phase),14,W-14)
    const goalY=clamp(p.y+19+(this.radius-3)*Math.sin(t*1.65+this.phase),38,H-12)
    this.x+=(goalX-this.x)*follow
    this.y+=(goalY-this.y)*follow
    this.altitude=(19+Math.sin(t*5)*2)*Math.min(1,(this.duration+age)*4)
    const y=this.y-this.altitude
    let target, best=Infinity
    for(const z of enemies){
      if(z.hp<=0)continue
      const distance=(z.x-this.x)**2+(z.y-y)**2
      if(distance<best){best=distance;target=z}
    }
    if(!target)return
    this.angle=Math.atan2(target.y-y,target.x-this.x)
    if(t<this.nextShot)return
    this.nextShot=t+.16
    this.flash=t
    shots.push({x:this.x,y,u:355*Math.cos(this.angle),v:355*Math.sin(this.angle),
      damage:1,born:t,drone:true})
    droneSound.play(1.35)
  }
}

function quadcopter(spin,broken=false){
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const x=sx*7,y=sy*5
    line(0,0,x,y,ink,2.8)
    line(0,0,x,y,'#949c9b',1.2)
    oval(g,x,y,4,1.95,'#202032af',ink,.65)
    const phase=spin*sx+sy
    const dx=Math.cos(phase)*3.6,dy=Math.sin(phase)*1.55
    line(x-dx,y-dy,x+dx,y+dy,'#dfe1dc',.85)
    disc(x,y,.8,'#edb141')
  }
  path(g,'M-5 -2L-3 -4H3L5 -2V2L2 4H-2L-5 2Z',broken?'#443e39':'#505b54',ink,1)
  line(-3,-2,3,-2,'#c3c9b7',1.1)
  oval(g,0,1,2.5,1.65,ink)
  if(!broken)disc(0,1,1,'#79fff7')
}
function drawDronePickup(a){
  g.save()
  pickupBase(a)
  g.scale(.78,.89)
  quadcopter(clock*4)
  g.restore()
}

function drawDrone(){
  for(const unit of drone.units)drawUnit(unit)
}
function drawUnit(drone){
  if(drone.state==='idle')return
  const age=t-drone.until
  const flying=age<0, broken=age>=.5
  const fall=clamp(age*2,0,1)
  g.save()
  g.translate(drone.x,drone.y)
  g.globalAlpha=clamp((2.1-age)*1.8,0,1)
  oval(g,0,2,10,4,'#15122560')
  g.translate(0,-drone.altitude*(1-fall*fall))
  g.rotate(fall*4.1)
  quadcopter(broken?0:t*41,broken)
  g.translate(0,2)
  g.rotate(drone.angle)
  line(0,0,12,0,ink,2)
  path(g,'M1 -2H8V1H6V4H4V1H1Z','#606074',ink,.9)
  line(2,-1,7,-1,'#c6c7df',.8)
  if(flying && t-drone.flash<.055){
    glow(g,13,0,7,'#ffcb66cd')
    path(g,'M12 0L15 -2L14 -1L19 0L14 1L15 2Z','#fff2a3')
  }
  g.restore()
  if(broken){
    for(let i=0;i<4;i++){
      const u=(age-.5+i*.19)%.76
      disc(drone.x+Math.sin(i+u*5)*3,drone.y-u*26,1+u*4,'#433c4966')
    }
  }
}

// Hands-free field test. Use normal pickup collision, targeting, shots and expiry.
const dronePractice=typeof testScenario!=='undefined'&&(testScenario.hash==='#drones'||testScenario.search==='?demo=drones')
class DroneDemo{
  constructor(){
    this.kind='drones'
    this.next=0
    this.index=0
    p.x=W/2-112
    drops=[-72,0,72].map(dx=>({kind:'drone',dx,x:W/2+dx,y:H/2}))
  }
  advance(){
    if(t>=24-1e-8){show('demoEnd');return true}
    const x=p.x,y=p.y
    for(const a of drops){a.x=W/2+a.dx;a.y=H/2}
    if(t<8){
      p.x=W/2-112+24*t
      p.y=H/2
    }else{
      p.x=W/2+80*Math.cos((t-8)*.72)
      p.y=H/2+Math.min(43,H*.13)*Math.sin((t-8)*.72)
    }
    p.running=true
    p.runAngle=Math.atan2(p.y-y,p.x-x)
    if(t>=this.next){
      const a=this.index++*2.39996
      const radius=Math.min(170,H*.42,W*.39)
      enemies.push({x:W/2+radius*Math.cos(a),y:H/2+radius*Math.sin(a),speed:21,hp:3,big:true})
      this.next=t+(t<4?.42:t<7?.24:t<16?.15:t<19?.24:.4)
    }
    return false
  }
}
