// Packs use their own clock so early waves and the walker rate stay unchanged.
function releaseHounds(){
  if(p.round<4||p.round==null||p.boss||p.showcase||t<(p.nextPack??12))return
  const trial=p.dogTrial
  p.nextPack=t+(trial?6:[22,18,15,12][Math.min(3,p.round-4)])
  const size=trial?3:p.round===4?1:p.round===5?2+Math.floor(rand()*2):3+Math.floor(rand()*3)
  const bearing=rand()*PI*2
  for(let i=0;i<size;i++){
    const angle=bearing+(i-(size-1)/2)*.31
    const dx=Math.cos(angle),dy=Math.sin(angle)
    const radius=trial?Math.min(285,H*.43):Math.min((W/2+9)/Math.abs(dx),(H/2+9)/Math.abs(dy))
    enemies.push({dog:true,hp:1,x:W/2+dx*radius,y:H/2+dy*radius,
      speed:76+3*(p.round-4)+rand()*6,stride:rand()*6})
  }
  beep(137,.19,.045);beep(92,.24,.035)
}
function chaseHound(z,d,m){
  if(z.phase==='spring'){
    z.x+=z.ux*226*d;z.y+=z.uy*226*d
    if(t>=z.until){z.phase='recover';z.until=t+.32}
  }else if(z.phase==='crouch'){
    if(t>=z.until){z.phase='spring';z.until=t+.33;beep(174,.12,.04)}
  }else if(z.phase==='recover'){
    if(t>=z.until)z.phase=null
  }else if(m<65){
    z.phase='crouch';z.until=t+.23
    z.ux=(p.x-z.x)/m;z.uy=(p.y-z.y)/m
  }else{
    z.stride=((z.stride||0)+z.speed*d/36)%1
    z.x+=(p.x-z.x)*d*z.speed/m
    z.y+=(p.y-z.y)*d*z.speed/m
  }
}
// One double-suspension gallop per 36 world units. During stance the paw
// travels backwards relative to the chest at the dog's forward speed.
const foreTrack=[[0,16,-1],[.13,11,7],[.39,1.64,7],[.52,-2,3],[.69,2,1],[.86,11,-1],[1,16,-1]]
const hindTrack=[[0,-16,0],[.16,-11,2],[.36,0,3],[.52,3,5],[.59,1,7],[.85,-8.36,7],[1,-16,0]]
function pawAt(track,phase){
  const f=(phase+1)%1
  for(let i=1;i<track.length;i++){
    const [at,x,y]=track[i], [before,px,py]=track[i-1]
    if(f<=at){
      const k=(f-before)/(at-before)
      return [px+(x-px)*k,py+(y-py)*k]
    }
  }
}
function drawHound(z,hit){
  const ready=z.phase==='crouch',leap=z.phase==='spring'
  const still=z.stunUntil>t||z.airborne||z.crawler||z.phase==='recover'
  const f=leap?0:ready?.55:(z.stride||0)%1
  const angle=f*PI*2,stretch=still?0:Math.cos(angle)
  const lift=still?0:ready?-2:leap?5*Math.sin(PI*clamp((z.until-t)/.33,0,1)):2.7*stretch*stretch+.65*stretch
  const face=(ready||leap?z.ux:p.x-z.x)<0?-1:1
  if(ready&&!still)line(z.x,z.y,z.x+z.ux*73,z.y+z.uy*73,'#ff6458aa',1.8)
  g.save();g.translate(z.x,z.y);g.lineCap='round'
  if(!z.airborne)oval(g,0,6,10+stretch,2.5,'#17101d77')
  g.scale(face,hit?Math.max(.1,1-hit.k*2):z.crawler?.54:1)
  const hip=-6-2*stretch,chest=5+stretch,tilt=still?0:Math.sin(angle)*1.3
  function legs(side){
    for(const front of [false,true]){
      const x=front?chest:hip,y=-lift+(front?tilt:-tilt)
      const [fx,fy]=still||ready?[x+side*2,7]:pawAt(front?foreTrack:hindTrack,f+side*.044)
      const footY=(leap?fy-1:fy)-(side<0?1:0)
      const bend=Math.max(1,4.6-Math.abs(x-fx)*.34)*(front?-1:1)
      const kneeX=x+.46*(fx-x)+bend,kneeY=y+.45*(footY-y)
      const heelX=fx*.76+x*.24-bend*.55,heelY=footY-1.8
      for(const [c,width] of [[ink,3.6],[side<0?'#514a50':'#9b9c80',2.1]]){
        line(x,y,kneeX,kneeY,c,width+.8)
        line(kneeX,kneeY,heelX,heelY,c,width)
        line(heelX,heelY,fx,footY,c,width-.4)
      }
      line(fx,footY,fx+1.8,footY,'#ebdfb5',1.25)
    }
  }
  legs(-1)
  g.save();g.translate(0,-lift);g.rotate(tilt*.13)
  const tail=hip-8
  line(hip,-1,tail,-3+tilt,ink,3);line(tail,-3+tilt,tail-3,-5+tilt,'#a59e80',1.7)
  g.save();g.scale(1+.19*stretch,1-.1*stretch)
  path(g,'M-9 0Q-10 -6 -4 -4L1 -5L0 -7L5 -5L9 -5L8 2Q5 5 0 2L-6 3Z','#54594d',ink,1.2)
  path(g,'M-5 -3L1 -4L3 0L-3 2Z','#942833')
  for(let i=-4;i<2;i+=2)line(i,-3,i+1,0,'#e3cb9c',1)
  g.restore()
  g.translate(stretch,-tilt*.5)
  line(6,-5,8,2,'#d84d29',2)
  path(g,'M6 -4L4 -10L9 -7L12 -10L12 -5L16 -3L15 -1L11 -1L15 1L11 2L7 0Z','#81816a',ink,1)
  path(g,'M10 -2L15 -2L14 0L12 -1L11 1Z','#fff1bd')
  disc(15,-3,1.4,ink);glow(g,10,-4,6,'#ff2914ee');disc(10,-4,1.5,'#ff3027');disc(10.4,-4,.65,'#fff596')
  g.restore();legs(1);g.restore()
}
