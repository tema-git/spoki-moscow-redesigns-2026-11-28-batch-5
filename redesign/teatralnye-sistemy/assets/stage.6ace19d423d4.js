/* Orthographic stage model, assembled from its deck, fly tower, battens and fabric. */
(() => {
  const canvas = document.querySelector('[data-stage]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const figure = canvas.closest('figure');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const modes = [...figure.querySelectorAll('[data-view]')];
  const captions = [
    'Планшет, антрактный занавес и верхняя механика',
    'Несущие фермы, штанкеты и софиты',
    'Два полотнища антрактного занавеса'
  ];
  let mode = 0, frame = 0, visible = true;
  let targetX = 0, targetY = 0, tiltX = 0, tiltY = 0, progress = 0;
  let w = 0, h = 0;
  function point(x, y, z) { return [x, y, z]; }
  function draw() {
    frame = 0;
    if (!visible || !w || !h) return;
    tiltX += (targetX - tiltX) * 0.16;
    tiltY += (targetY - tiltY) * 0.16;
    const yaw = -0.32 + tiltX * 0.22 + progress * 0.095 + (mode === 1 ? -0.065 : 0);
    const pitch = 0.225 + tiltY * 0.105 + (mode === 1 ? 0.06 : 0);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const scale = Math.min(w / 8.95, h / 6.45);
    const centerX = w * 0.497, centerY = h * 0.50;
    function project(v) {
      const [x, y, z] = v;
      const u = x * cy + z * sy;
      const z0 = -x * sy + z * cy;
      const depth = (y - 2.0) * sp + z0 * cp;
      const persp = 1 + depth * 0.016;
      return [centerX + u * scale * persp, centerY - ((y - 2.0) * cp - z0 * sp) * scale * persp, depth];
    }
    const shapes = [];
    function add(vertices, fn, bias = 0) {
      const pts = vertices.map(project);
      shapes.push([pts.reduce((sum, a) => sum + a[2], 0) / pts.length + bias, () => fn(pts)]);
    }
    function path(pts, close = true) {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      if (close) ctx.closePath();
    }
    function surface(pts, fill, bias = 0) {
      add(pts, q => { path(q); ctx.fillStyle = fill; ctx.fill(); }, bias);
    }
    function stroke(a, b, color, size = 1, bias = 0) {
      add([a,b], q => { path(q, false); ctx.lineWidth = Math.max(0.45, size * scale / 73); ctx.strokeStyle = color; ctx.stroke(); }, bias);
    }
    function box(x1,y1,z1,x2,y2,z2, palette, topBias=0) {
      const [top, front, side] = palette;
      surface([[x1,y2,z1],[x2,y2,z1],[x2,y2,z2],[x1,y2,z2]],top,topBias);
      surface([[x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2]],front);
      surface([[x2,y1,z1],[x2,y2,z1],[x2,y2,z2],[x2,y1,z2]],side);
      surface([[x1,y1,z1],[x1,y2,z1],[x1,y2,z2],[x1,y1,z2]],side);
    }
    function pool(x,z,rx,rz,color) {
      const pts = [];
      for(let k=0;k<40;k++){
        const a=k*Math.PI/20;pts.push([x+rx*Math.cos(a),0.093,z+rz*Math.sin(a)]);
      }
      surface(pts,color,-4);
    }
    ctx.clearRect(0,0,w,h);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // A dark timber deck, its outer steelwork and the two access steps.
    box(-3.57,-0.26,-1.77,3.57,0.075,2.0,['#a67c68','#25273b','#394358'],-12);
    for(let i=0;i<27;i++) {
      const x=-3.55+i*0.262;
      const light=40+Math.round(4*Math.sin(i*4.7));
      surface([[x,0.08,-1.75],[x+0.254,0.08,-1.75],[x+0.254,0.08,1.985],[x,0.08,1.985]],'hsl(25 25% '+light+'%)',-8);
      stroke([x,0.084,-1.7],[x,0.084,1.97],'rgba(37,30,35,.5)',0.5,-7.5);
    }
    for(let x=-3.5;x<3.5;x+=0.67) stroke([x,-0.23,2.005],[x,0.06,2.005],'#495062',0.85);
    stroke([-3.57,0.08,2],[3.57,0.08,2],'#e4b397',1.35,0.3);
    box(-1.48,-0.38,1.98,1.48,-0.14,2.34,['#996f5c','#3d3541','#41404c']);
    box(-1.55,-0.45,2.3,1.55,-0.32,2.63,['#b18b72','#292b3b','#3c3c48']);
    // The cyclorama is lit independently of the front drapes.
    for(let i=0;i<26;i++){
      const x=-3.18+i*(6.36/26);
      const val=27+Math.round(17*Math.exp(-Math.pow((i-13-tiltX*2)/7.2,2)));
      surface([[x,0.09,-1.57],[x+0.255,0.09,-1.57],[x+0.255,3.34,-1.57],[x,3.34,-1.57]],'hsl(221 57% '+val+'%)',-15);
    }
    // Aluminium lattice chassis. Each bay has four chords and diagonal braces.
    const metal = mode === 1 ? ['#e3f5ff','#8edbfc','#7dacca'] : ['#cdddeb','#86a2be','#63758f'];
    function truss(a,b,width,vertical=false) {
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
      const longZ=Math.abs(dz)>Math.abs(dx);
      const u=vertical||longZ?[width,0,0]:[0,0,width];
      const v=vertical?[0,0,width]:[0,width,0];
      const verts=(t)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([u0,v0])=>[
        a[0]+dx*t+(u0*u[0]+v0*v[0])/2,a[1]+dy*t+(u0*u[1]+v0*v[1])/2,a[2]+dz*t+(u0*u[2]+v0*v[2])/2
      ]);
      const length=Math.hypot(dx,dy,dz), steps=Math.max(2,Math.round(length/0.46));
      const start=verts(0),end=verts(1);
      for(let j=0;j<4;j++) stroke(start[j],end[j],metal[j===0?0:1],j===0?2.35:1.5,0.035);
      for(let k=0;k<steps;k++) {
        const lo=verts(k/steps),hi=verts((k+1)/steps);
        for(let j=0;j<4;j++) {
          stroke(lo[j],lo[(j+1)%4],metal[2],0.8);
          stroke(lo[k%2?j:(j+1)%4],hi[k%2?(j+1)%4:j],metal[j===0?1:2],1.1);
        }
      }
    }
    for(const x of [-3.35,3.35]){
      for(const z of [-1.57,1.39]){
        box(x-.23,0.1,z-.23,x+.23,0.2,z+.23,['#79899e','#45516c','#303f57']);
        truss([x,0.15,z],[x,4.02,z],0.225,true);
      }
      truss([x,4.0,-1.57],[x,4.0,1.39],0.26);
    }
    for(const z of [-1.57,-0.62,0.35,1.39]) truss([-3.36,4.01,z],[3.36,4.01,z],z===1.39?0.3:0.205);
    // Side masking and the overhead battens with visible fly lines.
    for(const z of [-1.04,-0.24,0.57]){
      const bar=3.36+progress*0.19;
      for(const x of [-2.65,-.88,.88,2.65])stroke([x,3.94,z],[x,bar,z],'#bac7d4',0.85);
      stroke([-3.01,bar,z],[3.01,bar,z],'#91a7b9',2.8);
      for(const side of [-1,1]){
        for(let j=0;j<7;j++){
          const x=side*(2.99-j*.077),next=x-side*.08;
          const shade=14+Math.round(5*Math.sin(j*1.8));
          surface([[x,0.12,z],[next,0.12,z],[next,bar,z],[x,bar,z]],'hsl(238 23% '+shade+'%)');
        }
      }
    }
    // Profile spots: yokes, barrel, lit lens and soft cones across the stage.
    function fixture(x,z,angle,cool) {
      const y=3.57, endX=x+angle*.13,endZ=z+.13;
      stroke([x,3.93,z],[x,3.69,z],'#c7d2df',1.45);
      box(x-.115,y-.01,z-.145,x+.115,y+.17,z+.13,['#91a1b0','#33455a','#475568']);
      stroke([x-.13,y+.13,z],[endX-.10,y-.075,endZ],'#cad4db',1.3);
      const lamp=cool?'#b0e6ff':'#ffe1a6';
      stroke([endX-.085,y-.08,endZ],[endX+.085,y-.08,endZ],lamp,2.9,0.15);
      const cx=x+angle*(0.72+tiltX*.15),cz=z+0.23;
      const beam=[point(endX-.055,y-.085,endZ),point(endX+.055,y-.085,endZ),point(cx+.45,0.11,cz+.18),point(cx-.48,0.11,cz-.2)];
      add(beam,q=>{
        const grad=ctx.createLinearGradient(q[0][0],q[0][1],q[3][0],q[3][1]);
        grad.addColorStop(0,cool?'rgba(155,211,255,.24)':'rgba(255,227,174,.25)');
        grad.addColorStop(.75,cool?'rgba(140,197,255,.08)':'rgba(255,220,154,.09)');grad.addColorStop(1,'rgba(200,200,220,.025)');
        path(q);ctx.fillStyle=grad;ctx.fill();
      },0.08);
      pool(cx,cz,.53,.32,cool?'rgba(152,210,255,.18)':'rgba(255,212,150,.24)');
    }
    [-2.56,-1.66,-.77,.17,1.1,2.0,2.71].forEach((x,i)=>fixture(x,i%2?-.56:.32,i%2?-.4:.85,i%3!==1));
    // Two continuous pleated panels with alternating lit and shaded folds.
    const opening = 1.32 + progress * 0.5 - (mode === 2 ? .53 : 0);
    for(const dir of [-1,1]){
      const strips=62;
      for(let k=0;k<strips;k++) {
        const t=k/strips,u=(k+1)/strips,phase=t*10*Math.PI;
        function edge(frac,top) {
          const fold=Math.sin(frac*10*Math.PI);
          const inside=opening+(top?0:.24);
          return [dir*(3.12+(inside-3.12)*frac),top?3.49:0.15+0.052*Math.cos(frac*10*Math.PI),1.17+.092*fold-(top?0:.035)];
        }
        const light=(mode===2?35:28)+11*Math.cos(phase-.66)+7*Math.sin(phase);
        surface([edge(t,false),edge(u,false),edge(u,true),edge(t,true)],'hsl('+(353+Math.cos(phase)*2)+' 65% '+light+'%)',0.095);
      }
    }
    for(let i=0;i<88;i++){
      const a=i/88,b=(i+1)/88;
      const strip=(v,upper)=>[-3.14+6.28*v,(upper?3.82:3.42)+(!upper?.068*Math.cos(v*6*Math.PI):0),1.23+.036*Math.sin(v*45*Math.PI)];
      surface([strip(a,false),strip(b,false),strip(b,true),strip(a,true)],'hsl(350 55% '+(24+6*Math.sin(a*45*Math.PI))+ '%)',0.16);
    }
    shapes.sort((a,b)=>a[0]-b[0]);
    for(const [,paint] of shapes)paint();
    if(Math.abs(tiltX-targetX)+Math.abs(tiltY-targetY)>.004) request();
  }
  function request(){if(!frame && visible) frame=requestAnimationFrame(draw);}
  function measure() {
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;
    const ratio=Math.min(devicePixelRatio||1,1.75);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);request();
  }
  function scroll(){progress=motion.matches?0:Math.min(1,Math.max(0,-figure.getBoundingClientRect().top/(innerHeight*.9)));request();}
  function pointer(e) {
    if(motion.matches||!fine.matches)return;
    const r=canvas.getBoundingClientRect();
    targetX=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));targetY=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1));request();
  }
  function rest(){targetX=targetY=0;request();}
  for(const button of modes)button.addEventListener('click',()=>{
    mode=Number(button.dataset.view);
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    figure.querySelector('[data-caption]').textContent=captions[mode];request();
  });
  canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerleave',rest);
  motion.addEventListener('change',()=>{rest();scroll();});
  new ResizeObserver(measure).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){scroll();request();}}).observe(figure);
  addEventListener('scroll',()=>{if(visible)scroll();},{passive:true});measure();scroll();
})();
