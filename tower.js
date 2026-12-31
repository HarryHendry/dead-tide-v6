// Each box owns its placement, deployment clock and ammunition.
class DefenceTower{
  constructor(box,capacity){
    this.x=box.x
    this.y=box.y
    this.capacity=this.ammo=capacity
    this.started=t
    this.next=t+.75
    this.fired=-1
    this.angle=-Math.PI/2
  }
  update(){
    if(!this.ammo)return t-this.fired<.4
    if(t<this.next)return true
    let target,best=Infinity
    for(const z of enemies){
      if(z.hp<=0||z.x<0||z.x>W||z.y<0||z.y>H)continue
      const distance=(z.x-this.x)**2+(z.y-this.y)**2
      if(distance<best){target=z;best=distance}
    }
    if(!target)return true
    this.angle=Math.atan2(target.y-this.y,target.x-this.x)
    this.fired=t
    this.next=t+.15
    this.ammo--
    shots.push({x:this.x,y:this.y,u:370*Math.cos(this.angle),v:370*Math.sin(this.angle),
      damage:1,born:t,tower:true})
    droneSound.play(.92)
    return true
  }
  draw(){
    const age=t-this.started
    const press=clamp(age/.15,0,1)
    const open=clamp((age-.15)/.3,0,1)
    const lift=clamp((age-.36)/.39,0,1)
    g.save()
    g.translate(this.x,this.y)
    if(!this.ammo)g.globalAlpha=clamp(1-(t-this.fired)/.4,0,1)
    oval(g,0,5,8+6*open,4,'#17192575')
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const x=side*(5+6*open),y=end*(3+5*open)
        line(0,0,x,y,ink,4)
        line(0,0,x,y,'#868c7b',2)
        oval(g,x,y,2.6,1.6,'#40443f',ink,1)
      }
    }
    towerCase(press,open)
    if(lift>0){
      g.translate(0,4*(1-lift))
      g.scale(lift,lift)
      disc(0,0,7,ink)
      disc(0,0,5.7,'#828a71')
      g.rotate(this.angle)
      const kick=clamp(1-(t-this.fired)/.09,0,1)
      g.translate(-1.6*kick,0)
      line(2,0,15,0,ink,4)
      line(2,-.5,15,-.5,'#8e9da0',1.4)
      path(g,'M-7 -4H3L7 -2V2L3 4H-7Z','#515e50',ink,1.25)
      line(-4,-2,3,-2,'#aab598',1)
      line(-4,2,-1,2,'#ffb44c',1.4)
      disc(4,0,1.35,'#79f3e2')
      if(kick>.42){
        glow(g,16,0,8,'#ff9d31be')
        path(g,'M15 0L18 -3L18 -1L24 0L18 1L18 3Z','#ffda79')
      }
    }
    g.restore()
    if(this.ammo&&lift===1){
      drawGauge(gaugePosition(this.x,this.y,true,p,null),'T '+this.ammo,this.ammo/this.capacity,'#99d3be')
    }
  }
}
function towerCase(press=0,open=0){
  g.save()
  g.translate(0,press*2)
  g.scale(1,1-.35*press)
  path(g,'M-8 -5H8V6H-8Z','#59604a',ink,1.3)
  for(const side of [-1,1]){
    g.save();g.scale(side,1);g.translate(5*open,0);g.rotate(open*.65)
    path(g,'M0 -7H8V-2H0Z','#88906b',ink,1)
    line(5,-6,5,4,'#323c36',1.8)
    line(1,-5,3,-3,'#ffbd50',1.5)
    g.restore()
  }
  line(-2,2,2,2,ink,3)
  line(-1.5,2,1.5,2,press?'#6cfff1':'#ffad3e',1.5)
  g.restore()
}
function drawTowerPickup(box){
  g.save();pickupBase(box);towerCase();g.restore()
}
