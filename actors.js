// Backlot cast. Geometry is baked once for each costume; only the five joints move.
function makeBird(variant=0, hero=false) {
  const style = hero ? 0 : variant % 8;
  const {sin, cos, PI} = Math, turn = PI*2;
  const [plume, shade, hat, trim, scarf, fold] = [
    ['#fff9e8','#ffe4b7','#ae5128','#673220','#f52e26','#a4151f'],
    ['#ffe694','#eda141','#ffb23f','#dc591c','#10cfa0','#056b73'],
    ['#e58342','#97432a','#fff9e1','#c0d2ee','#409cfd','#3254b8'],
    ['#faf5ff','#bbaccb','#442960','#241d3b','#ec43a4','#9d2960'],
    ['#7bdae2','#46a1b8','#dbebfa','#465576','#bafe4b','#3ba059'],
    ['#ffb054','#dd6334','#403458','#221e34','#fb4236','#a91d34'],
    ['#f8db71','#e78526','#354162','#231f30','#b352ef','#691896'],
    ['#fff5cc','#f4b075','#322a38','#211828','#ff8345','#ba3527']
  ][style];
  const ink='#271825', gold='#ffb422', shine='#ffe476', red='#f43329', russet='#97212a';
  const steel='#536688', gunmetal='#253452', edge='#a5c5de', leather='#834027';
  const body=mesh(), face=mesh(), arm=mesh(), boot=mesh();
  const round = (m,x,y,z,w,h,d,c,rz=0,rx=0,ry=0,detail=0) =>
    m.ball(x,y,z,w,h,d,c,hero ? 10+detail*2 : 6+detail,hero ? 7+detail : 4+detail,rx,ry,rz);

  // A lathed profile with extra curvature for saddle brims, belts and crowned hats.
  function shell(m,n,profile,warp=0){
    let old;
    for(const [y,w,d,c,bend=0] of profile){
      const cur=[];
      for(let i=0;i<n;i++){
        const a=i*turn/n, x=sin(a);
        cur.push([w*x,y+warp*x**4*bend,d*cos(a)]);
      }
      if(old)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        m.tri(old[i],old[j],cur[j],c);
        m.tri(old[i],cur[j],cur[i],c);
      }
      old=cur;
    }
  }
  function star(m,x,y,z,r,n=5){
    const loop=[];
    for(let i=0;i<2*n;i++){
      const a=i*PI/n, w=i%2?r*.53:r;
      loop.push([x+sin(a)*w,y+cos(a)*w,z]);
    }
    for(let i=0;i<2*n;i++){
      m.tri([x,y,z+r*.29],loop[(i+1)%(n*2)],loop[i], i%2?gold:shine);
      if(hero && i%2===0)round(m,...loop[i],r*.105,r*.105,r*.105,shine);
    }
  }
  // Stitched boots, heels, spurs.
  boot.box(0,.094,.06,.29,.10,.46,'#40222a');
  boot.box(0,.043,-.061,.26,.082,.202,ink);
  boot.box(0,.071,.205,.273,.06,.199,ink);
  round(boot,0,.152,.153,.168,.108,.216,'#99502b',0,-.13);
  boot.cyl(0,.256,0,.149,.132,.31,leather,8);
  boot.cyl(0,.357,0,.171,.161,.073,trim,8);
  boot.cyl(0,.392,0,.17,.17,.023,'#e3994b',8);
  boot.cyl(0,.486,0,.086,.091,.259,'#ffa32b',7);
  if(hero){
    boot.cyl(0,.227,0,.156,.16,.05,'#572828',9);
    for(let s of [-1,1]){
      boot.box(s*.137,.24,0,.034,.04,.25,gold,.32);
      boot.cyl(s*.161,.222,0,.04,.04,.026,shine,8,0,0,PI/2);
    }
    boot.box(0,.191,-.169,.078,.055,.174,gold);
    boot.cyl(0,.174,-.279,.076,.076,.034,gold,6,0,0,PI/2);
  }
  // Bust, tail, waistcoat.
  for(let i=0;i<3;i++){
    const a=i*.45-.24;
    round(body,a*.44,1.013,-.478,.145,.444,.153,i===1?plume:shade,-a,-.87);
  }
  round(body,0,.907,0,.554,.508,.491,plume,0,0,0,2);
  round(body,0,.581,0,.461,.186,.404,'#4b5570');
  for(let s of [-1,1]){
    round(body,s*.29,.91,.007,.288,.36,.445,leather,s*.13);
    round(body,s*.317,.946,.318,.087,.27,.098,trim,-s*.28);
    if(hero){
      for(let i=0;i<3;i++)round(body,s*(.303+i*.027),.862+i*.091,.416,.024,.024,.016,gold);
    }
  }
  shell(body,hero?32:14,[
    [.556,.418,.388],[.574,.482,.458,trim],[.602,.51,.473,'#4b2420'],
    [.738,.553,.493,'#69311f'],[.758,.536,.484,trim],
  ]);
  for(let s of [-1,1])for(let i=0;i<(hero?5:3);i++){
    const a=s*(.49+i*.175), x=.548*sin(a), z=.498*cos(a);
    body.cyl(x,.684,z,.038,.038,.132,gold,7,0,0,-s*.063);
    body.cyl(x,.778,z,.007,.036,.06,shine,7);
    body.box(x,.67,z,.085,.061,.093,leather,0,a);
  }
  body.box(0,.668,.50,.368,.213,.075,gold);
  body.box(0,.668,.54,.295,.155,.031,'#ae5128');
  star(body,0,.667,.57,.091);
  // Bandana with windblown tails.
  round(body,0,1.231,0,.568,.183,.521,fold,-.11,0,0,1);
  round(body,.013,1.269,.042,.574,.173,.526,scarf,.085,0,0,1);
  body.tri([-.325,1.24,.467],[.067,.858,.516],[.312,1.223,.486],scarf);
  body.tri([-.25,1.25,.501],[-.045,1.034,.541],[.24,1.223,.528],fold);
  round(body,-.433,1.247,.266,.191,.145,.138,scarf,.32);
  if(hero){
    const a=[-.41,1.309,.21], b=[-.714,1.446,.063], c=[-1.062,1.368,-.065],
      d=[-.994,1.306,-.089], e=[-1.145,1.22,-.059],f=[-.733,1.266,.112], g=[-.443,1.18,.239];
    body.tri(a,b,f,red); body.tri(f,b,c,scarf); body.tri(f,c,d,scarf);
    body.tri(f,d,e,fold); body.tri(g,a,f,fold);
  }
  // Left wing. The sheriff has one wing planted on his hip.
  round(body,-.543,1.03,0,.203,.324,.245,plume,-.53);
  for(let i=0;i<(hero?3:1);i++)round(body,-.583+i*.041,.848-i*.049,.15+i*.069,
    .239,.104,.144,i===1?'#ffefce':plume,-.07+i*.137,.09,.51);

  // Face local origin is midway between the cheeks.
  round(face,0,.013,0,.548,.534,.517,plume,0,0,0,3);
  for(let s of [-1,1]){
    round(face,s*.358,-.105,.13,.223,.201,.247,plume,s*.29);
    for(let i=0;i<(hero?3:1);i++){
      round(face,s*(.441+i*.03),-.215+i*.093,.083,.156,.084,.145,
        i===0?shade:plume,s*(-.53+i*.29));
    }
    // Closed dark rims, bright eyes, separate pupils, pinpoints and scowling brows.
    const x=s*.227, focus=x-(hero?.038:0)-s*.024;
    if(style===5 && s===1) {
      round(face,x,.041,.452,.159,.168,.076,ink);
      face.box(.194,.094,.506,.455,.05,.031,ink,0,.33,.664);
      continue;
    }
    if(style===7) {
      round(face,x,.015,.454,.222,.15,.087,ink,0,0,s*.241);
      face.box(0,.015,.502,.237,.043,.041,ink);
      face.box(x-.036,.055,.543,.079,.027,.015,edge,0,0,.63);
      continue;
    }
    if(style===4) continue;
    round(face,x,.021,.43,.161,.181,.096,style===3&&s===1?gold:ink,0,0,s*.28);
    round(face,x,.012,.448,.155,.174,.096,'#ffffff',0,0,s*.28,1);
    if(hero)round(face,focus,.012,.526,.091,.122,.044,'#85401b');
    round(face,focus,.022,.539,hero?.076:.082,.106,.039,'#1c1721',0,0,0,1);
    round(face,focus-.025,.072,.574,.032,.033,.015,'#ffffff');
    if(hero)round(face,focus+.036,-.029,.574,.012,.013,.009,'#fff6df');
    const tilt=s*(hero?.415:.312);
    face.box(s*.225,.162,.521,.354,.083,.086,'#38212a',0,s*.25,tilt);
    face.box(s*.081,.109,.552,.099,.064,.094,ink,0,s*.14,tilt);
  }
  if(style===4){
    face.box(0,.044,.434,.852,.24,.226,'#233452');
    face.box(0,.045,.55,.763,.083,.024,'#68ffec');
    face.box(0,.061,.564,.707,.016,.005,'#edfff2');
  }
  // Ruby wattle behind the open jaws.
  round(face,-.057,-.319,.478,.094,.166,.098,russet,-.195);
  round(face,.036,-.313,.513,.103,.142,.101,red,.151);
  round(face,0,-.249,.612,.182,.064,.179,'#fe8f18',0,.26);
  round(face,0,-.19,.612,.187,.082,.182,'#521620',0,.243);
  round(face,0,-.225,.729,.127,.046,.08,'#fc5263');
  round(face,0,-.094,.61,.234,.108,.235,'#ffb415',0,.098,0,1);
  // Hook at the tip of the bill.
  const bill=[0,-.168,.898];
  face.tri([-.204,-.127,.693],bill,[0,.006,.638],'#ffcb22');
  face.tri([0,.006,.638],bill,[.204,-.127,.693],'#ffa710');
  face.tri([.204,-.127,.693],bill,[-.204,-.127,.693],'#df590e');
  for(let s of [-1,1]){
    if(hero)round(face,.092*s,-.015,.706,.021,.012,.038,'#bd550e',0,.285,-s*.13);
    if(style===1||style===3) {
      round(face,s*.165,-.15,.774,.182,.078,.059,ink,-s*.191);
      round(face,s*.345,-.146,.767,.106,.04,.05,ink,s*.64);
    }
  }

  const cap=mesh();
  if(style===0 || style===6 || style===1 || style===5){
    const n=hero?36:16, mariachi=style===1;
    const w=mariachi?1.06:.863, d=mariachi?.92:.732;
    // The brim turns up towards the sides.
    shell(cap,n,[
      [-.042,0,0],[-.044,w*.94,d*.94,trim,.89],[-.021,w,d,trim,1],
      [.018,w,d,hat,1],[.034,w*.974,d*.974,mariachi?scarf:'#ed9848',.97],
      [.04,w*.94,d*.94,mariachi?red:trim,.87],[.038,.363,.33,hat,0],
      [.051,0,0,hat,0]
    ],style===5?.373:mariachi?.109:.148);
    shell(cap,n,[
      [.002,.508,.493],[.079,.516,.496,hat],[.094,.517,.497,trim],
      [.2,.487,.462,style===6?'#ad322d':trim],[.21,.489,.464,mariachi?scarf:'#d57733'],
      [.213,.464,.444,trim],[.415,mariachi?.283:.439,mariachi?.282:.415,hat],
      [.47,mariachi?.219:.36,mariachi?.216:.34,hat],[.396,0,0,trim]
    ]);
    for(let s of [-1,1])for(let i=0;i<(hero?4:2);i++){
      const a=s*(.475+i*.318);
      round(cap,.506*sin(a),.147,.486*cos(a),.026,.028,.026,gold);
    }
    if(style===0){
      cap.cyl(0,.17,.504,.147,.147,.037,'#7e3317',16,PI/2);
      cap.cyl(0,.17,.528,.113,.113,.023,'#c96215',16,PI/2);
      star(cap,0,.184,.546,.184,6);
      if(hero)round(cap,0,.184,.582,.049,.049,.033,shine);
    }else if(style===5){
      round(cap,0,.211,.482,.123,.124,.05,plume);
      for(let s of [-1,1]){
        round(cap,s*.052,.219,.526,.031,.044,.016,ink);
        cap.box(0,.117,.533,.286,.032,.019,plume,0,0,s*.437);
      }
    }else if(style===6){
      cap.box(0,.146,.494,.19,.108,.022,gold);
      cap.box(0,.146,.512,.113,.07,.021,trim);
    }
    // Comb poking out through the dent.
    for(let i=0;i<3;i++)round(cap,-.075,.46-i*.013,.183-i*.185,
      .088,.147-i*.011,.124,red,.167,-.38);
  }else if(style===2){
    cap.cyl(0,.092,0,.503,.484,.188,hat,12);
    cap.cyl(0,.031,0,.493,.49,.041,trim,12);
    for(let i=0;i<7;i++) round(cap,.348*sin(i*turn/7),.265,.348*cos(i*turn/7),.262,.261,.259,hat);
    round(cap,0,.365,0,.348,.241,.353,hat);
  }else if(style===3){
    cap.cyl(0,0,0,.686,.681,.084,trim,14);
    cap.cyl(0,.294,0,.494,.45,.568,hat,12);
    cap.cyl(0,.118,0,.475,.471,.138,scarf,12);
    cap.cyl(0,.571,0,.509,.51,.046,trim,12);
    cap.box(.186,.192,.443,.133,.226,.051,shine,0,.394,-.28);
  }else if(style===4) {
    round(cap,0,.002,0,.577,.383,.563,hat);
    cap.cyl(0,0,0,.591,.591,.079,trim,14);
    cap.cyl(0,.429,0,.029,.034,.268,trim,7);
    round(cap,0,.56,0,.1,.102,.1,scarf);
    for(let s of [-1,1])cap.cyl(.534*s,-.258,0,.174,.174,.171,trim,9,0,0,PI/2);
  }else{
    cap.cyl(0,.044,0,.625,.546,.158,trim,12);
    round(cap,-.076,.134,0,.589,.198,.551,hat, .071);
    cap.cyl(-.081,.346,0,.035,.053,.071,trim);
  }
  face.add(cap,0,.354,-.044,-.043,hero?-.116:-.055,hero?.105:(style%3-1)*.135);

  // Six-shooter, barrel local +Y, walnut grip.
  const gun=mesh();
  gun.box(0,-.105,.021,.145,.334,.129,gunmetal,0,0,-.241);
  gun.box(-.016,-.143,.032,.136,.219,.15,leather,0,0,-.241);
  gun.box(-.043,-.255,.031,.155,.048,.158,gold,0,0,-.241);
  gun.box(0,.121,0,.245,.295,.149,gunmetal);
  gun.box(.109,.379,0,.054,.736,.097,steel);
  gun.cyl(0,.564,0,.084,.088,.561,steel,10);
  gun.cyl(0,.84,0,.094,.093,.063,edge,10);
  gun.cyl(0,.872,0,.058,.058,.006,ink,9);
  gun.box(.091,.809,0,.073,.091,.036,gold);
  gun.box(.02,.279,0,.245,.086,.194,gold);
  gun.cyl(-.018,.154,0,.138,.14,.222,edge,10);
  gun.cyl(-.018,.043,0,.143,.143,.046,steel,10);
  gun.cyl(-.018,.243,0,.142,.142,.038,gunmetal,10);
  if(hero){
    for(let i=0;i<10;i++){
      const a=i*turn/10;
      gun.cyl(-.018+.127*sin(a),.15,.127*cos(a),.023,.023,.125,steel,6);
    }
    gun.box(.059,.564,.065,.026,.461,.021,edge);
    gun.box(-.063,.071,.141,.055,.05,.025,gold);
    gun.box(.118,-.035,0,.061,.161,.08,gunmetal,0,0,-.638);
    gun.box(.133,-.021,.041,.046,.058,.017,gold,0,0,-.638);
    gun.box(-.112,.311,0,.042,.253,.071,gunmetal);
    gun.box(-.132,.014,0,.125,.027,.036,gold,0,0,.472);
    gun.box(-.202,-.021,0,.037,.176,.039,gold);
    gun.box(-.146,-.103,0,.147,.035,.04,gold);
  }
  if(hero){
    round(arm,.096,-.152,.048,.189,.288,.21,plume,.23);
    round(arm,.223,-.265,.202,.165,.256,.186,plume,-.905,-1.1);
    arm.add(gun,.379,.142,.352,0,-.047,-.154);
    for(let i=0;i<3;i++)round(arm,.357+i*.035,.094-i*.075,.448,
      .13,.063,.095,i===2?shade:plume,.187);
    round(arm,.479,-.029,.312,.087,.153,.112,plume,-.119);
  }else{
    round(arm,.105,-.087,.182,.166,.197,.322,plume,0,.33);
    arm.add(gun,.14,.017,.519,0,PI/2,0,.87);
    round(arm,.122,-.043,.457,.149,.117,.133,plume);
  }

  return function drawBird(x,y,z,yaw,t,stride=0,act='idle',flash=0){
    const pace=t*12.4, step=sin(pace)*stride, bob=sin(2.8*t);
    const spin=act==='spin', hop=act==='hop', duck=act==='dodge', shoot=act==='shoot', dead=act==='dead';
    const swing=(hero?.028*sin(t*1.54):.171*step)+(duck?.49:0);
    const lift=(hero?.012:.02)*bob+Math.abs(step)*.111-(duck?.14:0);
    push(x,y,z,yaw);
    for(let s of [-1,1]){
      const up=hop?.117:Math.max(0,s*cos(pace))*.183*stride;
      boot.draw(s*(hero?.301:.242),up,s*(hero?.103:.302*step),s*(hero?.408:.235),
        hop?s*.72:-s*step*.47,dead?s*.84:step*.074,1,flash);
    }
    push(0,.56+lift,0,hero?.095:step*.198,shoot?-.134:0,swing);
    body.draw(0,-.56,0,0,0,0,1,flash);
    face.draw(0,1.021+bob*.014,.061,hero?-.142+.045*sin(t*.953):-step*.199,
      hero?.056+.021*bob:hop?-.274:cos(pace*2)*stride*.072,
      hero?-.085+.019*bob:spin?.42:-step*.091,1,flash);
    arm.draw(.424,.529,0,0,hero?.068*bob:shoot?-.114:spin||hop?-1.093:.156*step+.174,
      hero?.041*sin(t*2.1):spin||hop?.589:.18*step,1,flash);
    pop();
    pop();
  };
}
