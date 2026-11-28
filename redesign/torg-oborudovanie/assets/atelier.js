/* Orthographic model of a jewellery island. All dimensions below are drawing units. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const stage = (p, start, end) => { const t = clamp((p - start) / (end - start)); return t * t * (3 - 2 * t); };
  function model(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const shell = canvas.closest('.model-stage');
    const isAssembly = shell.classList.contains('assembly-model');
    const track = isAssembly ? shell.closest('.assembly') : shell;
    let px = 0, py = 0, goalX = 0, goalY = 0, pageProgress = 0, frame = 0, active = true;
    let width = 0, height = 0;
    function paint() {
      frame = 0;
      const reducedMotion = reduced.matches;
      px = reducedMotion ? 0 : px + (goalX - px) * .17;
      py = reducedMotion ? 0 : py + (goalY - py) * .17;
      const rect = track.getBoundingClientRect(), vh = window.innerHeight;
      const progress = reducedMotion ? 1 : isAssembly ? clamp((vh * 1.03 - rect.top) / (vh * .77 + rect.height * .28)) : clamp((-rect.top + 75) / (rect.height * 1.4));
      const yaw = isAssembly ? -.66 + progress * .18 : -.62 + px * .32 + (reducedMotion ? 0 : progress * .21);
      const pitch = isAssembly ? .44 : .39 + py * .115;
      const ca = Math.cos(yaw), sa = Math.sin(yaw), ce = Math.cos(pitch), se = Math.sin(pitch);
      const s = Math.min(width / (isAssembly ? 298 : 265), height / (isAssembly ? 200 : width < 480 ? 151 : 166));
      const ox = width * .5, oy = height * (isAssembly ? .681 : .647);
      const vertical = isAssembly ? (1 - stage(progress,.26,.86)) * 43 : (reducedMotion ? 0 : progress * 12);
      const spread = isAssembly ? (1 - stage(progress,0,.52)) * 27 : 0;
      const trayLift = isAssembly ? (1 - stage(progress,.1,.7)) * 21 : 0;
      const lampLift = isAssembly ? (1 - stage(progress,.48,.98)) * 54 : vertical;
      const light = isAssembly ? .24 + .76 * stage(progress,.62,1) : .84 + px * .13;
      ctx.clearRect(0,0,width,height);
      const project = ([x,y,z]) => [ox + (x*ca+z*sa)*s, oy+((-x*sa+z*ca)*se - y*ce)*s];
      const depth = ([x,y,z]) => (-x*sa+z*ca)*ce+y*se;
      const shapes = [];
      function poly(pts, fill, edge = '', weight = .56, bias = 0) {
        shapes.push({pts,fill,edge,weight,depth:pts.reduce((n,p)=>n+depth(p),0)/pts.length + bias});
      }
      function box(x,z,y,w,d,h,palette,stroke='',bias=0) {
        const X=x+w,Z=z+d,Y=y+h; const [front,side,top,back=side]=palette;
        poly([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],top,stroke,.42,bias);
        poly([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],front,stroke,.42,bias);
        if(sa<0)poly([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],side,stroke,.42,bias);
        else poly([[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]],back,stroke,.42,bias);
      }
      function line(pts,color,wide=1,bias=0) { poly(pts,'',color,wide,bias); }
      function floorLine(pts,color,stroke=1,dash=[]) {
        ctx.beginPath();pts.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
      }
      for(let i=-180;i<=180;i+=24) {
        floorLine([[i,-2,-142],[i,-2,142]],'rgba(99,94,83,.09)',.65);
        floorLine([[-172,-2,i],[172,-2,i]],'rgba(99,94,83,.09)',.65);
      }
      const sh=project([0,0,2]);ctx.save();ctx.translate(...sh);ctx.rotate(-.04);ctx.scale(s*136,s*43);const shadow=ctx.createRadialGradient(0,0,.05,0,0,1);shadow.addColorStop(0,'rgba(38,32,30,.33)');shadow.addColorStop(.62,'rgba(47,39,36,.18)');shadow.addColorStop(1,'rgba(70,65,58,0)');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
      const ivory=['#dad8ce','#b9b9b1','#fffdf0'], wood=['#d5b58a','#aa8c6b','#f0dbb9'];
      const metal=['#b79865','#8b7555','#f4e4c4'], black=['#393b3b','#272b2b','#5e6060'];
      const openGlass=['rgba(190,227,227,.20)','rgba(164,203,211,.27)','rgba(246,255,255,.28)'];
      box(-102,-53,-1,200,108,2,['#a69d90','#8e897e','#c9c2b4']);
      function display(x,z,y,size,style) {
        if(style===0) {
          box(x-5.8*size,z-3.7*size,y,12*size,7*size,1.6*size,black);
          const pts=[[-5.5,0],[-8,6],[-4,8],[-2.2,12],[2.2,12],[4,8],[8,6],[5.5,0]];
          poly(pts.map(([a,b])=>[x+a*size,y+(b+1.6)*size,z+(b/16)*-2*size]),'#414647','#252929',.5,4);
          line([[-4.5,8],[-3.5,5.5],[-1,3.9],[0,3.1],[1,3.9],[3.5,5.5],[4.5,8]].map(([a,b])=>[x+a*size,y+(b+1.6)*size,z+(.65-b/16*2)*size]),'#efc574',1.05,5);
        } else {
          box(x-8*size,z-5*size,y,16*size,10*size,1.7*size,style===1?['#924451','#68343d','#a95864']:['#ddcbaa','#b6aa8d','#eee0c4']);
          for(let i=0;i<3;i++)for(let j=0;j<2;j++) {
            const circle=[];for(let k=0;k<=10;k++){const a=k*Math.PI/5;circle.push([x+(i-1)*4.5*size+Math.cos(a)*1.15*size,y+1.94*size,z+(j-.5)*3.7*size+Math.sin(a)*1.15*size]);}
            line(circle,style===1?'#ffd89b':'#a37c36',.85,3);
          }
        }
      }
      function counter(x,z,w,d,role,offX,offZ) {
        x+=offX*spread;z+=offZ*spread;
        const tall=role==='desk', woodFront=role==='front';const base=tall?48:28;
        box(x+1,z+1,1,w-2,d-2,3,black);
        box(x,z,4,w,d,base-4,tall?['#aa3232','#84292b','#c24741']:woodFront?wood:ivory,'rgba(75,66,52,.28)');
        if(woodFront){
          for(let a=2;a<w-1;a+=2.35)line([[x+a,5,z+d+.1],[x+a,base-.2,z+d+.1]],'rgba(107,74,42,.49)',.76,3);
          for(let a=2;a<d-1;a+=2.35)line([[x+w+.1,5,z+a],[x+w+.1,base-.2,z+a]],'rgba(90,74,55,.39)',.6,2);
        }else if(!tall){for(let a=20;a<w;a+=25)line([[x+a,4,z+d+.16],[x+a,base,z+d+.16]],'#aaa99e',.65,4);}
        box(x-.5,z-.5,base,w+1,d+1,1.5,metal);
        if(tall){
          const faceZ=z+d+.35;const cx=x+w*.5;
          poly([[cx-8,31,faceZ],[cx-8,36,faceZ],[cx+5,36,faceZ],[cx+5,32.5,faceZ],[cx-3,32.5,faceZ],[cx-3,24,faceZ],[cx-7,24,faceZ]],'#fbebe0','',.5,7);
          box(cx-1,z+d*.4,base+1.5,2,2,4,black);box(cx-5,z+d*.4,base+5,11,1.6,7,black);return;
        }
        const trayY=base+1.7+trayLift;
        box(x+1,z+1,trayY,w-2,d-2,1.5,['#8d8172','#796f63','#dbd2bf']);
        const along=w>=d, length=along?w:d, groups=Math.max(1,Math.floor(length/22));
        for(let i=0;i<groups;i++){
          const xx=along?x+w*(i+.5)/groups:x+w*.52, zz=along?z+d*.47:z+d*(i+.5)/groups;
          display(xx,zz,trayY+1.7,along?.98:.86,i%3);
        }
        const y=base+2+vertical, h=22;
        for(const a of [x+.5,x+w-1.3])for(const b of [z+.5,z+d-1.3])box(a,b,y,.85,.85,h,metal);
        poly([[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],openGlass[0],'#82a4a5',.8,3);
        poly([[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],openGlass[1],'#8aa3a3',.8,2);
        poly([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],openGlass[2],'#81999c',.85,2);
        poly([[x+w*.15,y+1,z+d+.1],[x+w*.23,y+1,z+d+.1],[x+w*.41,y+h,z+d+.1],[x+w*.34,y+h,z+d+.1]],'rgba(255,255,255,.37)','',.5,5);
        line([[x,y+h,z+d],[x+w,y+h,z+d]],'#f4ffff',1.35,4);
        const ly=base+2+h+lampLift;
        box(x,z,ly,w,1.1,.9,metal);box(x,z+d-1,ly,w,1.1,.9,metal);
        line([[x,ly-.35,z+d+.1],[x+w,ly-.35,z+d+.1]],`rgba(255,244,181,${light})`,1.7,5);
      }
      counter(-96,-47,68,26,'rear',-.32,-.5);
      counter(-96,-21,27,44,'side',-.7,0);
      counter(-96,23,65,27,'front',-.65,.3);
      counter(-31,23,65,27,'front',0,.48);
      counter(34,23,59,27,'front',.5,.33);
      counter(66,-16,27,39,'side',.65,0);
      counter(59,-47,34,31,'desk',.38,-.54);
      shapes.sort((a,b)=>a.depth-b.depth);
      shapes.forEach(({pts,fill,edge,weight})=>{ctx.beginPath();pts.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();} if(edge){ctx.strokeStyle=edge;ctx.lineWidth=weight*Math.min(1.65,Math.max(.75,s*.74));ctx.lineJoin='round';ctx.stroke();}});
      floorLine([[-99,0,68],[93,0,68]],'rgba(154,55,51,.64)',.8);
      for(const x of [-99,93]){floorLine([[x-2.4,0,65.6],[x+2.4,0,70.4]],'#a54e44',1);floorLine([[x,0,56],[x,0,72]],'rgba(139,69,60,.53)',.65);}
      if(isAssembly){const step=progress<.36?0:progress<.72?1:2;if(step!==pageProgress||!shell.dataset.step){pageProgress=step;shell.dataset.step=String(step);track.querySelectorAll('.process-step').forEach((el,i)=>el.classList.toggle('current',i===step));}}
      if(active && !reducedMotion && Math.abs(goalX-px)+Math.abs(goalY-py)>.005) request();
    }
    function request(){if(!frame&&active)frame=requestAnimationFrame(paint);}
    function size() {const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;if(!width||!height)return;const ratio=Math.min(window.devicePixelRatio||1,1.85);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);request();}
    if(!isAssembly){shell.addEventListener('pointermove',e=>{if(!fine.matches||reduced.matches)return;const r=shell.getBoundingClientRect();goalX=clamp((e.clientX-r.left)/r.width)*2-1;goalY=clamp((e.clientY-r.top)/r.height)*2-1;request();});shell.addEventListener('pointerleave',()=>{goalX=goalY=0;request();});}
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)request();},{rootMargin:'100px'}).observe(track);
    window.addEventListener('scroll',request,{passive:true});reduced.addEventListener('change',request);size();
  }
  document.querySelectorAll('canvas[data-model]').forEach(model);
})();
