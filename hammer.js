const thunderSound=effectSound('thunder.wav',.77)
const leapDuration=.86
class MegaHammer{
  constructor(){
    this.start=t
    this.from={x:p.x,y:p.y}
    this.face=p.x>W/2?-1:1
    this.landed=false
    slashSound.play(.72)
  }
  update(){
    const u=clamp((t-this.start)/leapDuration,0,1)
    p.x=this.from.x+(W/2-this.from.x)*u
    p.y=this.from.y+(H/2-this.from.y)*u
    if(u===1&&!this.landed){
      this.landed=true
      const targets=enemies.filter(z=>z.hp>0)
      for(const z of targets){
        if(z.boss)z.legendaryHit(this,75*(p.team?.active?4:1))
        else {
          kills++
          if(p.gear?.hammer)loot.hammerDrop(z,p.gear.hammer)
        }
      }
      enemies=targets.filter(z=>z.boss&&z.hp>0)
      // Resolve damage once. The fading wave cannot kill later spawns.
      p.wave={x:p.x+this.face*23,y:p.y+8,at:t,targets}
      thunderSound.play()
    }
    if(t-this.start>=leapDuration+.19)p.hammer=null
  }
}

function hammerArt(){
  line(-5,0,18,0,'#141527',5)
  line(-5,0,18,0,'#9d452b',3)
  for(let x=-4;x<14;x+=3)line(x,-1,x+1,1,'#ffbd44',1)
  oval(g,-5,0,1.8,2.6,'#ffd559',ink)
  path(g,'M13 -9L16 -12H26L29 -9V9L26 12H16L13 9Z','#34486a',ink,1.3)
  path(g,'M14 -8L17 -11H26L28 -8Z M14 8H28L26 11H16Z','#ffcc49','#8e511a')
  path(g,'M14 -7H17V7H14Z M25 -7H28V7H25Z','#95bfd6')
  path(g,'M22 -7L17 1H21L19 7L25 -2H21Z','#baffff','#03bafa',.8)
  line(17,-10,25,-10,'#fff5ac',1)
}
function drawHammerPickup(a){
  g.save();pickupBase(a)
  g.rotate(-.84);g.scale(.55,.55);g.translate(-12,0)
  hammerArt()
  g.restore()
}
function drawHammerJump(h){
  const u=clamp((t-h.start)/leapDuration,0,1)
  const lift=4*u*(1-u)
  const y=p.y-Math.min(p.y-34,78)*lift
  const wind=clamp(u/.58,0,1)
  const slam=clamp((u-.65)/.35,0,1)
  const angle=-.46-2.21*Math.sin(wind*1.57)+3.02*slam*slam
  oval(g,p.x,p.y+6,11-5*lift,4-2*lift,'#14122199')
  g.save();g.translate(p.x,y);g.scale(h.face,1)
  g.scale(1+lift*.32,1+lift*.32)
  g.rotate((slam*slam-wind*.6)*.43)
  for(const side of [-1,1])line(side*3,4,side*5-lift*4,9-lift*2,ink,3)
  sprite({...p,x:0,y:0,a:0},true)
  g.restore()
  g.save();g.translate(p.x,y);g.scale(h.face,1)
  g.scale(1+lift*.32,1+lift*.32)
  if(slam>0&&slam<1){
    g.save();g.rotate(angle)
    path(g,'M34 1Q31 -43 -23 -26Q25 -36 23 1Z','#65ecffb5')
    path(g,'M34 1Q31 -43 -23 -26',null,'#edffff',1.6)
    g.restore()
  }
  g.rotate(angle)
  glow(g,26,0,18,'#47cdffb0')
  for(const side of [-1,1]){
    line(1,side*4,7+side*2,0,ink,4.5)
    line(1,side*4,7+side*2,0,'#ef932f',2.5)
  }
  g.translate(7,0)
  hammerArt()
  for(const x of [-2,2])oval(g,x,0,2,2.4,'#f5b778',ink,.8)
  g.restore()
}
function drawThunderWave(w){
  const age=t-w.at
  if(age>1){p.wave=null;return}
  const radius=Math.hypot(W/2+26,H/2+10)*Math.min(1,age/.45)**.68
  g.save();g.translate(w.x,w.y)
  g.globalAlpha=(1-age)**2
  glow(g,0,0,120,'#a2ffffed')
  if(age<.46){
    oval(g,0,0,radius,radius,'#4fdcff33','#25bfff',9)
    oval(g,0,0,radius,radius,null,'#eeffff',3)
    oval(g,0,0,radius*.82,radius*.82,null,'#9afaff',1)
  }
  // Jagged arcs stay attached to each victim for the impact flash.
  const flicker=Math.floor(age*24)
  g.beginPath()
  function bolt(x,y,i){
    const len=Math.hypot(x,y)||1
    g.moveTo(0,0)
    for(let k=1;k<12;k++){
      const jitter=Math.sin(k*2.57+i*91+flicker*4)*Math.min(len*.10,10)
      g.lineTo(x*k/12-y/len*jitter,y*k/12+x/len*jitter)
    }
    g.lineTo(x,y)
  }
  for(let i=0;i<14;i++)bolt(Math.cos(i*2.4)*radius,Math.sin(i*2.4)*radius,i)
  w.targets.slice(0,48).forEach((z,i)=>bolt(z.x-w.x,z.y-w.y,i))
  for(const [colour,width] of [['#1465e9aa',5],['#49eaff',2.6],['#ffffff',1]]){
    g.strokeStyle=colour;g.lineWidth=width;g.stroke()
  }
  for(const z of w.targets){
    const x=z.x-w.x,y=z.y-w.y
    disc(x,y,4,'#eaffff')
    for(let j=0;j<4;j++){
      const a=j*1.57+z.x,r=age*40
      line(x+r*Math.cos(a),y+r*Math.sin(a),x+(r+5)*Math.cos(a),y+(r+5)*Math.sin(a),'#67faff',1.5)
    }
  }
  g.restore()
}
