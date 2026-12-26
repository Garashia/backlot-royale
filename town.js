// The lot is a collection of hollow plywood fronts. Scale units are metres.
function makeTown() {
  const solids = [], blocks = mesh(), props = mesh(), pi = Math.PI
  let seed=31415
  const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const umber='#603333', ink='#382637', gold='#ffbd42', cream='#ffebae', wood='#bb6334'
  const solid=(x,z,w,d,h)=>solids.push({x,z,w,d,h})
  // Long graphic contact shadows towards the back of the set.
  function shade(x,z,w,d,h,round=false) {
    const a=Math.atan2(-.45,.6), c=Math.cos(a), s=Math.sin(a)
    if(round) {
      const stretch=.63*h, len=.5*w+.5*stretch
      let prev
      for(let i=0;i<=10;i++){
        const u=len*Math.cos(i*pi*.2)+.5*stretch, v=.53*d*Math.sin(i*pi*.2)
        const next=[x+c*u-s*v,.012,z+s*u+c*v]
        if(i) props.tri([x,.012,z],next,prev,'#bd6845')
        prev=next
      }
    } else {
      const l=x-w*.5,r=x+w*.5,f=z+d*.5,b=z-d*.5
      const pts=[[l,f],[r,f],[r+.46*h,f-.36*h],[r+.46*h,b-.36*h],[l+.46*h,b-.36*h],[l,b]]
      for(let i=0;i<6;i++){
        const p=pts[i],q=pts[(i+1)%6]
        props.tri([x,.009,z],[p[0],.009,p[1]],[q[0],.009,q[1]],'#ba6545')
      }
    }
  }
  function star(m,x,y,z,r,color,n=5) {
    const point=i=>[x+Math.sin(i*pi/n)*r*(i%2?.47:1),y+Math.cos(i*pi/n)*r*(i%2?.47:1),z]
    for(let i=0;i<2*n;i++)m.tri([x,y,z],point(i+1),point(i),color)
  }
  // Hand-lettered slab signs. Coordinates on a 6 x 8 grid, baseline at 0.
  const glyph={
    S:['67 68 08 04 64 60 00 01'], A:['00 28 48 60','12 52','00 20','40 60'],
    L:['08 00 60 62','08 28'], O:['18 58 67 61 50 10 01 07 18'],
    N:['00 08 60 68','00 10','58 68'], B:['00 08 58 67 65 54 04','54 63 61 50 00'],
    K:['08 00','15 68','04 14 60','08 18','48 68','40 60'],T:['06 08 68 66','38 30','10 50'],
    H:['08 00','68 60','04 64'], E:['68 08 00 60','04 54'],R:['00 08 58 67 65 54 04','24 60','50 60'],
    J:['28 68','58 51 40 10 01 02'],I:['18 58','38 30','10 50'],Y:['08 34 68','34 30','10 50']
  }
  function lettering(m,word,width,y,z) {
    const u=Math.min(width/(word.length*9.6-2),.082)
    for(let j=0;j<word.length;j++){
      const x=(j-(word.length-1)*.5)*9.6*u
      for(const path of glyph[word[j]]) {
        let last
        for(const pair of path.split(' ')) {
          const a=(+pair[0]-3)*u, b=(+pair[1]-4)*u
          if(last){
            const dx=a-last[0],dy=b-last[1]
            m.box(x+a-dx*.5,y+b-dy*.5,z,Math.hypot(dx,dy)+1.52*u,1.84*u,.065,cream,0,0,Math.atan2(dy,dx))
          }
          last=[a,b]
        }
      }
    }
  }
  // Each shop owns a slightly different silhouette and livery.
  function shop(x,z,ang,w,name,paint,light,banner,tall) {
    const m=mesh(), h=tall?4.63:2.74
    const box=(...args)=>m.box(...args)
    const face=1.1, floor=tall?2.47:2.31
    box(0,h*.5,-.28,w,h,2.76,paint)
    box(0,h-.05,-.3,w+.2,.16,3,umber)
    box(0,h+.29,1,w,.7,.25,paint)
    for(let i=0;i<h/.32;i++)box(0,i*.32+.1,1.108,w,.035,.022,light)
    for(const side of [-1,1]){
      const a=side*(w*.5-.08)
      box(a,h*.5,1.16,.17,h,.15,light)
      box(a,h*.5,-1.65,.23,h,.19,wood)
      box(side*(w*.5+.013),h*.59,-.28,.085,.19,2.8,umber)
      // Bare timber bracing visible behind the false fronts.
      box(side*(w*.5+.025),h*.45,-.28,.105,.14,Math.hypot(h*.8,2.75),wood,-Math.atan2(h*.8,2.75))
      box(side*w*.24,h*.5,-1.70,.15,h,.16,wood)
      box(side*w*.196,h*.47,-1.71,Math.hypot(w*.39,h*.82),.18,.12,wood,0,0,side*Math.atan2(h*.82,w*.39))
    }
    box(0,h*.5,-1.68,w-.24,h-.12,.06,'#86503d')
    box(0,h,-1.72,w,.2,.2,wood)
    box(0,.12,1.6,w+.18,.24,1.15,'#8d442c')
    box(0,.27,1.6,w+.28,.085,1.28,'#df904b')
    box(0,.093,2.29,2.02,.18,.32,wood)
    box(0,.18,2.3,2.04,.055,.34,'#e29a5b')
    const windowPane=(a,b,v,s)=>{
      box(a,b,1.164,v+.16,s+.18,.12,light)
      box(a,b,1.23,v,s,.065,ink)
      box(a,b+.2*s,1.268,v-.035,s*.42,.02,'#365569')
      box(a,b,1.291,.065,s,.055,wood)
      box(a,b,1.291,v,.06,.055,wood)
      box(a,b-s*.5-.07,1.22,v+.33,.115,.27,cream)
      if(name==='JAIL'){
        for(const k of [-1,1]) box(a+k*v*.25,b,1.30,.048,s,.07,ink)
      }
    }
    box(0,1.21,1.2,1.46,1.89,.16,light)
    box(0,1.20,1.3,1.24,1.79,.1,ink)
    for(const k of [-1,1]){
      box(.305*k,1.09,1.37,.56,1.06,.1,wood)
      box(.305*k,1.62,1.37,.56,.18,.1,'#df9142',0,0,-k*.21)
      for(let l=0;l<3;l++)box(.30*k,.81+l*.215,1.435,.42,.055,.025,umber)
      windowPane(k*(w*.25+.22),1.32,Math.min(w*.19,1.3),1.05)
      if(tall)windowPane(k*w*.322,3.56,1.06,1.3)
    }
    if(tall)windowPane(0,3.56,1.09,1.5)
    box(0,floor,1.67,w+.42,.18,1.46,umber)
    box(0,floor+.09,1.68,w+.44,.075,1.5,'#ec9750')
    box(0,floor-.047,2.38,w+.38,.136,.072,light)
    for(let j=0;j<4;j++){
      const a=(j-1.5)*(w-.25)/3
      box(a,(.27+floor)*.5,2.09,.155,floor-.27,.16,wood)
      box(a,floor-.31,2.09,.23,.09,.24,light)
      box(a,.38,2.09,.225,.3,.255,umber)
      box(a+(j<2?.165:-.165),floor-.23,2.09,.11,.65,.135,wood,0,0,j<2?-.73:.73)
    }
    if(tall){
      const top=floor+.91
      box(0,top,2.23,w+.19,.12,.17,light)
      box(0,floor+.25,2.23,w+.1,.11,.11,light)
      for(let j=0;j<=18;j++)box((j/18-.5)*w,floor+.56,2.23,j%6?.065:.145,.82,.09,j%6?light:wood)
      for(const k of [-1,1])box(k*w*.5,top,1.7,.105,.12,1.15,light)
    }
    const signH=h+.39, bw=w-.18, by=signH+1.04
    // Tiered cornice, raised lettering and enamel stars.
    box(0,signH+.33,1.15,bw*.68,1.15,.22,paint)
    box(0,by-.12,1.15,bw*.68,.14,.29,light)
    if(name==='SALOON'||name==='BANK'){
      box(0,by+.056,1.17,bw*.35,.35,.20,paint)
      box(0,by+.26,1.2,bw*.38,.13,.28,light)
      star(m,0,by+.07,1.37,.223,gold)
    }
    box(0,signH,1.30,w+.10,1.29,.19,umber)
    box(0,signH,1.416,bw,1.16,.095,gold)
    box(0,signH,1.482,bw-.115,1.05,.09,banner)
    box(0,signH+.66,1.37,w+.30,.12,.39,light)
    box(0,signH-.65,1.34,w+.14,.105,.39,light)
    lettering(m,name,bw-1.18,signH,1.56)
    for(const k of [-1,1])star(m,k*(bw*.5-.37),signH,1.566,.228,gold)
    blocks.add(m,x,0,z,ang)
    const side=Math.abs(Math.sin(ang))>.75, wd=side?3.87:w, dp=side?w:3.87
    solid(x+.20*Math.sin(ang),z+.20*Math.cos(ang),wd,dp,h+.9)
    shade(x,z,wd,dp,h-.72)
  }
  shop(6.65,-3.3,-.085,6.38,'SALOON','#d27b37','#ffcc71','#b32924',true)
  shop(12.12,-5.7,-.13,3.86,'STORE','#277578','#f2b856','#1b4451',false)
  shop(-7.85,-3.6,.09,5.65,'BANK','#177984','#7ed8bb','#153c4e',true)
  shop(-11.1,8.4,pi*.5,4.72,'JAIL','#ad4931','#fda955','#762937',false)
  shop(10.6,9.8,-pi*.5,5.15,'HOTEL','#883b35','#ffb255','#166464',true)
  shop(-7.3,-11.2,pi,4.2,'STORE','#896a4e','#e7a759','#a23026',false)

  const crate=mesh(), cask=mesh()
  crate.box(0,.51,0,1,.99,1,'#b96a37')
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      crate.box(.45*k,.51,.45*j,.14,1.01,.14,'#763821')
      crate.box(0,.51+.434*k,.51*j,1.045,.132,.075,'#eaa456')
      crate.box(.51*j,.51+.434*k,0,.075,.132,1.045,'#f4af57')
    }
    crate.box(0,.51,k*.508,1.15,.133,.062,'#ffbd66',0,0,.74)
    crate.box(.508*k,.51,0,.062,.133,1.15,'#ffbd66',.74)
    crate.box(.43*k,1.02,0,.126,.032,1.04,'#eb9f54')
  }
  cask.cyl(0,.25,0,.47,.4,.5,'#994b25',10)
  cask.cyl(0,.75,0,.4,.47,.5,'#bc6331',10)
  cask.cyl(0,.50,0,.477,.477,.083,'#614245',10)
  for(const s of [-1,1])cask.cyl(0,.50+.39*s,0,.44,.44,.105,'#463745',10)
  cask.cyl(0,.998,0,.336,.336,.026,'#f9a94e',10)
  function stack(x,z,n=1,barrel=false,a=.1,scale=1.05){
    for(let i=0;i<n;i++)props.add(barrel?cask:crate,x,i*scale*1.025,z,a-.23*i,0,0,scale)
    const w=barrel?.81*scale:scale
    solid(x,z,w,w,n*scale)
    shade(x,z,w*1.09,w*1.09,n*scale,barrel)
  }
  stack(-4.82,.05,2); stack(-3.75,.04,1,true)
  stack(3.61,-.16,1,true); stack(8.84,.43,1,false,-.28); stack(10.06,.56,2)
  stack(3.5,-10.12,2); stack(4.67,-10.34); stack(-12.63,-8.51,1,true)
  stack(11.46,-11.22,2); stack(12.56,-11.27,1,true)
  stack(-4.99,5.84,1,true); stack(4.73,5.70,2,true)
  stack(4.83,4.59); stack(-4.12,12.61,2); stack(-5.15,12.49,1,true)
  stack(7.7,11.66); stack(-8.16,7.06,1,true); stack(-13.12,2.18,1); stack(13.12,12.41,1,true)

  function cactus(x,z,h,angle=.22) {
    const m=mesh(), jade='#1a9265', sage='#43b975'
    function branch(x,y,height,r) {
      m.cyl(x,y+height*.5,0,r*.88,r,height,jade,8)
      m.cyl(x,y+height,0,r*.62,r*.89,r*.85,sage,8)
      m.cyl(x,y+height+r*.58,0,r*.22,r*.64,r*.34,sage,8)
      for(let j=0;j<4;j++) {
        const a=(.12+j*.5)*pi,s=Math.sin(a)*r,c=Math.cos(a)*r
        m.box(x+s*.86,y+height*.56,c*.86,.017,height*.78,.009,sage,0,a)
        m.cyl(x+s*1.02,y+height*(.39+j*.14),c*1.02,0,.011,.07,cream,4,1.09,a)
      }
    }
    branch(0,0,.94,.073)
    for(const k of [-1,1]){
      const j=.46-.084*k
      m.cyl(.097*k,j,0,.052,.052,.22,jade,8,0,0,pi*.5+.15*k)
      branch(.176*k,j-.033,.24+.048*k,.053)
    }
    for(let i=0;i<3;i++)m.cyl(-.182+(i-1)*.027,.767,0,.021,.016,.065,i===1?gold:'#ff5342',5,0,0,(1-i)*.6)
    props.add(m,x,0,z,angle,0,0,h)
    shade(x,z,h*.18,h*.16,h,true)
    solid(x,z,.144*h,.144*h,h)
  }
  cactus(-3.68,3.18,2.67,-.35)
  cactus(3.12,2.37,2.21,.34)
  cactus(-2.77,-6.42,2.58)
  cactus(2.59,-11.12,1.46,-.6)
  cactus(-11.36,-10.3,3.15,-.47)
  cactus(12.93,3.6,3.41,1.72)
  cactus(-11.9,12.88,1.8,1.95)
  cactus(4.03,12.61,3.11,-.3)
  cactus(8.76,-11.7,2.66,1.24)

  function wagon(x,z,ang){
    const m=mesh(), wheel=mesh()
    const rim='#503039', timber='#a7502a'
    for(let j=0;j<12;j++){
      const a=j*pi/6
      wheel.box(.54*Math.cos(a),.54*Math.sin(a),0,.085,.305,.123,rim,0,0,a)
      if(j<6)wheel.box(0,0,0,1.09,.056,.074,'#e69041',0,0,a)
    }
    wheel.cyl(0,0,0,.138,.138,.251,wood,8,pi*.5)
    wheel.cyl(0,0,0,.067,.067,.274,rim,7,pi*.5)
    m.box(0,.787,0,2.83,.186,1.28,umber)
    for(const k of [-1,1]){
      m.box(.916*k,.581,0,.13,.16,1.74,rim)
      for(let i=0;i<3;i++){
        m.box(0,.92+.163*i,.601*k,2.73,.148,.097,i%2?timber:wood)
        m.box(1.34*k,.92+.163*i,0,.097,.148,1.23,i%2?wood:timber)
      }
      for(const j of [-1,1]){
        m.add(wheel,.916*k,.581,j*.796)
        m.box(j*1.26,1.12,k*.664,.119,.656,.062,'#f0ad57')
      }
    }
    m.add(cask,-.813,.85,.016,0,0,.06,.87)
    m.add(crate,.46,.871,.038,.06,0,0,.814)
    props.add(m,x,0,z,ang)
    const w=ang?1.59:2.85,d=ang?2.85:1.59
    solid(x,z,w,d,1.58)
    shade(x,z,w,d,1.38)
  }
  wagon(7.75,4,pi*.5)
  wagon(-3.21,-9.75,pi*.5)
  wagon(-9.3,2.14,0)

  // Flat wind-scoured marks, scattered shale and tufts of dry grass.
  for(let i=0;i<260;i++){
    const x=rand()*30-15, z=rand()*30-15
    if(solids.some(b=>Math.abs(b.x-x)<b.w*.5+.15 && Math.abs(b.z-z)<b.d*.5+.15))continue
    if(i%5===0 && Math.abs(x)>1.7){
      for(let j=0;j<6;j++){
        const a=rand()*pi*2, dx=Math.sin(a)*.23,dz=Math.cos(a)*.23
        props.tri([x-.042,.016,z],[x+.042,.016,z],[x+dx,.11+rand()*.25,z+dz],j%2?'#b96821':'#ffd15c')
      }
    } else if(i%3===0){
      const r=.035+rand()*.129
      props.cyl(x,.134*r,z,.49*r,r,r*.7,i%2?'#cb7244':'#e38348',5)
    } else {
      const l=.08+rand()*.51, v=.014+rand()*.061
      props.tri([x,.006,z],[x+l*.35,.006,z+v],[x+l,.006,z+.027],i%2?'#e4874c':'#ffc270')
    }
  }

  // A little wind blown scrub rolls through the main street.
  const scrub=mesh(), spot=mesh()
  for(let i=0;i<11;i++){
    const thorn=mesh()
    for(let j=0;j<7;j++){
      const a=j*pi*2/7, r=.168+rand()*.126
      thorn.box(r*Math.cos(a),r*Math.sin(a),0,.026,.276,.026,i%2?'#b56626':'#d3772b',0,0,a+rand()*.18)
    }
    scrub.add(thorn,0,0,0,rand()*pi,rand()*pi,rand()*pi)
  }
  spot.cyl(0,0,0,.246,.246,.001,'#b76040',7)
  function draw(){
    blocks.draw()
    props.draw()
  }
  function tumble(t){
    const x=t*1.96%28-14,z=1.03+Math.sin(t*2.1)*.092
    if(Math.abs(x)<7.32) {
      scrub.draw(x,.33+Math.abs(Math.sin(t*5.4))*.146,z,.1,Math.sin(t*4)*.4,-t*6.11)
      spot.draw(x+.13,.017,z-.076)
    }
  }
  return { draw, tumble, solids }
}
