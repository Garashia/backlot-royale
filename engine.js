'use strict';
// Tiny flat-shaded WebGL renderer. Geometry is batched on construction and shared between instances.
const $ = id=>document.getElementById(id);
const gl=$('scene').getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});
const soft=gl?null:makeSoftware($('scene'));
const PI=Math.PI, TAU=2*PI, {cos,sin,hypot,abs,min,max,sqrt,atan2}=Math;
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x)), rand=(a,b)=>a+(b-a)*Math.random();
const gfx=soft||(()=>{
  let program=gl.createProgram();
  function stage(type,src){
    const s=gl.createShader(type);
    gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  stage(gl.VERTEX_SHADER,`
    uniform mat4 model;
    uniform mat3 view;
    uniform vec3 eye;
    uniform vec2 lens;
    uniform float flash;
    attribute vec3 pos, normal, rgb;
    varying mediump vec3 tint;
    varying mediump vec3 light;
    varying mediump float depth;
    void main(){
      vec3 p=(model*vec4(pos,1.)).xyz;
      vec3 q=view*(p-eye);
      gl_Position=vec4(q.xy*lens,-1.001*q.z-.10005,-q.z);
      depth=-q.z;
      tint=mix(rgb,vec3(1.,.93,.74),flash);
      vec3 n=mat3(model)*normal;
      light=dot(n,n)<0.00001?vec3(0.):normalize(n);
    }`);
  stage(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying mediump vec3 tint;
    varying mediump vec3 light;
    varying mediump float depth;
    uniform float indoor;
    void main(){
      vec3 n=gl_FrontFacing?light:-light;
      vec3 c=tint;
      if(dot(n,n)>0.01) {
        float key=dot(n, vec3(-.51,.74,.44));
        float l=max(0.,key);
        c*=vec3(.77,.725,.79)+vec3(.35,.36,.29)*l+vec3(.07,.072,.06)*n.y;
        c+=vec3(.035,.013,.025)*(1.-l);
        c=mix(c, c*vec3(.90,.97,1.07),indoor*.80);
      }
      gl_FragColor=vec4(mix(c,mix(vec3(1.,.80,.59),vec3(.44,.48,.63),indoor),smoothstep(6.,59.,depth)*.58),1.);
    }`);
  gl.linkProgram(program); if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const u={};
  for(const n of ['model','view','eye','lens','flash','indoor'])u[n]=gl.getUniformLocation(program,n);
  for(const n of ['pos','normal','rgb'])gl.enableVertexAttribArray(gl.getAttribLocation(program,n));
  const attrib=['pos','normal','rgb'].map(n=>gl.getAttribLocation(program,n));
  let bound;
  function camera(x,y,z,yaw,pitch,fov,interior=0){
    const c=cos(yaw),s=sin(yaw),p=sin(pitch),q=cos(pitch),f=1/Math.tan(fov/2);
    gl.uniform3f(u.eye,x,y,z);
    gl.uniformMatrix3fv(u.view,false,[c,-s*p,-s*q,0,q,-p,s,p*c,c*q]);
    gl.uniform2f(u.lens,f*gl.canvas.height/gl.canvas.width,f);
    gl.uniform1f(u.indoor,interior);
  }
  function draw(buf,size,m,lit){
    if(bound!==buf){
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);bound=buf;
      attrib.forEach((a,i)=>gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,12*i));
    }
    gl.uniformMatrix4fv(u.model,false,m);
    gl.uniform1f(u.flash,lit);
    gl.drawArrays(gl.TRIANGLES,0,size);
  }
  return {camera,draw};
})();
function mat(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,scale=1){
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),e=cos(roll),f=sin(roll),s=scale;
  return [(a*e+b*d*f)*s,c*f*s,(a*d*f-b*e)*s,0,(b*d*e-a*f)*s,c*e*s,(a*d*e+b*f)*s,0,b*c*s,-d*s,a*c*s,0,x,y,z,1];
}
function mul(a,b){
  if(!a)return b;
  const m=[];
  for(let j=0;j<16;j+=4){
    for(let i=0;i<3;i++)m.push(a[i]*b[j]+a[i+4]*b[j+1]+a[i+8]*b[j+2]+a[i+12]*b[j+3]);
    m.push(b[j+3]);
  }
  return m;
}
const stack=[];
function push(...args){stack.push(mul(stack[stack.length-1],mat(...args)))}
function pop(){stack.pop()}
function point(m,x,y,z,w=1){return [x*m[0]+y*m[4]+z*m[8]+w*m[12],x*m[1]+y*m[5]+z*m[9]+w*m[13],x*m[2]+y*m[6]+z*m[10]+w*m[14]]}
const colors=new Map();
function rgb(c){
  if(colors.has(c))return colors.get(c);
  const s=String(c).replace(/[!#]/g,''), n=typeof c==='number'?c:parseInt(s.length===3?s.split('').map(v=>v+v).join(''):s,16);
  const v=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];colors.set(c,v);return v;
}
function mesh(){
  let data=[],buf=null,len=0;
  function tri(a,b,c,col,col2=col,col3=col){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    const k=col[0]==='!'?0:1/(sqrt(x*x+y*y+z*z)||1);
    x*=k;y*=k;z*=k;
    data.push(...a,x,y,z,...rgb(col),...b,x,y,z,...rgb(col2),...c,x,y,z,...rgb(col3));
  }
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  function box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
    const m=mat(x,y,z,ry,rx,rz),p=[];
    for(let i=0;i<8;i++)p.push(point(m,(i&1?w:-w)/2,(i&2?h:-h)/2,(i&4?d:-d)/2));
    for(let [a,b,c,e] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])quad(p[a],p[b],p[c],p[e],col);
  }
  function cyl(x,y,z,rt,rb,h,col,n=10,rx=0,ry=0,rz=0){
    const m=mat(x,y,z,ry,rx,rz),a=point(m,0,h/2,0),b=point(m,0,-h/2,0);
    let u,v;
    for(let i=0;i<=n;i++){
      const s=sin(TAU*i/n),c=cos(TAU*i/n),p=point(m,s*rt,h/2,c*rt),q=point(m,s*rb,-h/2,c*rb);
      if(i){if(rt)tri(a,p,u,col); if(rb)tri(b,v,q,col);quad(p,q,v,u,col)}
      u=p;v=q;
    }
  }
  function ball(x,y,z,w,h,d,col,n=10,r=7,rx=0,ry=0,rz=0){
    const m=mat(x,y,z,ry,rx,rz);
    let row;
    for(let k=0;k<=r;k++){
      const lat=PI*(k/r-.5),l=cos(lat),p=[];
      for(let i=0;i<=n;i++){
        p.push(point(m,w*l*sin(TAU*i/n),h*sin(lat),d*l*cos(TAU*i/n)));
        if(i&&k)quad(row[i-1],row[i],p[i],p[i-1],col);
      }
      row=p;
    }
  }
  function add(other,...args){
    const m=mat(...args),d=other.data;
    for(let i=0;i<d.length;i+=9)data.push(...point(m,d[i],d[i+1],d[i+2]),...point(m,d[i+3],d[i+4],d[i+5],0),d[i+6],d[i+7],d[i+8]);
  }
  function draw(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,scale=1,flash=0){
    const m=mul(stack[stack.length-1],mat(x,y,z,yaw,pitch,roll,scale));
    if(soft){
      if(Array.isArray(data))data=new Float32Array(data);
      soft.draw(data,m,flash);return;
    }
    if(!buf){
      buf=gl.createBuffer();len=data.length/9;
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      data=new Float32Array(data);
    }
    gfx.draw(buf,len,m,flash);
  }
  return {tri,quad,box,cyl,ball,add,draw,get data(){return data}};
}
