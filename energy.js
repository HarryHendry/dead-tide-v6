function drawEnergyDrink(a){
  g.save();pickupBase(a)
  g.rotate(.28)
  path(g,'M-4 -7H4L5 -5V5L4 7H-4L-5 5V-5Z','#dc2c44',ink,1)
  line(-3,-6,3,-6,'#fff1dd',1.6)
  line(-3,6,3,6,'#ccdbe4',1.4)
  line(-3,-4,-3,4,'#ff8173',1)
  path(g,'M1 -4L-2 1H0L-1 5L3 -1H1L3 -4Z','#fff9df')
  g.restore()
}
function drawSpeedStreaks(){
  if(!(p.energyUntil>t)||p.hammer||p.ninja||!p.running)return
  g.save();g.translate(p.x,p.y);g.rotate(p.runAngle)
  for(let i=-1;i<=1;i++){
    const tail=13+((t*75+4*i)%10)
    line(-tail,i*4,-8,i*4,'#ff7666aa',1.8)
    line(-tail+2,i*4,-9,i*4,'#fff2b8',.65)
  }
  g.restore()
}
