// The soundstage surrounds the western set. Each bank of equipment is
// authored facing downstage (+Z) and then rotated into its own quadrant.
function makeStudio() {
  const pi=Math.PI, half=pi/2, solids=[], room=mesh(), rigs=mesh()
  const black='#17172b', steel='#697593', silver='#a0b5cd', dark='#2d2e4f'
  const yellow='!#ffbf38', white='!#fffde0', red='!#ff334e', blue='!#35e6ff', pink='!#ff46bd'
  const plane=(m,x,y,z,w,h,c)=>m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
  const tile=(m,x,y,z,w,d,c)=>m.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c)
  const marks={
    S:[31,16,16,31,1,1,31],T:[31,4,4,4,4,4,4],A:[14,17,17,31,17,17,17],
    G:[15,16,16,23,17,17,15],E:[31,16,16,30,16,16,31],0:[14,17,17,17,17,17,14],
    1:[4,12,4,4,4,4,14],2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],
    4:[2,6,10,18,31,2,2],O:[14,17,17,17,17,17,14],N:[17,25,25,21,19,19,17],
    I:[31,4,4,4,4,4,31],R:[30,17,17,30,20,18,17],K:[17,18,20,24,20,18,17],
    C:[15,16,16,16,16,16,15],U:[17,17,17,17,17,17,14],L:[16,16,16,16,16,16,31],
    V:[17,17,17,17,17,10,4],F:[31,16,16,30,16,16,16],X:[17,17,10,4,10,17,17]
  }
  function letters(m,text,x,y,z,h,c) {
    const p=h/7, ox=x-(text.length*6-2)*p/2
    for(let i=0;i<text.length;i++){
      if(text[i]===' ')continue
      marks[text[i]].forEach((row,j)=>{
        for(let a=0;a<5;a++){
          if(row&(16>>a)){
            let b=a
            while(b<4&&(row&(16>>(b+1))))b++
            plane(m,ox+(i*6+(a+b)/2)*p,y+(3-j)*p,z,(b-a+1.02)*p,1.025*p,c)
            a=b
          }
        }
      })
    }
  }
  function bars(m,x,y,z,w,h){
    const colors=['!#f3fded','!#fbe621','!#16e3f6','!#45d447','!#e347ef','!#f02055','!#4039e4']
    for(let i=0;i<7;i++)plane(m,x+w*(i-3)/7,y+h*.07,z,w/7,h*.86,colors[i])
    plane(m,x-w*.28,y-h*.43,z,w*.16,h*.14,white)
    plane(m,x+w*.18,y-h*.43,z,w*.22,h*.14,dark)
  }
  function stripes(m,x,y,z,w,h,n,color=yellow){
    plane(m,x,y,z,w,h,black)
    for(let i=0;i<n;i++) {
      const a=x-w*.5+w*i/n,b=a+w*.48/n,s=w*.5/n
      m.quad([a,y-h*.5,z+.008],[b,y-h*.5,z+.008],[b+s,y+h*.5,z+.008],[a+s,y+h*.5,z+.008],color)
    }
  }
  function splash(m,x,z,w,d,color){
    for(let i=0;i<12;i++){
      const corner=j=>[x+w*Math.cos(j*pi/6),-.012,z+d*Math.sin(j*pi/6)]
      if(typeof soft!=='undefined'&&soft)m.tri([x,-.012,z],corner(i),corner(i+1),color)
      else m.tri([x,-.012,z],corner(i),corner(i+1),color,'!#41405a','!#41405a')
    }
  }
  // A cable run is a thin continuous strip on the floor.
  function cable(m,x,z,l,amp,phase){
    let last
    for(let i=0;i<=30;i++){
      const q=[x+l*(i/30-.5),.004,z+amp*Math.sin(i*.31+phase)+.36*Math.cos(i*.58)]
      const other=[q[0],.004,q[2]+.079]
      if(last)m.quad(last[0],q,other,last[1],black)
      last=[q,other]
    }
  }
  const camera=mesh(), lamp=mesh(), trunk=mesh(), consoleRack=mesh(), slate=mesh()
  for(const m of [lamp,camera]){
    const h=m===lamp?2.87:1.58
    m.cyl(0,h*.5,0,.049,.049,h,silver,6)
    for(let i=0;i<3;i++){
      const leg=mesh()
      leg.box(0,.502,.39,.102,1.341,.113,steel,-.608)
      // Legs on the dolly base fan out from the support column.
      leg.box(0,-.065,.772,.21,.161,.24,black)
      m.add(leg,0,.155,0,i*2*pi/3)
    }
    m.cyl(0,1.22,0,.12,.12,.212,black,7)
    m.cyl(0,h,0,.15,.15,.21,steel,7)
  }
  camera.box(0,1.98,0,.8,.71,1.4,black)
  camera.box(0,1.93,0,.853,.372,1.24,steel)
  camera.cyl(0,2.05,.82,.243,.258,.435,black,9,half)
  camera.cyl(0,2.05,1.079,.41,.226,.34,dark,9,half)
  camera.cyl(0,2.05,1.254,.328,.328,.025,black,9,half)
  camera.cyl(0,2.05,1.28,.183,.186,.033,'!#3450bd',9,half)
  camera.cyl(-.065,2.13,1.3,.052,.052,.015,blue,7,half)
  camera.box(.273,2.28,.734,.155,.09,.08,red)
  camera.box(0,2.10,-.867,.73,.454,.4,dark)
  bars(camera,0,2.1,-1.074,.624,.377)
  for(const k of [-1,1]){
    camera.cyl(0,2.618,k*.464,.449,.449,.613,black,11,0,0,half)
    for(const j of [-1,1]){
      camera.cyl(.311*j,2.618,k*.464,.369,.369,.022,steel,11,0,0,half)
      camera.cyl(.34*j,2.618,k*.464,.105,.105,.061,black,7,0,0,half)
      for(let i=0;i<5;i++){
        const a=i*2*pi/5
        camera.cyl(.328*j,2.618+.246*Math.sin(a),k*.464+.246*Math.cos(a),.073,.073,.028,dark,5,0,0,half)
      }
    }
  }
  const can=mesh()
  can.cyl(0,0,0,.42,.36,.98,dark,9,half)
  can.cyl(0,0,.36,.524,.405,.22,steel,9,half)
  can.cyl(0,0,.486,.434,.434,.033,'!#ffe597',9,half)
  can.cyl(0,0,.512,.374,.374,.042,white,9,half)
  for(const k of [-1,1]){
    can.box(0,k*.606,.65,.88,.052,.6,black,-.6*k)
    can.box(k*.586,0,.65,.052,.743,.607,black,0,k*.535)
    lamp.box(.52*k,3.13,0,.046,.676,.104,silver)
  }
  lamp.box(0,2.846,0,1.083,.079,.13,silver)
  lamp.add(can,0,3.41,0,0,.375)
  trunk.box(0,.532,0,1.635,.976,1.074,dark)
  trunk.box(0,.575,0,1.662,.684,1.085,'#262541')
  for(const i of [-1,1]){
    trunk.box(0,.543+i*.42,0,1.682,.058,1.102,silver)
    for(const j of [-1,1]){
      trunk.box(.785*i,.535,.518*j,.081,.905,.084,steel)
      trunk.box(i*.46,.812,.555*j,.115,.19,.043,silver)
    }
  }
  trunk.box(0,.674,0,1.679,.053,1.101,steel)
  plane(trunk,0,.453,.548,.309,.172,'#f0dbb7')
  consoleRack.add(trunk,0,0,0)
  consoleRack.box(0,1.36,0,1.167,.628,.924,black)
  for(let j=0;j<3;j++){
    plane(consoleRack,0,1.151+.21*j,.47,1.063,.163,dark)
    for(let i=0;i<5;i++)plane(consoleRack,-.413+i*.189,1.154+.21*j,.479,.113,.053,i===j?red:blue)
  }
  consoleRack.box(0,2.14,-.102,1.65,1.02,.45,black)
  bars(consoleRack,0,2.14,.131,1.498,.866)
  // A giant hinged production slate with chalk divisions.
  slate.box(0,1.35,0,4.02,2.63,.19,black)
  stripes(slate,0,2.428,.102,4,.426,7,white)
  const hinge=mesh()
  hinge.box(0,0,0,4,.449,.196,black)
  stripes(hinge,0,0,.102,4,.429,7,white)
  slate.add(hinge,-.067,3.463,0,0,0,.304)
  slate.cyl(-1.834,2.656,.122,.138,.138,.126,silver,7,half)
  letters(slate,'TAKE 2',0,1.515,.122,.613,white)
  plane(slate,0,.962,.125,3.692,.051,white)
  plane(slate,0,.536,.125,.054,.849,white)
  plane(slate,-1,.644,.125,1.136,.09,silver)
  plane(slate,.923,.515,.125,1.391,.112,silver)

  // High catwalks and suspended arrays of practical lights.
  tile(room,0,-.015,0,56.1,56.1,'!#41405a')
  tile(room,0,13,0,56.1,56.1,'!#181832')
  for(let i=-2;i<=2;i++){
    const z=i*11.5
    for(let j of [-1,1])room.box(0,11.85+j*.425,z,56,.178,.186,steel)
    room.box(z,12.61,0,.38,.61,56,dark)
    for(let j=0;j<28;j++)room.box(-27+j*2,11.85,z,2.113,.085,.11,steel,0,0,j%2?.404:-.404)
    for(let j=-2;j<=2;j++){
      const x=j*10.5
      room.box(x,11.15,z,3.19,.45,1.274,black)
      tile(room,x,10.91,z,2.915,.951,i%2?white:'!#b1deff')
      if(Math.abs(z)>19||Math.abs(x)>19)room.add(can,x,10.46,z,Math.atan2(-x,-z),.645)
    }
  }
  function bank(i,color,glow){
    const m=mesh(), yaw=i*half,c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    function place(obj,x,z,angle,w,d,h,scale=1){
      m.add(obj,x,0,z,angle,0,0,scale)
      solids.push({x:c*x+s*z,z:c*z-s*x,w:scale*(c?w:d),d:scale*(c?d:w),h:h*scale})
      tile(m,x,.001,z,w*scale*1.11,d*scale*1.13,'!#25243e')
    }
    const wallX=(x,y,w,h,col,z=-27.91)=>plane(m,x,y,z,w,h,col)
    wallX(0,6.48,56.1,13.2,'#373961',-28)
    wallX(0,2.25,56,4.5,'#262540',-27.95)
    wallX(0,7.65,56,.175,color)
    wallX(0,7.32,56,.079,color)
    for(let j=-3;j<=3;j++){
      const x=j*8
      if(j)m.box(x,6.5,-27.807,.22,13,.303,steel)
      m.box(x,10.76,-27.691,4.6,.66,.353,black)
      wallX(x,10.76,4.138,.3,white,-27.5)
      wallX(x,10.76,.185,.325,black,-27.45)
    }
    for(let j=-1;j<=1;j++){
      splash(m,j*16.5,-24.2,5.5,3.75,glow)
      tile(m,j*14,.002,-18.72,9.94,.117,color)
    }
    cable(m,-11,-21.2,17,1.06,.946*i)
    cable(m,12,-23.6,14,1.45,1.27*i)
    // Identification signs and rolling soundproof doors.
    m.box(0,7.67,-27.33,13.22,2.797,.383,black)
    for(const k of [-1,1]){
      wallX(0,7.67+k*1.28,12.9,.073,color,-27.124)
      wallX(6.38*k,7.67,.069,2.53,color,-27.124)
      m.box(4.98*k,3.003,-27.441,.497,6.006,.636,black)
      for(let j=0;j<6;j++)wallX(4.98*k,.592+j*.933,.286,.552,yellow,-27.093)
      m.box(5.713*k,3.153,-27.51,.364,6.306,.38,steel)
    }
    letters(m,'STAGE 0'+(i+1),0,7.653,-27.089,1.647,color)
    wallX(0,3,9.7,6,'#484877',-27.72)
    for(let j=0;j<14;j++)wallX(0,.391+j*.42,9.5,.073,dark,-27.708)
    wallX(0,2.988,.126,6,black,-27.674)
    stripes(m,0,.38,-27.639,9.571,.44,16)
    m.box(0,4.989,-27.287,7.462,1.975,.57,black)
    wallX(0,4.989,7.213,1.755,red,-26.99)
    letters(m,'ON AIR',0,4.989,-26.961,1.181,white)
    // Ground-level hazard tape extends around the doors.
    tile(m,0,.001,-26.204,10.923,.564,black)
    for(let n=-9;n<9;n++){
      const a=n*.6
      m.quad([a,.003,-25.924],[a+.271,.003,-25.924],[a+.55,.003,-26.485],[a+.269,.003,-26.485],yellow)
    }
    const side=i%2?-1:1
    const gx=-side*14.22
    if(i<2){
      // Tensioned chroma cyclorama. The giant crosses are tracking markers.
      m.box(gx,4.126,-27.145,14.15,8.275,.238,'!#119d63')
      wallX(gx,4.049,13.681,7.943,'!#1bcc71',-27.014)
      for(const j of [-1,0,1])for(const k of [-1,1]){
        wallX(gx+j*5,4+k*2.344,.914,.155,'!#08754e',-26.971)
        wallX(gx+j*5,4+k*2.344,.155,.914,'!#08754e',-26.971)
      }
      tile(m,gx,-.009,-25.32,13.68,3.5,'!#16ae6e')
      for(const k of [-1,1])m.box(gx+7.079*k,4.242,-27.024,.182,8.484,.2,silver)
      m.box(gx,8.409,-27,14.436,.19,.19,silver)
    } else {
      m.box(gx,5.094,-27.27,13.38,7.997,.51,black)
      bars(m,gx,5.144,-26.98,12.527,7.29)
      m.box(gx,5.095,-26.91,6.411,2.133,.19,black)
      letters(m,'LIVE',gx,5.094,-26.789,1.475,white)
    }
    // Folded velvet curtain, fly rail and edge strips.
    const rx=14*side
    for(let j=-10;j<=10;j++)m.box(rx+j*.664,4.822,-27.392,.841,9.715,.691,j%2?'#ba235e':'#851958',0,j%2?.55:-.55)
    m.box(rx,9.706,-27.274,14.466,.486,1.084,black)
    for(const k of [-1,1])m.box(rx+k*6.916,4.755,-26.918,.143,9.376,.146,yellow)
    place(slate,rx-3.91*side,-25.37,-.158*side,5.073,1.032,4.414,1.214)
    place(camera,4.584*side,-20.629,-.931*side,1.423,1.427,2.918,1.061)
    place(lamp,-6.554*side,-21.733,.307*side,1.155,1.155,3.971)
    place(lamp,19.56*side,-23.63,-.563*side,1.155,1.155,3.971)
    place(consoleRack,-12.26*side,-20.416,.177*side,1.635,1.071,2.65)
    place(trunk,-14.071*side,-20.64,-.13*side,1.641,1.063,1.03)
    place(trunk,14.475*side,-22.615,.113,1.65,1.073,1.033)
    m.add(trunk,14.475*side,1.028,-22.615,-.06)
    solids[solids.length-1].h=2.04
    place(trunk,16.348*side,-22.826,-.23,1.65,1.073,1.033)
    if(i%2===0)place(camera,-19.75,-23.46,.684,1.532,1.467,2.97)
    rigs.add(m,0,0,0,yaw)
  }
  bank(0,yellow,'!#775063')
  bank(1,blue,'!#217b87')
  bank(2,pink,'!#793365')
  bank(3,'!#9a86ff','!#4f499d')
  function draw(t){room.draw();rigs.draw()}
  const runaway=mesh()
  runaway.add(camera,0,.14,0,0,0,0,.88)
  runaway.box(0,.179,0,1.55,.22,1.65,yellow)
  runaway.box(0,.30,0,1.5,.036,1.58,black)
  for(const i of [-1,1])for(const j of [-1,1]){
    runaway.cyl(i*.71,.17,j*.56,.17,.17,.22,black,8,0,0,half)
    runaway.cyl(i*.835,.17,j*.56,.092,.092,.025,steel,8,0,0,half)
  }
  return {draw,solids,runaway}
}
