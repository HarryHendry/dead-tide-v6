// Rare weapon. A single discharge borrows the weapon slot and returns it intact.
const laserSound=effectSound('laser.wav',.78)
const laserPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#laser'
const laserGun={
  equip(){
    p.laser={previous:p.weapon,remaining:Math.max(0,cd)}
    p.weapon=this
    cd=0
  },
  update(){
    const beam=p.laser
    if(beam.end===undefined)return
    if(t>=beam.end){
      p.weapon=beam.previous
      cd=Math.max(0,beam.remaining-(t-beam.at))
      p.firedAt=-1
      delete p.laser
      return
    }
    this.melt(beam)
  },
  fire(hero){
    if(hero.laser.end!==undefined)return .1
    const group=enemies.filter(visibleZombie)
    if(!group.length)return 0
    const half=hero.gear.laser/2
    // A boss takes priority. Break ties by the number of bodies in the lane.
    const bosses=group.filter(z=>z.boss)
    const candidates=bosses.length?bosses:group
    let best=-1,angle=0
    const stride=Math.ceil(candidates.length/64)
    for(let i=0;i<candidates.length;i+=stride){
      const target=candidates[i]
      const a=Math.atan2(target.y-hero.y,target.x-hero.x)
      const axis={dx:Math.cos(a),dy:Math.sin(a),half}
      let score=0
      for(const z of group)if(this.contains(axis,z))score+=z.boss?group.length+1:1
      if(score>best){best=score;angle=a}
    }
    hero.a=angle
    Object.assign(hero.laser,{bossHits:new Set(),at:t,end:t+.95,half,dx:Math.cos(angle),dy:Math.sin(angle)})
    laserSound.play()
    this.melt(hero.laser)
    return 1
  },
  contains(beam,z,origin=p){
    const x=z.x-origin.x,y=z.y-origin.y
    const radius=z.horselord?34:z.grenadier?15:z.boss?26:z.big?13:9
    return x*beam.dx+y*beam.dy>=0&&Math.abs(x*beam.dy-y*beam.dx)<=beam.half+radius
  },
  melt(beam){
    for(const z of enemies){
      if(!visibleZombie(z))continue
      if(!this.contains(beam,z)&&!p.team?.actors.some(c=>this.contains(beam,z,c)))continue
      if(z.boss){
        // The beam persists across frames, but damages each boss only once.
        if(beam.bossHits.has(z))continue
        beam.bossHits.add(z)
        z.hit(Math.round(.4*(z.maxHp+(z.maxArmour||0))))
      }
      else{z.hp=0;kills++}
      // Keep particles independent of the dead enemy and cap dense-wave debris.
      const count=z.boss?36:10
      for(let i=0;i<count&&fx.length<480;i++){
        const speed=rand()*125
        fx.push({x:z.x+rand()*12-6,y:z.y-rand()*14,u:beam.dx*speed+rand()*36-18,
          v:beam.dy*speed-rand()*62,life:.2+rand()*.42,color:['#ff3434','#ff971d','#fff5bd'][i%3]})
      }
    }
  }
}
function laserBody(){
  path(g,'M3 -3L10 -6H24L29 -4H37V4H28L23 6H17L15 9H11L10 4H3Z','#303743',ink,1.5)
  path(g,'M5 -2L11 -5H23L27 -2H14L12 1H5Z','#b0bdc2')
  box(16,-2,19,4,'#490e25')
  line(17,0,36,0,'#ff2445',2.5)
  line(18,0,36,0,'#fffcd3',.7)
  for(let x of [15,20,25]){
    line(x,-4,x+1,4,ink,2.6)
    line(x,-4,x+1,-1,'#69f4d7',1)
  }
  for(let y of [-4,4])line(30,y,38,y,'#d3d9d0',2)
  glow(g,37,0,7,'#ff274ab0')
}
function drawLaserPickup(a){
  g.save();pickupBase(a)
  if(p.showcase){
    const y=-22+2*Math.sin(5*t)
    path(g,'M-5 '+y+'l5 5 5 -5',null,ink,4)
    path(g,'M-5 '+y+'l5 5 5 -5',null,'#69f4d7',2)
    glow(g,0,0,20,'#69f4d780')
    g.scale(1.35,1.35)
  }
  g.rotate(-.55);g.scale(.55,.72);g.translate(-20,0)
  laserBody();g.restore()
}
function drawLaser(hero){
  g.save();g.translate(hero.x,hero.y);g.rotate(hero.a)
  g.scale(1,Math.cos(hero.a)<0?-1:1)
  for(const [x,y] of [[11,5],[25,-4]]){
    line(3,y,x,4,ink,5);line(3,y,x,4,'#f29935',3)
  }
  laserBody()
  for(const x of [11,25])disc(x,4,2,'#efb280')
  g.restore()
}
function drawBeam(){
  const beam=p.laser
  if(!beam?.end)return
  const age=t-beam.at,length=Math.hypot(W,H)
  const r=beam.half
  g.save();g.translate(p.x,p.y);g.rotate(p.a)
  g.globalAlpha=clamp((beam.end-t)*6,.2,1)
  const heat=g.createLinearGradient(0,-r*1.4,0,r*1.4)
  for(const [offset,colour] of [[0,'#ff001000'],[.14,'#ff0a2477'],[.3,'#ff001dea'],[.46,'#ff604b'],[.5,'#fff7d9'],[.54,'#ff604b'],[.7,'#ff001dea'],[.86,'#ff0a2477'],[1,'#ff001000']])heat.addColorStop(offset,colour)
  g.fillStyle=heat;g.beginPath();g.moveTo(34,0)
  for(const s of [-1,1]){
    if(s===1)g.lineTo(length,r*1.4)
    g.lineTo(67,r*1.4*s)
    if(s===-1)g.lineTo(length,-r*1.4)
  }
  g.closePath();g.fill()
  for(let i=0;i<28;i++){
    const x=40+length*((age*2.6+i*.618)%1)
    const y=Math.sin(i*7+age*6)*r*.94*Math.min(1,(x-34)/33)
    line(x,y,x+15+(i%5)*9,y,'#ffdac77a',i%3+.5)
  }
  line(36,0,length,0,'#fffbe5',4+Math.sin(age*50))
  glow(g,38,0,31,'#ff2739ef');disc(38,0,6,'#fffde7')
  g.restore()
}
