// The canopy opens over the survivor. Acid travels up, then falls across the pier.
function canopy(x,y,size){
  g.save()
  g.translate(x,y);g.scale(size,size)
  path(g,'M1 -12V5Q1 10 -4 8Q-6 7 -5 5',null,ink,3.4)
  path(g,'M1 -12V5Q1 10 -4 8Q-6 7 -5 5',null,'#d5e8d5',1.55)
  path(g,'M-15 0Q-13 -12 0 -12Q13 -12 15 0Q11 -3 8 0Q0 -4 -8 0Q-11 -3 -15 0Z','#91f244',ink,1.25)
  path(g,'M-8 0Q-7 -9 0 -12Q7 -9 8 0Q0 -4 -8 0Z','#183e35',ink,.8)
  path(g,'M-12 -5Q-9 -10 -3 -10',null,'#edffae',1.1)
  path(g,'M0 -10Q-5 -4 0 -4Q5 -4 0 -10','#c2ff54')
  disc(0,-12,1.7,ink);disc(0,-12,.9,'#cfff55')
  g.restore()
}
function drawToxellaPickup(a){
  g.save();pickupBase(a)
  glow(g,0,0,24,'#bbff46cc')
  oval(g,0,7,12,3,null,'#ffe172',1)
  g.rotate(.25);canopy(0,0,.85)
  g.restore()
}
const rainSound=effectSound('rain.mp3',.35)
const sizzleSound=effectSound('sizzle.wav',.57)
class AcidRain{
  constructor(){
    this.start=t
    this.end=t+.55+p.gear.toxella
    p.acidPools??=[]

    this.nextSizzle=0
    this.struck=new Set()
  }
  silence(){
    this.rain?.stop();this.rain=null
    this.fry?.stop();this.fry=null
  }
  ambience(){
    if(!rainSound.buffer||this.rain||muted)return
    const source=ac.createBufferSource()
    const gain=ac.createGain()
    const left=this.end-t
    if(left<=0)return
    source.buffer=rainSound.buffer
    source.connect(gain);gain.connect(rainSound.bus)
    gain.gain.setValueAtTime(1,ac.currentTime+Math.max(0,left-.22))
    gain.gain.linearRampToValueAtTime(0,ac.currentTime+left)
    source.start(0,Math.max(0,t-this.start-.55),left)
    this.rain=source
  }
  sizzle(){
    if(t<this.nextSizzle||muted||!sizzleSound.buffer)return
    this.fry?.stop()
    const source=ac.createBufferSource()
    source.buffer=sizzleSound.buffer
    source.playbackRate.value=.9+Math.random()*.22
    source.connect(sizzleSound.bus)
    source.start()
    this.fry=source
    this.nextSizzle=t+.82
  }
  update(){
    if(t>=this.start+.55&&t<this.end){
      this.ambience()
      for(const z of enemies){
        if(z.hp<=0||this.struck.has(z))continue
        if(z.boss){
          this.struck.add(z)
          z.legendaryHit(this,Math.round((z.maxHp+(z.maxArmour||0))*.4))
          burst(z,'#c6ff50')
          this.sizzle()
          continue
        }
        this.sizzle()
        if(z.acidAt==null&&t<this.end){
          z.acidAt=t
          z.burnTime=2.5+(z.big?.55:0)+.4*Math.abs(Math.sin(z.x+z.y))
        }
      }
    }
    if(t>=this.end){this.silence();p.toxella=null}
  }
  draw(){
    const age=t-this.start
    g.save()
    if(age>.45){
      g.globalAlpha=clamp((age-.45)*4,0,1)*clamp((this.end-t)*3,0,1)
      box(0,0,W,H,'#7bc9341f')
      for(let i=0;i<Math.min(350,W*H/600);i++){
        const y=((age*365+((i*0.754877666)%1)*(H+14)+Math.sin(i*8)*27+H+14)%(H+14))-12,x=(((i*0.56984029)%1)*W+W-y*.18)%W
        line(x,y,x+2,y-10,i%3?'#aeff5e99':'#dcff95cc',.85)
        if(i%3===0)disc(x,y,1.1,'#e2ff95')
      }
    }
    g.restore()
    const x=p.x+3,y=p.y-11+Math.sin(age*6)
    if(age<.85){
      for(let i=-5;i<=5;i++){
        const h=clamp(age*2.4,0,1)*(y+5),dx=i*h*.042
        line(x,y-11,x+dx,y-11-h,'#94ed5b77',1.7)
        const f=(age*3+Math.abs(i)*.71)%1
        disc(x+dx*f,y-11-h*f,1.6,'#ddff6a')
      }
    }
    canopy(x,y,clamp(age*7,.2,1))
    const remaining=clamp((this.end-t)/(this.end-this.start),0,1)
    box(x-15,y-18,30,2,ink);box(x-15,y-18,30*remaining,2,'#bfff4e')
  }
}

// A dose keeps burning after the umbrella closes. Movement remains in the normal AI.
function updateBurns(){
  if(p.acidPools)p.acidPools=p.acidPools.filter(a=>t-a.at<1.6)
  for(const z of enemies){
    if(z.hp<=0||z.acidAt==null||t-z.acidAt<z.burnTime)continue
    ;(p.acidPools??=[]).push({x:z.x,y:z.y,at:t,r:z.big?14:10})
    z.hp=0
    kills++
    burst(z,'#c6ff50')
  }
}
function drawBurn(z){
  const age=t-z.acidAt,k=age/z.burnTime
  glow(g,z.x,z.y,10+7*k,'#bdff4980')
  for(let j=-2;j<=2;j++){
    const h=(age*1.7+j*.23+1)%1
    disc(z.x+j*2.6+Math.sin(age*9+j),z.y+5-h*(14+9*k),(.9+1.4*k)*(1-h*.8),j%2?'#dcff91':'#9dfe2b')
  }
}
function drawAcidPools(){
      for(const a of p.acidPools||[]){
        const k=(t-a.at)/1.6,r=a.r*(1+k*.35)
        oval(g,a.x,a.y+5,r,r*.37,'#335737a0','#a9f54b',.7)
        for(let j=0;j<5;j++){
          const h=(k*3+j*.37)%1
          disc(a.x+Math.sin(j*9)*r*.7,a.y+5-h*r,1.6*(1-h),'#dcff8d')
        }
      }
 }
