const slashSound=effectSound('slash.wav',.38)
const strikeCount=10, dashSeconds=.15

// Closest point on the entire travelled segment, even on a slow frame.
function bladeDistance(z,a,b){
  const x=b.x-a.x,y=b.y-a.y
  const k=clamp(((z.x-a.x)*x+(z.y-a.y)*y)/(x*x+y*y||1),0,1)
  return Math.hypot(z.x-a.x-k*x,z.y-a.y-k*y)
}
function dashTarget(){
  const visible=enemies.filter(z=>z.hp>0&&z.x>=0&&z.x<=W&&z.y>=0&&z.y<=H)
  let best=null,score=-1
  // Prioritise the densest pocket, then the lane with the most kills.
  for(const z of visible){
    let group=0,lane=0
    for(const other of visible){
      if(dist(z,other)<=55)group++
      if(bladeDistance(other,p,z)<=30)lane++
    }
    const value=group*(visible.length+1)+lane+dist(z,p)/(W+H)
    if(value>score){score=value;best=z}
  }
  // Sweep diagonally towards open space when the pier is clear.
  const middle={x:W/2,y:H/2}
  const aim=best&&dist(best,p)>1?best:middle
  let angle=dist(aim,p)>1?Math.atan2(aim.y-p.y,aim.x-p.x):p.a
  if(!best)angle+=.65
  const length=best?Math.max(100,dist(best,p)+44):110
  const end={x:clamp(p.x+Math.cos(angle)*length,22,W-22),
             y:clamp(p.y+Math.sin(angle)*length,26,H-26)}
  // A target pinned against the same wall is already inside blade reach.
  if(dist(p,end)<28){
    const inward=Math.atan2(middle.y-p.y,middle.x-p.x)
    end.x=clamp(p.x+Math.cos(inward)*100,22,W-22)
    end.y=clamp(p.y+Math.sin(inward)*100,26,H-26)
  }
  return end
}
class NinjaSuit{
  constructor(){
    this.used=0
    this.beginStrike(t)
  }
  beginStrike(at){
    const alive=p.bosses?.filter(z=>z.hp>0)
    this.target=alive?.length?alive[this.used%alive.length]:p.boss
    const end=this.target?{x:this.target.x,y:this.target.y}:dashTarget()
    p.a=Math.atan2(end.y-p.y,end.x-p.x)
    this.previous=this.trail
    this.trail={x:p.x,y:p.y,end,at,angle:p.a}
    this.used++
    slashSound.play(this.used===(p.gear?.ninja??strikeCount) ? .92 : (this.used%2 ? 1.15 : 1.3))
  }
  update(){
    // Carry any fraction of a frame into the next attack with no idle tick.
    while(true){
      const a=this.trail
      const k=clamp((t-a.at)/dashSeconds,0,1)
      this.sweep(a,k>1-1e-9 ? 1 : k)
      if(k<1-1e-9)return
      p.combo={count:this.used,at:t}
      if(p.boss){
        const target=this.target?.hp>0?this.target:p.boss
        target.legendaryHit(this,p.team?.active?24:6)
        burst(target,'#ff5866')
        // Vanish from the impact point and reappear away from the boss.
        let landing,score=-1
        for(let i=0;i<18;i++){
          const spot={x:25+rand()*(W-50),y:32+rand()*(H-64)}
          const gap=Math.min(dist(spot,target),dist(spot,a))
          if(gap>score){landing=spot;score=gap}
          if(gap>92)break
        }
        p.x=landing.x;p.y=landing.y
      }
      if(this.used===(p.gear?.ninja??strikeCount)){
        burst(p,'#fa5062')
        p.ninja=null
        return
      }
      this.beginStrike(a.at+dashSeconds)
    }
  }
  sweep(a,k){
    const before={x:p.x,y:p.y}
    p.x=clamp(a.x+(a.end.x-a.x)*k,22,W-22)
    p.y=clamp(a.y+(a.end.y-a.y)*k,26,H-26)
    const starts=p.team?.actors.map(c=>({x:c.x,y:c.y}))
    p.team?.update(0)
    for(const z of enemies){
      const r=z.big?40:35
      if(!z.boss&&z.hp>0&&(bladeDistance(z,before,p)<=r||starts?.some((s,i)=>bladeDistance(z,s,p.team.members[i])<=r))){
        z.hp=0
        kills++
        burst(z,'#ff5866')
      }
    }
    enemies=enemies.filter(z=>z.hp>0)
  }
}

// Original inked sprites in the same world units as the survivor.
function ninjaMask(){
  path(g,'M-7 0Q-7 -8 0 -8Q8 -8 7 1L5 5Q0 8 -5 5Z','#171925','#090a13',1.3)
  path(g,'M-6 -2Q-4 -9 3 -7L-2 -5L-4 -2Z','#54596f')
  path(g,'M-6 -2L1 -1L7 -2L6 1L1 2L-5 1Z','#080912','#666881',.55)
  path(g,'M-4 -1L0 0L-2 1Z M6 -1L2 0L4 1Z','#fff5ce')
  path(g,'M-5 2L1 1L5 2L1 3Z','#404458')
  path(g,'M-6 4Q0 7 6 4L4 7Q0 9 -6 6Z','#ec183e','#620827')
}
function katana(){
  line(-4,0,5,0,'#090815',3)
  for(let i=-3;i<5;i+=2)line(i,-.8,i+1,.8,'#d72747',.8)
  line(5,-3,5,3,'#ffcd75',1.6)
  path(g,'M6 -1.5Q22 -1 30 -5Q26 1 6 1.6Z','#ff1038','#82002a',.9)
  path(g,'M6 .9Q23 .6 29 -4',null,'#ffebcf',.7)
}
function drawNinjaPickup(a){
  g.save()
  pickupBase(a)
  g.scale(.88,.88)
  ninjaMask()
  g.translate(-6,7);g.rotate(-.48);g.scale(.64,.64)
  katana()
  g.restore()
}
function drawNinja(suit){
  const a=suit.trail,elapsed=a?t-a.at:1
  const swing=clamp(elapsed/dashSeconds,0,1)
  const direction=suit.used%2?1:-1
  if(suit.previous){
    const last=suit.previous
    g.save()
    g.globalAlpha=(1-swing)*.75
    line(last.x,last.y,last.end.x,last.end.y,'#fa1646',5)
    line(last.x,last.y,last.end.x,last.end.y,'#fff1d8',1)
    g.restore()
  }
  if(a&&elapsed<.49){
    const length=dist(a,a.end)*swing
    g.save();g.translate(a.x,a.y);g.rotate(a.angle)
    g.globalAlpha=clamp((.49-elapsed)/.27,0,1)
    for(let i=1;i<5;i++){
      const x=length*i/5
      oval(g,x,0,10,7,'#1a0a2959')
      line(x-12,-3,x+3,-3,'#ff184466',2)
    }
    g.scale(length/100,direction)
    path(g,'M0 0Q45 -13 100 0Q65 8 0 0','#f7113866')
    path(g,'M0 0L100 -2L100 2Z','#fff2dc')
    path(g,'M9 11Q53 3 94 8L71 8Z M0 -9L85 -6L60 -9Z','#ff1945')
    g.restore()
  }
  g.save();g.translate(p.x,p.y)
  oval(g,0,6,10,4,'#120a23aa')
  glow(g,0,0,21,'#fa134d77')
  g.save();g.rotate(p.a)
  const wave=Math.sin(t*21)*3
  path(g,'M0 -1Q-12 -6 -22 '+wave+'L-30 -3L-23 4Q-12 0 0 5Z','#cc1032','#650321')
  line(-4,2,-21,8+wave,'#ff3152',1.5)
  g.restore()
  oval(g,0,3,7,6,'#151623','#080914',1.4)
  path(g,'M-6 1L0 5L6 1L4 6H-4Z','#393c52')
  line(-4,6,4,6,'#cf1235',1.3)
  for(const side of [-1,1])oval(g,side*6,2,2.7,3,'#292c3e','#080811',1)
  g.save();g.translate(0,-3);g.scale(Math.cos(p.a)<0?-1:1,1)
  g.rotate(.21);ninjaMask();g.restore()
  g.rotate(p.a)
  if(elapsed<.32){
    g.save();g.scale(1,direction)
    g.rotate((swing-.5)*3.6)
    g.globalAlpha=clamp((.32-elapsed)/.1,0,1)
    path(g,'M35 0Q29 -47 -25 -23Q24 -38 27 0Z','#ff1549cc')
    path(g,'M34 0Q27 -44 -20 -25Q27 -40 31 0Z','#fff4d6')
    g.restore()
  }
  g.rotate(elapsed<.32?direction*(swing-.5)*3.6:.84)
  g.translate(8,0)
  katana()
  oval(g,1,0,2.6,2.2,'#373d56','#090d19',1)
  g.restore()
}
function drawCombo(combo){
  const age=t-combo.at,final=combo.count===(p.gear?.ninja??strikeCount)
  if(age>.85){p.combo=null;return}
  g.save()
  g.translate(W/2,H*.73-(final?age*14:0))
  g.globalAlpha=clamp((.85-age)*3,0,1)
  const scale=(final?1.25:1)+.32*Math.max(0,1-age/.13)
  g.scale(scale,scale)
  g.rotate(-.07)
  g.font='italic 1000 15px system-ui'
  g.textAlign='center'
  g.strokeStyle='#220d1c'
  g.lineWidth=3.5
  g.fillStyle='#ff4048'
  const text=combo.count+(combo.count===1?' STRIKE':' STRIKES')
  g.strokeText(text,0,0)
  g.fillText(text,0,0)
  g.restore()
}
