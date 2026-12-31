// Alternate opposite lanes, sweeping both revolvers through a full circle.
const revolverSound=effectSound('revolver.wav',.61)
const cowboyPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#cowboy'
class CowboyPunk{
  constructor(){
    this.start=t
    this.next=t+.4
    this.capacity=p.gear.cowboy
    this.fired=0
    this.hands=[{angle:0,at:-1},{angle:PI,at:-1}]
    p.running=false
    slashSound.play(1.22)
  }
  aim(desired){
    let best=Infinity,angle=desired
    for(const z of enemies){
      if(!visibleZombie(z))continue
      const a=Math.atan2(z.y-p.y,z.x-p.x)
      const gap=Math.abs(Math.atan2(Math.sin(a-desired),Math.cos(a-desired)))
      if(gap<best){best=gap;angle=a}
    }
    return angle
  }
  update(){
    if(t<this.next)return
    if(this.fired===this.capacity){
      p.cowboy=null;p.firedAt=-1;cd=.18
      return
    }
    const side=this.fired%2
    const desired=side*PI+Math.floor(this.fired/2)*PI/6
    const angle=this.aim(desired)
    const hand=this.hands[side]
    hand.angle=angle;hand.at=t
    shots.push({piercing:true,western:true,power:this,x:p.x,y:p.y,dx:Math.cos(angle),dy:Math.sin(angle),born:t})
    this.fired++
    revolverSound.play(side ? .90 : .96)
    this.next+=this.fired===this.capacity?.42:.145
  }
}

function stetson(){
  path(g,'M-12 -2Q-10 6 0 5Q11 6 12 -2Q7 1 0 0Q-7 1 -12 -2Z','#643723',ink,1.2)
  path(g,'M-8 1L-6 -7Q-5 -9 -2 -7Q0 -6 3 -8Q6 -9 7 -4L8 1Q1 4 -8 1Z','#9e542e',ink,1.1)
  path(g,'M-6 -6Q-2 -3 5 -6L2 -3H-4Z','#542d22')
  path(g,'M-8 -2Q0 0 8 -2V1Q0 3 -8 1Z','#211e2a')
  line(-6,.1,5,.1,'#1feeff',.9)
  disc(0,.5,1.7,'#ffbb54')
  path(g,'M-11 0Q0 5 11 0Q6 5 0 4Q-7 5 -11 0Z','#ce8141',ink,.65)
}
function cowboyPickup(a){
  g.save();pickupBase(a)
  if(p.showcase){
    const h=-15+2*Math.sin(5*t)
    glow(g,0,0,21,'#ffb83f9a')
    line(-4,h-3,0,h,'#fff5c3',2);line(4,h-3,0,h,'#fff5c3',2)
  }
  g.rotate(-.19);g.scale(.85,.85);stetson();g.restore()
}
function revolver(hand,side,draw){
  const age=t-hand.at,kick=Math.max(0,1-age/.12)**2
  g.save()
  g.rotate((1-draw)*(side?2.05:1.09)+draw*hand.angle)
  g.scale(1,Math.cos(hand.angle)<0?-1:1)
  g.translate(-kick*3,0);g.rotate(-kick*.22)
  line(3,1,13,0,ink,5.7);line(4,1,13,0,'#535263',3.5)
  line(6,0,10,0,'#65f4ff',1.2)
  g.translate(7+6*draw,0)
  path(g,'M-2 5L0 0L-1 -4H14V0H4L2 2L1 6Z','#252631',ink,1)
  box(4,-3.6,10,2.1,'#b9cad4');box(11,-5,1.5,1.5,'#ff6843')
  box(6,-1.6,6,.8,'#37eaff')
  oval(g,2,-1.4,3.1,3,'#797e88',ink,.85)
  for(const y of [-3,-1,.8])line(.5,y,3.4,y,'#202332',.85)
  disc(0,2.5,2.2,ink);disc(0,2.5,1.4,'#dd8439')
  if(age<.084){
    glow(g,15,-2,13,'#ff8a28ec')
    path(g,'M14 -2L21 -7L19 -3L30 -2L19 0L21 4Z','#ffac32')
    line(14,-2,23,-2,'#fff9d2',2)
  }
  g.restore()
}
function drawCowboy(suit){
  const age=t-suit.start,draw=clamp((age-.13)/.2,0,1)
  g.save();g.translate(p.x,p.y)
  oval(g,0,6,13,5,'#120f1e80')
  if(age<.4)glow(g,0,0,30,'#4af4ff88')
  for(const side of [-1,1]){
    g.save();g.scale(side,1)
    path(g,'M1 0L7 -3L12 11L5 8L2 10Z','#452a30',ink,1)
    line(7,4,10,9,'#ff8340',1)
    g.restore()
  }
  path(g,'M-8 0L-6 -5H6L8 0L6 8H-6Z','#292538',ink,1.2)
  for(const x of [-4,4])line(x,1,0,6,'#48daea',1.3)
  box(-6,6,12,2,ink);box(-2,6,4,2,'#ffbc53')
  for(let i=0;i<2;i++)revolver(suit.hands[i],i,draw)
  oval(g,0,-4,7,6,'#382e3c',ink,1)
  path(g,'M-7 -5L0 -4L7 -5L5 -2L0 -1L-5 -2Z','#24ebff',ink,.7)
  glow(g,3,-3,6,'#2fcaff99')
  path(g,'M-7 -1L0 1L7 -1L5 3L-1 5Z','#c43c28',ink,.7)
  g.translate(0,-10-9*(1-clamp(age/.14,0,1)));stetson()
  g.restore()
}
