// Standalone North Pier vehicle trial. Time and motion use game seconds.
class MiniTank {
  constructor(){
    t=kills=0; enemies=[]; drops=[]; p.air=null; p.x=W*.45;p.y=H*.52;p.a=0
    Object.assign(this,{fuel:5.5,landed:false,land:2.15,heading:0,angle:0,v:0,
      left:0,right:0,crushed:0,fire:0,pulse:0,clink:0,mark:0,
      marks:[],rounds:[],blasts:[],squashed:[],lastShot:-1})
    for(let i=0;i<10;i++)this.group(i*.628,6)
  }
  group(a,count){
    const x=p.x+Math.cos(a)*W*.405,y=p.y+Math.sin(a)*H*.4
    for(let j=0;j<count;j++){
      const u=j*2.4, r=13*Math.sqrt(j)
      enemies.push({x:clamp(x+r*Math.cos(u),12,W-12),y:clamp(y+r*Math.sin(u),22,H-13),
        hp:1,speed:10+rand()*6,big:j===2,fast:j===4})
    }
  }
  // Short overlapping engine pulses keep mute, pause and restart responsive.
  sound(hz,end,vol,duration,noise=false){
    if(!ac||muted||!ac.createBuffer)return
    const now=ac.currentTime,amp=ac.createGain()
    amp.gain.setValueAtTime(.0001,now)
    amp.gain.linearRampToValueAtTime(vol,now+.004)
    amp.gain.exponentialRampToValueAtTime(.0001,now+duration)
    amp.connect(ac.destination)
    let src,osc
    if(noise){
      if(!this.noise){
        this.noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
        const arr=this.noise.getChannelData(0)
        for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
      }
      src=ac.createBufferSource();src.buffer=this.noise
      osc=ac.createBiquadFilter();osc.type='lowpass';src.connect(osc)
    }else{src=osc=ac.createOscillator();src.type='triangle'}
    osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration)
    osc.connect(amp);src.start(now);src.stop(now+duration)
  }
  boom(power){
    this.sound(132,31,.36*power,.64)
    this.sound(4500,90,.28*power,.44,true)
    this.sound(360,48,.12*power,.21)
  }
  kill(z,crush){
    if(!z.hp)return
    z.hp=0;kills++
    if(crush){
      this.crushed++;this.squashed.push({...z,at:t,rot:this.heading+1.4})
      this.sound(420,50,.11,.13,true)
    }else burst(z,'#bad57c')
  }
  step(d,x,y){
    for(const f of fx){move(f,d);f.life-=d}
    fx=fx.filter(f=>f.life>0)
    for(const z of enemies){
      const m=dist(z,p)||1, step=d*z.speed*(this.landed?1.55:1)
      z.x+=(p.x-z.x)*step/m;z.y+=(p.y-z.y)*step/m
    }
    if(t<this.land)return
    if(!this.landed){this.landed=true;this.boom(.85);burst(p,'#f7c675');this.next=t+.95}
    this.fuel=Math.max(0,5.5+this.land-t)
    if(this.fuel>0){
      if(t>=this.next){
        this.next+=.8
        for(let j=0;j<7;j++)enemies.push({x:p.x<W/2?W-10:10,y:20+rand()*(H-40),hp:1,speed:18+rand()*8})
      }
      this.drive(d,x,y)
      const c=Math.cos(this.heading),s=Math.sin(this.heading)
      for(const z of enemies){
        const u=z.x-p.x,v=z.y-p.y
        if(Math.abs(u*c+v*s)<24&&Math.abs(v*c-u*s)<16)this.kill(z,true)
      }
      enemies=enemies.filter(z=>z.hp)
      this.aim(d)
    }else if(!this.empty){
      this.empty=t;this.sound(118,24,.21,.54);this.sound(1250,80,.19,.28,true)
    }
    for(const a of this.rounds){
      a.age+=d
      if(a.age>=a.duration){
        this.blasts.push({...a,at:t});this.boom(.78)
        for(const z of enemies)if(dist(z,a)<42)this.kill(z,false)
      }
    }
    this.rounds=this.rounds.filter(a=>a.age<a.duration)
    this.blasts=this.blasts.filter(a=>t-a.at<.53)
    enemies=enemies.filter(z=>z.hp)
    updateHUD()
    if(this.empty&&t-this.empty>.78)show('demoEnd')
  }
  drive(d,x,y){
    const input=Math.hypot(x,y)
    const error=input>.05?this.delta(Math.atan2(y,x)-this.heading):0
    const turn=clamp(error*9,-5.6,5.6)
    this.heading+=turn*d
    const desired=135*input*Math.max(0,Math.cos(error))
    this.v+=clamp(desired-this.v,-590*d,380*d)
    const c=Math.cos(this.heading),s=Math.sin(this.heading)
    p.x=clamp(p.x+this.v*c*d,25,W-25);p.y=clamp(p.y+this.v*s*d,31,H-27)
    this.left+=(this.v+turn*9)*d;this.right+=(this.v-turn*9)*d
    const load=(this.v+Math.abs(turn)*7)/145
    if(t>=this.pulse){
      this.pulse=t+.067-.027*load
      this.sound(65+load*48,42+load*30,.155,.19)
      this.sound(230+load*280,65,.095,.15,true)
    }
    if(load>.05&&t>=this.clink){
      this.clink=t+.126-.077*load
      this.sound(2450,390,.085,.076,true);this.sound(700+rand()*260,490,.021,.065)
    }
    if(this.v>6&&t>=this.mark){
      this.mark=t+4/this.v;this.marks.push({x:p.x-15*c,y:p.y+4-15*s,a:this.heading,at:t})
    }
    this.marks=this.marks.filter(a=>t-a.at<1.25)
    this.squashed=this.squashed.filter(z=>t-z.at<.42)
  }
  delta(a){return Math.atan2(Math.sin(a),Math.cos(a))}
  aim(d){
    if(!enemies.length)return
    let target,score=-Infinity
    for(const z of enemies){
      let n=-dist(p,z)/450
      for(const other of enemies)if((other.x-z.x)**2+(other.y-z.y)**2<37**2)n++
      if(n>score){score=n;target=z}
    }
    const angle=Math.atan2(target.y-p.y+5,target.x-p.x)
    this.angle+=clamp(this.delta(angle-this.angle),-8*d,8*d)
    p.a=this.angle
    if(t<this.fire||Math.abs(this.delta(angle-this.angle))>.09)return
    this.fire=t+.82;this.lastShot=t;this.boom(1)
    const m=Math.hypot(target.x-p.x,target.y-p.y+5),c=Math.cos(this.angle),s=Math.sin(this.angle)
    this.rounds.push({x:p.x+c*m,y:p.y-5+s*m,fromX:p.x+29*c,fromY:p.y-5+29*s,age:0,duration:clamp((m-29)/590,.045,.32)})
  }
  ground(){
    for(const m of this.marks){
      g.save();g.translate(m.x,m.y);g.rotate(m.a);g.globalAlpha=.48*(1-(t-m.at)/1.25)
      for(const y of [-10,6])line(0,y,-1,y+5,ink,2)
      g.restore()
    }
    for(const z of this.squashed){
      const k=clamp((t-z.at)/.42,0,1)
      g.save();g.translate(z.x,z.y);g.rotate(z.rot);g.scale(1-k*.65,1)
      g.globalAlpha=1-k;sprite({...z,x:0,y:0});g.restore()
    }
  }
  draw(){
    const L=line;const left=clamp(1-t/this.land,0,1)
    if(left)sprite(p,true)
    g.save();g.translate(p.x,p.y)
    oval(g,2,7,25,11,'#10101a66')
    if(left){
      oval(g,0,5,25,12,null,'#ffdc79',1)
      g.translate(14*Math.sin(left*9)*left,-left*(p.y+23))
      g.rotate(.13*Math.sin(left*10))
      g.save();g.scale(1.36,1.32);drawCanopy();g.restore()
    }
    const kick=Math.max(0,1-(t-this.lastShot)/.21)**2
    const age=Math.max(0,t-this.land)
    g.translate(-kick*Math.cos(this.angle)*2,4*Math.sin(age*28)*Math.exp(-age*8)-kick*Math.sin(this.angle)*2)
    const O=(...args)=>oval(g,...args),D=(...args)=>path(g,...args)
    g.save();g.rotate(this.heading)
    const track=(y,offset)=>{
      g.save();g.translate(0,y)
      D('M-15 -6H15Q23 -5 20 2L16 6H-15Q-23 2 -20 -3Z','#34343c',ink,1.5)
      for(let i=-14;i<=14;i+=7){
        O(i,0,3,3,'#888664',ink,1);O(i,0,1.4,1.4,'#393a31')
        disc(i+2*Math.cos(offset/3),2*Math.sin(offset/3),.55,'#ffe4a3')
      }
      for(let i=-18;i<16;i+=4){
        const j=i+((offset%4)+4)%4
        L(j,-5,j+1,-6,'#757679',2);L(j,5,j+1,6,'#52545c',2)
      }
      g.restore()
    }
    track(-7,this.left);track(9,this.right)
    g.translate(0,this.fuel?Math.sin(t*45)*this.v*.004:0)
    D('M-21 3L-17 -10H14L21 1L20 7H-20Z','#505c39',ink,1.5)
    D('M-20 1L-16 -10H14L20 1Z','#99a45e',ink,1)
    L(-18,1,18,1,'#d2ce87',1)
    for(const y of [-6,4])L(14,y,17,y,'#ffe688',2)
    for(let i=-6;i<5;i+=3)L(-16,i,-12,i,'#34392a',1.4)
    g.restore()
    O(-2,-4,13,8,'#596532',ink,1.3);O(-2,-7,12,6,'#b0ad68',ink,1);O(-2,-7,9,4,ink)
    const gun=()=>{
      g.save();g.translate(0,-5);g.rotate(this.angle);g.translate(9-kick*4,0)
      L(0,0,21,0,ink,7);L(0,0,21,0,'#778052',4);L(0,-1,19,-1,'#c4cb88',1)
      L(18,0,22,0,ink,8);L(18,0,22,0,'#5c6344',5)
      if(kick>.19){
        glow(g,27,0,20,'#ff9b20dd')
        D('M21 -2L31 -7L29 -3L43 0L29 3L31 7L21 2Z','#fffac0','#ffaa24',1)
      }
      g.restore()
    }
    if(Math.sin(this.angle)<0)gun()
    if(!left){
      g.save();g.beginPath();g.rect(-11,-24,18,19);g.clip()
      sprite({...p,x:-2,y:-7,hammer:true},true);g.restore()
    }
    if(Math.sin(this.angle)>=0)gun()
    g.restore()
    for(const a of this.rounds){
      const k=a.age/a.duration,u=a.x-a.fromX,v=a.y-a.fromY
      const x=a.fromX+k*u,y=a.fromY+k*v-28*k*(1-k)
      glow(g,x,y,10,'#ffad31ee');L(x,y,x-u*.18,y-v*.18,'#ffcf64',1.6)
      disc(x,y,2.5,ink);disc(x,y,1.65,'#fff2a3')
    }
    for(const a of this.blasts){
      const k=(t-a.at)/.53,r=Math.min(1,k*4+.1)
      g.save();g.translate(a.x,a.y);g.globalAlpha=1-k
      glow(g,0,0,48*r,'#ff8e19ee')
      O(0,0,41*r,41*r,null,'#ffd796',2*(1-k))
      for(let i=0;i<16;i++){
        g.rotate(2.4)
        const q=(16+i%5*5)*r
        L(q,0,q+9*(1-k),0,i%2?'#ff9c29':'#fff6a3',1.45)
        disc(q*.6,-k*14,5+i%5,k>.48?'#524842':'#f97321')
      }
      disc(0,0,19*r*(1-k),'#ffca37');disc(0,0,13*r*(1-k),'#fffcd8');g.restore()
    }
    if(this.landed){
      const y=p.y>H-45?p.y-32:p.y+27
      box(p.x-21,y,42,5,ink);box(p.x-20,y+1,40*this.fuel/5.5,3,this.fuel<1.5?'#ff7442':'#ffe082')
    }
  }
}
