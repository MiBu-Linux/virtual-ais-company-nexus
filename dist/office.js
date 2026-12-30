(()=>{
const T=THREE,canvas=$('world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.055,100),pi=Math.PI,half=pi/2
let viewportW=0,viewportH=0,gl,soft,quality=1,dirty=true,walk=true,W,H,focus=-1,yaw=0,pitch=-.105,keys={},press=null,lastDraw=0,lastTime=0,moving=false
try{let context=canvas.getContext('webgl2',{alpha:false,antialias:false})||canvas.getContext('webgl',{alpha:false,antialias:false});if(context)gl=new T.WebGLRenderer({canvas,context,antialias:false})}catch{}
if(!gl)soft=new CPU(canvas)
const dark=0x202838,black=0x101926,steel=0x414f62,cream=0xe6e5e0,oak=0xd69861,wood=0x9c5e40,purple=0xb397ff
let seed=24683
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const materials={},geometry={},desks=[],walls=[],all=[],screenCanvases=[]
function mat(c){if(typeof c==='object')return c;return materials[c]??=new T.MeshLambertMaterial({color:c})}
const lit=c=>new T.MeshBasicMaterial({color:c}),white=lit(0xfffcf4),purpleLight=lit(0xc0adff),gold=lit(0xffcb82)
function group(parent,x,y,z,rot=0){let a=new T.Group();a.position.set(x,y,z);a.rotation.y=rot;parent.add(a);return a}
function mesh(g,geo,c,x,y,z){let a=new T.Mesh(geo,mat(c));a.position.set(x,y,z);g.add(a);all.push(a);return a}
function box(g,x,y,z,w,h,d,c){let k=[w,h,d].join();return mesh(g,geometry[k]??=new T.BoxGeometry(w,h,d),c,x,y,z)}
function ball(g,x,y,z,w,h,d,c){let k='s'+[w,h,d];return mesh(g,geometry[k]??=new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z)}
function tube(g,x,y,z,r,h,c,b=r,n=12){let k='c'+[r,h,b,n];return mesh(g,geometry[k]??=new T.CylinderGeometry(r,b,h,n),c,x,y,z)}
function link(g,a,b,r,c,r2=r){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),p=A.lerp(B,.5),o=tube(g,p.x,p.y,p.z,r,v.length(),c,r2,9);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function surface(w,h,paint,trans=false){let a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshBasicMaterial({map:t,transparent:trans,depthWrite:!trans,side:T.DoubleSide})}
function panel(g,x,y,z,w,h,c,ry=0,rx=0){let a=mesh(g,new T.PlaneGeometry(w,h),c,x,y,z);a.rotation.set(rx,ry,0,'YXZ');return a}
function label(text,bg,fg='#ffffff',size=66){return surface(1024,180,(c,w,h)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.fillStyle=fg;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.shadowBlur=bg?0:16;c.shadowColor=fg;c.fillText(text,w/2,h/2,995)},!bg)}
function glow(c,x,y,r,color){let gradient=c.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'transparent');c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)}
const sky=surface(2048,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,410);['#679ddd','#b7dafa','#ffe5cf','#eaa389'].forEach((col,i)=>g.addColorStop(i/3,col));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<3;j++)for(let x=0;x<w;){let width=28+rnd()*100,y=185+rnd()*170+j*38;c.fillStyle=['#a4b9d1','#879ab7','#4c6284'][j];c.fillRect(x,y,width,h-y);c.fillRect(x+8,y-10,width/3,10);for(let t=y+6;t<h;t+=10)for(let k=x+5;k<x+width-4;k+=9){c.fillStyle=rnd()>.9?'#ffe6b7':'#ffffff35';c.fillRect(k,t,5,5)}x+=width+3}
 glow(c,1290,140,390,'#fff2e1')
})
let floor=surface(1400,1800,(c,w,h)=>{
 c.fillStyle='#72819c';c.fillRect(0,0,w,h)
 for(let j=0;j<18;j++)for(let i=0;i<14;i++){c.fillStyle=(j+i)%2?'#ffffff08':'#0006220b';c.fillRect(i*100,j*100,99,99)}
 for(let i=0;i<75000;i++){c.fillStyle=i%2?'#ffffff18':'#1425371c';c.fillRect(rnd()*w,rnd()*h,2,1)}
 for(let j=0;j<18;j++){
 let y=j*100
 for(let i=0;i<3;i++){c.fillStyle='hsl(216 25% '+(73+rnd()*4)+'%)';c.fillRect(553+i*98,y,97.3,99.3)}
 }
 for(let x of [559,841]){
 c.fillStyle='#d4edff';c.fillRect(x,0,1.6,h)
 for(let j=0;j<12;j++)glow(c,x,150*j,92,'#6885de53')
 }
 for(let x of [622,778])for(let y=42;y<h;y+=240){glow(c,x,y,105,'#ffffffe0')}
 for(let y of [390,720,1083,1380]){c.save();c.transform(1,-.28,0,1,0,y);let g=c.createLinearGradient(0,0,1250,0);g.addColorStop(0,'#ffffffe8');g.addColorStop(.6,'#b7dfff26');g.addColorStop(1,'#97c2e000');c.fillStyle=g;for(let i=0;i<3;i++)c.fillRect(0,i*90,1300,81);c.restore()}
 for(let x of [218,464,936,1182])for(let y of [222,534,928,1230])glow(c,x,y,134,'#14283d94')
 for(let x of [374,1026])for(let y of [725,1084]){c.fillStyle='#0c162733';c.fillRect(x-220,y,440,14)}

 for(let i of [550,847]){c.fillStyle='#313947';c.fillRect(i,0,3,h)}
 for(let x of [100,1300])for(let y of [100,590,1150,1730])glow(c,x,y,460,'#fff2dbac')
 for(let x of [394,1006])for(let y of [310,630,925,1230])glow(c,x,y,185,'#111627ca')
 for(let y of [0,1800])for(let x=0;x<1400;x+=100)glow(c,x,y,120,'#13203899')
})
panel(scene,0,0,0,14,18,floor,0,-half)
const shadow=surface(128,128,c=>glow(c,64,64,64,'#040816c0'),true)
function shade(g,x,y,z,w,d){let a=panel(g,x,y,z,w,d,shadow,0,-half);a.renderOrder=1}
const wall=(x,z,w,d)=>walls.push([x,z,w/2+.21,d/2+.21])
const glass=surface(512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,96,h);g.addColorStop(0,'#93b7f147');g.addColorStop(.6,'#93c4ff0e');g.addColorStop(1,'#789ab14a');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.transform(1,0,-.52,1,100,0);c.fillStyle='#f0fbff10';for(let x of [36,108,392])c.fillRect(x,0,x===36?64:13,h)
},true)
const worktop=surface(512,256,(c,w,h)=>{
 c.fillStyle='#d8a270';c.fillRect(0,0,w,h)
 for(let i=0;i<3200;i++){c.fillStyle=i%2?'#864e2b14':'#f3d9aa1f';c.fillRect(rnd()*w-40,rnd()*h,rnd()*140,1)}
 glow(c,258,64,126,'#331e2492');glow(c,258,193,113,'#6987bd64');glow(c,87,198,33,'#40292480');glow(c,420,60,55,'#2317276b')
})
const glowMat=surface(128,128,c=>glow(c,64,64,64,'#ffd58c90'),true)

function pane(x,z,width,rot=0){
 let g=group(scene,x,0,z,rot);wall(x,z,rot?.05:width,rot?width:.05)
 panel(g,0,1.51,0,width,3,glass).renderOrder=3
 for(let y of [.045,2.96])box(g,0,y,0,width,.09,.07,black)
 for(let y of [.89,.94])box(g,0,y,0,width,.014,.017,cream)
 for(let i=0;i<=Math.ceil(width/2);i++)box(g,-width/2+i*width/Math.ceil(width/2),1.5,0,.044,3,.062,black)
}
const pot=0xf0e8d9
function plant(g,x,y,z,f){
 let b=group(g,x,y,z);b.scale.setScalar(f);shade(b,0,.012,0,1.1,1.1)
 tube(b,0,.22,0,.26,.44,pot,.19);tube(b,0,.445,0,.235,.018,0x44332e)
 for(let i=0;i<13;i++){let a=i*2.4,r=.08+rnd()*.29,h=.5+rnd()*.6,leaf=ball(b,r*Math.sin(a)*.67,.43+h*.54,r*Math.cos(a)*.67,.068,h*.52,.016,[0x417652,0x5d985e,0x1d6650,0x8dae53][i%4]);leaf.rotation.set(.25+r*.9,a,0,'YXZ')}
}
scene.background=new T.Color(0xbfdbef)
scene.add(new T.HemisphereLight(0xfff7f0,0xc0c7e4,2.05))
let sun=new T.DirectionalLight(0xffeed9,1.45);sun.position.set(-5,8,3);scene.add(sun)

for(let z=-9;z<9;z+=1.5)box(scene,0,3.095,z,14,.009,.012,0x79849e)
for(let x=-6;x<=6;x+=1.5)box(scene,x,3.095,0,.012,.009,18,0x79849e)
for(let s of [-1,1])for(let z of [3.9,.15,-3.65,-6.8]){
 let x=5.28*s
 tube(scene,x,2.77,z,.014,.69,dark)
 tube(scene,x,2.39,z,.076,.175,black,.184)
 tube(scene,x,2.295,z,.178,.018,gold)
 panel(scene,x,2.275,z,1.68,1.68,glowMat,0,-half)
}

for(let s of [-1,1]){
 panel(scene,7*s,1.55,0,18,3.2,sky,-s*half)
 for(let z=-9;z<=9;z+=1.5)box(scene,s*6.96,1.55,z,.11,3.1,.07,dark)
 for(let y of [.23,2.87])box(scene,6.94*s,y,0,.16,.44,18,cream)
 box(scene,6.87*s,.55,0,.15,.06,18,dark)
 for(let z of [-8,-3.9,1.4,6.9])plant(scene,s*6.2,0,z,1.35)
 for(let z of [-6.6,-2.5,1.6,5.7]){
 for(let r of [-1,1])box(scene,3.6*s+r*1.5,3.02,z,.07,.07,2.45,white)
 for(let r of [-1,1])box(scene,3.6*s,3.02,z+r*1.2,3.06,.07,.065,white)
 }
 box(scene,s*1.48,2.99,0,.14,.24,18,dark);box(scene,s*1.39,2.91,0,.035,.04,18,gold)
 for(let z of [-7,-4,-1,2,5,8])tube(scene,s*.91,3.065,z,.09,.08,white)
 for(let z of [-3.8,2.9]){box(scene,5.62*s,.44,z,1.31,.86,1.6,cream);box(scene,5.62*s,.89,z,1.38,.05,1.68,oak);plant(scene,5.55*s,.93,z,.55);wall(5.62*s,z,1.38,1.68)}
 pane(s*4.25,-1.62,5.5)
 pane(s*1.52,-3.45,3.66,half);pane(s*1.52,-7.95,2.1,half)
 for(let z of [-1.52,5.75]){plant(scene,s*1.76,0,z+.46,.86);wall(s*1.76,z+.46,.48,.48)}
}
for(let s of [-1,1]){
 panel(scene,0,1.55,s*9,14,3.1,sky,s>0?pi:0)
 for(let x=-7;x<=7;x+=1.4)box(scene,x,1.55,s*8.95,.065,3.1,.08,dark)
 let g=group(scene,0,0,s*8.86,s>0?pi:0)
 box(g,0,1.55,0,3.05,3.1,.12,dark)
 for(let x=-1.46;x<=1.47;x+=.115)box(g,x,1.55,.09,.077,3.1,.09,wood)
 box(g,0,1.76,.17,2.65,.85,.08,black);panel(g,0,1.78,.22,2.4,.51,label('N E X U S',null,'#f1e7ff',136))
 box(g,0,.13,.16,2.95,.044,.05,purpleLight)
 for(let x of [-1.85,1.85])plant(g,x,0,.47,1.26)
}
const ceiling=surface(1120,1440,(c,w,h)=>{
 c.fillStyle='#8492ad';c.fillRect(0,0,w,h)
 for(let j=0;j<12;j++)for(let i=0;i<14;i++){
 c.fillStyle=(j+i)%2?'#ffffff10':'#061c4110';c.fillRect(i*80,j*120,79,119)
 }
 for(let x of [180,330,790,940])for(let y of [170,490,810,1130,1450])glow(c,x,y,205,'#f2faffc9')
 for(let x of [476,644])for(let y=80;y<h;y+=240)glow(c,x,y,124,'#ffeee080')
 for(let x of [442,678]){
 let f=c.createLinearGradient(x-60,0,x+60,0);f.addColorStop(0,'#5274ee00');f.addColorStop(.5,'#758dffcf');f.addColorStop(1,'#5274ee00')
 c.fillStyle=f;c.fillRect(x-60,0,120,h)
 }
})
panel(scene,0,3.099,0,14,18,ceiling,0,half)
const reflections=surface(512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 for(let [f,k] of [[0,'#fff3d830'],[.52,'#d3edff06'],[1,'#3384ff50']])g.addColorStop(f,k)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let k=0;k<6;k++){c.fillStyle='#d5efff32';c.fillRect(0,175+k*3,w,1)}
 c.fillStyle='#fff9';c.fillRect(0,170,w,1.3);c.fillRect(0,194,w,1.3)
 c.globalAlpha=.14;c.strokeStyle='#e2f5ff';c.lineWidth=3
 c.beginPath();c.moveTo(0,4);c.lineTo(120,54);c.lineTo(490,54);c.stroke()
},true)
function department(s,n,title,z){
 const x=s*4.25
 const sign=surface(1024,106,(c,w,h)=>{
 c.fillStyle='#111f38';c.fillRect(0,0,w,h)
 c.fillStyle='#ffc562';c.fillRect(s<0?w-119:0,0,119,h)
 c.fillStyle='#172644';c.font='bold 64px Arial';c.textAlign='center';c.fillText(n,s<0?w-60:60,76)
 c.fillStyle='#f0f7ff';c.font='bold 51px Arial';c.fillText(title,s<0?538:486,70,645)
 })
 box(scene,x,2.565,z,5.51,.49,.1,dark)
 panel(scene,x,2.565,z+.054,5.51,.49,sign)
 box(scene,x,2.304,z,5.49,.018,.099,lit(0xffc664))
 box(scene,1.535*s,1.5,z,.11,3,.105,dark)
 box(scene,1.467*s,1.52,z,.021,2.95,.065,lit(0xb7dafa))
}
for(let s of [-1,1]){
 department(s,s<0?'01':'02',s<0?'D E S I G N':'E N G I N E E R I N G',-1.47)
 // A second glass-fronted work bay near reception.
 pane(s*4.25,1.84,5.5)
 department(s,s<0?'03':'04',s<0?'M A N A G E M E N T':'F I N A N C E',1.94)
 panel(scene,4.25*s,1.51,1.864,5.46,3,reflections).renderOrder=3
 panel(scene,4.25*s,1.51,-1.6,5.46,3,reflections).renderOrder=3
 for(let z of [1.84,-1.62]){
  box(scene,4.25*s,.163,z,5.45,.287,.082,0x1e304b)
  box(scene,4.25*s,.313,z,5.45,.018,.092,lit(0x87b6d5))
 }
}
const seatCloth=surface(192,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#152131');g.addColorStop(.5,'#405369');g.addColorStop(1,'#182431')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#0a152796';for(let i=0;i<w;i+=4)c.fillRect(i,0,2,h)
 for(let j=0;j<h;j+=5)c.fillRect(0,j,w,1)
})
const keyboard=surface(448,138,(c,w,h)=>{
 c.fillStyle='#0c1123';c.fillRect(0,0,w,h)
 for(let k=0;k<5;k++)for(let l=0;l<15;l++){
  let x=5+l*29;c.fillStyle='#536888';c.fillRect(x,5+26*k,26,23);c.fillStyle='#1c293c';c.fillRect(x,7+26*k,26,21);c.fillStyle='#d5edff';c.fillRect(x+8,15+26*k,7,3)
 }
 c.fillStyle='#3c4859';c.fillRect(123,6,175,21)
})
const deskLamp=surface(256,140,(c,w,h)=>{glow(c,128,70,70,'#739bff4a')},true)

function screen(c,i){
 let j=order.indexOf(i),a=p(),palette=['#9880ff','#fe9e77','#41d9bc','#85ccf7'],col=palette[i%4]
 c.fillStyle='#111932';c.fillRect(0,0,512,300);c.fillStyle='#23304d';c.fillRect(0,0,512,49)
 c.fillStyle=col;c.font='bold 20px Arial';c.fillText('N / 0'+(i+1),17,32);c.fillStyle='#ffffff';c.font='bold 21px v, sans-serif';c.textAlign='right';c.fillText(roles[i],484,32);c.fillText(a.title,485,84,450);c.textAlign='left'
 if(i===5||i===6){['const app = nexus.create()','   await team.sync(project)','   return { id, status, files }','test("workflow", run)','   build.preview()'].forEach((t,k)=>{c.fillStyle=palette[k%4];c.font='17px monospace';c.fillText(t,26,118+k*25)})}
 else if(i===1||i===4){for(let k=0;k<4;k++){c.fillStyle=palette[k];c.fillRect(24+119*k,112,107,114);c.fillStyle='#fff9';c.beginPath();c.arc(76+k*119,170,15+k*6,0,2*pi);c.fill()}}
 else{for(let k=0;k<13;k++){let h=20+(k*41+i*22)%107;c.fillStyle=k%3?col:'#3a4672';c.fillRect(24+k*36,232-h,24,h)}}
 c.fillStyle='#374056';c.fillRect(22,270,466,8);c.fillStyle=col;c.fillRect(22,270,466*a.n/8,8)
}
// Circumference profiles (height, half width, depth radius, forward offset).
function profile(parent,rings,color,N=16){
 const v=[],uv=[],ix=[]
 rings.forEach(([y,w,r,z=0],j)=>{
 for(let k=0;k<=N;k++){let a=2*pi*k/N;v.push(w*Math.sin(a),y,z+r*Math.cos(a));uv.push(k/N,j/(rings.length-1))
 let n=j*(N+1)+k;if(j&&k)ix.push(n-N-2,n-N-1,n,n-N-2,n,n-1)}
 })
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 return mesh(parent,g,color,0,0,0)
}
const vectorUp=new T.Vector3(0,1,0),tmpVec=new T.Vector3()
function poseBone(b,a,z){
 tmpVec.subVectors(z,a);b.position.copy(a).lerp(z,.5);b.scale.y=tmpVec.length()/.25;b.quaternion.setFromUnitVectors(vectorUp,tmpVec.normalize())
}
const halfTone=(c,v)=>new T.Color(c).multiplyScalar(v).getHex()
function worker(g,i,top,skin,hair,long){
 const torso=group(g,0,.57,0),face=group(torso,0,.558,.058)
 const shirtShade=halfTone(top,.62),jaw=halfTone(skin,.69),highlight=halfTone(hair,1.66)
 const start=all.length
 profile(torso,[[0,.148,.118],[.05,.17,.126],[.07,.171,.132],[.09,.164,.125],[.13,.168,.126,.008],[.17,.158,.121,.014],[.31,.182,.137,.018],[.4,.202,.125,.02],[.45,.195,.107,.015],[.476,.151,.093,.017],[.5,.084,.067,.02],[.5,0,0,.02]],top)
 profile(torso,[[.42,.073,.064,.03],[.52,.053,.055,.046],[.61,.058,.066,.059]],skin)
 profile(torso,[[.47,.112,.094,.018],[.50,.084,.081,.017],[.512,.077,.075,.026],[.514,.063,.062,.032]],shirtShade)
 if(i===5||i===4||i===6){
 ball(torso,0,.433,-.068,.173,.084,.096,shirtShade)
 ball(torso,0,.423,-.077,.164,.09,.095,top)
 for(let s of [-1,1])link(torso,[s*.058,.47,.104],[s*.054,.31,.16],.0035,cream)
 }else{
 for(let k=0;k<4;k++)ball(torso,0,.19+.069*k,.151,.004,.004,.004,cream)
 for(let s of [-1,1])link(torso,[s*.092,.479,.085],[s*.023,.412,.153],.016,shirtShade,.01)
 }
 // Smaller face, articulated jaw line, brows, lids, ears and layered hair.
 profile(face,[[-.007,.014,.026,.067],[.004,.043,.049,.054],[.023,.065,.065,.04],[.06,.08,.096,.011],[.099,.089,.104,.005],[.138,.089,.111,.002],[.175,.078,.099,.001],[.202,.048,.075],[.215,0,0]],skin,20)
 let eyes=[],fine=all.length
 for(let s of [-1,1]){
 ball(face,s*.086,.083,.002,.013,.024,.016,skin)
 ball(face,s*.096,.083,.006,.004,.013,.009,jaw)
 let eye=group(face,s*.034,.103,.101,s*.31);eyes.push(eye)
 ball(eye,0,0,0,.015,.0065,.004,0xffeee0)
 ball(eye,0,0,.003,.006,.006,.003,0x33231e)
 ball(eye,-.002,.002,.006,.0016,.0016,.001,cream)
 ball(eye,0,.005,.002,.015,.002,.003,hair)
 ball(face,s*.036,.119,.102,.021,.004,.004,hair).rotation.set(0,s*.33,-s*.11)
 if(long)ball(face,s*.089,.059,.006,.004,.007,.005,0xecc890)
 if([0,4,6].includes(i)){
 mesh(face,new T.TorusGeometry(.026,.0023,4,16),black,s*.035,.104,.118).scale.y=.78
 link(face,[s*.059,.109,.116],[s*.091,.104,.006],.0025,black)
 }
 }
 if([0,4,6].includes(i))box(face,0,.108,.118,.023,.004,.004,black)
 link(face,[0,.104,.105],[0,.069,.118],.011,skin,.006)
 ball(face,0,.066,.113,.013,.008,.01,skin)
 ball(face,0,.039,.106,.022,.0045,.0045,0x994c47)
 ball(face,0,.034,.105,.017,.003,.004,0xc48171)
 if(i===0||i===2||i===5){
 profile(face,[[-.011,.019,.036,.065],[.003,.048,.055,.05],[.015,.064,.068,.035],[.034,.073,.079,.016],[.055,.084,.055,-.01]],hair)
 ball(face,0,.049,.104,.033,.006,.005,hair)
 }
 for(let k=fine;k<all.length;k++)all[k].far2=10
 profile(face,[[.05,.078,.056,-.037],[.09,.093,.08,-.034],[.15,.095,.105,-.011],[.178,.094,.112],[.207,.08,.103],[.227,.047,.067],[.235,0,0]],hair)
 for(let s of [-1,1]){
 ball(face,.082*s,.141,.032,.016,.049,.048,hair).rotation.x=.32
 if(long)ball(face,.079*s,.109,-.066,.03,.098,.061,hair)
 }
 if(long){
 let tied=[1,4].includes(i)
 profile(face,[[-.103,.087,.045,-.104],[-.045,.109,.057,-.091],[.09,.104,.079,-.055],[.186,.088,.08,-.037],[.22,.04,.04,-.015]],hair).scale.set(tied?.84:1,tied?.84:1,1)
 if(tied){ball(face,0,.177,-.117,.066,.067,.063,hair);tube(face,0,.148,-.125,.045,.02,shirtShade);if(i===4)ball(face,0,.033,-.157,.054,.127,.046,hair).rotation.x=.24}
 }
 for(let k=-2;k<=2;k++){let h=ball(face,.029*k,.2-.007*Math.abs(k),.035,.037,.036,.084,k===-1?highlight:hair);h.rotation.set(.22,k*.09,-.22)}
 if(i===5||i===0||i===6){
 mesh(face,new T.TorusGeometry(.11,.009,5,16,pi),black,0,.121,-.016).scale.y=1.13
 for(let s of [-1,1]){
 ball(face,s*.099,.086,.004,.029,.052,.044,black)
 ball(face,s*.119,.086,.004,.017,.041,.035,steel)
 ball(face,s*.133,.087,.004,.004,.021,.017,shirtShade)
 }}
 const arms=[]
 for(let side of [-1,1]){
 const shoulder=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3()
 const upper=tube(g,0,0,0,.058,.25,top,.075),fore=tube(g,0,0,0,.034,.25,top,.056)
 let joint=ball(g,0,0,0,.059,.06,.062,top),cap=ball(g,0,0,0,.077,.075,.079,top)
 let hand=group(g,0,0,0)
 tube(hand,0,0,-.013,.037,.045,shirtShade,.036).rotation.x=half
 ball(hand,0,0,.045,.041,.021,.055,skin)
 ball(hand,-.033*side,-.004,.046,.017,.013,.034,skin).rotation.y=-.44*side
 let fingers=[]
 for(let n=0;n<4;n++){let tip=ball(hand,(n-1.5)*.017,0,.096-Math.abs(n-1)*.005,.009,.009,.031,skin);tip.far2=12;fingers.push(tip)}
 if((i%3===0)&&side===1){tube(hand,0,0,-.029,.041,.018,black).rotation.x=half;box(hand,0,.039,-.029,.037,.01,.03,steel)}
 arms.push({side,upper,fore,cap,joint,hand,fingers,shoulder,elbow,wrist})
 }
 for(let k=start;k<all.length;k++)all[k].animated=true
 return {torso,face,eyes,arms,attention:0,previous:0}
}
function animateWorker(d,i,sec,dist){
 const t=sec*(.94+i*.025)+i*2.7,delta=Math.min(.14,sec-d.previous);d.previous=sec
 const cycle=t%9.5,mouse=Math.min(1,Math.max(0,Math.min((cycle-3)*2.8,(7.3-cycle)*2.8)))
 let reactive=dist<2.1&&Math.abs(cam.position.z-d.z)>.4&&Math.sin(t*.92)>.05
 d.attention+=((reactive?1:0)-d.attention)*(1-Math.exp(-delta*5))
 const glance=d.attention,phase=Math.sin(t*1.72),typing=(cycle<8.15?1:.05)*(1-glance),a=-Math.sign(cam.position.z-d.z)*d.s
 d.torso.rotation.set(.028+.027*phase+.046*typing-.08*glance,.21*glance*a,.014*Math.sin(t*.86))
 d.torso.position.y=.57+.004*phase
 d.torso.updateMatrix()
 d.face.rotation.set(.06+.13*typing+.055*Math.sin(t*2.3)-.22*glance,a*1.05*glance+.116*Math.sin(t*1.35)+mouse*.14,.028*Math.sin(t*.95),'YXZ')
 for(let eye of d.eyes)eye.scale.y=.08+.92*Math.min(1,Math.abs((t%3.8)-1.4)*12)
 for(let {side,upper,fore,cap,joint,hand,fingers,shoulder,elbow,wrist} of d.arms){
 let useMouse=side===1?mouse:0,tap=typing*(1-useMouse),sway=Math.sin(t*3.1+side)
 shoulder.set(.181*side,.428,.02).applyMatrix4(d.torso.matrix)
 elbow.set(side*(.199+.044*useMouse),.804+.006*phase,.143+.017*sway)
 wrist.set(side*(.101+.225*useMouse)+.017*sway,.837+.006*tap*Math.sin(t*13+side)+.013*useMouse,.425+.023*Math.sin(t*4+side)+.014*useMouse)
 hand.position.copy(wrist);hand.rotation.set(.12+.048*sway,-.16*side+.15*useMouse,side*.08)
 cap.position.copy(shoulder);joint.position.copy(elbow);poseBone(upper,shoulder,elbow);poseBone(fore,elbow,wrist)
 fingers.forEach((f,k)=>{f.rotation.x=.21+tap*.25*Math.sin(t*(10+k)+side+k);f.position.y=-.006-.005*f.rotation.x})
 if(side===1){d.mouse.position.x=.34+.016*sway*useMouse;d.mouse.position.z=.49+.02*useMouse*Math.sin(t*4+side)}
 }
}

function person(g,i){
 let top=[0x208b9f,0xae4a39,0x566493,0x64436f,0x96506e,0x257d94,0xdda459,0x3c5a95][i],skin=[0xba7555,0xf5c298,0x905739,0xe8a677,0xe7ae8b,0xcd8764,0xeeb797,0x965c44][i],hair=[0x261d1e,0x643422,0x1d1921,0x341e19,0x4c2620,0x211c22,0x50342b,0x291e27][i],long=[1,3,4,7].includes(i),jeans=0x29354b
 // Swivel chair with five casters, cushion, mesh back and armrests.
 tube(g,0,.24,0,.043,.4,steel);box(g,0,.47,0,.49,.09,.46,dark);box(g,0,.79,-.245,.44,.61,.077,black).rotation.x=-.13
 box(g,0,.83,-.278,.37,.45,.04,steel).rotation.x=-.13
 panel(g,0,.827,-.305,.371,.449,seatCloth,pi,.13)
 box(g,0,.749,-.33,.052,.485,.028,black).rotation.x=-.13
 box(g,0,.977,-.353,.22,.034,.015,black)
 box(g,0,.994,-.36,.087,.009,.009,steel)
 for(let k=0;k<5;k++){let x=Math.sin(1.256*k)*.32,z=Math.cos(1.256*k)*.32;link(g,[0,.15,0],[x,.07,z],.024,dark);ball(g,x,.045,z,.044,.047,.044,black)}
 for(let s of [-1,1]){
 box(g,.253*s,.608,0,.036,.27,.04,steel);box(g,.253*s,.729,0,.06,.035,.23,black)
 link(g,[s*.105,.548,0],[s*.145,.552,.405],.081,jeans,.108)
 ball(g,s*.145,.535,.406,.08,.09,.081,jeans);link(g,[s*.145,.54,.41],[s*.16,.12,.48],.053,jeans,.076)
 ball(g,.16*s,.1,.54,.073,.065,.146,black);ball(g,.16*s,.061,.55,.074,.025,.145,cream)
 }
 ball(g,0,.602,0,.172,.12,.128,top)
 return worker(g,i,top,skin,hair,long)
}
function desk(i,s,z){
 let x=s*2.35,g=group(scene,x,0,z,s*half)
 wall(x+s*.36,z,1.53,1.87);shade(g,0,.009,.29,2.1,2.45)
 box(g,0,.749,.745,1.94,.067,.78,oak)
 panel(g,0,.783,.745,1.94,.78,worktop,0,-half)
 shade(g,0,.786,.69,1.37,.66)
 box(g,0,.703,1.109,1.79,.019,.018,purpleLight)
 box(g,-.68,.37,.802,.353,.651,.58,cream)
 for(let j=0;j<3;j++){box(g,-.68,.18+.21*j,.5,.343,.193,.026,0xe2e1de);box(g,-.68,.22+.21*j,.478,.13,.014,.028,steel)}
 box(g,.674,.945,1.085,.27,.325,.043,steel)
 for(let k=0;k<3;k++)box(g,.65+.05*(k%2),1.011-k*.085,1.055,.095,.075,.006,[0xffd26e,0x77ddc2,0xf38f91][k])

 for(let q of [-1,1]){for(let d of [.46,1.04])box(g,q*.884,.35,d,.048,.71,.057,dark);box(g,q*.884,.042,.75,.062,.052,.68,dark)}
 box(g,0,.803,.904,.36,.025,.205,steel);box(g,0,.983,.925,.058,.36,.052,dark)
 box(g,0,1.163,.90,.94,.55,.049,black)
 let sm=surface(512,300,c=>screen(c,i));screenCanvases[i]=sm.map
 let mon=panel(g,0,1.163,.873,.904,.514,sm,pi);mon.userData.index=i
 box(g,0,.79,.512,.452,.022,.159,black)
 panel(g,0,.802,.512,.448,.153,keyboard,0,-half);panel(g,0,.788,.663,1.34,.62,deskLamp,0,-half)
 let mouse=ball(g,.341,.806,.49,.04,.024,.059,dark);mouse.animated=true
 tube(g,-.63,.851,.52,.049,.13,cream);tube(g,-.63,.918,.52,.044,.004,0x57332b)
 mesh(g,new T.TorusGeometry(.029,.008,6,10),cream,-.68,.856,.52)
 box(g,.613,.802,.61,.226,.035,.305,i%2?0xa66652:0x576695).rotation.y=.15
 plant(g,.727,.79,.963,.29)
 let parts=person(g,i)
 let name=document.createElement('button');name.className='person';name.onclick=()=>inspect(i);$('markers').append(name)
 desks[i]={x,z,s,g,name,mon,mouse,pt:new T.Vector3(),...parts}
}
;[3.52,.28,-3.65,-6.8].forEach((z,k)=>{desk([4,0,1,7][k],-1,z);desk([5,2,6,3][k],1,z)})
// A collaborative table behind the entrance, with a wall-mounted project display.
box(scene,0,.753,7.92,2.9,.09,1.12,oak);wall(0,7.94,3.8,1.4)
for(let x of [-1,1]){box(scene,x,.34,7.92,.17,.73,.75,dark);for(let z of [7.13,8.63]){box(scene,x,.464,z,.44,.085,.419,steel);tube(scene,x,.24,z,.045,.45,dark);box(scene,x,.77,z+(z>8?.21:-.21),.415,.568,.069,dark)}}
const screens=desks.map(d=>d.mon),ray=new T.Raycaster()
scene.updateMatrixWorld(true)
const fixed=[],living=[],windows=[]
for(const o of all){
 const geom=o.geometry
 if(!geom.boundingSphere)geom.computeBoundingSphere()
 if(!o.animated){o.updateMatrix();o.matrixAutoUpdate=false}
 if(geom.type==='SphereGeometry'&&!geom.lo){
  geom.computeBoundingBox();let b=geom.boundingBox.max
  geom.lo=new T.SphereGeometry(1,6,4).scale(b.x,b.y,b.z)
 }
 if(!o.far2&&geom.boundingSphere.radius<.055)o.far2=35
 if(o.material===glass||o.material===reflections)windows.push(o)
 else if(o.animated)living.push(o)
 else fixed.push(o)
}
fixed.sort((a,b)=>a.renderOrder-b.renderOrder)
const list={all:[...fixed,null,...living,...windows],live:[...living,...windows]}
if(gl){
 // Merge opaque fixed mesh batches in world space, keeping screen surfaces selectable.
 let batches=new Map()
 for(let o of fixed){
 if(o.material.transparent||o.material.map||o.userData.index!=null)continue
 let a=batches.get(o.material)||[];a.push(o);batches.set(o.material,a)
 }
 for(let [material,objects] of batches){
 if(objects.length<3)continue
 let pos=[],normal=[],index=[],v=new T.Vector3(),nm=new T.Matrix3()
 for(let o of objects){
 let a=o.geometry.attributes,n=pos.length/3;nm.getNormalMatrix(o.matrixWorld)
 for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);normal.push(v.x,v.y,v.z)}
 for(let i of o.geometry.index.array)index.push(i+n)
 o.removeFromParent()
 }
 let geo=new T.BufferGeometry();geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));scene.add(new T.Mesh(geo,material))
 }
}
const keySet=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'])
function resetCam(){cam.position.set(0,1.53,6.98);yaw=0;pitch=-.078;dirty=true;wake()}
function jump(i){let d=desks[i];cam.position.set(d.x-d.s*(d.z<0?.42:.72),1.42,d.z+1.18);yaw=-d.s*(d.z<0?.63:.78);pitch=-.214;modal.close();dirty=true;wake()}
function inspect(i){let a=p(),j=order.indexOf(i)
 show(names[i]+' · '+roles[i],'<div class="flex">'+ic('monitor')+'<b>'+tasks[j]+'</b><small class="push">'+(j<a.n?'تحویل‌شده':j===a.n?'مرحله فعلی':'در صف')+'</small></div><div class="deskPreview">'+esc(a.title)+'\n\n'+esc(j<a.n?output(a)[j]:'هنوز خروجی این مرحله ثبت نشده است. از بخش جزئیات پروژه، اجرا را شروع کنید.')+'</div><div class="flex"><button class="primary" onclick="chat('+i+')">'+ic('message-circle')+'گفت‌وگو</button><button class="line" onclick="jump('+i+')">کنار میز</button><button class="soft" onclick="details()">پروژه</button></div>','monitor'+i)
}
function officeMap(){
 show('نقشه دفتر','<p class="dim">برای رفتن به میز، نام شخص را انتخاب کنید.</p><div id="mapGrid" style="direction:ltr;margin:16px 0">'+[7,3,1,6,0,2,4,5].map(i=>'<button dir="rtl" onclick="jump('+i+')">'+avatar(i)+'<div>'+names[i]+'<small>'+roles[i]+'</small></div></button>').join('')+'</div><button class="line wide" onclick="resetCam();modal.close()">ورودی سالن</button><button class="soft wide foot" onclick="meeting()">جلسه تیمی</button>')
}
function graphics(){
 show('تنظیمات دفتر سه‌بعدی','<p>روش نمایش فعلی · '+engineName()+'</p><small>سقف حرکت '+num(fpsCap())+' فریم بر ثانیه · استراحت پس از '+num(sleepDelay()/1000)+' ثانیه</small><button class="wide soft foot" onclick="togglePerf()">'+(monitor?'پنهان کردن':'نمایش')+' آمار رندر</button><div class="flex foot">'+['اقتصادی','متعادل','بالا'].map((t,i)=>'<button class="'+(quality===i?'primary':'line')+'" onclick="setQuality('+i+')">'+t+'</button>').join('')+'</div><div class="box">حرکت با WASD یا کلیدهای جهت بالا و پایین. برای چرخش، تصویر را بکشید یا کلید چپ و راست را نگه دارید. با Shift سریع‌تر حرکت کنید.\n\nبا انتخاب نام یا مانیتور، وظیفه شخص را ببینید. نزدیک میز با E گفت‌وگو و با F نمایشگر را باز کنید. M نقشه و Tab داشبورد را باز می‌کند.</div><button class="soft wide" onclick="help()">راهنمای کارمندان و مدل</button>')
}
function setQuality(q){quality=q;try{localStorage.nxQuality4=q}catch{}size();graphics()}
function switchView(on){walk=on;if(!on)suspend();document.body.classList.toggle('walk',on);keys={};home();if(on){size();canvas.focus({preventScroll:true})}}
function refreshOffice(){
 let a=p()
 $('quick').innerHTML='<div class="flex"><b>'+esc(a.title)+'</b><button title="پروژه جدید" aria-label="پروژه جدید" class="push soft" onclick="create()">'+ic('plus')+'</button></div><div class="flex between"><small>'+num(a.n*12.5)+'٪ · '+(tasks[a.n]||'پایان پروژه')+'</small><button class="accent" onclick="details()">جزئیات</button></div>'+meter(a).slice(meter(a).indexOf('<div class="bar"'))
 desks.forEach((d,i)=>{d.name.classList.toggle('on',order[a.n]===i);d.name.innerHTML=dot(status(i))+names[i];let t=screenCanvases[i],sig=[a.title,a.n,document.fonts.status].join('|');if(t.signature!==sig){screen(t.image.getContext('2d'),i);t.needsUpdate=true;t.signature=sig}})
 if(modal.open&&view.startsWith('monitor'))inspect(+view.slice(7))
 icons();dirty=true;wake()
}
Object.assign(window,{switchView,refreshOffice,officeMap,jump,inspect,resetCam,graphics,setQuality})
function size(){
 W=viewportW=canvas.clientWidth;H=viewportH=canvas.clientHeight;if(!W||!H)return
 cam.aspect=W/H;cam.fov=Math.max(62,Math.min(98,92/cam.aspect));cam.updateProjectionMatrix()
 let ratio=Math.min(devicePixelRatio||1,Math.sqrt((!low?[620000,1400000,2600000]:[180000,470000,1050000])[quality]/(W*H)))
 if(gl)gl.setSize(Math.round(W*ratio),Math.round(H*ratio),false)
 else{W=Math.round(W*ratio);H=Math.round(H*ratio)}
 dirty=true;wake()
}
new ResizeObserver(size).observe(canvas)
window.addEventListener('keydown',e=>{
 if(modal.open||!walk||e.altKey||e.ctrlKey||e.metaKey)return
 let k=e.code
 if(keySet.has(k)){e.preventDefault();keys[k]=true;return}
 if(e.repeat)return
 if(k==='KeyM')officeMap()
 if(k==='Tab'&&(document.activeElement===canvas||document.activeElement===document.body)){e.preventDefault();switchView(false)}
 if(k==='KeyE'||k==='KeyF'){if(focus===-1)officeMap();else k==='KeyF'?inspect(focus):chat(focus)}
})
window.addEventListener('keyup',e=>delete keys[e.code]);window.addEventListener('blur',()=>{keys={};press=null})
$('pad').querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onlostpointercapture=()=>delete keys[b.dataset.key]})
canvas.onpointerdown=e=>{press={x:e.clientX,y:e.clientY,a:yaw,b:pitch};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!press)return;yaw=press.a-(e.clientX-press.x)*.005;pitch=Math.max(-1.25,Math.min(1.18,press.b-(e.clientY-press.y)*.005));dirty=true;wake()}
canvas.onpointercancel=()=>press=null
canvas.onpointerup=e=>{
 if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<6){
 let r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height),cam)
 let hit=ray.intersectObjects(screens,false)[0];if(hit)inspect(hit.object.userData.index)
 else if(focus>=0)inspect(focus)
 }
 press=null
}
function free(x,z){return Math.abs(x)<6.57&&Math.abs(z)<8.45&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
const mobileGPU=!!gl&&/swiftshader|llvmpipe|software rasterizer/i.test((()=>{let c=gl.getContext(),e=c.getExtension('WEBGL_debug_renderer_info');return e?c.getParameter(e.UNMASKED_RENDERER_WEBGL):''})())
const low=!!soft||mobileGPU
const fpsCap=()=> (low?[12,20,28]:[20,30,45])[quality]
const sleepDelay=()=>[1200,4000,8000][quality]
let sleeping=false,lastWake=0,raf=0,alarmId=0,wasMoving=false,recentCost=0
let sumMs=0,numDraw=0,lastMeasure=0,fpsShown=0,sessionMs=0,monitor=false
try{quality=+(localStorage.nxQuality4??1);if(![0,1,2].includes(quality))quality=1}catch{}
const logPerf=document.createElement('button');logPerf.id='perf';logPerf.dir='ltr';logPerf.title='مسیر رندر، فریم در ثانیه، زمان فریم و ابعاد تصویر';logPerf.onclick=graphics;$('tour').append(logPerf)
function engineName(){return soft?'CPU':mobileGPU?'WebGL نرم‌افزاری':'WebGL'}
function displayPerf(){
 logPerf.hidden=!monitor
 if(monitor)logPerf.textContent=engineName()+'   ·   '+(sleeping?'استراحت':fpsShown+' fps   ·   '+Math.round(recentCost)+' ms')+'   ·   '+canvas.width+' × '+canvas.height
}
window.togglePerf=()=>{monitor=!monitor;displayPerf();graphics()}
function schedule(delay=0){
 if(!walk||document.hidden||modal.open||raf)return
 if(alarmId){clearTimeout(alarmId);alarmId=0}
 if(delay>5)alarmId=setTimeout(()=>{alarmId=0;raf=requestAnimationFrame(frame)},delay)
 else raf=requestAnimationFrame(frame)
}
function wake(){
 if(sleeping||!lastTime){lastTime=performance.now()-16;lastMeasure=performance.now();numDraw=sumMs=0}
 sleeping=false;lastWake=performance.now();dirty=true
 if(!raf)schedule(Math.max(0,1000/fpsCap()-lastWake+lastDraw-6))
}
function suspend(){
 clearTimeout(alarmId);cancelAnimationFrame(raf);raf=alarmId=0;keys={};press=null;sleeping=true;displayPerf()
}
new MutationObserver(()=>{if(modal.open)suspend();else wake()}).observe(modal,{attributes:true,attributeFilter:['open']})
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake())
window.addEventListener('blur',suspend)
window.addEventListener('focus',wake)
window.addEventListener('keydown',e=>{if(keySet.has(e.code)&&!modal.open&&walk&&!e.repeat)wake()})
canvas.addEventListener('pointerdown',wake)
$('pad').addEventListener('pointerdown',wake)

canvas.addEventListener('pointerup',wake)
function frame(time){
 raf=0
 if(!walk||document.hidden||!W||modal.open){suspend();return}
 const begin=performance.now(),dt=Math.max(0,Math.min(.125,(time-lastTime)/1000))
 lastTime=time
 const down=k=>keys[k]?1:0
 let f=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown'),dx=down('KeyD')-down('KeyA'),turn=down('ArrowLeft')-down('ArrowRight'),speed=(keys.ShiftLeft||keys.ShiftRight?4.6:2.55)*dt/Math.max(1,Math.hypot(dx,f))
 moving=!!(f||dx||turn||press&&dirty)
 if(moving)lastWake=begin
 if(!moving&&!dirty&&!wasMoving&&begin-lastWake>sleepDelay()){sleeping=true;displayPerf();return}
 yaw+=turn*dt*1.72
 let v=cam.position,X=v.x+speed*(dx*Math.cos(yaw)-f*Math.sin(yaw)),Z=v.z-speed*(dx*Math.sin(yaw)+f*Math.cos(yaw))
 if(free(X,v.z))v.x=X;if(free(v.x,Z))v.z=Z
 let rebuild=dirty||moving||wasMoving
 wasMoving=moving;lastDraw=begin;dirty=false
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 let chosen=-1,best=3.0,shown=[]
 desks.forEach((d,i)=>{
 let dist=Math.hypot(d.x-v.x,d.z-v.z)
 if(rebuild||dist<6.4)animateWorker(d,i,begin/1000,dist)
 if(!rebuild)return
 let pt=d.pt.set(d.x,1.49,d.z).project(cam)
 let u=(pt.x+1)*.5,b=(1-pt.y)*.5
 if(pt.z<1&&pt.z>0&&u>.05&&u<.95&&b>.14&&b<.81&&dist<7.4&&!shown.some(([x,y])=>Math.abs(u-x)*viewportW<74&&Math.abs(b-y)*viewportH<38)){
 shown.push([u,b]);d.name.hidden=false;d.name.style.left=u*100+'%';d.name.style.top=b*100+'%'
 if(dist<best){best=dist;chosen=i}
 }else d.name.hidden=true
 })
 if(rebuild){
 if(focus!==chosen){focus=chosen;$('focusbar').innerHTML=chosen<0?'':'<button onclick="chat('+chosen+')">'+ic('message-circle')+'گفت‌وگو با '+names[chosen]+'</button><button class="soft" onclick="inspect('+chosen+')">'+ic('monitor')+'نمایشگر</button>';icons()}
 let room=v.z< -1.6?(Math.abs(v.x)<1.53?'راهروی اصلی':v.x<0?'استودیو طراحی':'واحد مهندسی'):v.z>7.15?'فضای جلسه':'سالن اصلی'
 if($('where').textContent!==room)$('where').textContent=room
 }
 if(gl){for(let o of living)if(o.far2){let v=o.parent;while(v.parent!==scene)v=v.parent;o.visible=v.position.distanceToSquared(cam.position)<o.far2}gl.render(scene,cam)}else{
  for(let d of desks)if(rebuild||Math.hypot(d.x-v.x,d.z-v.z)<6.4)d.g.updateMatrixWorld()
  const k=moving?[.64,.7,.76][quality]:1
  soft.draw(list,cam,Math.round(W*k),Math.round(H*k),!moving&&rebuild,!rebuild)
 }
 recentCost=performance.now()-begin
 sumMs+=recentCost;numDraw++
 if(begin-lastMeasure>=850){
 fpsShown=Math.round(1000*numDraw/(begin-lastMeasure));sessionMs=Math.round(sumMs*1000/(begin-lastMeasure));lastMeasure=begin;numDraw=0;sumMs=0;displayPerf()
 }
 const cap=moving?fpsCap():(low?[4,9,13]:[8,14,20])[quality]
 // Leave the main thread free even when software rasterization exceeds its budget.
 let interval=Math.max(1000/cap,low?recentCost*(moving?1.95:3):0)
 schedule(interval-recentCost-7)
}

resetCam();size();refreshOffice();document.fonts.ready.then(()=>{for(let t of screenCanvases)t.signature='';refreshOffice()});displayPerf()
})()
