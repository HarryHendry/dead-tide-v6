// One table supplies both the card text and gameplay values. Levels are one-based.
const traits={
  athlete:['Athlete','M5 21l6-6-2-5 5-4 3 5h5M3 12l3-6 5-2M11 15l6 2 2 5M17 3a1 1 0 1 0 2 0a1 1 0 1 0-2 0'],
  radio:['Supply Radio','M5 8h14v14H5zM8 8V1M9 12h6M9 16h6M14 2q4 0 4 3M15 5h.1'],
  headshot:['Headshot Master','M12 3a9 9 0 1 0 .01 0M12 0v7m0 10v7M0 12h7m10 0h7M11 12h2']
}
const inventory={
  heal:['Medkit',[2,3,4,5,6],'HP restored'],
  energy:['Energy drink',[8,12,16,20,24],'seconds of sprint'],
  boost:['Rapid fire',[6,10,14,18,22],'seconds of rapid fire'],
  grenade:['Grenade',[55,70,72,74,75],'lethal radius • danger radius stays 75'],
  scotsman:['The Scotsman',[10,12,14,16,18],'claymore swings'],
  vest:['Basic armour',[5,6,7,8,9],'armour points'],
  emp:['EMP',[5,8,10,12,14],'seconds frozen'],
  bind:['Bind Grenade',[3,4,5,6,7],'seconds of magnetic pull'],
  flash:['Flashbang',[5,8,10,12,14],'seconds blinded'],
  bow:['Explosive Bow',[68,78,88,98,108],'arrow link distance'],
  minigun:['Minigun',[200,250,300,350,400],'rounds'],
  shotgun:['Combat Shotgun',[8,10,12,14,16],'shells'],
  lmg:['Light machine gun',[100,200,250,300,350],'rounds'],
  ak47:['AK-47',[3,4,5,6,7],'magazines of 30'],
  rifle:['M16',[3,4,5,6,7],'magazines of 30'],
  inferno:['Inferno',[150,160,170,180,190],'flame reach • 5 seconds'],
  laser:['Laser Gun',[56,66,76,86,96],'beam width'],
  sniper:['Sniper rifle',[10,15,20,25,30],'piercing rounds'],
  tower:['Defence Tower',[100,125,150,175,200],'turret rounds'],
  drone:['Attack drone',[15,25,30,35,40],'seconds of battery'],
  printer:['3D Printer Box',[0,1,2,3,4],'bonus tokens on activation'],
  gloves:['Energy Gloves',[35,36,37,38,40],'% solo boss damage • extra charge up to 45%'],
  toxella:['Toxella',[4,5,6,7,8],'seconds of acid rain'],
  cloud:['The Dark Cloud',[0,1,2,3,4],'bonus tokens per clear'],
  brawler:['Brawler Suit',[78,88,98,108,118],'punch radius'],
  ninja:['Ninja suit',[10,15,20,25,30],'strikes'],
  cowboy:['Cowboy Punk',[12,14,16,18,20],'piercing rounds'],
  blacktie:['Black Tie suit',[6,7,8,9,10],'stops • 3 headshots each'],
  hammer:['Mega hammer',[0,15,20,25,30],'% drop chance per kill']
}
const parts={
  barrel:['Barrel','M2 9h18v6H2zM6 9v6M18 8v8M22 10v4',n=>'+'+n*.5+' damage and +'+n*10+'% bullet speed.'],
  magazine:['Magazine','M5 3h12l2 18H7zM7 17h11M10 7h2m-2 4h2',n=>(17+4*n)+' rounds and '+n*10+'% shorter pistol reloads.'],
  ammo:['Bullet type','M9 4l3-3 3 3v17H9zM9 10h6M8 21h8',n=>['Heavy','Hardened','Reinforced','High-impact'][n-1]+' rounds · +'+n+' damage.'],
  grip:['Grip','M6 3h14l-5 17H3zM7 15l8-6m-6 8 5-4M8 10l5-4',n=>'+'+n*10+' percentage points to pistol headshot chance.'],
  frame:['Lightweight frame','M3 21L17 7M7 17Q4 4 21 3Q20 20 7 17M12 12h6',n=>'Move '+n*5+'% faster with the pistol equipped.']
}
const upgrades={...traits,...inventory,...parts}
function tunePistol(){
  const rank=k=>level(k)-1
  p.mods={grip:rank('grip')*10,speed:rank('frame')*5}
  pistol.damage=1+rank('barrel')*.5+rank('ammo')
  pistol.speed=310*(1+rank('barrel')*.1)
  pistol.capacity=17+4*rank('magazine')
  pistol.reloadTime=1.2*(1-rank('magazine')*.1)
}

const level=(key)=>p?.levels?.[key]||1
const maxLevel=key=>inventory[key]?.[1].length??5
const eligible=pool=>Object.keys(pool).filter(key=>level(key)<maxLevel(key))
function chestRoll(pool=inventory){
  const choices=eligible(pool)
  return shuffle(choices).slice(0,3)
}
function traitStats(key,n){
  if(key==='athlete')return {hp:5+(n-1)*.5,speed:[0,15,20,25,30][n-1],dodge:[0,10,15,20,25][n-1]}
  if(key==='radio')return {extra:[0,6,9,12,15][n-1]}
  return {reload:[0,10,20,30,40][n-1],crit:[0,25,35,45,55][n-1]}
}
function upgradeInfo(key,n){
  if(parts[key])return parts[key][2](n-1)
  if(inventory[key]){
    const [,values,unit]=inventory[key]
    return values[n-2]+' → '+values[n-1]+(key==='hammer'?'':' ')+unit
  }
  const v=traitStats(key,n)
  if(key==='athlete')return v.hp+' max HP · +'+v.speed+'% speed · '+v.dodge+'% dodge'
  if(key==='radio')return v.extra+' bonus drops per round, including '+v.extra/3+' rare weapons.'
  return v.crit+'% critical chance · '+v.reload+'% shorter pistol and rifle reloads.'
}
function tuneGear(){
  tunePistol()
  p.gear=Object.fromEntries(Object.entries(inventory).map(([k,row])=>[k,row[1][level(k)-1]]))
  p.stats=Object.assign({},...Object.keys(traits).map(k=>traitStats(k,level(k))))
  p.maxHP=p.stats.hp
  bow.link=p.gear.bow
  minigun.capacity=p.gear.minigun
  shotgun.capacity=p.gear.shotgun
  lmg.capacity=p.gear.lmg
  rifle.magazines=p.gear.rifle
  ak47.magazines=p.gear.ak47
  sniper.capacity=p.gear.sniper
  drone.duration=p.gear.drone
  emp.duration=p.gear.emp
  grenade.lethalRadius=p.gear.grenade
}
function scheduleRadio(count){
  if(!count)return
  let rare=[],support=[]
  const span=Math.max(0,roundSeconds(p.round)-t-5)
  for(let i=0;i<count;i++){
    if(!rare.length)rare=shuffle([...rareItems])
    if(!support.length)support=shuffle(['emp','flash','vest','bind'])
    const kind=i%3===1?rare.pop():support.pop()
    loot.bonus.push({at:t+Math.min(16,span*.1)+i*span*.9/count,kind})
  }
  loot.bonus.sort((a,b)=>a.at-b.at)
}
function promote(key){
  if(level(key)>=maxLevel(key))return
  const previousCapacity=pistol.capacity
  const old=p.gear[key],before=p.stats
  p.levels[key]=level(key)+1
  tuneGear()
  if(key==='magazine'&&!pistol.reloadAt)pistol.ammo+=pistol.capacity-previousCapacity
  const gain=inventory[key]?p.gear[key]-old:0
  if(key==='athlete')p.hp+=p.maxHP-before.hp
  if(key==='radio')scheduleRadio(p.stats.extra-before.extra)
  if(key==='tower')for(const unit of p.towers){
    if(unit.ammo>0){unit.ammo+=gain;unit.capacity+=gain}
  }
  if(key==='vest'&&p.armour)p.armour+=gain
  if(key==='energy'&&p.energyUntil>t)p.energyUntil+=gain
  if(key==='boost'&&boost>0)boost+=gain
  if(key==='drone')for(const u of drone.units){
    if(u.state==='flying'&&u.until>t){u.until+=gain;u.duration+=gain}
  }
  if(key==='emp'&&emp.active)emp.until+=gain
  if(key==='ak47'&&p.weapon===ak47)ak47.spares+=gain
  if(key==='rifle'&&p.weapon===rifle)rifle.spares+=gain
  if(key==='minigun'&&p.weapon===minigun)minigun.ammo+=gain
  if(key==='shotgun'&&p.weapon===shotgun)shotgun.ammo+=gain
  if(key==='lmg'&&p.weapon===lmg)lmg.ammo+=gain
  if(key==='sniper'&&p.weapon===sniper)sniper.ammo+=gain
}
function beginRound(trait,item,carry=null,part=null,demoIndex=0){
  const round=carry?carry.round+1:trait?2:1
  const levels={...carry?.levels}
  for(const key of [trait,item,part])if(key)levels[key]=Math.min(maxLevel(key),(levels[key]||1)+1)
  arena()
  p={round,levels,binds:[],bindHeld:0,towers:[],x:W/2,y:H/2,armour:0,a:0,firedAt:-1,weapon:pistol}
  enemies=[];shots=[];fx=[];drops=[]
  if(round===1)kills=0
  t=cd=spawn=boost=inv=0
  tuneGear()
  p.hp=p.maxHP
  for(const system of [loot,drone,grenade,emp,bow,minigun,shotgun,lmg,rifle,ak47,sniper,pistol])system.reset()
  p.air=new AirSupplies(carry?.air)
  if((horsePractice||crocPractice||bossTrial)&&!carry){
    p.round=bossTrial||(crocPractice?5:9)
    t=RUN_SECONDS
    p.air.next=t+5
    loot.refill(90)
    while(loot.next<t){loot.order.shift();loot.next+=loot.interval}
    loot.nextAK=266
    loot.nextBow=242
    loot.nextHeavy=156
    loot.nextBind=198;loot.medical=126;loot.drink=144;loot.nextLaser=128
    startBoss(true)
  }
  if(dronePractice)p.showcase=new DroneDemo()
  else if(armourPractice)p.showcase=new ArmourDemo(0)
  else if(cowboyPractice)p.showcase=new PickupShowcase('cowboy')
  else if(bowPractice)p.showcase=new PickupShowcase('bow')
  else if(gunPractice)p.showcase=new PickupShowcase(heavyGuns[demoIndex])
  else if(legendaryPractice)p.showcase=new PickupShowcase(legendaryItems[demoIndex])
  else if(cloudPractice||laserPractice||brawlerPractice||printerPractice)p.showcase=new PickupShowcase(printerPractice?'printer':brawlerPractice?'brawler':laserPractice?'laser':'cloud')
  if(round>1){
    if(item)loot.bonus=[{at:7,kind:item}]
    scheduleRadio(p.stats.extra)
  }
}
function supplyChoices(){
  const cards=chestRoll({...traits,...inventory})
  const available=eligible(parts)
  if(available.length&&rand()<.3){
    const part=available[Math.floor(rand()*available.length)]
    cards[Math.floor(rand()*cards.length)]=part
  }
  return cards
}
function chooseUpgrade(step){
  const bench=step==='workbench'
  const options=bench?eligible(parts):step==='airdrop'?supplyChoices():step==='chest'?chestRoll():eligible(traits)
  const finish=key=>{
    $('choices').hidden=true
    beginRound(p.pick,p.gearPick,p,key)
    show('play')
  }
  if(!options.length){
    if(step==='airdrop')return show('play')
    if(step==='traits')return show('chest')
    if(step==='chest')return show('workbench')
    return finish()
  }
  const copy={
    traits:['01 / 03   •   ROUND '+p.round+' CLEARED','Choose a trait','Pick a permanent upgrade for this run. You’ll start the next round at full health.'],
    chest:['02 / 03   •   EQUIPMENT','Supply chest','Choose one item. It drops 7 seconds into the next round.'],
    airdrop:['10 TOKENS   •   DELIVERY RECEIVED','Supply drop','Choose one upgrade for the rest of this run. The clock is paused.'],
    workbench:['03 / 03   •   SIDEARM','Pistol workbench','Choose one part to upgrade and start round '+(p.round+1)+'.'],
  }
  for(const id of ['panel','pause','hud','runFooter'])$(id).hidden=true
  $('choices').hidden=false
  const [phase,title,details]=copy[step]
  $('phase').textContent=phase
  $('heading').textContent=title
  $('details').textContent=details
  $('cards').className=bench?'workbench':''
  $('cards').replaceChildren()
  for(const key of options){
    const n=level(key)
    const card=document.createElement('button')
    card.value=key
    const icon=(parts[key]||traits[key])?.[1]||'M2 9h20v12H2zM2 9V6l3-3h14l3 3v3M2 13h8m4 0h8M10 11h4v5h-4z'
    const tag=(traits[key]?'TRAIT':parts[key]?'PISTOL':'GEAR')+' · LV '+n+' → '+(n+1)
    const name=key==='vest'?armourStages[armourStage(n+1)].name:upgrades[key][0]
    const info=upgradeInfo(key,n+1)
    card.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon+'"/></svg><small>'+tag+'</small><strong>'+name+'</strong><span>'+info+'</span>'
    card.onclick=()=>{
      if(state!==step)return
      if(step==='traits'){p.pick=key;show('chest');return}
      if(step==='chest'){p.gearPick=key;show('workbench');return}
      if(step==='workbench')return finish(key)
      $('choices').hidden=true
      promote(key)
      show('play')
    }
    $('cards').append(card)
  }
  $('choices').scrollTop=0
  $('heading').focus()
}
