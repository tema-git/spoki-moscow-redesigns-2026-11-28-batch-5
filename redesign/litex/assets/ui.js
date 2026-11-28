(() => {
  'use strict';
  const $=(sel,parent=document)=>parent.querySelector(sel);
  const $$=(sel,parent=document)=>[...parent.querySelectorAll(sel)];
  const all=window.litexCatalog || [];
  const byId=new Map(all.map(p=>[p.id,p]));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const element=(tag,cls,txt)=>{
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(txt!==undefined)e.textContent=txt;
    return e;
  };
  // Return focus to the menu after Escape and collapse it when the breakpoint changes.
  const menu=$('.menu-toggle'),nav=$('#mobile-nav');
  function menuState(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    nav.hidden=!open;
  }
  menu.addEventListener('click',()=>menuState(nav.hidden));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!nav.contains(e.target))menuState(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){menuState(false);menu.focus();}});
  matchMedia('(min-width: 1021px)').addEventListener('change',()=>menuState(false));
  const magnet=$('.head-contact');
  magnet.addEventListener('pointermove',e=>{
    if(!fine.matches||reduce.matches)return;
    const r=magnet.getBoundingClientRect();
    magnet.style.setProperty('--mx',((e.clientX-r.left)/r.width*5-2.5)+'px');
    magnet.style.setProperty('--my',((e.clientY-r.top)/r.height*4-2)+'px');
  });
  magnet.addEventListener('pointerleave',()=>{magnet.style.removeProperty('--mx');magnet.style.removeProperty('--my');});

  for(const card of $$('.follow')){
    let x=0,y=0,frame=0;
    const paint=()=>{
      frame=0;card.style.setProperty('--px',(x*100)+'%');card.style.setProperty('--py',(y*100)+'%');
      card.style.setProperty('--tilt',((x-.5)*2.6)+'deg');card.style.setProperty('--rise',((y-.5)*3)+'px');
      card.style.setProperty('--edge','1');
    };
    card.addEventListener('pointermove',e=>{
      if(!fine.matches||reduce.matches)return;
      const r=card.getBoundingClientRect();x=clamp((e.clientX-r.left)/r.width);y=clamp((e.clientY-r.top)/r.height);
      if(!frame)frame=requestAnimationFrame(paint);
    },{passive:true});
    card.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;
      for(const v of ['--edge','--tilt','--rise'])card.style.removeProperty(v);
    });
  }
  const scenes=$$('.scroll-scene'),hero=$('.hero'),stage=$('.bell-stage');
  let scrollFrame=0,fallX=0,fallY=0;
  function updateStages(){
    scrollFrame=0;
    if(stage&&!stage.classList.contains('rendered')){
      const amount=reduce.matches?0:clamp(-hero.getBoundingClientRect().top/hero.offsetHeight);
      stage.style.setProperty('--fy',(fallX*16+amount*10)+'deg');stage.style.setProperty('--fz',(fallY*2+amount*-8)+'deg');
    }
    for(const sc of scenes){
      const rect=sc.getBoundingClientRect(),h=innerHeight;
      if(rect.top>h+120||rect.bottom< -120)continue;
      const p=reduce.matches?1:clamp((h-rect.top)/(Math.min(h,rect.height)*.55+h*.65));
      const join=clamp(p*1.5),assemble=clamp((p-.09)*1.48),tongue=clamp((p-.29)*1.43);
      sc.style.setProperty('--beam',((1-join)*-24)+'px');
      sc.style.setProperty('--lift',((1-assemble)*38)+'px');
      sc.style.setProperty('--b0',((1-assemble)*-86)+'px');sc.style.setProperty('--b1',((1-assemble)*-22)+'px');sc.style.setProperty('--b2',((1-assemble)*47)+'px');
      sc.style.setProperty('--tongue',((1-tongue)*62)+'px');
      $$('.stage-labels span',sc).forEach((a,i)=>a.classList.toggle('active',i===Math.min(2,Math.floor(p*3))));
    }
  }
  function requestScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateStages);}
  if(scenes.length||stage){
    window.addEventListener('scroll',requestScroll,{passive:true});window.addEventListener('resize',requestScroll);
    reduce.addEventListener('change',requestScroll);requestScroll();
  }
  if(stage){
    stage.addEventListener('pointermove',e=>{if(stage.classList.contains('rendered')||reduce.matches)return;const b=stage.getBoundingClientRect();fallX=2*(e.clientX-b.left)/b.width-1;fallY=2*(e.clientY-b.top)/b.height-1;requestScroll();},{passive:true});
    stage.addEventListener('pointerleave',()=>{fallX=fallY=0;requestScroll();});
  }
  // Local copies are real recordings supplied by the foundry. Never synthesize a sample.
  let audio=null,playing=null;
  function markAudio(btn,value){btn?.setAttribute('aria-pressed',String(value));}
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-audio]');if(!btn)return;
    if(!audio){
      audio=new Audio();audio.preload='none';
      audio.addEventListener('ended',()=>{markAudio(playing,false);playing=null;});
      audio.addEventListener('error',()=>{if(playing){markAudio(playing,false);let msg=$('.audio-message',playing.parentElement);if(!msg){msg=element('small','audio-message','Запись не удалось загрузить. Попробуйте ещё раз.');msg.setAttribute('role','status');playing.after(msg);}}playing=null;});
    }
    const old=playing;audio.pause();markAudio(old,false);playing=null;
    if(old===btn)return;
    audio.src=new URL(btn.dataset.audio,document.baseURI).href;playing=btn;
    audio.play().then(()=>{if(playing===btn){markAudio(btn,true);document.dispatchEvent(new Event('bellstrike'));}})
      .catch(()=>{if(playing===btn){markAudio(btn,false);playing=null;}});
  });
  window.addEventListener('pagehide',()=>{if(audio){audio.pause();markAudio(playing,false);playing=null;}});
  for(const slider of $$('[data-slider]')){
    const slides=$$('.slide',slider),count=$('[data-slide-count]',slider);let index=0;
    for(const b of $$('[data-slide]',slider))b.addEventListener('click',()=>{
      index=(index+(b.dataset.slide==='next'?1:-1)+slides.length)%slides.length;
      slides.forEach((s,i)=>s.hidden=i!==index);count.textContent=(index+1)+' / '+slides.length;
    });
  }
  // A listbox keeps the trigger focused while its active option is announced.
  let openChoice=null;
  function choice(root,onChange) {
    const trigger=$('[role=combobox]',root),box=$('[role=listbox]',root),label=$('.field-label',root),value=trigger.querySelector('span');
    let data=[],selected=0,active=0,typed='',lastKey=0;
    const api={set,close};
    function position(){
      const r=trigger.getBoundingClientRect(),minTop=$('.top').getBoundingClientRect().bottom+8;
      const above=Math.max(40,r.top-minTop-6),below=Math.max(40,innerHeight-r.bottom-12);
      const up=below<150&&above>below;
      box.classList.toggle('up',up);root.style.setProperty('--opt-space',Math.min(245,up?above:below)+'px');
    }
    function highlight(scroll=true){
      [...box.children].forEach((o,i)=>{o.classList.toggle('current',i===active);o.setAttribute('aria-selected',String(i===selected));});
      const opt=box.children[active];if(!opt)return;
      trigger.setAttribute('aria-activedescendant',opt.id);
      if(scroll){
        const top=opt.offsetTop,bottom=top+opt.offsetHeight;
        if(top<box.scrollTop)box.scrollTop=top;
        else if(bottom>box.scrollTop+box.clientHeight)box.scrollTop=bottom-box.clientHeight;
      }
    }
    function open(){
      if(!data.length)return;
      if(openChoice&&openChoice!==api)openChoice.close();
      active=selected;openChoice=api;position();box.hidden=false;trigger.setAttribute('aria-expanded','true');highlight();
    }
    function close(){box.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant');if(openChoice===api)openChoice=null;}
    function choose(i){selected=i;value.textContent=data[i].label;close();trigger.focus({preventScroll:true});onChange(data[i].value);}
    function set(arr,current,title){
      close();data=arr;selected=Math.max(0,data.findIndex(x=>x.value===current));active=selected;
      if(title)label.textContent=title;
      value.textContent=data[selected]?.label||'Выбрать';
      box.replaceChildren(...data.map((x,i)=>{const o=element('div','',x.label);o.id=box.id+'-'+i;o.dataset.index=i;o.setAttribute('role','option');o.setAttribute('aria-selected',String(i===selected));return o;}));
    }
    trigger.addEventListener('click',()=>box.hidden?open():close());
    box.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault();});
    box.addEventListener('click',e=>{const opt=e.target.closest('[role=option]');if(opt)choose(Number(opt.dataset.index));});
    trigger.addEventListener('keydown',e=>{
      if(e.key==='Tab'){close();return;}
      if(e.key==='Escape'){if(!box.hidden){e.preventDefault();close();}return;}
      if(['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(e.key)){
        e.preventDefault();
        if(box.hidden){open();return;}
        if(e.key==='Enter'||e.key===' '){choose(active);return;}
        if(e.key==='Home')active=0;else if(e.key==='End')active=data.length-1;else active=clamp(active+(e.key==='ArrowDown'?1:-1),0,data.length-1);
        highlight();return;
      }
      if(e.key.length===1&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
        const now=performance.now();typed=now-lastKey<700?typed+e.key:e.key;lastKey=now;
        if(box.hidden)open();
        const idx=data.findIndex(x=>x.label.toLocaleLowerCase('ru').startsWith(typed.toLocaleLowerCase('ru')));
        if(idx>=0){active=idx;highlight();}
      }
    });
    document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close();},{passive:true});
    window.addEventListener('resize',()=>{if(!box.hidden)position();});
    window.addEventListener('scroll',()=>{if(!box.hidden)position();},{passive:true});
    return api;
  }
  const requestUrl=new URL('contacts/#request',document.baseURI);
  const storageKey='litex.selection.v1';
  function validRows(value){
    if(!Array.isArray(value))return [];
    return value.filter(r=>r&&byId.has(r.id)).map(r=>{
      const p=byId.get(r.id);return {id:p.id,icon:p.icons.includes(r.icon)?r.icon:'',qty:Number.isSafeInteger(r.qty)&&r.qty>0?r.qty:1};
    });
  }
  let draft=[];
  if(all.length){
    try{draft=validRows(JSON.parse(sessionStorage.getItem(storageKey)||'[]'));}catch{}
    const pending=new URLSearchParams(location.search).get('selection');
    if(pending){try{draft=validRows(JSON.parse(pending));history.replaceState(null,'',location.pathname+location.hash);}catch{}}
  }
  function storeDraft(){try{sessionStorage.setItem(storageKey,JSON.stringify(draft));return true;}catch{return false;}}
  let sending=false;
  function add(p,icon){
    if(sending)return;sending=true;
    const entry=draft.find(row=>row.id===p.id&&row.icon===icon);
    if(entry)entry.qty+=1;else draft.push({id:p.id,icon:icon||'',qty:1});
    if(!storeDraft())requestUrl.searchParams.set('selection',JSON.stringify(draft));
    location.assign(requestUrl.href);
  }
  window.addEventListener('pageshow',e=>{
    sending=false;
    if(e.persisted&&all.length){try{draft=validRows(JSON.parse(sessionStorage.getItem(storageKey)||'[]'));renderDraft();}catch{}}
  });
  const iconOptions=p=>[{value:'',label:'Без выбора иконы'},...p.icons.map(n=>({value:n,label:n}))];
  const builder=$('[data-builder]');
  if(builder){
    let selected,icon='';
    const root=builder;
    const modelChoice=choice($('[data-choice=model]',root),id=>{selected=byId.get(id);icon='';refresh();});
    const iconChoice=choice($('[data-choice=icon]',root),v=>{icon=v;render();});
    function group(){
      const kind=$('input[name=kind]:checked',root).value,series=Number($('input[name=series]:checked',root).value);
      return series+(kind==='set'?2:0);
    }
    function refresh(){
      const items=all.filter(p=>p.group===group());
      if(!items.length)return;
      if(!items.includes(selected)){selected=items[0];icon='';}
      modelChoice.set(items.map(p=>({value:p.id,label:p.group<2?p.mass+' кг':'№'+p.number+' · '+p.weights.join(', ')+' кг'})),selected.id,selected.group<2?'Масса колокола':'Номер и состав набора');
      $('[data-icon-wrap]',root).hidden=!selected.icons.length;
      if(selected.icons.length)iconChoice.set(iconOptions(selected),icon);else icon='';
      render();
    }
    function render(){
      const p=selected,photo=$('[data-result-photo]',root);
      if(photo.dataset.id!==p.id){
        photo.replaceChildren();
        if(p.photo){const img=element('img');img.src=p.photo;img.alt=p.title;photo.append(img);}photo.dataset.id=p.id;
      }
      $('[data-result-series]',root).textContent='Серия «'+p.series+'»';
      $('[data-result-title]',root).textContent=p.group<2?('Колокол '+p.mass+' кг'):('Набор №'+p.number);
      $('[data-result-facts]',root).textContent=p.group<2?[p.tone,p.diameter&&'Диаметр '+p.diameter].filter(Boolean).join(' · '):p.weights.join(', ')+' кг. Сумма по составу '+p.mass+' кг.';
      $('[data-result-price]',root).textContent=p.price||'По запросу';
      const individual=p.group<2&&p.mass>=56&&!p.icons.length?'Оформление для этой массы уточняется на заводе.':'';
      $('[data-result-note]',root).textContent=[p.agree?'Окончательная цена по согласованию.':'',p.note,individual].filter(Boolean).join(' ');
      $('[data-result-link]',root).href=p.url;
      $('[data-result-status]',root).textContent=p.title+', '+p.price+(p.agree?', цена по согласованию':'')+(icon?', икона '+icon:'');
    }
    for(const radio of $$('input[type=radio]',root))radio.addEventListener('change',refresh);
    $('.reset-picker',root).addEventListener('click',()=>{
      for(const f of $$('.segment',root))$('input',f).checked=true;
      selected=null;icon='';refresh();
    });
    $('[data-add-selected]',root).addEventListener('click',()=>add(selected,icon));
    refresh();
  }
  const detail=$('[data-product]');
  if(detail){
    const p=byId.get(detail.dataset.product);let icon='';
    const selector=$('[data-choice=icon]',detail);
    if(p&&selector)choice(selector,v=>icon=v).set(iconOptions(p),'');
    $('[data-add-detail]',detail).addEventListener('click',()=>{if(p)add(p,icon);});
  }
  function renderDraft(){
    for(const node of $$('[data-draft]')){
      node.replaceChildren();
      if(!draft.length){
        node.append(element('p','draft-empty','Можно обратиться с общим вопросом или добавить колокол из каталога.'));
      }else{
        for(const [i,row] of draft.entries()){
          const p=byId.get(row.id);if(!p)continue;
          const entry=element('div','draft-item'),copy=element('div'),strong=element('strong','',p.title+(row.qty>1?' × '+row.qty:''));
          const weights=p.group>=2?'Состав: '+p.weights.join(', ')+' кг. ':'Масса '+p.mass+' кг. ';
          copy.append(strong,element('p','',weights+p.price+' за '+(p.group>=2?'набор':'колокол')+(p.agree?'. Цена по согласованию.':'.')));
          if(p.note)copy.append(element('p','',p.note));
          if(row.icon)copy.append(element('p','','Икона: '+row.icon));
          const remove=element('button');remove.type='button';remove.setAttribute('aria-label','Убрать '+p.title);
          remove.innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
          remove.addEventListener('click',()=>{draft.splice(i,1);storeDraft();renderDraft();const focusable=node.querySelector('button,a');focusable?.focus();});
          entry.append(copy,remove);node.append(entry);
        }
      }
      const a=element('a','text-link draft-extra',draft.length?'Добавить из каталога':'Выбрать в каталоге');a.href='./#podbor';node.append(a);
    }
  }
  renderDraft();
  const form=$('.request-form');
  if(form){
    const name=$('#visitor-name'),contact=$('#visitor-contact'),note=$('#visitor-note'),error=$('.validation',form);
    const displayError=(field,message)=>{
      error.id='request-error';error.textContent=message;error.hidden=false;
      field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','request-error');field.focus();
    };
    form.addEventListener('submit',e=>{
      e.preventDefault();
      for(const input of [name,contact]){input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');}
      if(!name.value.trim()){displayError(name,'Введите имя.');return;}
      const value=contact.value.trim(),digits=value.replace(/\D/g,'');
      const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phone=/^\+?[\d\s().-]+$/.test(value)&&digits.length>=7&&digits.length<=15;
      if(!email&&!phone){displayError(contact,'Укажите электронную почту или телефон с кодом города.');return;}
      error.hidden=true;form.hidden=true;const success=$('.form-success');success.hidden=false;
      form.reset();success.focus({preventScroll:true});success.scrollIntoView({block:'nearest'});
    });
    for(const input of [name,contact,note])input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');error.hidden=true;});
    $('[data-again]').addEventListener('click',()=>{
      draft=[];storeDraft();renderDraft();$('.form-success').hidden=true;form.hidden=false;form.reset();name.focus({preventScroll:true});
    });
  }
  const filter=$('[data-filter]'),list=$('[data-filter-list]');
  if(filter&&list){
    const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[\u00a0\s]+/g,' ').trim();
    const items=[...list.children].map(node=>({node,haystack:normalize(node.textContent)}));
    filter.addEventListener('input',()=>{
      const query=normalize(filter.value),terms=query.split(' ').filter(Boolean);
      let count=0;
      for(const item of items){item.node.hidden=!terms.every(w=>item.haystack.includes(w));if(!item.node.hidden)count++;}
      const label=$('[data-no-results]');if(label)label.hidden=count!==0;
    });
  }
  let light=null,lightItems=[],current=0,opener=null;
  const icon=type=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="'+({close:'m6 6 12 12M18 6 6 18',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7'}[type])+'"/></svg>';
  function renderLight(){
    const a=lightItems[current],img=$('img',light);
    img.src=a.href;img.alt=a.dataset.caption||a.querySelector('img')?.alt||'';
    $('p',light).textContent=img.alt+(lightItems.length>1?' · '+(current+1)+' / '+lightItems.length:'');
    for(const b of $$('.light-controls button',light))b.hidden=lightItems.length<2;
  }
  function moveLight(delta){current=(current+delta+lightItems.length)%lightItems.length;renderLight();}
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-enlarge]');if(!a||e.ctrlKey||e.metaKey||!window.HTMLDialogElement)return;
    e.preventDefault();
    if(!light){
      light=element('dialog','lightbox');light.setAttribute('aria-label','Просмотр фотографии');document.body.append(light);
      light.innerHTML='<div class="light-body"><button class="light-close" aria-label="Закрыть фотографию">'+icon('close')+'</button><img alt=""><div class="light-controls"><button data-dir="-1" aria-label="Предыдущая фотография">'+icon('prev')+'</button><p aria-live="polite"></p><button data-dir="1" aria-label="Следующая фотография">'+icon('next')+'</button></div></div>';
      $('.light-close',light).addEventListener('click',()=>light.close());
      for(const b of $$('[data-dir]',light))b.addEventListener('click',()=>moveLight(Number(b.dataset.dir)));
      light.addEventListener('keydown',ev=>{if(['ArrowRight','ArrowLeft'].includes(ev.key)){ev.preventDefault();moveLight(ev.key==='ArrowRight'?1:-1);}});
      light.addEventListener('click',ev=>{if(ev.target===light||ev.target.classList.contains('light-body'))light.close();});
      light.addEventListener('close',()=>opener?.focus({preventScroll:true}));
    }
    opener=a;const group=a.closest('[data-lightbox-group]');
    lightItems=group?$$('[data-enlarge]',group):[a];current=Math.max(0,lightItems.indexOf(a));renderLight();light.showModal();$('.light-close',light).focus();
  });
})();
