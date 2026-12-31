// The magazine is spent only when a projectile is created.
const lmgSound=effectSound('lmg.wav',.37)
const lmg={
  capacity:100, damage:3, speed:420, interval:.1, boostedInterval:.075,
  reset(){
    this.ammo=0
    this.casings=[]
  },
  update(){
    if(p.weapon===this && this.ammo===0){
      p.weapon=pistol
      p.firedAt=-1
      cd=pistol.interval
    }
  },
  equip(){
    this.ammo=this.capacity
    p.weapon=this
    cd=0
  },
  fire(player,target){
    this.ammo--
    player.a=Math.atan2(target.y-player.y,target.x-player.x)
    player.firedAt=t
    const x=Math.cos(player.a),y=Math.sin(player.a)
    shots.push({x:player.x,y:player.y,u:this.speed*x,v:this.speed*y,
      damage:this.damage,born:t,tracer:true})
    const side=x<0?-1:1
    this.casings.push({x:player.x+12*x,y:player.y+12*y,
      vx:side*y*43-x*19,vy:-side*x*43-y*19,start:t})
    lmgSound.play(.94+rand()*.12)
    return (boost>0?this.boostedInterval:this.interval)+Math.max(cd,-.025)
  }
}

// One illustrated silhouette for both the pickup and the equipped weapon.
function machineGunBody(feed){
  const metal='#505750', edge='#20241f', olive='#859063'
  path(g,'M1 -2H10V1L2 3H1Z',metal,edge,1)
  path(g,'M8 -1L12 0L10 5L7 5Z',edge,edge)
  path(g,'M12 1H20V7L13 8Z',olive,edge,1)
  line(13,4,19,4,'#425138',1.3)
  line(14,6,18,5.5,'#b9c18a',.65)
  line(20,-.6,33,-.6,edge,2.4)
  line(25,-1,31,-1,'#aab9bc',.65)
  line(32,-.5,35,-.5,edge,3)
  line(27,0,27,-3.3,edge,1.5)
  line(27,1,21,3,edge,1.65)
  path(g,'M8 -3H18L20 -2H25V1L19 2H8Z',metal,edge,1)
  line(9,-2.4,18,-2.4,'#cdd8d7',.85)
  path(g,'M14 -3V-5H19L21 -2',null,edge,1.35)
  for(let i=0;i<3;i++){
    line(20+i*1.7,-.8,20+i*1.7,.35,edge,.8)
    line(13+i*1.7,feed,13+i*1.7,2.4+feed,'#ffd270',1.05)
  }
}

function drawLMGPickup(a){
  g.save()
  pickupBase(a)
  g.rotate(-.52)
  g.scale(.47,.57)
  g.translate(-18,0)
  machineGunBody(0)
  line(9,-1,19,-1,"#9caa92",2.4)
  g.restore()
}

function drawLMG(hero){
  const age=t-hero.firedAt, kick=Math.max(0,1-age/.09)**2
  g.save()
  g.translate(hero.x,hero.y)
  g.rotate(hero.a)
  g.scale(1,Math.cos(hero.a)<0?-1:1)
  g.translate(-2*kick,0)
  g.rotate(-.055*kick)
  for(const [x,y] of [[9,3],[22,2]]){
    line(3,y===3?4:-3,x,y,ink,4.4)
    line(3,y===3?4:-3,x,y,'#e38230',2.7)
  }
  machineGunBody(kick)
  for(const x of [9,22])oval(g,x,2.5,2,1.55,'#efb282',ink,.8)
  if(age<.043){
    glow(g,37,0,13,'#ff9e39dc')
    path(g,'M34 0L39 -4L38 -1L47 0L38 1L40 4Z','#ffc441')
    line(35,0,41,0,'#ffffde',1.8)
  }
  g.restore()
}

function drawLMGEffects(){
  while(lmg.casings.length && t-lmg.casings[0].start>.38)lmg.casings.shift()
  for(const shell of lmg.casings){
    const age=t-shell.start, x=shell.x+shell.vx*age, y=shell.y+shell.vy*age+105*age*age
    line(x,y,x+2*Math.cos(age*26),y+2*Math.sin(age*26),'#ffe099',1.1)
  }
}
