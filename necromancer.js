// Only the walkers present at the bell can be raised, and only once each.
const riftSound=effectSound('rift.wav',.64)
class Necromancer extends PierBoss{
  constructor(x,y){
    super(x,y,1500,'NECROMANCER')
    this.necromancer=true
    this.tip='When he appears beside you, dodge sideways. Kill the glowing dead to break his shield.'
    this.souls=[];this.guard=[];this.bolts=[];this.turn=0
    this.phase('walk',1.55)
  }
  get furious(){return this.hp<=this.maxHp/2}
  get anchors(){return this.guard.filter(z=>z.hp>0&&enemies.includes(z))}
  get shielded(){return this.guard.some(z=>z.hp>0&&enemies.includes(z))}
  label(){
    const n=this.anchors.length
    return this.title+(n?' / SHIELD '+n:this.furious?' / FURY':'')
  }
  hit(amount){
    if(!this.shielded)super.hit(amount)
  }
  teleport(close){
    this.ghost={x:this.x,y:this.y,at:t}
    let best=-Infinity
    const offset=rand()*Math.PI*2
    for(let i=0;i<16;i++){
      const a=offset+i*Math.PI/8
      const x=close?p.x+Math.cos(a)*42:W/2+Math.cos(a)*(W/2-44)
      const y=close?p.y+Math.sin(a)*42:H/2+Math.sin(a)*(H/2-50)
      if(x<25||x>W-25||y<40||y>H-26)continue
      // Leave a moving player an exit. The strike stays fixed after arrival.
      const score=close?(p.running?-Math.cos(a-p.runAngle):rand()):
        Math.min(dist({x,y},p),dist({x,y},this.ghost))+rand()*38
      if(score>best){best=score;this.x=x;this.y=y}
    }
    this.angle=Math.atan2(p.y-this.y,p.x-this.x);this.face=p.x<this.x?-1:1
    riftSound.play(close?1.18:.85)
    burst(this.ghost,'#a879fa');burst({x:this.x,y:this.y},'#71f5de')
  }
  raise(){
    const fallen=this.souls.filter(z=>z.hp<=0||!enemies.includes(z))
    for(const body of fallen.slice(0,this.furious?4:3)){
      this.souls.splice(this.souls.indexOf(body),1)
      let x=clamp(body.x,20,W-20),y=clamp(body.y,30,H-24)
      if(dist({x,y},p)<82){
        x=p.x<W/2?W-32:32;y=clamp(y,35,H-32)
      }
      const z={x,y,hp:3,speed:36,risen:true,born:t}
      this.guard.push(z);enemies.push(z);burst({x,y},'#6ef6c4')
    }
    if(this.shielded)roarSound.play(.61)
    else this.volley()
  }
  volley(){
    const lock=Math.atan2(p.y-this.y,p.x-this.x)
    const spread=this.furious?3:2
    for(let i=-spread;i<=spread;i++){
      const a=lock+i*.27,speed=this.furious?166:137
      this.bolts.push({x:this.x,y:this.y,u:Math.cos(a)*speed,v:Math.sin(a)*speed})
    }
    flashSound.play(.64)
  }
  move(d,bound){
    if(!this.hp)return
    this.bolts=this.bolts.filter(a=>{
      move(a,d)
      if(dist(a,p)<12){this.strike(1);return false}
      return a.x>0&&a.y>0&&a.x<W&&a.y<H
    })
    if(this.guard.length&&!this.shielded){
      this.guard=[];snapSound.play(.55)
      burst({x:this.x,y:this.y},'#94ffdb')
      this.phase('stagger',2.1)
    }
    if(this.interrupted(bound)||t<this.until)return
    if(this.mode==='scythe'){
      const a=Math.atan2(p.y-this.y,p.x-this.x)
      this.cut=t;slashSound.play(.66)
      if(dist(this,p)<68&&Math.cos(a-this.angle)>-.1)this.strike(2)
      this.phase('recover',this.furious?1.15:1.75)
    }else if(this.mode==='raise'||this.mode==='cast'){
      if(this.mode==='raise')this.raise()
      else this.volley()
      this.phase('recover',this.furious?1.25:1.8)
    }else{
      const attack=this.shielded?'cast':['scythe','cast','raise','scythe','cast'][this.turn++%5]
      this.teleport(attack==='scythe')
      this.phase(attack,attack==='scythe'?(this.furious?.66:.84):attack==='raise'?1.15:.72)
    }
  }
  warning(){
    if(this.ghost&&t-this.ghost.at<.45){
      const k=(t-this.ghost.at)/.45
      g.save();g.globalAlpha=.75*(1-k)
      oval(g,this.ghost.x,this.ghost.y,21*(1-k),34,'#201135','#bd93fe',2)
      g.restore()
    }
    for(const z of this.anchors){
      const u=(t*.94+z.born)%1
      line(this.x,this.y,z.x,z.y,'#7effcb66',1.2)
      disc(z.x+(this.x-z.x)*u,z.y+(this.y-z.y)*u,2,'#a2ffec')
      glow(g,z.x,z.y,24,'#37ffc790')
    }
    for(const a of this.bolts){
      line(a.x,a.y,a.x-.11*a.u,a.y-.11*a.v,'#ac72ed99',6)
      glow(g,a.x,a.y,15,'#ad52ffee')
      disc(a.x,a.y,5,'#7137ba');disc(a.x,a.y,3,'#f3deff')
    }
  }
}

function drawNecromancer(z){
  const bob=2.4*Math.sin(t*4.4),fury=z.hp<=z.maxHp/2
  const light=fury?'#fa70d7':'#6effce',gold='#daa95d'
  const shape=(s,c,w=1.5)=>path(g,s,c,ink,w)
  const swing=z.mode==='scythe',raising=z.mode==='raise',casting=z.mode==='cast'
  const wind=swing?clamp((t-z.started)/(z.until-z.started),0,1):0
  const slash=clamp(1-(t-(z.cut??-1))/.35,0,1)
  g.save();g.translate(z.x,z.y)
  if(!z.airborne)oval(g,0,21,22,6,'#100a1ba0')
  if(slash){
    g.beginPath();g.arc(0,0,60,z.angle-1.6,z.angle+1.6)
    g.strokeStyle='#bfffe5';g.lineWidth=4*slash;g.stroke()
  }
  g.translate(0,bob);g.scale(z.face,1)
  if(z.mode==='stagger')g.rotate(.26)
  glow(g,0,0,43,fury?'#aa176988':'#692a9588')
  for(let i=0;i<7;i++){
    const x=(i-3)*5,y=24+4*Math.sin(t*5+i)
    path(g,'M'+(x-5)+' 4L'+(x+5)+' 4L'+(x+4*Math.sin(i+t*4))+' '+y+'Z',i%2?'#4b2966':'#211733')
  }
  shape('M-13 -13L-20 18L-8 13L0 22L7 12L19 19L12 -13Z','#361c51')
  shape('M-9 -6L-5 13L0 17L6 9L9 -7Z','#151222')
  for(let i=0;i<3;i++)path(g,'M-6 '+(i*4-5)+'q6 5 12 0',null,'#c1b698',1.7)
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    shape('M5 -12L15 -21L14 -14L23 -16L18 -5L9 -1Z','#755289')
    line(10,-5,20,-13,gold,1.5)
    g.translate(14,-5)
    g.rotate(s===1?-.35-wind*1.6+slash*.98:raising||casting?-1.68:.35)
    shape('M-4 0L6 -3L12 12L1 8L-4 15Z','#603384')
    oval(g,8,8,4.4,4,'#d7cd9e',ink,1)
    if(s===1){
      g.translate(8,8);g.rotate(.42+wind*1.75+slash*.86)
      line(0,-29,0,24,ink,5);line(0,-29,0,24,gold,2)
      shape('M-5 -20L-2 -31Q18 -37 29 -8Q14 -22 -5 -20Z','#acc2bf')
      path(g,'M-3 -21Q12 -26 29 -8',null,light,2.4)
      disc(0,-26,4,'#431b6c');disc(0,-26,2,light)
    }else if(raising||casting){
      glow(g,11,10,20,'#78ffdfcc');disc(11,10,5,light)
    }
    g.restore()
  }
  shape('M-17 -11L-12 -27L-2 -34L12 -29L17 -10L10 -3L0 -8L-12 -4Z','#583377')
  oval(g,1,-17,12,12,'#120e23')
  shape('M-8 -20L-4 -25L8 -24L12 -17L9 -12L8 -6L-2 -6L-3 -11L-8 -14Z','#d9d0ae')
  for(const x of [-3,7]){
    oval(g,x,-17,4,3,ink);glow(g,x,-17,10,light+'bf');disc(x,-17,2,light)
  }
  path(g,'M1 -12L3 -16L5 -12Z',ink)
  for(let i=0;i<4;i++)line(i*2,-10,i*2,-6,ink,1)
  shape('M-12 -23L-16 -36L-6 -30L-2 -42L5 -30L14 -37L11 -25L1 -22Z',gold)
  path(g,'M-3 -30L0 -36L4 -30L1 -25Z','#591383')
  disc(1,-30,1.7,light)
  if(z.shielded){
    oval(g,0,-6,38,43,'#55ffc827','#75fbd6',2)
    for(let i=0;i<6;i++)disc(38*Math.cos(t*2+i*PI/3),-6+43*Math.sin(t*2+i*PI/3),2,light)
  }
  if(t-z.hurt<.09)glow(g,0,0,38,'#fff3d1bb')
  g.restore()
}
