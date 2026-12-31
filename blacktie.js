// This temporary pistol has its own ammunition. Leave the equipped weapon intact.
class BlackTie {
  constructor(){
    this.stops=p.gear?.blacktie??6
    this.visited=0
    this.fired=0
    this.traces=[]
    this.move(t)
  }
  move(at){
    this.start=at
    this.from={x:p.x,y:p.y}
    let best=-1
    for(let i=0;i<12;i++){
      const spot={x:28+rand()*(W-56),y:44+rand()*(H-78)}
      const gap=dist(spot,p)
      if(gap>best){best=gap;this.to=spot}
      if(gap>Math.min(W,H)*.55)break
    }
    if(best<35)this.to={x:p.x<W/2?W-30:30,y:p.y<H/2?H-34:44}
    this.angle=Math.atan2(this.to.y-p.y,this.to.x-p.x)
    this.arrival=at+.27
    this.next=this.arrival+.065
    this.volley=0
  }
  shoot(){
    let target,nearest=Infinity
    for(const z of enemies){
      if(z.hp<=0)continue
      const d=dist(p,z)
      if(d<nearest){target=z;nearest=d}
    }
    if(target)this.angle=Math.atan2(target.y-p.y,target.x-p.x)
    const dx=Math.cos(this.angle),dy=Math.sin(this.angle)
    const end=nearest===Infinity?Math.hypot(W,H):nearest
    this.traces.push({at:t,x:p.x+dx*17,y:p.y+dy*17,X:p.x+dx*end,Y:p.y+dy*end})
    this.firedAt=t
    this.fired++
    playPistol()
    if(target?.boss)target.legendaryHit(this,3)
    else if(target)headshotKill(target,dx,dy)
    for(const c of p.team?.actors||[]){
      let victim
      for(const z of enemies)if(z.hp>0&&(!victim||dist(c,z)<dist(c,victim)))victim=z
      if(!victim)break
      c.a=Math.atan2(victim.y-c.y,victim.x-c.x)
      const u=Math.cos(c.a),v=Math.sin(c.a)
      this.traces.push({x:c.x+17*u,y:c.y+17*v,X:victim.x,Y:victim.y,at:t})
      if(victim.boss)victim.legendaryHit(this,3)
      else headshotKill(victim,u,v)
    }
  }
  update(){
    this.traces=this.traces.filter(a=>t-a.at<.095)
    if(t<this.arrival){
      const u=clamp((t-this.start)/.27,0,1),k=u*u*(3-2*u)
      p.x=this.from.x+(this.to.x-this.from.x)*k
      p.y=this.from.y+(this.to.y-this.from.y)*k
      return
    }
    p.x=this.to.x;p.y=this.to.y
    if(t<this.next)return
    if(this.volley<3){
      this.shoot()
      this.volley++
      this.next+=.135
    }else if(++this.visited<this.stops)this.move(t)
    else {
      p.blacktie=null
      p.firedAt=-1
      p.a=this.angle
      cd=.12
    }
  }
}
function tuxedo(){
  path(g,'M-6 -4L-3 -6H3L6 -4L7 6L2 7L0 5L-2 7L-7 6Z','#292f3c',ink,1)
  path(g,'M-4 -5L0 4L4 -5Z','#fff6df')
  path(g,'M-1 -4H1L.6 -2L1 1L0 3L-1 1L-.6 -2Z','#48e0c7')
  for(const s of [-1,1]){
    line(5*s,-4,3*s,-1,'#626c7b',1)
    line(4*s,-1,0,4,'#626c7b',.8)
  }
  line(3,1,5,.5,'#f9f4de',.8)
}
function drawBlackTiePickup(a){
  g.save();pickupBase(a);g.scale(1.12,1.12);tuxedo();g.restore()
}
function drawBlackTie(s){
  if(t<s.arrival){
    const dx=Math.cos(s.angle),dy=Math.sin(s.angle)
    for(let i=-1;i<=1;i++){
      const x=p.x-dy*i*5,y=p.y+dx*i*5,k=i?25:35
      line(x,y,x-dx*k,y-dy*k,'#96fff787',1.6)
    }
  }
  for(const a of s.traces){
    line(a.x,a.y,a.X,a.Y,'#ffb74199',2.2)
    line(a.x,a.y,a.X,a.Y,'#fff9d2',.8)
  }
  g.save();g.translate(p.x,p.y)
  oval(g,0,6,10,3.5,'#120a2388')
  oval(g,0,3,10,7,null,'#a3ffec',.75)
  const hero={x:0,y:0,a:s.angle,firedAt:s.firedAt??-1,formal:true}
  tuxedo()
  if(Math.sin(s.angle)<-.6)drawPistol(hero)
  g.save();g.scale(Math.cos(s.angle)<0?-1:1,1)
  oval(g,0,-5,6,6,'#efb282',ink,1.1)
  path(g,'M-6 -3L-7 -8Q-7 -13 0 -12L5 -13L6 -9L3 -8L-3 -9L-4 -4Z','#252938',ink,1)
  line(-5,-5,6,-5,ink,1.4)
  for(const x of [0,4]){
    oval(g,x,-4.6,1.8,1.5,'#161d29',ink,.6)
    line(x-.8,-5,x,-5.5,'#b5f8ff',.6)
  }
  line(1,-1.8,3,-2,ink,.7)
  g.restore()
  if(Math.sin(s.angle)>=-.6)drawPistol(hero)
  g.restore()
}
