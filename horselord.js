// Lock each charge separately. Stepping sideways beats the locked direction.
const horsePractice=typeof testScenario!=='undefined'&&testScenario.hash==='#horselord'
class Horselord extends Zomboss{
  constructor(x,y){
    super(x,y)
    this.horselord=true
    this.number=1
    this.maxHp=this.hp=400
    this.speed=18
    this.chargeSpeed=690
    this.dash=0
  }
  aim(){
    super.aim()
    this.dash++
    this.until=t+(this.dash===1?1.05:.78)
    // Run through the target to the edge of the pier, leaving room to turn.
    const edge=(v,a,b)=>Math.abs(v)<1e-6?Infinity:(v>0?b:a)/Math.abs(v)
    this.remaining=Math.max(0,Math.min(edge(this.dx,this.x-42,W-42-this.x),
      edge(this.dy,this.y-57,H-40-this.y)))
  }
  move(d,bound=false){
    if(this.hp<=0)return
    const previous=this.mode
    super.move(d,bound)
    this.x=clamp(this.x,42,W-42)
    this.y=clamp(this.y,57,H-40)
    if(this.mode==='walk')this.dash=0
    if(previous==='charge'&&this.mode==='recover'){
      if(this.dash<3)this.aim()
      else this.until=t+1.65
    }
  }
}

// Draw in the horse's moving saddle frame. Both riders share their mount's hitbox.
function mountedKnight(z,stride,run,aim,rest){
  const second=z.number===2
  const steel=second?'#574c63':'#425365',edge=second?'#b99baf':'#91aab4'
  const cloth=second?'#642160':'#8d2031',trim='#ba8a52',bone='#d8cf9a'
  const shape=(s,c,w=.32)=>path(g,s,c,ink,w)
  const sway=Math.sin(t*(run?19:7)+z.number)
  g.save()
  g.translate(-1,-4.5)
  // Leave room for the crown against the upper edge of the pier.
  if(!z.airborne)g.scale(1,clamp((z.y-23)/49,.67,1))
  const flutter=.55*sway+(run?-1.7:0)
  g.save();g.rotate(run?.25:0)
  shape('M-1 -5Q-4 -5 -6 '+(-2+flutter)+'L-10 '+(1+flutter)+'L-7 '+(1+flutter)+'L-8 '+(3+flutter)+'L-5 '+(2+flutter)+'L-6 '+(4+flutter)+'L0 1Z',cloth)
  path(g,'M-1 -4Q-5 -1 -7 '+(1+flutter)+'L-3 0Z','#301d32')
  g.restore()
  shape('M-3 -.7Q0 .2 3 -.8L2 2L0 3L-3 2Z','#482a25')
  g.save()
  g.rotate(run?.43+stride*.05:aim?-.14:rest?.22:.035*sway)
  // Cuirass and broken ribs below the gorget.
  shape('M-2.7 -4.8L0 -5.4L2.4 -4.4L1.6 -.2L-1.9 0Z',steel)
  path(g,'M-1.3 -4L1.8 -4.3L.9 -1L-1.5 -2Z','#33212b')
  for(let i=0;i<3;i++)line(-.8,-3.7+i*.82,1,-3.35+i*.82,bone,.32)
  line(-1.9,-.8,1.7,-1.1,trim,.55)
  // Reins and the far gauntlet.
  path(g,'M3 -2Q4 1 10 -1',null,'#382421',.32)
  line(1.5,-4,3.3,-2,ink,1.6);line(1.5,-4,3.3,-2,steel,1)
  oval(g,3.3,-2,.78,.72,edge,ink,.28)
  // A corroded sallet over an exposed skull.
  g.save();g.translate(.3,-6.9);g.rotate(rest?.24:aim?-.09:-.06)
  shape('M-2 -1L2.2 -1L2.4 1L1.8 1.3L1.6 2.5L-.5 2.5L-1.8 1Z','#9eaa77')
  shape('M-.55 1.1L2.3 .8L1.85 2.2L-.3 2.1Z','#40212a',.19)
  for(let i=0;i<4;i++)line(-.1+i*.55,1.2,.05+i*.51,1.7+(i%2)*.3,bone,.3)
  if(second){
    shape('M-2.5 -1L-3.6 -4L-1.6 -2.9L-.5 -4.9L.5 -2.8L2.3 -4.3L2 -1Z',trim)
  }else{
    shape('M-2 -.4Q-4 -1.2 -3.8 -4.6Q-3 -2.7 -1 -2L1.4 -2L3 -4L2.5 -.8Z',bone)
  }
  shape('M-2.8 1Q-3.2 -3.5 -.4 -3.3Q2.4 -3.3 2.75 -.8L1.8 -.4L1.7 -1L-.8 -.4L-1.1 1.6L-2.5 2.2Z',steel)
  path(g,'M-2.3 -1.3Q-2 -3.5 .9 -2.8L-.7 -2.4L-1.7 -1Z',edge)
  shape('M-1.6 -.9L.8 -.45L2.8 -1.2L2.3 .35L.6 .65L-1.4 .22Z',ink,.2)
  for(const x of [-.5,1.75]){
    glow(g,x,-.1,1.7,'#ff0011f0')
    line(x-.45,-.2,x+.4,-.05,'#ff7541',.53)
  }
  line(.65,-1.6,.83,.44,edge,.31)
  g.restore()
  shape('M-3.5 -3L-4.1 -5.9L-2.7 -5.3L-2.5 -6.4L-.9 -5.1L-.45 -3.6L-2 -2.8Z',steel)
  line(-3.1,-4.5,-1.4,-4.6,edge,.36)
  line(-2.3,-3.4,-3.6,-2.1,ink,1.7)
  // The sword trails behind during the dash and rises before a charge.
  g.save();g.translate(-3.65,-2.15)
  g.rotate(run?-1.55+stride*.08:aim?-.55:-.97+sway*.05)
  line(0,1,0,-2,ink,.86)
  shape('M-.58 -1.65L-.7 -6.8L0 -8.2L.7 -6.8L.6 -4.5L.18 -4.1L.6 -3.9L.54 -1.65Z',edge,.26)
  path(g,'M0 -7.8L.03 -1.7H-.47L-.5 -6.7Z','#dae3da')
  line(-1.4,-1.5,1.4,-1.5,ink,.82);line(-1.3,-1.5,1.3,-1.5,trim,.44)
  oval(g,0,0,.88,.82,steel,ink,.32)
  g.restore();g.restore()
  // Articulated greave and stirrup cross the near flank.
  g.rotate(.06*stride)
  shape('M-1 -.5L1.65 .6L1.25 2.1L.45 4.2L1.5 4.8L1.45 5.4H-1L-.5 1.7L-1.7 .9Z',steel)
  oval(g,.75,1.45,1,.8,edge,ink,.3)
  line(-.6,4.8,1.35,4.8,trim,.28)
  g.restore()
}

// Side-on three-quarter silhouette. Far hooves swing opposite the near pair.
function drawHorselord(z){
  const run=z.mode==='charge',aim=z.mode==='aim',rest=z.mode==='recover'
  const stride=run?Math.sin(t*24):z.mode==='walk'?Math.sin(t*6)*.32:0
  const bone='#eee0b6',hide='#829176',dark='#414d49',mane='#27232d'
  const shape=(s,c,w=.55)=>path(g,s,c,ink,w)
  g.save()
  g.translate(z.x,z.y)
  g.scale(4*z.face,4)
  g.lineCap='round';g.lineJoin='round'
  if(!z.airborne)oval(g,0,6,10,2.6,'#15121d64')
  if(t-z.hurt<.09)glow(g,0,0,16,'#ff5224ce')
  g.translate(0,rest?.9:aim?.45*Math.sin(t*18):-Math.abs(stride)*.85)
  function leg(x,s,far){
    const knee=x+s*1.8+(x<0?-1:1),foot=x+s*3.6
    const y=6+(far?-1:0)-(run?Math.max(0,s)*2:0)
    const coat=far?dark:hide
    for(const [colour,width] of [[ink,2.2],[coat,1.25]]){
      line(x,0,knee,3,colour,width)
      line(knee,3,foot,y,colour,width*.8)
    }
    line(foot-.35,y,foot+.65,y,ink,1.15)
  }
  leg(-4,stride,true);leg(4,-stride,true)
  g.save();g.translate(-5,-2);g.rotate((run?.65:0)+.16*Math.sin(t*9))
  shape('M0 -1Q-5 -3 -5 2L-6 5L-4 4L-4 6Q-2 5 -2 2L0 1Z',mane)
  g.restore()
  leg(-5,-stride,false);leg(4,stride,false)
  shape('M-7 1Q-9 -5 -4 -5L2 -5L5 -9L8 -7L7 -1Q6 4 2 2L-3 2Q-6 4 -7 1Z',hide)
  path(g,'M-7 0Q-5 2 -3 0L2 0L6 -3Q6 3 2 1.7L-3 1.6Q-6 3 -7 0',dark)
  shape('M-4 -3L-2 -4L1 -3L2 0L-1 1L-4 0Z','#743535',.32)
  for(let i=-3;i<=0;i++)path(g,'M'+i+' -3Q'+(i+1)+' -2 '+(i+.5)+' 0',null,bone,.44)
  mountedKnight(z,stride,run,aim,rest)
  g.save();g.translate(4,-3)
  g.rotate(run?.49:rest?.53:aim?-.14:stride*.12)
  shape('M-2 0Q-2 -5 1 -7L4 -6L2 1L0 3',hide)
  shape('M2 -7Q-1 -8 -4 -5L-2 -5L-6 -2L-3 -2L-5 0L-1 -1L1 -5Z',mane)
  shape('M1 -6L0 -9L2 -7L4 -9L4 -6Q6 -6 6 -4L8 -1Q8 1 5 1L2 -2Q0 -2 1 -6Z','#a6af8b')
  shape('M1 -6L-1 -7L1 -7L5 -6L3 -5L2 -4Z',mane,.3)
  oval(g,6.5,-.5,1.7,1.4,dark,ink,.4)
  disc(7,-.9,.45,ink)
  line(4,-1,5.7,.5,ink,.85)
  for(let i=0;i<3;i++)line(4.3+i*.5,-.85+i*.4,4.2+i*.5,-.4+i*.4,bone,.29)
  for(const [x,y,r] of [[5.6,-4,.49],[3.1,-3.9,.85]]){
    oval(g,x,y,r+.45,r+.42,ink)
    glow(g,x,y,aim?4:2.7,'#ff0015ff')
    disc(x,y,r,'#ff1024');disc(x+.15,y-.1,r*.42,'#ffdbab')
  }
  if(run||aim)line(3,-3.9,run?-2:1,-3.9,'#ff142b9c',.38)
  g.restore();g.restore()
}
