(() => {
  const canvas = document.getElementById('press-model');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const tau = Math.PI * 2;
  const v = (x,y,z) => [x,y,z];
  const palette = {
    ivory: '#eceddf', shell: '#d4dacc', cream: '#eee0bb', frame: '#59646a',
    rail: '#ffb61e', red: '#e2353c', black: '#25323a', steel: '#b8c5c5',
    belt: '#43867f', light: '#f0f1df', core: '#ae7146'
  };
  let width=0,height=0, tx=0,ty=0,rx=0,ry=0,progress=0,phase=0,frame=0,inView=true;
  let yaw, tilt, scale, cx, cy, view, faces;
  const hex = Object.fromEntries(Object.entries(palette).map(([k,h]) =>
    [k,[1,3,5].map(p => parseInt(h.slice(p,p+2),16))]));
  function tone(name,normal) {
    const light = 0.79 + 0.23*normal[1] - 0.09*normal[0] + 0.055*normal[2];
    return 'rgb('+hex[name].map(c=>Math.round(Math.min(255,c*light))).join(',')+')';
  }
  function project([x,y,z]) {
    const q=-x*Math.sin(yaw)+z*Math.cos(yaw);
    return [cx+scale*(x*Math.cos(yaw)+z*Math.sin(yaw)),cy+scale*(q*Math.sin(tilt)-y*Math.cos(tilt))];
  }
  function path(pts,fill,stroke,weight=1) {
    ctx.beginPath();
    pts.forEach((point,i) => {const p=project(point);if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p);});
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=weight;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function face(pts,name,normal,bias=0) {
    if (normal[0]*view[0]+normal[1]*view[1]+normal[2]*view[2] < -0.003) return;
    const depth=pts.reduce((s,p)=>s+p[0]*view[0]+p[1]*view[1]+p[2]*view[2],0)/pts.length;
    const color=tone(name,normal);faces.push({depth:depth+bias,pts,color});
  }
  function box(x,y,z,w,h,d,color) {
    const X=x+w,Y=y+h,Z=z+d;
    face([v(x,y,Z),v(X,y,Z),v(X,Y,Z),v(x,Y,Z)],color,[0,0,1]);
    face([v(X,y,z),v(x,y,z),v(x,Y,z),v(X,Y,z)],color,[0,0,-1]);
    face([v(x,y,z),v(x,y,Z),v(x,Y,Z),v(x,Y,z)],color,[-1,0,0]);
    face([v(X,y,Z),v(X,y,z),v(X,Y,z),v(X,Y,Z)],color,[1,0,0]);
    face([v(x,Y,z),v(x,Y,Z),v(X,Y,Z),v(X,Y,z)],color,[0,1,0]);
    face([v(x,y,z),v(X,y,z),v(X,y,Z),v(x,y,Z)],color,[0,-1,0]);
  }
  function roll(x,y,z,r,length,color,sides=28,from=0) {
    const ends=[];
    for(let i=0;i<sides;i++){
      const a=from+i*tau/sides,b=from+(i+1)*tau/sides;
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      const p=v(x+r*ca,y+r*sa,z),q=v(x+r*cb,y+r*sb,z);
      const e=v(q[0],q[1],z+length),f=v(p[0],p[1],z+length);
      face([p,q,e,f],color,[Math.cos((a+b)/2),Math.sin((a+b)/2),0]);ends.push(f);
    }
    face(ends,color,[0,0,1],0.002);
    face(ends.map(p=>v(p[0],p[1],z)),color,[0,0,-1]);
  }
  function model() {
    // Two unwind stations feed a draw roller, enclosed rotary cutter and delivery stack.
    for(const x of [-4.9,-2.65]) {
      for(const z of [-1.12,1.02]) {
        box(x-.86,.04,z-.11,1.74,.12,.28,'black');
        box(x-.64,.15,z,1.35,.82,.14,'frame');
        box(x-.46,.92,z,.93,.13,.16,'steel');
      }
      roll(x,1.04,-.98,.85,1.98,'cream',44);
      for(const r of [.75,.69,.57,.47,.37]) {
        const line=[];
        for(let i=0;i<=40;i++){const a=i*tau/40;line.push(v(x+r*Math.cos(a),1.04+r*Math.sin(a),1.026));}
        faces.push({depth:x*view[0]+1.04*view[1]+1.035*view[2]+.006,pts:line,line:true,color:'rgba(104,91,64,.35)'});
      }
      roll(x,1.04,1.009,.22,.085,'core',28);
      roll(x,1.04,1.097,.105,.16,'black',18);
    }
    for(const x of [-1.60,-.76]) {
      for(const z of [-1.13,1.06])box(x,.12,z,.20,1.58,.16,'frame');
      roll(x+.09,1.52,-1.10,.12,2.35,'steel',16);
    }
    const paperY=1.73;
    face([v(-4.87,1.89,-.84),v(-1.51,paperY,-.84),v(-1.51,paperY,.85),v(-4.87,1.89,.85)],'ivory',[0,1,0]);
    box(-1.52,paperY,-.84,2.2,.018,1.69,'ivory');
    for(const x of [-.40,1.20,2.8,4.42,5.46]) {
      for(const z of [-1.11,.97]) {
        box(x,0,z,.23,.78,.23,'black');
        box(x-.08,.01,z-.04,.39,.08,.32,'steel');
      }
    }
    // Front and rear beams are segmented to preserve proper depth as the view rotates.
    for(let i=0;i<6;i++){
      const x=-.48+i;
      box(x,.62,-1.18,1,.28,2.36,'frame');
      box(x,.91,-1.09,1,.15,2.18,'steel');
    }
    box(-.54,1.05,-1.11,1.82,.95,2.22,'shell');
    box(-.57,1.98,-1.15,1.89,.18,2.3,'ivory');
    box(-.59,1.09,-.79,.06,.36,1.58,'black');
    box(-.62,1.43,-.82,.10,.075,1.64,'red');
    for(const x of [-.37,.24,.86]){
      box(x,1.15,1.116,.50,.71,.055,'ivory');
      box(x+.37,1.56,1.18,.055,.14,.036,'frame');
    }
    box(.48,1.87,1.16,.66,.39,.13,'black');
    box(.55,1.94,1.30,.34,.22,.018,'belt');
    box(.98,1.99,1.30,.08,.08,.02,'red');
    box(.90,2.16,-.78,.095,.27,.10,'black'); box(.89,2.41,-.79,.12,.16,.12,'red');
    for(let i=0;i<8;i++){
      const x=1.27+i*.34;
      roll(x,1.1,-1.04,.080,2.08,'steel',12);
      box(x,1.17,-.91,.32,.035,1.82,'belt');
    }
    for(const z of [-.97,-.60,.44,.83])box(1.33,1.22,z,2.57,.035,.10,'black');
    for(let j=0;j<3;j++)box(1.36+j*.77+progress*.10,1.255+j*.005,-.76,.70,.018,1.50,'ivory');
    box(4.13,.89,-.92,1.42,.09,1.84,'core');
    for(let i=0;i<11;i++)box(4.16,.985+i*.035,-.88,1.36,.03,1.76,i%3===0?'cream':'ivory');
    for(const z of [-1.27,1.26]) {
      for(const x of [1.40,2.48,3.56,4.64,5.60])box(x,.68,z,.065,1,.075,'rail');
      for(let i=0;i<4;i++){box(1.40+i*1.05,1.67,z,1.12,.10,.09,'rail');}
    }
    for(let i=0;i<3;i++)box(-.47-i*.15,.10+i*.15,1.18+(2-i)*.18,1.05,.11,.24,'steel');
  }
  function draw() {
    const wide=width/height;
    yaw=.50+rx*.14+progress*.10;tilt=.39+ry*.075+progress*.09;
    view=[-Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)];
    scale=Math.min(width/(wide<1.2?13:12.4),height/5.8);
    cx=width*.50;cy=height*.57;
    ctx.clearRect(0,0,width,height);
    for(let i=-15;i<16;i++) {
      path([v(i,-.07,-13),v(i,-.07,13)],null,'rgba(185,196,192,.09)',.7);
      path([v(-17,-.07,i),v(17,-.07,i)],null,'rgba(185,196,192,.09)',.7);
    }
    path([v(-5.9,-.04,-1.1),v(5.8,-.04,-1.1),v(6.15,-.04,1.7),v(-5.6,-.04,1.7)],'rgba(0,0,0,.38)');
    faces=[];model();faces.sort((a,b)=>a.depth-b.depth);
    for(const f of faces){if(f.line)path(f.pts,null,f.color,.65);else path(f.pts,f.color,f.color,.45);}
  }
  function repaint(){
    frame=0;if(!inView||!width)return;
    rx+=(tx-rx)*.23;ry+=(ty-ry)*.23;draw();
    if(Math.abs(tx-rx)+Math.abs(ty-ry)>.002)frame=requestAnimationFrame(repaint);
  }
  const schedule=()=>{if(!frame&&inView)frame=requestAnimationFrame(repaint);};
  function resize(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);schedule();}
  function scroll(){progress=reduced.matches?0:Math.max(0,Math.min(1,-stage.getBoundingClientRect().top/Math.max(innerHeight*.65,1)));schedule();}
  stage.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches)return;const r=stage.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2;schedule();});
  stage.addEventListener('pointerleave',()=>{tx=ty=0;schedule();});
  reduced.addEventListener('change',()=>{tx=ty=rx=ry=0;scroll();});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(inView)scroll();}).observe(canvas);
  window.addEventListener('scroll',scroll,{passive:true});
  resize();
})();
