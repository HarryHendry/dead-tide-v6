// Each armour level has its own silhouette.
const armourStages=[
  {rank:1,name:'Basic armour'},
  {rank:2,name:'Tactical helmet'},
  {rank:3,name:'Flak jacket'},
  {rank:4,name:'Advanced marine armour'},
  {rank:5,name:'Battle armour'}
]
const armourPractice=typeof testScenario!=='undefined'&&testScenario.hash==='#armour'
function armourStage(rank){
  for(let i=armourStages.length-1;i>0;i--)if(rank>=armourStages[i].rank)return i
  return 0
}
function drawArmourBody(stage){
  if(stage<2)return drawVest(3)
  const marine=stage===3,battle=stage===4
  const plate=battle?'#35435e':marine?'#427d87':'#837055'
  const light=battle?'#eaeee9':marine?'#94d7cf':'#e4c38c'
  const lamp=battle?'#ff703d':marine?'#61ffed':'#544733'
  path(g,'M-7 -3L0 -5L7 -3L6 7L3 9H-4L-7 7Z',plate,ink,1.2)
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    if(battle){
      path(g,'M4 -2L8 -6L12 -4L13 2L11 5L6 4Z',plate,ink,1)
      path(g,'M6 -2L8 -5L11 -3L12 0L7 1Z',light,ink,.65)
      line(9,2.2,11.5,1.6,lamp,1.2)
    }else{
      path(g,'M4 -2L8 -3L10 0L9 4L5 4Z',plate,ink,1)
      line(7,-1,8.7,.1,light,1)
      if(marine)line(7,1,9,2,'#f2b54f',1.3)
    }
    if(stage===2){
      path(g,'M.5 2H5V7H.5Z','#5d5143',ink,.65)
      line(1,3,4.4,3,light,1)
      disc(2.8,4.4,.45,light)
    }else{
      path(g,'M0 3L6 0L5 5L0 7Z',light,ink,.8)
      line(.6,5,4,3.6,lamp,1)
      line(1,8,4,7,ink,.9)
    }
    g.restore()
  }
}
function drawArmourHead(stage){
  if(stage===1||stage===2){
    const flak=stage===2
    path(g,'M-7 1L-7 -3Q-6 -9 0 -9Q7 -9 7 -2L8 -1L7 0L-3 -1L-5 2Z',flak?'#827154':'#454e41',ink,1)
    path(g,'M-6 -4Q-3 -9 2 -8L-2 -6L-4 -3Z',flak?'#cbac78':'#84916c')
    line(-5,-2,6,-2,ink,1.3)
    path(g,'M-7 -2H-4V3H-7Z','#343940',ink,.8)
    if(flak){
      path(g,'M-3 -2H6L5 1L2 2H-2Z','#4f3730',ink,.85)
      line(-2,-1,5,-1,'#ffac49',1.1)
      line(-6,3,-2,4,ink,1.2)
    }else path(g,'M0 -5H3V-2H0Z','#929785',ink,.75)
    return
  }
  const battle=stage===4
  const shell=battle?'#d1d9da':'#478893',rim=battle?'#65748b':'#284656'
  path(g,'M-7 2L-7 -5L-3 -9H4L7 -5V3L4 6H-3Z',shell,ink,1.1)
  path(g,'M-6 -4L-3 -8H3L5 -6H-1L-4 -3Z',battle?'#ffffff':'#95ded2')
  path(g,'M-7 -2L-3 -4L7 -3L6 2L2 4L-4 2Z','#111c29',ink,.8)
  if(battle){
    path(g,'M-5 -8L-3 -10L0 -5L-1 -3ZM5 -9L7 -8L4 -4H2Z',rim,ink,.65)
    path(g,'M-4 -2L1 -.5L6 -2L5 0L1 2L-3 0Z','#ff5123')
    line(-2,-1,1,.1,'#fff2ac',.8);line(1,.1,5,-1,'#fff2ac',.8)
    path(g,'M-4 2L0 3L2 3L6 1L4 6H-2Z',rim,ink,.8)
    for(let i=-1;i<4;i+=2)line(i,4,i,5,ink,.8)
    path(g,'M-8 -4L-5 -2L-4 3L-7 2Z',rim,ink,.8)
    line(-7,-2,-6,1,'#ff703d',1)
  }else{
    line(-4,-1,5,-1,'#60ffea',1.6)
    path(g,'M-6 0L-2 2L0 5L-3 5ZM6 1L3 3L2 5L5 4Z',rim,ink,.6)
    line(-6,-4,-7,-10,ink,1.1);disc(-7,-10,.8,'#ffbc52')
    disc(-6,0,2,ink);disc(-6,0,1.2,'#fcb14f')
  }
}
