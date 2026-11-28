/* Orthographic illustration of a scissor table. Geometry is schematic. */
(() => {
  const add = (a, b) => a.map((v,i) => v + b[i]);
  const sub = (a, b) => a.map((v,i) => v - b[i]);
  const mul = (a, s) => a.map(v => v * s);
  const dot = (a, b) => a.reduce((n,v,i) => n + v*b[i], 0);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a,1/(Math.hypot(...a)||1));
  const color = (c,f) => 'rgb('+c.map(v=>Math.min(255,Math.max(0,Math.round(v*f)))).join(',')+')';
  const blue=[52,126,179], blueTop=[65,145,194], steel=[84,114,139], gold=[232,159,49], 
        brass=[255,188,75], dark=[37,58,76], chrome=[183,203,213];
  function draw(canvas) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const {width:w,height:h}=canvas.getBoundingClientRect();
    if (!w || !h) return;
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    }
    const c=canvas.getContext('2d'); if(!c)return;
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
    const view=canvas._pose;
    const diagram=canvas.dataset.scene==='sequence';
    const easeBetween=(a,b)=>{const t=Math.max(0,Math.min(1,(view.progress-a)/(b-a)));return t*t*(3-2*t);};
    const rails=diagram?easeBetween(0,.28):1, joints=diagram?easeBetween(.14,.53):1;
    const deck=diagram?easeBetween(.28,.63):1, rise=diagram?easeBetween(.53,.98):0;
    const a=(diagram ? 0.31+view.progress*.26 : 0.49)+view.x*0.16;
    const e=(diagram ? 0.38 : 0.39)+view.y*0.09,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
    const zoom=Math.min(w/306,h/190)*(diagram?1.01:1.02);
    const cx=w*(diagram?.48:.49),cy=h*(diagram?.74:.77);
    const cam=[-sa*ce,-ca*ce,se],light=unit([-0.6,-0.7,1.3]);
    const project=p=>[cx+(p[0]*ca-p[1]*sa)*zoom,cy-((p[0]*sa+p[1]*ca)*se+p[2]*ce)*zoom];
    const path=pts=>{
      if(!pts.length)return;c.beginPath();
      pts.map(project).forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();
    };
    const parts=[]; let assemblyDepth=0,offset3d=[(rails-1)*28,0,0];
    function face(points,mat,edge=true,layer=0) {
      points=points.map(p=>add(p,offset3d));
      const n=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
      if(dot(n,cam)<-0.005)return;
      parts.push({points,depth:points.reduce((s,p)=>s+dot(p,cam),0)/points.length+layer+assemblyDepth,fill:color(mat,.71+.35*Math.max(0,dot(n,light))),edge});
    }
    function block(x,y,z,dx,dy,dz,mat){
      const v=[[x,y,z],[x+dx,y,z],[x+dx,y+dy,z],[x,y+dy,z],[x,y,z+dz],[x+dx,y,z+dz],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]];
      [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach(f=>face(f.map(i=>v[i]),mat));
    }
    function tube(start,end,r,mat,count=14) {
      const axis=unit(sub(end,start)), n=unit(cross(axis,Math.abs(axis[2])>.9?[0,1,0]:[0,0,1])), q=cross(axis,n);
      const ring=Array.from({length:count},(_,i)=>add(mul(n,r*Math.cos(i*2*Math.PI/count)),mul(q,r*Math.sin(i*2*Math.PI/count))));
      const b=ring.map(p=>add(p,start)),t=ring.map(p=>add(p,end));
      for(let i=0;i<count;i++){let j=(i+1)%count;face([b[i],b[j],t[j],t[i]],mat,false);}
      face(t,mat);face(b.slice().reverse(),mat);
    }
    function bar(x1,z1,x2,z2,y,thick,wide,mat){
      const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),px=-dz/len*wide*.5,pz=dx/len*wide*.5;
      const cuts=6;
      for(let i=0;i<cuts;i++){
        const j=i/cuts,k=(i+1)/cuts,xa=x1+dx*j,za=z1+dz*j,xb=x1+dx*k,zb=z1+dz*k;
        const a=[xa+px,y,za+pz],b=[xa-px,y,za-pz],d=[xb+px,y,zb+pz],f=[xb-px,y,zb-pz];
        const other=v=>[v[0],v[1]+thick,v[2]];
        face([b,f,d,a],mat,false);face([other(a),other(d),other(f),other(b)],mat,false);
        face([a,d,other(d),other(a)],mat,false);face([other(b),other(f),f,b],mat,false);
        if(i===0)face([a,other(a),other(b),b],mat);
        if(i===cuts-1)face([f,other(f),other(d),d],mat);
      }
    }
    const ground=diagram?'rgba(43,83,110,':'rgba(4,14,25,';
    for(let i=0;i<5;i++){const t=i*1.7;path([[-102-t,-42-t,.25],[104+t,-42-t,.25],[104+t,42+t,.25],[-102-t,42+t,.25]]);c.fillStyle=ground+(diagram?.018:.11)+')';c.fill();}
    const Z=diagram ? 37+rise*80 : 92+view.progress*25;
    const offset=Math.sqrt(Math.max(1,155*155-(Z-12)*(Z-12)))/2;
    const x1=-76,x2=x1+2*offset,mid=(x1+x2)/2,half=(12+Z)/2;
    [-36,29].forEach(y=>block(-94,y,3.5,188,7,7,steel));
    [-92,83].forEach(x=>block(x,-34,4,8,70,7,steel));
    [-78,70].forEach(x=>[-36,28].forEach(y=>block(x,y-3,1,12,12,3,dark)));
    offset3d=[(1-joints)*13,(joints-1)*7,(1-joints)*12];
    [-26,20].forEach(y=>{
      bar(x1,12,x2,Z,y,5,10,gold);
      bar(x1,Z,x2,12,y+6,5,10,brass);
      [[x1,12],[x2,12],[x1,Z],[x2,Z],[mid,half]].forEach(([x,z])=>{
        tube([x,y-1.7,z],[x,y+13,z],4.8,steel);tube([x,y-2.4,z],[x,y-1.7,z],2.5,chrome,8);
      });
    });
    tube([mid,-28,half],[mid,31,half],2.6,chrome);
    const tip=[x1+(x2-x1)*.66,-3,12+(Z-12)*.66], fixed=[x1+9,-3,11];
    const lift=sub(tip,fixed), should=add(fixed,mul(lift,.55));
    tube(fixed,should,4.4,blue);tube(should,add(should,mul(unit(lift),2)),4.6,dark);
    tube(should,tip,2.2,chrome);tube([tip[0],-9,tip[2]],[tip[0],1,tip[2]],3.4,steel);
    // The deck and its stiffeners stay above the scissor pivots.
    offset3d=[(1-deck)*24,(1-deck)*9,(1-deck)*35];
    assemblyDepth=95;
    [-87,-47,0,49,86].forEach(x=>block(x,-34,Z+1,3.4,69,3.2,steel));
    [-37,31].forEach(y=>block(-94,y,Z-1,188,6,4,dark));
    assemblyDepth=200;
    block(-98,-40,Z+3,196,80,6,blue);
    assemblyDepth=300;
    block(-99,-41,Z+9,198,82,1.8,blueTop);
    assemblyDepth=320;
    for (const x of [-87,-51,41,85]) {
      tube([x,-40.3,Z+6],[x,-40.7,Z+6],.87,chrome,8);
    }
    const top=Z+10.85;
    for(let x=-86;x<96;x+=14){
      for(let y=-33;y<=34;y+=10){
        const s=((x+86)/14)%2?1:-1;
        const pts=[[x-2.4,y-.55,top],[x+1.9,y+s*1.7,top],[x+2.2,y+s*1.7+.45,top],[x-2.2,y+.15,top]];
        parts.push({points:pts.map(p=>add(p,offset3d)),depth:dot(add([x,y,top],offset3d),cam)+480,fill:'rgba(179,215,236,.35)',edge:false});
      }
    }
    parts.sort((a,b)=>a.depth-b.depth).forEach(f=>{path(f.points);c.fillStyle=f.fill;c.fill();
      if(f.edge){c.strokeStyle=diagram?'rgba(36,66,87,.40)':'rgba(11,37,53,.5)';c.lineWidth=.6;c.stroke();}
    });
    if(!diagram){
      const p1=project([91,32,top+1]),p2=project([mid,-30,half]);
      function callout(p,x,y,label,align){
        c.save();c.strokeStyle='rgba(158,196,216,.65)';c.lineWidth=.85;c.beginPath();c.moveTo(...p);
        const dir=align==='right'?-1:1;c.lineTo(x-dir*12,y);c.lineTo(x,y);c.stroke();
        c.fillStyle='#ffbe66';c.beginPath();c.arc(p[0],p[1],2.5,0,2*Math.PI);c.fill();
        c.fillStyle='#c2d8e5';c.font=(w>460?'13':'11')+'px Inter, Arial, sans-serif';c.textAlign=align;c.fillText(label,x,y-6);c.restore();
      }
      callout(p1,w*.91,Math.max(27,p1[1]-h*.12),'Платформа','right');
      callout(p2,w*.045,h*.68,'Ножницы','left');
    }
  }
  window.kursTables=[...document.querySelectorAll('canvas[data-scene]')];
  for(const canvas of window.kursTables){
    canvas._pose={x:0,y:0,progress:canvas.dataset.scene==='sequence'?.52:0};
    let frame=0;
    canvas.repaint=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(canvas);});};
    new ResizeObserver(canvas.repaint).observe(canvas);canvas.repaint();
  }
})();
