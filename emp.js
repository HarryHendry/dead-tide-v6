// Use the run clock for everything from the field lifetime to the hand animation.
const emp = {
  duration: 5,
  reset(){
    this.until=0
    this.origin=null
  },
  get active(){return t<this.until},
  activate(){
    this.origin={x:p.x,y:p.y}
    this.until=t+this.duration
    empSound.play()
  },
  affects(z){
    if(!this.active)return false
    // Let off-screen spawns enter the play area before locking them in place.
    if(z.stunUntil!==this.until){
      if(z.x<0 || z.y<0 || z.x>W || z.y>H)return false
      z.stunUntil=this.until
      z.stunStart=t
      z.facing=p.x<z.x?-1:1
    }
    return true
  }
}

function supplyPosition(nearby=false){
  const obstacles=[p,...drops]
  let best,clearance=-1
  for(let i=0;i<16;i++){
    const angle=rand()*Math.PI*2,r=60+rand()*40
    const spot=nearby?{x:clamp(p.x+Math.cos(angle)*r,32,W-32),
      y:clamp(p.y+Math.sin(angle)*r,Math.min(92,H*.32),H-36)}
      :{x:42+rand()*(W-84),y:Math.min(92,H*.32)+rand()*(H-Math.min(92,H*.32)-40)}
    if(nearby&&dist(spot,p)<40)continue
    const gap=Math.min(...obstacles.map(a=>dist(a,spot)))
    if(gap>clearance){best=spot;clearance=gap}
    if(gap>55)break
  }
  return best||{x:p.x<W/2?p.x+65:p.x-65,y:clamp(p.y,80,H-36)}
}

function drawEmitter(a){
  g.save()
  pickupBase(a)
  g.scale(.61,.61)
  path(g,'M-6 -11H6L12 0L6 11H-6L-12 0Z','#252d2c','#aeb9b4',1.4)
  path(g,'M-8 0H-5L-3 -4L0 6L3 -6L5 0H8',null,'#87eac5',1.8)
  g.restore()
}

function drawPulse(){
  const age=t-(emp.until-emp.duration)
  g.save()
  g.translate(emp.origin.x,emp.origin.y)
  for(let i=0;i<3;i++){
    const u=(age-i*.14)/.85
    if(u<0 || u>=1)continue
    const radius=Math.hypot(W,H)*u
    g.globalAlpha=(1-u)*.85
    oval(g,0,0,radius,radius,'#5beaff13','#79f9ff',1.8)
    oval(g,0,0,radius+4,radius+4,null,'#16b7df',.7)
  }
  g.restore()
}

// Draw in the zombie's head coordinates. Each elbow bends out as the palms rise.
function drawDistress(z,coat,skin){
  const lift=Math.min(1,(t-z.stunStart)/.14)
  const tremor=Math.sin(t*25+z.speed)
  const jaw=1.95+.36*tremor
  oval(g,0,3.3,2.15,jaw,'#490e20',ink,.72)
  line(-1.2,3.7-jaw,1.2,3.7-jaw,'#ffe5c5',.72)
  oval(g,0,2.6+jaw,1.1,.46,'#ec6467')
  for(const side of [-1,1]){
    g.save()
    g.scale(side,1)
    path(g,'M3.5 -2L1 -.7L3.3 -.1',null,ink,1.05)
    const y=7-7.6*lift+.36*tremor
    for(const [colour,width] of [[ink,4.2],[coat,2.5]]){
      line(4.6,5.6,8,5.2,colour,width)
      line(8,5.2,6,y,colour,width)
    }
    oval(g,5.7,y,1.94,2.64,skin,ink,.86)
    line(5.2,y-1.25,6.5,y-.8,'#596650',.48)
    line(5.1,y-.25,6.4,y+.15,'#596650',.48)
    const x=9.5+tremor*.65
    path(g,'M'+x+' -4q2 3 0 6',null,'#93fbff',1.1)
    g.restore()
  }
}
