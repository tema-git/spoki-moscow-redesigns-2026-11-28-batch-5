'use strict';
const one=(s,el=document)=>el.querySelector(s);
const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const limit=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const vector='<svg class="icon arr" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';

function navigation(){
 const btn=one('.menu-button'), menu=one('.menu-panel');
 function show(open){
  btn.setAttribute('aria-expanded',String(open));
  btn.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  menu.hidden=!open;
 }
 btn.addEventListener('click',()=>show(menu.hidden));
 menu.addEventListener('click',()=>show(false));
 document.addEventListener('click',e=>{if(!e.target.closest('.mast'))show(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);btn.focus();}});
 matchMedia('(max-width: 870px)').addEventListener('change',()=>show(false));
 const contacts=one('.contact-button');
 contacts.addEventListener('pointermove',e=>{
  if(motion.matches||!fine.matches)return;
  const r=contacts.getBoundingClientRect();
  contacts.style.setProperty('--magx',((e.clientX-r.left)/r.width-.5)*5+'px');
  contacts.style.setProperty('--magy',((e.clientY-r.top)/r.height-.5)*4+'px');
 });
 contacts.addEventListener('pointerleave',()=>{contacts.style.removeProperty('--magx');contacts.style.removeProperty('--magy');});
}
function lightbox(){
 const dialog=one('.lightbox'),img=one('img',dialog),cap=one('.lightbox-caption',dialog);
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-photo]');
  if(!a||!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  const label=one('img',a)?.alt||a.textContent.trim()||'Оборудование';
  img.src=a.href;img.alt=label;cap.textContent=label;
  dialog.showModal();one('button',dialog).focus({preventScroll:true});
 });
 one('.lightbox-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>img.removeAttribute('src'));
}
function modelIndex(){
 const input=one('#model-search');if(!input)return;
 const check=one('#show-archive'),rows=all('.index-list li'),count=one('.index-count');
 const normalized=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]/gu,'');
 const keys=rows.map(r=>normalized(r.dataset.key));
 function search(){
  const q=normalized(input.value);let n=0;
  rows.forEach((r,i)=>{const visible=(check.checked||r.dataset.archive==='0')&&keys[i].includes(q);r.hidden=!visible;if(visible)n++;});
  count.textContent='Найдено позиций: '+n;
  one('.empty-search').hidden=n!==0;
 }
 input.addEventListener('input',search);check.addEventListener('change',search);search();
}
function selector(){
 const box=one('#picker');if(!box)return;
 const data=JSON.parse(one('#pick-data').textContent),content=one('#pick-content'),counter=one('#pick-counter'),path=one('#pick-path'),tools=one('.pick-tools',box);
 const opening=content.innerHTML;
 const profiles={
  mini:{label:'Мини-прачечная',ops:['wash','dry','iron','aux']},
  industry:{label:'Промышленная прачечная',ops:['wash','spin','dry','iron','aux']},
  self:{label:'Самообслуживание',ops:['wash','dry','pair']},
  cleaner:{label:'Химчистка',ops:['clean','stain','aqua','finish']}
 };
 const opNames={wash:'Стирка',dry:'Сушка',iron:'Глажение',aux:'Перевозка белья',spin:'Отжим',pair:'Стирка и сушка в колонне',clean:'Химическая чистка',stain:'Пятновыведение',aqua:'Аквачистка',finish:'Финишная обработка'};
 const states={dried:['После сушки','Прямое бельё, остаточная влажность до 25%'],spun:['После отжима','Прямое бельё, остаточная влажность до 50%'],clothes:['Фасонные изделия','Одежда и текстиль сложной формы']};
 const results={mini:{wash:['asko'],dry:['askodry'],aux:['aux']},industry:{wash:['vo11','vo25'],spin:['lc'],dry:['vs15'],aux:['aux']},self:{wash:['haier','asko'],dry:['haierdry','askodry'],pair:['haier','haierdry']},cleaner:{clean:['lvh','union'],stain:['pony'],aqua:['aqua','finish'],finish:['finish','pony']}};
 const ironing={dried:['vg'],spun:['vk'],clothes:['lelit']};
 const state={profile:'',op:'',fabric:''};
 function option(attr,k,label,desc=''){return '<button type="button" class="pick-option" data-'+attr+'="'+k+'"><span><b>'+label+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</span>'+vector+'</button>';}
 function reset(){state.profile='';state.op='';state.fabric='';render();}
 function render(){
  const profile=profiles[state.profile];tools.hidden=!profile;
  if(!profile){counter.textContent='Шаг 1';path.textContent='Тип предприятия';content.innerHTML=opening;}
  else if(!state.op){
   counter.textContent='Шаг 2';path.textContent=profile.label;content.innerHTML='<h3>Какая операция нужна?</h3><div class="pick-options">'+profile.ops.map(k=>option('op',k,opNames[k])).join('')+'</div>';
  }else if(state.op==='iron'&&!state.fabric){
   counter.textContent='Шаг 3';path.textContent=profile.label+' / Глажение';content.innerHTML='<h3>В каком состоянии бельё?</h3><div class="pick-options">'+Object.entries(states).map(([k,v])=>option('fabric',k,v[0],v[1])).join('')+'</div>';
  }else{
   const ids=state.op==='iron'?ironing[state.fabric]:results[state.profile][state.op];
   const subject=[profile.label,opNames[state.op],state.fabric?states[state.fabric][1]:''].filter(Boolean).join(' · ');
   counter.textContent='Результат';path.textContent=subject;
   const note=state.fabric==='dried'?'Для предварительно подсушенного прямого белья подходит гладильный каток.':state.fabric==='spun'?'Отжатое прямое бельё с остаточной влажностью до 50% можно подать в сушильно-гладильный каландр.':state.fabric==='clothes'?'Для рукавов, воротников и фасонного текстиля используют гладильный стол.':state.op==='pair'?'Стиральную и сушильную машины Haier устанавливают в колонну с помощью соединительного элемента.':state.profile==='self'?'Подключение к системе оплаты и состав комплекта согласуйте с офисом.':'Выберите карточку, чтобы посмотреть характеристики и условия конкретного исполнения.';
   content.innerHTML='<h3>Подходящее оборудование</h3><p class="result-note">'+note+'</p><div class="result-machines">'+ids.map(k=>{
    const m=data[k];return '<a class="pick-machine" href="'+m.url+'"><img width="'+m.w+'" height="'+m.h+'" alt="'+m.alt.replace(/"/g,'&quot;')+'" src="'+m.image+'"><div><strong>'+m.name+'</strong><span>'+m.fact+(m.price?' · '+m.price:'')+'</span></div>'+vector+'</a>';
   }).join('')+'</div><a class="button primary pick-request"><span>Обсудить подбор в Москве</span>'+vector+'</a>';
   const href=new URL('moskva.html',document.baseURI);
   href.searchParams.set('zakaz',subject+'\n'+ids.map(k=>data[k].name+' — 1 шт.').join('\n'));href.hash='contacts';one('.pick-request',content).href=href.href;
  }
  content.focus({preventScroll:true});
  if(content.getBoundingClientRect().top<parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header'))+6)box.scrollIntoView({block:'start'});
 }
 box.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.profile){state.profile=btn.dataset.profile;state.op='';state.fabric='';render();}
  else if(btn.dataset.op){state.op=btn.dataset.op;state.fabric='';render();}
  else if(btn.dataset.fabric){state.fabric=btn.dataset.fabric;render();}
  else if(btn.matches('.pick-reset'))reset();
  else if(btn.matches('.pick-back')){if(state.fabric)state.fabric='';else if(state.op)state.op='';else state.profile='';render();}
 });
}
function formFlow(){
 const f=one('.demo-form');if(!f)return;
 const fields=f.elements,holder=one('.form-state'),done=one('.form-result'),err=one('.form-error',f),order=fields.order;
 const seeded=new URLSearchParams(location.search).get('zakaz');
 if(seeded)order.value=seeded.slice(0,1500);
 one('fieldset',f).disabled=false;
 const labels={company:'Укажите название организации.',person:'Укажите ваше имя.',phone:'Укажите телефон для связи. Введите от 7 до 15 цифр.',order:'Укажите интересующие модели и количество или опишите задачу подбора.'};
 function invalid(field){const v=field.value.trim();return !v||(field.name==='phone'&&(!/^[+\d\s().-]+$/.test(v)||!/^\d{7,15}$/.test(v.replace(/\D/g,''))));}
 f.addEventListener('input',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'){e.target.removeAttribute('aria-invalid');if(!one('[aria-invalid=true]',f))err.textContent='';}});
 f.addEventListener('submit',e=>{
  e.preventDefault();
  const errors=Object.keys(labels).map(k=>fields[k]).filter(invalid);
  for(const k of Object.keys(labels))fields[k].removeAttribute('aria-invalid');
  if(errors.length){for(const field of errors)field.setAttribute('aria-invalid','true');err.textContent=labels[errors[0].name];errors[0].focus();return;}
  const s=one('.request-summary');s.textContent='Организация: '+fields.company.value.trim()+'\nКонтактное лицо: '+fields.person.value.trim()+'\nТелефон: '+fields.phone.value.trim()+'\n\n'+order.value.trim();
  holder.hidden=true;done.hidden=false;done.focus({preventScroll:true});if(done.getBoundingClientRect().top<65)done.scrollIntoView({block:'center'});
 });
 one('.form-again').addEventListener('click',()=>{f.reset();order.value='';err.textContent='';one('.request-summary').textContent='';done.hidden=true;holder.hidden=false;fields.company.focus();});
}
function responsiveArt(){
 const hero=one('.hero'),fig=one('.machine-scene'),scene=one('.process-section');
 if(!hero||!fig||!scene)return;
 const planes=Object.fromEntries(all('[data-plane]',fig).map(el=>[el.dataset.plane,el]));
 const perf=one('#perforations',fig),wash=one('.stage-wash',scene),dry=one('.stage-dry',scene),iron=one('.stage-iron',scene),cloth=one('.fabric-load',scene),out=one('.fabric-finish',scene);
 let mx=0,my=0,frame=0;
 function drawCabinet(progress){
  const yaw=.47+mx*.25+progress*.15,pitch=.155-my*.09+progress*.035;
  const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=1.12;
  function project([x,y,z]){
   x-=148;y-=171;z-=87;
   return [285+scale*(x*co-z*si),226+scale*(y*cp+(x*si+z*co)*sp)];
  }
  function plane(el,origin,xAxis,yAxis){
   const a=project(origin),b=project(origin.map((v,i)=>v+xAxis[i])),c=project(origin.map((v,i)=>v+yAxis[i]));
   el.setAttribute('transform','matrix('+[b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]].map(v=>v.toFixed(5)).join(' ')+')');
  }
  plane(planes.backfoot,[265,337,13],[1,0,0],[0,1,0]);
  plane(planes.side,[296,0,174],[0,0,-1],[0,1,0]);
  plane(planes.top,[0,0,0],[1,0,0],[0,0,1]);
  plane(planes.front,[0,0,174],[1,0,0],[0,1,0]);
  const angle=progress*1.14,dx=Math.cos(angle),dz=Math.sin(angle),hinge=54;
  plane(planes.door,[hinge*(1-dx),0,182-hinge*dz],[dx,0,dz],[0,1,0]);
  perf.setAttribute('transform','rotate('+(mx*16+progress*75)+' 148 201)');
 }
 function paint(){
  frame=0;const h=hero.getBoundingClientRect(),s=scene.getBoundingClientRect();
  if(h.bottom>=-10&&h.top<innerHeight)drawCabinet(motion.matches?0:limit(-h.top/(h.height*.83)));
  if(s.top<innerHeight+4&&s.bottom>0){
   const t=motion.matches?.75:limit((innerHeight-s.top)/(innerHeight*.8+s.height*.45));
   const spread=motion.matches?0:1-limit(t/.57);
   wash.style.transform='translate('+(-36*spread)+'px,'+(10*spread)+'px)';
   dry.style.transform='translateY('+(-21*spread)+'px)';
   iron.style.transform='translate('+(42*spread)+'px,'+(9*spread)+'px)';
   one('.spin-wash',wash).style.transform='rotate('+t*100+'deg)';one('.spin-dry',dry).style.transform='rotate('+(-18+34*t)+'deg)';
   const stations=[[0,33,152],[.23,76,136],[.46,245,140],[.73,271,137],[.93,431,150],[1,439,162]];
   const j=stations.findIndex((a,i)=>i>0&&a[0]>=t),seg=j<0?stations.length-1:j,[t0,x0,y0]=stations[seg-1],[t1,x1,y1]=stations[seg];
   const f=(t-t0)/(t1-t0);
   cloth.style.transform='translate('+(x0+(x1-x0)*f)+'px,'+(y0+(y1-y0)*f-7*Math.sin(Math.PI*f))+'px)';
   out.style.opacity=String(.16+.84*limit((t-.65)/.3));
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
 function track(e){
  if(!fine.matches||motion.matches)return;
  const r=fig.getBoundingClientRect();mx=limit((e.clientX-r.left)/r.width,0,1)*2-1;my=limit((e.clientY-r.top)/r.height,0,1)*2-1;
  fig.style.setProperty('--px',((mx+1)*50)+'%');fig.style.setProperty('--py',((my+1)*50)+'%');schedule();
 }
 fig.addEventListener('pointermove',track);
 fig.addEventListener('pointerleave',()=>{mx=0;my=0;schedule();});
 drawCabinet(0);paint();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});motion.addEventListener('change',()=>{mx=0;my=0;drawCabinet(0);schedule();});
}
function localReactions(){
 let previous=null;
 document.addEventListener('pointermove',e=>{
  if(!fine.matches||motion.matches)return;
  const el=e.target.closest('.home-cat,.product-card,.cat-tile,.project,.case-grid figure,.offer,.price-line,.contact-copy,.picker-box');
  if(previous!==el&&previous){previous.style.removeProperty('--liftx');previous.style.removeProperty('--lifty');previous.style.removeProperty('--glow');}
  previous=el;if(!el)return;
  const r=el.getBoundingClientRect(),x=limit((e.clientX-r.left)/r.width),y=limit((e.clientY-r.top)/r.height);
  el.style.setProperty('--liftx',((x-.5)*11)+'px');el.style.setProperty('--lifty',((y-.5)*7)+'px');el.style.setProperty('--glow',(x*100)+'%');
 },{passive:true});
}
navigation();lightbox();modelIndex();selector();formFlow();responsiveArt();localReactions();
