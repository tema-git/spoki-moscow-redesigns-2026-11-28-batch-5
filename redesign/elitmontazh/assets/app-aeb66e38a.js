'use strict';
(() => {
  const one=(s,el=document)=>el.querySelector(s);
  const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
  const clamp=(v,low=0,high=1)=>Math.min(high,Math.max(low,v));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const menu=one('.menutoggle'),nav=one('#mobile-nav');
  function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');nav.hidden=!open;}
  menu.addEventListener('click',()=>setMenu(nav.hidden));
  document.addEventListener('pointerdown',e=>{if(!nav.hidden&&!e.target.closest('header'))setMenu(false);});
  nav.addEventListener('click',()=>setMenu(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){setMenu(false);menu.focus();}});
  matchMedia('(max-width:1000px)').addEventListener('change',()=>setMenu(false));
  const magnetic=one('.head-contact');
  magnetic.addEventListener('pointermove',e=>{
    if(reduced.matches||!fine.matches)return;
    const r=magnetic.getBoundingClientRect();
    magnetic.style.setProperty('--magx',((e.clientX-r.left)/r.width-.5)*5+'px');
    magnetic.style.setProperty('--magy',((e.clientY-r.top)/r.height-.5)*4+'px');
  });
  magnetic.addEventListener('pointerleave',()=>{magnetic.style.removeProperty('--magx');magnetic.style.removeProperty('--magy');});
  document.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;
    const target=e.target.closest('.reactive');if(!target)return;
    const r=target.getBoundingClientRect();
    target.style.setProperty('--spotx',e.clientX-r.left+'px');
    target.style.setProperty('--spoty',e.clientY-r.top+'px');
  },{passive:true});
  const scene=one('[data-hero-art]'),sequence=one('[data-sequence]');
  if(scene||sequence){
    let pending=0,yaw=0,tilt=0,lastHero='',lastSection='';
    const control=one('#platform-height'),fixedArt=scene&&one('[data-draw]',scene);
    const sectionArt=sequence&&one('[data-draw]',sequence);
    const phaseItems=sequence?all('.steps li',sequence):[];
    function renderScene(){
      pending=0;
      if(scene){
        const rect=scene.getBoundingClientRect();
        if(rect.bottom>=0&&rect.top<=innerHeight){
          const base=Number(control.value)/100,drift=reduced.matches?0:clamp(scrollY/Math.max(innerHeight*.65,300))*.31;
          const value={lift:clamp(base-drift),yaw:reduced.matches?0:yaw,tilt:reduced.matches?0:tilt};
          const key=[value.lift,value.yaw,value.tilt].map(v=>v.toFixed(2)).join(' ');
          if(key!==lastHero){fixedArt.innerHTML=window.ElitLift.render('main',value);lastHero=key;}
        }
      }
      if(sequence){
        const r=sequence.getBoundingClientRect();
        if(r.top<innerHeight+60&&r.bottom>-60){
          const progress=reduced.matches?.55:clamp((innerHeight-r.top)/(innerHeight*.79+r.height*.46));
          const pos=progress<.17?.06:progress>.85?.96:.06+.9*(progress-.17)/.68;
          const phase=progress<.33?0:progress<.75?1:2;
          const key=pos.toFixed(2);
          if(key!==lastSection){sectionArt.innerHTML=window.ElitLift.render('seq',{lift:pos,side:true});lastSection=key;}
          phaseItems.forEach((el,i)=>el.classList.toggle('selected',phase===i));
        }
      }
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(renderScene);}
    if(scene){
      scene.addEventListener('pointermove',e=>{
        if(!fine.matches||reduced.matches)return;
        const r=scene.getBoundingClientRect();yaw=clamp((e.clientX-r.left)/r.width)*2-1;tilt=clamp((e.clientY-r.top)/r.height)*2-1;schedule();
      });
      scene.addEventListener('pointerleave',()=>{yaw=0;tilt=0;schedule();});
      control.addEventListener('input',schedule);
    }
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    reduced.addEventListener('change',schedule);schedule();
  }
  const photoDialog=one('#photo-dialog');
  if(photoDialog){
    const photos=all('.open-photo'),img=one('img',photoDialog),caption=one('figcaption',photoDialog);
    let ix=0,from=null;
    function show(n){ix=(n+photos.length)%photos.length;const p=photos[ix];img.src=p.dataset.full;img.alt=p.dataset.caption;caption.textContent=p.dataset.caption;}
    photos.forEach((p,i)=>p.addEventListener('click',()=>{from=p;show(i);photoDialog.showModal();one('.close-photo',photoDialog).focus();}));
    one('.close-photo',photoDialog).addEventListener('click',()=>photoDialog.close());
    const prev=one('.prev-photo',photoDialog),next=one('.next-photo',photoDialog);
    prev.hidden=next.hidden=photos.length<2;
    prev.addEventListener('click',()=>show(ix-1));next.addEventListener('click',()=>show(ix+1));
    photoDialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(ix+(e.key==='ArrowRight'?1:-1));}});
    photoDialog.addEventListener('click',e=>{if(e.target===photoDialog)photoDialog.close();});
    photoDialog.addEventListener('close',()=>{if(from)from.focus({preventScroll:true});});
  }
  const query=new URLSearchParams(location.search);
  const request=one('#request'),done=one('#request-done');
  function requestFor(text,focus=true){
    if(!request)return;
    done.hidden=true;request.hidden=false;
    request.elements.equipment.value=text;
    request.elements.equipment.setCustomValidity('');
    if(focus){
      request.elements.equipment.scrollIntoView({block:'center'});
      request.elements.equipment.focus({preventScroll:true});
    }
  }
  if(request){
    const item=query.get('item');
    if(item)requestFor(item.slice(0,2400),false);
    request.addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('');});
    request.addEventListener('submit',e=>{
      e.preventDefault();
      const names=request.elements;
      names.fullname.value=names.fullname.value.trim();names.equipment.value=names.equipment.value.trim();
      names.fullname.setCustomValidity(names.fullname.value.length<2?'Укажите имя, минимум две буквы.':'');
      names.equipment.setCustomValidity(names.equipment.value?'':'Опишите оборудование или задачу.');
      if(!request.reportValidity())return;
      request.reset();request.hidden=true;done.hidden=false;done.focus();
    });
    one('#request-again').addEventListener('click',()=>{done.hidden=true;request.hidden=false;request.reset();request.elements.equipment.focus();});
  }
  const chooser=one('#chooser');if(!chooser)return;
  const result=one('#sheet-result'),liftFields=one('#lift-fields'),tableFields=one('#table-fields'),customBox=one('#custom-table');
  const models=JSON.parse(one('#model-data').textContent);
  const lifts=JSON.parse(one('#lift-data').textContent);
  const byId=new Map(models.map(m=>[m.id,m]));
  const featured=models.find(m=>m.name==='TL 1000B');
  const qsModel=query.get('model');
  let selectedId=byId.has(qsModel)?qsModel:featured.id;
  const prices=n=>Number(n).toLocaleString('ru-RU');
  const modelOptions=[{id:'custom',label:'Индивидуальные размеры'},...models.map(m=>({id:m.id,label:m.name+' · '+prices(m.load)+' кг'}))];
  const modelButton=one('#model-toggle'),list=one('#model-list'),display=one('#selected-model');
  let active=0,term='',termTimer=0;
  const value=name=>chooser.elements.namedItem(name).value;
  const checked=(name,val)=>{const radio=all('input[name="'+name+'"]',chooser).find(el=>el.value===val);if(radio)radio.checked=true;};
  function closeList(focus=false){
    if(list.hidden)return;list.hidden=true;modelButton.setAttribute('aria-expanded','false');list.removeAttribute('aria-activedescendant');
    if(focus)modelButton.focus();
  }
  function setActive(n,scroll=true){
    active=clamp(n,0,modelOptions.length-1);Array.from(list.children).forEach((el,i)=>el.classList.toggle('active',active===i));
    const item=list.children[active];list.setAttribute('aria-activedescendant',item.id);
    if(scroll)list.scrollTop+=item.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/2+item.offsetHeight/2;
  }
  function positionList(){
    const r=modelButton.getBoundingClientRect(),head=document.querySelector('header').getBoundingClientRect().bottom;
    const below=innerHeight-r.bottom-10,above=r.top-head-10,up=below<205&&above>below;
    list.classList.toggle('above',up);list.style.maxHeight=Math.max(70,Math.min(265,up?above:below))+'px';
  }
  function openList(){
    if(!list.hidden)return;
    list.hidden=false;positionList();modelButton.setAttribute('aria-expanded','true');
    list.focus({preventScroll:true});setActive(modelOptions.findIndex(m=>m.id===selectedId));
  }
  function selectIndex(i){
    selectedId=modelOptions[i].id;closeList(true);sync();
  }
  const fragment=document.createDocumentFragment();
  modelOptions.forEach((m,i)=>{
    const el=document.createElement('div');el.textContent=m.label;el.id='opt-model-'+i;el.setAttribute('role','option');el.dataset.index=String(i);fragment.append(el);
  });list.append(fragment);
  modelButton.addEventListener('click',()=>list.hidden?openList():closeList(true));
  modelButton.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openList();}});
  list.addEventListener('click',e=>{const item=e.target.closest('[role=option]');if(item)selectIndex(Number(item.dataset.index));});
  list.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();closeList(true);return;}
    if(e.key==='Tab'){closeList(true);return;}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();selectIndex(active);return;}
    if(['ArrowDown','ArrowUp','Home','End','PageUp','PageDown'].includes(e.key)){
      e.preventDefault();const next={ArrowDown:active+1,ArrowUp:active-1,Home:0,End:modelOptions.length-1,PageUp:active-6,PageDown:active+6};
      setActive(next[e.key]);return;
    }
    if(e.key.length===1&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();term+=e.key.toLocaleLowerCase('ru');clearTimeout(termTimer);termTimer=setTimeout(()=>{term='';},700);
      const found=modelOptions.findIndex(m=>m.label.toLocaleLowerCase('ru').startsWith(term));if(found>=0)setActive(found);
    }
  });
  document.addEventListener('pointerdown',e=>{if(!list.hidden&&!e.target.closest('.model-select'))closeList();});
  window.addEventListener('resize',()=>{if(!list.hidden)positionList();});
  window.addEventListener('scroll',()=>{if(!list.hidden)positionList();},{passive:true});
  function available(box,enabled){
    box.hidden=!enabled;
    all('input,textarea,button',box).forEach(el=>el.disabled=!enabled);
  }
  function currentLift(){return lifts.find(m=>m[1]===Number(value('capacity'))&&((value('shaft')==='frame')===m[0].endsWith('М')));}
  function currentModel(){return byId.get(selectedId);}
  function sync(){
    const isLift=value('kind')==='lift',custom=selectedId==='custom';
    available(liftFields,isLift);available(tableFields,!isLift);available(customBox,!isLift&&custom);
    display.textContent=modelOptions.find(m=>m.id===selectedId).label;
    Array.from(list.children).forEach((el,i)=>el.setAttribute('aria-selected',String(modelOptions[i].id===selectedId)));
    const preview=one('#live-spec');const title=document.createElement('b');let subtitle='';
    if(isLift){const m=currentLift();if(value('maker')==='parnas'){title.textContent='Малый лифт «Парнас», '+value('capacity')+' кг';subtitle='Исполнение и габариты кабины согласуют по месту установки.';}else{title.textContent='ЩЛЗ '+m[0];subtitle='Кабина '+m[3]+' мм · шахта '+m[4]+' мм · 0,3 м/с';}}
    else if(custom){title.textContent='Стол по индивидуальным размерам';subtitle='Введите известные параметры. Остальные согласует отдел продаж.';}
    else {const m=currentModel();title.textContent=m.name;subtitle='Платформа '+prices(m.length)+' × '+prices(m.width)+' мм · '+(m.series==='auto'?'максимальная высота ':m.series==='used'?'ход платформы ':'высота подъёма ')+prices(m.rise)+' мм';}
    preview.replaceChildren(title,document.createTextNode(subtitle));
  }
  chooser.addEventListener('change',e=>{if(e.target.matches('input[type=radio]')){closeList();sync();}});
  const initKind=query.get('tip')==='stol'?'table':'lift';
  checked('kind',initKind);if(query.get('maker')==='parnas')checked('maker','parnas');if(query.get('cap')==='250')checked('capacity','250');
  if(query.get('shaft')==='frame')checked('shaft','frame');
  sync();
  function makeSheet(){
    const isLift=value('kind')==='lift';let title,rows=[];
    if(isLift){
      const [name,cap,shaft,cab,well,door]=currentLift();
      title='Малый грузовой лифт ЩЛЗ '+name;
      rows=[['Грузоподъёмность',cap+' кг'],['Исполнение',shaft],['Кабина, Ш × Г',cab+' мм'],['Шахта, Ш × Г',well+' мм'],['Проём двери',door+' мм'],['Скорость','0,3 м/с']];
      if(value('maker')==='parnas'){title='Малый грузовой лифт «Парнас»';rows=[['Грузоподъёмность',cap+' кг'],['Исполнение',shaft],['Кабина и шахта','Габариты согласуются по объекту']];}
      if(value('stops'))rows.push(['Остановки',value('stops')]);
      if(value('travel'))rows.push(['Высота подъёма на объекте',prices(value('travel'))+' мм']);
    }else{
      const m=currentModel();
      title=m?'Подъёмный стол '+m.name:'Подъёмный стол по индивидуальным размерам';
      if(m){
        rows=[['Грузоподъёмность',prices(m.load)+' кг'],['Платформа, Д × Ш',prices(m.length)+' × '+prices(m.width)+' мм'],[m.series==='auto'?'Максимальная высота':m.series==='used'?'Ход платформы':'Высота подъёма',prices(m.rise)+' мм'],['Высота в сложенном виде',prices(m.fold)+' мм']];
        if(m.stroke)rows.push(['Рабочий ход',prices(m.stroke)+' мм']);
        if(/\d/.test(m.price))rows.push(['Цена по каталогу','от '+m.price+' ₽, комплектация по запросу']);
      }else{
        for(const [key,label,unit] of [['customLoad','Масса груза','кг'],['customRise','Высота подъёма','мм'],['customLength','Длина платформы','мм'],['customWidth','Ширина платформы','мм']]){
          if(value(key))rows.push([label,prices(value(key))+' '+unit]);
        }
      }
      rows.push(['Установка',value('install')==='pit'?'В приямок':'На пол']);
    }
    if(value('building').trim())rows.push(['Назначение объекта',value('building').trim()]);
    if(value('details').trim())rows.push(['Особенности объекта',value('details').trim()]);
    return {title,rows};
  }
  let prepared=null;
  function plainText(sheet){return ['ЭлитМонтаж · Опросный лист',sheet.title,...sheet.rows.map(([k,v])=>k+' — '+v),'','Отдел продаж · info@emont.ru · +7 (495) 744-37-45'].join('\n');}
  chooser.addEventListener('submit',e=>{
    e.preventDefault();closeList();
    if(!chooser.reportValidity())return;
    prepared=makeSheet();
    one('#result-title').textContent=prepared.title;
    const target=one('#result-values');target.replaceChildren();
    prepared.rows.forEach(([k,v])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;row.append(dt,dd);target.append(row);});
    chooser.hidden=true;result.hidden=false;result.focus();document.documentElement.classList.add('print-sheet');
  });
  function edit(){
    result.hidden=true;chooser.hidden=false;document.documentElement.classList.remove('print-sheet');
    one('input[name=kind]:checked',chooser).focus();
  }
  one('#edit-sheet').addEventListener('click',edit);
  one('#new-sheet').addEventListener('click',()=>{chooser.reset();one('.more-fields').open=false;selectedId=featured.id;prepared=null;sync();edit();});
  one('#use-result').addEventListener('click',()=>{if(prepared)requestFor([prepared.title,...prepared.rows.map(([k,v])=>k+' — '+v)].join('\n'));});
  one('#print-sheet').addEventListener('click',()=>window.print());
  one('#save-sheet').addEventListener('click',()=>{
    if(!prepared)return;const blob=new Blob(['\uFEFF',plainText(prepared)],{type:'text/plain;charset=utf-8'}),href=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=href;a.download='elitmontazh-oprosny-list.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1500);
  });
})();
