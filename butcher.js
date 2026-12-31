// The hook follows a fixed line. The cleaver has its own dodge window after release.
class Butcher extends PierBoss{
  constructor(x,y){
    super(x,y,900,'THE BUTCHER')
    this.butcher=true
    this.tip='Sidestep the hook. If caught, sprint away as soon as the chain releases.'
  }
  label(){
    return this.title+' / '+({walk:'STALK',lock:'HOOK',cast:'HOOK',reel:'PULL',chop:'CLEAVER',recover:'RECOVER'}[this.mode])
  }
  windUp(){
    this.phase('chop',.54)
    this.radius=67
    roarSound.play(.85)
  }
  move(d,bound){
    if(!this.hp||this.interrupted(bound))return
    if(this.mode==='walk'){
      this.approach(d,43,30)
      if(t<this.until)return
      if(dist(this,p)<48)return this.windUp()
      this.angle=Math.atan2(p.y-this.y,p.x-this.x)
      this.dx=Math.cos(this.angle);this.dy=Math.sin(this.angle)
      this.range=Math.min(dist(this,p)+80,Math.hypot(W,H))
      this.phase('lock',.88);reloadSound.play(.68)
    }else if(this.mode==='lock'){
      if(t<this.until)return
      this.length=0;this.phase('cast',this.range/435)
      slashSound.play(.72)
    }else if(this.mode==='cast'){
      const last=this.length
      this.length=this.range*this.progress
      const x=p.x-this.x,y=p.y-this.y
      const along=x*this.dx+y*this.dy
      if(along>=last-12&&along<=this.length+12&&Math.abs(x*this.dy-y*this.dx)<13&&inv<=0){
        this.phase('reel',1.8);snapSound.play(.72)
      }else if(t>=this.until){this.retract=t;this.phase('recover',1.22)}
    }else if(this.mode==='reel'){
      if(inv>0||p.brawler||p.inferno||p.scotsman||p.blacktie||p.cowboy||p.hammer||p.toxella||t>=this.until){
        this.phase('recover',1);return
      }
      const m=dist(this,p)||1
      const step=Math.min(490*d,Math.max(0,m-30))/m
      p.x+=(this.x-p.x)*step;p.y+=(this.y-p.y)*step
      if(dist(this,p)<=30.1)this.windUp()
    }else if(this.mode==='chop'&&t>=this.until){
      slashSound.play(.55);punchSound.play(.73)
      if(dist(this,p)<this.radius)this.strike(2)
      this.cut=t;this.phase('recover',1.55)
    }else if(this.mode==='recover'&&t>=this.until)this.phase('walk',1.1)
  }
  warning(){
    if(t-this.cut<.19){
      g.beginPath();g.arc(this.x,this.y,this.radius-6,-2.8,2.6)
      g.strokeStyle='#fff3c3';g.lineWidth=4;g.stroke()
    }
  }
}

function meatHook(){
  for(const [colour,w] of [[ink,6],['#ced9cf',3]]){
    path(g,'M0 0H9C22 0 20 17 9 15Q3 14 5 8',null,colour,w)
  }
  path(g,'M2 10L7 4L8 11Z','#973337')
}
function drawButcher(z){
  const {mode,face}=z,walk=mode==='walk'?Math.sin(t*8):0
  const retract=mode==='recover'&&t-z.retract<.32
  const cast=mode==='cast'||mode==='reel'||retract
  const reach=retract?z.length*(1-(t-z.retract)/.32):z.length
  const lift=mode==='chop'?clamp((t-z.started)/.54,0,1):0
  const skin='#90996d',apron='#d6c39f',blood='#932c32'
  g.save();g.translate(z.x,z.y)
  oval(g,0,24,31,8,'#100f1b88')
  if(cast){
    const x=mode==='reel'?p.x-z.x:z.dx*reach
    const y=mode==='reel'?p.y-z.y:z.dy*reach
    const a=Math.atan2(y,x),len=Math.hypot(x,y)
    g.save();g.rotate(a)
    line(0,0,len,0,ink,4)
    for(let i=12;i<len;i+=7)oval(g,i,0,4,2,null,'#ccbfa6',1.5)
    g.translate(len-13,-4);meatHook();g.restore()
  }
  g.scale(face,1);g.lineJoin='round'
  for(const s of [-1,1]){
    oval(g,s*12,21+s*walk*4,10,10,'#342931',ink,2)
    line(s*6,23+s*walk*4,s*17,23+s*walk*4,'#725751',2)
  }
  g.translate(0,Math.abs(walk)*2+Math.sin(t*4))
  oval(g,0,0,27,26,skin,ink,2)
  for(const s of [-1,1]){
    oval(g,s*24,-5,10,15,skin,ink,2)
    line(s*18,-12,s*31,-8,blood,3)
    line(s*19,-7,s*29,-4,blood,1.5)
  }
  path(g,'M-17 -19L-10 -12H11L17 -19L20 -16L16 -6L23 21L8 19L4 24L-19 21L-22 17L-15 -6L-21 -16Z',apron,ink,2)
  path(g,'M-16 -6L-4 -3L2 6L-6 3L-8 17L-11 6L-17 12Z M7 12L18 6L21 19L14 17Z',blood)
  for(let i=0;i<8;i++)disc(i*3-10,5+Math.sin(i*12.7)*8,1+i%3*.4,blood)
  line(-20,10,20,10,'#442e28',4)
  path(g,'M-5 7H5V13H-5Z','#b99864',ink,1)
  oval(g,1,-21,16,17,skin,ink,2)
  path(g,'M-14 -26L-9 -35L1 -37L-4 -28L-10 -21Z',blood)
  path(g,'M-12 -24L-1 -21L14 -26L11 -17H-10Z',ink)
  for(const s of [-1,1]){
    glow(g,2+s*7,-21,8,'#ff3700da');disc(2+s*7,-21,2.2,'#ffd37b')
  }
  path(g,'M-10 -16L13 -18L12 -8L3 -4L-9 -8Z','#4a3631',ink,1.5)
  for(let i=-1;i<=1;i++)line(i*5+1,-14,i*5+1,-9,'#c5ac88',1.5)
  oval(g,25,5,8,8,skin,ink,2)
  if(!cast){g.save();g.translate(26,7);g.rotate(.8);meatHook();g.restore()}
  g.save();g.translate(-24,-2)
  const swing=mode==='chop'?2.3*Math.min(1,lift*1.5)-3.4*clamp((lift-.78)/.22,0,1):
    t-z.cut<.4?-1.1*(1-(t-z.cut)/.4):walk*.12
  g.rotate(.32+swing)
  line(0,-4,0,32,ink,7);line(0,-4,0,32,'#855439',4)
  path(g,'M-2 16H-18L-20 37L-1 35Z','#a8b5bc',ink,2)
  path(g,'M-18 17L-15 21L-15 34L-19 36Z','#f4edda')
  disc(-6,30,2,ink)
  path(g,'M-19 28L-14 31L-9 29L-13 36L-20 37Z',blood)
  oval(g,0,7,8,8,skin,ink,2);g.restore()
  if(t-z.hurt<.08)glow(g,0,0,40,'#fff4c5be')
  g.restore()
}
