// Hostile rounds have a separate lifetime and cannot trigger player weapon effects.
function gunner(x,y,delay){
  return {gunner:true,helmet:true,x,y,hp:3,speed:24,ready:t+delay,fired:-10}
}
function spawnGunner(){
  if(!(p.round>=4)||p.showcase||p.boss||t<(p.nextGunner??20))return
  const slot=Math.min(3,p.round-4)
  p.nextGunner=t+[44,30,23,16][slot]+rand()*4
  if(enemies.filter(z=>z.gunner&&z.hp>0&&!z.crawler).length>=[1,2,2,3][slot])return
  const edge=rand()<.5
  const x=edge?(p.x<W/2?W+9:-9):W*(.15+.7*rand())
  const y=edge?H*(.18+.66*rand()):(p.y<H/2?H+9:-9)
  enemies.push(gunner(x,y,1.2))
}
function interruptAim(z){
  z.aim=null
  z.ready=t+.6
}
// Centre the spread on the survivor. Draw once per shot to avoid aim jitter.
function gunnerOffset(left=rand(),right=rand()){
  return (right-left)*7*Math.PI/180
}
function gunnerStep(z,d,m){
  const angle=Math.atan2(p.y-z.y,p.x-z.x)
  if(!z.aim){
    const range=clamp(W*.32,145,290)
    if(m>range||!visibleZombie(z)){
      z.x+=Math.cos(angle)*d*z.speed
      z.y+=Math.sin(angle)*d*z.speed
    }else if(t>=z.ready){
      const offset=gunnerOffset()
      z.aim={angle:angle+offset,offset,fire:t+.85}
    }
  }else{
    z.aim.angle=angle+z.aim.offset
    if(t<z.aim.fire)return
    const a=z.aim.angle
    ;(p.incoming??=[]).push(pistolRound(z,a,startingPistol))
    z.fired=t;z.lastAngle=a;z.aim=null
    z.ready=t+3.15
    playPistol()
  }
}
function incomingFire(d){
  p.incoming=p.incoming.filter(b=>{
    b.x+=b.u*d;b.y+=b.v*d
    if(dist(p,b)<11){
      if(inv<=0&&!p.ninja&&!p.inferno&&!p.scotsman&&!p.toxella&&!p.brawler&&!p.hammer&&!p.blacktie&&!p.cowboy){
        if(p.stats?.dodge&&rand()<p.stats.dodge/100){
          inv=.75;p.notice={text:'DODGE',x:p.x,y:p.y,at:t}
        }else{
          takeDamage(b.damage);inv=1.3;burst(p,p.shieldHit?'#7ad5ff':'#ff6752');beep(135,.3,.12)
        }
      }
      return false
    }
    return t-b.born<3&&b.x>=0&&b.x<=W&&b.y>=0&&b.y<=H
  })
}
function drawGunnerVest(){
  path(g,'M-5 -3L-3 -4L0 0L3 -4L5 -3L4 6L-4 6Z','#384338',ink,.9)
  line(-4,-2,3,5,'#947654',1.7)
  for(const x of [-4,-1,2]){
    path(g,'M'+x+' 3h2.5v3h-2.5Z','#62644b',ink,.55)
    line(x,3.6,x+2,3.6,'#a5a07c',.55)
  }
}
function drawGunnerHelmet(){
  // Weathered olive shell, rolled rim, chin strap and torn webbing.
  path(g,'M-6 -1Q-6 -8 0 -8Q6 -8 6.5 -2L7 -1L-5 0L-6 2Z','#515d49',ink,1)
  path(g,'M-5 -4Q-3 -8 2 -7L-1 -6L-3 -4Z','#acb38a')
  path(g,'M1 -6L5 -4L4 -2L0 -3Z','#374233')
  line(-6,-1,7,-1.6,ink,1.6)
  line(-5,-1.5,6,-2.1,'#a3a381',.65)
  line(-4,0,-2,4,'#343829',1.1)
  line(-2,4,1,5,'#343829',1.1)
  line(2,-5,3,-3,'#ae4937',1.2)
  disc(-4,-3,1,'#292d26')
}
function drawGunner(z){
  const age=t-z.fired
  const a=age<.11?z.lastAngle:z.aim?.angle??Math.atan2(p.y-z.y,p.x-z.x)
  drawPistol({x:z.x,y:z.y,a,firedAt:z.fired,gunner:true})
}
function setupGunTrial(){
  p.round=4;p.nextPack=Infinity;p.nextGunner=8
  const r=Math.min(W*.26,245)
  enemies.push(gunner(p.x-r,p.y-30,.35),gunner(p.x+r,p.y+30,1.65))
  for(let i=0;i<7;i++){
    const a=i*2*PI/7
    enemies.push({x:p.x+96*Math.cos(a),y:p.y+96*Math.sin(a),hp:1,speed:15})
  }
}
