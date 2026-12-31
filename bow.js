// Arrows remain in the world after the player switches back to the pistol.
const bowPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#bow'
const bow={
  radius:48,lethal:36,linkBonus:12,
  reset(){this.ammo=0;this.arrows=[];this.zones=[];this.last=-1},
  equip(){
    const group=enemies.filter(visibleZombie)
    if(group.length){
      const z=this.target(group,p,{})
      p.a=Math.atan2(z.y-p.y,z.x-p.x)
    }
    this.ammo=3;this.last=-1;this.volley={}
    p.weapon=this;p.firedAt=t-.12;cd=.34
  },
  update(){
    if(!this.ammo&&t-this.last>.3){
      p.weapon=pistol;p.firedAt=-1;cd=.32
    }
  },
  target(group,origin,volley){
    const prior=this.arrows.filter(a=>a.volley===volley)
    const fresh=group.filter(z=>!prior.some(a=>a.host===z))
    const candidates=fresh.length?fresh:group
    let best,score=-Infinity
    // Bound the work even when the pier fills up.
    const stride=Math.ceil(candidates.length/80)
    for(let i=0;i<candidates.length;i+=stride){
      const z=candidates[i]
      let count=0,spread=0
      for(const other of group){
        const d=dist(z,other)
        if(d<=this.lethal){count++;spread+=d}
      }
      const linked=prior.filter(a=>dist(a.host||a,z)<=this.link).length
      const value=count+linked*3-spread/(count*100)-dist(z,origin)*.0001
      if(value>score){score=value;best=z}
    }
    return best
  },
  fire(hero){
    if(!this.ammo)return .1
    const group=enemies.filter(visibleZombie)
    if(!group.length)return .05
    this.last=hero.firedAt=t
    this.ammo--
    hero.boltsLive=true
    for(const actor of [hero,...(hero.team?.actors||[])]){
      const volley=actor===hero?this.volley:(this.volley[actor.i]??={})
      const host=this.target(group,actor,volley)
      actor.a=Math.atan2(host.y-actor.y,host.x-actor.x)
      this.arrows.push({x:actor.x,y:actor.y,angle:actor.a,host,volley,printed:actor!==hero,
        link:this.link,slot:2-this.ammo})
    }
    slashSound.play(1.6)
    return boost>0?.35:.57
  },
  advance(d){
    if(!this.arrows.length)return
    for(const a of this.arrows){
      const z=a.host
      if(!z)continue
      if(!a.at){
        const gap=dist(a,z),step=d*385
        if(gap>step){
          a.angle=Math.atan2(z.y-a.y,z.x-a.x)
          a.x+=(z.x-a.x)*step/gap;a.y+=(z.y-a.y)*step/gap
          continue
        }
        a.at=t+grenade.fuse
        a.angle+=(a.slot-1)*.29
        if(!a.printed)snapSound.play(1.35)
      }
      a.x=z.x;a.y=z.y
      if(z.hp<=0||!enemies.includes(z))a.host=null
    }
    // Recompute links as carriers move. Separate volleys never amplify one another.
    this.zones=[]
    const pending=this.arrows.filter(a=>a.at).sort((a,b)=>a.at-b.at)
    while(pending.length){
      const first=pending.shift(),members=[first]
      for(let i=pending.length-1;i>=0;i--){
        const a=pending[i]
        if(a.volley===first.volley&&members.every(b=>dist(a,b)<=first.link)){
          members.push(a);pending.splice(i,1)
        }
      }
      const n=members.length,extra=(n-1)*this.linkBonus
      const zone={x:members.reduce((s,a)=>s+a.x,0)/n,y:members.reduce((s,a)=>s+a.y,0)/n,
        radius:this.radius+extra,lethal:this.lethal+extra,at:first.at,
        damage:grenade.damage+n-1,power:n,printed:first.printed}
      if(t>=first.at){
        grenade.explode(zone)
        this.arrows=this.arrows.filter(a=>!members.includes(a))
      }else this.zones.push({...zone,members})
    }
  }
}
function boltArt(){
  line(-22,0,0,0,'#07090d',1.9)
  path(g,'M-23 -2.4L-16 0L-23 2.4L-21 0Z M-5 -2.3L2 0L-5 2.3Z','#080a0e')
}
function bowArt(draw){
  const nock=4-15*draw
  // Translucent strokes give the string a blue halo without canvas blur.
  for(const s of [-1,1]){
    for(const [width,colour] of [[6,'#005aff36'],[3.4,'#0066ff85'],[1.9,'#148bff'],[.72,'#b2e5ff']]){
      line(-4,21*s,nock,0,colour,width)
    }
    g.save();g.scale(1,s)
    path(g,'M-5 20L5 13L9 4L12 1L15 6L9 17L-3 23Z','#080b11','#020408',1)
    line(0,19,6,15,'#394253',1)
    line(9,13,12,6,'#232b39',1.6)
    line(8,12,10,8,'#1379ff',1.4)
    line(8,12,10,8,'#a6dfff',.5)
    disc(-4,21,3.7,'#04060a')
    disc(-4,21,2.6,'#232c3a')
    disc(-4,21,2,'#070a0e')
    glow(g,-4,21,6,'#005effda')
    disc(-4,21,1.1,'#66c7ff')
    g.restore()
  }
  line(12,-5,12,5,'#080a10',3.8)
  disc(15,-5,2.5,'#05070c');glow(g,15,-5,5,'#0062ffde');disc(15,-5,1.25,'#51baff')
}
function drawBow(hero){
  const age=t-hero.firedAt
  const draw=bow.ammo?clamp(age/.45,0,1):0
  g.save();g.translate(hero.x,hero.y);g.rotate(hero.a)
  g.translate(12,0)
  for(const s of [-1,1]){
    const x=s===1?4-15*draw:12
    line(-10,s*5,x,s*2,ink,4.5);line(-10,s*5,x,s*2,'#e68b36',2.8)
    disc(x,s*2,1.9,'#ffbf89')
  }
  bowArt(draw)
  if(bow.ammo&&age>.11){g.translate(26-15*draw,0);boltArt()}
  g.restore()
}
function drawBowPickup(a){
  g.save();pickupBase(a);glow(g,0,0,17,'#126cff73')
  if(p.showcase){
    const y=-16+Math.sin(t*5)*2
    line(-4,y-3,0,y,'#fff4c9',2);line(4,y-3,0,y,'#fff4c9',2)
  }
  g.rotate(-.65);g.scale(.5,.45);bowArt(.8);g.translate(15,0);boltArt();g.restore()
}
function drawArrows(){
  for(const zone of bow.zones){
    if(zone.power>1)for(const a of zone.members)line(a.x,a.y,zone.x,zone.y,'#fff8a1',1.2)
  }
  for(const a of bow.arrows){
    g.save();g.translate(a.x,a.y-2);g.rotate(a.angle)
    if(!a.at)line(-34,0,-20,0,'#07090d55',1)
    boltArt()
    if(a.at){
      const pulse=.5+.5*Math.cos(23*t)
      glow(g,0,0,4+4*pulse,'#ff4100ab')
      disc(0,0,1,'#ff9c49')
    }
    g.restore()
  }
}
