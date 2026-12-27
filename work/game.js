'use strict';
const T=THREE,V=T.Vector3,pi=Math.PI,{sin,cos,min,max,abs,exp,sqrt}=Math,clamp=(n,a,b)=>max(a,min(n,b)),mix=(a,b,t)=>a+(b-a)*t,$=x=>document.getElementById(x);
let seed=8391;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function makeCourse(alpine){
const route=alpine?[[0,0],[0,-132],[-44,-206],[-128,-230],[-180,-181],[-145,-119],[-76,-82],[-83,-34],[-187,9],[-225,80],[-170,160],[-77,152],[48,76],[133,0],[192,-74],[249,-63],[306,-166],[406,-145],[443,-82],[403,-30],[308,-48],[277,-4],[357,73],[420,136],[389,212],[279,220],[213,155],[133,79],[37,46]]:[[0,0],[0,-122],[28,-170],[90,-193],[104,-229],[65,-271],[74,-319],[134,-346],[174,-313],[169,-229],[204,-202],[249,-241],[277,-328],[329,-351],[378,-304],[354,-244],[299,-189],[316,-143],[400,-103],[402,-54],[347,-30],[269,-88],[212,-110],[173,-68],[196,-28],[286,9],[310,58],[267,97],[200,60],[137,46],[83,111],[24,114],[-18,68]];
const line=new T.CatmullRomCurve3(route.map(([x,z])=>new V(x,0,z)),true);line.arcLengthDivisions=12000;
const baseLength=Math.round(line.getLength());
const raw=Array.from({length:baseLength},(_,i)=>line.getPointAt(i/baseLength));
const smooth=new T.CatmullRomCurve3(raw.filter((_,i)=>i%5===0).map((_,i)=>{
 let p=new V(),weight=0;
 for(let j=-38;j<=38;j++){let w=exp(-j*j/338);weight+=w;p.addScaledVector(raw[(5*i+j+baseLength)%baseLength],w)}
 return p.divideScalar(weight)
}),true);
smooth.arcLengthDivisions=12000;
const L=Math.round(smooth.getLength()),wrap=d=>(d%L+L)%L;
let path=Array.from({length:L},(_,i)=>{let p=smooth.getPointAt(alpine?(i+936)%L/L:i/L);let a=2*pi*(i+936)/L;p.y=alpine?86+11*exp(-((i-208)**2)/8500)+44*sin(a*2-.55)+15*sin(5*a-.15)+5*sin(9*a+.6):19+4*sin(i*4*pi/L)+2*sin(i*10*pi/L)+.7*sin(i*18*pi/L);return p});
const pt=d=>path[wrap(d)],angle=d=>{let a=pt(d-2),b=pt(d+2);return Math.atan2(b.x-a.x,a.z-b.z)},diff=a=>Math.atan2(sin(a),cos(a));
const data=path.map((p,i)=>({a:angle(i),k:diff(angle(i+7)-angle(i-7))/14,g:(pt(i+2).y-pt(i-2).y)/4}));
if(alpine)for(let i=0;i<L;i++){
 let roll=0;
 for(let j=-32;j<=32;j+=2)roll+=data[wrap(i+j)].k*(33-abs(j));
 data[i].roll=-.205*Math.tanh(roll/545*63);
}
function frame(d,x=0,h=0){let i=Math.floor(d),u=d-i,b=data[wrap(i)],a=b.a+u*diff(data[wrap(i+1)].a-b.a),p=pt(i).clone().lerp(pt(i+1),u);p.x+=cos(a)*x;p.z+=sin(a)*x;let tilt=alpine?mix(b.roll,data[wrap(i+1)].roll,u):0;
p.y+=h+tilt*x;
let next=data[wrap(i+1)],g=mix(b.g,next.g,u);
if(alpine){
 const slope=mix(data[wrap(i+3)].roll-data[wrap(i-3)].roll,data[wrap(i+4)].roll-data[wrap(i-2)].roll,u)/6;
 g=(g+x*slope)/clamp(1-mix(b.k,next.k,u)*x,.68,1.32)
}
return {p,a,g,k:b.k,tilt}}
const widths=Array(L).fill(13);
function width(d){return widths[wrap(Math.floor(d))]}
let blocks=alpine?[[264,5],[498,-5],[665,5],[865,-5],[1116,5],[1305,-5],[1535,5],[1710,-5],[1890,5],[2060,-5],[2320,5],[2530,-5]]:[[174,-4],[356,4],[525,-4],[715,5.75],[905,-4],[1110,4],[1290,-4],[1490,4],[1670,-4],[1850,6],[2060,-4],[2240,4]].filter(([d])=>d<L-105);
// Corner exits. Last coordinate limits powered travel in metres.
const pads=alpine?[[53,0,49],[174,-1,39],[995,0,51],[1397,0,45],[1768,0,49],[2168,2,29],[2630,0,21]]:[[37,0,45],[724,-.6,32],[941,2.4,42],[1331,1.8,58],[1810,-3.6,40],[2155,0,33]];
const safeExit=data.map((_,i)=>{
 let cap=78;
 for(let j=0;j<=115&&i+j<L;j+=2){
  let k=Math.abs(data[i+j].k);
  // Leave time for the driver to react before braking.
  cap=min(cap,sqrt(22/max(.0001,k)+2*24*max(0,j-18)));
 }
 return cap;
});

const bounds=path.reduce((b,p)=>[min(b[0],p.x),max(b[1],p.x),min(b[2],p.z),max(b[3],p.z),min(b[4],p.y),max(b[5],p.y)],[1e4,-1e4,1e4,-1e4,1e4,-1e4]);
const length=path.reduce((sum,p,i)=>sum+p.distanceTo(pt(i+1)),0);
let scale=min(164/(bounds[1]-bounds[0]),182/(bounds[3]-bounds[2]));
return {alpine,L,wrap,path,data,pt,frame,width,widths,blocks,pads,safeExit,bounds,length,diff,scale,mx:100-scale*(bounds[0]+bounds[1])*.5,mz:110-scale*(bounds[2]+bounds[3])*.5,
 name:alpine?'Skyline Pass':'Coral Bay',key:alpine?'nightshift.skyline.1':'nightshift.coral.apex.1'}
}
const courses=[makeCourse(false),makeCourse(true)];
let active=0,alpine,L,wrap,path,data,pt,frame,width,widths,blocks,pads,safeExit,bounds,diff,scale,mx,mz,key,surface;
function applyCourse(id){
 active=id;
 ({alpine,L,wrap,path,data,pt,frame,width,widths,blocks,pads,safeExit,bounds,diff,scale,mx,mz,key}=courses[id])
}
applyCourse(0);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.12,3200),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
document.body.prepend(renderer.domElement);for(let id of ['heroPanel','resultArt']){let art=new Image();art.src=$('pilotSrc').src;art.alt='';$(id).append(art)}
scene.fog=new T.FogExp2(0xc97db6,.00283);
// Stable drawing buffer: do not reallocate the multisampled canvas mid-race.
let frozen=false;
const qualityNames=['SCHARF','NATIV','SMOOTH'];
let quality=0;
try{quality=max(0,qualityNames.indexOf(localStorage.getItem('nightshift.resolution')))}catch{}
function toggleResolution(){
 quality=(quality+1)%qualityNames.length;
 try{localStorage.setItem('nightshift.resolution',qualityNames[quality])}catch{}
 resize()
}
function resize(){
 frozen=false;
 const w=innerWidth,h=innerHeight;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const pixels=w*h, native=devicePixelRatio;
 // Supersample smaller windows, align 1080p and 1440p to physical pixels.
 const sharp=min(max(native,min(1.4,sqrt(2073600/pixels))),sqrt(3686400/pixels));
 const scale=quality===0?sharp:quality===1?native:min(native,1.5,sqrt(1670000/pixels));
 renderer.setDrawingBufferSize(w,h,scale);
 const button=$('resolution');
 button.textContent='GRAFIK · '+qualityNames[quality];
 button.title=renderer.domElement.width+' × '+renderer.domElement.height+' px · Klicken zum Wechseln';
 renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px'
}
onresize=resize;resize();
function mesh(geo,mat,parent=scene){let m=new T.Mesh(geo,mat);parent.add(m);return m}
// Painted panoramic cloud banks baked once into a cylindrical texture.
let cloudMap=texture(6144,896,(c,w,h)=>{
 let state=38,roll=()=>{state=state*16807%2147483647;return state/2147483647};
 function lens(x,y,w,h,fill){
 c.beginPath();c.ellipse(x,y,w,h,-.024,0,2*pi);c.fillStyle=fill;c.fill()
 }
 for(let i=0;i<180;i++){
  let x=roll()*w,y=295+roll()*532;
  lens(x,y,12+140*roll(),.4+roll()*1.8,'rgba(255,209,187,'+(.055+roll()*.24)+')')
 }
 function tower(cx,base,size){
 let blobs=[];
 for(let i=0;i<20;i++){
 let u=roll()*2-1;
 let r=size*(.09+roll()*.23)*(1-.4*abs(u)),y=base-size*(1-abs(u))*(.21+roll()*.45);
 blobs.push([cx+u*size,y,r]);
 for(let j=0;j<4;j++){let a=roll()*6.28;blobs.push([cx+u*size+r*.85*cos(a),y+r*.78*sin(a),r*(.13+roll()*.36)])}
 }
 blobs.push([cx,base-size*.096,size*.4]);
 for(let [off,color] of [[0,'#ffecb3'],[.024,'#ffb68f'],[.088,'#eb7993'],[.17,'#b96098'],[.28,'#774e98']]){
 c.save();c.beginPath();c.rect(cx-size*1.6,0,size*3.2,base+off*size*.14);c.clip();
 for(let [x,y,r] of blobs){
 let shift=off*size*(.35+.82*(.5+.5*sin(x*.046+y*.033)));
 let radius=r*(1.-off*.32);
 lens(x+off*size*.48, y+shift,radius*1.18,radius,color)
 }
 c.restore()
 }
 for(let j=0;j<15;j++){
 let t=roll();lens(cx+(roll()-.5)*size*2.7,base+size*(.15-t*.22),size*(.08+roll()*.44),1+roll()*size*.019,j%3?'#ac6da6':'#fb9b92')
 }}
 for(let i=0;i<24;i++){
 let x=i*256+roll()*108;
 if(Math.abs(x-3340)<185)continue;
 tower(x,777+roll()*82,108+roll()*165)
 }
 for(let i=0;i<9;i++){
 let x=i*710+roll()*160,y=445+roll()*172;
 let g=c.createLinearGradient(x,y,x+410,y-108);g.addColorStop(0,'#ffeaca00');g.addColorStop(1,'#fff5dcf2');
 c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+410,y-108);c.lineTo(x,y+5);c.fill();
 lens(x+408,y-107,3,1.3,'#fff6d8')
 }
});cloudMap.wrapS=T.RepeatWrapping;

const sky=mesh(new T.SphereGeometry(2400,48,32),new T.ShaderMaterial({uniforms:{clouds:{value:cloudMap},day:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform sampler2D clouds; uniform float day;
void main(){
vec3 n=normalize(v);float h=n.y;
float d=distance(n,normalize(vec3(.28,.136,-1.)));
vec3 c=mix(vec3(1.,.51,.35),vec3(.99,.455,.54),smoothstep(.0,.145,h));
c=mix(c,vec3(.41,.305,.68),smoothstep(.08,.31,h));
c=mix(c,vec3(.074,.131,.397),smoothstep(.24,.62,h));
c=mix(c,vec3(.024,.033,.17),smoothstep(.57,.98,h));
c+=vec3(.46,.305,.045)*exp(-d*4.3)+vec3(.21,.17,.1)*exp(-abs(h-.04)*25.);
float ring=1.-smoothstep(.0,.0013,abs(d-.142));
c+=vec3(.14,.08,.04)*ring;
float disc=1.-smoothstep(.102,.1035,d);
c=mix(c,mix(vec3(1.,.55,.23),vec3(1.,1.,.78),smoothstep(.04,.211,h)),disc);
vec2 p=vec2(atan(n.x,-n.z)/6.2831853+.5,max(0.,h)*1.12);
vec4 layer=texture2D(clouds,p);
vec3 tint=pow(layer.rgb,vec3(.4545))+vec3(.28,.155,.05)*exp(-d*3.7);
c=mix(c,tint,layer.a*.8*(1.-smoothstep(.68,.87,h)));
c+=vec3(.16,.095,.03)*exp(-abs(d-.10)*35.);
if(day>.5){
 c=mix(vec3(.81,.95,1.),vec3(.126,.567,.96),smoothstep(.0,.48,h));
 c=mix(c,vec3(.066,.133,.53),smoothstep(.37,.99,h));
 c=mix(c,vec3(.62,.79,.98)+layer.rgb*.52,layer.a);
 c+=vec3(.43,.39,.2)*exp(-d*5.)+disc*.56;
}
gl_FragColor=vec4(c,1.);}
`}));
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=1;return t}
let glow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.49,.15,.04,0].forEach((a,i)=>g.addColorStop([0,.1,.3,.63,1][i],'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)});
function flare(parent,p,color,w,h,opacity=.8){let s=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));s.position.copy(p);s.scale.set(w,h,1);parent.add(s);return s}
let pos=[],col=[],uv=[],cache={};
function tri(a,b,c,k){pos.push(...a,...b,...c);let v=cache[k]??=new T.Color(k).toArray();col.push(...v,...v,...v)}
function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
function flush(map=null,parent=scene,material=null){let geo=new T.BufferGeometry();for(let [n,v,s] of [['position',pos,3],['color',col,3],['uv',uv,2]])if(v.length)geo.setAttribute(n,new T.Float32BufferAttribute(v,s));pos=[];col=[];uv=[];return mesh(geo,material||new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide}),parent)}
function xyz(f,x,y,z){return [f.p.x+x*cos(f.a)-z*sin(f.a),f.p.y+y-z*f.g+x*(f.tilt||0),f.p.z+x*sin(f.a)+z*cos(f.a)]}
let origin={p:new V(),a:0,g:0};
function box(f,x,y,z,w,h,l,k,top=k,side=k){let a=[];for(let i=0;i<8;i++)a.push(xyz(f,x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?l:-l)/2));for(let [i,j,m,n,c] of [[4,5,7,6,k],[0,1,3,2,k],[0,4,6,2,side],[1,5,7,3,side],[2,3,7,6,top],[0,1,5,4,side]])quad(a[i],a[j],a[m],a[n],c)}
// Bake rigid parts once, keeping the wheel pivots and paint normals intact.
function batchCar(parent){
 const batches=new Map(),tmp=new V();
 for(const part of [...parent.children]){
  const m=part.material;
  if(!part.isMesh||m.map||m.transparent)continue;
  const key=m.isShaderMaterial?m:m.side;
  let batch=batches.get(key);
  if(!batch){
   batch={positions:[],attributes:[],indices:[],material:m.isShaderMaterial?m:new T.MeshBasicMaterial({side:m.side,vertexColors:true})};
   batches.set(key,batch)
  }
  const {positions,attributes,indices}=batch,g=part.geometry,attr=g.attributes,offset=positions.length/3;
  part.updateMatrix();
  const normalMatrix=new T.Matrix3().getNormalMatrix(part.matrix);
  for(let i=0;i<attr.position.count;i++){
   tmp.fromBufferAttribute(attr.position,i).applyMatrix4(part.matrix).toArray(positions,positions.length);
   if(m.isShaderMaterial)tmp.fromBufferAttribute(attr.normal,i).applyNormalMatrix(normalMatrix).toArray(attributes,attributes.length);
   else (attr.color?tmp.fromBufferAttribute(attr.color,i):m.color).toArray(attributes,attributes.length)
  }
  if(g.index)for(const i of g.index.array)indices.push(offset+i);
  else for(let i=0;i<attr.position.count;i++)indices.push(offset+i);
  parent.remove(part)
 }
 for(const {positions,attributes,indices,material} of batches.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute(material.isShaderMaterial?'normal':'color',new T.Float32BufferAttribute(attributes,3));
  g.setIndex(indices);mesh(g,material,parent)
 }
}
// Split static scenery into spatial cells so Three can reject entire blocks outside the view.
function bakeWorld(group){
 // Solid scenery has flat colours. Convert its palette once, not for each pixel.
 const cells=new Map(),palette=new Map(),solid=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,
  uniforms:{haze:{value:new T.Color(alpine?0xa9d7f0:0xc97db6).convertLinearToSRGB()},density:{value:alpine?.0021:.00283}},
  vertexShader:`varying vec3 tint; varying float depth;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;tint=color;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`uniform vec3 haze;uniform float density;varying vec3 tint;varying float depth;
   void main(){float k=density*depth;gl_FragColor=vec4(mix(haze,tint,exp(-k*k)),1.);}`
 });
 group.blocks=[];
 const lights=[];
 for(const o of [...group.children]){
  const m=o.material;
  if(o.isSprite){lights.push(o);group.remove(o);continue}
  if(!m.isMeshBasicMaterial||m.map||!m.fog||m.transparent)continue;
  const a=o.geometry.attributes;
  if(!a.position){group.remove(o);continue}
  if(!a.color||o.geometry.index)continue;
  const p=a.position.array,c=a.color.array;
  for(let i=0;i<p.length;i+=9){
   const key=Math.floor((p[i]+p[i+3]+p[i+6])/300)*100+Math.floor((p[i+2]+p[i+5]+p[i+8])/300);
   let cell=cells.get(key);
   if(!cell){cell={p:[],c:[]};cells.set(key,cell)}
   for(let j=i;j<i+9;j++){cell.p.push(p[j]);cell.c.push(c[j])}
  }
  group.remove(o)
 }
 for(const {p,c} of cells.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const rgb=new Uint8Array(c.length);
  for(let i=0;i<c.length;i++){
   let l=c[i],value=palette.get(l);
   if(value===undefined){
    value=Math.round(255*new T.Color(l,l,l).convertLinearToSRGB().r);
    palette.set(l,value)
   }
   rgb[i]=value
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  g.computeBoundingBox();
  const part=mesh(g,solid,group);part.frustumCulled=false;group.blocks.push(part)
 }
 // Static glow sprites share one camera-facing quad draw.
 const p=[],tint=[],offset=[],tex=[],indices=[];
 for(const light of lights){
  const {color,opacity}=light.material,k=p.length/3;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   light.position.toArray(p,p.length);tex.push(u,v);
   offset.push((u-.5)*light.scale.x,(v-.5)*light.scale.y);
   tint.push(color.r,color.g,color.b,opacity)
  }
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',p,3],['uv',tex,2],['offset',offset,2],['tint',tint,4]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(indices);
 mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{glow:{value:glow}},
 vertexShader:'attribute vec2 offset; attribute vec4 tint; varying vec4 light; varying vec2 st; void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=offset;gl_Position=projectionMatrix*p;light=tint;st=uv;}',
 fragmentShader:`uniform sampler2D glow;varying vec4 light;varying vec2 st;
 void main(){gl_FragColor=light*texture2D(glow,st);
 #include <colorspace_fragment>
 }`}),group);
 group.updateMatrixWorld(true);
 group.traverse(o=>{o.matrixAutoUpdate=false;if(o.geometry)o.geometry.computeBoundingSphere()})
}

function buildCourse(){
 const startIndex=scene.children.length;
 seed=alpine?3483:8391;
 let sea=mesh(new T.PlaneGeometry(4400,4400),new T.ShaderMaterial({vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',fragmentShader:`
varying vec3 v;void main(){vec3 r=v-cameraPosition;float t=length(r);vec3 n=normalize(r);vec2 cell=v.xz*vec2(.48,3.8);float ripple=.5+.24*sin(v.z*2.7+sin(v.x*.69)*2.)*exp(-fwidth(v.z)*.62);
float wave=mix(fract(sin(dot(floor(cell),vec2(37.1,17.2)))*2457.),ripple,smoothstep(.35,2.,fwidth(cell.y)));vec3 c=mix(vec3(.09,.1,.26),vec3(.8,.415,.586),smoothstep(0.,520.,t));c+=vec3(.75,.35,.08)*smoothstep(.69,1.,wave)*exp(-abs(n.x-.27)*5.)*step(n.z,0.)+wave*.065;gl_FragColor=vec4(c,1.);}`}));
sea.rotation.x=-pi/2;sea.renderOrder=10;sky.renderOrder=11;
for(let layer=0;layer<3;layer++){
 const radius=1520-layer*325,n=720;
 function ridge(i){
 let a=i/n*2*pi;
 let rise=sin(5*a+2*layer)*.025+sin(11*a-layer)*.019+cos(27*a+layer)*.008+sin(55*a-layer)*.004+sin(130*a)*.002;
 let y=(.105-layer*.023+rise)*radius;
 return [190+sin(a)*radius,y,-100-cos(a)*radius]
 }
 for(let i=0;i<n;i++){
 let a=ridge(i),b=ridge(i+1);
 let tint=new T.Color([0xff9176,0xb85b8a,0x58447c][layer]).multiplyScalar(.98+clamp((b[1]-a[1])*.018,-.13,.14));
 quad([a[0],-12,a[2]],[b[0],-12,b[2]],b,a,tint.getHex())
 }
 let m=flush();m.material.fog=false
}
for(let i=0;i<560;i++)rand();

function pine(f,h){
 f.tilt=f.g=0;
 box(f,0,-1,0,.53,h*.8,.52,0x29304c);
 for(let j=0;j<3;j++){
  const y=h*(.1+.275*j),w=h*(.23-.054*j);
  for(let i=0;i<5;i++){
   let point=(n,t)=>xyz(f,w*t*sin(n*2*pi/5),y+(1-t)*h*.42,w*t*cos(n*2*pi/5));
   tri(point(i,1),point(i+1,1),point(i,0),[0x164458,0x1d5265,0x236277,0x397d81][j]);
   let cap=point(i,0);cap[1]+=.14;
   let a=point(i,.73),b=point(i+1,.73);a[1]+=.14;b[1]+=.14;
   tri(a,b,cap,i<3?0xe1ffff:0x9ecde3)
  }
 }
}
if(alpine){
 for(let layer=0;layer<2;layer++){
 for(let i=0;i<42;i++){
  const a=i/42*2*pi+layer*.072,rad=900-layer*330+rand()*80;
  let x=110+sin(a)*rad,z=cos(a)*rad,h=185+rand()*275-layer*88,w=160+rand()*155;
  let tip=[x+w*(rand()-.5)*.51,h,z+35];
  let rim=Array.from({length:15},(_,j)=>{
   let a=j*2*pi/15,r=w*(.6+.38*rand());
   let base=[x+sin(a)*r,-18,z+cos(a)*r],step=.14+rand()*.32;
   return [base,base.map((v,k)=>mix(tip[k],v,step))]
  });
  for(let j=0;j<15;j++){
   let [b,c]=rim[j],[d,e]=rim[(j+1)%15],sun=j>6&&j<13;
   quad(b,d,e,c,sun?[0x659bc2,0x5883ac,0x527ba3][j%3]:[0x325182,0x304579,0x436596][j%3]);
   tri(c,e,tip,sun?0xeaffff:0x97c5eb)
  }
 }let peaks=flush();peaks.material.fog=false}
 for(let i=0;i<L;i+=19){
  for(let side of [-1,1]){
   let f=frame(i,side*(36+rand()*60)),w=12+rand()*21;
   if(path.some((p,n)=>n%6===0&&Math.hypot(p.x-f.p.x,p.z-f.p.z)<w+21))continue;
   f.g=f.tilt=0;
   let h=f.p.y=9+rand()**1.5*125;
   let rim=Array.from({length:9},(_,j)=>{let a=j*pi*2/9,r=w*(.7+rand()*.3);return xyz(f,r*sin(a),rand()*6,r*cos(a))});
   for(let j=0;j<9;j++){
    let p=rim[j],q=rim[(j+1)%9];tri(p,q,[...f.p],0xe8faff);
    quad(p,q,[q[0],-2,q[2]],[p[0],-2,p[2]],[0x2d456d,0x3c517a,0x4c7193][j%3]);
   }
   for(let j=0;j<6;j++){let g={...f,p:f.p.clone().add(new V(w*(rand()-.5),2,w*(rand()-.5)))};pine(g,9+rand()*19)}
  }
  if(i%190===0||i+19>=L)flush()
 }
 for(let d of [115,145,175,596,626,656,997,1027,1057,1718,1748,1778,2380,2410,2440]){
  let f=frame(d);for(let s of [-1,1]){
   box(f,13.3*s,5.6,0,.94,12,1.05,0xf33e25,0xff8844,0x992441);
   box(f,13.3*s,2.1,0,1.04,3,1.15,0x16213a);
   box(f,s*12.77,6,0,.11,6,1.07,0xffdc7e)
  }
  box(f,0,9.3,0,30,.46,1.2,0xe73929);
  box(f,0,11.4,0,31,.85,1.6,0xfc4931);
  box(f,0,12,0,33,.6,1.95,0x121833,0xfcffff);
  box(f,0,10.48,0,1.3,2.4,1.7,0xfac755);
 }flush()
}

if(!alpine)for(let j=0;j<13;j++){
let d=rand()*L,s=j%2?1:-1;
for(let i=0;i<22;i++){
let f=frame(d+rand()*185,s*(62+rand()*210));if(path.some((p,n)=>n%10==0&&Math.hypot(p.x-f.p.x,p.z-f.p.z)<46))continue;
f.p.y=0;f.g=0;f.a=0;let h=17+rand()**2*115,w=10+rand()*19;
box(f,0,h/2,0,w,h,w,0x171e47,0x966696,0x463867);
let neon=rand()>.5?0x64edff:0xff528f;
box(f,0,h-2,0,w+.1,.56,w+.1,neon);
if(h>42){box(f,0,h+1.6,0,w*.7,3.2,w*.68,0x221b45,0x8e557c,0x422754);
for(let s of [-1,1])box(f,s*(w/2-.6),h*.63,s*(w/2+.07),.19,h*.67,.15,neon)}
if(h>75){box(f,0,h+6,0,.7,12,.7,0x35224c);box(f,0,h+12,0,1,1,1,0xff3f69)}
for(let k=3;k<h-4;k+=4)for(let q of [-1,1]){let c=rand()<.4?0x554575:rand()<.5?0xffac82:0x7689cd;let b=w*(rand()-.5)*.54;
quad(...[[-.19,0],[.19,0],[.19,.88],[-.19,.88]].map(([u,v])=>xyz(f,w*u+b,k+v,q*(w/2+.03))),c);
quad(...[[-.19,0],[.19,0],[.19,.88],[-.19,.88]].map(([u,v])=>xyz(f,q*(w/2+.03),k+v,w*u+b)),c)}
}flush()}

let asphalt=texture(1024,1024,(c,w,h)=>{
let im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){
let i=(y*w+x)*4,u=x/w,a=rand()*15+sin(x*.14)*2+sin(x*.039)*2+sin(y*.018)*2,b=exp(-min(u,1-u)*16)*(rand()*100+28),r=exp(-((u-.56)**2)*25)*(8+rand()*12);
im.data.set([22+a+b+r,21+a+b*.19+r*.5,42+a+b*.54+r*.4,255],i)}
c.putImageData(im,0,0);
for(let i=0;i<2500;i++){c.fillStyle=rand()<.4?'#a1a1be14':'#0609241a';c.fillRect(rand()*w,rand()*h,rand()*15,1)}
for(let x of [126,242,454,570,782,898]){let g=c.createLinearGradient(x-40,0,x+40,0);g.addColorStop(0,'#00000000');g.addColorStop(.5,'#01001346');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-40,0,80,h)}
});asphalt.wrapT=T.RepeatWrapping;asphalt.anisotropy=4;
const surface=new T.ShaderMaterial({
 uniforms:{asphalt:{value:asphalt},carPos:{value:new V()},heading:{value:new T.Vector2()},power:{value:0},rear:{value:0}},
 side:T.DoubleSide,
 vertexShader:`varying vec3 world;varying vec2 st;
 void main(){world=position;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec3 world;varying vec2 st;uniform sampler2D asphalt;
 uniform vec3 carPos;uniform vec2 heading;uniform float power,rear;
 void main(){
 vec3 eye=world-cameraPosition;
 float dist=length(eye);vec3 dir=eye/dist;
 vec3 tex=pow(texture2D(asphalt,st).rgb,vec3(.4545));
 float lane=abs(st.x-.5)*26.;
 float edge=13.-lane;
 float grain=tex.g*tex.g;
 float rough=clamp(.64+8.*(grain-.017)+3.*(tex.g-.14),.28,1.6);
 vec3 c=tex*vec3(.69,.78,.88)+vec3(.0,.004,.014);
 float fres=1.-abs(dir.y);fres=fres*fres*fres;
 float sun=pow(max(0.,dot(normalize(dir.xz),normalize(vec2(.28,-1.)))),40.);
 c+=vec3(.93,.398,.166)*sun*fres*.37*rough;
 c+=vec3(.09,.085,.189)*fres;
 c*=1.-.33*exp(-edge*1.45);
 float z=st.y*16.;
 float lamp=abs(mod(z+8.,32.)-16.);
 float shimmer=rough*(.79+.18*cos(z*.65));
 c+=vec3(.95,.023,.24)*exp(-edge*.94)*shimmer*.61;
 c+=vec3(.08,.82,1.)*exp(-abs(edge-1.6)*.86-lamp*.23)*rough*.63;
 c+=vec3(.39,.31,.16)*exp(-abs(edge-4.)*.52-lamp*.21)*rough*.32;
 vec2 local=world.xz-carPos.xz;
 float along=dot(local,heading);
 float across=abs(dot(local,vec2(-heading.y,heading.x)));
 if(abs(along)<70. && abs(world.y-carPos.y)<22.){
 float beams=smoothstep(1.7,3.8,along)*exp(-max(0.,along)*.104)*exp(-abs(across-.78)/(.58+max(0.,along)*.14));
 c+=vec3(.46,.51,.58)*beams*(.42+.54*rough);
 float pool=smoothstep(1.98,2.52,-along)*exp(-max(0.,-along-2.52)*.84)*exp(-abs(across-.71)*2.8);
 c+=mix(vec3(.81,.021,.063)*(1.+rear),vec3(.035,.78,1.),power)*pool*rough*.73;
 c+=vec3(.025,.38,1.)*power*rough*smoothstep(2.15,2.52,-along)*exp(-abs(along+3.18)*1.15-abs(across-.72)*2.6);
 }
 float aa=max(.012,fwidth(lane)*.6);
 float az=clamp(fwidth(z)*.5,.12,2.);
 float paint=(1.-smoothstep(.078-aa,.078+aa,abs(lane-4.33)))*(1.-smoothstep(2.-az,2.+az,abs(mod(z+4.,12.)-6.)));
 paint*=min(1.,.11/aa);
 c=mix(c,vec3(.69,.66,.76),paint*.83);
 c=mix(c,vec3(.819,.45,.61),1.-exp(-dist*dist*.000008));
 gl_FragColor=vec4(c,1.);
 }`
});
function ribbon(f,b,x,y,X,Y,k,t){
 quad(xyz(f,x,y,0),xyz(f,X,Y,0),xyz(b,X,Y,0),xyz(b,x,y,0),k);
 if(t!=null)uv.push(0,t,1,t,1,t+.125,0,t,1,t+.125,0,t+.125)
}
const road=frame;

for(let d=0;d<L;d+=2){if(alpine){
 let f=road(d),b=road(min(L,d+2));
 const slices=abs(f.tilt-b.tilt)>.009?8:4;
 for(let j=0;j<slices;j++){
 let u=j/slices,U=(j+1)/slices,x=26*u-13,X=26*U-13,t=d/16;
 quad(xyz(f,x,0,0),xyz(f,X,0,0),xyz(b,X,0,0),xyz(b,x,0,0),0xffffff);
 uv.push(u,t,U,t,U,t+.125,u,t,U,t+.125,u,t+.125)
 }
}else ribbon(road(d),road(min(L,d+2)),-13,0,13,0,0xffffff,d/16);if(d%320===318||d+2>=L)flush(null,scene,surface)}
for(let d=0;d<L;d+=2){
let f=road(d),b=road(min(L,d+2));for(let s of [-1,1]){
let strip=(x,y,X,Y,k)=>ribbon(f,b,(x+4)*s,y,(X+4)*s,Y,k);
strip(8.06,.023,8.2,.023,0xffe6cc);strip(8.2,.02,9,.02,d%8<4?(alpine?0x0870c6:0xff355c):0xffe7d2);

strip(9,-1,9,1.05,0x201c39);strip(9,1.05,9.55,1.05,0xac6888);strip(9.55,1.05,9.55,-1,0x24203b);
strip(8.98,.8,8.98,.94,alpine?0xffab3d:0xff4076);strip(8.98,.23,8.98,.29,alpine?0x87edff:0x9958c8);
if(d%6===0)box(f,s*width(d),.52,0,.24,1.08,.22,0x39314d,0xffcf99);
if(d%12===0&&f.k*s<-.007){
box(f,s*(width(d)+.3),2.2,0,1.75,2,.17,0x16132f);
for(let y of [-1,1])quad(...[[.65,0],[.03,.76],[-.58,.76],[.04,0]].map(([x,h])=>xyz(f,s*(width(d)+.3-x),2.2+y*h,.1)),0xffbc41)}
}
if(alpine){
 for(let side of [-1,1])ribbon(f,b,side*13.4,-1,0,-1,0x182444);
 if(d%32===0&&(d<164||d>264))box({...f,g:0,tilt:0},0,-f.p.y/2-1,0,7,f.p.y,4,0x314568,0x456482,0x182742);
}else if(d%32===0)box(f,0,-18,0,10,34,4,0x302545);
if(d%240===238||d+2>=L)flush()}
function palm(f,h){
f.g=0;let x=rand()*3-1.5;
for(let s of [-1,1])quad(xyz(f,-.4*s,-30,0),xyz(f,.4*s,-30,0),xyz(f,x+.15*s,h,0),xyz(f,x-.15*s,h,0),0x241733);
for(let i=0;i<12;i++){
let a=i*2.4,r=h*(.28+rand()*.28),b=rand()*4-3;
let leaf=(u,w)=>xyz(f,x+r*u*cos(a)+w*sin(a),h+b*u+sin(pi*u)*1.6-abs(w)*.53,r*u*sin(a)-w*cos(a));
for(let j=0;j<4;j++)for(let s of [-1,1]){let u=j/4;quad(leaf(u,0),leaf(u,s*.64*sin(pi*u)),leaf(u+.25,s*.64*sin(pi*(u+.25))),leaf(u+.25,0),s>0?0x211638:0x402051)}
}}
for(let i=0;i<L;i+=32){for(let s of [-1,1]){
let f=frame(i+8,s*(width(i+8)+.42));f.g=0;if(s===-1&&i===160){if(rand()<.68){rand();rand();rand();rand();for(let j=0;j<24;j++)rand()}continue;}
box(f,0,3.8,0,.16,7.6,.18,0x281935);
box(f,-s*1.25,7.6,0,2.66,.22,.33,0x291e3c);box(f,-s*1.4,7.46,0,2.25,.12,.27,0xfff7cb);
box(f,-s*.105,4,0,.07,4,.2,0x50edff);
if(!alpine&&(rand()<.68||i<160))palm(frame(i+12+rand()*14,s*(16+rand()*6)),8+rand()*7)
}if(i%256===0||i+32>=L)flush()}
for(let i=0;i<L;i+=32)for(let side of [-1,1]){
 if(side===-1&&i===160)continue;let f=frame(i+8,side*12.01);f.g=0;
 for(let [w,h,y,k] of [[4,1.55,7.36,0xffcd86],[1.35,3.8,4,0x29bdea]]){
 let p=y<5?side*1.14:0;
 quad(...[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,v])=>xyz(f,x+p,y+v,.2)),k);
 uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
 }
}
flush(glow,scene,new T.MeshBasicMaterial({map:glow,vertexColors:true,transparent:true,opacity:.73,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
for(let [d,x] of blocks){
let f=frame(d,x);
box(f,0,.79,0,4,1.55,2.6,0x19152b,0x83304a,0xe83944);
for(let i=-1.85;i<1.6;i+=.8)quad(...[[i,.25],[i+.42,.25],[i+.97,1.31],[i+.55,1.31]].map(([u,v])=>xyz(f,u,v,1.31)),0xff672d);
for(let y of [.15,1.45])box(f,0,y,0,4.05,.14,2.74,0xffdf73);
for(let s of [-1,1]){box(f,1.7*s,1.75,0,.32,.4,.32,0xff3229);flare(scene,new V(...xyz(f,1.7*s,1.9,0)),0xff391e,3,3)}
for(let z=3;z<15;z+=2)box(alpine?frame(d-z,x):f,0,.05,alpine?0:z,3.9,.016,.27,0xfb5429)
}
flush();
let padArt=texture(512,1024,(c,w,h)=>{
 c.fillStyle='#063857';c.fillRect(0,0,w,h);
 let gradient=c.createLinearGradient(0,0,w,0);
 for(let [t,k] of [[0,'#44fff6'],[.065,'#046d93'],[.5,'#082c57'],[.935,'#046d93'],[1,'#44fff6']])gradient.addColorStop(t,k);
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 for(let i=0;i<h;i+=18){c.fillStyle='#54efee30';c.fillRect(0,i,w,4)}
 function path(pts,k){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=k;c.fill()}
 for(let j of [0,1,2,3]){
  let y=40+233*j;
  c.shadowBlur=22;c.shadowColor='#12fff7';
  path([[42,y+120],[256,y],[470,y+120],[470,y+208],[256,y+90],[42,y+208]],'#4ffff4');
  c.shadowBlur=0;path([[42,y+120],[256,y],[470,y+120],[470,y+159],[256,y+39],[42,y+159]],'#edfffc')
 }
 c.fillStyle='#c1ffff';for(let x of [6,496])c.fillRect(x,0,10,h)
});
for(let [d,x] of pads){
 for(let j=-6;j<6;j++){
 let f=frame(d+j,x),b=frame(d+j+1,x);
 ribbon(f,b,-2.55,.064,2.55,.064,0xffffff);
 let t=(j+6)/12,q=t+1/12;uv.push(0,t,1,t,1,q,0,t,1,q,0,q)
 }
}
flush(padArt);
for(let [d,x] of pads)for(let side of [-1,1]){
 let f=frame(d,x);
 for(let j=-6;j<6;j++)ribbon(frame(d+j,x),frame(d+j+1,x),side*2.59,.055,side*2.85,.055,0x33ffff);
 for(let j of [-5,0,5])flare(scene,new V(...xyz(f,2.69*side,.22,j)),0x12fafe,3.8,1.75,.65)
}

for(let i=0;i<48;i++)for(let j=0;j<3;j++)box(frame(0),i*.5-11.75,.025,j*.5,.5,.02,.5,(i+j)%2?0x151730:0xffeee8);
flush();
for(let i=0;i<5;i++){
let d=Math.round(L*i/5),f=frame(d);for(let s of [-1,1]){
box(f,s*(width(d)+.1),4,0,.92,8,1.3,0x16132f);
box(f,s*(width(d)-.4),4,.65,.16,8,.14,0x55ffff);
box(f,s*(width(d)-.05),4,.67,.13,8,.14,0xff3879)}
box(f,0,8,0,2*width(d)+1,1.9,1.36,0x18152e);
box(f,0,7,0,2*width(d)+1,.13,1.4,0x6dffff);box(f,0,9,0,2*width(d)+1,.13,1.4,0xff4789);
flush();let sign=texture(1024,128,c=>{c.fillStyle='#ff4878';c.font='italic 1000 91px Arial';c.textAlign='center';c.fillText(i?'///   SEKTOR  0'+(i+1)+'   ///':'///   NIGHTSHIFT   ///',512,98)});
quad(...[[-7,7.1],[7,7.1],[7,8.9],[-7,8.9]].map(([x,y])=>xyz(f,x,y,.69)),0xffffff);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);flush(sign).material.transparent=true;
}
flush();

// Illuminated viaducts and suspended track markers
for(let [startD,num,color] of [[356,7,0x55ffff],[843,7,0xff5588],[1210,7,0xffc14b],[1640,8,0x6affea]]){
for(let j=0;j<num;j++){
let f=frame(startD+j*14),rim=width(startD+j*14);
function beam(x,y,b,h,w,c,z){
let angle=Math.atan2(h-y,b-x),u=-sin(angle)*w/2,v=cos(angle)*w/2;
quad(...[[x-u,y-v],[x+u,y+v],[b+u,h+v],[b-u,h-v]].map(([X,Y])=>xyz(f,X,Y,z)),c)}
for(let s of [-1,1]){
for(let [x,y,b,h] of [[rim,0,rim,5],[rim,5,rim-4,9],[rim-4,9,0,9]]){
beam(s*x,y,s*b,h,1.05,0x201836,0);beam(s*x,y,s*b,h,.27,color,.05);
beam(s*x,y,s*b,h,.075,0xfffaff,.06)}
box(f,s*(rim-.115),.53,0,.06,.18,4,color);
if(j%2===0)flare(scene,new V(...xyz(f,s*(rim-4),9,.2)),color,5,5,.65)
}
}flush()}
const pilot=new T.TextureLoader().load($('pilotSrc').src);pilot.colorSpace=T.SRGBColorSpace;pilot.anisotropy=8;
for(let [d0,side,title,colr] of [[190,-1,'CORAL  /  01','#ff8651'],[425,1,'AQUA  /  02','#60faff'],[827,-1,'DUSK  /  03','#ff5f99'],[1230,1,'SOLAR  /  04','#ffc34b'],[1610,-1,'VOLT  /  05','#86ffbd'],[L-90,1,'FINISH   ///','#ff8550']]){
let f=frame(d0,side*21);f.a+=side*.55;f.g=0;
box(f,0,6,0,13,5.25,.4,0x16112d,0x833650);box(f,0,3,0,.7,7,.6,0x181934);
flush();
let tex=texture(768,300,c=>{
c.fillStyle=colr;c.fillRect(0,0,768,9);c.fillRect(0,291,768,9);
c.font='italic 1000 88px Arial';c.textAlign='center';c.fillText(title,384,146);
c.fillStyle='white';c.font='bold 34px Arial';c.fillText('N I G H T S H I F T     •     G T',384,218)
});
quad(...[[-6.5,3.4],[6.5,3.4],[6.5,8.6],[-6.5,8.6]].map(([x,y])=>xyz(f,x,y,.23)),0xffffff);
uv.push(0,0,1,0,1,1,0,0,1,1,0,1);flush(d0===190||d0===1230||d0===L-90?pilot:tex).material.transparent=true
}

if(alpine){
 sea.material.fragmentShader=sea.material.fragmentShader.replace('vec3(.09,.1,.26)','vec3(.05,.46,.61)').replace('vec3(.8,.415,.586)','vec3(.59,.87,.94)');
 surface.fragmentShader=surface.fragmentShader.replace('vec3(.69,.78,.88)','vec3(.93,1.26,1.27)').replace('vec3(.819,.45,.61)','vec3(.67,.87,.98)').replace('vec3(.95,.023,.24)','vec3(.92,.44,.03)');
}
let group=new T.Group();
 for(let obj of scene.children.slice(startIndex))group.add(obj);
 bakeWorld(group);scene.add(group);
 return {surface,group}
}
const worlds=[],frustum=new T.Frustum(),clip=new T.Matrix4();
const dark=0x100e20,metal=0x423849;
let shadow=texture(256,256,c=>{
 c.filter='blur(15px)';c.fillRect(34,28,188,200);
 c.filter='blur(4px)';c.fillRect(56,44,144,168);
 for(let x of [51,189])for(let y of [65,173])c.fillRect(x,y,16,18)
});
function enamel(color,glass=false){
return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{visibility:{value:1},paint:{value:new T.Color(color).convertLinearToSRGB()},glass:{value:glass?1:0}},vertexShader:`
varying vec3 N,P;
void main(){N=normalize(mat3(modelMatrix)*normal);P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
fragmentShader:`varying vec3 N,P;uniform vec3 paint;uniform float glass,visibility;
void main(){
vec3 n=normalize(N),v=normalize(cameraPosition-P);if(dot(v,n)<0.)n=-n;
vec3 r=reflect(-v,n);
float edge=clamp(dot(n,v),0.,1.);
float lit=dot(n,normalize(vec3(-.57,.82,.16)));
float toon=.47+.23*smoothstep(-.15,-.11,lit)+.29*smoothstep(.41,.45,lit)+.12*smoothstep(.78,.83,lit);
vec3 c=paint*toon+vec3(.058,.018,.118)*(1.-lit);
// Cool skylight along shoulders and a deeper lower sill.
 c*=.81+.19*smoothstep(-.64,.18,n.y);
 c+=vec3(.11,.18,.27)*smoothstep(.64,.99,1.-edge)*smoothstep(-.24,.54,n.y);
 float aa=clamp(fwidth(r.y)*.62,.02,.36);
float spec=smoothstep(.515-aa,.515+aa,r.y)-smoothstep(.602-aa,.602+aa,r.y);
float ea=clamp(fwidth(edge)*.67,.022,.28);float rim=smoothstep(.095-ea,.095+ea,edge)-smoothstep(.177-ea,.177+ea,edge);
float lower=smoothstep(-.14-aa,-.14+aa,r.y)-smoothstep(-.094-aa,-.094+aa,r.y);
c+=vec3(1.,.82,.54)*spec*.47+vec3(.48,.74,1.)*lower*.35;
c+=vec3(1.,.71,.32)*rim*.61;
 float sheen=max(0.,dot(r,vec3(-.348,.855,.384)));
 sheen*=sheen;sheen*=sheen;sheen*=sheen;sheen*=sheen;
 c+=vec3(.48,.44,.38)*sheen*sheen;
c+=vec3(.24,.108,.045)*smoothstep(.3,.55,r.y);
 float horizon=r.y+.08*r.x;
 float band=1.-smoothstep(.018,.035+aa,abs(horizon-.16));
 c+=vec3(.16,.19,.24)*band*(1.-edge*.65);
 c+=vec3(.14,.08,.04)*smoothstep(.91,1.,n.y);
if(glass>.5){
 c=mix(vec3(.032,.044,.123),vec3(.17,.198,.39),smoothstep(-.2,.71,r.y));
 float streak=r.y+r.x*.29;
 float reflection=r.y-r.x*.63;
 c+=vec3(.052,.085,.149)*(smoothstep(.70,.715,reflection)-smoothstep(.8,.815,reflection));
 c+=vec3(.16,.18,.29)*(smoothstep(.36,.368,streak)-smoothstep(.445,.451,streak));
 c+=vec3(.5,.28,.27)*(1.-smoothstep(.0,.012,abs(streak-.47)));
 c+=vec3(.44,.55,.68)*rim*.6;
 c+=vec3(.16,.20,.27)*band;
 c+=vec3(.13,.21,.32)*smoothstep(.42,.93,1.-edge);
}
c=mix(vec3(.051,.042,.125),c,smoothstep(.038,.105,edge));
c=mix(c,vec3(.75,.49,.695),1.-exp(-.000007*dot(P-cameraPosition,P-cameraPosition)));
gl_FragColor=vec4(c,visibility);}
`})}
// Port centres are shared with the exhaust trim. All vertices stay in body space.
const exhaustX=.719,portGap=.094,portY=.282,portZ=2.266;
function exhaust(body,hero){
 const positions=[],indices=[],uv=[];
 for(const side of [-1,1])for(const port of [-1,1]){
  const cx=side*exhaustX+port*portGap;
  const base=positions.length/3,steps=hero?18:8;
  for(let j=0;j<=steps;j++)for(let i=0;i<8;i++){
   const a=i*pi/4,u=j/steps,k=base+j*8+i,l=base+j*8+(i+1)%8;
   positions.push(cx,portY,portZ+.002);
   uv.push(u,a);
   if(j)indices.push(k-8,l-8,k,k,l-8,l)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 geo.boundingSphere=new T.Sphere(new V(0,.3,3.3),2.1);
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{time:{value:0},power:{value:0},reach:{value:hero?1.98:1.26}},
  vertexShader:`
  uniform float time,power,reach;
  varying float u,heat;
  void main(){
   u=uv.x;
   float phase=time*34.+position.x*25.;
   float wave=sin(phase-u*24.);
   float radius=(.071+.034*sin(u*3.14159))*(1.-u)*(1.+u*.37*wave);
   vec3 p=position;
   p.xy+=radius*vec2(cos(uv.y),sin(uv.y));
   p.y+=u*u*(.105+.038*sin(phase*.56));
   p.x+=u*u*.028*sin(phase*.7);
   p.z+=u*reach*power*(.94+.08*sin(phase*.83)+.05*wave);
   heat=power*(.83+.17*wave);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  varying float u,heat;
  void main(){
   vec3 color=mix(vec3(.86,1.,1.),vec3(.035,.82,1.),smoothstep(.07,.38,u));
   color=mix(color,vec3(.35,.07,1.),smoothstep(.39,.92,u));
   gl_FragColor=vec4(color,heat*(1.-smoothstep(.12,1.,u))*.68);
  }`
 });
 const flame=mesh(geo,material,body);flame.visible=false;
 return flame
}

function car(color,hero=false,ghost=false){
let root=new T.Group();scene.add(root);root.wheels=[];
let body=new T.Group();root.add(body);
let paint=enamel(color),glass=enamel(0x171427,true),B=(...args)=>box(origin,...args);
function panel(rows,mat){
let n=hero?80:32,pts=[],ix=[];
for(let j=0;j<rows.length;j++){
let [y,w,z0,z1,power]=rows[j];
for(let i=0;i<n;i++){
let a=2*pi*i/n,p=t=>Math.sign(t)*Math.pow(abs(t),power);
pts.push(w*p(sin(a)),y,(z0+z1)/2+(z1-z0)*p(cos(a))/2);
if(j){let l=j*n+i,r=j*n+(i+1)%n;ix.push(l-n,r-n,l,r-n,r,l)}
}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();mesh(g,mat,body);
if(!ghost){
 let ink=mesh(g,new T.MeshBasicMaterial({side:T.BackSide,color:0x100f27}),body);
 ink.scale.set(1.014,1.009,1.007);ink.position.y=-.011
}}
panel([[.15,.91,-2.14,2.1,.37],[.23,1,-2.28,2.18,.36],[.39,1.052,-2.3,2.225,.34],[.5,1.064,-2.29,2.23,.33],[.62,1.086,-2.22,2.21,.34],[.71,1.087,-2.08,2.204,.35],[.78,1.07,-1.83,2.195,.35],[.822,1.036,-1.54,2.17,.36],[.862,.963,-1.31,2.085,.37],[.878,.836,-1.14,1.88,.41],[.882,.01,.17,.19,.5]],paint);
panel([[.855,.926,-1.24,1.76,.48],[.917,.896,-1.1,1.625,.5],[1.13,.803,-.67,1.08,.54],[1.288,.73,-.325,.67,.59],[1.32,.68,-.21,.54,.67]],glass);
panel([[1.27,.739,-.353,.73,.6],[1.314,.722,-.28,.6,.62],[1.352,.656,-.17,.505,.72],[1.382,.467,-.083,.38,.84],[1.39,.01,.16,.17,1]],paint);
function strip(points,r,c,mat=null){
let curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
mesh(new T.TubeGeometry(curve,hero?16:7,r,hero?6:5,false),mat||new T.MeshBasicMaterial({color:c}),body)}
for(let s of [-1,1]){
strip([[s*.64,1.288,.49],[s*.715,1.186,.875],[s*.81,1.005,1.33],[s*.87,.87,1.76]],.051,color,paint);
strip([[s*.695,1.272,-.183],[s*.79,1.074,-.587],[s*.87,.868,-1.04]],.028,color,paint);
strip([[s*.72,1.26,.22],[s*.876,.891,.25]],.03,dark);
strip([[s*.91,.915,-.6],[s*1.14,.984,-.59]],.034,dark);
let mirror=mesh(new T.SphereGeometry(1,12,8),paint,body);mirror.scale.set(.137,.061,.092);mirror.position.set(s*1.145,.995,-.58);
B(s*1.025,.198,0,.108,.089,2.4,dark,metal);
for(let z of [-1.4,1.394]){
let arch=[];for(let i=0;i<=14;i++){let t=pi*i/14;arch.push([s*1.071,.39+.431*sin(t),z+.447*cos(t)])}
strip(arch,.036,color,paint);
let group=new T.Group();root.add(group);root.wheels.push(group);group.position.set(s*1.008,.395,z);
let rubber=mesh(new T.CylinderGeometry(.397,.397,.248,hero?36:20),new T.MeshBasicMaterial({color:0x100f19}),group);rubber.rotation.z=pi/2;
let alloy=mesh(new T.TorusGeometry(.288,.021,hero?6:4,hero?32:18),new T.MeshBasicMaterial({color:0x968fa1}),group);alloy.rotation.y=pi/2;alloy.position.x=s*.131;
if(!ghost){
let hub=mesh(new T.CylinderGeometry(.204,.204,.016,hero?32:12),new T.MeshBasicMaterial({color:0x453e4b}),group);hub.rotation.z=pi/2;hub.position.x=s*.135;
for(let j=0;j<10;j+=hero?1:2){let t=j*pi/5,r=mesh(new T.BoxGeometry(.02,.031,.285),new T.MeshBasicMaterial({color:!hero?0x928ba1:j%2?0x847b81:0xd9cbd1}),group);r.position.set(s*.15,sin(t)*.14,cos(t)*.14);r.rotation.x=-t+.14}
}}
strip([[s*.5,.596,-2.231],[s*.782,.62,-2.165],[s*.99,.69,-1.905]],.042,0xfffcf4);
strip([[s*.24,.676,2.203],[s*.6,.683,2.2],[s*.877,.705,2.16],[s*1.021,.739,1.94]],.092,0x1b101e);
for(let off of [0,.054])strip([[s*.265,.663+off,2.292],[s*.585,.664+off,2.291],[s*.874,.687+off,2.25],[s*.994,.716+off,2.129]],.016,off?0xff7370:0xff002c);
strip([[s*.27,.722,2.29],[s*.26,.687,2.296],[s*.27,.66,2.294]],.012,0xff1442);
B(s*.699,.405,2.193,.484,.12,.028,dark);
for(let i of [-1,1]){
let ex=mesh(new T.TorusGeometry(.081,.012,hero?6:4,hero?20:12),new T.MeshBasicMaterial({color:0xaaa3ac}),body);ex.position.set(s*exhaustX+i*portGap,portY,portZ);
let mouth=mesh(new T.CircleGeometry(.079,24),new T.MeshBasicMaterial({color:0x060511}),body);mouth.position.copy(ex.position);mouth.position.z-=.003
}
B(s*.65,.949,1.982,.043,.19,.158,dark);
}
strip([[-1.02,1.043,1.98],[-.7,1.015,2],[0,1.01,2],[.7,1.015,2],[1.02,1.043,1.98]],.04,dark);
strip([[-1.01,1.075,1.98],[0,1.043,2],[1.01,1.075,1.98]],.015,color,paint);
B(0,.27,2.163,1.91,.198,.155,dark);
if(hero){
 B(0,.178,2.17,1.94,.035,.19,0x211e37,0x67637e);
 for(const side of [-1,1]){
  B(side*.718,.405,2.224,.487,.018,.032,0x61597b);
  B(side*.84,.463,2.213,.145,.024,.026,0xff4739);
  B(side*.79,.956,2.058,.061,.163,.043,0x2a233e,0x747391);
 }
}
for(let i=-3;i<=3;i++)B(i*.134,.218,2.223,.022,.132,.18,0x302a39,metal);
B(0,.692,2.23,.42,.024,.044,0xff1a35);
B(0,.488,2.229,.51,.16,.032,0x16131e);
B(0,.34,-2.286,1.653,.176,.09,dark);
flush(null,body);
if(!ghost){
let plate=texture(256,72,c=>{c.fillStyle='#efe9dd';c.fillRect(0,0,256,72);c.fillStyle='#171329';c.font='900 51px Arial';c.textAlign='center';c.fillText(hero?'NS • 01':'GT • '+(color%89+10),128,55)});
mesh(new T.PlaneGeometry(.436,.122),new T.MeshBasicMaterial({map:plate}),body).position.set(0,.49,2.248)
}

batchCar(body);for(const wheel of root.wheels)batchCar(wheel);
if(ghost){root.traverse(o=>{if(o.material)o.material=new T.MeshBasicMaterial({transparent:true,opacity:.23,depthWrite:false,vertexColors:false,color:new T.Color(0x54faff),side:T.FrontSide})})}
else{
let sh=mesh(new T.PlaneGeometry(3.75,6.6),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.94}),root);sh.position.y=.068;sh.rotation.x=-pi/2;
root.lights=[];root.jet=exhaust(body,hero);root.halos=[];
for(let s of [-1,1]){
root.lights.push(flare(body,new V(.73*s,.64,2.33),0xff1332,2.15,1.09));
root.halos.push(flare(body,new V(s*exhaustX,portY,portZ+.12),0x168cff,1.43,.96));
if(hero)flare(body,new V(s*.76,.16,2.42),0xff1a43,1.7,.3,.43)
}}
root.body=body;
if(!hero&&!ghost){
 // At a distance the paint, glass and lights carry the silhouette.
 const proxy=new T.Group();
 for(const child of body.children){
  if(child.material===paint||child.material===glass)proxy.add(child.clone())
 }
 box(origin,0,.23,0,2.1,.29,4.04,dark);
 box(origin,0,1.05,2,2.02,.08,.14,dark);
 for(const side of [-1,1]){
  box(origin,side*.64,.7,2.24,.75,.115,.09,0xff264b);
  box(origin,side*.68,.66,-2.23,.56,.11,.08,0xffeddb)
 }
 flush(null,proxy);
 root.detail=[body,...root.wheels];root.proxy=proxy;proxy.visible=false;root.add(proxy)
}
return root}
const player=car(0xff5716,true),echo=car(0x5affff,false,true),rivals=[0x20dbf9,0xc336ff,0xf5ed30,0x77ed56,0xff2762].map(c=>car(c));
// Close rivals fade visually without touching either vehicle's simulation.
function passThrough(o,fade){
 if(fade===0&&!o.pass)return;
 if(!o.pass){
  o.pass=[];
  o.traverse(child=>{
   const m=child.material;if(!m||o.pass.some(entry=>entry.m===m))return;
   // Keep opaque shaders cached and use a separate alpha-enabled variant in overlaps.
   const soft=m.transparent?m:m.clone();
   soft.transparent=true;
   soft.forceSinglePass=true;
   o.pass.push({m,soft,opacity:m.opacity,child})
  })
 }
 if(!fade&&!o.fading)return;
 o.fading=fade>0;
 const alpha=(1-fade)**2;
 o.visible=o.visible&&alpha>.008;
 o.jet.material.uniforms.power.value*=alpha;
 for(const {m,soft,opacity,child} of o.pass){
  child.material=o.fading?soft:m;
  if(soft.uniforms?.visibility)soft.uniforms.visibility.value=alpha;
  else if(o.lights.includes(child)||o.halos.includes(child))soft.opacity*=alpha;
  else soft.opacity=opacity*alpha;
 }
}
function place(o,d,x,yaw=0,roll=0,boost=false,brake=false){
let f=frame(d,x);o.position.copy(f.p);o.rotation.set(Math.atan(f.g),-f.a-yaw,Math.atan(f.tilt),'YXZ');o.body.rotation.z=roll;for(let wheel of o.wheels)wheel.rotation.x=-d/.39;
if(o.proxy){
 const far=!o.fading&&state!=='menu'&&o.position.distanceToSquared(player.position)>(o.proxy.visible?52*52:59*59);
 if(far!==o.proxy.visible){
  o.proxy.visible=far;for(const part of o.detail)part.visible=!far
 }
 if(far)return
}
if(o.jet){
 const power=o===player?jetPower:Number(!!boost);
 o.jet.visible=power>.015;
 const uniforms=o.jet.material.uniforms;
 uniforms.time.value=clock;uniforms.power.value=power;
 for(const halo of o.halos){halo.visible=o.jet.visible;halo.material.opacity=power*.83}
 for(const light of o.lights)light.material.opacity=brake?2.45:.97
}
}
const step=1/120,keys={};
let best=null;try{best=JSON.parse(localStorage.getItem(key))}catch{}
let cutIn=0,padEnd=0;const driftGoal=144;let driftTicks=0,kickTicks=0;let slideDir=0,counter=0,skids=[];let rebound=0,stun=0,driftAngle=0;let state='menu',prior,clock,ticks,d,x,v,steer,yaw,charge,boost,drift,brake,bots,record,sectors,hit,burst,cam,alertTime,rank,ended=false,muted=false,showGhost=true;
function reset(){previous.valid=false;push=jetPower=impulse=previousV=previousTick=0;wasBoost=false;
cutIn=padEnd=driftTicks=kickTicks=slideDir=counter=0;skids=[];stun=rebound=driftAngle=0;clock=-3;ticks=d=x=v=steer=yaw=hit=burst=alertTime=0;charge=.45;boost=brake=drift=false;
bots=rivals.map((o,i)=>({o,d:8+i*8,x:(i%2?-1:1)*(i===2?1:4.2),v:0,finish:0}));
cam=lastHeading=frame(0).a;look=0;rank=6;record=[0,0,0];sectors=[];$('toast').textContent='';$('result').hidden=true;$('pause').hidden=true;
}
function say(t){$('toast').textContent=t;alertTime=1.35}
function time(t){if(t==null)return '–:––.–––';let ms=Math.round(t*1000);return Math.floor(ms/60000)+':'+((ms%60000)/1000).toFixed(3).padStart(6,'0')}
const drivers=[
 // Höchstgeschwindigkeit, Kurvengrip, Beschleunigung, Bremskraft, Blickweite, Linienwahl
 [55,17.4,12.2,21,147,.34],
 [61,20.8,13.4,24,138,.51],
 [67,24.8,14.6,27,130,.72],
 [72,28.5,15.7,30,125,.86],
 [76,33.6,16.9,32,122,1]
];
function rivalStep(b,i){
if(b.finish&&b.d>L+140)return;
let [top,grip,accel,braking,look,skill]=drivers[i],target=top,curve=0;
for(let j=0;j<look;j+=4){
let k=data[wrap(Math.floor(b.d+j))].k;
target=min(target,sqrt(grip/max(.0001,abs(k))+2*braking*j*(.68+skill*.27)));
if(j===12)curve=k
}
let nextBend=data[wrap(Math.floor(b.d+56))].k;
let lane=(i%2?-1:1)*(3.4-skill*2.7)+sin(b.d*.024+i)*(1.45-skill)
 +skill*(clamp(curve*230,-4.5,4.5)-clamp(nextBend*116,-2.2,2.2));
for(let [z,w] of blocks)if(z>b.d-9&&z<b.d+76){
let side=w===0?(i%2?1:-1):-Math.sign(w);
let safe=w+side*(4.75-.6*skill);
if((lane-safe)*side<0)lane=safe;
if(z>b.d&&z-b.d<55)target*=.91+.09*skill
}
for(let other of bots)if(other!==b&&other.d>b.d&&other.d-b.d<10&&abs(other.x-b.x)<2.5)target=min(target,max(0,other.v-.5));
let corner=data[wrap(Math.floor(b.d))].k;
let drifting=i>=2&&abs(corner)>.011&&b.v>22;
b.slip=mix(b.slip||0,drifting?clamp(corner*12,-.32,.32)*skill:0,step*6);
b.driftTicks=drifting?(b.driftTicks||0)+1:0;
b.kick=max(0,(b.kick||0)-1);
if(b.driftTicks===144)b.kick=66;
if(b.kick>0)accel+=10*skill;
b.braking=target<b.v-1;
b.v+=clamp(target-b.v,-braking*step,accel*step);
let dx=clamp((lane-b.x)*(3+skill),-8-skill*3,8+skill*3);
b.yaw=Math.atan2(dx,max(15,b.v))*.7;b.x+=dx*step;
b.d+=b.v*step/clamp(1-data[wrap(Math.floor(b.d))].k*b.x,.75,1.3);
if(!b.finish&&b.d>=L)b.finish=ticks
}
function collide(push,speed,kind){if(hit>0)return;if(typeof impact==="function")impact(kind,v/54);v*=speed;hit=.43;yaw=push;burst=kickTicks=driftTicks=0;boost=false;drift=false;driftAngle*=.53}
let analog=0,gas=0,stopPedal=0,padDrift=false,padBoost=false,held=[];
function readPad(){
let gp=navigator.getGamepads?.()[0];analog=gas=stopPedal=0;padDrift=padBoost=false;
if(!gp||gp.mapping!=='standard'){held.length=0;return}
let btn=i=>gp.buttons[i]?.pressed;
let a=gp.axes[0];analog=Math.sign(a)*Math.pow(max(0,(abs(a)-.115)/.885),1.3);
gas=gp.buttons[7].value;stopPedal=gp.buttons[6].value;padDrift=btn(2);padBoost=btn(0);
if(btn(9)&&!held[9]){if(state==='finish'||state==='menu')start();else pause()}
held=gp.buttons.map(b=>b.pressed)
}

function simulate(){
if(state==='count'){let old=Math.ceil(-clock);clock+=step;if(Math.ceil(-clock)!==old)beep(clock>=0?930:510,.17,.07);if(clock>=0){state='race';clock=0}return}
if(state!=='race')return;
const input=keys;
ticks++;clock=ticks*step;cutIn--;hit-=step;burst-=step;alertTime-=step;
let f=data[wrap(Math.floor(d))],u=(input.ArrowRight||input.KeyD?1:0)-(input.ArrowLeft||input.KeyA?1:0);

u=u||analog;
let pedal=input.ArrowDown||input.KeyS?1:stopPedal;
let throttle=input.ArrowUp||input.KeyW?1:gas;
brake=pedal>.04;
let hand=!!(input.Space||padDrift),bend=data[wrap(Math.floor(d+v*.23))].k;
if(hand&&hit<=0&&v>12&&(abs(u)>.16||drift)){
 if(!drift){slideDir=Math.sign(u);counter=0}
 counter=u*slideDir<-.16?counter+step:0;
 if(counter>.24){slideDir=-slideDir;counter=0}
 drift=true;
}else drift=false;
let rate=drift?(u*slideDir<0?8:4.7):(u?5:7);
steer+=clamp(u-steer,-rate*step,rate*step);
let nitro=(input.KeyV||padBoost)&&charge>(boost?0:.045)&&v>5&&!brake;
if(kickTicks>0)kickTicks--;
if(brake)kickTicks=0;
if(!drift||brake||hit>0)driftTicks=0;
else if(driftTicks<driftGoal&&++driftTicks===driftGoal){
 kickTicks=66;cutIn=94;
 beep(355,.22,.043,850);
}
if(burst>0&&(drift||d>=padEnd||v>=safeExit[Math.floor(d)]-.5||brake||throttle<.2||abs(x+v*yaw*.38)>7.8||abs(driftAngle)>.22||abs(steer)>.72||kickTicks>0))burst=0;
let driveBoost=(nitro||burst>0)&&!brake;
boost=driveBoost||kickTicks>0;
let speedScale=clamp((v-9)/22,0,1),into=clamp(steer*slideDir,-1,1);
let desired=drift?slideDir*speedScale*clamp(.325+.205*into+clamp(bend*slideDir*5,-.06,.08),.09,.61):0;
driftAngle+=(desired-driftAngle)*(1-exp(-step*(drift?(into<0?7:5.7):8)));
let slip=clamp(abs(driftAngle)/.44,0,1);
charge=clamp(charge+step*(nitro&&burst<=0?-.31:.009+.245*slip),0,1);
v=clamp(v+step*((brake?-31*pedal:driveBoost?30:mix(-3.7,15.6,throttle))+(kickTicks>0?10:0)-.00317*v*v-slip*(3.25+v*.029)-abs(steer)*1.1-f.g*(alpine?12:6)),0,88);
let force=f.k*v*v+(f.roll||0)*13,limit=24+slip*20;
let slide=clamp(force/limit,-2,2)*.108+clamp((abs(force)-limit)/limit,0,1.5)*Math.sign(force)*.32;
let turn=steer*.31*min(1,v/8);
if(drift){
 let bowl=clamp(bend*slideDir*105,0,1);
 // A neutral stick maintains the arc. Steering modulates the radius.
 let arc=slideDir*(.036+.03*bowl);
 turn=mix(turn,arc+steer*(into<0?.225:.124)+clamp(slide,-.19,.19)*.4*bowl,.65+.35*slip);
}
let response=drift?(into<0?6.6:4.45):8.3;
yaw+=(turn-slide-yaw)*(1-exp(-step*response));
x+=sin(yaw)*v*step;

if(stun>0){stun-=step;x+=clamp(rebound-x,-step*21,step*21)}
let previous=d;d+=v*cos(yaw)*step/clamp(1-f.k*x,.72,1.32);
let edge=width(d)-1.19-1.3*abs(driftAngle);if(abs(x)>edge){x=Math.sign(x)*edge;collide(-Math.sign(x)*.12,.81,"rail");yaw*=.93;v=max(min(v,12),v-27*step)}

for(let [z,w,length] of pads)if(previous<z&&d>=z&&abs(x-w)<2.6){
 let clear=throttle>.2&&!brake&&!drift&&!kickTicks&&abs(yaw)<.16&&abs(x+v*yaw*.38)<7.8&&abs(steer)<.72&&abs(driftAngle)<.22&&v+2.5<safeExit[z];
 if(clear){burst=.72;padEnd=z+length}
 let added=clear?.2:.32;
 charge=min(1,charge+added);
 say(clear?'BOOST  +  NITRO':charge===1?'NITRO VOLL':'NITRO GELADEN');beep(330,.26,.05,clear?820:550)
}
bots.forEach(rivalStep);
for(let [z,w] of blocks)if(abs(d-z)<3.47&&abs(x-w)<3.15){
let side=abs(w)>8.3?-Math.sign(w):x<w?-1:1;
if(previous<=z-3.4699){
d=z-3.47;if(stun<=0){collide(side*.11,.48,"block");rebound=w+side*3.48;stun=.34}
}else{x=w+side*3.16;collide(side*.11,.69,"block")}
}
rank=1+bots.filter(b=>b.finish||b.d>d).length;
if(ticks%2===0){
let heading=yaw*.69+steer*.055+driftAngle;
if(ticks%6===0)record.push(+d.toFixed(3),+x.toFixed(3),+heading.toFixed(3));
if(abs(driftAngle)>.095){const pose=frame(d,x);pose.a+=heading;skids.push({pose,ticks,slip})}
while(skids.length&&ticks-skids[0].ticks>120)skids.shift()
}
if(d>=L*(sectors.length+1)/5){let delta=best?clock-best.sectors[sectors.length]:null;sectors.push(clock);say('S'+sectors.length+'   '+(delta==null?time(clock):(delta>=0?'+':'')+delta.toFixed(3)+' s'))}
if(d>=L)finish()
}

let noiseBuffer,skidBus,skidFilter;
function makeNoise(){
noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
let channel=noiseBuffer.getChannelData(0),n=43217;
for(let i=0;i<channel.length;i++){n=n*16807%2147483647;channel[i]=2*n/2147483647-1}
let src=ac.createBufferSource();src.buffer=noiseBuffer;src.loop=true;
skidBus=ac.createGain();skidBus.gain.value=0;
skidFilter=ac.createBiquadFilter();skidFilter.type='bandpass';skidFilter.Q.value=2.5;
src.connect(skidFilter).connect(skidBus).connect(ac.destination);src.start()
}
function impact(kind,strength){
if(!ac||muted)return;
let wall=kind==='rail',hard=kind==='block',t=ac.currentTime;
let level=clamp(strength,.18,1)*(wall?.55:hard?1:.73);
function layer(delay,duration,volume,from,to,q){
 let mod=ac.createGain(),start=t+delay,source;
 if(q){
 source=ac.createBufferSource();source.buffer=noiseBuffer;
 let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;
 filter.frequency.setValueAtTime(from,start);filter.frequency.exponentialRampToValueAtTime(to,start+duration);
 source.connect(filter).connect(mod);
 }else{
 source=ac.createOscillator();source.type='sine';source.frequency.setValueAtTime(from,start);
 source.frequency.exponentialRampToValueAtTime(to,start+duration);source.connect(mod)
 }
 mod.gain.setValueAtTime(0,start);mod.gain.linearRampToValueAtTime(level*volume,start+.004);
 mod.gain.exponentialRampToValueAtTime(.0001,start+duration);
 mod.connect(ac.destination);source.start(start);source.stop(start+duration+.01)
}
if(wall){layer(0,.35,.32,2100,670,.85);layer(.032,.27,.15,750,450,3);layer(0,.115,.065,128,59)}
else{layer(0,.26,.17,hard?116:139,44);layer(0,.19,.36,1080,180,.72);
layer(.012,.098,.12,2600,800,1.1);layer(.052,.185,.135,520,122,1.4)}
}

let ac,engine,gain;
function sound(){
if(!window.AudioContext)return;
if(!ac){ac=new AudioContext();makeNoise();engine=ac.createOscillator();engine.type='sawtooth';gain=ac.createGain();gain.gain.value=0;let filter=ac.createBiquadFilter();filter.frequency.value=420;engine.connect(filter).connect(gain).connect(ac.destination);engine.start()}
ac.resume()}
function beep(freq,duration,volume,end=freq,type='sine'){
if(!ac||muted)return;let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,t+duration);a.gain.value=volume;a.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(a).connect(ac.destination);o.start();o.stop(t+duration)}
function finish(){
state='finish';let pb=!best||clock<best.time;
$('headline').textContent=pb?'Neue Bestzeit!':'Im Ziel';
$('stats').textContent='Platz '+rank+' / 6     •     '+time(clock);
$('splits').innerHTML=sectors.map((t,i)=>{let lap=t-(sectors[i-1]||0),delta=best?lap-(best.sectors[i]-(best.sectors[i-1]||0)):0;return '<div>S'+(i+1)+'<b>'+lap.toFixed(3)+'</b><span style="color:'+(delta<=0?'#64ffe3':'#ff846b')+'">'+(best?(delta>0?'+':'')+delta.toFixed(3):'—')+'</span></div>'}).join('');
if(pb){best={time:clock,sectors,record};try{localStorage.setItem(key,JSON.stringify(best))}catch{$('storage').textContent='Bestzeit nur für diese Sitzung gespeichert.'}}
$('result').hidden=false;beep(470,.66,.08,945)}
function start(){if(!$("routes").hidden)return;bank=follow=0;distanceBack=8.12;sound();$('hud').hidden=false;$('storage').textContent='';reset();state='count';$('menu').hidden=true;acc=0;last=performance.now();beep(510,.17,.07)}
function pause(){if(state==='paused'){state=prior;$('pause').hidden=true;last=performance.now()}else if(['race','count'].includes(state)){prior=state;state='paused';$('pause').hidden=false}}
function home(){reset();state='menu';$('menu').hidden=false;$('hud').hidden=true}
function toggle(){muted=!muted;$('sound').textContent='EFFEKTE '+(muted?'AUS':'AN')}
onkeydown=e=>{
if(!$('routes').hidden){
 if(e.code==='Escape')closeTracks();
 if(e.code==='Digit1'||e.code==='Digit2')chooseTrack(e.code==='Digit2'?1:0);
 return
}
if(state==='menu'&&e.code==='KeyM'){listTracks();return}
if(state==='menu'&&e.code==='Enter'&&document.activeElement?.id==='chooseMap')return;
if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();keys[e.code]=true;if(e.repeat)return;

if(e.code==='Enter'&&['menu','finish'].includes(state)){e.preventDefault();start()}
else if(e.code==='Escape'||(e.code==='Enter'&&state==='paused'))pause();
};
onkeyup=e=>keys[e.code]=false;
onblur=()=>{Object.keys(keys).forEach(k=>keys[k]=false);if(['race','count'].includes(state))pause()};
for(let b of document.querySelectorAll('button'))b.onclick=()=>{b.blur();({home,start,pause,toggle,toggleResolution,listTracks,closeTracks,coral:()=>chooseTrack(0),summit:()=>chooseTrack(1)})[b.dataset.do]()};
for(let b of document.querySelectorAll('[data-key]')){
b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true};b.onlostpointercapture=()=>keys[b.dataset.key]=false}
let map=$('map').getContext('2d');map.scale(2,2);
function label(element,value){
 const text=String(value);if(element.textContent!==text)element.textContent=text
}
function drawMap(){
 if(state==='race'&&map.tick<=ticks&&ticks-map.tick<5)return;
 map.tick=ticks;
 map.clearRect(0,0,200,220);
function trace(l,c,w){
 let line=l===L?courses[active].outline:null;
 if(!line){
  line=new Path2D();
  for(let i=0;i<l;i+=6){let p=path[i];line.lineTo(mx+p.x*scale,mz+p.z*scale)}
  if(l===L)courses[active].outline=line
 }
 map.strokeStyle=c;map.lineWidth=w;map.stroke(line)
}
map.lineJoin='round';map.lineCap='round';trace(L,'#090822cb',9);trace(L,'#f2ebffde',3.65);trace(min(L,d),'#ff6935',4.2);
function dot(d,c,r){let p=pt(Math.floor(d));map.beginPath();map.arc(mx+p.x*scale,mz+p.z*scale,r,0,pi*2);map.fillStyle=c;map.fill();map.lineWidth=1.5;map.strokeStyle='#17122d';map.stroke()}
dot(0,'#fff',5);bots.forEach(b=>dot(min(L,b.d),'#5bfcff',3.3));dot(d,'#ff641c',6)}
function updateUI(){
label($('pb'),time(best?.time));label($('best'),time(best?.time));
label($('ghost'),best?'BESTZEIT-GEIST':'');
if(state==='menu')return;
$('driftProgress').hidden=!(driftTicks||kickTicks);
$('driftBar').style.width=(kickTicks?kickTicks/66:driftTicks/driftGoal)*100+'%';
$('heroPanel').classList.toggle('active',cutIn>0&&state==='race');$('angle').style.color=kickTicks?'#ffcd66':'#67ffeb';
label($('angle'),kickTicks?'DRIFT-BOOST':abs(driftAngle)>.11?'DRIFT  '+Math.round(abs(driftAngle)*180/pi)+'°':'');
label($('timer'),time(max(clock,0)));label($('rank'),rank);
label($('sector'),'SEKTOR 0'+min(5,sectors.length+1)+' / 05');
label($('speed'),Math.round(v*3.6));
label($('pct'),Math.round(charge*100)+'%');
$('rpm').style.width=100*v/88+'%';$('fuel').style.width=100*charge+'%';
$('fuel').style.background=boost?'white':'#50faff';
$('distance').style.width=100*min(1,d/L)+'%';
label($('count'),state==='count'?Math.ceil(-clock):state==='race'&&clock<.72?'LOS!':'');
$('toast').style.opacity=alertTime>0?1:0;
$('damage').style.opacity=clamp(hit*1.6,0,1);

let worst=0;
for(let i=12;i<max(45,v*2.35);i+=4){let k=data[wrap(Math.floor(d+i))].k;if(abs(worst)>.011&&worst*k<0)break;if(abs(k)>abs(worst))worst=k}
let speed=Math.round(sqrt((22+min(1,abs(driftAngle)/.44)*20)/abs(worst))*3.6/5)*5;
label($('warning'),abs(worst)>.009&&v*3.6>speed-24?(worst>0?'RECHTS  ❯❯  ':'❮❮  LINKS  ')+speed+' km/h':'');
$('warning').style.color=v*3.6>speed?'#ff8b49':'white';drawMap()
}
const tracks=[];
for(let side of [-1,1]){
 let geo=new T.BufferGeometry(),pts=new Float32Array(2*3*62);
 geo.setAttribute('position',new T.BufferAttribute(pts,3));geo.setIndex(new T.BufferAttribute(new Uint16Array(372),1));
 let obj=mesh(geo,new T.MeshBasicMaterial({color:0x090716,side:T.DoubleSide,transparent:true,opacity:.56,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 obj.frustumCulled=false;tracks.push({side,geo,pts})
}
function marks(){
 if(skids.length<2){for(const {geo} of tracks)geo.setDrawRange(0,0);return}
 for(let {side,geo,pts} of tracks){
 let ix=geo.index.array,count=0;
 for(let i=0;i<skids.length;i++){
 let skid=skids[i],f=skid.pose,spread=.116*clamp((120-ticks+skid.ticks)/45,0,1);
 for(let a=0;a<2;a++)pts.set(xyz(f,side*.95+(a===0?-spread:spread),.054,1.4),i*6+a*3);
 if(i>0&&skid.ticks-skids[i-1].ticks<=3){let j=2*i;ix[count++]=j-2;ix[count++]=j-1;ix[count++]=j;ix[count++]=j-1;ix[count++]=j+1;ix[count++]=j}
 }
 geo.index.needsUpdate=true;geo.setDrawRange(0,count);geo.attributes.position.needsUpdate=true
 }}
let bank=0,follow=0,look=0,distanceBack=8.3,lastHeading=0;
// Integrate a moving heading instead of treating the whole frame as a jump to its end.
function chaseHeading(target,dt){
 if(state!=='race'){lastHeading=target;return}
 const k=9*dt;
 if(k<=0)return;
 const gain=1-exp(-k),delta=diff(target-lastHeading);
 cam+=diff(lastHeading-cam)*gain+delta*(1-gain/k);
 lastHeading=target
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let push=0,jetPower=0,impulse=0,wasBoost=false,previousV=0,previousTick=0;
function motion(dt){
 if(state==='race'){
  if(ticks>previousTick){
   const accel=(v-previousV)/((ticks-previousTick)*step);
   push+=(clamp(accel/17,-1,1)-push)*(1-exp(-(ticks-previousTick)*step*9));
   previousV=v;previousTick=ticks
  }
  if(boost&&!wasBoost)impulse=1;
  wasBoost=boost;
  impulse*=exp(-dt*5);
  jetPower+=((boost?1:0)-jetPower)*(1-exp(-dt*(boost?25:16)));
 }
 const speed=clamp((v-30)/42,0,1);
 const intensity=reduced.matches?0:speed*speed*.34+jetPower*.61+impulse*.36;
 rush.visible=intensity>.01;
 const u=rush.material.uniforms;
 u.strength.value=intensity;u.phase.value=clock;u.turn.value=steer*.09+driftAngle*.19
}
// Small moving wedges at the periphery, with no full-screen postprocessing.
const rush=(()=>{
 const g=new T.BufferGeometry(),p=[];
 for(let i=0;i<72;i++)p.push(i,0,-1,i,0,1,i,1,0);
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const m=mesh(g,new T.ShaderMaterial({
  uniforms:{phase:{value:0},strength:{value:0},turn:{value:0}},
  transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,depthTest:false,depthWrite:false,
  vertexShader:`
  uniform float phase,strength,turn;
  varying float opacity;
  void main(){
   float id=position.x,seed=fract(id*.618034);
   float age=fract(seed+phase*(1.9+fract(id*.271)*1.5));
   float angle=id*2.39996;
   vec2 dir=vec2(cos(angle),sin(angle));
   float r=(.69+age*.61+position.y*(.11+.31*strength))/max(abs(dir.x),abs(dir.y));
   vec2 p=vec2(turn,.16)*(1.-r)+r*dir+vec2(dir.y,-dir.x)*position.z*(.0009+seed*.002);
   gl_Position=vec4(p,0.,1.);
   opacity=strength*sin(age*3.14159)*(1.-position.y)*(.24+.54*seed);
  }`,
  fragmentShader:'varying float opacity; void main(){gl_FragColor=vec4(.53,.91,1.,opacity);}'
 }));
 m.frustumCulled=false;m.renderOrder=99;return m
})();

// Drift smoke is one dynamic batch. Each quad stays camera-facing.
const smoke=(()=>{
 const g=new T.BufferGeometry(),indices=[],corners=[];
 for(let i=0;i<128;i+=4){
  indices.push(i,i+1,i+2,i,i+2,i+3);
  corners.push(-1,-1,1,-1,1,1,-1,1)
 }
 g.setIndex(indices);g.setAttribute('uv',new T.Float32BufferAttribute(corners,2));
 for(const [name,n] of [['position',3],['sizeAlpha',2]])
  g.setAttribute(name,new T.BufferAttribute(new Float32Array(128*n),n).setUsage(T.DynamicDrawUsage));
 const m=mesh(g,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`attribute vec2 sizeAlpha; varying vec2 offset; varying float opacity;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);
   p.xy+=uv*vec2(.56,.285)*sizeAlpha.x;
   offset=uv;opacity=sizeAlpha.y;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 offset;varying float opacity;
  void main(){gl_FragColor=vec4(.76,.725,.82,opacity*(1.-smoothstep(0.,1.,dot(offset,offset))));}`
 }));
 m.frustumCulled=false;return m
})();
function effects(){
 const g=smoke.geometry,{position,sizeAlpha}=g.attributes;
 let n=0;
 for(let i=skids.length-1;i>=0&&n<32;i--){
  const skid=skids[i],age=(ticks-skid.ticks)/33;
  if(age>=1)break;
  const f=skid.pose,size=.87+age*4.8,alpha=(1-age)*skid.slip*.265;
  for(let side=-1;side<=1;side+=2){
   const p=xyz(f,side*(.98+age*.64),.25+age*(1.32+.34*sin(skid.ticks)),1.54+age*1.8);
   for(let j=4*n;j<4*n+4;j++){
    position.setXYZ(j,p[0],p[1],p[2]);sizeAlpha.setXY(j,size,alpha)
   }
   n++
  }
 }
 smoke.visible=n>0;
 if(n){position.needsUpdate=sizeAlpha.needsUpdate=true;g.setDrawRange(0,n*6)}
}

// Interpolate the last two 120 Hz physics poses for uneven display intervals.
const previous={};
function rememberPose(){
 previous.v=v;previous.d=d;previous.x=x;previous.steer=steer;previous.yaw=yaw;previous.driftAngle=driftAngle;
 for(const b of bots){b.lastD=b.d;b.lastX=b.x}
}
function render(dt,t){
 const a=state==='race'&&previous.valid?clamp(acc/step,0,1):1;
 drawScene(dt,t,a,a===1?v:mix(previous.v,v,a),a===1?d:mix(previous.d,d,a),a===1?x:mix(previous.x,x,a),
  a===1?steer:mix(previous.steer,steer,a),a===1?yaw:mix(previous.yaw,yaw,a),
  a===1?driftAngle:mix(previous.driftAngle,driftAngle,a))
}
function drawScene(dt,t,blend,v,d,x,steer,yaw,driftAngle){
motion(dt);effects();marks();
let menu=state==='menu',s=menu?88:d,y=menu?0:x,f=frame(s,y);

place(player,s,y,menu?0:yaw*.69+steer*.055+driftAngle,steer*.043,boost,brake);
player.body.rotation.x=push*.014;
bots.forEach((b,i)=>{b.o.visible=b.d<=L+140;place(b.o,menu?s+b.d+12:blend===1?b.d:mix(b.lastD,b.d,blend),blend===1?b.x:mix(b.lastX,b.x,blend),(b.yaw||0)+(b.slip||0),.09*(b.slip||0),b.kick>0&&!b.braking,b.braking);
let gap=b.d-s;
let fade=menu?0:clamp((gap<0?9:6.4)-abs(gap),0,2)/2*clamp((2.27-abs(b.x-y))/1.15,0,1);
passThrough(b.o,fade)
});
echo.visible=!!(best&&showGhost&&!menu&&ticks>20&&clock<best.time);
if(echo.visible){let a=best.record,i=Math.floor(ticks/6)*3,g=j=>mix(a[i+j],a[i+3+j]??a[i+j],ticks%6/6);
echo.visible=g(0)-d>4.5||(g(0)>d-2&&abs(g(1)-x)>2.7);place(echo,g(0),g(1),g(2))}
let heading=f.a+(menu?0:yaw*.69+steer*.055+driftAngle);
surface.uniforms.carPos.value.copy(f.p);surface.uniforms.heading.value.set(sin(heading),-cos(heading));
surface.uniforms.power.value=jetPower;surface.uniforms.rear.value=brake?1:0;
let moving=state==='race',ease=moving?1-exp(-dt*5.7):state==='paused'||state==='finish'?0:1;
const feel=reduced.matches?0:1,pace=min(v/72,1);
// Look through the turn independently of the chase camera's position.
const bendAhead=diff(frame(s+min(26,v*.435)).a-f.a);
const corner=clamp(bendAhead*1.65,-1,1)*feel;
const aimAhead=feel*clamp(corner*.056+steer*pace*.024+driftAngle*.032,-.085,.085);
look+=(aimAhead-look)*(moving?1-exp(-dt*7.5):ease);
bank+=((.016*steer+.032*driftAngle+feel*(.018*steer+.013*driftAngle)+corner*.021)*pace-bank)*ease;
follow+=(clamp(driftAngle*(2.35+feel*.38)+yaw*.85+feel*steer*.37*pace+corner*.26,-1.8,1.8)-follow)*ease;
distanceBack+=(7.82+pace*.42+abs(driftAngle)*1.78+feel*push*.26-distanceBack)*ease;
let dir=f.a+bendAhead*.34+yaw*.13+driftAngle*.066;
chaseHeading(dir,dt);
let a=menu?f.a+.31+.043*sin(t*.4):cam,back=menu?8.96:distanceBack,height=menu?1.95:3.52+abs(follow)*.32-feel*pace*.26;
if(camera.aspect<1.24)back*=min(1.62,1.24/camera.aspect);
camera.position.copy(f.p).add(new V(-sin(a)*back,height-back*f.g,cos(a)*back));
if(!menu)camera.position.add(new V(-cos(a)*follow,0,-sin(a)*follow));
camera.position.y+=hit>0?hit*.09*sin(t*54):0;
let pitch=menu?-.04+f.g:f.g-.164;
if(alpine){
 let ahead=frame(s+min(28,14+v*.25),y);
 let grade=(ahead.p.y-f.p.y)/min(28,14+v*.25);
 let aim=Math.atan(mix(f.g,grade,.46));
 pitch=aim-(menu?.065:.175);
 camera.position.y+=(sqrt(f.tilt*f.tilt+.0004)-.02)*2.1;
}
camera.rotation.set(pitch,-a-(menu?0:follow*.074+look*min(1,camera.aspect)),menu?0:-bank+f.tilt*.46,'YXZ');
// Keep ignition on the exhaust and speed lines, with only a gentle change in perspective.
const targetFov=menu?54:58.5+pace*10.4+feel*(push*1.6+jetPower*2.2);
camera.fov=mix(camera.fov,targetFov+(camera.aspect<1?14:0),menu?1:1-exp(-dt*(jetPower>.01?6:8)));
camera.updateProjectionMatrix();sky.position.copy(camera.position);
updateUI();
if(ac){skidBus.gain.setTargetAtTime(!muted&&state==="race"?min(.086,abs(driftAngle)*.17):0,ac.currentTime,.045);skidFilter.frequency.setTargetAtTime(660+v*11+abs(driftAngle)*390,ac.currentTime,.05);engine.frequency.setTargetAtTime(39+(v%19)*3.1+v*.93,ac.currentTime,.065);gain.gain.setTargetAtTime(!muted&&['race','count'].includes(state)?boost?.065:.035:0,ac.currentTime,.04)}
camera.updateMatrixWorld();
frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
for(const part of worlds[active].group.blocks)part.visible=frustum.intersectsBox(part.geometry.boundingBox);
renderer.render(scene,camera)
}

function prepareCourse(world){
 if(world.ready)return;
 world.ready=true;
 // Upload off-camera signs during track selection instead of on first approach.
 world.group.traverse(o=>{
  const map=o.material?.map;
  if(map?.image?.width)renderer.initTexture(map)
 });
 if(!rivals[0].pass){
  for(const car of rivals)passThrough(car,.5);
  renderer.compile(scene,camera);
  for(const car of rivals)passThrough(car,0)
 }
 renderer.compile(scene,camera)
}
function trackLength(c){return (c.length/1000).toFixed(2).replace('.',',')+' KM'}
function recordFor(c){try{return JSON.parse(localStorage.getItem(c.key))}catch{return null}}
function chooseTrack(id){
 if(state!=='menu')return;
 applyCourse(id);
 let c=courses[id];
 if(!worlds[id])worlds[id]=buildCourse();
 for(let i=0;i<worlds.length;i++)if(worlds[i])worlds[i].group.visible=i===id;
 surface=worlds[id].surface;sky.material.uniforms.day.value=id;
 scene.fog.color.setHex(id?0xa9d7f0:0xc97db6);
 scene.fog.density=id?.0021:.00283;
 prepareCourse(worlds[id]);
 best=recordFor(c);
 $('routeName').textContent=c.name.toUpperCase()+'   /   '+trackLength(c);
 $('courseTitle').textContent=c.name.toUpperCase()+'  ·  EXPERT   /   '+trackLength(c);
 $('routes').hidden=true;
 $('menu').hidden=false;
 document.title='Nightshift — '+c.name;
 try{localStorage.setItem('nightshift.selectedCourse',String(id))}catch{}
 reset()
}
function listTracks(){
 if(state!=='menu')return;
 $('routes').hidden=false;$('menu').hidden=true;
 for(let [i,c] of courses.entries()){
 let button=$('course'+i),accent=i?'#61f6ff':'#ff8457';
 button.setAttribute('aria-pressed',String(i===active));
 let line='',profile='';
 for(let j=0;j<c.L;j+=5){
 let p=c.path[j];line+=(j?'L':'M')+(c.mx+c.scale*p.x).toFixed(1)+' '+(c.mz+c.scale*p.z).toFixed(1);
 profile+=(j?'L':'M')+(260*j/c.L).toFixed(1)+' '+(43-(p.y-c.bounds[4])*.31).toFixed(1)
 }
 let pb=recordFor(c);
 button.innerHTML='<small>0'+(i+1)+' &nbsp; / &nbsp; '+trackLength(c)+'</small><strong>'+c.name+'</strong><svg viewBox="0 0 200 220"><path d="'+line+'Z" fill="none" stroke="'+accent+'" stroke-width="5"/><circle cx="'+(c.mx+c.scale*c.path[0].x)+'" cy="'+(c.mz+c.scale*c.path[0].z)+'" r="6.5" fill="white" stroke="#151734" stroke-width="2"/></svg><div>'+(i?'Bergpass · Überführung':'Küste · Stadtkurs')+'</div><svg class="profile" viewBox="0 0 260 48"><path d="'+profile+'L260 48H0Z" fill="'+accent+'33"/><path d="'+profile+'" fill="none" stroke="'+accent+'" stroke-width="2"/></svg><div>'+Math.round(c.bounds[5]-c.bounds[4])+' m Höhenunterschied</div><small>BESTZEIT &nbsp; '+time(pb?.time)+'</small>';
 }
}
function closeTracks(){$('routes').hidden=true;$('menu').hidden=false}
let savedCourse=0;try{savedCourse=localStorage.getItem('nightshift.selectedCourse')==='1'?1:0}catch{}

chooseTrack(savedCourse);
let last=performance.now(),acc=0;
function loop(now){
 requestAnimationFrame(loop);
 readPad();
 const idle=state==='paused'||state==='finish'||!$('routes').hidden;
 if(idle&&frozen){last=now;return}
 frozen=idle;
 const dt=clamp((now-last)/1000,0,.25);last=now;
 if(state==='race'||state==='count'){
  acc+=dt;
  while(acc>=step){
   if(acc<step*2){rememberPose();previous.valid=true}
   simulate();acc-=step
  }
 }
 render(dt,now/1000)
}
reset();requestAnimationFrame(loop);

