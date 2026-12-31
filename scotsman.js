const scotPractice=typeof testScenario!=='undefined'&&testScenario.search==='?practice=scotsman'
function tartan(){
  path(g,'M-6 -6H6L9 6Q0 9 -9 6Z','#ba3532',ink,1.3)
  for(const x of [-5,0,5])line(x,-4,x*1.32,6,'#102e36',2.3)
  for(const y of [-1,4])line(-7,y,7,y,'#12343bd9',2)
  line(-7,2,7,2,'#f6c169',.75)
  line(2,-5,3,6,'#ffd082',.6)
  line(-6,-5,6,-5,'#34211e',2.6)
  path(g,'M-2 -6H2V-4H-2Z','#fbd486',ink,.6)
  path(g,'M-2 -2H2L3 1Q0 5 -3 1Z','#d7b78b',ink,.8)
}
function drawKiltPickup(a){
  g.save();pickupBase(a)
  glow(g,0,0,22,'#ffad3bc9')
  oval(g,0,8,11,3,null,'#ffd677',1)
  g.rotate(-.16);tartan()
  g.restore()
}
class Scotsman{
  constructor(){
    this.left=p.gear.scotsman
    this.side=1;this.angle=0
    this.phase='rush';this.until=t+.6
    p.notice={x:p.x,y:p.y,text:'THE SCOTSMAN',at:t}
    roarSound.play(1.22)
  }
  update(d){
    if(this.phase==='rush'){
      // Pick a cluster once per rush and keep tracking its centre as it moves.
      if(!this.target||this.target.hp<=0||!enemies.includes(this.target)){
        this.target=null
        let best=-Infinity
        for(const z of enemies){
          if(z.hp<=0)continue
          let score=-dist(z,p)/54
          for(const other of enemies)if(other.hp>0&&dist(z,other)<46)score++
          if(score>best){best=score;this.target=z}
        }
      }
      const target=this.target,nearest=target?dist(target,p):Infinity
      if(target){
        this.angle=Math.atan2(target.y-p.y,target.x-p.x)
        const step=Math.min(Math.max(0,nearest-16),d*325)
        p.x=clamp(p.x+Math.cos(this.angle)*step,22,W-22)
        p.y=clamp(p.y+Math.sin(this.angle)*step,26,H-26)
      }
      if(nearest>34&&t<this.until)return
      this.target=null;this.phase='swing';this.at=t;this.side*=-1
      this.struck=new Set()
      slashSound.play(.72+this.left%3*.09)
    }
    const age=t-this.at
    const progress=clamp(age/.24,0,1)
    this.arc=this.angle+this.side*(progress-.5)*4.9
    for(const z of enemies){
      if(z.hp<=0||this.struck.has(z)||dist(z,p)>(z.boss?72:57))continue
      const delta=Math.atan2(z.y-p.y,z.x-p.x)-this.arc
      if(dist(z,p)>15&&Math.cos(delta)<.78)continue
      this.struck.add(z)
      if(z.boss)z.legendaryHit(this,18)
      else headshotKill(z,Math.cos(this.arc),Math.sin(this.arc),false)
    }
    if(age>=.28){
      if(--this.left===0){p.scotsman=null;inv=Math.max(inv,.38);return}
      this.phase='rush';this.until=t+.6
    }
  }
  draw(){
    g.save();g.translate(p.x,p.y)
    const active=this.phase==='swing',a=active?this.arc:this.angle-this.side*1.8
    glow(g,0,0,25,'#ff643488')
    oval(g,0,10,12,4,'#140f1688')
    if(active){
      for(let j=0;j<18;j++){
        const q=a-this.side*j*.096
        g.save();g.rotate(q);g.globalAlpha=(18-j)/20
        path(g,'M12 0L52 -3L52 3Z','#ff99434d')
        line(51,-2.5,51,2.5,'#fff1b6',2.2)
        g.restore()
      }
    }
    g.save();g.rotate(a)
    line(2,0,18,0,ink,5);line(2,0,17,0,'#83422a',2.6)
    path(g,'M16 -3H44L54 0L44 3H16Z','#d4ecf2',ink,1.2)
    path(g,'M17 0H52L44 2H17Z','#708999')
    line(18,-1.7,44,-1.7,'#fff',1.2)
    path(g,'M19 -8L16 0L19 8L16 7L13 0L16 -7Z','#efbd63',ink,1)
    for(const x of [7,12])disc(x,0,2.3,'#f5b27d')
    g.restore()
    g.save();g.translate(0,6);g.scale(.85,.85);tartan();g.restore()
    oval(g,0,-3,8,8,'#914020',ink,1.3)
    oval(g,0,-4,6.5,6,'#f5b686',ink,1)
    path(g,'M-7 -4Q-10 -14 1 -12Q9 -12 8 -2L4 -8L-2 -6L-1 -9Z','#b65724',ink,1)
    path(g,'M-5 -6L-1 -7L2 1L-2 1Z','#2368a7')
    for(const s of [-1,1])line(s*4,-5,s*1.4,-3.8,ink,1.4)
    oval(g,0,-.5,2,1.2,'#551d17',ink,.8)
    g.textAlign='center';g.font='bold 9px monospace';g.lineWidth=2
    g.strokeStyle=ink;g.fillStyle='#ffdb83'
    g.strokeText(this.left,0,-16);g.fillText(this.left,0,-16)
    g.restore()
  }
}
