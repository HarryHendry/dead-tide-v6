// Run all choreography on simulation time. The player owns this one-use suit.
const punchSound=effectSound('punch.wav',.77)
const brawlerPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#brawler'
const boardTime=.62, leapTime=.66, settleTime=.39, exitTime=.48
const unit=x=>clamp(x,0,1)
const smoothStep=x=>x*x*(3-2*x)
class Brawler {
  constructor(suit){
    this.start=t
    this.phase='board'
    this.count=0
    this.radius=p.gear.brawler
    this.from={x:p.x,y:p.y}
    this.face=suit.x<W/2?1:-1
    this.to={x:suit.x,y:suit.y}
    this.waves=[]
    this.flying=[]
    p.running=false
    slashSound.play(.65)
  }
  jump(){
    this.phase='jump'
    this.start=t
    this.from={x:p.x,y:p.y}
    const group=enemies.filter(visibleZombie)
    // Compare a bounded set of possible landing sites, even on crowded phones.
    let best=-1
    const stride=Math.ceil(group.length/48)
    let aim={x:p.x<W/2?W*.72:W*.28,y:this.count%2?H*.34:H*.67}
    for(let i=0;i<group.length;i+=stride){
      const z=group[i]
      let score=dist(p,z)/(W+H)
      for(const other of group)if(dist(z,other)<=this.radius-12)score++
      if(score>best){best=score;aim=z}
    }
    this.face=aim.x>W/2?1:-1
    this.to={x:clamp(aim.x-25*this.face,30,W-30),y:clamp(aim.y-13,49,H-34)}
    slashSound.play(.83)
  }
  impact(){
    const x=p.x+25*this.face,y=p.y+13
    p.team?.update(0)
    this.phase='land'
    this.start=t
    this.count++
    punchSound.play(.91+.055*this.count)
    this.waves.push({x,y,at:t})
    // Snapshot the victims before removing them. Flying bodies cannot hit twice.
    for(const z of enemies){
      if(z.hp<=0)continue
      if(Math.hypot(z.x-x,z.y-y)>this.radius&&!p.team?.actors.some(c=>Math.hypot(z.x-c.x-25*this.face,z.y-c.y-13)<=this.radius))continue
      if(z.boss){
        z.legendaryHit(this,Math.round((z.maxHp+(z.maxArmour||0))*.15))
        burst(z,'#ffd675')
        continue
      }
      const a=dist(z,{x,y})<3?this.flying.length*2.4:Math.atan2(z.y-y,z.x-x)
      const dx=Math.cos(a),dy=Math.sin(a)
      const edge=Math.min(dx?((dx>0?W+65:-65)-z.x)/dx:Infinity,
                          dy?((dy>0?H+65:-65)-z.y)/dy:Infinity)
      this.flying.push({body:{...z,x:0,y:0,mode:'airborne'},x:z.x,y:z.y,
        dx:dx*edge,dy:dy*edge,spin:dx<0?-1:1,at:t})
      z.hp=0;kills++
    }
    enemies=enemies.filter(z=>z.hp>0)
  }
  update(){
    const age=t-this.start
    if(this.phase==='board'||this.phase==='jump'){
      const u=unit(age/(this.phase==='board'?boardTime:leapTime))
      p.x=this.from.x+(this.to.x-this.from.x)*smoothStep(u)
      p.y=this.from.y+(this.to.y-this.from.y)*smoothStep(u)
      if(u===1){
        if(this.phase==='board')this.jump()
        else this.impact()
      }
    }else if(this.phase==='land'&&age>=settleTime){
      if(this.count<3)this.jump()
      else{this.start=t;this.phase='exit'}
    }else if(this.phase==='exit'&&age>=exitTime)p.brawler=null
  }
}

function drawBrawlerPickup(a){
  const left=unit(((a.land??t)-t)/descent)
  const settle=unit((t-(a.land??t))/.36)
  g.save();g.translate(a.x,a.y)
  oval(g,0,17,28-12*left,9-4*left,'#111a1d80')
  if(left){
    oval(g,0,17,30,10,'#eab34d33','#ffe195',1)
    g.translate(13*Math.sin(left*8)*left,-left*(a.y+24))
    g.rotate(.09*Math.sin(left*9))
    g.save()
    g.translate(0,-23);g.scale(2.5,clamp((a.y-35)/52,1.04,1.92))
    drawCanopy()
    g.restore()
  }else if(settle<1){
    for(const side of [-1,1])for(let i=0;i<5;i++){
      oval(g,side*(12+i*4+settle*19),19-settle*(4+i*2),6,3,'rgba(231,200,156,'+(.6*(1-settle))+')')
    }
  }
  g.scale(a.x<W/2?1:-1,63/58)
  mechBody(0,0,left?.4:.4+.6*smoothStep(settle))
  if(!left){
    const y=-48+2*Math.sin(t*5)
    line(-4,y-3,0,y,'#ffe795',2);line(4,y-3,0,y,'#ffe795',2)
  }
  g.restore()
}

// Local coordinates are relative to the hips. Rear pistons, shoulders,
// cabin, segmented gauntlets and the two moving canopy halves share one pose.
function mechBody(wind,slam,open){
  const plate=(d,col,stroke=ink,w=1.6)=>path(g,d,col,stroke,w)
  const green='#24513e',light='#56825a',dark='#12332e',steel='#91a6a0'
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    line(6,0,11,15,ink,12);line(6,0,11,15,steel,6)
    plate('M4 5L14 3L17 9L15 17H6Z',dark)
    plate('M5 6L13 5L15 9L8 12Z',light)
    plate('M5 13H15L21 17V21H4Z',green)
    line(6,19,19,19,ink,2)
    plate('M10 -17L12 -35H19L20 -14Z','#364942')
    for(let j=0;j<3;j++)line(14,-33+j*3,18,-33+j*3,ink,1.5)
    g.restore()
  }
  plate('M-19 -22L-10 -30H10L19 -22L13 0L7 7H-7L-13 0Z',dark)
  plate('M-16 -17L0 -10L16 -17L12 -3L0 4L-12 -3Z',green)
  plate('M-12 -10L0 -5L12 -10L8 -4L0 0L-8 -4Z','#92ad75')
  for(let i=0;i<3;i++)line(-4,1+i*2,4,1+i*2,ink,1.4)
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    const x=24+(side===1?4*wind+slam:0)
    const y=side===1?1-32*wind+12*slam:2-6*wind-5*slam
    line(18,-18,x,y,ink,15);line(18,-18,x,y,steel,9)
    line(21,-18,x+3,y,'#374946',3)
    plate('M11 -24L17 -31L28 -29L33 -20L29 -13L15 -14Z',green)
    plate('M13 -24L18 -29L27 -27L30 -22L17 -23Z',light,null)
    for(let k=0;k<2;k++)line(22+k*4,-20,19+k*4,-16,'#ffc453',2)
    disc(16,-19,2,ink);disc(16,-19,1,steel)
    g.translate(x,y)
    g.rotate(.12-wind*.4)
    plate('M-9 -9L-5 -13H6L11 -6V5L6 10H-8L-12 4Z',dark)
    plate('M-9 -7L-5 -11H5L9 -5V1H-9Z',green)
    line(-6,-8,5,-8,light,2.4)
    for(let i=-8;i<=7;i+=5){
      plate('M'+i+' 0h4v7h-4Z','#54715e',ink,1)
      line(i+1,1,i+3,1,'#b9ccab',1)
    }
    g.restore()
  }
  plate('M-12 -26L-7 -35H7L12 -26L8 -14L0 -10L-8 -14Z','#0c2223')
  if(open<.35){
    disc(0,-22,6,'#e5a772')
    plate('M-6 -22Q-6 -31 0 -30Q6 -31 6 -22Z','#ec752c',ink,1)
    for(const x of [-2,2])disc(x,-20,1,ink)
  }
  for(const side of [-1,1]){
    g.save();g.scale(side,1);g.translate(open*10,-open*4)
    plate('M0 -37H7L13 -29L11 -22L0 -25Z',green)
    line(2,-35,7,-35,light,2)
    line(2,-23,9,-26,'#ffb039',2.4)
    plate('M0 -18L9 -21L7 -13L0 -10Z','#375347')
    line(3,-16,3,-13,ink,1.5)
    g.restore()
  }
}
function drawBrawlerSuit(b){
  const age=t-b.start,boarding=b.phase==='board',leaping=b.phase==='jump'
  const leaving=b.phase==='exit',u=unit(age/(boarding?boardTime:leaving?exitTime:leapTime))
  const lift=leaping?4*u*(1-u):0
  const wind=leaping?unit(u/.48)*(1-unit((u-.80)/.20)):0
  const slam=leaping?unit((u-.83)/.17):b.phase==='land'?1-unit((age-.11)/.26):0
  const x=boarding?b.to.x:p.x,y=boarding?b.to.y:p.y
  const open=boarding?1-unit((u-.64)/.36):leaving?unit(u*3):0
  oval(g,x,y+17,28-12*lift,9-4*lift,'#111a1d80')
  g.save();g.translate(x,y-lift*Math.min(82,Math.max(12,y-34)))
  g.scale(b.face,1)
  if(leaving)g.globalAlpha=1-u*u
  g.scale(1+.07*slam,63/58*(1-.14*slam))
  mechBody(wind,slam,open)
  g.restore()
  if(boarding||leaving){
    const k=boarding?unit(u/.78):1-u
    if(k<1){
      g.save();g.translate(p.x,p.y-19*k-26*Math.sin(k*Math.PI))
      g.scale(1-.42*k,1-.42*k)
      sprite({...p,x:0,y:0,hammer:true},true)
      g.restore()
    }
  }
  for(const w of b.waves){
    const q=unit((t-w.at)/.52)
    if(q===1)continue
    g.save();g.translate(w.x,w.y);g.globalAlpha=1-q
    const radius=b.radius*Math.sqrt(q)
    glow(g,0,0,60,'#ffdc74ef')
    oval(g,0,0,radius,radius,'#ffd77221','#ffe8ac',4*(1-q)+.5)
    oval(g,0,0,radius*.8,radius*.8,null,'#c7f995',1.5)
    for(let i=0;i<18;i++){
      const a=i*2.4,dx=Math.cos(a),dy=Math.sin(a)
      const r=radius*(.55+(i%5)*.12)
      line(dx*r*.65,dy*r*.65,dx*r,dy*r,'#fff0c4',1.6)
      box(dx*r,dy*r-14*Math.sin(q*Math.PI),3,3,i%2?'#594035':'#ba965e')
    }
    g.restore()
  }
  for(const f of b.flying){
    const q=unit((t-f.at)/.55)
    if(q===1)continue
    const x=f.x+q*f.dx,y=f.y+q*f.dy-65*Math.sin(q*Math.PI)
    line(x-f.dx*.08,y-f.dy*.08,x,y,'#ffeac27a',3)
    g.save();g.translate(x,y);g.rotate(f.spin*q*9)
    if(f.body.zomcroc)drawCroc(f.body)
    else if(f.body.horselord)drawHorselord(f.body)
    else if(f.body.grenadier)drawGrenadier(f.body)
    else sprite(f.body)
    g.restore()
  }
}
