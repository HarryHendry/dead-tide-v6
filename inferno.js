// Campaign and private trial share the same jet, ignition and five-second timer.
class Inferno{
  constructor(trial=false){
    this.trial=trial
    this.reach=p.gear?.inferno||150
    this.left=5;this.peak=0;this.jet=[];this.ash=[];this.next=0;this.soundAt=0
    this.seq=0;this.spawnAt=1
    if(!trial){this.ignite();return}
    p.air=null;p.x=W*.36;p.y=H*.52;p.a=0
    this.pick={x:p.x+52,y:p.y}
    for(let i=0;i<8;i++)this.pack(i*Math.PI/4,5)
  }
  pack(angle,size){
    const cx=this.pick.x+Math.cos(angle)*Math.min(143,W*.34)
    const cy=this.pick.y+Math.sin(angle)*Math.min(119,H*.36)
    for(let i=0;i<size;i++){
      const a=i*2.4+angle,r=13*Math.sqrt(i)
      enemies.push({x:clamp(cx+Math.cos(a)*r,14,W-14),y:clamp(cy+Math.sin(a)*r,25,H-13),
        hp:1,speed:17+rand()*9,big:i===4,fast:i===1})
    }
  }
  // Filtered, overlapping noise layers for ignition, the continuous roar and crackle.
  hiss(freq,end,level,len){
    if(muted||!ac?.createBuffer)return
    if(!this.noise){
      this.noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
      const data=this.noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    }
    const now=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
    s.buffer=this.noise;f.type='lowpass';f.Q.value=1.5
    f.frequency.setValueAtTime(freq,now);f.frequency.exponentialRampToValueAtTime(end,now+len)
    v.gain.setValueAtTime(.0001,now);v.gain.linearRampToValueAtTime(level,now+len*.19)
    v.gain.exponentialRampToValueAtTime(.0001,now+len)
    s.connect(f);f.connect(v);v.connect(ac.destination);s.start(now,Math.random()*.4,len)
  }
  steer(d){
    // Prefer a dense line of fresh targets, maintaining aim between sweeps.
    if(!this.target||this.target.hp<=0||this.target.burn||t>=this.next){
      this.next=t+.14
      let score=-Infinity
      this.target=null
      for(const z of enemies){
        if(z.burn)continue
        const a=Math.atan2(z.y-p.y-1,z.x-p.x),c=Math.cos(a),s=Math.sin(a)
        let value=-dist(p,z)/90+Math.cos(a-p.a)*1.2
        for(const q of enemies){
          if(q.burn)continue
          const x=q.x-p.x,y=q.y-p.y,u=x*c+y*s
          if(u>0&&u<this.reach&&Math.abs(y*c-x*s)<10+.17*u)value++
        }
        if(value>score){score=value;this.target=z}
      }
    }
    const z=this.target
    if(!z){p.a+=d*2;return}
    const a=Math.atan2(z.y-p.y-1,z.x-p.x)-p.a
    p.a+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-d*6,d*6)
  }
  ignite(){
    this.started=t;this.end=t+5
    this.hiss(4900,90,.49,.48);this.hiss(7300,1300,.14,.08)
  }
  trialMove(d,x,y){
    this.pick.x=Math.min(this.pick.x,W-28);this.pick.y=Math.min(this.pick.y,H-30)
    p.running=!!(x||y)
    p.x=clamp(p.x+x*d*100,22,W-22);p.y=clamp(p.y+y*d*100,28,H-24)
    if(this.started==null){
      p.a=Math.atan2(this.pick.y-p.y,this.pick.x-p.x)
      if(dist(p,this.pick)>15)return
      this.ignite();p.a=0
    }
  }
  step(d,x,y){
    if(this.trial)this.trialMove(d,x,y)
    if(this.started==null)return
    this.left=Math.max(0,this.end-t)
    if(this.left>0){
      if(this.trial&&t-this.started>=this.spawnAt){
        this.pack(this.spawnAt*3.7,7);this.spawnAt+=.45
      }
      this.steer(d)
      if(t>=this.soundAt){
        this.soundAt=t+.055
        this.hiss(410+rand()*180,120,.27,.24)
        this.hiss(2400+rand()*700,480,.066,.19)
        if(rand()<.46)this.hiss(6100,850,.105,.023)
      }
      // Each packet retains its launch direction, bending the stream as Douglas turns.
      const c=Math.cos(p.a),s=Math.sin(p.a)
      const count=Math.max(1,Math.ceil(d*100))
      for(let i=count-1;i>=0;i--)this.jet.unshift({x:p.x+21*c,y:p.y+1+21*s,c,s,born:t-d*i/count,id:this.seq++})
    }
    this.jet=this.jet.filter(q=>t-q.born<.34)
    for(const q of this.jet){
      const k=(t-q.born)/.34,run=(this.reach-21)*k*(1.32-.32*k)
      const drift=4*k*Math.sin(q.id*.44)
      q.u=q.x+run*q.c-q.s*drift;q.v=q.y+run*q.s+q.c*drift-7*k*k
      q.r=2.4+18*k
    }
    this.cool(d)
    if(this.trial){
      updateHUD()
      if(t>=this.end+1.12)show('demoEnd')
    }
  }
  cool(d=0){
    if(!this.left)this.jet=this.jet.filter(q=>t-q.born<.34)
    let lit=0
    for(const z of enemies){
      if(z.hp<=0)continue
      const m=dist(z,p)||1
      if(this.trial&&m>13){
        const step=z.speed*d*(z.burn ? .47 : 1)
        z.x+=(p.x-z.x)*step/m;z.y+=(p.y-z.y)*step/m
      }
      if(!z.burn&&this.left>0&&(m<22||this.jet.some(q=>(q.u-z.x)**2+(q.v-z.y)**2<(q.r+9)**2))){
        if(z.boss){
          if(t>=(z.nextScorch||0)){
            z.nextScorch=t+.25
            z.legendaryHit(this,Math.max(1,Math.round((z.maxHp+(z.maxArmour||0))*.02)))
          }
          continue
        }
        z.burn=this;z.out=t+(z.big ? .9 : .65)
        this.hiss(3300,700,.05,.13)
      }
      if(z.burn===this){
        lit++
        if(t>=z.out){kills++;z.hp=0;this.ash.push({x:z.x,y:z.y,at:t})}
      }
    }
    this.peak=Math.max(this.peak,lit)
    enemies=enemies.filter(z=>z.hp);this.ash=this.ash.filter(a=>t-a.at<.68)

  }
  ground(){
    if(this.started==null){
      glow(g,this.pick.x,this.pick.y,28,'#ff982fcc')
      oval(g,this.pick.x,this.pick.y+5,17,7,null,'#ffdd82',1)
    }
    for(let i=0;i<this.jet.length;i+=5){
      const q=this.jet[i]
      glow(g,q.u,q.v+4,26+q.r*1.6,'#ff861c77')
    }
    for(const a of this.ash){
      const k=(t-a.at)/.68
      g.save();g.globalAlpha=1-k
      oval(g,a.x,a.y+4,9,4,'#241f20b9')
      for(let i=0;i<9;i++){
        const x=a.x+Math.sin(i*31)*k*13,y=a.y-k*(11+i*3)
        disc(x,y,i%3?1:3+k*3,i%3?'#ffb433':'#2d293257')
      }
      g.restore()
    }
  }
  static packArt(){
    for(let i=0;i<2;i++){
      const x=i*5-3
      line(x,-5,x,5,ink,6);line(x,-5,x,5,'#b33421',4.3)
      line(x-1,-4,x-1,4,'#ff8451',1)
      for(const y of [-3,3])line(x-2,y,x+2,y,'#363941',1.6)
      line(x,-7,x,-8,'#f7d183',2)
    }
  }
  static nozzle(){
    line(0,0,15,0,ink,4.2);line(0,-.6,15,-.6,'#979593',1.3)
    line(1,0,0,3,ink,2.3);line(10,0,10,2,ink,2)
    line(13,0,16,0,ink,5);line(14,-1.4,14,1.4,'#ffb544',1.2)
    disc(17,0,1.4,'#ff7021');disc(17,0,.72,'#fffa90')
  }
  suit(){
    const face=Math.cos(p.a)<0?-1:1
    g.save();g.translate(p.x,p.y)
    oval(g,0,6,12,4,'#14101980')
    const gun=()=>{
      g.save();g.translate(0,1);g.rotate(p.a);g.translate(5,0)
      Inferno.nozzle()
      for(const x of [0,7])disc(x,1,2.3,'#252630')
      g.restore()
    }
    if(Math.sin(p.a)<-.3)gun()
    g.save();g.scale(face,1)
    g.save();g.translate(-8,-1);Inferno.packArt();g.restore()
    path(g,'M-9 4Q-11 12 0 7L5 3',null,ink,1.9)
    for(const s of [-1,1]){
      const u=3.6*s,v=p.running?s*Math.sin(t*21)*2:0
      line(u,4,u,8+v,ink,5)
    }
    path(g,'M-7 5L-7 -2Q0 -7 7 -2L7 6Q0 9 -7 5Z','#ed501d',ink,1.3)
    line(-6,4,6,4,'#ffdd62',1.9);line(-1,1,-1,6,ink,1.3)
    oval(g,0,-6,8.5,8.4,'#ee511e',ink,1.25)
    path(g,'M-7 -9Q-4 -15 4 -12L6 -10L-7 -7Z','#ffb534')
    path(g,'M-5 -8L7 -9Q9 -6 6 -3L-3 -2Q-6 -4 -5 -8Z','#122735',ink,1)
    line(-3,-6,2,-7,'#92deec',1.2)
    for(const x of [-2,5]){disc(x,-1,2.3,ink);disc(x,-1,1.25,'#77756e')}
    disc(2,-1,2.2,'#303440')
    g.restore()
    if(Math.sin(p.a)>=-.3)gun()
    g.restore()
  }
  flames(){
    g.save()
    for(const q of this.jet){
      const k=(t-q.born)/.34
      if(k>.52&&q.id%3===0){
        g.globalAlpha=.33*(1-k)*2
        disc(q.u,q.v-35*(k-.52),q.r*.94,'#393139')
      }
    }
    for(let layer=0;layer<3;layer++)for(const [i,q] of this.jet.entries()){
      const k=(t-q.born)/.34
      const f=1+.22*Math.sin(q.id*2.13+9*k)
      const r=q.r*f
      g.globalAlpha=Math.min(1,(1-k)*3.2)*[.65,.92,.94][layer]
      const col=layer===0?'#fa3a0c':layer===1?(k>.63?'#ff7718':'#ffb522'):k>.35?'#ffde54':'#fff9cf'
      const radius=r*[1,.73,.39][layer]
      const x=q.u,y=q.v
      const prev=this.jet[i-1]
      if(prev)line(prev.u,prev.v,x,y,col,radius*1.78)
      if(q.id%2===0){
        const side=Math.sin(q.id*5.3)
        const u=x+q.c*radius*1.47-q.s*side*radius,v=y+q.s*radius*1.47+q.c*side*radius-radius*.7
        g.beginPath();g.moveTo(x-q.s*radius,y+q.c*radius)
        g.quadraticCurveTo(x+radius*side,y-radius*.7,u,v)
        g.lineTo(x+q.s*radius,y-q.c*radius);g.closePath();g.fillStyle=col;g.fill()
      }
      disc(x,y,radius*.87,col)
      if(q.id%3===0){
        const side=Math.sin(q.id*4.9)
        disc(x+radius*.56*side,y-radius*.72,radius*.56,col)
        if(layer===1)line(x+side*r*1.7,y-r*1.3,x+side*r*1.7+2*q.c,y-r*1.3-2,'#ffdf54',1.1)
      }
    }
    g.restore()
  }
  static pickup(a){
      g.save();g.translate(a.x,a.y-2+1.7*Math.sin(5*t))
      glow(g,0,0,24,'#ff932ac9')
      oval(g,0,7,16,5,null,'#ffda78',1)
      g.translate(-6,0);Inferno.packArt()
      path(g,'M-2 4Q0 12 6 4',null,ink,1.8)
      g.translate(4,1);g.rotate(-.46);Inferno.nozzle();g.restore()
  }
  draw(){
    if(this.started==null){
      sprite(p,true)
      Inferno.pickup(this.pick)
      return
    }
    for(const z of enemies)if(z.burn===this||z.boss&&z.nextScorch>t){
      glow(g,z.x,z.y,17,'#ff6420c0')
      for(let i=-1;i<=1;i++){
        const h=5+5*Math.sin(t*20+i*4+z.x)
        const x=z.x+i*5,y=z.y+4
        g.beginPath();g.moveTo(x-3,y);g.quadraticCurveTo(x-4,y-h,x+i*3,y-10-h)
        g.quadraticCurveTo(x+4,y-h*.6,x+3,y);g.fillStyle='#ff5a0fde';g.fill()
        line(x,y,x+i,y-3-h*.65,'#ffd742',2.4)
        disc(x+i*2,y-15-h,1,'#ffbc4a')
      }
    }
    this.flames()
    if(this.left>0){
      this.suit()
      const y=p.y>H-40?p.y-23:p.y+15
      box(p.x-18,y,36,4,ink);box(p.x-17,y+1,34*this.left/5,2,'#ffa129')
    }else if(this.trial)sprite(p,true)
  }
}
