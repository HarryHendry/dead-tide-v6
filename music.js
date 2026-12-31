// Retiming the recorded loop keeps the heartbeat tied to game time.
const soundtrack={
  enabled:true,
  volume:.48,
  rate(seconds,boss){
    return boss?1.65:.90+.70*Math.min(1,Math.max(0,seconds/roundSeconds(p?.round)))
  },
  sync(){
    const audio=$('pulse')
    if(!audio.play)return
    const next=this.rate(t,!!p?.boss)
    if(Math.abs(audio.playbackRate-next)>.005||t===0||p?.boss&&audio.playbackRate!==next)audio.playbackRate=next
  },
  refresh(){
    const audio=$('pulse')
    if(!audio.play)return
    if(state!=='play'||muted||!this.enabled){
      audio.pause()
      return
    }
    if(!this.connected){
      audio.preservesPitch=true
      audio.volume=this.volume
      if(ac?.createMediaElementSource){
        const gain=ac.createGain()
        gain.gain.value=this.volume
        ac.createMediaElementSource(audio).connect(gain).connect(ac.destination)
        audio.volume=1
        this.gain=gain
      }
      this.connected=true
    }
    if(this.player!==p){
      this.player=p
      audio.currentTime=0
    }
    this.sync()
    if(audio.paused)audio.play().catch(()=>{})
  }
}
