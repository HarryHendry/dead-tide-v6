const trial65=typeof location==='undefined'?null:({'?trial=inferno':'inferno','?trial=tank':'tank','?trial=swarm':'swarm','?trial=necromancer':'necromancer','?trial=grenadier':'grenadier','?trial=crocs':'crocs','?trial=plague':'plague','?trial=leviathan':'leviathan','?trial=horses':'horses','?trial=triple':'triple','?trial=butcher':'butcher','?trial=kongrot':'kongrot','?trial=juggernaut':'juggernaut','?trial=gunners':'gunners','?trial=gloves-trio':'trio','?trial=gloves-pack':'pack','?trial=gloves-twins':'twins','?trial=gloves-mixed':'mixed','?trial=gloves-solo':'solo','?trial=dogs':'dogs','?trial=gloves':'gloves'})[location.search]
const bossTrial=({triple:1,butcher:2,plague:3,grenadier:4,crocs:5,kongrot:6,juggernaut:7,leviathan:8,horses:9,necromancer:10})[trial65]
function setupTrial65(){
  if(trial65==='inferno'){p.inferno=new Inferno(true);return}
  if(trial65==='tank'){p.tank=new MiniTank();return}
  if(bossTrial){
    p.armour=p.gear.vest;ak47.equip()
    const offset=Math.min(W*.22,125)
    drops.push({kind:"sniper",x:p.x-offset,y:p.y},{kind:"minigun",x:p.x+offset,y:p.y})
    return
  }
  if(trial65==='gunners')return setupGunTrial()
  if(['trio','twins','pack'].includes(trial65)){
    p.round=trial65==='twins'?5:1
    startBoss()
    const spots=[[.16,.4],[.77,.26],[.71,.73]]
    p.bosses.forEach((z,i)=>{
      z.x=W*spots[i][0];z.y=H*spots[i][1];z.face=z.x>p.x?-1:1
    })
    if(trial65==='pack')for(let i=0;i<26;i++){
      const a=i*2.4,r=.24+.13*(i%5)/5
      enemies.push({x:p.x+W*r*Math.cos(a),y:p.y+H*r*Math.sin(a),hp:1,speed:18})
    }
    drops.push({kind:'gloves',legendary:true,x:p.x+52,y:p.y})
    cd=2
    return
  }
  if(trial65==='mixed'||trial65==='solo'){
    p.round=1
    startBoss()
    p.bosses=[p.boss];enemies=[p.boss]
    p.boss.x=W*.81;p.boss.y=H*.46;p.boss.face=-1
    // Include walkers beyond the boss so targeting order is easy to check.
    if(trial65==='mixed')for(let i=0;i<32;i++){
      const a=2.4*i,r=.31+.12*(i%4)/3
      enemies.push({x:p.x+W*r*Math.cos(a),y:p.y+H*r*Math.sin(a),hp:1,speed:17+i%8})
    }
    drops.push({kind:'gloves',legendary:true,x:p.x+52,y:p.y})
    cd=2
    return
  }
  const dogs=trial65==='dogs'
  p.round=dogs?5:4
  if(dogs){p.dogTrial=true;p.nextPack=.6}
  else{drops.push({kind:'gloves',legendary:true,x:p.x+52,y:p.y});cd=10;spawn=10}
  const count=dogs?12:38
  for(let i=0;i<count;i++){
    const angle=i*2.4,r=.26+.17*((i*7)%13)/13
    enemies.push({x:p.x+W*r*Math.cos(angle),y:p.y+H*r*Math.sin(angle),hp:1,speed:18+i%8})
  }
  if(!dogs)enemies.push({x:36,y:H*.38,hp:3,big:true,speed:12})
}
function gauntlet(x,y,side){
  g.save();g.translate(x,y);g.scale(side,1)
  path(g,'M-5 7L-5 3L-7 0L-6 -4L-4 -6L3 -6L5 -4L5 -1L7 -2L7 1L4 4L4 7Z','#2b376d',ink,1.3)
  for(let i=-4;i<=2;i+=2)line(i,-4,i,-2,'#7afaff',1.5)
  line(-4,5,3,5,'#fbb84c',2)
  disc(0,1,3,'#07a3dc');disc(0,1,1.8,'#e5ffff')
  g.restore()
}
function drawGloves(a){
  g.save();pickupBase(a);glow(g,0,-2,23,'#00eeffb0')
  gauntlet(-7,0,1);gauntlet(7,0,-1);g.restore()
}
const gauntletBank={
  charge:effectSound('gauntlet-charge.wav',.60),
  launch:effectSound('gauntlet-launch.wav',.78),
  impact:effectSound('gauntlet-impact.wav',.93)
}
class EnergyGloves{
  constructor(){
    this.age=0;this.charged=0
    const live=enemies.filter(z=>z.hp>0)
    this.bosses=live.filter(z=>z.boss)
    const crowd=live.filter(z=>!z.boss)
    const visible=crowd.filter(visibleZombie)
    const candidates=this.bosses.length?this.bosses:visible.length?visible:crowd
    this.target=candidates.reduce((a,z)=>!a||dist(z,p)>dist(a,p)?z:a,null)
    this.victims=crowd.filter(z=>z!==this.target).map((z,i)=>({z,x:z.x,y:z.y,start:.08+.96*((i*.618)%1),spin:i%2?1:-1}))
    // Each boss supplies 24 sparks, including when the rest of the horde is present.
    this.sparks=[]
    if(this.bosses.length){
      for(const source of this.bosses)for(let i=0;i<24;i++){
        this.sparks.push({source,start:.035+i*.047,bend:(i%2?1:-1)*(26+(i*17)%72),
          radius:3+i%4,arrived:false})
      }
    }
    this.aftershock=.38
    this.launch=this.victims.length||this.sparks.length?1.95:.72
    this.origin={x:p.x,y:p.y<85?p.y+46:p.y-46}
    this.impact=this.launch+clamp(dist(this.origin,this.target)/1100,.22,.52)
    p.running=false
    p.a=Math.atan2(this.target.y-p.y,this.target.x-p.x)
    this.sources={}
    this.audio()
  }
  silence(){
    for(const source of Object.values(this.sources))source.stop()
    this.sources={}
  }
  audio(){
    if(muted||!ac)return
    for(const [name,at] of [['charge',0],['launch',this.launch],['impact',this.impact]]){
      const sound=gauntletBank[name],elapsed=this.age-at
      if(!sound.buffer||elapsed<0||this.sources[name])continue
      const rate=name==='charge'?sound.buffer.duration/this.launch:1
      if(elapsed*rate>=sound.buffer.duration)continue
      const node=ac.createBufferSource()
      node.buffer=sound.buffer;node.playbackRate.value=rate
      node.connect(sound.bus);node.start(0,elapsed*rate)
      this.sources[name]=node
    }
  }
  radius(){return 8+66*Math.tanh(Math.sqrt(this.charged)/12)}
  bossPercent(){
    // All bodies and sparks have arrived before launch. Count each donor once.
    const bonus=2*(this.bosses.length-1)+.2*this.victims.length
    return Math.min(45,p.gear.gloves+bonus)
  }
  update(d){
    this.age+=d
    this.audio()
    for(const v of this.victims){
      const z=v.z
      if(!z.hp||this.age<v.start)continue
      const f=clamp((this.age-v.start)/.78,0,1)
      // Keep the original body intact until it passes behind the orb.
      const dx=v.x-this.origin.x,dy=v.y-this.origin.y
      const angle=v.spin*.72*f*f,cs=Math.cos(angle),sn=Math.sin(angle)
      const left=1-f*(.42+.58*f)
      z.x=this.origin.x+(dx*cs-dy*sn)*left
      z.y=this.origin.y+(dx*sn+dy*cs)*left
      z.airborne=true
      z.beat=Math.sin(f*12+v.start*5)
      z.pullAngle=v.spin*f*(1.6+f*2.6)
      if(f>=1){z.hp=0;kills++;this.charged++}
    }
    for(const spark of this.sparks){
      if(!spark.arrived&&this.age>=spark.start+.68){
        spark.arrived=true
        this.charged++
      }
    }
    if(this.age>=this.launch)this.fired=true
    if(this.age>=this.impact&&!this.hit){
      this.hit=true
      if(!this.target.boss){this.target.hp=0;kills++}
      else{
        const z=this.target
        z.legendaryHit(this,Math.round((z.maxHp+(z.maxArmour||0))*this.bossPercent()/100))
      }

    }
    enemies=enemies.filter(z=>z.hp>0)
    updateHUD()
    if(this.age<this.impact+this.aftershock)return
    p.gloves=null;inv=Math.max(inv,.55)
    if(p.boss){
      p.boss=p.bosses.find(z=>z.hp>0)||p.boss
      if(p.bosses.every(z=>z.hp<=0))show('traits')
    }
  }
  sparkPoint(s,f){
    const from=s.source,to=this.origin,dx=to.x-from.x,dy=to.y-from.y
    const len=Math.hypot(dx,dy)||1
    const arc=Math.sin(PI*f)*Math.min(len*.32,Math.abs(s.bend))*Math.sign(s.bend)
    const k=f*(.45+.55*f)
    return {x:from.x+dx*k-arc*dy/len,y:from.y+dy*k+arc*dx/len}
  }
  draw(){
    const a=this.age,o=this.origin,z=this.target
    const u=clamp((a-this.launch)/(this.impact-this.launch),0,1)
    const x=o.x+(z.x-o.x)*u*u,y=o.y+(z.y-o.y)*u*u
    const r=this.radius(),fade=clamp((a-this.impact)/this.aftershock,0,1)
    g.save()
    box(0,0,W,H,'#08144145')
    if(!this.hit){
      const ring=(z.boss?38:16)+Math.sin(a*11)*2
      oval(g,z.x,z.y,ring,ring,null,'#ffe882',1.5)
      for(let j=0;j<4;j++){
        const v=a*2+j*PI/2
        line(z.x+ring*Math.cos(v),z.y+ring*Math.sin(v),z.x+(ring+6)*Math.cos(v),z.y+(ring+6)*Math.sin(v),'#ffe882',2)
      }
    }
    if(!this.fired){
      for(const s of this.sparks){
        if(s.arrived||a<s.start)continue
        const f=(a-s.start)/.68
        const head=this.sparkPoint(s,f)
        let prev=head
        for(let j=1;j<=5;j++){
          const tail=this.sparkPoint(s,Math.max(0,f-.026*j))
          line(prev.x,prev.y,tail.x,tail.y,'#6eeaff85',s.radius*(1-j*.16))
          prev=tail
        }
        glow(g,head.x,head.y,s.radius*3,'#43cafffa')
        disc(head.x,head.y,s.radius,'#35bafa')
        disc(head.x-1,head.y-1,s.radius*.65,'#ecffff')
      }
      for(let i=0;i<3;i++){
        const k=(a*1.9+i/3)%1
        oval(g,x,y,r+42*(1-k),r+22*(1-k),null,'#7ee8ff42',1.1)
      }
    }
    for(const side of [-1,1]){
      const hx=p.x+side*12,hy=p.y+Math.sign(o.y-p.y)*10
      if(!this.fired)line(hx,hy,o.x,o.y,'#74faff',2)
      gauntlet(hx,hy,side)
    }
    g.globalAlpha=1-fade
    if(u>0&&!this.hit){
      line(o.x,o.y,x,y,'#4deaff65',r*.8)
      line(o.x,o.y,x,y,'#ecffffac',4)
    }
    const size=r*(1+fade*.4)
    glow(g,x,y,size*2,'#1dbfffff')
    if(!this.hit){
      disc(x,y,r,'#125ad9')
      glow(g,x,y,r,'#f3ffff')
      disc(x,y,r*.56,'#d3ffff')
      for(let j=0;j<3;j++){
        g.save();g.translate(x,y);g.rotate(a*5+j*PI/3)
        oval(g,0,0,r*1.12,r*.42,null,'#78ffff',1.4);g.restore()
      }
    }else{
      oval(g,x,y,size,size,null,'#9dfbff',4)
      for(let i=0;i<22;i++){
        const v=i*2.4,h=size*(1.1+i%4*.18)
        line(x+size*.5*Math.cos(v),y+size*.5*Math.sin(v),x+h*Math.cos(v),y+h*Math.sin(v),'#edffff',1.7)
      }
    }
    g.restore()
  }
}
