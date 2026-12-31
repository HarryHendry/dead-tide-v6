const crocPractice=typeof testScenario!=='undefined'&&testScenario.search==='?practice=zomcroc'
class Zomcroc extends Zomboss{
  constructor(x,y,number=1){
    super(x,y)
    this.zomcroc=true;this.number=number
    this.hp=this.maxHp=840
    this.speed=39;this.reach=78
    this.angle=Math.atan2(p.y-y,p.x-x)
    this.until=t+1.45+(number-1)*2.1
  }
  damage(amount){
    if(this.connected)return
    this.connected=true
    if(inv>0||p.toxella||p.inferno||p.scotsman||p.brawler||p.hammer||p.blacktie||p.cowboy)return
    takeDamage(amount);inv=1.1
    burst(p,p.shieldHit?'#7ad5ff':'#ff6752')
  }
  move(d,bound=false){
    if(this.hp<=0)return
    if(bound||emp.affects(this)||this.blindUntil>t||p.ninja){
      this.mode='walk';this.until=t+1+(this.number-1)*1.4
      if(!bound&&!emp.active&&this.blindUntil>t&&!p.ninja)wander(this,d)
      return
    }
    if(this.mode==='walk'||this.mode==='stalk'){
      const tail=this.mode==='stalk',gap=dist(this,p)
      this.angle=Math.atan2(p.y-this.y,p.x-this.x)
      const step=Math.min(Math.max(0,gap-41),d*(tail?88:this.speed))
      this.x+=Math.cos(this.angle)*step;this.y+=Math.sin(this.angle)*step
      if(tail&&gap>61&&t<this.until)return
      if(!tail&&t<this.until)return
      // Separate matching wind-ups even after a stun or a short lunge.
      const gate=tail?'nextCrocTail':'nextCrocBite'
      if(t<p[gate])return
      p[gate]=t+1.3
      this.connected=false
      if(tail){
        this.mode='coil';this.until=t+.92
        this.startAngle=this.angle
        roarSound.play(.7)
      }else{
        this.mode='biteAim';this.until=t+.86
        this.dx=Math.cos(this.angle);this.dy=Math.sin(this.angle)
        const edge=(v,pos,max)=>v>0?(max-22-pos)/v:v<0?(22-pos)/v:Infinity
        this.remaining=Math.max(0,Math.min(gap+12,265,edge(this.dx,this.x,W),edge(this.dy,this.y,H)))
        roarSound.play(.88)
      }
    }else if(this.mode==='biteAim'&&t>=this.until){
      this.mode='bite'
    }else if(this.mode==='bite'){
      const step=Math.min(this.remaining,d*420)
      this.x+=this.dx*step;this.y+=this.dy*step;this.remaining-=step
      const x=p.x-this.x,y=p.y-this.y,along=x*this.dx+y*this.dy
      if(along>=-5&&along<=47&&Math.abs(x*this.dy-y*this.dx)<=19)this.damage(3)
      if(this.remaining<=0){
        this.mode='stalk';this.until=t+1.65
        snapSound.play(.72)
      }
    }else if(this.mode==='coil'&&t>=this.until){
      this.mode='sweep';this.at=t
      slashSound.play(.62)
    }else if(this.mode==='sweep'){
      const k=clamp((t-this.at)/.48,0,1)
      this.angle=this.startAngle+2*Math.PI*k
      const delta=Math.atan2(p.y-this.y,p.x-this.x)-this.angle-Math.PI
      if(dist(p,this)<=this.reach&&(dist(p,this)<25||Math.cos(delta)>.87))this.damage(2)
      if(k>=1){this.mode='recover';this.until=t+1.25}
    }else if(this.mode==='recover'&&t>=this.until){
      this.mode='walk';this.until=t+1.1
    }
  }
  warning(){}
}
function drawCroc(z){
  const first=z.number===1, wound=first?'#ed483c':'#a3e637'
  const hide=t-z.hurt<.09?'#d88476':first?'#39483f':'#334c4a'
  const bone='#e6d4a6',blood='#76172a',dark='#170f1b'
  const sweep=z.mode==='sweep',aim=z.mode==='biteAim'
  const pulse=.5+.5*Math.sin(t*6+z.number)
  g.save();g.translate(z.x,z.y)
  oval(g,0,7,35,17,'#0a101c99')
  g.rotate(z.angle)
  glow(g,-3,0,38,first?'#fe142c55':'#98fa2544')
  // A jointed tail with broken armour and protruding vertebrae.
  g.save();g.translate(-13,0)
  const bend=sweep?0:z.mode==='coil'?1.2:.38*Math.sin(t*5)
  for(let i=0;i<8;i++){
    g.rotate(bend*.22);g.translate(-7,0)
    const r=10-i
    oval(g,0,0,8,r,i===4?blood:hide,dark,1.25)
    for(const side of [-1,1]){
      g.save();g.scale(1,side)
      path(g,'M-2 '+(r-1)+'l-6 4l3 -6Z',i%3===1?bone:'#788368',dark,.8)
      g.restore()
    }
    path(g,'M-7 0L2 -2L0 0L2 2Z',i===4?wound:bone,dark,.75)
  }
  g.restore()
  // Skeletal forelimbs, torn hind legs and hooked claws.
  for(const side of [-1,1]){
    g.save();g.scale(1,side)
    for(const x of [-14,9]){
      g.save();g.translate(x,10);g.rotate(.25*side*Math.sin(t*10+x))
      path(g,'M-4 -3L-10 7L-6 13L3 11L-2 6L5 0Z',hide,dark,1.6)
      line(-3,0,-7,7,blood,5);line(-3,0,-7,7,bone,2)
      for(let j=0;j<3;j++){
        g.save();g.translate(j*3-5,10)
        path(g,'M-1 0L2 0L4 6L0 3Z',bone,dark,.8);g.restore()
      }
      g.restore()
    }
    g.restore()
  }
  path(g,'M-26 0Q-24 -16 -9 -16L-5 -12L-1 -16L13 -13L19 0L12 13L3 16L-2 13L-6 16Q-25 14 -26 0Z',hide,dark,1.8)
  // Exposed ribs curve over a pulsing, infected chest cavity.
  path(g,'M-21 -2L-15 -12L-9 -9L-4 -13L5 -8L3 7L-5 12L-13 9L-17 12Z',blood,dark,1.2)
  oval(g,-7,0,10,7,dark)
  glow(g,-7,0,12,wound+'bb')
  for(const side of [-1,1]){
    g.save();g.scale(1,side)
    for(let i=0;i<4;i++){
      g.save();g.translate(-16+i*5,0)
      if(i===(first?1:2)&&side===1)g.scale(1,.52)
      path(g,'M-1 1Q-4 7 2 11L1 7Q0 5 2 1Z',bone,dark,.8)
      g.restore()
    }
    for(let i=0;i<3;i++){
      g.save();g.translate(-14+i*8,12)
      path(g,'M-4 0L-9 7L3 2Z','#92977b',dark,1);g.restore()
    }
    g.restore()
  }
  for(let x=-19;x<=3;x+=5)oval(g,x,0,2.9,2.3,bone,dark,.85)
  for(const [x,y] of [[-10,-6],[-4,6],[4,-9],[-17,7]]){
    disc(x,y,2+pulse,wound);disc(x-.5,y-.6,.8,'#fff9b5')
  }
  // Black sockets, cracked skull, oversized canines and dripping venom.
  const gape=aim?.56:z.mode==='bite'?.32:.115+.035*pulse
  path(g,'M3 -9L17 -11L40 0L17 11L3 9Z',dark,blood,1.2)
  for(const side of [-1,1]){
    g.save();g.scale(1,side);g.translate(8,0)
    g.save();g.rotate(gape)
    path(g,'M-4 0L-1 12L9 13L17 8L24 7L28 9L37 7L39 1L32 -1Z',bone,dark,1.6)
    path(g,'M4 0L13 5L24 3L31 5L38 2L36 -1Z',blood,dark,.9)
    path(g,'M20 7L16 5L20 4L17 2M29 8L26 5',null,dark,1)
    for(let i=0;i<6;i++){
      g.save();g.translate(10+i*4.5,2)
      if(i===1||i===5)g.scale(1.25,1.55)
      path(g,'M-1 1L2 -5L3 1Z','#fff2cb',dark,.75)
      g.restore()
    }
    oval(g,34,5,2.4,1.45,dark)
    const drip=(t*1.65+side*.3+1)%1
    line(30,1,30,-2-drip*3,'#acfb32',1.2)
    disc(30,-2-drip*4,1.25,'#ccff59')
    g.restore()
    path(g,'M-5 11L-8 16L1 14L14 9L10 3L1 2Z',dark,dark,1)
    glow(g,6,7,aim?18:12,'#ff1025ed')
    path(g,'M0 9L11 4Q10 12 0 9Z','#ff2317','#ff6754',.8)
    line(5,8,8,6.8,'#fff79b',1.8)
    path(g,'M-5 4L1 1L14 3L9 5L1 5Z',bone,dark,.8)
    g.restore()
  }
  g.restore()
  if(!z.airborne&&z.hp>0){
    g.save();g.translate(z.x,z.y-26)
    disc(0,0,6,dark);oval(g,0,0,6,6,null,wound,1)
    g.fillStyle='#fff';g.textAlign='center';g.font='bold 8px monospace'
    g.fillText(z.number,0,3);g.restore()
  }
}
