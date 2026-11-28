import * as T from './vendor/three.module.min.js';

const stage = document.querySelector('.bell-stage');
if (stage) mountBell(stage);

function reliefMaps() {
  const width = 1536, height = 768;
  const relief = document.createElement('canvas');
  relief.width = width;
  relief.height = height;
  const c = relief.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#444';
  c.fillRect(0, 0, width, height);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function line(points, color, weight) {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.beginPath();
    points(c);
    c.stroke();
  }
  function vine(x, y, step, deep) {
    c.save();
    c.translate(x, y);
    for (let side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      line(p => {
        p.moveTo(0, 0);
        p.bezierCurveTo(step * .37, -deep, step * .55, -deep * .33, step * .3, -deep * .1);
        p.bezierCurveTo(step * .12, deep * .05, step * .15, -deep * .48, step * .3, -deep * .4);
      }, '#a4a4a4', 3.5);
      line(p => {
        p.moveTo(2, 1);
        p.quadraticCurveTo(step * .32, deep * .8, step * .47, deep * .17);
        p.quadraticCurveTo(step * .36, deep * .48, step * .25, 0);
      }, '#888', 3);
      c.restore();
    }
    c.beginPath(); c.arc(0, -2, 3.6, 0, Math.PI*2); c.fillStyle='#aaa'; c.fill();
    c.restore();
  }
  for (const [y, count, h] of [[121, 32, 28], [186, 32, 21], [606, 30, 36]]) {
    const step = width / count;
    for (let i=0;i<=count;i++) vine(i*step,y,step,h);
    for (let off of [-h*.85,h*.63]) {
      line(p=>{p.moveTo(0,y+off);p.lineTo(width,y+off);},'#aaa',3);
    }
  }
  for (let j=0;j<4;j++) {
    const x = width*j/4 + width/8;
    c.save();c.translate(x,385);
    for (let scale of [1,.88]) {
      c.save();c.scale(scale,scale);
      line(p=>{
        p.moveTo(0,-111);
        p.bezierCurveTo(-14,-95,-30,-103,-35,-79);
        p.bezierCurveTo(-61,-78,-76,-41,-62,-20);
        p.bezierCurveTo(-83,-10,-84,28,-62,44);
        p.bezierCurveTo(-60,82,-26,92,0,108);
        p.bezierCurveTo(25,92,60,82,62,44);
        p.bezierCurveTo(84,28,83,-10,62,-20);
        p.bezierCurveTo(76,-41,61,-78,35,-79);
        p.bezierCurveTo(30,-103,14,-95,0,-111);p.closePath();
      },'#a0a0a0',4); c.restore();
    }
    line(p=>{p.moveTo(0,-67);p.lineTo(0,54);p.moveTo(-29,-17);p.lineTo(29,-17);p.moveTo(-17,-39);p.lineTo(17,-39);p.moveTo(-17,22);p.lineTo(16,37);},'#b1b1b1',8);
    line(p=>{p.moveTo(-23,62);p.quadraticCurveTo(0,42,23,62);},'#888',4);
    for(let i=0;i<40;i++){
      let theta=i*Math.PI/20;
      c.beginPath();c.ellipse(78*Math.cos(theta),116*Math.sin(theta),2.1,3.5,theta,0,Math.PI*2);c.fillStyle='#939393';c.fill();
    }
    c.restore();
    c.save();c.translate(x+width/8,387);
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);line(p=>{p.moveTo(0,-8);p.quadraticCurveTo(-8,-25,0,-44);p.quadraticCurveTo(8,-25,0,-8)},'#888',3)}
    c.restore();
  }
  for (let i=0;i<110;i++) {
    let x=i*width/110;
    c.fillStyle='#aaa'; c.beginPath();c.ellipse(x,558,3,4,0,0,7);c.fill();
  }
  const src=c.getImageData(0,0,width,height);
  const color=document.createElement('canvas');color.width=width;color.height=height;
  const cc=color.getContext('2d');const out=cc.createImageData(width,height);
  let seed=731;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4;
    const v=src.data[i];
    const slope=(src.data[(y*width+(x+1)%width)*4]-v)*.19+
      (src.data[(Math.min(height-1,y+1)*width+x)*4]-v)*.23;
    const grain=(rand()-.5)*18+3*Math.sin(x*.016+4*Math.sin(y*.048))+2.5*Math.sin(x*.061+y*.034);
    const tone=(v-68)*.32+grain+slope*1.65;
    out.data[i]=166+tone;out.data[i+1]=131+tone;out.data[i+2]=89+tone*.84;out.data[i+3]=255;
    const bump=Math.max(0,Math.min(255,v+grain*.7));
    src.data[i]=src.data[i+1]=src.data[i+2]=bump;
  }
  c.putImageData(src,0,0);cc.putImageData(out,0,0);
  const map=new T.CanvasTexture(color),bumpMap=new T.CanvasTexture(relief);
  map.wrapS=bumpMap.wrapS=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  return {map,bumpMap};
}

function studioLight(renderer) {
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const ctx=c.getContext('2d'),d=ctx.createImageData(c.width,c.height);
  // Softboxes reflected in the metal give the curved surface readable depth.
  const panels=[[.18,.42,.085,.34,1.0],[.47,.30,.06,.23,.97],[.69,.5,.11,.3,.5],[.91,.32,.035,.38,.9],[.68,.01,.26,.13,.7]];
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    let level=.065+(1-y/c.height)*.10;
    const u=x/c.width,v=y/c.height;
    for(const [cx,cy,w,h,k] of panels){
      const dx=Math.min(Math.abs(cx-u),1-Math.abs(cx-u))/w,dy=Math.abs(cy-v)/h;
      level+=k*Math.exp(-Math.pow(dx,4)-Math.pow(dy,4));
    }
    const i=(y*c.width+x)*4;
    d.data[i]=Math.min(255,level*260);d.data[i+1]=Math.min(255,level*249);d.data[i+2]=Math.min(255,level*232);d.data[i+3]=255;
  }
  ctx.putImageData(d,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;
  const gen=new T.PMREMGenerator(renderer);const env=gen.fromEquirectangular(tex);tex.dispose();gen.dispose();return env;
}

function mountBell(host) {
  let renderer;
  const canvas=document.createElement('canvas');
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!context)return;
    renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'});
  }catch{return;}
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;
  const scene=new T.Scene(),env=studioLight(renderer);
  scene.environment=env.texture;
  const camera=new T.OrthographicCamera(-1.5,1.5,1.5,-1.5,.05,20);
  camera.position.set(0,-.64,5.1);camera.lookAt(0,.03,0);
  const model=new T.Group();scene.add(model);
  const {map,bumpMap}=reliefMaps();
  const outer=new T.MeshStandardMaterial({color:0xffffff,map,bumpMap,bumpScale:.029,metalness:.86,roughness:.34,envMapIntensity:1.12});
  const trim=new T.MeshStandardMaterial({color:0xb48e5e,metalness:.88,roughness:.28});
  const dark=new T.MeshStandardMaterial({color:0x61503a,metalness:.7,roughness:.54,side:T.DoubleSide});
  function lathe(profile,material,parent=model,texture=false) {
    const geom=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),144);
    if(texture){
      const uv=geom.attributes.uv,pos=geom.attributes.position;
      for(let i=0;i<uv.count;i++)uv.setY(i,(pos.getY(i)+.85)/1.62);
    }
    const m=new T.Mesh(geom,material);parent.add(m);return m;
  }
  const profile=[[1.02,-.85],[1.045,-.835],[1.052,-.81],[1.047,-.785],[1.025,-.766],[1.011,-.746],[.994,-.736],[.99,-.72],[.969,-.707],[.959,-.688],[.914,-.65],[.865,-.598],[.79,-.50],[.729,-.39],[.667,-.24],[.608,-.05],[.559,.14],[.525,.325],[.508,.461],[.5,.506],[.481,.552],[.456,.585],[.405,.61],[.34,.64],[.29,.666],[.225,.685],[.21,.705],[.21,.727],[.174,.748],[.01,.749]];
  lathe(profile,outer,model,true);
  lathe([[.025,.61],[.22,.60],[.38,.53],[.44,.39],[.47,.1],[.54,-.16],[.62,-.39],[.75,-.65],[.902,-.795],[.969,-.833],[1.02,-.85]],dark);
  function radius(y){
    for(let i=1;i<profile.length;i++){
      const [b,by]=profile[i],[a,ay]=profile[i-1];
      if(by>=y)return a+(b-a)*(y-ay)/(by-ay);
    }
    return .2;
  }
  for(const [y,r] of [[-.803,.016],[-.731,.012],[-.676,.013],[-.54,.009],[-.514,.008],[.28,.009],[.31,.009],[.419,.015],[.45,.008],[.534,.009],[.599,.008],[.678,.014]]){
    const ring=new T.Mesh(new T.TorusGeometry(radius(y),r,9,144),trim);ring.rotation.x=Math.PI/2;ring.position.y=y;model.add(ring);
  }
  function loop(points,r,material){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));model.add(new T.Mesh(new T.TubeGeometry(path,34,r,9,false),material));}
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3;
    const pts=[[.22,.681],[.266,.783],[.267,.88],[.227,.96],[.159,.978],[.093,.915],[.041,.751]].map(([r,y])=>[r*Math.cos(angle),y,r*Math.sin(angle)]);
    loop(pts,.034,trim);
  }
  loop([[-.113,.72,0],[-.13,.97,0],[-.085,1.1,0],[0,1.134,0],[.085,1.1,0],[.13,.97,0],[.113,.72,0]],.04,trim);
  // Cast relief follows the conical wall, including the changing radius at the shoulder.
  const carving=new T.MeshStandardMaterial({color:0xc4a272,metalness:.92,roughness:.37});
  const edging=new T.MeshStandardMaterial({color:0x68503c,metalness:.64,roughness:.49});
  function onWall(angle,offset,y,lift){
    const r=radius(y)+lift,a=angle+offset;
    return new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
  }
  function emboss(angle,coords,width,material,closed=false,lift=.012){
    const curve=new T.CatmullRomCurve3(coords.map(([u,y])=>onWall(angle,u,y,lift)),closed,'catmullrom',.36);
    const geo=new T.TubeGeometry(curve,Math.max(14,coords.length*3),width,7,closed);
    model.add(new T.Mesh(geo,material));
  }
  const outline=[[0,.172],[-.088,.115],[-.158,.099],[-.183,.027],[-.238,-.015],[-.215,-.105],[-.225,-.177],[-.164,-.244],[-.075,-.268],[0,-.306],[.075,-.268],[.164,-.244],[.225,-.177],[.215,-.105],[.238,-.015],[.183,.027],[.158,.099],[.088,.115]];
  for(let station=0;station<4;station++){
    const angle=-.61+station*Math.PI/2;
    emboss(angle,outline,.013,edging,true,.01);
    emboss(angle,outline,.0075,carving,true,.025);
    emboss(angle,outline.map(([x,y])=>[x*.84,(y+.068)*.84-.068]),.0068,carving,true,.011);
    for(const [points,size] of [[[[0,.075],[0,-.00],[0,-.11],[0,-.216]],.012],[[[-.098,-.042],[0,-.042],[.098,-.042]],.012],[[[-.06,.019],[0,.019],[.06,.019]],.009],[[[-.069,-.136],[0,-.153],[.069,-.17]],.008]]){
      emboss(angle,points,size,carving,false,.023);
    }
  }

  const clapper=new T.Group();model.add(clapper);
  lathe([[.013,-1.095],[.031,-1.088],[.04,-1.062],[.034,-1.028],[.055,-1.006],[.083,-.971],[.088,-.928],[.077,-.893],[.038,-.86],[.018,-.805],[.018,.40],[0,.42]],dark,clapper);
  const sun=new T.DirectionalLight(0xffead1,2.2);sun.position.set(-3,3.4,4);scene.add(sun);
  const rim=new T.DirectionalLight(0xffddb6,2.1);rim.position.set(3,1,-2);scene.add(rim);
  scene.add(new T.HemisphereLight(0xffe6ca,0x463026,.84));
  host.append(canvas);
  let visible=true,frame=0,px=0,py=0,turn=.61,tilt=-.08,progress=0,kick=0,last=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(now) {
    frame=0;
    if(!visible||document.hidden)return;
    const t=reduce.matches?1:Math.min(1,(now-(last||now-16))*.012);last=now;
    const target=.61+(reduce.matches?0:px*.58+progress*.47);
    const pitch=-.08+(reduce.matches?0:py*.115+progress*.19);
    turn+=(target-turn)*t;tilt+=(pitch-tilt)*t;
    const swing=reduce.matches?0:kick*Math.sin(now*.009);
    model.rotation.set(tilt,turn,-.112+(reduce.matches?0:px*.038+swing*.09));
    clapper.rotation.z=swing*.19;renderer.render(scene,camera);
    host.classList.add('rendered');kick*=.93;
    if(Math.abs(target-turn)+Math.abs(pitch-tilt)+kick>.001)request();
  }
  function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}
  new ResizeObserver(()=>{
    const {width,height}=host.getBoundingClientRect();if(!width||!height)return;
    const extent=Math.max(1.24,1.17*height/width);
    camera.left=-extent*width/height;camera.right=-camera.left;camera.top=extent;camera.bottom=-extent;
    camera.updateProjectionMatrix();renderer.setSize(width,height,false);request();
  }).observe(host);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();}).observe(host);
  function scroll(){if(!visible||reduce.matches)return;const r=document.querySelector('.hero').getBoundingClientRect();progress=Math.max(0,Math.min(1,-r.top/r.height));request();}
  host.addEventListener('pointermove',e=>{if(reduce.matches)return;const r=host.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1;request();},{passive:true});
  host.addEventListener('pointerleave',()=>{px=py=0;request();});
  host.addEventListener('pointerdown',()=>{if(!reduce.matches){kick=.75;request();}},{passive:true});
  document.addEventListener('bellstrike',()=>{kick=1;request();});
  document.addEventListener('visibilitychange',request);
  window.addEventListener('scroll',scroll,{passive:true});reduce.addEventListener('change',request);
  canvas.addEventListener('webglcontextlost',()=>{host.classList.remove('rendered');visible=false;});
  request();
}

