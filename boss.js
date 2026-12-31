// Multi-boss encounters. The survival clock keeps running for all existing effects.
const roarSound=effectSound('roar.wav',.62)
function bossWalkers(round){
  const count=1+2*round
  const w=W-24,h=H-28,perimeter=2*(w+h)
  const phase=rand()*perimeter
  // Even spacing along the perimeter, skipping the player's starting area.
  const spots=[]
  for(let i=0;i<count*8;i++){
    const u=(phase+perimeter*i/(count*8))%perimeter
    const x=12+(u<w?u:u<w+h?w:u<2*w+h?2*w+h-u:0)
    const y=14+(u<w?0:u<w+h?u-w:u<2*w+h?h:perimeter-u)
    if(Math.hypot(x-p.x,y-p.y)>=85)spots.push({x,y})
  }
  return Array.from({length:count},(_,i)=>({
    ...spots[Math.floor(i*spots.length/count)],hp:1,speed:22+rand()*7,escort:true
  }))
}
function startBoss(withHorde=false){
  const corners=[]
  for(const x of [46,W-46])for(const y of [Math.min(105,H*.38),H-62])corners.push({x,y})
  corners.sort((a,b)=>dist(b,p)-dist(a,p))
  const first=corners[0]
  const opposite=corners.find(c=>c.x!==first.x)
  switch(p.round){
    case 2:p.bosses=[new Butcher(first.x,first.y)];break
    case 3:p.bosses=[new PlagueCarrier(first.x,first.y)];break
    case 4:p.bosses=[new Grenadier(first.x,first.y)];break
    case 5:p.bosses=[first,opposite].map((c,i)=>new Zomcroc(c.x,c.y,i+1));break
    case 6:p.bosses=[new Kongrot(first.x,first.y)];break
    case 7:p.bosses=[new Juggernaut(first.x,first.y)];break
    case 8:p.bosses=[new Leviathan(first.x,first.y)];break
    case 9:
      p.bosses=[first,opposite].map(({x,y},i)=>{
        const horse=new Horselord(x,y)
        horse.number=i+1;horse.until+=2.35*i
        return horse
      })
      break
    case 10:p.bosses=[new Necromancer(first.x,first.y)];break
    default:
      p.bosses=corners.slice(0,3).map(({x,y},i)=>{
        const boss=new Zomboss(x,y)
        boss.number=i+1;boss.until+=i*1.85
        return boss
      })
  }
  p.boss=p.bosses[0]
  // Keep the actual survivors, including their wounds and status timers.
  // Discard queued edge spawns so nothing new walks in after the bell.
  const survivors=enemies.filter(z=>z.hp>0&&z.x>=0&&z.x<=W&&z.y>=0&&z.y<=H)
  enemies=[...p.bosses,...survivors,...(withHorde?bossWalkers(p.round||1):[])]
  if(p.boss.necromancer)p.boss.souls=enemies.filter(z=>z.escort)
  p.nextAim=t
  shots=[]
  sniper.hits=[]
  // Keep existing equipment and drops. A fresh rescue can appear in this phase.
  loot.legendary=['ninja']
  loot.rescueAt=t+15
}
class Zomboss{
  constructor(x,y){
    this.x=x;this.y=y
    this.boss=true
    this.big=true
    this.speed=12
    this.maxHp=this.hp=240
    this.mode='walk'
    this.until=t+3
    this.face=p.x<x?-1:1
    this.started=t
    this.hurt=-1
  }
  // One allowance per activation and per boss, even for delayed rounds.
  legendaryHit(power,amount){
    power.bossDamage??=new WeakMap()
    const spent=power.bossDamage.get(this)||0
    const limit=Math.round((this.maxHp+(this.maxArmour||0))*.45)
    const hit=Math.min(limit-spent,amount)
    if(hit<=0||this.hp<=0)return
    power.bossDamage.set(this,spent+hit)
    this.hit(hit)
  }
  hit(amount){
    if(this.hp<=0)return
    this.hp=Math.max(0,this.hp-amount)
    this.hurt=t
    if(!this.hp){
      kills++
      burst(this,'#f69445')
    }
  }
  move(d,bound=false){
    if(this.hp<=0)return
    const disabled=bound||emp.affects(this)||this.blindUntil>t||p.ninja
    if(disabled){
      this.mode='walk'
      this.until=t+1.5
      if(!bound&&!emp.active&&this.blindUntil>t&&!p.ninja)wander(this,d)
    }else if(this.mode==='walk'){
      const distance=dist(this,p)||1
      this.face=p.x<this.x?-1:1
      if(distance>68){
        this.x+=(p.x-this.x)*this.speed*d/distance
        this.y+=(p.y-this.y)*this.speed*d/distance
      }
      if(t>=this.until&&t>=p.nextAim){
        this.aim()
        // Keep warnings readable even after a group stun.
        p.nextAim=t+1.65
      }
    }else if(this.mode==='aim'){
      if(t>=this.until)this.mode='charge'
    }else if(this.mode==='charge'){
      const step=Math.min(this.remaining,(this.chargeSpeed||385)*d)
      this.x+=this.dx*step
      this.y+=this.dy*step
      this.remaining-=step
      if(dist(this,p)<32&&!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.cowboy){
        if(inv<=0){
          takeDamage(4)
          inv=1.3
          burst(p,p.shieldHit?'#7ad5ff':'#ff6752')
        }
        if(!this.horselord)this.remaining=0
      }
      if(this.remaining<=0){
        this.mode='recover'
        this.until=t+1.25
        burst(this,'#c39368')
      }
    }else if(t>=this.until){
      this.mode='walk'
      this.until=t+2.4
    }
    this.x=clamp(this.x,28,W-28)
    this.y=clamp(this.y,40,H-32)
  }
  aim(){
    this.mode='aim'
    this.until=t+1.2
    const angle=Math.atan2(p.y-this.y,p.x-this.x)
    this.dx=Math.cos(angle);this.dy=Math.sin(angle)
    this.face=this.dx<0?-1:1
    const edgeX=(this.dx>0?W-28-this.x:this.x-28)/Math.max(.00001,Math.abs(this.dx))
    const edgeY=(this.dy>0?H-32-this.y:this.y-40)/Math.max(.00001,Math.abs(this.dy))
    this.remaining=Math.max(0,Math.min(edgeX,edgeY,dist(this,p)+74))
    roarSound.play()
  }
}
function drawCharge(z){
  if(z.title)return z.warning()
  if(z.mode!=='charge')return
  g.save();g.translate(z.x,z.y);g.rotate(Math.atan2(z.dy,z.dx))
  for(let i=-2;i<=2;i++)line(-48-7*Math.sin(t*50+i),i*8,-10,i*8,'#ffbd7b99',2)
  g.restore()
}
function drawBossBar(z){
  if(z.grenadier)return drawGrenadierBars(z)
  const count=p.bosses.length
  const w=Math.min(218,(W-22)/count-14),fraction=z.hp/z.maxHp
  const cx=W/2+(z.number-(count+1)/2)*(w+14)
  g.save();g.translate(cx,H-19)
  if(p.y>H-46&&Math.abs(p.x-cx)<w/2+16)g.globalAlpha=.42
  g.fillStyle='#141520f2'
  g.beginPath();g.roundRect(-w/2-5,-12,w+10,25,4);g.fill()
  g.textAlign='left';g.font='bold '+Math.min(9,w/8.5)+'px monospace';g.fillStyle='#ffedce'
  const horseLabel='HORSELORD '+z.number+(['aim','charge'].includes(z.mode)?'  '+z.dash+'/3':'')
  if(z.zomcroc)g.fillStyle=z.hp<=0?'#9fa4a8':z.number===1?'#ff9580':'#cbff76'
  g.fillText(z.title?z.label():z.zomcroc?'ZOMCROC '+z.number+(z.mode==='biteAim'?'  /  JAWS':z.mode==='coil'?'  /  TAIL':''):z.horselord?horseLabel:count===1?'ZOMBOSS':'BOSS '+z.number,-w/2,-2)
  g.textAlign='right'
  g.fillText(!z.hp?'DOWN':z.hp+'/'+z.maxHp,w/2,-2)
  g.fillStyle='#533033';g.fillRect(-w/2,2,w,6)
  g.fillStyle='#ed4538';g.fillRect(-w/2,2,w*fraction,6)
  g.fillStyle='#ff9c60';g.fillRect(-w/2,2,w*fraction,1.4)
  for(let i=1;i<10;i++)line(-w/2+w*i/10,2,-w/2+w*i/10,8,'#15151d80',.7)

  g.restore()
}
function drawZomboss(z){
  if(z.title)return drawPierBoss(z)
  if(z.zomcroc)return drawCroc(z)
  if(z.horselord)return drawHorselord(z)
  if(z.grenadier)return drawGrenadier(z)
  g.save()
  g.translate(z.x,z.y)
  const lean=z.mode==='charge'?.26:z.mode==='recover'?.16:z.mode==='aim'?-.14:0
  g.rotate(z.face*lean)
  if(z.mode==='aim')g.translate(Math.sin(t*65)*.8,0)
  if(t-z.hurt<.06)glow(g,0,-4,43,'#ff653999')
  sprite({...z,x:0,y:0})
  if(p.bosses.length>1){
    disc(0,11,6,ink)
    g.fillStyle='#ffda87';g.font='bold 9px monospace';g.textAlign='center'
    g.fillText(String(z.number),0,14)
  }
  g.restore()
}
