function effectSound(url,level){ return {
  bytes:fetch(url).then(r=>r.arrayBuffer()).catch(console.warn),
  init(){
    if(this.bus || !ac)return
    this.bus=ac.createGain()
    this.bus.connect(ac.destination)
    this.volume()
    this.bytes.then(data=>data && ac.decodeAudioData(data))
      .then(buffer=>this.buffer=buffer).catch(console.warn)
  },
  volume(){if(this.bus)this.bus.gain.value=muted?0:level},
  play(rate=1){
    if(muted || !this.buffer)return
    const source=ac.createBufferSource()
    source.buffer=this.buffer
    source.playbackRate.value=rate
    source.connect(this.bus)
    source.start()
  }
}}
const grenadeSound=effectSound('blast.wav',.76)
const empSound=effectSound('emp.wav',.65)
