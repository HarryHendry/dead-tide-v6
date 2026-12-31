// Hands-free mini tests use the real pickup collision, attack and rendering.
// Place the horde around the entire path so the destination stays visible.
const legendaryPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#legendary'
const demoTips={
  inferno:'5 seconds • Sweeping flames',
  minigun:'200 rounds • Rotary spray',
  shotgun:'8 shells • Wide knockback',
  printer:'3 clones • 6 seconds',
  ninja:'10 instant-kill dashes',
  hammer:'One electrified ground slam',
  cowboy:'Twin revolvers • 12 piercing shots',
  blacktie:'6 stops • 3 headshots each',
  brawler:'3 leaps • 3 ground punches',
  scotsman:'The Scotsman • 10 claymore swings',
  gloves:'Energy Gloves • Drain and launch',
  toxella:'Toxella • Acid rain',
  cloud:'Lift and crush the horde'
}
class PickupShowcase {
  constructor(kind){
    this.kind=kind
    this.width=W;this.height=H
    this.vertical=H>W
    const along=Math.min(150,(this.vertical?H:W)*.21)
    const across=Math.min(106,(this.vertical?W:H)*.32)
    const point=(x,y)=>this.vertical?{x:W/2+y,y:H/2-x}:{x:W/2+x,y:H/2+y}
    const direction=kind==='brawler'&&this.vertical?-1:1
    this.start=point(-direction*along,0)
    this.goal={...point(direction*along,0),kind,legendary:legendaryItems.includes(kind)}
    if(kind==='brawler'&&!this.vertical)this.goal.y=Math.max(this.goal.y,H*.64)
    Object.assign(p,this.start)
    drops=[]
    loot.place(this.goal)
    enemies=[]
    for(let ring=0;ring<2;ring++){
      const count=ring?26:20
      for(let i=0;i<count;i++){
        const a=(i+ring*.5)*2*Math.PI/count
        const u=Math.cos(a),v=Math.sin(a)
        const x=(along+(ring?76:46))*Math.sign(u)*Math.sqrt(Math.abs(u))
        const y=across*(ring?1.22:.87)*Math.sign(v)*Math.sqrt(Math.abs(v))
        const big=(i+ring)%6===0
        enemies.push({...point(x,y),big,fast:!big&&i%5===0,hp:big?3:1,speed:9+i%5})
      }
    }
    if(kind==='cowboy'){
      // Leave a corridor for the run-in. Aim each row through the hat.
      Object.assign(this.goal,point(0,0))
      this.start=point(-along-6,0)
      Object.assign(p,this.start)
      enemies=[]
      for(let lane=0;lane<12;lane++){
        const a=lane*PI/6
        const edge=Math.min((W/2-15)/Math.abs(Math.cos(a)),(H/2-18)/Math.abs(Math.sin(a)))
        for(let row=0;row<(lane===0||lane===6?3:4);row++){
          const r=60+row*Math.min(26,(edge-60)/3)
          enemies.push({x:W/2+r*Math.cos(a),y:H/2+r*Math.sin(a),hp:3,big:row===3,speed:3})
        }
      }
    }
    if(bowPractice){
      Object.assign(this.goal,point(-along*.48,0))
      this.start=point(-along-32,0)
      Object.assign(p,this.start)
      for(let i=0;i<18;i++){
        const a=i*2.4,r=13+Math.sqrt(i)*8
        enemies.push({...point(along*.85+r*Math.cos(a),r*Math.sin(a)),hp:3,big:i%4===0,speed:8})
      }
    }
    if(gunPractice){
      Object.assign(this.goal,point(0,0))
      this.start=point(-along-12,0)
      Object.assign(p,this.start)
      this.waveAt=0
    }
    if(kind==='printer'){
      this.goal=Object.assign(this.goal,point(0,0))
      this.start=point(-along-20,0)
      Object.assign(p,this.start)
    }
    if(kind==='laser'){
      const rear=point(-along-36,0)
      const boss=new Zomboss(rear.x,rear.y)
      boss.number=1
      boss.until=Infinity
      p.bosses=[boss]
      enemies.push(boss)
      // The pursuers follow the survivor into the beam's return path.
      for(let i=0;i<9;i++){
        const spot=point(-along-10-(i%3)*11,(Math.floor(i/3)-1)*17)
        enemies.push({...spot,hp:3,speed:16+7*(i%3)})
      }
    }
    spawn=Infinity
    p.air.next=Infinity
    this.arrival=0
  }
  advance(){
    const replayDelay=this.kind==='printer'?7.55:this.kind==='brawler'?5.25:this.kind==='laser'?2.2:.95
    const resized=this.width!==W||this.height!==H
    let finished=this.arrival&&t-this.arrival>replayDelay
    if((legendaryPractice||cowboyPractice)&&this.arrival){
      // Wait for the real action to end, including the printer failure animation.
      const busy=p.team||p.ninja||p.hammer||p.blacktie||p.cowboy||p.brawler||p.cloud||p.gloves||p.inferno||p.toxella||p.scotsman
      if(!busy&&!this.doneAt)this.doneAt=t
      finished=this.doneAt&&t-this.doneAt>1.1
    }
    if(bowPractice&&this.arrival){
      const age=t-this.arrival
      finished=age>6.1
      if(age>1.65){
        const u=clamp((age-1.65)/1.35,0,1)
        const back=55*u
        p.x=this.goal.x-(this.vertical?0:back)
        p.y=this.goal.y+(this.vertical?back:0)
        p.running=u<1
        p.runAngle=this.vertical?Math.PI/2:Math.PI
      }
    }
    if(gunPractice&&this.arrival){
      const age=t-this.arrival
      finished=age>6.4
      if(t>=this.waveAt&&enemies.length<50&&age<5.7){
        this.waveAt=t+.4
        const angle=age*.98
        for(let i=-4;i<=4;i++){
          const a=angle+i*.14
          enemies.push({x:W/2+Math.min(160,W*.42)*Math.cos(a),
            y:H/2+Math.min(160,H*.41)*Math.sin(a),hp:i%3?1:3,big:i%3===0,speed:27})
        }
      }
    }
    if(resized||finished){
      const playlist=gunPractice?heavyGuns:legendaryItems
      const index=playlist.indexOf(this.kind)
      beginRound(null,null,null,null,(gunPractice||legendaryPractice)?(index+(resized?0:1))%playlist.length:0)
      updateHUD()
      return true
    }
    if(this.arrival&&this.kind==='printer'){
      const age=t-this.arrival
      const u=clamp(age/6,0,1)
      const offset=Math.min(W,H)*.13
      p.x=W/2+offset*Math.sin(u*2*Math.PI)
      p.y=H/2-offset*.68*Math.sin(u*4*Math.PI)
      p.running=u<1
      p.runAngle=Math.atan2(-1.36*Math.cos(u*4*Math.PI),Math.cos(u*2*Math.PI))
      if(age>2.45&&!this.switched){
        this.switched=true
        drops.push({kind:'lmg',x:p.x,y:p.y})
      }
      if(age<6&&enemies.length<36){
        for(let i=0;i<16;i++){
          const a=i*Math.PI/8
          enemies.push({x:W*(.5+.43*Math.cos(a)),y:H*(.5+.4*Math.sin(a)),hp:1,speed:24})
        }
      }
    }
    if(this.arrival)return
    if(t>.55){
      const approach=(cowboyPractice||bowPractice||gunPractice||legendaryPractice)&&this.kind!=='brawler'?2.35:3.65
      const q=clamp((t-.55)/approach,0,1)
      const sway=15*Math.sin(2*Math.PI*q)
      p.x=this.start.x+(this.goal.x-this.start.x)*q+(this.vertical?sway:0)
      p.y=this.start.y+(this.goal.y-this.start.y)*q+(this.vertical?0:sway)
      p.running=true
      p.runAngle=this.vertical?Math.sign(this.goal.y-this.start.y)*Math.PI/2:0
    }
    if(dist(p,this.goal)<=(this.kind==='brawler'?32:16)){
      if(this.kind==='cowboy'){p.x=this.goal.x;p.y=this.goal.y}
      this.arrival=t
      p.running=false
    }
  }
}

// Use successive real vest pickups, without restarting the soundtrack.
class ArmourDemo extends PickupShowcase{
  constructor(index){
    super('vest')
    this.index=index
    this.rank=armourStages[index].rank
    this.goal.vest=true
    Object.assign(this.goal,{x:W/2,y:H/2})
    p.armour=0
    p.levels.vest=this.rank
    tuneGear()
    this.startTime=t
    shots=[];fx=[]
    pistol.reset()
    cd=.35
    for(const z of enemies)z.speed*=.65
  }
  advance(){
    const age=t-this.startTime
    const resized=W!==this.width||H!==this.height
    if(resized||age>=6){
      p.showcase=new ArmourDemo(resized?this.index:(this.index+1)%armourStages.length)
      return true
    }
    const q=clamp((age-.3)/1.65,0,1)
    p.x=this.start.x+(this.goal.x-this.start.x)*q
    p.y=this.start.y+(this.goal.y-this.start.y)*q
    p.running=q<1
    p.runAngle=this.vertical?-PI/2:0
    if(p.armour&&!this.arrival)this.arrival=t
    if(this.arrival&&age>4.8&&!this.hit){
      this.hit=true
      takeDamage(1)
      inv=1.18
      burst(p,'#7defff')
    }
  }
  draw(){
    const u=this.arrival?clamp((t-this.arrival)/.45,0,1):0
    const zoom=1+(Math.min(5,Math.min(W,H)/54)-1)*u*u*(3-2*u)
    g.save()
    g.translate(p.x,p.y)
    g.scale(zoom,zoom)
    sprite({...p,x:0,y:0},true)
    g.restore()
  }
}
