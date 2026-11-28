/* The display case is projected from world coordinates. Paint only when its
   camera, light or viewport changes. No image sequence or graphics library. */
(() => {
  const canvas = document.querySelector('#showcase');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const zone = canvas.parentElement;
  const hero = zone.closest('.hero');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let width = 0, height = 0, frame = 0, scroll = 0, inView = true;
  let aimX = 0, aimY = 0, turn = 0, tilt = 0;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const rgba = (r,g,b,a=1) => 'rgba('+[r,g,b].map(v=>Math.round(clamp(v,0,255))).join(',')+','+a+')';
  const blend = (a,b,k) => a.map((x,i)=>x*(1-k)+b[i]*k);
  const grad = (a,b,stops) => {
    const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
    stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;
  };
  function poly(points, fill, stroke, weight=1) {
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
  }
  function line(points,color,weight=1) {
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.lineJoin='round';ctx.stroke();
  }
  const noiseCanvas=document.createElement('canvas');
  noiseCanvas.width=144;noiseCanvas.height=144;
  const noiseCtx=noiseCanvas.getContext('2d'), pixels=noiseCtx.createImageData(144,144);
  let seed=4103;
  for(let i=0;i<pixels.data.length;i+=4) {
    seed=(1664525*seed+1013904223)>>>0;
    const v=seed%256; pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;
    pixels.data[i+3]=32;
  }
  noiseCtx.putImageData(pixels,0,0);
  const grain=ctx.createPattern(noiseCanvas,'repeat');
  const profile=[[0,8],[1,13],[3,14],[4.5,14],[5.5,11],[8,8],[13,7],[18,9],[25,13],
    [33,18],[42,23],[52,27],[61,29],[70,28.6],[77,27],[83,24.5],[88,21],[92,16],
    [95,11],[99,9.5],[104,9],[110,10.5],[114,12],[115,15],[117.5,16],[119,15],[120,11.8]];
  function radius(h) {
    const i=profile.findIndex(p=>p[0]>=h);
    if(i<1) return profile[0][1];
    const [a,ra]=profile[i-1],[b,rb]=profile[i];
    return ra+(rb-ra)*(h-a)/(b-a);
  }
  function paint() {
    frame=0;
    if(!width||!height||!inView) return;
    const steady=motion.matches;
    const dstX=steady?0:aimX,dstY=steady?0:aimY;
    turn+=(dstX-turn)*.14;tilt+=(dstY-tilt)*.14;
    const opening=steady?0:scroll;
    const yaw=.46+turn*.31+opening*.17, elevation=.14+tilt*.038+opening*.08;
    const co=Math.cos(yaw),si=Math.sin(yaw),ce=Math.cos(elevation),se=Math.sin(elevation);
    const scale=Math.min(width/419,height/305);
    const center=width*.51, floor=height*.865;
    const P=(x,y,z)=>[center+(x*co-z*si)*scale,floor+(-y*ce+(x*si+z*co)*se)*scale];
    const layer=(w,d,y)=>[P(-w,y,-d),P(w,y,-d),P(w,y,d),P(-w,y,d)];
    const cube=(w,d,low,high,colors,edge)=>{
      const base=layer(w,d,low),top=layer(w,d,high);
      poly([base[3],base[2],top[2],top[3]],colors[0],edge,.45);
      poly([base[2],base[1],top[1],top[2]],colors[1],edge,.45);
      poly(top,colors[2],edge,.55);
    };
    const drawClip=(shape,fn)=>{
      ctx.save();poly(shape,null,null);ctx.clip();fn();ctx.restore();
    };
    const shadow=(x,y,rx,ry,k)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(0,0,0,'+k+')');g.addColorStop(.57,'rgba(0,0,0,'+k*.55+')');g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    };
    ctx.clearRect(0,0,width,height);
    shadow(center+scale*12,floor+8*scale,178*scale,24*scale,.72);
    shadow(center+scale*34,floor+6*scale,148*scale,13*scale,.72);
    cube(73,48,0,5,['#222321','#141716','#494333'],'rgba(164,157,138,.32)');
    cube(80,54,5,13,['#38352e','#2a2a25','#817461'],'rgba(204,190,164,.4)');
    const b=layer(82,55,12), t=layer(82,55,55);
    const front=[b[3],b[2],t[2],t[3]],side=[b[2],b[1],t[1],t[2]];
    const stone=(face,dark)=>{
      const g=grad(t[3],b[2],dark?[[0,'#746953'],[1,'#4a493f']]:[[0,'#af9d7c'],[.54,'#968567'],[1,'#756a55']]);
      poly(face,g);
      drawClip(face,()=>{
        ctx.fillStyle=grain;ctx.fillRect(0,0,width,height);
        for(let j=0;j<48;j++){
          const v=7+j*1.08;
          const pts=[];
          for(let k=0;k<=18;k++){
            const u=-86+k*10;
            const y=v+Math.sin(k*.44+j*1.2)*.39+Math.cos(k*1.5+j)*.18;
            pts.push(dark?P(82,y,u):P(u,y,55));
          }
          line(pts,j%3?'rgba(62,49,34,.13)':'rgba(235,223,194,.23)',(j%4===0?.6:.31)*scale);
        }
      });
    };
    stone(front,false);stone(side,true);
    cube(83,56,54,57,['#b1a182','#6c6352','#d8c8a5'],'rgba(235,224,190,.52)');
    cube(81,54,57,61,['#4e493d','#38382e','#a99f80'],'rgba(173,155,115,.7)');
    const bottom=61, topY=237+opening*10;
    const bot=layer(80,53,bottom), top=layer(80,53,topY);
    const paneBack=[bot[0],bot[1],top[1],top[0]],paneLeft=[bot[0],bot[3],top[3],top[0]];
    poly(paneBack,grad(top[0],bot[1],[[0,'rgba(169,189,169,.13)'],[.62,'rgba(191,183,142,.04)'],[1,'rgba(159,186,169,.15)']]),'rgba(168,196,182,.52)',1);
    poly(paneLeft,grad(top[0],bot[3],[[0,'rgba(188,203,177,.18)'],[1,'rgba(173,197,183,.05)']]),'rgba(186,209,195,.52)',1);
    line([bot[0],top[0]],'rgba(198,211,184,.56)',1.1*scale);
    cube(42,27,61,64,['#8c816b','#615e50','#c0b598']);
    cube(37,23,64,71,['#b4a58a','#8b826d','#d6c9ad'],'rgba(226,215,191,.5)');
    const vaseBase=71, vaseScale=1.13, shiftZ=0;
    const vp=(x,y,z)=>P(x*vaseScale,vaseBase+y*vaseScale,(z+shiftZ)*vaseScale);
    const surf=(angle,y,r=radius(y))=>vp(r*Math.cos(angle),y,r*Math.sin(angle));
    const handle=(direction,frontHalf)=>{
      const ctl=[[10,111],[18,113.2],[29,113],[35,107],[36,96],[33.5,85],[28,76],[25,73]];
      const pts=ctl.map(([x,y])=>vp(direction*x,y,0));
      const tr=(cb)=>{
        ctx.beginPath();ctx.moveTo(...pts[0]);
        for(let i=1;i<pts.length-1;i++) ctx.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);
        ctx.lineTo(...pts.at(-1));cb();
      };
      ctx.lineCap='round';
      for(const [w,c] of [[5.2,'#503523'],[4,'#a36a3c'],[2.3,'#bf8853'],[.7,'#d8a46e']]){
        ctx.lineWidth=w*vaseScale*scale;ctx.strokeStyle=c;tr(()=>ctx.stroke());
      }
      ctx.lineCap='butt';
    };
    handle(-1);handle(1);
    // Each continuous strip spans the visible arc. Subtle overlaps avoid seams.
    const viewAngle=Math.atan2(co,si), steps=70;
    const material=(h)=>{
      if((h>=79&&h<=83)||(h>=17&&h<=20)||(h>=99&&h<=101)||(h>=4&&h<=5.5)||(h>=114&&h<=116))return [69,54,40];
      if(h>=25&&h<=28||h>=88&&h<=89.3||h>=74&&h<=76||h>=105&&h<=107)return [88,65,45];
      return [182,117,67];
    };
    for(let j=0;j<steps;j++){
      const a=viewAngle-Math.PI/2+j*Math.PI/steps, bA=a+Math.PI/steps+.0016, middle=(a+bA)/2;
      for(let h=0;h<120;h+=2){
        const h2=Math.min(120,h+2.13);
        const slope=(radius(Math.min(120,h+2))-radius(h))/2;
        const light=clamp((-.53*Math.cos(middle)+.59*Math.sin(middle)-.55*slope)/Math.hypot(1,slope),-.82,1);
        const clay=material(h);
        const shine=(.58+.51*light+.12*(h/120));
        const patina=Math.sin(middle*27+h*.31)*1.4+Math.sin(middle*9-h*.28)*2;
        const rgb=clay.map((v,i)=>v*shine+(i===0?8:5)+patina);
        const q=[surf(a,h),surf(bA,h),surf(bA,h2),surf(a,h2)];
        poly(q,rgba(...rgb),rgba(...rgb),.42*scale);
      }
    }
    // Painted tongue motifs and a continuous meander follow the curved shoulder.
    for(let j=0;j<28;j++){
      const a=j*Math.PI*2/28;
      if(Math.cos(a-viewAngle)<.04)continue;
      poly([surf(a-.068,75),surf(a-.038,69),surf(a,65.5),surf(a+.041,69),surf(a+.067,75)],'rgba(59,50,38,.83)');
      line([surf(a-.043,66),surf(a,62),surf(a+.04,66)],'rgba(80,60,40,.61)',.65*scale);
    }
    for(let j=0;j<30;j++){
      const a=j*Math.PI*2/30;if(Math.cos(a-viewAngle)<.09)continue;
      line([surf(a-.09,83.4),surf(a-.09,87),surf(a+.063,87),surf(a+.063,84.6),surf(a,84.6),surf(a,85.8)],'rgba(63,49,34,.88)',.84*scale);
    }
    const ring=(y,r,col)=>{
      const p=[];for(let j=0;j<72;j++){const a=j*Math.PI*2/72;p.push(vp(r*Math.cos(a),y,r*Math.sin(a)));}
      poly(p,col);
    };
    ring(120,12,'#795234');ring(120.15,9.2,'#473321');
    const glass=(a,b,alpha)=>{
      const face=[bot[a],bot[b],top[b],top[a]];
      poly(face,grad(top[a],bot[b],[[0,'rgba(211,223,206,'+alpha+')'],[.36,'rgba(218,231,221,.016)'],[.85,'rgba(198,220,204,.042)'],[1,'rgba(179,205,184,.13)']]));
      drawClip(face,()=>{
        const x=width*(.47+turn*.09);
        const shine=grad([x-width*.22,0],[x+width*.16,height*.053],[[0,'transparent'],[.44,'rgba(218,231,218,.012)'],[.52,'rgba(233,239,222,.093)'],[.56,'rgba(240,239,213,.13)'],[.61,'rgba(206,226,212,.019)'],[1,'transparent']]);
        ctx.fillStyle=shine;ctx.fillRect(0,0,width,height);
      });
      line([bot[a],top[a]],'rgba(121,151,136,.94)',1.75*scale);
      line([[bot[a][0]+1.05*scale,bot[a][1]],[top[a][0]+1.05*scale,top[a][1]]],'rgba(235,238,214,.82)',.74*scale);
    };
    glass(2,1,.08);glass(3,2,.08);
    line([bot[1],top[1]],'rgba(201,219,201,.88)',1.1*scale);
    line([bot[3],bot[2],bot[1]],'rgba(217,227,199,.85)',1.2*scale);
    cube(82,55,topY,topY+3.5,['#9a927b','#6e7263','#b6b09b'],'rgba(224,225,198,.62)');
    cube(83,56,topY+3.5,topY+8,['#555446','#3f463c','#898a79'],'rgba(181,186,163,.84)');
    line([P(-74,topY-.45,50),P(75,topY-.45,50)],'rgba(255,229,169,.88)',1.45*scale);
    const plate=[P(44,36,55.1),P(65,36,55.1),P(65,28,55.1),P(44,28,55.1)];
    poly(plate,'#d7c6a5','rgba(81,75,59,.6)',.55);
    for(const [y,x] of [[34,59],[32,62],[30.9,55]])line([P(46,y,55.2),P(x,y,55.2)],'rgba(67,61,50,.78)',.38*scale);
    if(!steady&&(Math.abs(turn-dstX)>.002||Math.abs(tilt-dstY)>.002)) schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  function resize(){
    const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;
    const dpr=Math.min(window.devicePixelRatio||1,1.75);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);schedule();
  }
  function follow(e){
    if(!fine.matches||motion.matches)return;
    const b=zone.getBoundingClientRect();aimX=clamp((e.clientX-b.left)/b.width,0,1)*2-1;aimY=clamp((e.clientY-b.top)/b.height,0,1)*2-1;schedule();
  }
  function onScroll(){
    if(!inView)return;
    const b=hero.getBoundingClientRect();scroll=clamp(-b.top/(b.height*.97));schedule();
  }
  zone.addEventListener('pointermove',follow);
  zone.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='touch'){aimX=aimY=0;schedule();}
  });
  let touchStart=null;
  zone.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')touchStart={id:e.pointerId,x:e.clientX,y:e.clientY};
  },{passive:true});
  zone.addEventListener('pointercancel',()=>{touchStart=null;});
  zone.addEventListener('pointerup',e=>{
    if(touchStart?.id===e.pointerId&&!motion.matches&&Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)<10){
      aimX=aimX>.1?-.6:.65;schedule();
    }
    touchStart=null;
  },{passive:true});
  motion.addEventListener('change',()=>{if(motion.matches){turn=tilt=aimX=aimY=0;}schedule();});
  new ResizeObserver(resize).observe(zone);
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView){onScroll();schedule();}}).observe(hero);
  window.addEventListener('scroll',onScroll,{passive:true});resize();
})();
