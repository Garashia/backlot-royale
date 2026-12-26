// Painted cyclorama. Each piece is real geometry with its own hinge, wound and falling time.
function makeSet(){
  const ground=mesh(),roof=mesh(),panels=[],scar=mesh(),hole=mesh();
  const layer=(m,x,y,w,h,z,c)=>m.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],c);
  ground.box(0,-.08,0,32,.16,32,'#e59b55');
  roof.box(0,13.1,0,32.5,.1,32.5,'!#24aeea');
  let seed=728;
  const r=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let j=0;j<8;j++){
    const a=j*TAU/8+r()*.36, l=.5+r()*1.6;
    let x=0,y=0;
    for(let i=0;i<4;i++){
      const u=x+cos(a+r()-.5)*l/4,v=y+sin(a+r()-.5)*l/4;
      scar.tri([x-.04*sin(a),y+.04*cos(a),0],[x+.04*sin(a),y-.04*cos(a),0],[u,v,0],'!#542c28');
      scar.tri([x,y,.002],[u-.025*sin(a),v+.025*cos(a),.002],[u+.025*sin(a),v-.025*cos(a),.002],'!#321c2a');x=u;y=v;
    }
  }
  hole.cyl(0,0,0,.17,.17,.014,'!#fbdca2',7,PI/2);
  hole.cyl(0,0,.009,.117,.117,.016,'!#391f23',7,PI/2);
  for(let side=0;side<4;side++){
    // Clip the painted shapes to boards so the scene comes apart along its seams.
    const pieces=[];
    for(let i=0;i<16;i++){
      const x=2*i-16, m=mesh();
      const top='!#22adeb',mid='!#68d8fb',low='!#fff0cb';
      function sky(y,h,c,d){
        const a=[x-.009,y,0],b=[x+2.009,y,0],e=[x+2.009,h,0],f=[x-.009,h,0];
        m.tri(a,b,e,c,c,d);m.tri(a,e,f,c,d,d);
      }
      sky(0,6,low,mid);sky(6,13.06,mid,top);
      m.box(x+1,6.49,-.084,2,13,.148,'#8b4c3b');
      for(let u of [.1,1.9])m.box(x+u,6.5,-.2,.14,13,.11,'#e4a25b');
      for(let y of [1,5,10])m.box(x+1,y,-.2,1.95,.14,.13,'#c78e4c');
      const piece={m,x,side,i,hits:[],angle:0,delay:0,sway:0};
      pieces.push(piece); panels.push(piece);
    }
    function poly(points,z,color){
      for(let {x,m} of pieces){
        let list=points;
        for(let k of [-1,1]){
          let cut=k===-1?x-.001:x+2.001,next=[];
          list.forEach((p,i)=>{
            const q=list[(i+1)%list.length],a=(p[0]-cut)*k<=0,b=(q[0]-cut)*k<=0;
            if(a)next.push(p);
            if(a!==b)next.push([cut,p[1]+(q[1]-p[1])*(cut-p[0])/(q[0]-p[0])]);
          });
          list=next;
        }
        for(let i=2;i<list.length;i++)m.tri([...list[0],z],[...list[i-1],z],[...list[i],z],'!'+color);
      }
    }
    for(let [x,y,w] of [[-13,10,6],[-8,7,3.8],[-4,10.8,5],[3.7,8.7,4],[12,11,8],[14,6,5],[-.3,6.2,3.1]]){
      poly([[x-w*.66,y],[x-w*.42,y+.27],[x-w*.16,y+.28],[x-w*.05,y+.65],[x+w*.23,y+.66],[x+w*.41,y+.16],[x+w*.66,y]],.009,'#fff5de');
      poly([[x-w*.44,y],[x+w*.55,y],[x+w*.22,y-.14],[x-w*.3,y-.1]],.01,'#c7f2fd');
    }
    for(let i=-16;i<17;i+=2){
      const h=1+r()*1.9;
      poly([[i-3,0],[i-.6,h],[i+.4,h+.16],[i+3,0]],.014,'#de9d86');
    }
    function mesa(x,y,w){
      poly([[x-w*1.5,0],[x-w*.95,y*.27],[x-w*.55,y*.48],[x-w*.46,y-.22],[x-w*.4,y],[x+w*.43,y],[x+w*.53,y-.35],[x+w*.6,y*.41],[x+w*1.4,0]],.024,'#c86e53');
      poly([[x-w*.45,y-.05],[x+w*.17,y-.04],[x+w*.07,y*.41],[x-w*.55,y*.47]],.028,'#f49758');
      poly([[x+w*.17,y],[x+w*.42,y],[x+w*.55,y*.42],[x+w*.07,y*.41]],.03,'#a8534f');
      poly([[x-w*.44,y-.05],[x+w*.44,y-.05],[x+w*.47,y-.19],[x-w*.46,y-.17]],.04,'#ffbe72');
      poly([[x-w*.15,y-.83],[x+w*.47,y-.82],[x+w*.47,y-.7],[x-w*.18,y-.75]],.042,'#db754e');
    }
    for(const a of [[-14,4.1,3.7],[-9,5.1,2.8],[-6.8,4.3,1.1],[-2.4,3.6,1.2],[-.56,4.35,1.9],[6.3,3.6,2.2],[9.7,5.6,4.1],[14,3,2.2]])mesa(...a);
    for(const {m,x} of pieces){
      layer(m,x,0,2,1.6,.05,'!#efad67');layer(m,x,0,2,.75,.055,'!#e89c52');
    }
  }
  let version=0;
  function reset(){version++;for(const p of panels){p.angle=0;p.hits.length=0}}
  function mark(side,x,y,size){
    version++;
    const panel=panels[side*16+clamp(Math.floor((x+16)/2),0,15)];
    panel.hits.push({x,y,size,rot:r()*TAU});
    if(panel.hits.length>3)panel.hits.shift();
  }
  function split(side,x){
    for(let p of panels){
      const d=p.side===side?abs(x-p.x-1):24;
      p.delay=d*.026+r()*.18;
      p.sway=r()-.5;
      if(d<6)mark(p.side,p.x+1,1.8+r()*2,1.8);
    }
  }
  function draw(t){
    ground.draw();
    if(t<0)roof.draw();
    if(t>3)return;
    for(const p of panels){
      const f=clamp((t-p.delay)/1.85);
      if(f>=1)continue;
      const a=f*f*(PI*.72);
      push(0,0,0,p.side*PI/2);
      push(0,-f*f*1.7,-16-f*2.5,p.sway*f*.3,-a,p.sway*f*.28);
      p.m.draw();
      for(const q of p.hits){
        hole.draw(q.x,q.y,.09,0,0,q.rot,q.size);
        if(q.size>.4)scar.draw(q.x,q.y,.105,0,0,q.rot,q.size);
      }
      pop();pop();
    }
  }
  return {draw,mark,split,reset,get version(){return version}};
}

// The view model is rendered separately so it never intersects a wall.
function makeGun(){
  const gun=mesh(),drum=mesh(),puff=mesh();
  const ink='#20213a',blue='#486085',steel='#9eb2c9',brass='#f19b1e',gold='#ffdc61',grip='#8a3e25';
  gun.box(0,-.26,.16,.205,.54,.23,grip,-.22);
  gun.box(0,.01,-.08,.23,.23,.68,blue);
  gun.box(0,.105,-.08,.215,.12,.69,ink);
  gun.box(0,.16,-.08,.16,.05,.69,steel);
  gun.box(0,.18,-.134,.084,.025,.64,blue);
  gun.box(0,.022,.233,.24,.255,.1,brass);
  gun.box(0,.039,.256,.194,.198,.084,ink);
  gun.box(0,.13,.285,.075,.26,.077,blue,-.36);
  gun.box(0,.242,.332,.12,.047,.121,ink,-.3);
  gun.box(0,.273,.333,.1,.012,.1,steel,-.3);
  for(const k of [-1,1]){
    gun.box(k*.083,.191,.186,.055,.08,.1,ink);
    gun.box(k*.083,.2,.241,.033,.023,.013,gold);
    gun.cyl(.123*k,.021,.216,.042,.042,.024,gold,8,0,0,PI/2);
  }
  gun.cyl(0,.076,-.681,.105,.105,.76,blue,8,PI/2);
  gun.box(0,.164,-.663,.104,.05,.802,steel);
  gun.box(0,.191,-.689,.065,.014,.783,ink);
  gun.box(0,.229,-1.01,.043,.078,.104,brass);
  gun.cyl(0,.081,-.97,.121,.121,.062,brass,8,PI/2);
  gun.cyl(0,-.056,-.642,.055,.055,.577,brass,8,PI/2);
  gun.cyl(0,-.047,-.372,.143,.143,.141,brass,9,PI/2);
  drum.cyl(0,0,0,.209,.209,.418,ink,12,PI/2);
  drum.cyl(0,0,0,.214,.214,.332,blue,12,PI/2);
  drum.cyl(0,0,.17,.216,.216,.055,brass,12,PI/2);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    drum.cyl(.179*sin(a),.179*cos(a),-.01,.05,.05,.263,ink,7,PI/2);
    drum.cyl(.148*sin(a),.148*cos(a),.212,.05,.05,.014,gold,8,PI/2);
  }
  gun.ball(.03,-.302,.314,.244,.223,.289,'#ffebc2',9,6);
  for(let j=0;j<3;j++)gun.ball(-.076,-.237-.073*j,.187,.188,.075,.141,'#fff4d9',8,6,.1,0,-.1);
  gun.cyl(.095,-.485,.448,.262,.263,.25,grip,11,-.57);
  gun.cyl(.087,-.403,.397,.27,.27,.045,brass,11,-.57);
  gun.ball(.12,-.64,.58,.271,.349,.349,'#b33225');
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    puff.tri([-.12*sin(a),.12*cos(a),0],[.12*sin(a),-.12*cos(a),0],[.36*cos(a),.36*sin(a),-.3],'!#ffbd13');
  }
  puff.ball(0,0,0,.151,.151,.34,'!#fffbdc',6,4);
  return function drawGun(aspect,t,kick,load,run,dash,step){
    if(gl)gl.clear(gl.DEPTH_BUFFER_BIT);else soft.clear(true);
    gfx.camera(0,0,0,0,0,1.05);
    const dip=sin(load*PI);
    const narrow=clamp(aspect/.95,.49,1);
    push(.36*narrow+sin(step)*run*.019,-.417+cos(t*2)*.006+abs(sin(step))*run*.027+kick*.044-dip*.32-dash*.16,-.993+kick*.17,
      .212*narrow,.045+kick*.3+dip*.8,-.08+dip*1.4+sin(step)*run*.025,narrow*.37+.59);
    gun.draw();drum.draw(0,-.044,-.073,0,0,load*TAU+kick*.3);
    if(kick>.63)puff.draw(0,.1,-1.14,0,0,t*52,kick);
    pop();
  }
}
