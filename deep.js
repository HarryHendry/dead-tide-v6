// A short, quiet bubbling effect made from overlapping rising pops.
const plagueBubble=effectSound('bubbles.wav',.5)
class PlagueCarrier extends PierBoss{
  constructor(x,y){
    super(x,y,800,'PLAGUE CARRIER')
    this.plague=true;this.pools=[];this.next=t+1;this.volley=t+1.1;this.globs=[]
    this.tip='Keep moving to dodge toxic volleys. Back away when he swells.'
    this.phase('walk',3.8)
  }
  label(){return this.title+(this.mode==='swell'?' / GAS!':'')}
  move(d,bound){
    if(!this.hp)return
    this.globs=this.globs.filter(q=>{
      if(t<q.land)return true
      this.pools.push({x:q.x,y:q.y,at:t-.37,end:t+4.2,r:26})
      burst(q,'#bff128')
      if(q.aimed)sizzleSound.play(1.8)
      return false
    })
    this.pools=this.pools.filter(q=>q.end>t)
    for(const q of this.pools)if(t>q.at+.36&&dist(p,q)<q.r)this.strike(1)
    if(this.interrupted(bound))return
    if(this.mode==='toss'){
      if(t>=this.until){
        const phase=rand()*Math.PI*2
        for(let i=0;i<4;i++){
          const a=phase+i*Math.PI*2/3
          this.globs.push({fromX:this.x,fromY:this.y-20,at:t,land:t+.82+i*.09,aimed:i===0,
            x:i?W*(.5+(.22+rand()*.21)*Math.cos(a)):p.x,
            y:i?H*(.5+(.22+rand()*.17)*Math.sin(a)):p.y})
        }
        this.volley=t+4.3;this.phase('walk',1.9);plagueBubble.play(1.5)
      }
      return
    }
    if(this.mode==='walk'){
      if(t>=this.volley){this.phase('toss',.48);return}
      this.approach(d,48,18)
      if(t>=this.next){
        this.pools.push({x:this.x,y:this.y,at:t,end:t+5,r:21})
        this.next=t+.78
      }
      if(t>=this.until||dist(this,p)<40){
        this.phase('swell',1.18);plagueBubble.play(.85)
      }
    }else if(t>=this.until){
      this.pools.push({x:this.x,y:this.y,r:76,gas:true,at:t-.37,end:t+2.1})
      sizzleSound.play(1.4);burst(this,'#b6fd40')
      this.phase('walk',4.4)
    }
  }
  warning(){
    for(const q of this.pools){
      g.save();g.globalAlpha=clamp((q.end-t)*2,0,1)
      const r=q.r*clamp((t-q.at)/.36,.05,1)
      disc(q.x,q.y,r,q.gas?'#b7eb3b4a':'#45680eca')
      oval(g,q.x,q.y,r,r,null,'#c6f84f',1.3)
      for(let i=0;i<(q.gas?16:5);i++){
        const a=i*2.4+t*.44,k=(t+i*.37)%1
        const x=q.x+Math.cos(a)*r*.7,y=q.y+Math.sin(a)*r*.65-6*k
        if(q.gas)glow(g,x,y,26,'#b2f83477')
        oval(g,x,y,1+k*3,1+k*3,'#dafa693f','#f4ffa5',.7)
      }
      g.restore()
    }
    for(const q of this.globs){
      const u=clamp((t-q.at)/(q.land-q.at),0,1)
      for(let i=3;i>=0;i--){
        const f=Math.max(0,u-i*.028)
        const x=q.fromX+(q.x-q.fromX)*f
        const y=q.fromY+(q.y-q.fromY)*f-Math.min(64,H*.23)*4*f*(1-f)
        disc(x,y,7-i*1.6,i?'#b9ef50b0':'#557918')
        if(!i){disc(x,y,5,'#c2ff36');disc(x-1,y-2,2,'#fcffcb')}
      }
    }
  }
}
function drawCarrier(z){
  g.save();g.translate(z.x,z.y);g.scale(z.face,1)
  const swell=z.mode==='swell'?clamp((t-z.started)/1.18,0,1):0
  const lift=z.mode==='toss'?clamp((t-z.started)/.48,0,1):0
  const walk=swell?0:Math.sin(t*7)
  oval(g,0,23,30,8,'#0c151c88')
  for(const s of [-1,1]){
    oval(g,s*12,21+s*walk*5,9,9,'#403443',ink,2)
    oval(g,s*23,-1+s*walk*3-lift*15,11,18,'#757d54',ink,2)
    oval(g,s*25,12+s*walk*3-lift*42,8,8,'#9b9d66',ink,2)
  }
  if(lift)disc(25,6-lift*42,7*lift,"#bdff2f")
  g.translate(0,Math.abs(walk)*2);g.scale(1+.21*swell,1+.16*swell)
  oval(g,0,-1,26,26,'#54425a',ink,2)
  oval(g,3,3,22,21,'#9dae5c',ink,2)
  path(g,'M-15 -7L-5 0L-10 7L-1 17M14 -5L9 3L14 9',null,'#65533d',2)
  for(const [x,y,r] of [[-20,-18,10],[-10,-27,8],[-26,-8,6],[18,-13,7],[13,9,7],[-6,5,5],[-15,12,4],[24,3,4]]){
    oval(g,x,y,r,r,'#73832d',ink,1.4)
    glow(g,x,y,1.9*r,'#caff25dc');disc(x,y,r*.68,'#cefa38');disc(x-1,y-2,r*.24,'#ffffcf')
  }
  g.translate(5,-19);g.rotate(.17)
  oval(g,0,0,13,14,'#aeac76',ink,2)
  path(g,'M-11 -5L0 -1L11 -6L10 2L-9 3Z',ink)
  for(const x of [-5,6])disc(x,-1,2,'#ff622b')
  oval(g,2,8,8,4+4*swell,'#481f33',ink,1)
  path(g,'M-5 5L-1 6L-3 10ZM5 6H9L6 10Z','#ffebc8')
  line(3,10,4,18+4*swell,'#b8f837',2)
  if(t-z.hurt<.07)glow(g,0,19,35,'#ffecd8bb')
  g.restore()
}

class Leviathan extends PierBoss{
  constructor(x,y){
    super(x,y,1600,'LEVIATHAN')
    this.leviathan=true;this.phase('circle',6.6)
    this.tip='Only its jaws hurt. Shoot glowing plates to escape the coil.'
    this.heading=x<W/2?0:Math.PI;this.side=1
    this.parts=Array.from({length:44},(_,i)=>({x:x-(i+1)*18*Math.cos(this.heading),y,hp:26}))
    this.trail=[{x,y},...this.parts.map(q=>({x:q.x,y:q.y}))]
  }
  // Sample the head's path by distance, preserving bends even in tight coils.
  follow(){
    const track=this.trail
    if(dist(track[0],this)>=3)track.unshift({x:this.x,y:this.y})
    let from=this,j=0,remaining=0
    for(const [i,q] of this.parts.entries()){
      remaining+=18
      while(j<track.length){
        const to=track[j],len=dist(from,to)
        if(len<remaining){remaining-=len;from=to;j++;continue}
        q.x=from.x+(to.x-from.x)*remaining/len
        q.y=from.y+(to.y-from.y)*remaining/len
        q.a=Math.atan2(from.y-to.y,from.x-to.x)
        q.exposed=this.mode==='rest'||i%3===1
        break
      }
    }
    track.length=Math.min(track.length,j+3)
  }
  // The spine is solid, but touching it never costs health.
  blockBody(){
    if(p.ninja||p.brawler||p.blacktie||p.scotsman||p.cowboy||p.hammer)return
    for(let pass=0;pass<3;pass++){
      let moved=false
      for(const q of this.parts){
        const x=p.x-q.x,y=p.y-q.y,m=Math.hypot(x,y)
        if(m>=19)continue
        const nx=m?x/m:Math.cos(q.a||0),ny=m?y/m:Math.sin(q.a||0)
        p.x=clamp(q.x+nx*19,22,W-22);p.y=clamp(q.y+ny*19,26,H-26)
        moved=true
      }
      if(!moved)break
    }
  }
  bite(){
    const x=p.x-this.x,y=p.y-this.y
    const forward=x*Math.cos(this.heading)+y*Math.sin(this.heading)
    const across=Math.abs(y*Math.cos(this.heading)-x*Math.sin(this.heading))
    if(forward>0&&forward<=38&&across<18&&across<=forward*1.25)
      this.strike(this.mode==='lunge'?2:1)
  }
  label(){return this.title+' / '+this.parts.length+' PLATES'}
  // Keep segments out of the enemy list so area powers count one boss.
  aimPoint(){
    let target=this,best=dist(this,p)
    for(const q of this.parts){
      if(!q.exposed||q.x<0||q.x>W||q.y<0||q.y>H)continue
      const m=dist(q,p)
      if(m<best){target=q;best=m}
    }
    return target
  }
  contact(a,dx=0,dy=0){
    const len=dx*dx+dy*dy
    const touches=(q,r)=>{
      const x=q.x-a.x,y=q.y-a.y,k=len?clamp((x*dx+y*dy)/len,0,1):0
      return Math.hypot(x-dx*k,y-dy*k)<=r
    }
    if(touches(this,20))return this
    return this.parts.find(q=>touches(q,13))
  }
  bullet(q,damage){
    if(q===this)return this.hit(damage)
    const i=this.parts.indexOf(q),weak=q.exposed
    const dealt=damage*(weak?2:1)
    q.hp-=dealt;q.hurt=t
    if(q.hp<=0){
      this.parts.splice(i,1);burst(q,'#fb8457');snapSound.play(.7)
    }
    this.hit(dealt)
  }
  move(d,bound){
    if(!this.hp)return
    if(this.interrupted(bound)){this.blockBody();return}
    if(this.mode==='walk')this.phase('circle',2)
    if(this.mode==='circle'){
      const theta=Math.atan2(p.y-this.y,p.x-this.x)
      const r=Math.min(112,H*.36)*(1-.42*this.progress)
      const angle=theta+this.side*clamp(1.57+(r-dist(this,p))*.024,.05,2.65)
      const delta=Math.atan2(Math.sin(angle-this.heading),Math.cos(angle-this.heading))
      this.heading+=clamp(delta,-d*5.8,d*5.8)
      this.x+=Math.cos(this.heading)*d*137;this.y+=Math.sin(this.heading)*d*137
      if(t>=this.until){
        this.heading=Math.atan2(p.y-this.y,p.x-this.x)
        this.phase('aim',.96);roarSound.play(.58)
      }
    }else if(this.mode==='aim'){
      if(t>=this.until){this.phase('lunge',.68);slashSound.play(.66)}
    }else if(this.mode==='lunge'){
      this.x+=Math.cos(this.heading)*d*480;this.y+=Math.sin(this.heading)*d*480
      if(t>=this.until||this.x<20||this.x>W-20||this.y<25||this.y>H-20)this.phase('rest',1.25)
    }else if(t>=this.until){this.side*=-1;this.phase('circle',6.6)}
    this.x=clamp(this.x,20,W-20);this.y=clamp(this.y,25,H-20)
    this.follow()
    this.bite()
    this.blockBody()
  }
  warning(){}
}
function drawLeviathan(z){
  if(!z.airborne)for(let i=z.parts.length-1;i>=0;i--){
    const q=z.parts[i],step=Math.sin(t*15-i*1.3)
    g.save();g.translate(q.x,q.y);g.rotate(q.a||0)
    const k=1.15-.37*i/44
    g.scale(k,k)
    for(const s of [-1,1]){
      const foot=-8+step*7*s
      for(const [c,w] of [[ink,5],['#c89a74',2.6]]){
        line(0,6*s,foot+6,17*s,c,w);line(foot+6,17*s,foot-3,23*s,c,w)
      }
      path(g,'M-9 0L-12 '+s*15+'L6 0Z','#c7b996',ink,1)
    }
    oval(g,0,0,13,12,q.hp<20?'#802c36':'#35495b',ink,2)
    path(g,'M-7 -9L3 -6L8 0L3 6L-7 9L-1 0Z','#67798a',ink,1)
    if(q.exposed){
      glow(g,7,0,13,'#ff4f26de');line(7,-6,7,6,'#ffb752',3)
    }
    if(t-q.hurt<.1)glow(g,0,0,19,'#fff2c1ee')
    g.restore()
  }
  g.save();g.translate(z.x,z.y);g.rotate(z.heading)
  oval(g,0,0,20,18,'#434859',ink,2.5)
  for(const s of [-1,1]){
    g.save();g.scale(1,s)
    g.rotate(z.mode==='aim'?.3:.09*Math.sin(9*t))
    path(g,'M7 14Q21 24 34 3L24 8L20 5L12 6Z','#ebd4ad',ink,2)
    path(g,'M-17 21L-11 7L5 1L16 3L4 15L-4 13Z','#778392',ink,2)
    path(g,'M-3 13Q5 24 24 27',null,ink,2)
    glow(g,9,8,15,'#ff1f1fee');line(6,10,13,5,'#ffcc69',3)
    disc(0,12,2,'#ff4020');g.restore()
  }
  path(g,'M-16 0L-3 -6L15 0L-3 6Z','#aec1bd',ink,1.4)
  if(t-z.hurt<.08)glow(g,0,0,30,'#fff2c1cc')
  g.restore()
}
