// Copies share the survivor's equipment clock. Only the survivor spends ammo,
// takes hits and collects loot. Disintegration is a visual tail after six seconds.
const printerPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#printer'
class PrinterTeam{
  constructor(){
    this.age=0
    this.members=[0,1,2].map(i=>({i,a:p.a}))
    for(const c of this.members){c.x=p.x;c.y=p.y}
    this.update(0)
  }
  get active(){return this.age<6-1e-8}
  get actors(){return this.active?this.members:[]}
  update(d){
    this.age+=d
    if(this.age>=6.65){p.team=null;return}
    const r=p.brawler?77:42
    const centreX=clamp(p.x,r+15,W-r-15),centreY=clamp(p.y,r+24,H-r-14)
    const spread=clamp(this.age/.33,0,1)
    for(const c of this.members){
      const a=c.i*2*Math.PI/3-Math.PI/2
      c.x=p.x+spread*(centreX-p.x+r*Math.cos(a))
      c.y=p.y+spread*(centreY-p.y+r*Math.sin(a))
      if(dist(c,p)<24&&spread===1){
        c.x=centreX;c.y=centreY
      }
    }
  }
  volley(shot){
    if(!shot)return
    const used=new Set()
    for(const c of this.actors){
      let target,best=Infinity
      for(const z of enemies){
        if(!visibleZombie(z))continue
        const score=dist(c,z)+(used.has(z)?55:0)
        if(score<best){best=score;target=z}
      }
      c.a=target?Math.atan2(target.y-c.y,target.x-c.x):p.a
      if(shot.piercing&&target)c.a=sniperAngle(c,target,enemies)
      if(target)used.add(target)
      const angle=c.a+(shot.offset||0)
      const dx=Math.cos(angle),dy=Math.sin(angle)
      const copy={...shot,x:c.x,y:c.y,printed:true}
      if(shot.piercing)Object.assign(copy,{dx,dy,hitBosses:new Set()})
      else{
        const speed=Math.hypot(shot.u,shot.v)
        Object.assign(copy,{u:speed*dx,v:speed*dy})
      }
      shots.push(copy)
    }
  }
  draw(){
    for(const c of this.members){
      const fail=clamp((this.age-6-c.i*.07)/.5,0,1)
      const scan=clamp((this.age-.05*c.i)/.38,0,1)
      if(!scan||fail===1)continue
      g.save()
      g.translate(c.x-p.x,c.y-p.y)
      const x=p.x,y=p.y
      g.globalAlpha=.94*(1-fail)
      if(fail){
        g.translate(Math.sin(127*this.age+c.i)*6*fail,0)
        if(Math.floor(this.age*31+c.i)%3===0)g.globalAlpha*=.16
        for(let j=0;j<18;j++){
          const dx=Math.sin(j*8+c.i)*(7+fail*17)
          box(x+dx,y+6-(j*7%21)-fail*j,2+j%4,1.5,j%2?'#b9ffff':'#45dadc')
        }
      }
      oval(g,x,y+6,11,4,'#41f8ed38','#86fffa',.9)
      if(scan<1){
        const h=y+12-scan*31
        line(x-14,h,x+14,h,'#beffff',1.6)
        g.beginPath();g.rect(x-32,h,64,36);g.clip()
      }
      if(p.cloud){
        const rise=cloudEase(p.cloud.age/1.65)*(1-cloudEase((p.cloud.age-3.72)/1.28))
        sprite({...p,y:y-rise*Math.min(66,H*.24),hammer:true,airborne:true,possession:rise},true)
      }else{
        drawSpeedStreaks()
        if(this.active&&p.laser)drawBeam()
        if(this.active&&drone.units.length)drawDrone()
        if(p.brawler)drawBrawlerSuit({...p.brawler,flying:[]})
        else if(p.hammer)drawHammerJump(p.hammer)
        else if(p.ninja)drawNinja(p.ninja)
        else if(p.blacktie)drawBlackTie({...p.blacktie,angle:c.a,traces:[]})
        else sprite({...p,a:p.laser?p.a:c.a,firedAt:this.active?p.firedAt:-1},true)
      }
      g.restore()
    }
  }
}
function drawPrinter(a){
  g.save();pickupBase(a)
  if(p.showcase){
    glow(g,0,0,27,'#44fffab3')
    const h=-16+Math.sin(t*5)*2
    line(-4,h-3,0,h,'#fff3c5',2);line(4,h-3,0,h,'#fff3c5',2)
  }
  path(g,'M-9 -8H9V8H-9Z','#57656a',ink,1.3)
  box(-6,-6,12,11,'#142432')
  box(-7,5,14,2,'#a8c3be')
  const x=4*Math.sin(t*5)
  line(-6,-4,6,-4,'#859699',1)
  box(x-2,-6,4,4,'#ffa040')
  line(x,-2,x,3,'#75fff7',.8)
  for(const j of [-4,0,4]){
    disc(j,0,1.45,'#a0fffb')
    box(j-1,2,3,3,'#5ed5db')
  }
  g.restore()
}
