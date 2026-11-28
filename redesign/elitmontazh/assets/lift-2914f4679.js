/* An orthographic product drawing. All of the mechanism shares the same pivot geometry. */
(function () {
  const fixed = value => Number(value).toFixed(2);
  const point = v => v.map(fixed).join(',');
  const mix = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t);
  const metal = ['#eef2f3','#a8b6bb','#677b84','#8599a1'];
  const frame = ['#e0e8ea','#9caeb5','#687e87','#536b75'];
  const blue = ['#91adbd','#347ba7','#164668','#276183'];
  const dark = ['#83969d','#455c66','#2e434c','#3c535e'];
  function render(prefix, options = {}) {
    const lift = options.lift ?? .75, yaw = options.yaw ?? 0, tilt=options.tilt ?? 0;
    const sideView=options.side ?? false;
    const vx=sideView?1.06:.94+yaw*.045, vy=sideView?.28:.73-yaw*.1;
    const dx=sideView?.07:.255+tilt*.025+yaw*.045, dy=sideView?-.23:-.49-tilt*.04+yaw*.035;
    const zz=sideView?1.04:.93;
    const project = (x,y,z) => [350+x*vx+y*vy,353+x*dx+y*dy-z*zz];
    const pp = pts => pts.map(v=>point(project(...v))).join(' ');
    const poly = (pts,fill,stroke='none',strokeWidth=.7) => '<polygon points="'+pp(pts)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+strokeWidth+'" stroke-linejoin="round"/>';
    const line = (a,b,color,width=1) => '<path d="M'+point(project(...a))+'L'+point(project(...b))+'" stroke="'+color+'" fill="none" stroke-width="'+width+'" stroke-linecap="round"/>';
    function box(x0,y0,z0,x1,y1,z1,colors){
      return poly([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],colors[2],'#314855',.55)+
        poly([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],colors[1],'#314855',.55)+
        poly([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],colors[0],'#607785',.6);
    }
    function rail(a,b,half,depth,palette){
      const [x,y,z]=a, [u,v,h]=b, len=Math.hypot(u-x,h-z);
      const sx=-(h-z)/len*half, sz=(u-x)/len*half;
      const near=[[x+sx,y-depth,z+sz],[u+sx,v-depth,h+sz],[u-sx,v-depth,h-sz],[x-sx,y-depth,z-sz]];
      const back=near.map(a=>[a[0],a[1]+depth*2,a[2]]);
      return poly([back[0],back[1],near[1],near[0]],palette[0],'#4e646c')+
        poly([near[1],back[1],back[2],near[2]],palette[2],'#41565d')+
        poly(near,palette[1],'#344a53')+
        line(mix(near[0],near[3],.15),mix(near[1],near[2],.15),palette[0],1.5)+
        line(mix(near[0],near[3],.84),mix(near[1],near[2],.84),palette[3],1.2);
    }
    function joint(x,y,z,r){
      const p=project(x,y,z); const ring=(rad,color,offset=0)=>'<ellipse cx="'+fixed(p[0]+offset)+'" cy="'+fixed(p[1])+'" rx="'+fixed(rad*.79)+'" ry="'+fixed(rad)+'" transform="rotate(-12 '+point(p)+')" fill="'+color+'"/>';
      return ring(r+1,'#3d535d')+ring(r,'#d6dfe2')+ring(r*.70,'#677a82')+ring(r*.45,'#e6e9e6')+ring(r*.25,'#62727a');
    }
    const h=68+142*lift;
    const span=Math.sqrt(320*320-(h-25)*(h-25));
    const left=-158,right=left+span, base=22, top=h;
    const pshadow=project(0,0,0);
    let s='<defs><filter id="'+prefix+'shadow" x="-45%" y="-80%" width="200%" height="270%"><feGaussianBlur stdDeviation="11"/></filter>';
    s+='<linearGradient id="'+prefix+'sheet" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#edf2f4"/><stop offset=".32" stop-color="#cbd6da"/><stop offset=".68" stop-color="#e1e8ea"/><stop offset="1" stop-color="#acbdc4"/></linearGradient>';
    const origin=project(-210,-115,h+25);
    s+='<pattern id="'+prefix+'tread" patternUnits="userSpaceOnUse" x="0" y="0" width="17" height="14" patternTransform="matrix('+[vx,dx,vy,dy,...origin].map(fixed).join(' ')+')"><path d="m1 3 5 -1 -2 2 -4 1z m8 7 2 -5 1 2 -1 4z" fill="#84969c" opacity=".64"/><path d="m1 3 5 -1 m3 8 2 -5" stroke="#fafcfd" stroke-width=".9"/></pattern></defs>';
    s+='<ellipse cx="'+pshadow[0]+'" cy="'+(pshadow[1]+15)+'" rx="224" ry="53" transform="rotate(7 '+point(pshadow)+')" filter="url(#'+prefix+'shadow)" fill="#394e59" opacity=".24"/>';
    // Bolted base with cross members, guide rails and rollers.
    for(const x of [-170,156])for(const y of [70,-92])s+=box(x,y,-7,x+26,y+25,2,dark);
    s+=box(-201,85,1,199,101,14,frame);
    for(const x of [-188,-40,62,174])s+=box(x,-94,4,x+13,96,14,frame);
    s+=box(-200,-104,0,202,-85,13,frame);
    s+=box(-201,-103,0,-187,100,13,frame)+box(186,-104,0,201,101,13,frame);
    s+=box(-172,-78,12,172,-70,18,dark)+box(-174,67,12,172,74,18,dark);
    const south=-74,north=76;
    for(const y of [north]){
      s+=rail([left,y,base],[right,y,top],10,7,frame)+rail([right,y-10,base],[left,y-10,top],10,7,metal);
      for(const x of [left,right]){s+=joint(x,y-18,top,7)+joint(x,y-18,base,9);}
      s+=joint((left+right)/2,y-19,(top+base)/2,13);
    }
    // A power pack, bright chrome piston rod, pressure hose and front scissor pair.
    s+=box(-136,0,12,-75,47,38,['#436e7e','#285567','#233f49']);
    s+=box(-106,8,38,-83,37,48,dark);
    const hydA=[-100,-17,26],end=[left+span*.65,8,base+(top-base)*.65];
    s+=rail(hydA,end,6,5,['#f7fbfc','#d5e1e5','#80959d','#788c95']);
    s+=rail(hydA,mix(hydA,end,.59),12,10,['#82a9ae','#407780','#345b61','#638f95']);
    s+=rail(mix(hydA,end,.52),mix(hydA,end,.61),14,11,dark);
    const hose0=project(-113,3,43),hose1=project(-141,-26,25),hose2=project(-100,-38,2),hose3=project(-77,-25,38);
    s+='<path d="M'+point(hose0)+' C'+[hose1,hose2,hose3].map(point).join(' ')+'" stroke="#243941" fill="none" stroke-width="3.2"/>';
    s+=rail([right,south+7,base],[left,south+7,top],11,7,frame);
    s+=rail([left,south-8,base],[right,south-8,top],11,7,metal);
    for(const x of [left,right])s+=joint(x,south-18,base,9)+joint(x,south-18,top,8);
    s+=joint((left+right)/2,south-19,(top+base)/2,14);
    for(const x of [-164,right-5])s+=box(x,-82,top-2,x+12,80,top+9,dark);
    s+=box(-203,85,top+2,204,102,top+15,blue);
    s+=box(-202,-103,top+1,203,-84,top+17,blue);
    s+=box(-210,-114,top+11,210,114,top+25,['url(#'+prefix+'sheet)','#2b78ac','#1b506e']);
    const topCorners=[[-210,-114,top+25],[210,-114,top+25],[210,114,top+25],[-210,114,top+25]];
    s+=poly(topCorners,'url(#'+prefix+'tread)','#60727b',1);
    s+=line([-210,-114,top+24],[210,-114,top+24],'#e1edf2',1.7);
    s+=line([210,-114,top+23],[210,114,top+23],'#95bdce',1.3);
    for(const x of [-188,-136,-38,55,142,189])s+=joint(x,-115,top+17,1.6);
    s+=poly([[-188,-115,top+12],[-156,-115,top+12],[-156,-115,top+20],[-188,-115,top+20]],'#e1edf0');
    s+=line([-184,-116,top+15],[-160,-116,top+15],'#57839a',1);
    return s;
  }
  const api={render};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  if(typeof window!=='undefined')window.ElitLift=api;
})();
