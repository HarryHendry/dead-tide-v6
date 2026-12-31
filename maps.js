// Only the selected environment is loaded. Each trial has its own local best.
const mapTrials={
  '?trial=jungle':{key:'Jungle',name:'Jungle Ruins',place:'RUINS',hour:'05:42 AM',area:'temple clearing',air:jungleAir},
  '?trial=desert':{key:'Desert',name:'Dustfall Canyon',place:'CANYON',hour:'04:16 PM',area:'abandoned mine',air:desertAir},
  '?trial=urban':{key:'Urban',name:'Blackout City',place:'CITY',hour:'08:47 PM',area:'city crossroads',air:urbanAir}
}
let activeMap=typeof location!=='undefined'?mapTrials[location.search]:null
let scoreKey=activeMap?'deadTide'+activeMap.key+'Best':'deadTideBest'
let mapArt=null
const mapMenuEnabled=typeof document!=='undefined'&&!!document.querySelector?.('#mapMenu')&&
  (!location.search.startsWith('?trial=')||!!activeMap)
function setupMaps(){
  const cards=[...$('mapMenu').querySelectorAll('[data-map]')]
  function select(key){
    if(state!=='intro')return
    activeMap=mapTrials['?trial='+key]||null
    scoreKey=activeMap?'deadTide'+activeMap.key+'Best':'deadTideBest'
    best=0
    try{best=+localStorage[scoreKey]||0}catch{}
    record()
    for(const card of cards)card.setAttribute('aria-pressed',String(card.dataset.map===key))
    const name=activeMap?.name||'North Pier'
    document.title='Dead Tide · '+name
    $('hint').textContent=name.toUpperCase()+'  //  V84'
    $('eyebrow').textContent=name.toUpperCase()+'  /  '+(activeMap?.hour||'03:17 AM')
    $('desc').textContent='Survive 10 boss waves and a 150-second Mega Swarm.'
    $('start').textContent='START RUN'
    $('start').disabled=!!activeMap
    mapArt=null
    if(!activeMap){scene();return}
    const image=mapArt=new Image()
    $('start').textContent='LOADING…'
    image.onload=()=>{
      if(mapArt!==image)return
      scene()
      $('start').disabled=false
      $('start').textContent='START RUN'
    }
    image.onerror=()=>{
      if(mapArt!==image)return
      $('desc').textContent='Map failed to load. Select it again to retry.'
      $('start').textContent='UNAVAILABLE'
    }
    image.src=key+'.webp'
  }
  function menu(){
    state='intro';p=null;keys={};joy=null;clock=0
    soundtrack.refresh()
    $('changeMap').hidden=$('pause').hidden=$('hud').hidden=true
    $('mark').textContent='✦ DEAD TIDE ARCADE'
    $('mapMenu').hidden=$('panel').hidden=$('runFooter').hidden=$('mark').hidden=false
    $('panel').classList.add('selecting')
    $('title').innerHTML='DEAD<br><em>TIDE</em>'
    $('help').textContent='WASD / arrows or drag to move · Auto-fire'
    select(activeMap?.key.toLowerCase()||'pier')
  }
  for(const card of cards)card.onclick=()=>select(card.dataset.map)
  $('changeMap').onclick=()=>{
    if(state==='pause'&&!$('changeMap').dataset.confirm){
      $('changeMap').dataset.confirm='yes'
      $('changeMap').textContent='END RUN & CHANGE MAP'
      return
    }
    menu()
  }
  menu()
}
function mapScene(intro){
  bg.width=c.width;bg.height=c.height
  b.setTransform(c.width/W,0,0,c.height/H,0,0)
  b.fillStyle='#102c26';b.fillRect(0,0,W,H)
  if(!mapArt?.naturalWidth)return
  b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high'
  if(intro){
    // Place the map focal point behind the right half of the title screen.
    const w=Math.max(W*1.48,H*mapArt.naturalWidth/mapArt.naturalHeight)
    const h=w*mapArt.naturalHeight/mapArt.naturalWidth
    b.drawImage(mapArt,W*.712-w*.5,0,w,h)
    const shade=b.createLinearGradient(0,0,W,0)
    const tint={Desert:'#27110c',Urban:'#061329',Jungle:'#021b1a'}[activeMap.key]
    shade.addColorStop(0,tint+'fc');shade.addColorStop(.31,tint+'df')
    shade.addColorStop(.68,'#04171524');shade.addColorStop(1,'#04171533')
    b.fillStyle=shade;b.fillRect(0,0,W,H)
  }else{
    b.drawImage(mapArt,0,0,W,H)
    b.fillStyle={Jungle:'#0e251e2a',Desert:'#411a0d36',Urban:'#08102312'}[activeMap.key];b.fillRect(0,0,W,H)
  }
}
function jungleAir(time){
  g.save()
  // Drifting pollen and leaves sit underneath every gameplay sprite.
  for(let i=0;i<46;i++){
    const x=((i*.6180339+time*.005)%1)*W+Math.sin(i*36+time*.7)*8
    const y=((i*.3767+time*.009)%1)*H
    const blink=(1+Math.sin(i*3.4+time*1.9))*.5
    g.globalAlpha=blink*.7
    disc(x,y,.45+blink*.38,'#fffab6')
    g.globalAlpha=blink*.105;disc(x,y,2.3,'#edff79')
  }
  for(let i=0;i<7;i++){
    const a=time*(1+i*.05)+i*5
    const x=(i*.137+.02)*W+14*Math.sin(a),y=((i*.312+time*.056)%1)*(H+20)-10
    g.save();g.translate(x,y);g.rotate(.58*Math.sin(a*2)+.6)
    g.scale(1,Math.cos(a*2.3))
    g.globalAlpha=.62;oval(g,0,0,3,1.1,i%2?'#d79741':'#92bc43')
    g.restore()
  }
  for(let i=0;i<4;i++){
    const a=time*(.9+i*.04)+i*2.4
    const x=W*(i%2?.91:.09)+Math.cos(a)*14
    const y=H*(i<2?.32:.75)+12*Math.sin(a*1.4)
    g.save();g.translate(x,y);g.rotate(.6*Math.cos(a));g.globalAlpha=.91
    const wing=.4+1.8*Math.abs(Math.sin(a*11))
    for(const side of [-1,1]){
      oval(g,side*wing,-1,wing,1.7,'#46cee0','#102735',.45)
      oval(g,side*wing*.8,1,wing*.7,1.1,'#3085ae','#102735',.35)
    }
    g.restore()
  }
  g.restore()
}
function desertAir(time){
  g.save()
  // Low, wind-driven streaks of sand beneath the action.
  for(let i=0;i<48;i++){
    const phase=i*73.52+time*1.25
    const x=(i*.319*W+time*(22+i%7*4))%(W+45)-28
    const y=H*((i*.618)%1)+Math.sin(phase)*1.8
    g.globalAlpha=(.55+.45*Math.cos(phase))*.35
    line(x,y,x+2+i%9,y-.6,'#ffefb2',.6)
  }
  for(let i=0;i<3;i++){
    const x=((time*48+i*W*.47)%(W+180))-90
    const y=H*(.23+.3*i)+5*Math.sin(time+i)
    g.save();g.translate(x,y);g.scale(1,.11);g.globalAlpha=.15
    glow(g,0,0,86,'#ffecb9cc');g.restore()
  }
  g.restore()
}
function urbanAir(time){
  g.save()
  for(let i=0;i<85;i++){
    const x=((i*.5139+time*-.085)%1+1)%1*W
    const y=(i*.7863+time*(.96+i%5*.07))%1*H
    g.globalAlpha=.08+.046*(i%5)
    line(x,y,x-1.5,y+5+i%4,'#b9e6ff',.44)
  }
  for(let i=0;i<13;i++){
    const k=(time*1.4+i*.459)%1
    g.globalAlpha=.32*(1-k)
    oval(g,W*(.08+.84*((i*.631)%1)),H*(.1+.8*((i*.323)%1)),4*k,1.5*k,null,'#afd5ef',.48)
  }
  g.restore()
}
