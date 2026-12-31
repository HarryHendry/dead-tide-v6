// Share magazine handling with the M16. Only automatic shots build spread.
const akPractice=typeof testScenario!=='undefined'&&testScenario.search==='?practice=ak47'
const akSound=effectSound('ak47.wav',.47)
const ak47={
  ...rifle,damage:3,reloadTime:1.15,interval:.1,
  deviation(){
    const limit=Math.min(1,this.burst/6)*Math.PI/45
    return (2*rand()-1)*limit
  },
  report(){
    akSound.play(.96+rand()*.08)
    this.burst=Math.min(this.burst+1,6)
  }
}
function akMagazine(x,y,tilt){
  g.save();g.translate(x,y);g.rotate(tilt)
  path(g,'M-2.6 0H2Q2 5 8 8L5 12Q-2.6 8 -2.6 0Z','#303543',ink,1.1)
  path(g,'M-1 2Q0 7 5 10M1 2Q2 6 6 8.5',null,'#8d979e',.75)
  line(5,12,8.5,8,ink,1.4);g.restore()
}
function akBody(){
  path(g,'M-3 -2L8 -1V1L-3 5Z M9 0H13L11 6H7Z','#a04c23',ink,1)
  line(-2,-1,6,-.5,'#ffbd65',.9);line(-3,-2,-3,5,ink,1.6)
  line(24,0,38,0,ink,2.2)
  line(35,-1,35,-4,ink,1.3);line(32,0,35,-4,ink,1)
  path(g,'M19 -3H28L31 0',null,ink,1.55)
  path(g,'M7 -2Q9 -4 12 -4H19V2H7Z','#343a43',ink,1)
  line(9,-2.7,17,-2.7,'#a6b3be',.85)
  line(11,0,17,-1,'#161c22',1.2)
  path(g,'M19 -3H27L29 0L27 2H19Z','#c06328',ink,.9)
  line(20,-2,26,-2,'#ffbd68',1)
  for(let x=21;x<27;x+=2)line(x,-.5,x+.7,-.5,ink,.8)
}
function drawAKPickup(a){
  g.save();pickupBase(a)
  glow(g,0,0,18,'#ffb64b88')
  g.rotate(-.42);g.scale(.62,.73);g.translate(-17,-1)
  akMagazine(16,0,0);akBody()
  g.restore()
}
