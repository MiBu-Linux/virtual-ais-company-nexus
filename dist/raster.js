// Scanline-independent, depth-buffered CPU fallback for browsers without WebGL.
function CPU(canvas){
 const T=THREE,ctx=canvas.getContext('2d',{alpha:false}),vp=new T.Matrix4(),m=new T.Matrix4(),cache=new WeakMap()
 const raw=[],proj=[],ps=[],fr=new T.Frustum()
 let savedColor,savedZ,valid=false
 let W,H,img,pixels,zbuf,tex,tw,th,opacity,light,red,green,blue
 function tri(a,b,c){
  let x=a[0],y=a[1],u=b[0]-x,v=b[1]-y,s=c[0]-x,t=c[1]-y,d=u*t-v*s
  if(Math.abs(d)<.04)return
  let l=Math.max(0,Math.ceil(Math.min(x,b[0],c[0]))),r=Math.min(W-1,Math.floor(Math.max(x,b[0],c[0]))),top=Math.max(0,Math.ceil(Math.min(y,b[1],c[1]))),bot=Math.min(H-1,Math.floor(Math.max(y,b[1],c[1])))
  if(l>r||top>bot)return
  let iz=a[2],bz=b[2]-iz,cz=c[2]-iz,U=a[3],V=a[4],bu=b[3]-U,cu=c[3]-U,bv=b[4]-V,cv=c[4]-V
  let packed=0xff000000|(blue<<16)|(green<<8)|red
  let dx=t/d,dy=-v/d
  for(let j=top;j<=bot;j++){
   let f=((l-x)*t-(j-y)*s)/d,g=((j-y)*u-(l-x)*v)/d
   // Clip the span against the three edge equations once per row.
   let lo=0,hi=r-l
   if(dx>0)lo=Math.max(lo,(-.00001-f)/dx);else if(dx<0)hi=Math.min(hi,(-.00001-f)/dx);else if(f<-.00001)continue
   if(dy>0)lo=Math.max(lo,(-.00001-g)/dy);else if(dy<0)hi=Math.min(hi,(-.00001-g)/dy);else if(g<-.00001)continue
   if(dx+dy<0)lo=Math.max(lo,(1.00001-f-g)/(dx+dy));else if(dx+dy>0)hi=Math.min(hi,(1.00001-f-g)/(dx+dy));else if(f+g>1.00001)continue
   lo=Math.ceil(lo);hi=Math.floor(hi)
   if(hi<lo)continue
   f+=dx*lo;g+=dy*lo
   let k=j*W+l+lo,end=k+hi-lo
   if(!tex&&opacity===1){let z=iz+bz*f+cz*g,dz=bz*dx+cz*dy;for(;k<=end;k++,z+=dz)if(z>zbuf[k]){pixels[k]=packed;zbuf[k]=z}continue}
   for(;k<=end;k++,f+=dx,g+=dy){
    let z=iz+bz*f+cz*g
    if(z<=zbuf[k])continue
    let col=packed,alpha=opacity
    if(tex){
     let tx=(U+bu*f+cu*g)/z,ty=(V+bv*f+cv*g)/z
     let q=tex[((ty-Math.floor(ty))*th|0)*tw+((tx-Math.floor(tx))*tw|0)]
     alpha*= (q>>>24)/255
     if(alpha<.005)continue
     col=0xff000000|(((q&255)*light)|0)|((((q>>8)&255)*light)<<8)|((((q>>16)&255)*light)<<16)
    }
    if(alpha>.998){pixels[k]=col;zbuf[k]=z}
    else{let old=pixels[k],h=1-alpha;pixels[k]=0xff000000|((old&255)*h+(col&255)*alpha)|((((old>>8)&255)*h+((col>>8)&255)*alpha)<<8)|((((old>>16)&255)*h+((col>>16)&255)*alpha)<<16)}
   }
  }
 }
 function project(a){let w=1/a[2];return [W*.5*(1+a[0]*w),H*.5*(1-a[1]*w),w,a[3]*w,a[4]*w]}
 function clipped(a,b,c){
 let q=[],prev=c
 for(let v of [a,b,c]){
 if((v[2]<.055)!=(prev[2]<.055)){let t=(.055-v[2])/(prev[2]-v[2]);q.push(project(v.map((f,i)=>f+(prev[i]-f)*t)))}
 if(v[2]>=.055)q.push(project(v));prev=v
 }
 if(q.length>=3)tri(q[0],q[1],q[2]);if(q.length===4)tri(q[0],q[2],q[3])
 }
 this.draw=(list,cam,w,h,freeze=false,reuse=false)=>{
 if(w!==W||h!==H){valid=false;canvas.width=W=w;canvas.height=H=h;img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W*H)}
 if(valid&&reuse){pixels.set(savedColor);zbuf.set(savedZ)}else{pixels.fill(0xffe6c8ad);zbuf.fill(0);valid=false}
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 fr.setFromProjectionMatrix(vp)
 for(let obj of (valid&&reuse?list.live:list.all)){
 if(obj===null){
  if(freeze){
   if(savedColor?.length!==pixels.length){savedColor=new Uint32Array(pixels.length);savedZ=new Float32Array(pixels.length)}
   savedColor.set(pixels);savedZ.set(zbuf);valid=true
  }
  continue
 }
 if(!obj.visible)continue
 if(!fr.intersectsObject(obj))continue
 let geo=obj.geometry
 let world=obj.matrixWorld.elements
 let dist=(world[12]-cam.position.x)**2+(world[13]-cam.position.y)**2+(world[14]-cam.position.z)**2
 if(dist>obj.far2)continue
 if(geo.lo&&dist>7)geo=geo.lo
 let att=geo.attributes,pos=att.position.array,uv=att.uv.array,idx=geo.index.array,mat=obj.material,rep=mat.map?.repeat
 let e=m.multiplyMatrices(vp,obj.matrixWorld).elements,vs=raw,out=31
 for(let n=0,i=0;n<pos.length;n+=3,i++){
 let x=pos[n],y=pos[n+1],z=pos[n+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[3]*x+e[7]*y+e[11]*z+e[15]
 out&=(X<-Z?1:0)|(X>Z?2:0)|(Y<-Z?4:0)|(Y>Z?8:0)|(Z<.055?16:0)
 let pt=vs[i]??=( [0,0,0,0,0] )
 pt[0]=X;pt[1]=Y;pt[2]=Z;pt[3]=rep?uv[i*2]*rep.x:0;pt[4]=rep?(1-uv[i*2+1])*rep.y:0
 if(Z>=.055){
 let q=proj[i]??=([0,0,0,0,0]),inv=1/Z
 q[0]=W*.5*(1+X*inv);q[1]=H*.5*(1-Y*inv);q[2]=inv;q[3]=pt[3]*inv;q[4]=pt[4]*inv;ps[i]=q
 }else ps[i]=null
 }
 if(out)continue
 let rgb=mat.rgb??=mat.color.getHex();opacity=mat.opacity;tex=null
 if(mat.map){let src=mat.map.image;tw=src.width;th=src.height;tex=cache.get(src);if(!tex||mat.map.version!==tex.rev){tex=new Uint32Array(src.getContext('2d').getImageData(0,0,tw,th).data.buffer);tex.rev=mat.map.version;cache.set(src,tex)}}
 let norm=att.normal.array,me=obj.matrixWorld.elements
 for(let j=0;j<idx.length;j+=3){
 let i=idx[j],k=idx[j+1],l=idx[j+2],a=ps[i],b=ps[k],c=ps[l]
 if(!a&&!b&&!c)continue
 if(a&&b&&c&&mat.side===0&&(b[0]-a[0])*(c[1]-a[1])>=(b[1]-a[1])*(c[0]-a[0]))continue
 let n=i*3,nx=norm[n],ny=norm[n+1],nz=norm[n+2]
 light=mat.isMeshBasicMaterial?1:Math.max(.35,Math.min(1,.78+.22*(nx*me[1]+ny*me[5]+nz*me[9])+.13*(nx*me[2]+ny*me[6]+nz*me[10])-.08*(nx*me[0]+ny*me[4]+nz*me[8])))
 red=(rgb>>16)*light|0;green=((rgb>>8)&255)*light|0;blue=(rgb&255)*light|0
 if(a&&b&&c)tri(a,b,c);else clipped(vs[i],vs[k],vs[l])
 }
 }
 ctx.putImageData(img,0,0)
 }
}
