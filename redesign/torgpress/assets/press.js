import * as THREE from './vendor/three.module.min.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const frame=document.querySelector('.press-frame');
let canvas=document.getElementById('press');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-5,5,3,-3,.1,80);
const stand=new THREE.Group(), traveling=new THREE.Group(), platen=new THREE.Group(), offcuts=new THREE.Group();
scene.add(stand,traveling,platen,offcuts);
let renderer=null, context=null;
try {
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
} catch {
  const replacement=canvas.cloneNode(false);
  canvas.replaceWith(replacement);canvas=replacement;
  context=canvas.getContext('2d');
}
const paints={};
function paint(name,color,metal=.04,roughness=.55,opacity=1) {
  paints[name]=new THREE.MeshStandardMaterial({color,metalness:metal,roughness,transparent:opacity<1,opacity,depthWrite:opacity===1});
  return paints[name];
}
paint('enamel',0xe1e6e2);paint('porcelain',0xf6f7ee);paint('side',0xb0bec0);paint('edge',0x778b91,.25);
paint('housing',0x36494e,.16);paint('rubber',0x19292d);paint('belt',0x213a41);paint('steel',0xa2b7bd,.43,.34);
paint('chrome',0xd3e2df,.44,.25);paint('blue',0x00729a,.1);paint('bronze',0xae723a,.1);
paint('paper',0xdfae69);paint('edgePaper',0xc49559);paint('fresh',0xf2c47c);
paint('signal',0xc1464e,.1);paint('green',0x75cb93);paint('amber',0xffb842);paint('lcd',0x346a79);
paint('glass',0x68a0ac,.15,.18,.23);
const cube=new THREE.BoxGeometry(1,1,1);
function mesh(geometry,mat,parent=stand){
  const object=new THREE.Mesh(geometry,typeof mat==='string'?paints[mat]:mat);parent.add(object);return object;
}
function box(x,y,z,w,h,d,mat,parent=stand){
  const obj=mesh(cube,mat,parent);obj.position.set(x,y,z);obj.scale.set(w,h,d);return obj;
}
function casing(x,y,z,w,h,d,mat,parent=stand) {
  const shape=new THREE.Shape(),c=Math.min(.1,h*.2),l=-w/2,r=w/2,b=-h/2,t=h/2;
  shape.moveTo(l+c,b);shape.lineTo(r-c,b);shape.lineTo(r,b+c);shape.lineTo(r,t-c);shape.lineTo(r-c,t);shape.lineTo(l+c,t);shape.lineTo(l,t-c);shape.lineTo(l,b+c);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:1,curveSegments:1});
  geo.translate(0,0,-d/2);const obj=mesh(geo,mat,parent);obj.position.set(x,y,z);return obj;
}
function rod(ax,ay,az,bx,by,bz,r,mat,parent=stand,segments=10) {
  const a=new THREE.Vector3(ax,ay,az),b=new THREE.Vector3(bx,by,bz),v=b.clone().sub(a);
  const obj=mesh(new THREE.CylinderGeometry(r,r,v.length(),segments),mat,parent);
  obj.position.copy(a).lerp(b,.5);obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return obj;
}
function decal(text,x,y,z,w,h,color,background='',rotationY=0){
  const surface=document.createElement('canvas');surface.width=512;surface.height=96;
  const c=surface.getContext('2d');
  if(background){c.fillStyle=background;c.fillRect(0,0,512,96);}
  c.fillStyle=color;c.font='bold 71px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,52,500);
  const texture=new THREE.CanvasTexture(surface);texture.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const label=mesh(new THREE.PlaneGeometry(w,h),mat);label.position.set(x,y,z);label.rotation.y=rotationY;label.userData.label={text,color,background};return label;
}
const hemi=new THREE.HemisphereLight(0xe6f4fc,0x4c636b,1.85);
const key=new THREE.DirectionalLight(0xfff2dd,3.2);key.position.set(-4,9,7);
const rim=new THREE.DirectionalLight(0xc6f3ff,2.0);rim.position.set(2,4,-6);
const fill=new THREE.DirectionalLight(0xd8e9f3,.7);fill.position.set(6,2,1);
scene.add(hemi,key,rim,fill);

// Foundation, sheet feeder and independent delivery table.
for (const x of [-3.91,-2.75,-1.75,-.2,1.42,2.88,3.86]){
  for (const z of [-.82,.82]){
    box(x,.1,z,.38,.16,.36,'rubber');rod(x,.1,z,x,.52,z,.07,'steel');
  }
}
casing(.38,.43,0,6.72,.48,2.0,'housing');
box(.38,.69,0,6.8,.13,2.03,'edge');box(.38,.78,0,6.72,.12,2.0,'rubber');
for(const x of [-1.9,-.12,1.59,2.85]){
  box(x,.84,.968,.025,.22,.032,'steel');
  box(x,.53,1.004,.42,.12,.028,'rubber');
}
box(-3.48,.52,0,2.38,.16,1.96,'housing');box(-3.5,.69,0,2.29,.13,1.86,'steel');
box(-3.5,.81,0,2.06,.11,1.68,'bronze');
for(let i=0;i<13;i++) box(-3.53,.89+i*.031,0,2-.009*Math.sin(i),.027,1.57,'edgePaper');
box(-3.53,1.294,0,2.03,.022,1.59,'paper');
for(const z of [-.91,.91]) {
  box(-4.36,1.1,z,.11,.9,.09,'edge');
  box(-3.2,.91,z,1.5,.13,.1,'steel');
}
for(const z of [-.89,.89]) {
  box(-2.73,1.49,z,.15,1.61,.16,'side');
  box(-2.71,2.38,z,.25,.23,.26,'blue');
}
rod(-2.72,2.31,-1.01,-2.72,2.31,1.01,.07,'chrome');
for(const z of [-.57,0,.57]) {
  box(-3.13,2.26,z,.93,.13,.12,'steel');rod(-3.52,2.25,z,-3.52,1.66,z,.042,'steel');
  rod(-3.52,1.66,z,-3.52,1.58,z,.088,'rubber');
}
for(const x of [-2.59,-2.28,-1.98,-1.68,-1.36,-1.04,-.72,-.4,-.08,.24,.56,.88,1.2,1.52,1.84,2.16,2.48,2.8,3.12,3.44,3.75]){
  rod(x,1.27,-.92,x,1.27,.92,.087,'steel',stand,12);
}
box(.38,1.12,0,6.65,.15,1.83,'belt');
for(const z of [-.98,.98])box(.42,1.233,z,6.62,.09,.075,'blue');

// Two separate working chambers, shown in section through the operator windows.
for(const [cx,w] of [[-1.45,2.10],[.58,1.82]]){
  box(cx,.93,-1.0,w,.28,.13,'side');box(cx,1.66,-.93,w,1.55,.17,'enamel');
  casing(cx,2.53,0,w,.55,2.04,'porcelain');
  casing(cx,2.89,-.04,w-.19,.13,1.78,'enamel');
  box(cx,2.22,0,w-.16,.12,1.72,'rubber');
  for(const side of [-1,1]) {
    const x=cx+side*(w/2-.11);
    casing(x,1.61,0,.2,1.68,2.04,'enamel');
    box(x,1.77,1.048,.10,.95,.028,'side');
  }
  box(cx,1.02,.99,w-.21,.43,.12,'enamel');
  box(cx,1.17,1.057,w-.22,.072,.028,'signal');
  box(cx,1.40,1.006,w-.35,.11,.075,'housing');
  box(cx,1.92,.998,w-.35,.61,.026,'glass');
  box(cx,2.238,1.004,w-.36,.048,.055,'rubber');
  for(const dx of [-.37,.37])rod(cx+dx,1.72,-.69,cx+dx,2.25,-.69,.065,'chrome');
}
casing(-1.45,1.80,-.03,1.59,.15,1.47,'housing',platen);
box(-1.45,1.69,-.03,1.46,.071,1.36,'bronze',platen);
for(const x of [-1.99,-1.54,-1.06])box(x,1.634,.02,.018,.05,1.28,'steel',platen);
for(const z of [-.52,-.1,.32,.57])box(-1.45,1.634,z,1.00,.05,.014,'steel',platen);
for(const x of [.16,.5,.85]) {
  rod(x,1.82,-.57,x,2.21,-.57,.044,'chrome');box(x,1.76,0,.05,.06,1.40,'edge');
}
decal('WENHONG',-1.45,2.57,1.05,1.20,.23,'#a62639');
decal('WH-1050',-2.516,2.58,.03,1.17,.26,'#213c48','',-Math.PI/2);
decal('WH-1050',.57,2.57,1.05,.84,.17,'#263840');
for(const x of [-1.98,-1.84,-1.70,1.0,1.13]){
  box(x,2.74,-.02,.044,.04,.77,'edge');
}
// Vent grilles and access fasteners on the removable covers.
for(const cx of [-1.45,.58]){
 for(let i=0;i<8;i++) box(cx-.50+i*.10,2.966,-.30,.045,.010,.36,'edge');
 for(const dx of [-.74,.74]){
  for(const y of [2.36,2.68]) rod(cx+dx,y,1.025,cx+dx,y,1.047,.023,'edge');
 }
}
for(const x of [-1.98,.13,1.18]){
 box(x,1.09,1.059,.126,.084,.012,'amber');
 box(x,1.09,1.068,.060,.012,.008,'rubber');
}
// HMI, pushbuttons, beacon and inspection steps.
box(-.52,1.87,1.12,.44,.78,.15,'housing');
box(-.52,2.01,1.214,.31,.29,.045,'lcd');
for(let i=0;i<3;i++)box(-.54,2.10-i*.065,1.241,.21-i*.035,.012,.008,'green');
for(const [x,y,m] of [[-.6,1.78,'green'],[-.45,1.78,'amber'],[-.52,1.64,'signal']])
 rod(x,y,1.19,x,y,1.255,.048,m);
rod(1.12,2.95,-.55,1.12,3.46,-.55,.034,'chrome');
for(const [i,mat] of ['green','amber','signal'].entries())rod(1.12,3.30+i*.085,-.55,1.12,3.375+i*.085,-.55,.067,mat);
box(-.1,.48,1.35,3.82,.16,.69,'housing');box(-.1,.587,1.35,3.80,.051,.70,'steel');
for(let x=-1.88;x<1.75;x+=.15)box(x,.619,1.34,.018,.017,.62,'edge');
for(let i=0;i<3;i++){
 box(-2.42-i*.145,.42-i*.105,1.35,.40,.10,.70,'housing');
 box(-2.42-i*.145,.475-i*.105,1.35,.39,.026,.71,'steel');
}
for(const x of [-1.98,-.68,.64,1.76]){
  rod(x,.59,1.69,x,1.55,1.69,.024,'chrome');
  for(const y of [.93,1.55]) if(x<1.1)rod(x,y,1.69,x+1.28,y,1.69,.026,'chrome');
}
rod(1.76,1.55,1.69,1.76,1.55,1.01,.025,'chrome');
// Delivery frame, jogging stops and a stack of die-cut blanks.
box(2.81,.91,0,2.83,.24,1.93,'housing');
for(const x of [1.72,3.84]){
  for(const z of [-.95,.95]){box(x,1.68,z,.13,1.43,.13,'side');box(x,2.39,z,.20,.14,.2,'porcelain');}
  rod(x,2.38,-.99,x,2.38,.99,.062,'chrome');
}
for(const z of [-.97,.97]){
 box(2.78,2.36,z,2.12,.09,.12,'steel');
 box(2.78,1.69,z,2.12,.06,.09,'edge');
 box(2.78,1.20,z,2.25,.12,.11,'enamel');
}
box(3.30,.988,0,1.40,.16,1.43,'bronze');
for(let i=0;i<6;i++)box(3.30,1.095+i*.029,0,1.49,.022,1.35,'edgePaper');
for(const x of [3.65,3.95])box(x,1.41,-.6,.055,.37,.08,'steel');
// The blank, crease lines and surrounding waste are individual moving solids.
function flatShape(points,material,y,parent){
 const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
 const geo=new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false});geo.rotateX(-Math.PI/2);
 const obj=mesh(geo,material,parent);obj.position.y=y;return obj;
}
const blank=[[-.83,-.31],[-.68,-.31],[-.68,-.58],[-.40,-.65],[-.27,-.41],[.04,-.41],[.1,-.64],[.41,-.58],[.45,-.31],[.76,-.31],[.84,-.18],[.84,.20],[.72,.30],[.48,.30],[.41,.60],[.10,.65],[.03,.40],[-.27,.40],[-.4,.63],[-.66,.57],[-.68,.30],[-.83,.30]];
const cutShape=flatShape(blank,'fresh',0,traveling);
const creaseGroup=new THREE.Group();traveling.add(creaseGroup);
const uncut=box(0,-.01,0,1.71,.023,1.37,'paper',traveling);
for(const x of [-.40,-.03,.43])for(let z=-.22;z<.25;z+=.12)box(x,.029,z,.011,.006,.065,'bronze',creaseGroup);
for(const z of [-.30,.30])for(let x=-.63;x<.6;x+=.12)box(x,.029,z,.072,.006,.009,'bronze',creaseGroup);
for(const [x,z,w,d] of [[0,-.655,1.72,.085],[0,.655,1.72,.075],[-.82,0,.065,1.27],[.82,0,.065,1.27]])box(x,0,z,w,.018,d,'edgePaper',offcuts);

// A soft contact shadow and floor registration lines keep the sectioned model grounded.
if(renderer) {
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=128;
 const c=shadowCanvas.getContext('2d'),grad=c.createRadialGradient(127,63,2,127,63,108);
 grad.addColorStop(0,'rgba(0,12,19,.80)');grad.addColorStop(.67,'rgba(0,12,19,.43)');grad.addColorStop(1,'rgba(0,12,19,0)');
 c.scale(1,.59);c.fillStyle=grad;c.fillRect(0,0,256,218);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(11,5.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.014,.12);scene.add(shadow);
}
const floorLines=[];
for(let x=-5.6;x<=5.6;x+=.63)floorLines.push(x,0,-2.33,x,0,2.55);
for(let z=-2.33;z<=2.6;z+=.61)floorLines.push(-5.63,0,z,5.22,0,z);
const gridGeo=new THREE.BufferGeometry();gridGeo.setAttribute('position',new THREE.Float32BufferAttribute(floorLines,3));
const grid=new THREE.LineSegments(gridGeo,new THREE.LineBasicMaterial({color:0x659aaa,transparent:true,opacity:.24}));scene.add(grid);
function mergeStatic(){
 const byMaterial=new Map();
 for(const child of [...stand.children]){
  if(child.material.map || child.material.transparent)continue;
  child.updateMatrix();let g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();g.applyMatrix4(child.matrix);
  if(!byMaterial.has(child.material))byMaterial.set(child.material,[]);byMaterial.get(child.material).push(g);stand.remove(child);
 }
 for(const [material,list] of byMaterial){const g=mergeGeometries(list);if(g)stand.add(new THREE.Mesh(g,material));for(const item of list)item.dispose();}
}
if(renderer)mergeStatic();

// The same geometry can be drawn with the 2D canvas when a GPU context is unavailable.
const fallbackMeshes=[];
if(!renderer)scene.traverse(obj=>{
 if(!obj.isMesh)return;
 const g=obj.geometry,idx=g.index,positions=g.attributes.position,verts=[];
 for(let i=0;i<positions.count;i++)verts.push(new THREE.Vector3().fromBufferAttribute(positions,i));
 const faces=[];
 for(let i=0,n=idx?.count??verts.length;i<n;i+=3)faces.push(idx?[idx.getX(i),idx.getX(i+1),idx.getX(i+2)]:[i,i+1,i+2]);
 fallbackMeshes.push({obj,verts,faces});
});
let width=1,height=1,dpr=1;
const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),light=new THREE.Vector3(-.5,1,.55).normalize();
function fallbackDraw(){
 context.setTransform(dpr,0,0,dpr,0,0);context.clearRect(0,0,width,height);
 scene.updateMatrixWorld();camera.updateMatrixWorld();const faces=[];
 function project(v){const p=v.clone().project(camera);return [(p.x+1)*width/2,(1-p.y)*height/2,p.z];}
 context.strokeStyle='rgba(133,182,191,.17)';context.lineWidth=.7;
 for(let i=0;i<floorLines.length;i+=6){const a=project(A.fromArray(floorLines,i)),b=project(B.fromArray(floorLines,i+3));context.beginPath();context.moveTo(a[0],a[1]);context.lineTo(b[0],b[1]);context.stroke();}
 for(const {obj,verts,faces:tris} of fallbackMeshes){
  if(!obj.visible||!obj.parent.visible||obj.material.map)continue;
  const world=verts.map(v=>v.clone().applyMatrix4(obj.matrixWorld)),screen=world.map(project),color=obj.material.color.clone().convertLinearToSRGB();
  for(const [i,j,k] of tris){
   const n=A.subVectors(world[j],world[i]).cross(B.subVectors(world[k],world[i])).normalize();
   if(n.dot(C.subVectors(camera.position,world[i]))<0)continue;
   const shade=.65+.38*Math.max(0,n.dot(light)),a=screen[i],b=screen[j],c=screen[k];
   faces.push({a,b,c,d:(a[2]+b[2]+c[2])/3,fill:'rgba('+[color.r,color.g,color.b].map(ch=>Math.round(Math.min(1,ch*shade)*255)).join(',')+','+obj.material.opacity+')'});
  }
 }
 faces.sort((a,b)=>b.d-a.d);context.lineWidth=.52;
 for(const {a,b,c,fill} of faces){context.fillStyle=context.strokeStyle=fill;context.beginPath();context.moveTo(a[0],a[1]);context.lineTo(b[0],b[1]);context.lineTo(c[0],c[1]);context.closePath();context.fill();context.stroke();}
}
let visible=true,raf=0,last=0,progress=.10,target=.10,angleX=0,angleY=0,mouseX=0,mouseY=0,scroll=0,manual=false;
let started=performance.now(),idleDone=false,scrollDriven=false;
const stages=[...document.querySelectorAll('[data-phase]')],phasePosition=[.10,.38,.92];
function update(t) {
 const dt=Math.min(50,Math.max(1,t-last));last=t;
 if(!media.matches && !manual && !idleDone){
    const cycle=Math.max(0,(t-started-1250)/9800);
    target=.10+.84*Math.min(1,cycle);
    if(cycle>=1)idleDone=true;
 }
 const factor=media.matches?1:1-Math.exp(-dt/115);
 progress+=(target-progress)*factor;angleX+=(mouseX-angleX)*factor;angleY+=(mouseY-angleY)*factor;
 const yaw=-.52+angleX*.23+scroll*.105,elevation=.34+angleY*.085+scroll*.07,dist=17;
 const center=new THREE.Vector3(-.20,1.33,0);
 camera.position.set(center.x+Math.sin(yaw)*Math.cos(elevation)*dist,center.y+Math.sin(elevation)*dist,center.z+Math.cos(yaw)*Math.cos(elevation)*dist);
 camera.lookAt(center);camera.updateMatrixWorld();
 const x=THREE.MathUtils.lerp(-4.15,3.48,progress);
 traveling.position.set(x,1.43+.055*Math.sin(Math.PI*progress),0);
 const close=Math.max(0,1-Math.abs(progress-.4)/.14);
 platen.position.y=-.155*close;
 uncut.visible=progress<.39;cutShape.visible=!uncut.visible;creaseGroup.visible=!uncut.visible;
 offcuts.visible=progress>=.58 && progress<.91;
 offcuts.position.set(.43+Math.max(0,progress-.58)*2,1.425-Math.max(0,progress-.58)*2.3,0);
 const phase=progress<.32?0:progress<.66?1:2;
 if(!manual)stages.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===phase)));
 canvas.dataset.phase=String(phase);canvas.dataset.angle=yaw.toFixed(3);canvas.dataset.sheet=x.toFixed(3);
 if(renderer)renderer.render(scene,camera);else if(context)fallbackDraw();
}
function tick(t){
 raf=0;if(!visible||document.hidden)return;
 const unsettled=Math.abs(target-progress)+Math.abs(mouseX-angleX)+Math.abs(mouseY-angleY)>.001;
 if(t-last>=1000/(renderer?30:18)||!last)update(t);
 if((!media.matches&&!manual&&!idleDone)||unsettled||Math.abs(target-progress)>.001)raf=requestAnimationFrame(tick);
}
function requestDraw(){if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(tick);}}
function size(){
 const r=frame.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
 dpr=Math.min(devicePixelRatio||1,1.7);const aspect=width/height,worldHeight=Math.max(4.95,9.7/aspect);
 camera.left=-worldHeight*aspect/2;camera.right=-camera.left;camera.top=worldHeight/2;camera.bottom=-worldHeight/2;camera.updateProjectionMatrix();
 if(renderer){renderer.setPixelRatio(dpr);renderer.setSize(width,height,false);}else{canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
 update(performance.now());requestDraw();
}
new ResizeObserver(size).observe(frame);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)requestDraw();},{rootMargin:'50px'}).observe(frame);
frame.addEventListener('pointermove',e=>{
 if(!fine.matches||media.matches)return;
 const r=frame.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width*2-1;mouseY=1-(e.clientY-r.top)/r.height*2;requestDraw();
},{passive:true});
frame.addEventListener('pointerleave',()=>{mouseX=mouseY=0;requestDraw();});
for(const [i,button] of stages.entries())button.addEventListener('click',()=>{
 manual=true;target=phasePosition[i];stages.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));requestDraw();
});
addEventListener('scroll',()=>{
 if(!visible||media.matches)return;scroll=Math.min(1,Math.max(0,window.scrollY/Math.max(350,frame.clientHeight)));
 if(scroll>.04)scrollDriven=true;
 if(!manual&&scrollDriven){idleDone=true;target=.10+.84*scroll;}
 requestDraw();
},{passive:true});
media.addEventListener('change',()=>{angleX=angleY=mouseX=mouseY=scroll=0;requestDraw();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestDraw();});
size();
