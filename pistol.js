// Keep weapon tuning separate from the survivor and enemy stats.
const startingPistol=Object.freeze({damage:1,speed:310})
function pistolRound(shooter,angle,weapon){
  return {x:shooter.x,y:shooter.y,u:weapon.speed*Math.cos(angle),
          v:weapon.speed*Math.sin(angle),damage:weapon.damage,born:t}
}
function drawStandardRound(a){
  if(t-a.born<(a.tracer?35/lmg.speed:17/pistol.speed))return
  const color=a.tower?'#b8ffe0':a.drone?'#ffd89d':a.tracer?'#ff9848':'#ffce6a'
  line(a.x,a.y,a.x-a.u*.025,a.y-a.v*.025,color,a.tracer?2:1.5)
  disc(a.x,a.y,1.2,'#fffec8')
}
const pistol = {
  ...startingPistol, interval: .46, boostedInterval: .15,
  capacity:17, ammo:17, reloadAt:0, reloadTime:1.2,
  reset(){
    this.ammo=this.capacity
    this.reloadAt=0
  },
  update(){
    if(this.reloadAt && t>=this.reloadAt)this.reset()
  },
  progress(){
    return clamp(1-(this.reloadAt-t)/this.duration,0,1)
  },
  fire(player, target) {
    if(this.reloadAt)return Math.max(0,this.reloadAt-t)
    const angle = Math.atan2(target.y-player.y, target.x-player.x)
    player.a = angle
    player.firedAt = t
    shots.push({...pistolRound(player,angle,this),grip:player.mods?.grip||0})
    playPistol()
    if(--this.ammo===0){
      this.duration=this.reloadTime*(1-(player.stats?.reload||0)/100)
      this.reloadAt=t+this.duration
      reloadSound.play()
      return this.duration
    }
    return boost > 0 ? this.boostedInterval : this.interval
  }
}

// Fetch before the first gesture. Reuse a single decoded sample for overlapping tails.
let shotBuffer, shotBus, sampleReady
const sample = fetch('pistol.wav').then(r => {
  if (!r.ok) throw Error('Pistol audio unavailable')
  return r.arrayBuffer()
}).catch(console.warn)

function initPistolAudio() {
  if (!ac || shotBus) return
  shotBus = ac.createGain()
  shotBus.connect(ac.destination)
  setPistolVolume()
  sampleReady = sample.then(bytes => bytes && ac.decodeAudioData(bytes))
        .then(buffer => shotBuffer = buffer).catch(console.warn)
}

function setPistolVolume() {
  if (shotBus) shotBus.gain.value = muted ? 0 : .46
}

function playPistol() {
  if (muted || !shotBus) return
  const play = () => {
    if (!shotBuffer || muted || state !== 'play') return
    const voice = ac.createBufferSource()
    voice.buffer = shotBuffer
    voice.playbackRate.value = .97 + Math.random()*.06
    voice.connect(shotBus)
    voice.start()
  }
  if (shotBuffer) play()
  else if (t < .05) sampleReady.then(() => { if (t < .10) play() })
}

// Mirror the grip on left-facing shots so the sights stay above the barrel.
function drawPistol(hero) {
  const age = t - hero.firedAt
  const kick = Math.max(0, 1-age/.135)**2
  const slide = Math.max(0, 1-age/.065)
  const facing = Math.cos(hero.a) < 0 ? -1 : 1
  const skin = hero.gunner?'#b6c395':'#efb282'
  g.save()
  g.translate(hero.x, hero.y)
  g.rotate(hero.a)
  g.scale(1,facing)
  const loading=!hero.gunner&&!hero.formal&&pistol.reloadAt&&age>.09
  const phase=loading?pistol.progress():0
  const reach=Math.sin(phase*Math.PI)
  g.translate(-1.7*kick-3*reach,0)
  g.rotate(-.65*reach)
  g.rotate(-.15*kick)
  // Sleeves converge on a two-handed grip.
  for (const side of [-1,1]) {
    line(3,side*3.3,8,2+side,ink,4.3)
    line(3,side*3.3,8,2+side,hero.gunner?(side<0?'#495244':'#7e8466'):hero.formal?'#343c4d':side<0?'#c96424':'#ff9d36',2.5)
  }
  path(g,'M9 0L13 0L12 4L8 5Z','#32313a',ink,1)
  if(loading){
    // Drop the spent magazine, then bring a fresh one up to the grip.
    const offset=phase<.44?phase*24:(1-phase)*17
    const x=phase<.44?10-phase*7:10
    line(x,3+offset,x-1,7+offset,ink,3.3)
    line(x,3+offset,x-1,7+offset,'#99a6af',1.5)
  }
  oval(g,9.4-2*reach,2.7+8*reach,2.15,1.75,skin,ink,.8)
  oval(g,11,1.2,1.7,1.1,skin,ink,.7)
  line(8.6,2.7,10,2.6,hero.gunner?'#873126':'#a45834',.55)
  // Fixed barrel, reciprocating steel slide and front sight.
  line(13,-.45,17.6,-.45,ink,2.1)
  g.save()
  g.translate(-2*slide,0)
  path(g,'M8 -2L17.4 -2L17.4 .8L12.8 .8L12 0L8 0Z','#515f70',ink,.95)
  line(8.6,-1.55,16.8,-1.55,'#d2e0e0',.65)
  line(16,-2,16,-2.6,ink,1)
  line(10,-.9,9.7,-.2,ink,.6)
  g.restore()
  if (age < .048) {
    glow(g,19,0,10,'#ffad36ac')
    path(g,'M17.8 0L21 -3L20 -1L26 0L20 1L21 3Z','#ffbf4b')
    line(18,0,22,0,'#fffadb',1.5)
  }
  g.restore()
}
