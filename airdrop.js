// Use simulation time so the canopy and token spawns freeze in every menu.
const tokenCost=10, descent=2.6
class AirSupplies{
  constructor(previous){
    this.count=previous?.count||0
    this.next=5
    this.coins=[]
    this.crates=[]
    // Re-deliver paid crates if the arena resets before collection.
    for(const crate of previous?.crates||[])this.dispatch()
  }
  location(){
    let best,score=-Infinity
    for(let i=0;i<10;i++){
      const a=supplyPosition(true)
      let gap=dist(a,p)-25
      for(const list of [this.coins,this.crates])for(const b of list)gap=Math.min(gap,dist(a,b))
      if(gap>score){best=a;score=gap}
      if(gap>34)break
    }
    return best
  }
  dispatch(){
    this.crates.push({...this.location(),land:t+descent})
  }
  update(){
    if(t>=this.next){
      if(this.coins.length<6)this.coins.push(this.location())
      this.next=t+5
    }
    if(p.inferno||p.scotsman||p.brawler||p.hammer||p.ninja||p.blacktie||p.cowboy)return false
    for(let i=this.coins.length-1;i>=0;i--){
      const coin=this.coins[i]
      if(dist(coin,p)>16)continue
      this.coins.splice(i,1)
      burst(coin,'#ffcc51')
      if(++this.count===tokenCost){
        this.count=0
        this.dispatch()
      }
    }
    const index=this.crates.findIndex(a=>a.land<=t&&dist(a,p)<=18)
    if(index<0)return false
    this.crates.splice(index,1)
    show('airdrop')
    return true
  }
  draw(){
    for(const coin of this.coins){
      g.save();pickupBase(coin)
      g.scale(.76+.24*Math.cos(4*clock+coin.x),1)
      disc(0,1,7,'#4a2c16')
      disc(0,0,6.5,'#ffcf54')
      disc(0,0,5.3,'#ae5a19')
      path(g,'M0 -4L1.25 -1.4L4 -1L2 1L2.5 3.6L0 2.2L-2.5 3.6L-2 1L-4 -1L-1.25 -1.4Z','#ffe893')
      g.restore()
    }
    for(const crate of this.crates)drawDelivery(crate)
  }
}
function drawCanopy(){
    for(const x of [-23,-9,9,23])line(x,-32,Math.sign(x)*8,-6,'#fff4d5',.8)
    path(g,'M-24 -31C-23 -59 23 -59 24 -31Q16 -36 9 -31Q0 -36 -9 -31Q-16 -36 -24 -31Z','#ed6835',ink,1.4)
    for(const side of [-1,1]){
      g.save();g.scale(side,1)
      path(g,'M2 -51Q10 -45 9 -31Q13 -34 17 -33Q16 -47 2 -51Z','#fff0ce')
      g.restore()
    }
}
function drawDelivery(a){
  const left=clamp((a.land-t)/descent,0,1)
  g.save();g.translate(a.x,a.y)
  oval(g,0,7,14,4,'#1c141b88')
  if(left){
    oval(g,0,2,15,7,'#eab34d33','#ffe195',1)
    g.translate(10*Math.sin(left*9)*left,-left*(a.y+18))
    g.rotate(.14*Math.sin(left*10))
    drawCanopy()
  }else{
    glow(g,0,0,23+3*Math.sin(5*t),'#ffce55bb')
    const y=-15+Math.sin(t*5)*2
    line(-4,y-3,0,y,'#fff2af',2);line(4,y-3,0,y,'#fff2af',2)
  }
  path(g,'M-11 -7H11V8H-11Z','#7c663e',ink,1.4)
  path(g,'M-12 -9H12V-4H-12Z','#eaa144',ink,1.3)
  for(const x of [-7,7])line(x,-8,x,7,'#333a37',2.5)
  path(g,'M0 -3L4 1L0 5L-4 1Z','#ffdf78',ink,.8)
  g.restore()
}
