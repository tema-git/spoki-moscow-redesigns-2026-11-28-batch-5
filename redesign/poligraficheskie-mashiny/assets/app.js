(() => {
  'use strict';
  const root=document.documentElement.dataset.root;
  const one=(s,el=document)=>el.querySelector(s);
  const all=(s,el=document)=>Array.from(el.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=matchMedia('(hover:hover) and (pointer:fine)');
  const norm=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
  const menu=one('.menu-panel');
  const menubtn=one('.menubtn');
  const menuPath=one('path',menubtn);
  function toggleMenu(open,restore=false){
    menu.hidden=!open;menubtn.setAttribute('aria-expanded',String(open));
    menubtn.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    menuPath.setAttribute('d',open?'m5 5 14 14m0-14L5 19':'M3 7h18M3 12h18M3 17h18');
    if(restore)menubtn.focus();
  }
  menubtn.addEventListener('click',()=>toggleMenu(menu.hidden));
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.site-header'))toggleMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggleMenu(false,true);}});
  menu.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false);});
  document.addEventListener('focusin',e=>{if(!menu.hidden&&!e.target.closest('.site-header'))toggleMenu(false);});
  const magnetic=one('.magnet');
  function react(e){
    if(!pointer.matches||reduced.matches)return;
    const el=e.target.closest('[data-react],.magnet');
    if(!el)return;
    const b=el.getBoundingClientRect();
    const x=Math.max(-1,Math.min(1,(e.clientX-b.left)/Math.max(b.width,1)*2-1));
    const y=Math.max(-1,Math.min(1,(e.clientY-b.top)/Math.max(b.height,1)*2-1));
    if(el===magnetic)el.firstElementChild.style.transform='translate('+x*3+'px,'+y*2+'px)';
    else{el.style.setProperty('--mx',x.toFixed(2));el.style.setProperty('--my',y.toFixed(2));}
  }
  document.addEventListener('pointermove',react,{passive:true});
  document.addEventListener('pointerout',e=>{
    const el=e.target.closest?.('[data-react],.magnet');
    if(!el||el.contains(e.relatedTarget))return;
    if(el===magnetic)el.firstElementChild.style.transform='';
    else{el.style.removeProperty('--mx');el.style.removeProperty('--my');}
  });
  for(const section of all('.filter-list')){
    const entries=all('[data-entry]',section);
    const index=entries.map(el=>norm(el.dataset.match));
    const input=one('[data-search]',section), reset=one('[data-search-reset]',section);
    const more=one('[data-more]',section),empty=one('.empty-result',section),counter=one('[data-result-count]',section);
    const limit=Number(section.dataset.limit);
    let max=limit;
    function filter(focusNew=false){
      const words=norm(input.value).split(' ').filter(Boolean);
      let matched=0,shown=0,firstNew;
      entries.forEach((el,i)=>{
        const hit=words.every(w=>index[i].includes(w));
        if(hit)matched++;
        const show=hit&&matched<=max;
        if(show)shown++;
        if(show&&el.hidden&&!firstNew)firstNew=el;
        el.hidden=!show;
      });
      more.hidden=matched<=shown;empty.hidden=matched>0;reset.hidden=!input.value;
      counter.textContent=matched?'Показано '+shown+' из '+matched:'Найдено 0';
      if(focusNew&&firstNew)one('a',firstNew)?.focus({preventScroll:true});
    }
    input.addEventListener('input',()=>{max=limit;filter();});
    reset.addEventListener('click',()=>{input.value='';max=limit;filter();input.focus();});
    more.addEventListener('click',()=>{max+=limit;filter(true);});
    filter();
  }
  const dialog=one('.photo-dialog'),lightPhotos=all('[data-lightbox]');
  let current=0,opener=null;
  function showPhoto(i){
    current=(i+lightPhotos.length)%lightPhotos.length;
    const a=lightPhotos[current],img=one('img',dialog);
    img.src=a.href;img.alt=one('img',a)?.alt||'Фотография';
    one('.light-count',dialog).textContent=(current+1)+' / '+lightPhotos.length;
    one('.light-nav',dialog).hidden=lightPhotos.length<2;
  }
  lightPhotos.forEach((a,i)=>a.addEventListener('click',e=>{
    if(typeof dialog.showModal!=='function')return;
    e.preventDefault();opener=a;showPhoto(i);dialog.showModal();one('.xbtn',dialog).focus();
  }));
  one('.xbtn',dialog).addEventListener('click',()=>dialog.close());
  one('[data-prev]',dialog).addEventListener('click',()=>showPhoto(current-1));
  one('[data-next]',dialog).addEventListener('click',()=>showPhoto(current+1));
  dialog.addEventListener('close',()=>{one('img',dialog).removeAttribute('src');opener?.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showPhoto(current+1);if(e.key==='ArrowLeft')showPhoto(current-1);});
  const process=one('#process');
  if(process){
    const roll=one('#diagram-roll'),web=one('#diagram-web'),knife=one('#diagram-knife'),sheet=one('#diagram-sheet'),stack=one('#diagram-stack');
    const steps=all('.process-steps li',process);
    const clamp=n=>Math.max(0,Math.min(1,n));
    const length=web.getTotalLength();
    let pending=false;
    function paint(){
      pending=false;const b=process.getBoundingClientRect();
      if(b.bottom<0||b.top>innerHeight)return;
      const t=reduced.matches ? 0.95 : clamp((innerHeight-b.top)/(innerHeight*.60+b.height*.82));
      const feed=clamp(t/.55),cut=clamp((t-.28)/.39),delivery=clamp((t-.48)/.48);
      roll.setAttribute('transform','rotate('+(-feed*136)+' 108 140)');
      web.setAttribute('stroke-dasharray',length);
      web.setAttribute('stroke-dashoffset',length*(1-(.19+.81*feed)));
      knife.setAttribute('transform','translate(0 '+(cut<.5?cut*51:(1-cut)*51)+')');
      sheet.setAttribute('transform','translate('+delivery*120+' '+(delivery*delivery*29)+')');
      stack.setAttribute('transform','translate(0 '+(1-delivery)*9+')');
      steps.forEach((s,i)=>s.classList.toggle('active',i===(t<.33?0:t<.64?1:2)));
    }
    function refresh(){if(!pending){pending=true;requestAnimationFrame(paint);}}
    addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh);reduced.addEventListener('change',refresh);paint();
  }
  const selector=one('#selector-form');
  const arrowHTML='<svg class="ico arr" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h14m-6-6 6 6-6 6"/></svg>';
  function make(tag,cls,text=''){const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;}
  function makeLink(label,url,cls){
    const a=make('a',cls,label);a.href=url;a.insertAdjacentHTML('beforeend',arrowHTML);return a;
  }
  if(selector){
    const config=JSON.parse(one('#picker-data').textContent);
    const preview=one('#picker-preview'),placeholder=preview.innerHTML;
    const materials=one('#mat-options'),roles=one('#roll-group'),run=one('#run-size');
    const active=name=>Number(selector.elements[name].value);
    const operation=()=>config.operations[active('op')];
    const option=()=>operation().options[active('mat')];
    function invalidate(){if(preview.querySelector('.selector-result'))preview.innerHTML=placeholder;}
    function materialChoices(){
      materials.replaceChildren();
      operation().options.forEach(([text],i)=>{
        const label=make('label','chip');const input=document.createElement('input');
        input.type='radio';input.name='mat';input.value=String(i);input.checked=i===0;
        label.append(input,make('span','',text));materials.append(label);
      });
      one('#run-unit').textContent=operation().unit;
    }
    function toggleRoles(){roles.hidden=option()[1]!==8287;roles.disabled=roles.hidden;}
    selector.addEventListener('change',e=>{
      if(e.target.name==='op'){materialChoices();one('input[value="2"]',roles).checked=true;}
      toggleRoles();invalidate();
    });
    run.addEventListener('input',invalidate);
    selector.addEventListener('submit',e=>{
      e.preventDefault();if(!selector.reportValidity())return;
      let [material,id]=option();if(id===8287&&active('roles')===4)id=8302;
      const machine=config.models[id],n=Number(run.value);
      const result=make('div','selector-result');result.tabIndex=-1;
      const pic=make('img','');pic.src=root+machine.photo;pic.alt=id===8302?'Общий вид серии GUOWANG GW S-140':machine.name;result.append(pic);
      if(id===8302)result.append(make('p','photo-caption','Общий вид серии GUOWANG GW S-140.'));
      result.append(make('p','eyeline',machine.type),make('h3','',machine.name));
      result.append(make('p','',machine.facts));
      const job=operation().name+' · '+material+' · '+n.toLocaleString('ru-RU')+' '+operation().unit;
      result.append(make('p','result-meta',job));
      if(id===14097){
        const mins=Math.ceil(n/7500*60);
        result.append(make('p','note','При паспортном максимуме 7 500 листов в час обработка тиража займёт около '+mins.toLocaleString('ru-RU')+' мин. Приладка и остановки увеличивают время.'));
      }
      if(!machine.demo)result.append(make('p','note','Для этой модели показ и место осмотра согласуются отдельно.'));
      const ctx=new URLSearchParams({task:job});
      const req=new URLSearchParams({model:machine.name,task:job,purpose:machine.demo?'Демонстрация':'Предложение'});
      const actions=make('div','actions');
      actions.append(makeLink(machine.demo?'Подготовить показ':'Обсудить машину',root+'contacts.html?'+req+'#request','btn primary'),makeLink('Карточка машины',root+machine.route+'?'+ctx,'textlink'));
      const restart=make('button','btn secondary','Начать заново');restart.type='button';
      restart.addEventListener('click',()=>{
        selector.reset();materialChoices();toggleRoles();preview.innerHTML=placeholder;one('input[name=op]',selector).focus();
      });
      result.append(actions,restart);preview.replaceChildren(result);
      result.focus({preventScroll:true});
      if(innerWidth<731)preview.scrollIntoView({block:'start',behavior:'instant'});
    });
    toggleRoles();
  }
  const params=new URLSearchParams(location.search);
  const job=(params.get('task')||'').slice(0,700);
  if(job&&one('.detail-head')){
    all('.detail-head a[href*="contacts.html?"],.model-variants a').forEach(a=>{
      const url=new URL(a.href);url.searchParams.set('task',job);a.href=url.href;
    });
  }
  const request=one('#request-form');
  if(request){
    const name=one('#request-name'),contact=one('#request-contact'),model=one('#request-model'),task=one('#request-task');
    const success=one('#request-success');
    const purpose=params.get('purpose');if(purpose==='Предложение')request.elements.purpose.value=purpose;
    model.value=(params.get('model')||'').slice(0,230);task.value=job;
    function field(el,reason){
      el.setAttribute('aria-invalid',String(Boolean(reason)));
      document.getElementById(el.getAttribute('aria-describedby')).textContent=reason;
    }
    [name,contact].forEach(el=>el.addEventListener('input',()=>field(el,'')));
    request.addEventListener('submit',e=>{
      e.preventDefault();
      const who=name.value.trim(),how=contact.value.trim();
      const digits=how.replace(/\D/g,'');
      const phone=/^\+?[\d()\s.-]+$/.test(how)&&digits.length>=7&&digits.length<=15;
      const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(how);
      field(name,who?'':'Укажите имя.');field(contact,phone||email?'':'Укажите телефон с кодом города или действующий адрес почты.');
      if(!who||!(phone||email)){(!who?name:contact).focus();return;}
      const summary=[request.elements.purpose.value,model.value.trim(),task.value.trim()].filter(Boolean).join(' · ');
      one('#request-summary').textContent=summary;
      const action=one('a',success);
      if(request.elements.purpose.value==='Предложение'){action.href='tel:+74956681057';one('span',action).textContent='Позвонить в офис';}
      else {action.href='tel:+79850690374';one('span',action).textContent='Позвонить в демозал';}
      request.hidden=true;success.hidden=false;success.focus();
    });
    one('#request-reset').addEventListener('click',()=>{
      request.reset();model.value='';task.value='';field(name,'');field(contact,'');one('#request-summary').textContent='';
      success.hidden=true;request.hidden=false;one('input[name=purpose]',request).focus();
    });
  }
})();
