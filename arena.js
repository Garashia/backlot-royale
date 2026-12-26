'use strict';
const town=makeTown(), studio=makeStudio(), backdrop=makeSet(), gun=makeGun();
const allProps=[...town.solids,...studio.solids];
const hero=makeBird(0,true), cast=Array.from({length:8},(_,i)=>makeBird(i));
const input={x:0,z:0,fire:false,dash:false,load:false,turn:0,tilt:0};
let mode='home',touch=matchMedia('(pointer:coarse)').matches,game,player;
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const edge=a=>max(abs(a.x),abs(a.z));
const alive=()=>game.birds.reduce((n,a)=>n+(a.hp>0),0);
const angle=a=>atan2(sin(a),cos(a));
const at=(side,x,d)=>({x:x*cos(side*PI/2)-d*sin(side*PI/2),z:-d*cos(side*PI/2)-x*sin(side*PI/2)});
function wall(x,z){
  const side=abs(x)>abs(z)?(x<0?1:3):(z<0?0:2);
  return {side,u:x*cos(side*PI/2)-z*sin(side*PI/2)};
}
function bird(i,x,z){
  return {id:i,x,z,base:i===11?7:i%7,hp:i===0?100:i===11?158:90,
    yaw:0,lift:0,dx:0,dz:0,hop:0,stun:0,wind:0,turn:0,shot:rand(1,2.8),brain:0,target:null,
    strafe:i%2===0?1:-1,flash:0,flap:0,panic:0,rest:0,joke:rand(1,3.4),spin:0,step:0,
    stride:0,dead:0,act:'idle',warning:0};
}
function startRound(){
  backdrop.reset();
  const birds=[[0,9],[0,.2],[-6,3.9],[5.6,2],[-1.3,-6.9],[8,-9.2],
    [-12.6,-.5],[-1,14.3],[13.8,6.4],[-7.5,12.7],[1,-13.4],[0,-22.5]].map(([x,z],i)=>bird(i,x,z));
  // Vary costumes between takes. The director starts off camera.
  const shuffle=1+Math.floor(rand(0,6));
  for(let i=1;i<=10;i++)birds[i].base=(i+shuffle)%7;
  player=Object.assign(birds[0],{pitch:-.016,ammo:6,reload:0,cool:0,rush:0,dash:0,kick:0,grace:0,step:0});
  game={birds,solids:town.solids,limit:16,t:0,broken:-1,armed:false,entered:false,
    kills:0,shots:0,hits:0,banner:'最後の一羽まで生き残れ！',notice:2.6,
    bullets:[],bits:[],kits:[{x:-2,z:5.1},{x:5.4,z:-7.2},{x:2.1,z:13.7}],trails:[],
    hit:0,hurt:0,shake:0,source:0,plus:0,critical:false,eliminated:0,feed:[],finish:0};
}
function notice(msg,sec=2){game.banner=msg;game.notice=sec}
function chips(x,y,z,n=10,type=0){
  for(let i=0;i<n;i++){
    const v=rand(1,5),a=rand(0,TAU);
    game.bits.push({x,y,z,vx:v*sin(a),vz:v*cos(a),vy:rand(.35,5.1),rot:a,life:rand(.45,1.15),type:type||1+(i%2)});
  }
  if(game.bits.length>175)game.bits.splice(0,game.bits.length-175);
}
function hitBox(x,y,z,vx,vy,vz,far,box,pad=0){
  const a=(box.x-x-box.w*.5-pad)/(vx||1e-8),b=(box.x-x+box.w*.5+pad)/(vx||1e-8);
  const c=(box.z-z-box.d*.5-pad)/(vz||1e-8),d=(box.z-z+box.d*.5+pad)/(vz||1e-8);
  const e=(box.h-y)/(vy||1e-8),f=-y/(vy||1e-8);
  const t=max(0,min(a,b),min(c,d),min(e,f));
  return t<min(far,max(a,b),max(c,d),max(e,f))?t:far;
}
function trace(x,y,z,vx,vy,vz,far,pad=0){
  for(const b of game.solids)far=hitBox(x,y,z,vx,vy,vz,far,b,pad);
  return far;
}
function clearLine(a,b,y=1.32,pad=0){return trace(a.x,y,a.z,b.x-a.x,0,b.z-a.z,1,pad)>=1}
function move(a,dx,dz){
  const r=a===player?.35:.42,limit=game.limit-r;
  for(const k of ['x','z']){
    a[k]=clamp(a[k]+(k==='x'?dx:dz),-limit,limit);
    for(const b of game.solids){
      const w=b.w*.5+r,d=b.d*.5+r;
      if(abs(b.x-a.x)<w&&abs(b.z-a.z)<d)a[k]=b[k]+(a[k]<b[k]?-1:1)*(k==='x'?w:d);
    }
    a[k]=clamp(a[k],-limit,limit);
  }
  if(game.armed&&game.broken<0&&edge(a)>limit-.02&&(a===player?player.rush>0:hypot(a.dx,a.dz)>2.8))breakSet(a.x,a.z);
}
function armSet(){
  game.armed=true;game.armedAt=game.t;game.shake=.12;sfx.play('crack');
  for(let s=0;s<4;s++)for(let x=-14;x<16;x+=4)backdrop.mark(s,x,rand(1.2,3.4),rand(.9,1.58));
  notice('背景を撃て！　突進でも壊せる！',7);
}
function breakSet(x,z){
  if(game.broken>=0)return;
  const {side,u}=wall(x,z);
  game.broken=0;game.limit=26.8;game.solids=allProps;
  game.exit=at(side,0,22.6);game.side=side;game.dollies=[];
  for(let i=0;i<4;i++)game.dollies.push({...at(i,-12,18),side:i,w:1.34,d:1.34,h:2.6,off:0});
  backdrop.split(side,u);
  const boss=game.birds[11];
  Object.assign(boss,game.exit);boss.yaw=side*PI/2;
  game.kits.push(at(side,1.8,18.6));
  game.shake=.39;
  for(let i=0;i<26;i++){
    let v=at(side,rand(-15,15),15.8);
    chips(v.x,rand(.4,6),v.z,4,3);
  }
  sfx.play('crash');notice('カット！　まだ回ってるぞ！',2.4);
  for(const b of game.birds.slice(1)){b.shot=rand(2.8,4);b.target=null;b.brain=0;b.hop=.7}
  for(const b of game.bullets)b.life=0;
}
function damage(a,points,attacker,head=false,force=2){
  if(a.hp<=0||game.finish)return;
  if(a===player){
    if(player.grace>0)return;
    player.grace=.48;game.hurt=.46;game.source=atan2(attacker.x-a.x,a.z-attacker.z);
    game.shake=max(game.shake,.09);sfx.play('hurt');
  }else{
    const d=dist(a,attacker)||1;
    a.dx=force*(a.x-attacker.x)/d;a.dz=force*(a.z-attacker.z)/d;
    a.flash=.14;
    if(attacker===player){
      game.hit=.24;game.critical=head;sfx.play('hit');
      a.target=player;a.brain=.58;
    }
  }
  a.hp-=points;
  if(a.hp>0)return;
  a.hp=0;
  if(a!==player){
    chips(a.x,1.42,a.z,24);
    sfx.play('ko',clamp(8/(dist(a,player)+1),.18,1));
    if(attacker===player){game.kills++;game.eliminated=1.2}
    if(a.id%2===1)game.kits.push({x:a.x,z:a.z});
  }
  if(!game.armed&&alive()<=4&&player.hp>0)armSet();
  if(a===player||alive()===1){
    game.finish=.82;game.won=player.hp>0;
    game.rank=game.won?1:alive()+1;
  }
}
function reload(){
  if(player.ammo>=6||player.reload>0)return;
  player.reload=1.08;sfx.play('reload');
}
function fire(){
  const p=player;
  p.ammo--;p.cool=.212;p.kick=1;game.shots++;sfx.play('shot');
  const vx=sin(p.yaw),vz=-cos(p.yaw),vy=Math.tan(p.pitch),y=1.46;
  const side=min((game.limit-Math.sign(vx)*p.x)/(abs(vx)||1e-7),(game.limit-Math.sign(vz)*p.z)/(abs(vz)||1e-7));
  let d=trace(p.x,y,p.z,vx,vy,vz,min(side,vy<0?-y/vy:90));
  let target=null,head=false,best=1e5,dolly=null;
  for(const cart of game.dollies||[]){
    if(cart.off)continue;
    const range=hitBox(p.x,y,p.z,vx,vy,vz,d,cart,.1);
    if(range<d){d=range;dolly=cart}
  }
  for(const a of game.birds.slice(1)){
    if(!a.hp||(a.id===11&&!game.entered))continue;
    const x=a.x-p.x,z=a.z-p.z,t=x*vx+z*vz;
    if(t<=0||t>d+.12)continue;
    const du=abs(vz*x-vx*z),h=y+t*vy-a.lift,extra=min(t*(touch?.052:.013),touch?1.04:.25);
    if(du>.54+extra||h<.12-extra||h>2.24+extra)continue;
    const ty=clamp(h,.33,2.05)+a.lift;
    if(trace(p.x,y,p.z,x,ty-y,z,1)<.995)continue;
    const score=du/(extra+.54)+max(0,abs(h-1.19)-.8)*.9+.014*t;
    if(score<best){best=score;target=a;head=h>1.59&&h<2.27&&du<.5+extra*.46}
  }
  if(target){
    d=dist(p,target);game.hits++;
    chips(target.x,clamp(y+d*vy,.48,2.2),target.z,7);
    damage(target,head?62:36,p,head,head?6:4);
  }else if(dolly){
    gimbalCrash(dolly);
  }else{
    const x=p.x+vx*d,z=p.z+vz*d,h=y+vy*d;
    if(game.broken<0&&abs(d-side)<.03&&h>0&&h<13){
      const v=wall(x,z);
      backdrop.mark(v.side,v.u,h,.64);sfx.play('crack',.44);
      if(game.armed)breakSet(x,z);
    }
    if(h<13)chips(x,h,z,4,3);
  }
  game.trails.push({x:p.x+vx*d,y:y+vy*d,z:p.z+vz*d,life:.065});
  if(p.ammo===0)reload();
}
// Local path planning only when cover breaks line of sight.
const M=55,nav=new Int16Array(M*M),queue=new Int16Array(M*M);
function nextCorner(a,dest){
  if(clearLine(a,dest,.2,.46))return dest;
  nav.fill(0);
  for(let b of game.solids){
    const x0=max(0,Math.ceil(b.x-b.w/2-.49)+27),x1=min(M,Math.floor(b.x+b.w/2+.49)+28);
    if(x0>=x1)continue;
    for(let z=max(0,Math.ceil(b.z-b.d/2-.49)+27);z<=min(M-1,Math.floor(b.z+b.d/2+.49)+27);z++)nav.fill(-1,z*M+x0,z*M+x1);
  }
  const cell=b=>Math.round(b.x)+27+(Math.round(b.z)+27)*M;
  const sx=cell(a),end=cell(dest),lim=Math.floor(game.limit-.45);
  queue[0]=sx;nav[sx]=-2;
  let count=1,best=sx,score=1e5;
  for(let j=0;j<count;j++){
    const i=queue[j],x=i%M-27,z=(i/M|0)-27,g=(x-dest.x)**2+(z-dest.z)**2;
    if(g<score){score=g;best=i}
    if(i===end||score<.5)break;
    for(let k of [1,-1,M,-M]){
      const n=i+k;
      if(nav[n]||abs(n%M-27)>lim||abs((n/M|0)-27)>lim)continue;
      nav[n]=i;queue[count++]=n;
    }
  }
  let point=dest;
  while(best!==sx&&best>0){
    point={x:best%M-27,z:(best/M|0)-27};
    if(clearLine(a,point,.2,.43))break;
    best=nav[best];
  }
  return point;
}
function think(a){
  const g=game;
  a.brain=rand(.24,.41);
  let best=null,score=1e6;
  const chase=g.broken>=0&&g.broken<8&&edge(a)<18;
  if(!chase)for(const b of g.birds){
    if(!b.hp||b===a||(b.id===11&&!g.entered))continue;
    const d=dist(a,b),s=d*(b===player&&alive()>5?1.24:1)*(a.target===b?.79:1)+(clearLine(a,b)?0:18);
    if(s<score){score=s;best=b}
  }
  a.target=best;
  a.visible=!!best&&clearLine(a,best);
  if(a.visible&&best===player&&dist(a,player)<4.9&&!a.saw&&a.rest<=0){
    a.panic=1.15;a.hop=.69;a.rest=5;a.shot=.47;a.flap=.68;
    sfx.play('panic',.8);
  }
  a.saw=a.visible&&best===player;
  if(!a.visible)a.corner=nextCorner(a,chase?g.exit:best||player);
}
function bot(a,dt){
  if(a.id===11&&!game.entered)return;
  if(a.hp===0){a.dead+=dt;return}
  for(const k of ['shot','brain','panic','rest','flap','flash','hop','stun','spin','joke','warning'])a[k]=max(0,a[k]-dt);
  if(a.brain<=0||(a.target&&!a.target.hp))think(a);
  if(a.joke<=0){
    a.strafe*=-1;a.joke=rand(1.55,3.3);
    if(a.base===3||a.base===5||Math.random()<.21)a.spin=.54;
    else if(a.base===2||a.base===1||Math.random()<.5)a.hop=.69;
    else a.flap=.44;
  }
  let target=a.target,goal=a.visible&&target?target:a.corner||player;
  const x=goal.x-a.x,z=goal.z-a.z,d=hypot(x,z)||.01,u=x/d,v=z/d;
  let sx=u,sz=v,run=game.broken>=0?3.9:2.7;
  a.lift=sin(a.hop/.69*PI)*.94;
  a.yaw=atan2(u,v)+a.spin*TAU/.54;
  if(a.visible&&target){
    const f=d>10?.85:d<4.2?-.98:.1,side=a.strafe*(a.flap>0?1.46:.68);
    sx=u*f-v*side;sz=v*f+u*side;
    if(a.shot<.3&&a.spin===0){a.warning=.12;run*=.24}
    if(a.shot<=0&&a.spin===0&&a.stun===0&&d<22&&clearLine(a,target)){
      let error=(a.panic>0?rand(.46,.84)*a.strafe:rand(-1,1)*((a.id===11?.061:.084)+.14/d));
      const ang=atan2(u,v)+error;
      a.shot=a.id===11?rand(.52,.83):rand(.86,1.52);
      a.wind=.21;
      const speed=a.id===11?16.5:13.7;
      game.bullets.push({x:a.x,y:1.26+a.lift,z:a.z,vx:sin(ang)*speed,vz:cos(ang)*speed,
        vy:-a.lift*speed/max(d,2),owner:a,life:2.5});
      sfx.play('enemy',clamp(4.2/(dist(a,player)+.5),.065,.68));
    }
  }
  if(a.panic>0||a.stun>0)run=.21;
  a.wind=max(0,a.wind-dt);
  a.stride=min(1,run*hypot(sx,sz)/2.4);a.step+=dt;
  a.act=a.stun>0||a.spin?'spin':a.hop?'hop':a.wind?'shoot':a.flap?'dodge':'walk';
  if(a.stun>0)a.yaw+=a.stun*19;
  move(a,(sx*run+a.dx)*dt,(sz*run+a.dz)*dt);
  a.dx*=Math.exp(-6*dt);a.dz*=Math.exp(-6*dt);
}
function walk(dt){
  const g=game,p=player;
  for(const k of ['grace','kick','cool','dash','rush'])p[k]=max(0,p[k]-dt*(k==='kick'?6.4:1));
  p.yaw+=input.turn*dt*2.4;p.pitch=clamp(p.pitch+input.tilt*dt*1.7,-.97,1.04);
  const s=sin(p.yaw),c=cos(p.yaw),m=hypot(input.x,input.z);
  const x=(input.z*s+input.x*c)/max(m,1),z=(-input.z*c+input.x*s)/max(m,1);
  if(input.dash&&p.dash<=0){
    p.dash=2.4;p.rush=.22;p.grace=.33;p.dx=m>.3?x:s;p.dz=m>.3?z:-c;
    sfx.play('dash');g.shake=.08;
    for(const a of g.birds)a.bonked=false;
  }
  input.dash=false;
  if(p.rush)move(p,p.dx*24*dt,p.dz*24*dt);
  else move(p,x*5.7*dt,z*5.7*dt);
  for(const a of g.birds.slice(1)){
    if(!a.hp||(a.id===11&&!g.entered))continue;
    let d=dist(p,a);
    if(p.rush&&d<1.58&&!a.bonked&&clearLine(p,a,.6)){
      a.bonked=true;a.stun=.75;a.hop=.63;
      a.dx=p.dx*38;a.dz=p.dz*38;
      if(g.armed&&g.broken<0&&edge({x:a.x+a.dx*.15,z:a.z+a.dz*.15})>=16)breakSet(a.x,a.z);
      damage(a,49,p,false,37);chips(a.x,1.1,a.z,12);sfx.play('panic');
    }else if(d<1.12&&d>0){
      const push=(1.12-d)*.59/d;
      move(a,(a.x-p.x)*push,(a.z-p.z)*push);
      move(p,(p.x-a.x)*push,(p.z-a.z)*push);
    }
  }
  p.stride+=(min(m,1)-p.stride)*min(1,10*dt);p.step+=dt*(5+5*p.stride);
  if(p.reload>0){
    p.reload=max(0,p.reload-dt);
    if(p.reload===0)p.ammo=6;
  }
  if(input.load)reload();input.load=false;
  if(input.fire&&!p.reload&&!p.cool&&p.ammo)fire();
  if(!g.entered&&g.broken>=0&&edge(p)>16.2){
    g.entered=true;
    const side=wall(p.x,p.z).side,boss=g.birds[11];
    Object.assign(boss,at(side,0,22.6));boss.hop=.69;boss.shot=1.22;
    g.directorAt=g.t;p.hp=min(100,p.hp+20);g.plus=.52;
    sfx.play('cut');notice('監督が参戦！　走るカメラを撃て！',3);
  }
  g.kits=g.kits.filter(b=>{
    if(p.hp>=100||dist(p,b)>1.25)return true;
    p.hp=min(100,p.hp+32);g.plus=.64;sfx.play('pickup');return false;
  });
}
// Camera dollies run on tracks. One well-timed shot showers nearby actors in flash powder.
function gimbalCrash(cart){
  const g=game;cart.off=5;
  chips(cart.x,1.68,cart.z,30);sfx.play('crash',.52);
  g.shake=.14;
  for(const a of g.birds.slice(1)){
    if(!a.hp||a.id===11&&!g.entered||dist(a,cart)>7||!clearLine(cart,a))continue;
    a.hop=.68;a.stun=1.4;
    damage(a,48,player,false,9);
  }
}
function cameras(dt){
  const g=game;
  for(const c of g.dollies){
    const t=g.broken*.62+.8*c.side-1.9;
    Object.assign(c,at(c.side,14.9*sin(t),17.86));c.dir=cos(t)<0?-1:1;
    if(c.off>0){c.off=max(0,c.off-dt);continue}
    for(const a of g.birds){
      if(!a.hp||dist(c,a)>1.12||a.id===11&&!g.entered||a.toss>g.t)continue;
      a.toss=g.t+1.45;
      const dir=at(c.side,1.8*c.dir,1.05);
      if(a===player){
        if(player.rush>0){gimbalCrash(c);continue}
        move(a,dir.x,dir.z);g.shake=.19;sfx.play('dash');
      }else{
        a.stun=1.06;a.hop=.69;a.dx=dir.x*9;a.dz=dir.z*9;
        sfx.play('panic',clamp(4/(dist(a,player)+1),.1,.65));
      }
    }
  }
}
function tick(dt){
  const g=game;g.t+=dt;
  for(const k of ['notice','hurt','hit','shake','eliminated','plus'])g[k]=max(0,g[k]-dt);
  if(g.broken>=0){
    g.broken+=dt;
    if(!g.finish)cameras(dt);
    if(!g.entered&&g.broken>2.35&&g.notice<.1)notice('セットの外へ！　スタジオに踏み込め',4);
  }else if(g.armed&&g.t-g.armedAt>7){
    const x=sin(player.yaw),z=-cos(player.yaw);
    const d=min((16-Math.sign(x)*player.x)/(abs(x)||1e-7),(16-Math.sign(z)*player.z)/(abs(z)||1e-7));
    breakSet(player.x+x*d,player.z+z*d);
  }else if(!g.armed&&g.t>38)armSet();
  if(!g.finish){
    walk(dt);
    for(const a of g.birds.slice(1))bot(a,dt);
    for(const b of g.bullets){
      if(b.life<=0)continue;
      b.life-=dt;
      const dx=b.vx*dt,dy=b.vy*dt,dz=b.vz*dt;
      if(trace(b.x,b.y,b.z,dx,dy,dz,1)<1){b.life=0;continue}
      b.x+=dx;b.z+=dz;b.y+=dy;
      if(edge(b)>g.limit){b.life=0;continue}
      for(const a of g.birds){
        if(!a.hp||a===b.owner||(a.id===11&&!g.entered))continue;
        if(dist(a,b)<(a===player?.455:.54)&&b.y>a.lift&&b.y<2.25+a.lift){
          damage(a,a===player?(b.owner.id===11?11:8):23,b.owner);
          chips(b.x,b.y,b.z,4);b.life=0;break;
        }
      }
    }
  }else{
    g.finish-=dt;
    if(g.finish<=0){endRound();return}
  }
  for(const b of g.bits){
    b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=12*dt;b.life-=dt;
  }
  for(const b of g.trails)b.life-=dt;
  for(const k of ['bullets','bits','trails'])g[k]=g[k].filter(b=>b.life>0);
}
