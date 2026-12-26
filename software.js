// Canvas fallback for devices without a WebGL context. Reuse the same meshes,
// clipping triangles against the near plane before perspective division.
function makeSoftware(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  const near=.05, clipped=new Float64Array(12);
  let frame,pixels,depth,w,h,cx,cy,focal,view,eyeY,inside=0;
  function resize(){
    w=canvas.width; h=canvas.height; cx=(w-1)*.5; cy=(h-1)*.5;
    frame=ctx.createImageData(w,h);
    pixels=new Uint32Array(frame.data.buffer);
    depth=new Float32Array(w*h);
  }
  function clear(depthOnly=false){
    if(w!==canvas.width||h!==canvas.height)resize();
    depth.fill(0);
    if(!depthOnly)pixels.fill(0xffecbc38);
  }
  function present(){ctx.putImageData(frame,0,0)}
  function camera(x,y,z,yaw,pitch,fov,interior=0){
    if(w!==canvas.width||h!==canvas.height)resize();
    const c=cos(yaw),s=sin(yaw),p=sin(pitch),q=cos(pitch);
    view=mul([c,s*p,s*q,0,0,-q,p,0,s,-p*c,-c*q,0,0,0,0,1],mat(-x,-y,-z));
    focal=h*.5/Math.tan(fov*.5);
    inside=interior;eyeY=y;
  }
  let gradient=false,offset,slope,r0,g0,b0,dr,dg,db;
  function sky(i){
    const k=v[i+1]!==v[i+10]?i+9:i+18;
    const y=v[i]*m[1]+v[i+1]*m[5]+v[i+2]*m[9]+m[13];
    slope=1/(v[k]*m[1]+v[k+1]*m[5]+v[k+2]*m[9]+m[13]-y);
    offset=(eyeY-y)*slope;
    r0=255*v[i+6];g0=255*v[i+7];b0=255*v[i+8];
    dr=255*v[k+6]-r0;dg=255*v[k+7]-g0;db=255*v[k+8]-b0;
  }
  // Depth is 1/z, linear in screen coordinates. Scan spans instead of
  // evaluating all three edge equations for every pixel.
  function span(x,y,u,bx,by,bu,tx,ty,tu,rgba){
    if(y>by){let t=x;x=bx;bx=t;t=y;y=by;by=t;t=u;u=bu;bu=t}
    if(by>ty){let t=bx;bx=tx;tx=t;t=by;by=ty;ty=t;t=bu;bu=tu;tu=t}
    if(y>by){let t=x;x=bx;bx=t;t=y;y=by;by=t;t=u;u=bu;bu=t}
    const y0=Math.max(0,Math.ceil(y)), y1=Math.min(h,Math.ceil(ty));
    if(y0>=y1)return;
    const dx=(tx-x)/(ty-y),du=(tu-u)/(ty-y);
    const dux=(bu-u-(by-y)*du)/(bx-x-(by-y)*dx);
    const ab=(bx-x)/(by-y),bc=(tx-bx)/(ty-by);
    for(let j=y0;j<y1;j++){
      const a=x+(j-y)*dx,b=j<by?x+(j-y)*ab:bx+(j-by)*bc;
      const left=Math.max(0,Math.ceil(Math.min(a,b))),right=Math.min(w,Math.ceil(Math.max(a,b)));
      let z=u+(j-y)*du+(left-a)*dux;
      if(gradient){
        // Recover height on the sky panels, including triangles cut by the camera.
        const k=(view[6]+(j-cy)*view[5]/focal)*slope;
        for(let i=j*w+left,end=j*w+right;i<end;i++,z+=dux){
          if(z<depth[i])continue;
          const f=Math.max(0,Math.min(1,offset+k/z));
          depth[i]=z;pixels[i]=0xff000000|((b0+db*f)<<16)|((g0+dg*f)<<8)|(r0+dr*f);
        }
        continue;
      }
      for(let i=j*w+left,end=j*w+right;i<end;i++,z+=dux){
        if(z>=depth[i]){depth[i]=z;pixels[i]=rgba}
      }
    }
  }
  // Reject whole batches of nearby triangles together on CPU-only devices.
  const bounds=new WeakMap(), batch=48*27;
  function clusters(data){
    if(bounds.has(data))return bounds.get(data);
    const list=[];
    for(let i=0;i<data.length;i+=batch){
      let x=Infinity,y=Infinity,z=Infinity,a=-Infinity,b=-Infinity,c=-Infinity;
      const end=Math.min(data.length,i+batch);
      for(let k=i;k<end;k+=9){
        const u=data[k],v=data[k+1],w=data[k+2];
        x=Math.min(x,u);a=Math.max(a,u);
        y=Math.min(y,v);b=Math.max(b,v);
        z=Math.min(z,w);c=Math.max(c,w);
      }
      list.push((a+x)/2,(b+y)/2,(c+z)/2,Math.sqrt((a-x)**2+(b-y)**2+(c-z)**2)/2);
    }
    bounds.set(data,list);
    return list;
  }
  let v,m,flash,scale;
  function raster(i,x,y,z,a,b,c,r,s,t){
    const iz=1/z,ic=1/c,it=1/t;
    x=cx+x*focal*iz; y=cy+y*focal*iz;
    a=cx+a*focal*ic; b=cy+b*focal*ic;
    r=cx+r*focal*it; s=cy+s*focal*it;
    if(Math.max(x,a,r)<0||Math.min(x,a,r)>=w||Math.max(y,b,s)<0||Math.min(y,b,s)>=h)return;
    const area=(a-x)*(s-y)-(b-y)*(r-x);
    if(Math.abs(area)<.012)return;
    let red=v[i+6],green=v[i+7],blue=v[i+8];
    gradient=v[i+6]!==v[i+15]||v[i+6]!==v[i+24]||v[i+8]!==v[i+17]||v[i+8]!==v[i+26];
    if(gradient)sky(i);
    if(flash){red+=(1-red)*flash;green+=(.93-green)*flash;blue+=(.74-blue)*flash}
    const nx=v[i+3],ny=v[i+4],nz=v[i+5];
    if(nx||ny||nz){
      const k=area<0?scale:-scale;
      const q=(m[1]*nx+m[5]*ny+m[9]*nz)*k;
      const l=Math.max(0,.74*q+k*(-.51*(m[0]*nx+m[4]*ny+m[8]*nz)+.44*(m[2]*nx+m[6]*ny+m[10]*nz)));
      red=(red*(.77+.35*l+.07*q)+.035*(1-l))*(1-.08*inside);
      green=(green*(.725+.36*l+.072*q)+.013*(1-l))*(1-.024*inside);
      blue=(blue*(.79+.29*l+.06*q)+.025*(1-l))*(1+.056*inside);
    }
    const f=Math.min(1,Math.max(0,(Math.min(z,c,t)-6)/53)),fog=.58*f*f*(3-2*f);
    red+=(1-.56*inside-red)*fog; green+=(.80-.32*inside-green)*fog; blue+=(.59+.04*inside-blue)*fog;
    const rgba=0xff000000|(Math.min(255,blue*255)<<16)|(Math.min(255,green*255)<<8)|Math.min(255,red*255);
    span(x,y,iz,a,b,ic,r,s,it,rgba);
  }
  function clip(i,x,y,z,a,b,c,r,s,t){
    let n=0;
    for(let j=0;j<3;j++){
      if((z>=near)!==(c>=near)){
        const u=(near-z)/(c-z);
        clipped[n++]=x+(a-x)*u;clipped[n++]=y+(b-y)*u;clipped[n++]=near;
      }
      if(c>=near){clipped[n++]=a;clipped[n++]=b;clipped[n++]=c}
      let f=x;x=a;a=r;r=f;f=y;y=b;b=s;s=f;f=z;z=c;c=t;t=f;
    }
    const q=clipped;
    for(let j=3;j<n-3;j+=3)raster(i,q[0],q[1],q[2],q[j],q[j+1],q[j+2],q[j+3],q[j+4],q[j+5]);
  }
  function draw(data,model,lit=0){
    const p=mul(view,model);
    m=model;v=data;flash=lit;scale=1/(Math.hypot(m[0],m[1],m[2])||1);
    const list=clusters(data), fx=w*.5/focal,fy=h*.5/focal,rx=Math.sqrt(1+fx*fx),ry=Math.sqrt(1+fy*fy);
    for(let j=0,i=0;j<list.length;j+=4,i+=batch){
      const x=list[j],y=list[j+1],z=list[j+2],r=list[j+3]/scale;
      const cz=x*p[2]+y*p[6]+z*p[10]+p[14];
      if(cz+r<near||Math.abs(x*p[0]+y*p[4]+z*p[8]+p[12])>cz*fx+r*rx||
        Math.abs(x*p[1]+y*p[5]+z*p[9]+p[13])>cz*fy+r*ry)continue;
      renderBatch(data,p,i,Math.min(i+batch,data.length));
    }
  }
  function renderBatch(data,p,start,end){
    for(let i=start;i<end;i+=27){
      const ax=data[i],ay=data[i+1],az=data[i+2],
        bx=data[i+9],by=data[i+10],bz=data[i+11],
        cx=data[i+18],cy=data[i+19],cz=data[i+20];
      const z=ax*p[2]+ay*p[6]+az*p[10]+p[14],
        c=bx*p[2]+by*p[6]+bz*p[10]+p[14],
        t=cx*p[2]+cy*p[6]+cz*p[10]+p[14];
      if(z<near&&c<near&&t<near)continue;
      const x=ax*p[0]+ay*p[4]+az*p[8]+p[12],y=ax*p[1]+ay*p[5]+az*p[9]+p[13],
        a=bx*p[0]+by*p[4]+bz*p[8]+p[12],b=bx*p[1]+by*p[5]+bz*p[9]+p[13],
        r=cx*p[0]+cy*p[4]+cz*p[8]+p[12],s=cx*p[1]+cy*p[5]+cz*p[9]+p[13];
      if(z<near||c<near||t<near)clip(i,x,y,z,a,b,c,r,s,t);
      else raster(i,x,y,z,a,b,c,r,s,t);
    }
  }
  // Reuse the static scenery and depth buffer while the player aims from a standstill.
  let oldKey,bg,zmap;
  function scenery(revision,render){
    if(revision===null){oldKey=null;render();return}
    const key=[revision,w,h,focal,inside,...view].join('|');
    if(oldKey===key){pixels.set(bg);depth.set(zmap);return}
    render();
    if(!bg||bg.length!==pixels.length){bg=new Uint32Array(pixels.length);zmap=new Float32Array(bg.length)}
    bg.set(pixels);zmap.set(depth);oldKey=key;
  }
  return {camera,draw,clear,present,scenery};
}
