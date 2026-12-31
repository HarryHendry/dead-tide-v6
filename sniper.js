// From the survivor, each hitbox spans an interval of angles. Sweep their
// edges once per shot to find the widest lane with the most targets.
function sniperAngle(hero,nearest,targets){
  const fallback=Math.atan2(nearest.y-hero.y,nearest.x-hero.x)
  const edges=[],turn=2*Math.PI
  let active=0,best=1,width=0,aim=fallback
  for(const z of targets){
    if(z.hp<=0||z.x<0||z.x>W||z.y<0||z.y>H)continue
    const x=z.x-hero.x,y=z.y-hero.y,r=z.horselord?34:z.grenadier?15:z.boss?26:z.big?13:9
    const distance=Math.hypot(x,y)
    if(distance<=r){active++;continue}
    const angle=Math.atan2(y,x),half=Math.asin(r/distance)
    const left=(angle-half+turn)%turn,right=(angle+half+turn)%turn
    if(left>right)active++
    edges.push({angle:left,delta:1},{angle:right,delta:-1})
  }
  edges.sort((a,b)=>a.angle-b.angle)
  for(let i=0;i<edges.length;i++){
    const edge=edges[i]
    active+=edge.delta
    const end=edges[i+1]?.angle??edges[0].angle+turn
    const span=end-edge.angle
    if(active<2||span<=0)continue
    if(active>best||active===best&&span>width){
      best=active
      width=span
      aim=edge.angle+span/2
    }
  }
  return aim
}
// A single magazine. Keep the projectile independent of the equipped gun
// so that the last round can finish its journey after the pistol returns.
const sniperSound=effectSound('cal50.wav',.75)
function headshotKill(z,dx,dy,bullet=true){
  if(z.hp<=0||z.boss)return
  if(bullet&&z.gunner&&z.helmet){
    z.helmet=false
    burst({x:z.x,y:z.y-8},'#fbe29b')
    beep(1600,.12,.045)
    return
  }
  z.hp=0
  kills++
  sniper.hits.push({z,at:t,dx,dy,spin:rand()<.5?-1:1})
  burst(z,'#932b34')
}
const sniper={
  capacity:10,interval:.9,speed:1050,
  reset(){
    this.ammo=0
    this.hits=[]
  },
  equip(){
    this.ammo=this.capacity
    p.weapon=this
    p.firedAt=-1
    cd=0
  },
  fire(hero,target){
    hero.a=sniperAngle(hero,target,enemies)
    hero.firedAt=t
    const dx=Math.cos(hero.a),dy=Math.sin(hero.a)
    shots.push({x:hero.x,y:hero.y,dx,dy,born:t,piercing:true})
    sniperSound.play(.98+rand()*.04)
    if(--this.ammo===0){
      hero.weapon=pistol
      hero.firedAt=-1
      return pistol.interval
    }
    return this.interval*(boost>0?.65:1)
  },
  advance(a,d){
    // Test every target against this frame's full line segment.
    const distance=(a.western?790:this.speed)*d
    for(const z of enemies){
      if(z.hp<=0)continue
      const x=z.x-a.x,y=z.y-a.y
      const along=clamp(x*a.dx+y*a.dy,0,distance)
      const part=z.leviathan&&z.contact(a,a.dx*distance,a.dy*distance)
      if(z.leviathan?!part:Math.hypot(x-along*a.dx,y-along*a.dy)>(z.horselord?34:z.grenadier?15:z.boss?26:z.big?13:9))continue
      if(z.boss){
        a.hitBosses??=new Set()
        if(!a.hitBosses.has(z)){
          if(a.western&&a.power)z.legendaryHit(a.power,15)
          else if(z.leviathan)z.bullet(part,a.western?15:30)
          else z.hit(a.western?15:z.mode==='overheat'?60:30)
          a.hitBosses.add(z)
        }
        continue
      }
      // A piercing round must not also hit the exposed head on the next frame.
      if(z.gunner){
        a.hitGunners??=new Set()
        if(a.hitGunners.has(z))continue
        a.hitGunners.add(z)
      }
      headshotKill(z,a.dx,a.dy)
    }
    a.x+=a.dx*distance
    a.y+=a.dy*distance
    return a.x>=0&&a.x<=W&&a.y>=0&&a.y<=H
  }
}

function sniperBody(){
  path(g,'M0 -3H9L14 -1V1L1 4Z M10 0L8 6H11L14 1Z','#504944',ink,1)
  line(0,-3,0,4,ink,1.7)
  line(25,0,43,0,ink,2.6)
  line(31,-.45,42,-.45,'#9eabba',.7)
  path(g,'M42 -2H48L47 2H42Z','#364155',ink,1)
  for(let x of [43,45,47])line(x,-1,x,1,'#141220',.8)
  path(g,'M14 0H20V7H15Z','#444451',ink,.9)
  path(g,'M6 -2.5H31V1.5H6Z','#ac9064',ink,1)
  line(7,-1.5,29,-1.5,'#ffe3a5',.7)
  for(let x=21;x<31;x+=2)disc(x,0,.7,ink)
  line(28,2,36,5,ink,1.3)
  line(15,-3,15,-6,ink,2)
  line(19,-3,19,-6,ink,2)
  path(g,'M9 -8H12L13 -7H19L22 -9H25V-4H22L19 -5H13L12 -4H9Z','#363647',ink,1)
  line(24,-8,24,-5,'#7feaff',1.6)
  line(10,-7,12,-7,'#a8bbda',.7)
}
function drawSniperPickup(a){
  g.save();pickupBase(a)
  g.rotate(-.53);g.scale(.42,.58);g.translate(-24,0)
  sniperBody();g.restore()
}
function drawSniper(hero){
  const elapsed=t-hero.firedAt,kick=Math.max(0,1-elapsed/.24)**2
  g.save();g.translate(hero.x,hero.y);g.rotate(hero.a)
  g.scale(1,Math.cos(hero.a)<0?-1:1)
  g.translate(-4*kick,0);g.rotate(-.15*kick)
  for(const [x,y] of [[10,4],[23,-3]]){
    line(3,y,x,2,ink,4.6)
    line(3,y,x,2,'#f29635',2.8)
  }
  sniperBody()
  for(const x of [10,23])oval(g,x,2.7,2.2,1.7,'#f3b67d',ink,.85)
  if(elapsed<.08){
    glow(g,49,0,18,'#ff9e40e0')
    path(g,'M46 0L49 -10L51 -2L63 0L51 2L49 10Z','#ffbc57')
    path(g,'M47 0L50 -4L57 0L50 4Z','#fff8ca')
  }
  g.restore()
}
function drawPiercingRound(a){
  const length=a.western?Math.min(110,(t-a.born)*790):Math.min(64,(t-a.born)*sniper.speed)
  const x=a.x-a.dx*length,y=a.y-a.dy*length
  line(x,y,a.x,a.y,a.western?'#20eaff9c':'#ff8e4277',3.5)
  line(x,y,a.x,a.y,'#fff3ab',1.3)
  disc(a.x,a.y,1.9,'#fffceb')
}
function drawSniperHits(){
  while(sniper.hits.length&&t-sniper.hits[0].at>.6)sniper.hits.shift()
  for(const hit of sniper.hits){
    const k=(t-hit.at)/.6
    g.save()
    g.globalAlpha=clamp(3*(1-k),0,1)
    sprite(hit.z,false,{...hit,k})
    g.restore()
  }
}
