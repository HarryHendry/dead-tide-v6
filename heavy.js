// Each trigger pull spends one round or shell. Copies repeat the whole pattern.
const heavyGuns=['minigun','shotgun']
const gunPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#guns'
const heavyWeapon={
  heavy:true,
  reset(){this.ammo=0;this.last=-10;this.spool=0;this.ejected=[]},
  equip(){
    this.reset()
    this.ammo=this.capacity
    p.weapon=this;p.firedAt=-1;cd=0
  },
  update(){
    if(!this.ammo&&t-this.last>.16){
      p.weapon=pistol;p.firedAt=-1
    }
  },
  fire(hero,target){
    if(!this.ammo)return .1
    const rotary=this===minigun
    this.spool=t-this.last>.18?0:Math.min(1,this.spool+.085)
    this.last=hero.firedAt=t
    hero.a=Math.atan2(target.y-hero.y,target.x-hero.x)
    this.ammo--
    const spread=rotary?((this.ammo*0.618034)%1-.5)*.54:0
    for(let i=0;i<(rotary?1:9);i++){
      const offset=rotary?spread:(i-4)*.132
      const a=hero.a+offset
      shots.push({x:hero.x,y:hero.y,u:this.speed*Math.cos(a),v:this.speed*Math.sin(a),
        offset,damage:this.damage,born:t,tracer:true,pellet:!rotary,heavyGun:true})
    }
    this.ejected.push({x:hero.x+11*Math.cos(hero.a),y:hero.y+11*Math.sin(hero.a),at:t,a:hero.a+1.45+rand()*.5})
    if(rotary){
      if(this.ammo%2===0)lmgSound.play(1.05+this.spool*.27)
      return Math.max(.019,(.075-.05*this.spool)*(boost>0?.76:1))+Math.max(cd,-.016)
    }
    sniperSound.play(.79)
    return boost>0?.46:.68
  }
}
const minigun={...heavyWeapon,capacity:200,speed:460,damage:3}
const shotgun={...heavyWeapon,capacity:8,speed:390,damage:2}

// Leave living zombies in combat. Only draw a separate tumbling body on a kill.
function blastBack(z,shot,lethal){
  const a=Math.atan2(shot.v,shot.u)
  if(lethal){
    p.tumbles??=[]
    p.tumbles.push({body:{...z,hp:1,x:0,y:0,airborne:true},x:z.x,y:z.y,a,at:t})
  }else{
    z.push={a,until:t+.28}
  }
}
function recoilStep(z,d){
  const distance=460*d*clamp((z.push.until-t)/.28,0,1)
  z.x=clamp(z.x+Math.cos(z.push.a)*distance,12,W-12)
  z.y=clamp(z.y+Math.sin(z.push.a)*distance,18,H-12)
}
function heavyEffects(){
  if(p.tumbles?.length){
    p.tumbles=p.tumbles.filter(f=>t-f.at<.42)
    for(const f of p.tumbles){
      const u=(t-f.at)/.42,s=86*u*(2-u)
      g.save();g.translate(f.x+s*Math.cos(f.a),f.y+s*Math.sin(f.a)-23*Math.sin(u*PI))
      g.rotate(u*4.5*(Math.cos(f.a)>0?1:-1));g.globalAlpha=Math.min(1,(1-u)*3)
      sprite(f.body);g.restore()
    }
  }
  for(const gun of [minigun,shotgun]){
    while(gun.ejected.length&&t-gun.ejected[0].at>.33)gun.ejected.shift()
    for(const s of gun.ejected){
      const u=t-s.at
      g.save();g.translate(s.x+Math.cos(s.a)*65*u,s.y+Math.sin(s.a)*65*u+160*u*u)
      g.rotate(u*31);box(-2,-1,4,2,gun===shotgun?'#c33620':'#bf8638');box(1,-1,1,2,'#ffdf86');g.restore()
    }
  }
}
function rotaryBody(age){
  const phase=Math.min(age,.32)*25
  path(g,'M3 -5L10 -7H18V6H4Z','#41474b',ink,1.4)
  path(g,'M6 -5V-10H15V-5',null,ink,2)
  box(6,-4,8,2,'#859797')
  for(let i=0;i<6;i++){
    const u=i*PI/3+phase,y=4.2*Math.sin(u)
    line(16,y,42,y,ink,2.3)
    line(16,y-.25,42,y,Math.cos(u)>0?'#9fa9aa':'#515861',1.25)
  }
  for(const x of [16,26,37]){
    box(x,-6,3.5,12,ink);box(x+.5,-5,2,8,'#59606a');box(x+.5,-4,2,1,'#bbc5c5')
  }
  oval(g,42,0,2.8,5.8,'#757c82',ink,1)
  for(let i=0;i<6;i++){
    const u=i*PI/3+phase
    oval(g,42+1.55*Math.cos(u),3.8*Math.sin(u),.7,1,ink)
  }
  for(let i=0;i<7;i++){
    const x=11-i*1.6,y=5+3*Math.sin(i*.5)
    line(x,y,x-1,y+4,ink,2);line(x,y,x-.8,y+3,'#dcad5d',1.2)
  }
}
function pumpBody(age){
  const shift=5*Math.max(0,1-Math.abs(age-.23)/.16)
  path(g,'M-4 -2L8 -1L10 -3H20V3H12L9 7H6L7 2L-4 4Z','#4a4e4e',ink,1.2)
  line(18,-1.8,40,-1.8,ink,3.6);line(19,-2.5,39,-2.5,'#838f94',.9)
  line(18,1.7,37,1.7,'#23272a',2.6)
  box(37,-5,1.6,2,'#e64631');box(13,-1,5,2,'#bec0b8')
  box(20-shift,0,11,4.6,ink)
  for(let x=21;x<=29;x+=2)line(x-shift,.6,x-shift,3.4,'#95603c',1.5)
  for(let i=0;i<3;i++)line(9+i*1.6,-3,9+i*1.6,.7,'#ce3f26',1)
}
function drawHeavyDrop(a){
  g.save();pickupBase(a)
  if(p.showcase){
    glow(g,0,0,22,'#ffb54c9a')
    const h=-14+2*Math.sin(t*5)
    line(-4,h-3,0,h,'#fff6cf',2);line(4,h-3,0,h,'#fff6cf',2)
  }
  g.rotate(-.52);g.scale(.47,.59);g.translate(-20,0)
  if(a.kind==='minigun')rotaryBody(1);else pumpBody(1)
  g.restore()
}
function drawHeavyGun(hero){
  const rotary=hero.weapon===minigun,age=t-hero.firedAt
  const kick=Math.max(0,1-age/(rotary?.045:.18))**2
  const hand=rotary?18:26-5*Math.max(0,1-Math.abs(age-.23)/.16)
  g.save();g.translate(hero.x,hero.y);g.rotate(hero.a)
  g.scale(1,Math.cos(hero.a)<0?-1:1);g.translate(-kick*(rotary?1:5),0)
  g.rotate(-kick*(rotary?.025:.15))
  for(const x of [7,hand]){
    line(3,x===7?5:-4,x,4,ink,5);line(3,x===7?5:-4,x,4,'#de802a',3)
  }
  if(rotary)rotaryBody(age);else pumpBody(age)
  for(const x of [7,hand])oval(g,x,4,2,1.8,'#f1ae74',ink,.7)
  if(age<(rotary?.024:.08)){
    g.translate(rotary?44:40,rotary?0:-2)
    glow(g,3,0,rotary?14:24,'#ffa423e6')
    g.scale(rotary?.7+.25*Math.sin(113*t):1.15,rotary?.75:1.5)
    path(g,'M0 0L9 -7L7 -2L21 0L7 2L9 7Z','#ff9927')
    line(0,0,12,0,'#fffbd4',2.8)
  }
  g.restore()
}
