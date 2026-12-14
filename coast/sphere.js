import {basis,initial,panoById} from './catalog.js?v=1214'
const rad=Math.PI/180, clamp=(t,a,b)=>Math.min(b,Math.max(a,t))
function image(src) {
  return new Promise((ok,no)=>{
    const i=new Image()
    i.decoding='async'
    i.onload=()=>ok(i)
    i.onerror=()=>no(Error('Panorama '+src))
    i.src=src
  })
}
function gpu(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power',preserveDrawingBuffer:true})
  if(!gl)return null
  const p=gl.createProgram()
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER,'out vec2 screen; void main(){vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);screen=uv*2.-1.;gl_Position=vec4(screen,0,1);}')
  shader(gl.FRAGMENT_SHADER,'precision highp float; in vec2 screen; out vec4 color; uniform vec3 eye,east,up; uniform sampler2D world; uniform float gain; void main(){vec3 d=normalize(eye+screen.x*east+screen.y*up);vec2 uv=vec2(.5+atan(d.x,d.y)/6.28318530718,.5-asin(clamp(d.z,-1.,1.))/3.14159265359);color=vec4(textureLod(world,uv,0.).rgb*gain,1.);}')
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  gl.useProgram(p)
  const uniforms=Object.fromEntries(['eye','east','up','gain'].map(k=>[k,gl.getUniformLocation(p,k)]))
  const tex=gl.createTexture(),T=gl.TEXTURE_2D;gl.bindTexture(T,tex)
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  const limit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
  return {
    limit,
    show(img){gl.bindTexture(T,tex);gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
      if(gl.getError()!==gl.NO_ERROR)throw Error('Texture budget')},
    paint(w,h,f,r,u,gain){
      gl.viewport(0,0,w,h);gl.uniform3fv(uniforms.eye,f);gl.uniform3fv(uniforms.east,r);gl.uniform3fv(uniforms.up,u)
      gl.uniform1f(uniforms.gain,gain);gl.drawArrays(gl.TRIANGLES,0,3)
    },
    release(){gl.bindTexture(T,tex);gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}
  }
}
// CPU fallback retains full spherical interaction without WebGL. No GPU is required to use the picture comparison either.
function cpu(canvas){
  const ctx=canvas.getContext('2d',{alpha:false}),holder=document.createElement('canvas')
  const src=holder.getContext('2d',{willReadFrequently:true})
  let values,width,height
  return {limit:4096,cpu:true,
    show(img){width=holder.width=img.naturalWidth;height=holder.height=img.naturalHeight;src.drawImage(img,0,0);values=src.getImageData(0,0,width,height).data;holder.width=1},
    paint(w,h,f,r,u,gain){
      if(!values)return
      const dst=ctx.createImageData(w,h),out=dst.data
      for(let j=0;j<h;j++){
        const ty=1-(j+.5)*2/h,ax=f[0]+ty*u[0],ay=f[1]+ty*u[1],az=f[2]+ty*u[2]
        for(let i=0;i<w;i++){
          const tx=(i+.5)*2/w-1,x=ax+tx*r[0],y=ay+tx*r[1],z=az+tx*r[2]
          const a=Math.floor(width*(.5+Math.atan2(x,y)/6.28318530718))%width
          const b=clamp(Math.floor(height*(.5-Math.atan2(z,Math.sqrt(x*x+y*y))/Math.PI)),0,height-1)
          const si=(b*width+a)*4,p=4*(j*w+i)
          out[p]=values[si]*gain;out[p+1]=values[si+1]*gain;out[p+2]=values[si+2]*gain;out[p+3]=255
        }
      }
      ctx.putImageData(dst,0,0)
    },
    release(){values=null}
  }
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function createTour(canvas,pins,onReady,onFail){
 let renderer=gpu(canvas)||cpu(canvas)
 let shot,pose,serial=0,running=false,gain=1,scheduled=0,spinning=false,last=0,links=[],open=false
 const touches=new Map()
 let origin,dist=0,lastMove=0,smaller=false,hideLabels
 function resize(){
   if(!shot)return
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const dpr=renderer.cpu?Math.min(1,1160/Math.max(w,h)):Math.min(devicePixelRatio||1,2,3456/Math.max(w,h))
   canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr))
   if(smaller!==(w/h<.95))pose=initial(shot,w/h)
   smaller=w/h<.95
   request()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas)
 function paint(t=performance.now()){
   scheduled=0
   if(!running||!shot)return
   if(spinning&&!touches.size&&t-lastMove>250){
     if(last)pose.yaw+=Math.min(50,t-last)*.003
     last=t;request()
   }else{last=0;if(spinning&&!touches.size)request()}
   const w=canvas.width,h=canvas.height,ratio=w/h
   const [f,r,u]=basis(pose.yaw,pose.pitch),q=Math.tan(pose.fov*rad/2)
   renderer.paint(w,h,f,r.map(x=>x*q*ratio),u.map(x=>x*q),gain)
   if(pins.hidden)return
   const pw=canvas.clientWidth,ph=canvas.clientHeight
   const hiddenFoot=document.getElementById('foot').classList.contains('folded')
   const lower=ph-(hiddenFoot?85:ph<555?112:pw<751?156:196)
   const upper=pw<751&&ph>555?124:83,occupied=[]
   for(const link of links){
      const w=dot(f,link.axis),x=Math.round(pw*.5+ph*.5*dot(r,link.axis)/(q*w)),y=Math.round(ph*.5*(1-dot(u,link.axis)/(q*w)))
      const outside=w<=0||y<upper||y>lower||x<24||x>pw-38||occupied.some(([a,b])=>Math.abs(x-a)<107&&Math.abs(y-b)<40)
      link.el.hidden=outside
      if(!outside){
        occupied.push([x,y]);link.el.style.transform='translate3d('+(x-14)+'px,'+(y-14)+'px,0)'
        link.el.classList.toggle('show',open&&pw>780&&x<pw-162&&occupied.length<3)
        link.el.classList.toggle('reverse',x>pw-136)
      }
   }
 }
 function request(){if(!scheduled&&running)scheduled=requestAnimationFrame(paint)}
 function setLinks(t){
    pins.replaceChildren()
    links=t.links.map(([id,yaw,pitch])=>{
      const el=document.createElement('a'),b=document.createElement('b')
      b.textContent=panoById[id].name;el.append(b);el.href='#p/'+id;el.className='pin';el.hidden=true
      el.setAttribute('aria-label','前往'+b.textContent)
      pins.append(el);return {axis:basis(yaw,pitch)[0],el}
    })
    open=true;clearTimeout(hideLabels)
    hideLabels=setTimeout(()=>{open=false;request()},4100)
 }
 async function show(t){
   const token=++serial
   shot=t;running=false;touches.clear();origin=null
   delete canvas.dataset.resolution
   pose=initial(t,canvas.clientWidth/canvas.clientHeight)
   setLinks(t);resize()
   const economize=navigator.connection?.saveData||renderer.limit<8192||navigator.deviceMemory<4||matchMedia('(max-width:750px)').matches
   const tiers=economize?['lo','spheres']:['lo','retina']
   if(renderer.limit<4096||navigator.connection?.saveData)tiers.length=1
   let loaded=false
   for(const tier of tiers){
     if(token!==serial)return
     try{
       const img=await image('./coast/'+tier+'/'+t.id+'.webp')
       if(token!==serial)return
       renderer.show(img);canvas.dataset.resolution=String(img.naturalWidth);running=true;paint()
       if(!loaded){loaded=true;onReady(t)}
     }catch(e){
       if(token!==serial)return
       if(tier==='retina')tiers.push('spheres')
       if(!loaded&&tier===tiers.at(-1))onFail(e)
     }
   }
 }
 function update(){pose.pitch=clamp(pose.pitch,-88,88);pose.fov=clamp(pose.fov,24,99);pose.yaw%=360;open=false;lastMove=performance.now();request()}
 function measure(){
   const [p,v]=Array.from(touches.values())
   if(!p){origin=null;dist=0;return}
   origin=v?[(p[0]+v[0])/2,(p[1]+v[1])/2]:p
   dist=v?Math.hypot(p[0]-v[0],p[1]-v[1]):0
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!running||e.button>0)return
   touches.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);measure()
 })
 canvas.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId)||!origin||!running)return
   const prev=origin,d=dist;touches.set(e.pointerId,[e.clientX,e.clientY]);measure()
   const factor=pose.fov/canvas.clientHeight
   pose.yaw-=(origin[0]-prev[0])*factor;pose.pitch+=(origin[1]-prev[1])*factor
   if(d>18&&dist>18)pose.fov*=d/dist
   update()
 })
 for (const ev of ['lostpointercapture','pointerup','pointercancel'])canvas.addEventListener(ev,e=>{touches.delete(e.pointerId);measure();request()})
 canvas.addEventListener('wheel',e=>{if(!running)return;e.preventDefault();pose.fov*=Math.exp(clamp(e.deltaY*(e.ctrlKey?.011:.0013),-.26,.26));update()},{passive:false})
 canvas.addEventListener('dblclick',()=>{if(running){pose.fov=pose.fov<39?initial(shot,canvas.width/canvas.height).fov:32;update()}})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;serial++})
 canvas.addEventListener('webglcontextrestored',()=>{renderer=gpu(canvas);if(shot)show(shot)})
 return {
   show,resize,request,
   hide(){serial++;shot=null;running=false;links=[];touches.clear();pins.replaceChildren();renderer.release()},
   spin(on){spinning=on;lastMove=0;request()},
   exposure(g){gain=g;request()},
   reset(){if(shot){pose=initial(shot,canvas.width/canvas.height);update()}},
   move(dx,dy){if(shot){pose.yaw+=dx*pose.fov/9;pose.pitch+=dy*pose.fov/9;update()}},
   zoom(a){if(shot){pose.fov*=a;update()}},
   capture(){paint();return canvas.toDataURL('image/jpeg',.96)}
 }
}
