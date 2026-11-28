(() => {
  'use strict';
  const one = (selector, node = document) => node.querySelector(selector);
  const all = (selector, node = document) => [...node.querySelectorAll(selector)];
  const prefix = document.body.dataset.root;
  const query = new URLSearchParams(location.search);
  const originalFocus = new WeakMap();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  function el(tag, text, cls) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (cls) item.className = cls;
    return item;
  }
  const clean = value => value.toLocaleLowerCase('ru').replaceAll('ё','е').replaceAll('k','к').replaceAll('c','с').replace(/[^0-9a-zа-я]+/gi,'');
  function setMenu(open, restore=false) {
    const button = one('.menu-toggle');
    one('#nav-panel').hidden = !open;
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    if(restore)button.focus();
  }
  one('.menu-toggle').addEventListener('click',e=>setMenu(e.currentTarget.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{if(!e.target.closest('.site-header') || e.target.closest('.site-header a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!one('#nav-panel').hidden)setMenu(false,true);});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header')&&!one('#nav-panel').hidden)setMenu(false);});
  const magnetic = one('.head-contact');
  magnetic.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;
    const r=magnetic.getBoundingClientRect();
    magnetic.firstElementChild.style.transform='translate('+((e.clientX-r.left)/r.width-.5)*6+'px,'+((e.clientY-r.top)/r.height-.5)*5+'px)';
  });
  magnetic.addEventListener('pointerleave',()=>magnetic.firstElementChild.style.transform='');
  function openDialog(d,from,focus) {
    if(d.open)return;
    originalFocus.set(d,from);d.showModal();
    document.documentElement.style.overflow='hidden';
    if(focus)focus.focus({preventScroll:true});
  }
  for(const d of all('dialog')){
    d.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){e.preventDefault();e.stopPropagation();d.close();}},true);
    d.addEventListener('close',()=>{
      if(!one('dialog[open]'))document.documentElement.style.overflow='';
      const target=originalFocus.get(d);if(target && target.isConnected)target.focus({preventScroll:true});
    });
    d.addEventListener('click',e=>{
      if(e.target.closest('[data-close]'))d.close();
      else if(e.target===d){
        const r=d.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
      }
    });
  }
  const galleryDialog=one('#image-dialog');
  let photos=[], selectedPhoto=0;
  function showPhoto(i) {
    selectedPhoto=(i+photos.length)%photos.length;
    const b=photos[selectedPhoto], img=one('#large-image');
    img.src=b.dataset.full;img.alt=b.dataset.caption;
    one('#large-caption').textContent=b.dataset.caption;
    one('#gallery-count').textContent=(selectedPhoto+1)+' из '+photos.length;
    one('.photo-steps').hidden=photos.length<2;
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('.photo-open');if(!b)return;
    photos=all('.photo-open',b.closest('.gallery-grid'));showPhoto(photos.indexOf(b));
    openDialog(galleryDialog,b,one('[data-close]',galleryDialog));
  });
  one('#photo-prev').addEventListener('click',()=>showPhoto(selectedPhoto-1));
  one('#photo-next').addEventListener('click',()=>showPhoto(selectedPhoto+1));
  galleryDialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showPhoto(selectedPhoto+(e.key==='ArrowRight'?1:-1));}
  });
  galleryDialog.addEventListener('close',()=>one('#large-image').removeAttribute('src'));
  const catalogInput=one('#catalog-filter');
  if(catalogInput){
    catalogInput.addEventListener('input',()=>{
      const q=clean(catalogInput.value),pane=one('#search-results'),s=one('#search-status');pane.replaceChildren();
      if(!q){s.textContent='';return;}
      const hit=(window.kursCatalog||[]).filter(v=>clean(v.name).includes(q));
      s.textContent=hit.length?'Найдено позиций: '+hit.length:'Совпадений нет. Попробуйте часть названия или номер модели.';
      const frag=document.createDocumentFragment();
      for(const item of hit){
        const a=el('a',item.name,'row-item');a.href=prefix+item.url;
        const small=el('small',item.group);a.append(small);frag.append(a);
      }pane.append(frag);
    });
  }
  let assignedDraft='';
  const order=one('#request-form'),task=one('#req-task');
  function orderDraft(value) {
    if(!order)return;
    order.hidden=false;one('#req-success').hidden=true;
    task.value=value;assignedDraft=value;task.removeAttribute('aria-invalid');one('#req-error').textContent='';
    const field=one('#req-name');
    field.focus({preventScroll:true});order.closest('.request-box').scrollIntoView({block:'start',behavior:'instant'});
  }
  function resetAssigned() {
    if(task && assignedDraft && task.value===assignedDraft){task.value='';}
    assignedDraft='';
  }
  function fail(field,msg,id) {
    field.setAttribute('aria-invalid','true');one(id).textContent=msg;
    field.focus();return false;
  }
  const questionnaire=one('#questionnaire');
  if(questionnaire){
    questionnaire.addEventListener('submit',e=>{
      e.preventDefault();const values=[];
      for(const field of all('.question-field',questionnaire)){
        const text=one('input[data-field]',field);
        if(text && text.value.trim())values.push(text.dataset.field+' — '+text.value.trim());
        else if(!text){
          const radio=one('input:checked',field);
          if(radio)values.push(one('legend',field).textContent+' — '+radio.value);
        }
      }
      if(!values.length){one('#question-error').textContent='Укажите хотя бы один параметр заказа.';one('input',questionnaire).focus();return;}
      one('#question-error').textContent='';
      orderDraft(one('.inner-title h1').textContent+'\n'+values.join('\n'));
    });
  }
  if(order){
    order.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');one('#req-error').textContent='';});
    order.addEventListener('submit',e=>{
      e.preventDefault();
      const person=one('#req-name'), email=one('#req-email');
      if(!person.value.trim())return fail(person,'Укажите ваше имя.','#req-error');
      if(!email.value.trim() || !email.validity.valid)return fail(email,'Укажите корректный адрес электронной почты.','#req-error');
      if(!task.value.trim())return fail(task,'Опишите задачу или перенесите параметры из подбора.','#req-error');
      order.hidden=true;one('#req-error').textContent='';one('#req-success').hidden=false;one('#req-success').focus();
    });
    one('#req-reset').addEventListener('click',()=>{
      order.reset();assignedDraft='';order.hidden=false;one('#req-success').hidden=true;
      one('#req-name').focus();
    });
  }
  const builder=one('#builder-form');
  if(builder){
    const models=window.kursModels||{},fallback='psk-1000-1810-1350';
    const find=one('#find-model'), list=one('#model-options'), dialog=one('#model-dialog'),choose=one('#choose-model');
    const width=one('#table-width'), count=one('#table-count'), result=one('#build-result'), summary=one('#build-summary');
    let id=Object.hasOwn(models,query.get('model'))?query.get('model'):fallback;
    let prepared='';
    function invalidate(){
      result.hidden=true;prepared='';one('#builder-error').textContent='';resetAssigned();
    }
    function update(idNext){
      id=idNext;const m=models[id];if(!m)return;
      const f=m.fields, widths=(f['Ширина (B)'].match(/\d+/g)||[]).map(Number);
      const low=widths[0], high=widths.at(-1);
      width.min=low;width.max=high;width.value=low;width.readOnly=low===high;
      width.removeAttribute('aria-invalid');width.setAttribute('aria-describedby','width-hint');
      one('#width-hint').textContent=low===high?'Фиксированная ширина':'По карточке: '+low+'–'+high+' мм';
      one('#model-label').textContent=m.name;one('#preview-name').textContent=m.name;
      one('#preview-diagram').src=prefix+m.image;one('#preview-diagram').alt='Чертёж серии. '+m.capacity;
      one('#preview-link').href=prefix+m.url;
      const rows=[['Грузоподъёмность группы',m.capacity],['Длина платформы',f['Длина (L)']],['Верхнее положение',f['Высота (H max)']],['Ориентировочная цена',f['Ориентировочная цена']]];
      const dl=el('dl',undefined,'specs');for(const [k,v] of rows){const row=el('div');row.append(el('dt',k),el('dd',v));dl.append(row);}
      one('#preview-spec').replaceChildren(dl);invalidate();
    }
    function options(){
      const q=clean(find.value),frag=document.createDocumentFragment();
      const visible=Object.entries(models).filter(([,m])=>!q||clean(m.name).includes(q)||clean(m.capacity).includes(q));
      for(const [key,m] of visible){
        const b=el('button',undefined,'option');b.type='button';b.dataset.model=key;b.setAttribute('aria-pressed',String(key===id));
        b.append(el('strong',m.name),el('small',m.capacity+' · '+m.fields['Высота (H max)']));frag.append(b);
      }
      list.replaceChildren(frag);one('#model-matches').textContent=visible.length?'Моделей: '+visible.length:'Такая модель не найдена.';
    }
    choose.addEventListener('click',()=>{find.value='';options();openDialog(dialog,choose,find);list.scrollTop=0;});
    find.addEventListener('input',options);
    dialog.addEventListener('keydown',e=>{
      const buttons=all('.option',list);
      if(!buttons.length)return;
      const idx=buttons.indexOf(document.activeElement);
      if(e.key==='Enter'&&document.activeElement===find){e.preventDefault();buttons[0].click();return;}
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key) || ((e.key==='Home'||e.key==='End')&&document.activeElement===find))return;
      e.preventDefault();let next=0;
      if(e.key==='ArrowUp')next=idx<=0?buttons.length-1:idx-1;
      if(e.key==='ArrowDown')next=(idx+1)%buttons.length;
      if(e.key==='End')next=buttons.length-1;
      buttons[next].focus();
    });
    list.addEventListener('click',e=>{const opt=e.target.closest('button[data-model]');if(opt){update(opt.dataset.model);dialog.close();}});
    builder.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');invalidate();});
    builder.addEventListener('submit',e=>{
      e.preventDefault();const m=models[id], f=m.fields;
      if(!width.value || !width.validity.valid)return fail(width,'Введите ширину из диапазона модели: '+width.min+'–'+width.max+' мм.','#builder-error');
      if(!count.value || !count.validity.valid || !Number.isSafeInteger(count.valueAsNumber))return fail(count,'Количество должно быть целым положительным числом.','#builder-error');
      const where=one('input[name=location]:checked',builder).value;
      prepared=[m.name+' · '+count.value+' шт.','Грузоподъёмность группы — '+m.capacity,'Длина платформы — '+f['Длина (L)']+', выбранная ширина — '+width.value+' мм.','Высота платформы — от '+f['Высота (h min)']+' до '+f['Высота (H max)']+'.','Время подъёма — '+f['Время подъёма']+', мощность привода — '+f['Мощность привода']+'.','Место установки — '+where.toLowerCase()+'.','Ориентировочная цена одной модели — '+f['Ориентировочная цена']+'.'].join('\n');
      summary.textContent=prepared;result.hidden=false;result.focus();
    });
    one('#builder-reset').addEventListener('click',()=>{builder.reset();count.removeAttribute('aria-invalid');update(fallback);choose.focus();});
    one('#transfer-model').addEventListener('click',()=>{if(prepared)orderDraft(prepared);});
    update(id);
    if(order&&query.get('item')&&window.kursItems){
      const item=window.kursItems[query.get('item')];
      if(typeof item==='string'){task.value=item;assignedDraft=item;}
    }
  }
  let target=null;
  function resetPointer(node){
    for(const key of ['--rx','--ry','--px','--py'])node.style.removeProperty(key);
  }
  document.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;
    const node=e.target.closest('.reacts,.builder-model,.company-row,.contact-text,.sheet-figure,.photo-open');
    if(target!==node){if(target)resetPointer(target);target=node;}
    if(!node)return;
    const r=node.getBoundingClientRect(), x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    node.style.setProperty('--rx',((x-.5)*13).toFixed(1)+'px');node.style.setProperty('--ry',((y-.5)*9).toFixed(1)+'px');
    node.style.setProperty('--px',(x*100).toFixed(1)+'%');node.style.setProperty('--py',(y*100).toFixed(1)+'%');
  },{passive:true});
  document.addEventListener('pointerleave',()=>{if(target)resetPointer(target);target=null;});
  if(!window.kursTables?.length)return;
  const hc=one('canvas[data-scene=hero]'),sc=one('canvas[data-scene=sequence]');
  function pose(canvas,params){if(canvas?._pose){Object.assign(canvas._pose,params);canvas.repaint();}}
  const stage=hc.closest('.canvas-stage');
  stage.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;
    const r=stage.getBoundingClientRect();pose(hc,{x:2*(e.clientX-r.left)/r.width-1,y:2*(e.clientY-r.top)/r.height-1});
  },{passive:true});
  stage.addEventListener('pointerleave',()=>pose(hc,{x:0,y:0}));
  let triggers=[];
  function motion(){
    triggers.forEach(t=>t.kill());triggers=[];
    const setSeq=v=>{
      pose(sc,{progress:v});
      const spans=all('.seq-track>span'),bars=all('.seq-track i');
      spans.forEach((el,i)=>el.classList.toggle('phase-current',i===(v<.28?0:v<.63?1:2)));
      bars.forEach((el,i)=>el.style.width=(100*Math.max(0,Math.min(1,(v-i*.5)*2))).toFixed(1)+'%');
    };
    if(reduced.matches){pose(hc,{x:0,y:0,progress:0});setSeq(.86);return;}
    if(window.gsap&&window.ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      triggers=[
        ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom top',onUpdate:s=>pose(hc,{progress:s.progress})}),
        ScrollTrigger.create({trigger:'.sequence',start:'top 95%',end:'bottom 26%',onUpdate:s=>setSeq(s.progress)})
      ];setSeq(triggers[1].progress);
    }
  }
  motion();reduced.addEventListener('change',motion);document.fonts.ready.then(()=>{window.ScrollTrigger?.refresh();hc.repaint();sc.repaint();});
})();
