// One entry per distinct combat behaviour, including the injured crawler form.
const roster=[
  ['Walker','Horde','1 HP','Slow and relentless. Keep moving to stop a crowd closing in.'],
  ['Runner','Horde','1 HP','Red jacket. Appears after 10 seconds and closes the gap quickly.'],
  ['Heavy','Horde','3 HP','Hard hat and work coat. Line up a piercing shot or aim for a critical hit.'],
  ['Crawler','Injured form','1 HP','Explosions can take out a zombie’s legs. Watch for its one-arm lunge.'],
  ['Gunner','Horde · Rounds 4–11','3 HP','Steel helmet stops one headshot. It tracks you and fires about every four seconds. Keep moving.'],
  ['Hellhound','Horde · Rounds 4–11','1 HP','A fast, infected dog. Dodge sideways when it crouches to leap. Packs grow in later rounds.'],
  ['Mega Swarm','Round 11','Survive 2 minutes 30 seconds','No boss. Expect a final rush in the last 30 seconds.'],
  ['Triple Zomboss','Bosses · Round 1','240 HP each','Three staggered charges. Step sideways when a boss leans back.'],
  ['The Butcher','Boss · Round 2','900 HP','Sidestep the chained hook. If he pulls you in, sprint away before his cleaver lands.'],
  ['Plague Carrier','Boss · Round 3','800 HP','Avoid green pools. Dodge toxic volleys and back away when he swells.'],
  ['Grenadier','Boss · Round 4','480 armour · 180 HP','Throws two grenades at once. Change direction after each throw. Throws faster after losing his armour.'],
  ['Twin Zomcrocs','Bosses · Round 5','840 HP each','Sidestep the jaws. Back away when they coil for a tail sweep.'],
  ['Kongrot','Boss · Round 6','1,100 HP','An undead gorilla. Dodge his leap, ground slam and flying debris. At half health he goes into a rage.'],
  ['Juggernaut','Boss · Round 7','400 armour · 1,000 HP','Dodge the sweeping minigun. Your bullets do double damage while it cools.'],
  ['Leviathan','Boss · Round 8','1,600 HP','Only the jaws hurt. The body blocks your escape. Glowing joints take double bullet damage. Break individual plates to shorten the body.'],
  ['Twin Horselords','Bosses · Round 9','400 HP each','Two undead knights. Each mount charges three times. Sidestep each dash and fire as they recover.'],
  ['Necromancer','Boss · Round 10','1,500 HP','Sidestep his scythe after a teleport. Kill the glowing zombies to break his shield. At half health he attacks faster.']
]
function openRoster(){
  const grid=$('entries')
  grid.replaceChildren()
  for(const [name,kind,hp,tip] of roster){
    const entry=document.createElement('article')
    entry.innerHTML='<small>'+kind+'</small><h3>'+name+'</h3><b>'+hp+'</b><p>'+tip+'</p>'
    grid.append(entry)
  }
  $('guide').showModal()
}
