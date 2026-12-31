// Called once per throw. Aim between enemies when that covers more than
// centring on any one zombie. Use estimated movement to break ties.
function grenadeTarget(visible, radius, fuse){
  if(!visible.length)return null
  const movingTime=Math.max(0,fuse-Math.max(0,emp.until-t))
  const points=visible.map(z=>{
    const travel=Math.min(.75,z.speed*movingTime/(dist(z,p)||1))
    return {x:z.x,y:z.y,dx:(p.x-z.x)*travel,dy:(p.y-z.y)*travel}
  })
  const r2=radius*radius+1e-7
  let best=null
  function consider(x,y){
    x=clamp(x,0,W)
    y=clamp(y,0,H)
    let count=0,forecast=0,cost=0
    for(const z of points){
      const d2=(x-z.x)**2+(y-z.y)**2
      if(d2>r2)continue
      count++
      const later=(x-z.x-z.dx)**2+(y-z.y-z.dy)**2
      if(later<=r2)forecast++
      cost+=d2+later
    }
    const safe=(x-p.x)**2+(y-p.y)**2>r2
    if(!best || count>best.count || count===best.count && (
        forecast>best.forecast || forecast===best.forecast &&
        (safe>best.safe || safe===best.safe && cost<best.cost))){
      best={x,y,count,forecast,safe,cost}
    }
  }
  for(let i=0;i<points.length;i++){
    const a=points[i]
    consider(a.x,a.y)
    consider(a.x+a.dx/2,a.y+a.dy/2)
    for(let j=0;j<i;j++){
      const b=points[j], dx=b.x-a.x, dy=b.y-a.y
      const d2=dx*dx+dy*dy
      if(!d2 || d2>4*radius*radius)continue
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2
      consider(x,y)
      consider(x+(a.dx+b.dx)/4,y+(a.dy+b.dy)/4)
      // The two possible centres with both zombies on the blast perimeter.
      const k=Math.sqrt(Math.max(0,radius*radius/d2-.25))
      consider(x-dy*k,y+dx*k)
      consider(x+dy*k,y-dx*k)
    }
  }
  if(best.count<2){
    const z=points[Math.floor(rand()*points.length)]
    return {x:z.x+z.dx*0.5,y:z.y+z.dy*0.5}
  }
  return {x:best.x,y:best.y}
}

// All timing uses simulation time so pausing freezes the fuse and particles.
function makeCrawler(z){
  if(z.crawler)return
  z.crawler=true
  z.fellAt=t
  z.speed=Math.min(14,(z.speed||0)*.3)
  z.hp=1
  burst(z,'#8d3237')
}
const grenade = {
  radius: 75, lethalRadius: 55, fuse: 2.5, damage: 3,
  reset() {
    this.held=0
    this.armed=[]
    this.blasts=[]
  },
  update(){
    // All fuses have the same length, so the oldest throw is always due first.
    while(this.armed.length && t>=this.armed[0].at){
      this.explode(this.armed.shift())
    }
    while(this.blasts.length && t-this.blasts[0].start>1.1)this.blasts.shift()
    if(!this.held || !p.hp)return
    const visible=enemies.filter(z=>z.hp>0 && z.x>=0 && z.y>=0 && z.x<=W && z.y<=H)
    if(!visible.length)return
    // Prefer groups outside existing warnings. Never block a throw for lack of a fresh group.
    while(this.held>0){
      const uncovered=visible.filter(z=>!this.armed.some(a=>dist(z,a)<=this.radius))
      const target=grenadeTarget(uncovered.length?uncovered:visible,this.radius,this.fuse)
      this.armed.push({...target,fromX:p.x,fromY:p.y,at:t+this.fuse})
      for(const c of p.team?.actors||[]){
        const x=clamp(target.x+c.x-p.x,10,W-10),y=clamp(target.y+c.y-p.y,10,H-10)
        this.armed.push({x,y,fromX:c.x,fromY:c.y,at:t+this.fuse,printed:true})
      }
      this.held--
    }
  },
  explode(center) {
    const radius=center.radius??this.radius,lethal=center.lethal??this.lethalRadius
    this.blasts.push({...center,start:t,wall:clock})
    if(!center.printed)grenadeSound.play()
    enemies=enemies.filter(z=>{
      const distance=dist(z,center)
      if(distance>radius+1e-8)return true
      if(z.boss){z.hit((distance<=lethal?25:12)*(center.power||1));return z.hp>0}
      if(distance>lethal&&!z.crawler){
        makeCrawler(z)
        return true
      }
      kills++
      burst(z,'#bddc7b')
      return false
    })
    // A contact hit cannot make the survivor immune to the grenade.
    if(!center.printed && !p.brawler && !p.hammer && !p.ninja && !p.blacktie && !p.cowboy && dist(p,center)<=radius) {
      takeDamage(center.damage??this.damage)
      inv=1.3
      burst(p,'#ff754c')
    }
  }
}

function drawGrenade(a,armed){
  g.save()
  const flight=armed?clamp((t-a.at+(a.fuse??grenade.fuse))/(a.hostile?.6:.45),0,1):1
  const x=armed?a.fromX+(a.x-a.fromX)*flight:a.x
  const y=armed?a.fromY+(a.y-a.fromY)*flight:a.y
  if(!armed){
    pickupBase(a)
  }else{
    g.translate(x,y)
    oval(g,0,6,8,3,'#1b131a85')
    const height=Math.min(44,y*.72)*4*flight*(1-flight)
    g.translate(0,-height)
    if(flight<1)glow(g,0,0,15,'#ffb343cf')
    g.rotate(Math.PI*4*flight)
  }
  g.rotate(.38)
  oval(g,3,-6,2.35,2.35,null,'#ffefd2',.9)
  path(g,'M-2 -3V-7H2L5 -4L6 1','#90979a',ink,1)
  oval(g,0,1,4.7,5.7,armed?'#f44e29':'#777f4d',ink,1.15)
  for(let y of [-1,2.4])line(-4,y,4,y,'#202313',.9)
  for(let x of [-1.6,1.6])line(x,-4,x,6,'#202313',.8)
  line(-3,-2,-2,-3,'#fff8b4',1)
  if(armed)glow(g,0,-6,6,'#ffba40fe')
  g.restore()
}

function dangerZone(a){
  const r=a.radius??grenade.radius, left=clamp((a.at-t)/(a.fuse??grenade.fuse),0,1)
  g.save()
  g.translate(a.x,a.y)
  oval(g,0,0,r,r,'#ea280c39','#461419',3)
  oval(g,0,0,r,r,null,'#ff6640',1.7)
  if(a.hostile){
    const pulse=.5+.5*Math.sin(32*t)
    oval(g,0,0,r,r,'rgba(235,30,30,'+(.07+.16*pulse)+')','#ff3e37',2)
    for(let i=0;i<4;i++){
      line(r-13,0,r+2,0,'#fff1be',2)
      g.rotate(PI/2)
    }
  }else oval(g,0,0,a.lethal??grenade.lethalRadius,a.lethal??grenade.lethalRadius,'#ef37172b','#ff86599c',.9)
  g.setLineDash([5,5])
  oval(g,0,0,r-3,r-3,null,'#ffebae',.95)
  g.setLineDash([])
  g.beginPath()
  g.arc(0,0,r,-PI/2,2*PI*left-PI/2)
  g.strokeStyle='#fff6c8'
  g.lineWidth=2.3
  g.stroke()
  g.restore()
}

function fuseLabel(a,placed){
  const safe=dist(p,a)>(a.radius??grenade.radius)
  const x=clamp(a.x,42,W-42)
  let y=a.y<90?a.y+28:a.y-29
  const direction=y<H/2?1:-1
  for(let step=0;step<placed.length;step++){
    if(!placed.some(b=>Math.abs(b.x-x)<72&&Math.abs(b.y-y)<16))break
    y+=direction*17
    if(y<9||y>H-9)y=direction>0?10:H-10
  }
  placed.push({x,y})
  g.save()
  g.translate(x,y)
  g.fillStyle=safe?'#173329':'#61191b'
  g.beginPath()
  g.roundRect(-35,-7,70,14,3)
  g.fill()
  g.fillStyle=safe?'#cbffa4':'#fff1ba'
  g.textAlign='center'
  g.font='bold 9px monospace'
  if(a.power){
    g.fillStyle='#16232c';g.fillRect(-22,-18,44,11)
    g.fillStyle='#89ffff';g.fillText(a.power===1?'ARMED':a.power+'× LINK',0,-10)
    g.fillStyle=safe?'#cbffa4':'#fff1ba'
  }
  g.fillText((safe?'CLEAR ':'MOVE! ')+(Math.ceil((a.at-t)*10)/10).toFixed(1)+'s',0,3)
  g.restore()
}

// Fixed particle counts keep the effect inexpensive even during late waves.
function drawBlast(a){
  const age=state==="lost"?clock-a.wall:t-a.start, r=a.radius??grenade.radius
  if(age>1.1)return
  g.save()
  g.translate(a.x,a.y)
  g.globalAlpha=Math.max(0,1-age/1.1)
  oval(g,0,0,r*.6,r*.45,'#2b191984')
  if(age<.35){
    const u=age/.35, wave=r*(1-(1-u)**3)
    g.globalAlpha=1-u
    oval(g,0,0,wave,wave,'#ff892d36','#ffeac1',4*(1-u))
    glow(g,0,0,r*1.45,'#ff9326ed')
  }
  for(let i=0;i<16;i++){
    const angle=i*2.4, u=Math.min(1,age/(.65+i%5*.1))
    const d=(19+i%4*8)*(1-(1-u)**4)
    const x=Math.cos(angle)*d,y=Math.sin(angle)*d-21*u*u
    const size=(10+i%5*2)*Math.min(1,age*12)*(1+u*.35)
    g.globalAlpha=(1-u)*.85
    disc(x,y,size,u<.23?'#ec561f':'#413638')
    disc(x-2,y-3,size*.78,u<.32?'#ffad27':'#77645a')
    if(u<.23)disc(x,y,size*.58,'#fff3a1')
  }
  if(age<.54){
    const u=age/.54
    g.globalAlpha=1-u
    for(let i=0;i<36;i++){
      const theta=i*2.4, d=(38+i%9*6)*(1-(1-u)**3)
      const x=Math.cos(theta),y=Math.sin(theta),fall=24*u*u
      line(x*d,y*d+fall,x*(d-8*(1-u)),y*(d-8*(1-u))+fall,i%3?'#ffdc72':'#24191a',1.4)
    }
  }
  if(age<.16){
    g.globalAlpha=1-age/.16
    glow(g,0,0,58,'#fffde6ff')
    disc(0,0,22,'#fffbe1')
  }
  g.restore()
}
