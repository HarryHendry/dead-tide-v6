// Rounds 7 and 8. Each attack locks its target before the player has to dodge.
class PierBoss extends Zomboss{
  constructor(x,y,hp,title){
    super(x,y)
    this.hp=this.maxHp=hp
    this.title=title;this.number=1
    this.phase('walk',1.5)
  }
  phase(mode,duration){
    this.mode=mode;this.started=t;this.until=t+duration
  }
  get progress(){return clamp((t-this.started)/(this.until-this.started),0,1)}
  interrupted(bound){
    if(!(bound||emp.affects(this)||this.blindUntil>t||p.ninja))return false
    this.phase('walk',1)
    return true
  }
  approach(d,speed,gap){
    const m=dist(this,p)||1
    const u=Math.min(speed*d,Math.max(0,m-gap))/m
    this.x+=(p.x-this.x)*u;this.y+=(p.y-this.y)*u
    this.face=p.x<this.x?-1:1
  }
  strike(amount){
    if(inv>0)return
    takeDamage(amount);inv=1.25
    burst(p,p.shieldHit?'#7ad5ff':'#ff6752')
  }
}
class Kongrot extends PierBoss{
  constructor(x,y){
    super(x,y,1100,'KONGROT')
    this.kongrot=true;this.turn=0
    this.tip='Keep moving when he jumps or lifts a rock. Kongrot gets faster below half health.'
  }
  label(){return this.title+(this.rage?'  /  RAGE':'')+'  '+(this.mode==='walk'?'':this.mode.toUpperCase())}
  move(d,bound){
    if(!this.hp||this.interrupted(bound))return
    if(!this.rage&&this.hp<=550){this.rage=true;roarSound.play(.82)}
    const fast=this.rage
    if(this.mode==='walk'){
      this.approach(d,fast?78:54,32)
      if(t<this.until)return
      const attack=['leap','slam','throw'][this.turn++%3]
      const slam=attack==='slam'
      this.origin={x:this.x,y:this.y}
      this.target=slam?this.origin:{x:p.x,y:p.y}
      this.radius=slam?78:attack==='leap'?60:45
      this.phase(attack,(slam?1.12:1.24)*(fast?.82:1))
      if(attack==='leap')roarSound.play(.67)
      return
    }
    if(this.mode==='leap'){
      const u=clamp((this.progress-.24)/.76,0,1)
      this.x=this.origin.x+(this.target.x-this.origin.x)*u
      this.y=this.origin.y+(this.target.y-this.origin.y)*u
    }
    if(t<this.until)return
    if(dist(this.target,p)<this.radius)this.strike(this.mode==='throw'?1:2)
    burst(this.target,'#ffaf67')
    if(this.mode==='slam')thunderSound.play(.92)
    else grenadeSound.play(this.mode==='throw'?1.2:.75)
    this.phase('walk',fast?.48:.93)
  }
  warning(){
    if(this.mode!=='throw')return
    const {x,y}=this.target,u=this.progress
    const q=clamp((u-.28)/.72,0,1)
    g.save();g.translate(this.x+(x-this.x)*q,this.y+(y-this.y)*q-36*(1-q)-55*Math.sin(q*PI))
    g.rotate(q*9)
    path(g,'M-14 -6L-6 -14L9 -11L15 4L3 13L-12 9Z','#737787',ink,2)
    path(g,'M-14 -6L-6 -14L9 -11L3 -3L-5 0Z','#c6b8a2')
    path(g,'M3 13L-2 3L6 1L9 -11',null,ink,2);g.restore()
  }
}
class Juggernaut extends PierBoss{
  constructor(x,y){
    super(x,y,1000,'JUGGERNAUT')
    this.juggernaut=true;this.armour=this.maxArmour=400
    this.rounds=[];this.side=1;this.angle=Math.atan2(p.y-y,p.x-x)
    this.tip='Move across the firing arc. Bullets deal double damage during OVERHEAT.'
  }
  label(){return this.title+' / '+(this.mode==='overheat'?'OVERHEAT ×2':this.armour?'ARMOUR '+this.armour:this.mode.toUpperCase())}
  hit(amount){
    const absorbed=Math.min(this.armour,amount)
    this.armour-=absorbed
    super.hit(amount-absorbed)
  }
  move(d,bound){
    if(!this.hp)return
    this.rounds=this.rounds.filter(a=>{
      move(a,d)
      if(dist(a,p)<11){this.strike(1);return false}
      return a.x>=0&&a.y>=0&&a.x<W&&a.y<H
    })
    if(this.interrupted(bound))return
    if(this.mode==='walk'){
      this.approach(d,39,110)
      this.angle=Math.atan2(p.y-this.y,p.x-this.x)
      if(t>=this.until){
        this.lock=this.angle;this.side*=-1
        this.phase('spin',1.1);reloadSound.play(.76)
      }
    }else if(this.mode==='spin'){
      this.angle=this.lock-this.side*.68*this.progress
      if(t>=this.until){this.phase('fire',2.6);this.next=t}
    }else if(this.mode==='fire'){
      this.angle=this.lock+this.side*.68*(2*this.progress-1)
      if(t>=this.next){
        const dx=Math.cos(this.angle),dy=Math.sin(this.angle)
        this.rounds.push({x:this.x,y:this.y,u:dx*220,v:dy*220})
        this.next+=.105;lmgSound.play(.83+rand()*.11)
      }
      if(t>=this.until){this.phase('overheat',3);reloadSound.play(.58)}
    }else if(t>=this.until)this.phase('walk',1.8)
  }
  warning(){
    for(const a of this.rounds){
      line(a.x,a.y,a.x-a.u*.052,a.y-a.v*.052,'#ff7e23',4)
      disc(a.x,a.y,2.6,'#fff9b8')
    }
  }
}

function drawPierBoss(z){
  if(z.necromancer)return drawNecromancer(z)
  if(z.plague)return drawCarrier(z)
  if(z.leviathan)return drawLeviathan(z)
  if(z.butcher)return drawButcher(z)
  g.save();g.translate(z.x,z.y)
  oval(g,0,21,36,10,'#100f1b88')
  const walk=z.mode==='walk'?Math.sin(t*10):0
  if(z.kongrot){
    const leap=z.mode==='leap'?Math.sin(PI*clamp(((t-z.started)/(z.until-z.started)-.24)/.76,0,1)):0
    g.translate(0,-leap*Math.min(65,Math.max(0,z.y-46))+Math.abs(walk)*3)
    g.scale(z.face,1)
    const fur=z.rage?'#743739':'#454052',skin='#91a681'
    const raise=z.mode==='slam'||z.mode==='throw'||leap>.2
    for(const s of [-1,1])oval(g,s*14,17+walk*s*5,11,10,fur,ink,2)
    path(g,'M-30 -10Q-28 -37 -10 -34L-13 -40L1 -35L9 -40L11 -35Q33 -32 29 -9L19 18Q0 29 -19 18Z',fur,ink,2.5)
    oval(g,0,6,19,14,'#645151',ink,1.5)
    path(g,'M-16 1L-6 -3L2 3L-4 17L-13 13Z','#9a3833')
    for(let i=0;i<3;i++)line(-15+i,2+4*i,-5,5+4*i,'#e8ca98',2.2)
    for(const s of [-1,1]){
      g.save();g.scale(s,1);g.translate(25,-10)
      g.rotate(raise?-2.27:walk*s*.24-.18)
      path(g,'M-12 1Q-10 -19 6 -15Q21 -12 16 6L20 10L15 10L16 28L-4 28L-7 14L-12 16Z',fur,ink,2.4)
      path(g,'M-7 -5L2 -11L11 -6L2 -7L-4 1Z','#897383')
      oval(g,6,25,13,10,skin,ink,2)
      for(let i=0;i<4;i++)oval(g,-3+6*i,29,3.4,5,'#788775',ink,1.2)
      g.restore()
    }
    g.translate(3,-15)
    oval(g,0,0,19,18,skin,ink,2)
    path(g,'M-18 -4L-10 -7L0 -2L13 -7L19 -4L13 4L-12 4Z','#291a26')
    for(const s of [-1,1]){
      glow(g,s*8,-1,10,'#ff2200df');disc(s*8,-1,2.7,'#ffcf65')
    }
    oval(g,2,10,15,11,'#b5b496',ink,1.6)
    oval(g,2,12,12,raise||z.rage?8:5,'#57162b',ink,1.6)
    path(g,'M-9 7L-4 8L-6 17ZM8 8L13 7L11 17ZM-2 17L1 13L3 17Z','#fff1cb')
    oval(g,2,4,7,4,ink)
    path(g,'M-15 -10L-8 -16L-1 -12L-6 -8L-10 -10L-13 -5Z','#b63840')
  }else{
    const hot=z.mode==='overheat',fire=z.mode==='fire'
    const steel=z.armour?'#536474':'#58343b'
    for(const s of [-1,1])oval(g,s*10,19+walk*s*4,9,9,'#272c35',ink,2)
    path(g,'M-25 -19H25V14L14 22H-14L-25 14Z',steel,ink,3)
    for(const s of [-1,1]){
      oval(g,s*23,-5,11,15,steel,ink,2)
      line(s*16,-10,s*30,-10,'#f8a54b',4)
      line(s*18,0,s*28,0,'#303643',3)
    }
    for(let i=0;i<8;i++)line(-18+4*i,-6+3*i,-22+4*i,1+3*i,'#e7ad54',3)
    oval(g,0,-18,16,16,'#9da483',ink,2)
    path(g,'M-19 -16Q-19 -37 0 -37Q19 -37 19 -16Z',steel,ink,2)
    path(g,'M-13 -25Q-5 -36 10 -30L-1 -30Z','#aec2b9')
    line(-19,-17,19,-17,ink,5)
    for(const s of [-1,1]){
      glow(g,s*7,-15,9,'#ff2400ee');line(s*4,-14,s*10,-16,'#ff9954',2)
    }
    path(g,'M-9 -10L-2 -8L8 -11L6 -3L-7 -4Z','#582435',ink,1)
    for(let i=-1;i<2;i++)line(i*4,-9,i*4,-6,'#e7dfb2',3)
    if(hot)for(let i=0;i<5;i++){
      const q=(t*1.4+i*.2)%1
      g.save();g.globalAlpha=.6*(1-q);disc(22*Math.sin(i*4+q),-20-40*q,3+q*7,'#fff2ce');g.restore()
    }
    g.rotate(z.angle)
    g.translate(fire?-3*Math.sin(t*60)**2:0,0)
    line(9,0,50,0,ink,17)
    for(let i=-1;i<=1;i++){
      const y=5*Math.sin(i*PI*2/3+(fire||z.mode==='spin'?t*27:0))
      line(18,y,51,y,hot?'#ff652d':'#9caebe',3)
    }
    for(const x of [18,30,46])line(x,-9,x,9,'#333641',5)
    if(fire&&z.next-t>.04){
      glow(g,54,0,21,'#ff9b24ee')
      path(g,'M50 -7L59 -3L72 0L58 4L50 7Z','#fff1a3')
    }
  }
  if(t-z.hurt<.075)glow(g,0,0,41,'#fff7c6ba')
  g.restore()
}
