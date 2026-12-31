// Shuffle a finite set per run to avoid long rare-item droughts or streaks.
function shuffle(items){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
// One source for rescue selection, pickup exclusions and the practice playlist.
const legendaryItems=['printer','ninja','hammer','blacktie','brawler','cowboy','cloud','toxella','scotsman','gloves','inferno']
const rareItems=['sniper','rifle','ak47','lmg','drone','tower','laser','minigun','shotgun','bow']
// Roll once per opportunity. Earned items and showcase drops bypass this roll.
const loot={
  interval:5.65,
  chance:.98,
  rollsIn(){return rand()<this.chance},
  reset(){
    this.bonus=[]
    this.bindDemo=typeof bindPractice!=='undefined'&&bindPractice?5:Infinity
    this.nextAK=86
    this.nextBow=63.5
    this.nextBind=18.5
    this.heavyOrder=shuffle(['minigun','shotgun'])
    this.nextHeavy=37
    this.nextLaser=71.5+Math.floor(rand()*11)
    this.medical=16.3
    this.drink=24.6
    // Ten rare opportunities per 180-second supply cycle, including boss time.
    this.partners=shuffle(['drone','lmg'])
    this.extra=shuffle(['grenade','boost'])
    this.legendary=shuffle([...legendaryItems]).slice(0,2)
    this.rescueAt=4
    this.refill(0)
  },
  refill(start){
    const opening=start%180===0
    if(opening&&start>0){
      this.partners=shuffle(['drone','lmg'])
      this.extra=shuffle(['grenade','boost'])
    }
    // Keep the first flash visible early, then spread repeats.
    const opener=rand()<.5?'grenade':'boost'
    const first=shuffle([null,'flash',opener])
    const other=opener==='grenade'?'boost':'grenade'
    const middle=shuffle([other,this.extra.pop(),null,'vest'])
    const last=shuffle(['grenade','boost','grenade','boost',null,'emp'])
    this.order=[...first,...middle,...last]
    const slot=(base)=>base+Math.floor(rand()*3)
    this.order.splice(slot(opening?3:1),0,opening?'sniper':this.partners[0])
    // Both remaining rare weapons should land before the two-minute fight.
    this.order.splice(opening?slot(8):4,0,opening?'rifle':this.partners[1])
    // Add a tower after the rifle without moving the existing early pickups.
    if(opening)this.order.splice(11+Math.floor(rand()*5),0,'tower')
    this.next=start+4
    this.refillAt=start+90
  },
  place(a){
    // Count uncollected items across scheduled, radio, reward and hammer drops.
    const limit=a.kind==='heal'?3:a.kind==='vest'?2:Infinity
    if(limit!==Infinity&&drops.filter(d=>d.kind===a.kind).length>=limit)return
    if(a.kind==='brawler'){
      a.land=t+descent
      a.legendary=true
      a.x=clamp(a.x,40,W-40)
      a.y=clamp(a.y,75,H-35)
    }
    drops.push(a)
  },
  spawn(kind){
    if(!this.rollsIn())return
    const spot=supplyPosition(['bind','flash','sniper','tower','laser','minigun','shotgun','bow'].includes(kind))
    this.place({...spot,kind,heal:kind==='heal',vest:kind==='vest'})
  },
  hammerDrop(z,percent){
    if(rand()>=percent/100)return
    // Bonus rolls leave the scheduled queue untouched.
    // Legendary rescues stay tied to crowd pressure.
    const roll=Math.floor(rand()*(43+rareItems.length))
    let kind
    if(roll<11)kind='heal'
    else if(roll<15)kind='energy'
    else if(roll<22)kind='grenade'
    else if(roll<29)kind='boost'
    else if(roll<35)kind=roll<32?'energy':'boost'
    else if(roll<43)kind=['emp','vest','flash','bind'][Math.floor((roll-35)/2)]
    else kind=rareItems[roll-43]
    // Enemies can be just beyond the pier when the hammer lands.
    const x=clamp(z.x,24,W-24),y=clamp(z.y,32,H-30)
    this.place({x,y,kind,heal:kind==='heal',vest:kind==='vest'})
  },
  rescue(){
    if(!this.legendary.length||t<this.rescueAt||p.inferno||p.scotsman||p.toxella||p.brawler||p.ninja||p.blacktie||p.cowboy||p.hammer||(!p.boss&&enemies.length<12))return
    if(drops.some(a=>a.legendary))return
    const crowd=enemies.filter(z=>z.hp>0&&z.x>=0&&z.y>=0&&z.x<=W&&z.y<=H)
    if(!p.boss&&crowd.length<12)return
    // Pick the clearest reachable route around the player.
    let spot, best=-Infinity
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8
      const x=p.x+64*Math.cos(angle),y=p.y+64*Math.sin(angle)
      if(this.legendary.at(-1)==='brawler'&&(x<40||x>W-40||y<75||y>H-35))continue
      if(x<24||x>W-24||y<48||y>H-30)continue
      let score=80
      for(const z of crowd)score=Math.min(score,dist(z,{x,y}),dist(z,{x:(p.x+x)/2,y:(p.y+y)/2}))
      if(drops.some(a=>dist(a,{x,y})<25))score-=50
      if(score>best){best=score;spot={x,y}}
    }
    if(!spot)return
    const kind=this.legendary.pop()
    if(this.rollsIn())this.place({...spot,kind,legendary:true})
    this.rescueAt=t+25.6
  },
  update(){
    if(p.showcase)return
    this.rescue()
    if(t>=this.bindDemo&&!p.boss){
      const x=p.x<W/2?W*.68:W*.32,y=H*.5
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        enemies.push({x:x+86*Math.cos(a),y:y+83*Math.sin(a),speed:19,hp:3,big:i%6===0})
      }
      drops.unshift({x:p.x,y:p.y,kind:'bind'})
      this.bindDemo+=12
    }
    if(t>=this.nextAK){
      this.spawn('ak47')
      this.nextAK+=180
    }
    if(t>=this.nextBow){
      this.spawn('bow')
      this.nextBow+=184.5
    }
    if(t>=this.nextHeavy){
      this.spawn(this.heavyOrder.pop())
      if(this.heavyOrder.length)this.nextHeavy+=54.5
      else{
        this.heavyOrder=shuffle(['minigun','shotgun'])
        this.nextHeavy+=130
      }
    }
    if(t>=this.nextLaser){
      this.spawn('laser')
      this.nextLaser+=184.5
    }
    while(this.bonus?.length&&t>=this.bonus[0].at){
      const {kind}=this.bonus.shift()
      const spot=supplyPosition(true)
      this.place({...spot,kind,heal:kind==='heal',vest:kind==='vest',legendary:legendaryItems.includes(kind)})
    }
    if(t>=this.refillAt)this.refill(this.refillAt)
    if(t>=this.next && this.order.length){
      // Empty slots preserve the timings of later drops.
      const item=this.order.shift()
      if(item)this.spawn(item)
      this.next+=this.interval
    }
    if(t>=this.nextBind){
      this.spawn('bind')
      this.nextBind+=92.25
    }
    if(t>=this.drink){
      this.spawn('energy')
      this.drink+=41
    }
    if(t>=this.medical){
      this.spawn('heal')
      this.medical+=16.3
    }
  }
}
