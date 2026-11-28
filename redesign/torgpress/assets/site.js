(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.body.dataset.root;
  const menuButton = $('.menu-button');
  const menu = $('#mobile-menu');
  function setMenu(open, returnFocus = false) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (returnFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) setMenu(false, true); });
  document.addEventListener('click', event => { if (!menu.hidden && !event.target.closest('.mast')) setMenu(false); });
  matchMedia('(min-width: 911px)').addEventListener('change', () => setMenu(false));

  let hovered = null, pointerFrame = 0, pointerEvent;
  function clearHover() {
    if (hovered) for (const key of ['--hx','--mx','--my','--magx','--magy']) hovered.style.removeProperty(key);
    hovered = null;
  }
  document.addEventListener('pointermove', event => {
    if (!fine.matches || reduced.matches) return;
    const target = event.target.closest('.hover-detail,.head-contact');
    if (hovered !== target) clearHover();
    hovered = target;
    if (!hovered) return;
    pointerEvent = event;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!hovered) return;
      const r = hovered.getBoundingClientRect();
      const x = (pointerEvent.clientX-r.left)/r.width, y = (pointerEvent.clientY-r.top)/r.height;
      hovered.style.setProperty('--hx', (x*100)+'%');
      hovered.style.setProperty('--mx', ((x-.5)*5)+'px');
      hovered.style.setProperty('--my', ((y-.5)*4)+'px');
      hovered.style.setProperty('--magx', ((x-.5)*7)+'px');
      hovered.style.setProperty('--magy', ((y-.5)*5)+'px');
    });
  },{passive:true});
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearHover(); });
  reduced.addEventListener('change', clearHover);

  const search = $('#catalog-search');
  if (search) {
    const cards = $$('[data-catalog] .product-card');
    search.addEventListener('input', () => {
      const terms = search.value.trim().toLocaleLowerCase('ru').split(/\s+/);
      let count = 0;
      for (const card of cards) {
        const matches = terms.every(term => card.textContent.toLocaleLowerCase('ru').includes(term));
        card.hidden = !matches;
        if (matches) count++;
      }
      $('#model-count').textContent = 'Найдено: '+count;
      $('#no-products').hidden = count !== 0;
    });
  }
  $$('.year-filters button').forEach(button => button.addEventListener('click', () => {
    for (const b of $$('.year-filters button')) b.setAttribute('aria-pressed',String(b === button));
    for (const card of $$('.all-news [data-year]')) card.hidden = button.dataset.yearFilter !== 'all' && card.dataset.year !== button.dataset.yearFilter;
  }));

  let lastImage;
  document.addEventListener('click', event => {
    const trigger=event.target.closest('[data-lightbox]');
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); lastImage=trigger;
    let dialog=$('.lightbox');
    if (!dialog) {
      dialog=document.createElement('dialog'); dialog.className='lightbox'; dialog.setAttribute('aria-label','Фотография');
      const img=document.createElement('img'), caption=document.createElement('p'), close=document.createElement('button');
      caption.className='caption';close.type='button';close.textContent='Закрыть';
      dialog.append(img,caption,close);document.body.append(dialog);
      close.addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click', e=>{if(e.target===dialog)dialog.close();});
      dialog.addEventListener('close',()=>{lastImage?.focus({preventScroll:true});});
    }
    const img=$('img',dialog);img.src=trigger.href;img.alt=trigger.dataset.title;
    $('.caption',dialog).textContent=img.alt;dialog.showModal();$('button',dialog).focus();
  });

  const process=$('.process');
  if (process && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:process,start:'top 96%',end:'bottom 35%',scrub:true,
        onUpdate:self=>{const index=Math.min(2, Math.floor(self.progress*3));$$('.process-steps li').forEach((el,i)=>el.classList.toggle('active',i===index));}
      },defaults:{ease:'none'}});
      tl.fromTo('.die-stock',{x:-110,y:64,opacity:.78},{x:0,y:0,opacity:1,duration:.38},0)
        .fromTo('.upper-die',{x:28,y:-85},{x:0,y:51,duration:.24},.16)
        .fromTo('.die-blank',{autoAlpha:0},{autoAlpha:1,duration:.05},.38)
        .fromTo('.offcut',{autoAlpha:0},{autoAlpha:1,duration:.05},.39)
        .to('.die-stock',{autoAlpha:0,duration:.04},.42)
        .to('.upper-die',{y:-102,duration:.22},.43)
        .to('.die-blank',{x:62,y:18,duration:.4},.6)
        .to('.offcut',{x:-43,y:52,opacity:.45,duration:.34},.63);
    });
    media.add('(prefers-reduced-motion: reduce)',()=>{
      gsap.set('.upper-die',{y:-78});gsap.set('.die-stock',{opacity:0});
      gsap.set('.die-blank',{x:43,y:10});gsap.set('.offcut',{x:-22,y:42});
    });
  }
  const requestForm=$('#request-form'), entry=$('#entry'), done=$('#form-done');
  let carriedFile=null;
  function fileLabel(input, fallback) {
    const label=input.closest('.upload');if(label) $('span', label).textContent=input.files?.[0]?.name||fallback;
  }
  function clearRequest() {
    if (!requestForm) return;
    requestForm.reset();carriedFile=null;fileLabel(requestForm.elements.attachment,'Приложить фото');
    entry.hidden=false;done.hidden=true;
  }
  if (requestForm) {
    const params=new URLSearchParams(location.search);
    requestForm.elements.topic.value=params.get('topic')?.slice(0,200)||'';
    requestForm.elements.message.value=params.get('model')?.slice(0,3000)||'';
    const attachment=requestForm.elements.attachment;
    attachment.addEventListener('change',()=>{carriedFile=attachment.files[0]||null;fileLabel(attachment,'Приложить фото');});
    requestForm.addEventListener('input',e=>{if(['person','topic','message'].includes(e.target.name))e.target.setCustomValidity('');});
    requestForm.addEventListener('submit',e=>{
      e.preventDefault();
      for (const name of ['person','topic','message']) {
        const input=requestForm.elements[name];input.setCustomValidity(input.value.trim()?'':'Заполните поле.');
      }
      if(!requestForm.reportValidity())return;
      requestForm.reset();carriedFile=null;fileLabel(attachment,'Приложить фото');entry.hidden=true;done.hidden=false;
      done.focus({preventScroll:true});$('#request').scrollIntoView({block:'start'});
    });
    requestForm.querySelector('[data-enable-submit]').disabled=false;
    $('#again').addEventListener('click',()=>{clearRequest();requestForm.elements.person.focus();});
  }
  const picker=$('[data-picker]');
  if (!picker) return;
  const equipment=$('#equipment-pick'),parts=$('#parts-pick'), resultTitle=$('[data-result-title]'),resultCopy=$('[data-result-copy]'), actions=$('.result-actions');
  let mode=picker.dataset.initial,draft=null;
  const equipmentOptions={
    cut:[{label:'WENHONG WH-1050S / WH-1050SS',slug:'wh-1050s-ss',min:[400,360],max:[1050,750],note:'Поле высечки до 1040 × 720 мм.'}],
    foil:[{label:'WENHONG WH-1050SF',slug:'wh-1050sf',min:[400,360],max:[1050,750],note:'Поле тиснения до 1020 × 720 мм.'}],
    fold:[{label:'WENHONG WH-1100',slug:'wh-1100',min:[400,360],max:[1100,1000],note:'Для картона и гофрокартона профилей B, E, A.'}],
    box:[
      {label:'SOLARCO ECOMATIC',slug:'ecomatic',min:[200,500],max:[2300,Infinity],note:'Картон 2–10 мм. Для исполнения DC минимальная длина — 600 мм.'},
      {label:'SOLARCO BOXMATIC',slug:'boxmatic',min:[300,500],max:[2300,Infinity],note:'Гофрокартон толщиной 2–14 мм.'},
      {label:'SOLARCO BOXMATIC Manual DCPE-D',slug:'boxmatic-manual',min:[300,600],max:[2300,Infinity],note:'Гофрокартон 2–14 мм, возможна флексопечать.'}
    ]
  };
  const operationName={cut:'Высечка',foil:'Тиснение',fold:'Фальцовка и склейка',box:'Производство гофрокоробов'};
  function node(tag,text,className) {
    const el=document.createElement(tag);el.textContent=text;
    if(className)el.className=className;
    return el;
  }
  function setIdle() {
    draft=null;actions.hidden=true;resultCopy.replaceChildren();
    resultTitle.textContent=mode==='parts'?'Проверка совместимости':'Проверка формата листа';
    resultCopy.append(node('p',mode==='parts'?'Для подбора специалисту понадобятся модель машины и артикул или фото нужной детали.':'Сопоставим ширину и длину с диапазоном форматов в технической карточке.'));
  }
  function changeMode(value) {
    mode=value;equipment.hidden=mode!=='equipment';parts.hidden=mode!=='parts';
    $('#part-error').hidden=true;setIdle();
  }
  $$('input[name="mode"]',picker).forEach(input=>input.addEventListener('change',()=>changeMode(input.value)));
  [equipment,parts].forEach(form=>form.addEventListener('input',e=>{
    if(e.target.setCustomValidity)e.target.setCustomValidity('');
    $('#part-error').hidden=true;if(draft)setIdle();
  }));
  parts.elements.photo.addEventListener('change',()=>{fileLabel(parts.elements.photo,'Выбрать фото');$('#part-error').hidden=true;parts.elements.partno.setCustomValidity('');});
  function present(title,body,topic,message,file=null) {
    resultTitle.textContent=title;resultCopy.replaceChildren(body);draft={topic,message,file};actions.hidden=false;
    if (matchMedia('(max-width:680px)').matches) resultTitle.scrollIntoView({block:'center'});
  }
  equipment.addEventListener('submit',event=>{
    event.preventDefault();if(!equipment.reportValidity())return;
    const op=equipment.elements.operation.value,w=Number(equipment.elements.width.value),l=Number(equipment.elements.namedItem('length').value),range=equipmentOptions[op];
    const matches=range.filter(item=>w>=item.min[0]&&l>=item.min[1]&&w<=item.max[0]&&l<=item.max[1]);
    const body=document.createDocumentFragment(),size=w+' × '+l+' мм';
    body.append(node('p',matches.length?'Подходят по формату '+size+'. Материал и комплектацию уточнит специалист.':'В проверяемой серии нет исполнения с подтверждённым форматом '+size+'. Передайте параметры для индивидуального подбора.'));
    if(matches.length){
      const list=node('ul','','match-list');body.append(list);
      for(const item of matches){
        const label=op==='box'?item.label+' '+(w<=1800?'18 / 23':'23'):item.label;
        const li=document.createElement('li'),a=node('a',label,'text-link');a.href=root+'catalog/'+item.slug+'.html';li.append(a,node('small',item.note));list.append(li);
      }
    }
    const label=matches.length?'Подходящий формат':'Нужна консультация';
    const description=operationName[op]+', лист '+size+'. '+(matches.length?'Проверить комплектацию: '+matches.map(item=>item.label+(op==='box'?(w<=1800?' 18 / 23':' 23'):'')).join(', ')+'.':'Прошу подобрать другое исполнение.');
    present(label,body,'Подбор оборудования',description);
  });
  parts.addEventListener('submit',event=>{
    event.preventDefault();
    const id=parts.elements.partno.value.trim(),machine=parts.elements.machine.value.trim(),type=parts.elements.part.value,file=parts.elements.photo.files[0];
    if(!machine){parts.elements.machine.setCustomValidity('Укажите модель машины.');parts.elements.machine.reportValidity();return;}
    if(!id&&!file){$('#part-error').hidden=false;parts.elements.partno.focus();return;}
    if(file && file.type && !file.type.startsWith('image/')){parts.elements.photo.setCustomValidity('Выберите файл изображения.');parts.elements.photo.reportValidity();return;}
    const body=document.createDocumentFragment();
    body.append(node('p',machine+' · '+type+'. '+(id?'Артикул '+id+'. ':'')+(file?'Выбрано фото '+file.name+'. ':'')),
      node('p','Специалист проверит совместимость детали и уточнит стоимость и срок поставки.'));
    present('Данные для подбора готовы',body,'Подбор запчасти',type+'. Модель: '+machine+'.'+(id?' Артикул: '+id+'.':'')+(file?' Фото детали: '+file.name+'.':''),file);
  });
  $('[data-restart]').addEventListener('click',()=>{
    equipment.reset();parts.reset();parts.elements.partno.setCustomValidity('');parts.elements.machine.setCustomValidity('');parts.elements.photo.setCustomValidity('');
    fileLabel(parts.elements.photo,'Выбрать фото');setIdle();
    const first=(mode==='parts'?parts:equipment).querySelector('input:checked');first?.focus();
  });
  $('[data-transfer]').addEventListener('click',()=>{
    if(!draft||!requestForm)return;
    if(entry.hidden)clearRequest();
    requestForm.elements.topic.value=draft.topic;requestForm.elements.message.value=draft.message;
    for(const key of ['topic','message'])requestForm.elements[key].setCustomValidity('');
    const upload=requestForm.elements.attachment;upload.value='';carriedFile=draft.file;
    if(carriedFile){try{const transfer=new DataTransfer();transfer.items.add(carriedFile);upload.files=transfer.files;}catch{}}
    $('span',upload.closest('.upload')).textContent=carriedFile?carriedFile.name:'Приложить фото';
    $('#request').scrollIntoView({block:'start'});requestForm.elements.person.focus({preventScroll:true});
  });
  for (const submit of picker.querySelectorAll('[data-enable-submit]')) submit.disabled=false;
  changeMode(mode);
})();
