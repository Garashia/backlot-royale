'use strict';
const overlay=$('overlay'),ctx=overlay.getContext('2d'),scene=$('scene');
const kit=mesh(),egg=mesh(),shadow=mesh(),shade=mesh(),parts=[null,mesh(),mesh(),mesh()];
kit.box(0,0,0,.67,.54,.29,'#ee3330');
kit.box(0,.27,0,.26,.14,.085,'#622739');
for(const k of [-1,1]){
  kit.box(0,0,.15*k,.34,.097,.02,'!#fff6dc');
  kit.box(0,0,.15*k,.098,.34,.02,'!#fff6dc');
}
egg.ball(0,0,0,.13,.135,.22,'!#ff6321',7,4);egg.ball(0,0,.086,.114,.12,.16,'!#fff5b3',7,4);
shadow.ball(0,0,0,.66,.006,.45,'!#a4563f',12,2);
shade.ball(0,0,0,.66,.006,.45,'!#252338',12,2);
parts[1].box(0,0,0,.06,.24,.042,'!#fffbe4');
parts[2].box(0,0,0,.062,.17,.049,'!#ffc02d');
parts[3].box(0,0,0,.075,.36,.12,'#bd7940');
let cpuBudget=310000,slowFrames=0;
let W,H,aspect,ratio,fov,portrait,globalTime=0,lastTime=0,frame=0,muted=false;
function resize(){
  W=innerWidth;H=innerHeight;aspect=W/H;portrait=aspect<=1;
  ratio=min(2,devicePixelRatio||1);
  overlay.width=Math.round(W*ratio);overlay.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  const r=min(ratio,Math.sqrt((soft?(mode==='home'?760000:cpuBudget):1950000)/(W*H)));
  scene.width=Math.round(W*r);scene.height=Math.round(H*r);
  if(gl)gl.viewport(0,0,scene.width,scene.height);
}
function clearWorld(){
  if(gl){gl.clearColor(.19,.7,.94,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
  else soft.clear();
}
function staticView(broken,t){
  function render(){
    if(broken>=0)studio.draw(t);
    backdrop.draw(broken);town.draw();
  }
  if(soft)soft.scenery(broken>=0&&broken<3?null:backdrop.version,render);
  else render();
  town.tumble(t);
}
function drawHome(t){
  const sway=soft?0:sin(t*.31)*.06;
  let x,y,z,yaw,sy=0;
  if(portrait){
    const size=min(.436,aspect*.875);
    const f=.94;
    z=9-2.63/(size*2*Math.tan(f/2));x=0;y=1.28;
    const top=.09+min(.85*aspect,.56)*.615;
    const cy=(top+.828)/2;
    const pitch=Math.atan((cy-.5)*2*Math.tan(f/2));
    gfx.camera(sway,y,9,0,pitch,f);
    yaw=-.2;
  }else{
    const f=clamp(1.38/aspect,.76,.96);
    z=9-2.63/(min(.777,aspect*.493)*2*Math.tan(f*.5));
    x=(9-z)*2*Math.tan(f*.5)*aspect*.215;
    // Keep the model clear of foreground props on very wide screens.
    if(aspect>2.22)x=(9-z)*2*Math.tan(f*.5)*aspect*.177;
    y=1.27;
    gfx.camera(sway,y,9,0,.015,f);
    yaw=-atan2(x,9-z)-.07;
  }
  staticView(-1,t);
  shadow.draw(x+.16,.033,z-.08,0,0,0,1.04);
  hero(x,sy,z,yaw,t,0,'idle',0);
  if(soft)soft.present();
  const clock=Math.floor(t*24),pad=n=>String(n).padStart(2,'0');
  $('clock').textContent=pad((clock/1440|0)%60)+':'+pad((clock/24|0)%60)+':'+pad(clock%24);
}
function world(){
  const g=game,p=player;
  const shake=g.shake*(g.shake>.13?.056:.061),yaw=p.yaw+rand(-shake,shake);
  const y=1.46+(p.stride<.035?0:sin(p.step*2)*p.stride*.026);
  const pitch=p.pitch+(soft?0:p.kick*.014)+rand(-shake,shake);
  fov=clamp(1.52/aspect,1.12,1.59)+p.rush*.67;
  gfx.camera(p.x,y,p.z,yaw,pitch,fov,clamp(g.broken*.5));
  staticView(g.broken,g.t);
  for(const a of g.birds.slice(1)){
    if((a.id===11&&!g.entered)||a.dead>=.64)continue;
    const d=dist(p,a),outside=edge(a)>16;
    const depth=(a.x-p.x)*sin(yaw)-(a.z-p.z)*cos(yaw);
    const side=(a.x-p.x)*cos(yaw)+(a.z-p.z)*sin(yaw);
    if(d>2&&(depth< -1.6||abs(side)>(depth+3.3)*Math.tan(fov/2)*aspect+1.9))continue;
    if(d<.76&&p.rush)continue;
    (outside?shade:shadow).draw(a.x+.08,.029,a.z-.04,0,0,0,.92-a.lift*.16);
    const dead=a.hp===0;
    push(a.x,a.lift+(dead?sin(a.dead*4.9)*1.65:0),a.z,0,0,dead?a.dead*8:0,dead?max(.002,1-a.dead*1.57):1);
    cast[a.base](0,0,0,a.yaw,a.step+a.id,dead?0:a.stride,dead?'dead':a.act,clamp(a.flash*6));
    pop();
  }
  for(const c of g.dollies||[])if(!c.off){
    shade.draw(c.x,.022,c.z,0,0,0,1.46);
    studio.runaway.draw(c.x,0,c.z,c.side*PI/2+c.dir*1.32,0,.065*sin(g.t*9));
  }
  for(const a of g.kits)kit.draw(a.x,.63+sin(g.t*3.7+a.x)*.073,a.z,g.t*1.7);
  for(const b of g.bullets)egg.draw(b.x,b.y,b.z,atan2(b.vx,b.vz));
  for(const a of g.bits)if(a.y>.01)parts[a.type].draw(a.x,a.y,a.z,a.rot+a.life*8,a.life*5,0,min(1,a.life*3));
  gun(aspect,g.t,p.kick,p.reload/1.08,p.stride,p.rush*2,p.step);
  if(soft)soft.present();
  hud(g,p);
}
function project(a,y){
  const dx=a.x-player.x,dz=a.z-player.z,u=sin(player.yaw),v=cos(player.yaw),q=cos(player.pitch),s=sin(player.pitch),z=u*dx-v*dz;
  const depth=z*q+(y-1.46)*s;
  if(depth<.07)return null;
  const scale=H/(2*Math.tan(fov/2)*depth);
  return [W/2+(dx*v+dz*u)*scale,H/2+((1.46-y)*q+z*s)*scale,scale];
}
function box(x,y,w,h,r=9,color='#211624cb'){
  ctx.fillStyle=color;ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
  ctx.fill();
}
function textAt(msg,x,y,size=16,color='#fff4d8',align='center',stroke=0){
  ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.font='900 '+size+'px system-ui,sans-serif';
  if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle='#24162a';ctx.lineJoin='round';ctx.strokeText(msg,x,y)}
  ctx.fillStyle=color;ctx.fillText(msg,x,y);
}
function hud(g,p){
  const cx=W*.5,cy=H*.5,small=H<545,unit=clamp(min(W,H)/650,.76,1.17),inset=small?12:clamp(min(W,H)*.03,20,36);
  ctx.save();
  for(const b of g.trails){
    const v=project(b,b.y);
    if(!v)continue;
    ctx.strokeStyle='#fff4a1a8';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(W*.5+min(.118*W,.176*H),H*.63);ctx.lineTo(v[0],v[1]);ctx.stroke();
  }
  let nearest=null,near=999;
  for(const a of g.birds.slice(1)){
    if(a.hp<=0||a.id===11&&!g.entered)continue;
    const d=dist(p,a);
    if(d<near){near=d;nearest=a}
    const v=project(a,2.78+a.lift);
    if(!v||v[0]<0||v[0]>W||v[1]<-45||!clearLine(p,a))continue;
    const [x,y]=v,w=clamp(v[2]*.83,22,60),hp=a.hp/(a.id===11?158:90);
    if(a.id===11)textAt('監督',x,y-15,16,'#ffcf27','center',3);
    else if(a.panic||a.warning||a.stun)textAt(a.panic?'!?':a.stun?'★★':'!',x,y-14,18,a.panic||a.stun?'#ffde45':'#ff5765','center',3);
    box(x-w/2-2,y-2,w+4,8,4,'#301e2a');box(x-w/2,y,w*hp,4,2,a.id===11?'#ffcb28':'#ff5451');
  }
  if(g.hurt||g.plus){
    const grd=ctx.createRadialGradient(cx,cy,H*.18,cx,cy,hypot(W,H)/2);
    grd.addColorStop(0,'#e0122900');grd.addColorStop(1,g.hurt?'#e01229':'#27d697');
    ctx.globalAlpha=g.hurt?clamp(g.hurt*1.8):g.plus*.8;ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  }
  if(g.hurt>0){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(g.source-p.yaw);
    ctx.strokeStyle='#ff361e';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,min(W,H)*.18,-2.05,-1.09);ctx.stroke();ctx.restore();
  }
  // Finder, six brass cartridge slots, countdown and clapper.
  const m=unit*(portrait?.94:1);
  ctx.save();ctx.translate(inset,inset);ctx.scale(m,m);
  box(0,0,144,48);ctx.fillStyle='#fa453d';ctx.beginPath();ctx.arc(18,15,5,0,TAU);ctx.fill();
  textAt('残り '+alive()+' 羽',32,15,16,'#fff5dd','left');textAt('撃破 '+g.kills,13,35,13,'#ffc931','left');
  textAt(Math.floor(g.t/60)+':'+String(Math.floor(g.t)%60).padStart(2,'0'),131,34,14,'#fff5dd','right');
  if(touch)ctx.translate(0,55);else ctx.translate(0,(H-inset*2)/m-54);
  box(0,0,172,54);
  textAt('✚',15,19,18,'#ff5653');textAt(Math.ceil(p.hp),31,18,19,'white','left');
  box(69,12,92,12,3,'#71545a');if(p.hp)box(69,12,.92*p.hp,12,3,p.hp<30?'#ff433e':'#62e5aa');
  for(let i=0;i<6;i++)box(10+i*13,33,9,13,3,i<p.ammo?'#ffcc32':'#7d6865');
  textAt(p.reload?'装填中':p.dash?'突進 '+p.dash.toFixed(1):'突進 OK',123,40,13,p.dash?'#ddd1ce':'#ffdb59');
  ctx.restore();
  if(!touch&&H>470&&W>980){
    textAt('WASD  移動    •    クリック  射撃    •    SPACE  突進    •    R  装填',cx,H-inset-13,13,'#fff8e9','center',3);
  }
  if(g.notice>0){
    const n=min(small?15:20,(W-30)/max(16,g.banner.length+2)),w=min(W-14,n*(g.banner.length+2));
    const y=touch&&(portrait||W<700)?inset+91:inset+unit*56;
    ctx.globalAlpha=clamp(g.notice*3);
    box(cx-w/2,y,w,n*2.04,9,'#271524e0');textAt(g.banner,cx,y+n,n,'#ffdc54');ctx.globalAlpha=1;
  }
  if(g.broken>=0&&!g.entered){
    const d=16.3-edge(p);
    textAt('STUDIO   '+max(0,Math.ceil(d))+' m',cx,cy+min(H*.19,95),16,'#ffde4d','center',4);
  }else if(nearest){
    const angleTo=angle(atan2(nearest.x-p.x,p.z-nearest.z)-p.yaw);
    if(abs(angleTo)>.63||!clearLine(p,nearest)){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(angleTo);
      const r=min(W,H)*.247;
      ctx.beginPath();ctx.moveTo(0,-r-10);ctx.lineTo(-8,-r+3);ctx.lineTo(8,-r+3);ctx.closePath();
      ctx.strokeStyle='#431727';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#ff8146';ctx.fill();ctx.restore();
    }
  }
  ctx.translate(cx,cy);
  const recoil=p.kick*8;
  for(let i=0;i<4;i++){
    ctx.rotate(PI*.5);box(-2,-16-recoil,4,10,2,'#24142c');box(-1,-15-recoil,2,8,2,'white');
  }
  box(-2,-2,4,4,2,'white');
  if(g.hit){
    ctx.save();ctx.rotate(PI/4);
    for(let i=0;i<4;i++){ctx.rotate(PI/2);box(-2,-22,4,13,2,g.critical?'#ffbc15':'#ff5352')}
    ctx.restore();
  }
  if(g.eliminated>.16)textAt('★  撃破  ★',0,45,19,'#ffd143','center',4);
  if(p.reload){
    ctx.strokeStyle='#ffcf33';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,25,-PI/2,TAU*(1-p.reload/1.08)-PI/2);ctx.stroke();
  }
  if(touch)$('dash').style.opacity=p.dash>0?.43:1;
  ctx.restore();
}
// Controls share the same simulation on desktop and touch devices.
const keys=new Set(),pointers=new Map();
let stickX=0,stickZ=0,mouseFire=false,hadLock=false;
function touchMode(on){
  touch=on;document.body.classList.toggle('touch',on);
}
function resetInput(){
  keys.clear();pointers.clear();mouseFire=false;stickX=stickZ=0;
  $('thumb').style.transform='';for(const key in input)input[key]=0;
}
function controls(){
  input.x=stickX+keys.has('KeyD')-keys.has('KeyA');
  input.z=stickZ+keys.has('KeyW')-keys.has('KeyS');
  input.turn=+keys.has('ArrowRight')-keys.has('ArrowLeft');
  input.tilt=+keys.has('ArrowUp')-keys.has('ArrowDown');
  input.fire=mouseFire||keys.has('KeyF')||[...pointers.values()].some(p=>p.kind==='fire');
}
function look(dx,dy,isTouch){
  const sensitivity=isTouch?2.96/clamp(W,370,810):.00265;
  player.yaw+=dx*sensitivity;
  player.pitch=clamp(player.pitch-dy*(isTouch?.00325:sensitivity),-.97,1.04);
}
function lock(){
  if(touch||document.pointerLockElement||!$('game').requestPointerLock)return;
  try{$('game').requestPointerLock()?.catch(()=>{})}catch{}
}
function release(){
  resetInput();hadLock=false;
  if(document.pointerLockElement)document.exitPointerLock();
}
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement){hadLock=true;return}
  if(hadLock&&mode==='play')pause();
  hadLock=false;
});
window.addEventListener('keydown',e=>{
  if(mode==='play'){
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
    if(!e.repeat){
      if(e.code==='KeyP'||e.code==='Escape'){pause();return}
      if(e.code==='Space')input.dash=true;
      if(e.code==='KeyR')input.load=true;
    }
    keys.add(e.code);
  }else if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')&&(mode==='paused'||mode==='help'))dismiss();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('mousemove',e=>{
  if(mode==='play'&&document.pointerLockElement)look(e.movementX,e.movementY,false);
});
$('game').addEventListener('pointerdown',e=>{
  if(mode!=='play'||e.target.closest('#pause'))return;
  e.preventDefault();
  const x=e.clientX,y=e.clientY,id=e.pointerId;
  let kind;
  if(e.pointerType==='mouse'){
    if(e.button!==0)return;
    mouseFire=true;kind='mouse';lock();
  }else{
    if(!touch)touchMode(true);
    if(e.target.closest('#dash')){input.dash=true;return}
    if(e.target.closest('#fire'))kind='fire';
    else if(x<W*.43&&![...pointers.values()].some(v=>v.kind==='move'))kind='move';
    else kind='look';
  }
  const p={kind,x,y};
  if(kind==='move'){
    const r=$('pad').getBoundingClientRect();
    if(e.target.closest('#pad')){p.x=r.x+r.width/2;p.y=r.y+r.height/2}
    p.max=r.width*.38;
  }
  pointers.set(id,p);
  try{$('game').setPointerCapture(id)}catch{}
  if(kind==='move')finger(e);
  if((kind==='fire'||kind==='mouse')&&!player.cool&&!player.reload&&!game.finish)fire();
});
function finger(e){
  const p=pointers.get(e.pointerId);
  if(!p||mode!=='play')return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(p.kind==='move'){
    const d=max(hypot(dx,dy),p.max);
    stickX=dx/d;stickZ=-dy/d;
    $('thumb').style.transform='translate('+stickX*p.max+'px,'+(-stickZ*p.max)+'px)';
  }else{
    if(p.kind!=='mouse'||!document.pointerLockElement)look(dx,dy,p.kind!=='mouse');
    p.x=e.clientX;p.y=e.clientY;
  }
}
function lift(e){
  const p=pointers.get(e.pointerId);
  if(!p)return;
  if(p.kind==='move'){stickX=stickZ=0;$('thumb').style.transform=''}
  if(p.kind==='mouse')mouseFire=false;
  pointers.delete(e.pointerId);
}
window.addEventListener('pointermove',finger);
for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,lift);
$('game').addEventListener('contextmenu',e=>e.preventDefault());
function switchMode(next){
  mode=next;
  $('home').hidden=mode!=='home'&&mode!=='help';
  $('tools').hidden=mode==='play'||mode==='help';
  $('game').hidden=mode!=='play';
  $('modal').hidden=mode==='play'||mode==='home';
  if(mode!=='play')release();
  else lock();
  if(mode==='home'||mode==='play')resize();
  if(mode==='home'){backdrop.reset();game=null}
}
function dialog(type,label,heading,action){
  switchMode(type);
  $('manual').hidden=type!=='help';
  $('stats').hidden=type!=='result';
  $('label').textContent=label;$('heading').textContent=heading;
  $('accept').textContent=action;$('exit').hidden=type==='help';
  $('panel').scrollTop=0;
  $('accept').focus({preventScroll:true});
}
function begin(){
  sfx.start();sfx.play('start');resetInput();
  startRound();switchMode('play');
}
function pause(){
  if(mode!=='play'||game.finish)return;
  dialog('paused','TIME OUT','一時停止','再開する');
}
function endRound(){
  const g=game;
  sfx.play(g.won?'win':'lose');
  dialog('result',g.won?'THAT’S A WRAP!':'CUT!',''+(g.won?'最後の一羽！':'第 '+g.rank+' 位 / 12 羽'),'もう一度');
  $('stats').innerHTML='<span><strong>'+g.kills+'</strong>撃破</span><span><strong>'+Math.floor(g.t)+'s</strong>生存時間</span><span><strong>'+Math.round(100*g.hits/max(1,g.shots))+'%</strong>命中率</span>';
}
function dismiss(){
  sfx.start();sfx.play('click');
  if(mode==='paused')switchMode('play');else switchMode('home');
}
$('play').onclick=begin;
$('pause').onclick=pause;
$('help').onclick=()=>{sfx.start();sfx.play('click');dialog('help','HOW TO PLAY','遊び方','プレイ')};
$('accept').onclick=()=>mode==='paused'?dismiss():begin();
$('close').onclick=dismiss;
$('exit').onclick=()=>{sfx.play('click');switchMode('home')};
$('audio').onclick=()=>{
  muted=!muted;sfx.start();sfx.mute(muted);sfx.play('click');
  $('soundIcon').setAttribute('href',muted?'#silent':'#volume');
  $('audio').setAttribute('aria-label',muted?'サウンドをオンにする':'サウンドをオフにする');
};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{$('full').hidden=true}
};
window.addEventListener('blur',pause);
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();lastTime=0});
scene.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
scene.addEventListener('webglcontextrestored',()=>location.reload());
let accumulated=0;
function animate(now){
  const dt=lastTime?clamp((now-lastTime)/1000,0,.12):0;
  lastTime=now;globalTime+=dt;
  if(mode==='play'){
    if(soft&&cpuBudget>165000){
      if(dt>.047)slowFrames++;
      else slowFrames=max(0,slowFrames-1);
      if(slowFrames>=12){
        cpuBudget=165000;
        resize();
      }
    }
    controls();
    accumulated+=dt;
    while(accumulated>=1/90&&mode==='play'){tick(1/90);accumulated-=1/90}
  }
  sfx.update(mode==='play',!!game&&game.broken>=0);
  if(mode==='play'||mode==='home'||mode==='help'){
    if(mode==='play'||now-frame>32){
      frame=now;clearWorld();ctx.clearRect(0,0,W,H);
      if(mode==='play')world();else drawHome(globalTime);
    }
  }
  requestAnimationFrame(animate);
}
touchMode(touch);resize();requestAnimationFrame(animate);
