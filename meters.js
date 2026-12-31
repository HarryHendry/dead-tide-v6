// Prefer a fixed side. Move only when a gauge would cover a character or another gauge.
function gaugePosition(x,y,above,avoid,other){
  const offsets=above?[-18,18]:[20,-23]
  const candidates=[[0,offsets[0]],[0,offsets[1]],[38,0],[-38,0],[0,36],[0,-38]]
  let best,minimum=Infinity
  for(const [dx,dy] of candidates){
    const cx=clamp(x+dx,24,W-24), cy=clamp(y+dy,10,H-10)
    const overlaps=(a,w,h)=>a && Math.abs(cx-a.x)<w && Math.abs(cy-a.y)<h
    let cost=0
    if(Math.abs(cx-x)<34 && Math.abs(cy-y)<16)cost+=10
    if(overlaps(avoid,34,18))cost+=5
    if(overlaps(other,46,17))cost+=12
    if(cy<42 || cy>H-24)cost+=1
    if(cost<minimum){minimum=cost;best={x:cx,y:cy}}
    if(!cost)break
  }
  return best
}

function drawGauge(center,text,fraction,colour){
  g.save()
  g.translate(center.x,center.y)
  g.fillStyle='#111625ee'
  g.beginPath()
  g.roundRect(-22,-7.5,44,15,3)
  g.fill()
  g.font='bold 8px monospace'
  g.textAlign='center'
  g.fillStyle='#fff9ed'
  g.fillText(text,0,1.5,40)
  g.fillStyle='#484356'
  g.fillRect(-19,3.5,38,2.5)
  g.fillStyle=fraction<=.2?'#ff854f':colour
  g.fillRect(-19,3.5,38*fraction,2.5)
  g.restore()
}

function drawEquipmentMeters(){
  const flying=drone.units.filter(u=>u.state==='flying')
  const air=flying.length?{x:flying[0].x,y:flying[0].y-flying[0].altitude}:null
  let ammo
  if(p.cowboy){
    const rounds=p.cowboy.capacity-p.cowboy.fired
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,Math.floor(rounds/2)+' | '+Math.ceil(rounds/2),rounds/p.cowboy.capacity,'#5ee6fe')
  }
  if(!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.scotsman&&!p.cowboy&&p.weapon===pistol){
    ammo=gaugePosition(p.x,p.y,false,air)
    const loading=pistol.reloadAt>0
    drawGauge(ammo,loading?'RELOAD':pistol.ammo+' / '+pistol.capacity,loading?pistol.progress():pistol.ammo/pistol.capacity,loading?'#ffd377':'#e2c184')
  }
  if(!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.scotsman&&!p.cowboy&&p.weapon===lmg){
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,'LMG '+lmg.ammo,lmg.ammo/lmg.capacity,'#e2c184')
  }
  if(!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.scotsman&&!p.cowboy&&(p.weapon===rifle||p.weapon===ak47)){
    const gun=p.weapon
    ammo=gaugePosition(p.x,p.y,false,air)
    const loading=gun.reloadAt>0
    const label=loading?'RELOAD':(gun===ak47?'AK ':'')+gun.ammo+' +'+gun.spares+(gun===ak47?'':' MAG')
    drawGauge(ammo,label,loading?gun.progress():gun.ammo/gun.capacity,loading?'#ffd377':gun===ak47?'#ff9d48':'#e2c184')
  }
  if(!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.scotsman&&!p.cowboy&&p.weapon===sniper){
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,'.50 '+sniper.ammo,sniper.ammo/sniper.capacity,'#e2c184')
  }
  if(!p.hammer&&!p.ninja&&!p.brawler&&!p.blacktie&&!p.scotsman&&!p.cowboy&&p.weapon?.heavy){
    const w=p.weapon
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,(w===minigun?'MINI ':'SHELLS ')+w.ammo,w.ammo/w.capacity,'#e2c184')
  }
  if(p.weapon===bow&&!p.ninja&&!p.brawler&&!p.hammer&&!p.blacktie&&!p.scotsman&&!p.cowboy){
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,'BOW '+bow.ammo+' / 3',bow.ammo/3,'#7df5e6')
  }
  if(p.laser){
    ammo=gaugePosition(p.x,p.y,false,air)
    drawGauge(ammo,'LASER',p.laser.end?(p.laser.end-t)/.95:1,'#69f4d7')
  }
  if(flying.length>1){
    for(const u of flying){
      const x=u.x-9,y=u.y-u.altitude-12
      const charge=clamp((u.until-t)/u.duration,0,1)
      box(x-1,y-1,20,4,'#101724')
      box(x,y,18*charge,2,charge<.2?'#ff9558':'#65f1e2')
    }
  }else if(air){
    const drone=flying[0]
    const battery=clamp((drone.until-t)/drone.duration,0,1)
    drawGauge(gaugePosition(air.x,air.y,true,p,ammo),Math.ceil(battery*100)+'%',battery,'#65f1e2')
  }
}
