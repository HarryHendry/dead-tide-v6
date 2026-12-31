const bindPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#bind'
// Score a bounded sample of centres, then refine each with its neighbours.
// All enemies are eligible for the pull, including those entering late.
const bindRadius=150, bindFlight=.36
function bindTarget(group){
  let best=null
  function score(x,y){
    let count=0,sx=0,sy=0,cost=0
    for(const z of group){
      const r2=(z.x-x)**2+(z.y-y)**2
      if(r2>bindRadius**2)continue
      count++;sx+=z.x;sy+=z.y;cost+=r2
    }
    if(!best||count>best.count||count===best.count&&cost<best.cost)best={x,y,count,cost}
    return {x:sx/count,y:sy/count}
  }
  const stride=Math.ceil(group.length/48)
  for(let i=0;i<group.length;i+=stride){
    const z=group[i],centre=score(z.x,z.y)
    score(centre.x,centre.y)
  }
  return best
}
function updateBinds(){
  if(p.bindHeld){
    const group=enemies.filter(visibleZombie)
    while(group.length&&p.bindHeld){
      const fresh=group.filter(z=>!p.binds.some(f=>dist(z,f)<=bindRadius))
      const {x,y}=bindTarget(fresh.length?fresh:group)
      const at=t+bindFlight
      p.binds.push({x,y,fromX:p.x,fromY:p.y,at,end:at+p.gear.bind})
      for(const c of p.team?.actors||[]){
        p.binds.push({x:clamp(x+c.x-p.x,8,W-8),y:clamp(y+c.y-p.y,8,H-8),fromX:c.x,fromY:c.y,at,end:at+p.gear.bind,printed:true})
      }
      p.bindHeld--
    }
  }
  p.binds=p.binds.filter(f=>t<f.end)
  for(const f of p.binds){
    if(t>=f.at&&!f.live){f.live=true;if(!f.printed)empSound.play(.78)}
    if(f.live)bindLayout(f)
  }
}
// Staggered rows fill from the inside out. Cache the layout until a
// member enters or dies, rather than solving collisions every frame.
function bindLayout(f){
  const group=enemies.filter(z=>z.hp>0&&dist(z,f)<=bindRadius)
  if(f.slots&&f.width===W&&f.height===H&&group.length===f.members.length&&
     group.every((z,i)=>z===f.members[i]))return
  f.members=group
  f.width=W;f.height=H
  f.slots=new Map()
  const size=z=>z.horselord?38:z.grenadier?17:z.boss?30:z.crawler?13:z.big?10.5:9
  const sorted=group.slice().sort((a,b)=>size(b)-size(a))
  const spots=[]
  for(let row=-9;row<=9;row++)for(let col=-8;col<=8;col++){
    const x=f.x+19.5*(col+.5*(row%2)),y=f.y+17.5*row
    const r=Math.hypot(x-f.x,y-f.y)
    if(r<bindRadius-2)spots.push({x,y,r})
  }
  spots.sort((a,b)=>a.r-b.r)
  const occupied=[]
  for(const z of sorted){
    const radius=size(z)
    let target,score=Infinity
    for(const v of spots){
      if(v.r>score)break
      if(v.x<radius||v.x>W-radius||v.y<radius+5||v.y>H-radius)continue
      const cost=v.r+dist(v,z)*.045
      if(cost>=score)continue
      if(occupied.some(o=>(v.x-o.x)**2+(v.y-o.y)**2<(radius+o.radius)**2))continue
      target=v;score=cost
    }
    if(!target){
      // Crowds overflowing a corner still get distinct positions.
      const i=occupied.length,a=i*2.39996,r=12+Math.sqrt(i)*8
      target={x:clamp(f.x+Math.cos(a)*r,12,W-12),y:clamp(f.y+Math.sin(a)*r,18,H-12)}
    }
    occupied.push({...target,radius})
    f.slots.set(z,target)
  }
}
function pullBound(z,d){
  // Newest field wins in an overlap so two magnets never fight.
  for(let i=p.binds.length-1;i>=0;i--){
    const f=p.binds[i]
    if(!f.live||dist(z,f)>bindRadius)continue
    const target=f.slots.get(z)||f
    const dx=target.x-z.x,dy=target.y-z.y
    const step=Math.min(1,360*d/(Math.hypot(dx,dy)||1))
    z.x+=dx*step;z.y+=dy*step
    return true
  }
  return false
}
function drawBindCanister(){
  g.rotate(-.34)
  line(0,-6,5,-6,'#101c20',3)
  line(5,-6,6,-2,'#aebdb5',1.4)
  box(-3,-8,5,3,'#27363b')
  box(-5,-5,10,12,'#102025')
  box(-4,-4,8,10,'#526760')
  for(let y=-3;y<6;y+=3){
    box(-4,y,8,2,'#13c978')
    box(-3,y,3,1,'#d5ffb7')
  }
  box(-1,-4,2,10,'#253a35')
}
function bindArc(x,y,phase){
  const length=Math.hypot(x,y)||1
  g.beginPath();g.moveTo(0,0)
  for(let i=1;i<9;i++){
    const shift=Math.sin(i*35+phase)*Math.min(7,length*.09)/length
    g.lineTo(x*i/9+y*shift,y*i/9-x*shift)
  }
  g.lineTo(x,y)
  g.strokeStyle='#16ef8280';g.lineWidth=3;g.stroke()
  g.strokeStyle='#c4ffbc';g.lineWidth=.9;g.stroke()
}
function drawBinds(){
  for(const f of p.binds){
    if(!f.live){drawThrow(f,bindFlight,drawBindCanister);continue}
    const age=t-f.at,phase=Math.floor(age*19)
    g.save();g.translate(f.x,f.y)
    g.globalAlpha=Math.min(1,(f.end-t)*5)
    const glowField=g.createRadialGradient(0,0,1,0,0,bindRadius)
    glowField.addColorStop(0,'#56ff9988')
    glowField.addColorStop(.45,'#13d77628')
    glowField.addColorStop(1,'#1cff9114')
    disc(0,0,bindRadius,glowField)
    g.strokeStyle='#68ffab88';g.lineWidth=1;g.stroke()
    for(let i=0;i<16;i++){
      const a=i*2.4+age*.45,r=bindRadius*(1-(age*1.45+i/16)%1)
      const x=Math.cos(a),y=Math.sin(a)
      line(x*r,y*r,x*(r+8),y*(r+8),'#78ffacaa',1.4)
      if(i%4===0)bindArc(x*r,y*r,phase+i)
    }
    let arcs=0
    for(const z of enemies){
      const r=dist(z,f)
      if(r>bindRadius||r<7)continue
      bindArc(z.x-f.x,z.y-f.y,phase+arcs)
      if(++arcs===20)break
    }
    g.restore()
  }
}
