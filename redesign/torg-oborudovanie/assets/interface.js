(() => {
  'use strict';
  const root = new URL(document.documentElement.dataset.root, location.href);
  const local = path => new URL(path, root).href;
  const $ = (query, parent = document) => parent.querySelector(query);
  const $$ = (query, parent = document) => [...parent.querySelectorAll(query)];
  const q = new URLSearchParams(location.search);
  const el = (tag, text, cls) => {const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a;};
  const changeLink = (link,path) => {link.href=local(path);return link;};
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [key,val] of Object.entries({class:'ico',width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','aria-hidden':'true'}))svg.setAttribute(key,val);
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',name==='plus'?'M5 12h14M12 5v14':'M5 12h14');svg.append(path);return svg;
  }
  const toggle=$('.menu-toggle'), menu=$('#small-menu');
  function closeMenu(focus=false){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню');if(focus)toggle.focus();}
  toggle.addEventListener('click',()=>{if(!menu.hidden){closeMenu();return;}menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Закрыть меню');});
  document.addEventListener('click',e=>{if(!menu.hidden&&(!e.target.closest('header')||e.target.closest('.menu-link')))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)closeMenu(true);});
  matchMedia('(min-width: 901px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
  const fine=matchMedia('(hover: hover) and (pointer: fine)'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  for(const item of $$('.head-contact,[data-light]')){
    item.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const r=item.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;item.style.setProperty('--mx',`${x*7}px`);item.style.setProperty('--my',`${y*5}px`);item.style.setProperty('--nudge',`${x*23}px`);item.style.setProperty('--tilt',`${x*12}deg`);});
    item.addEventListener('pointerleave',()=>{for(const p of ['--mx','--my','--nudge','--tilt'])item.style.removeProperty(p);});
  }
  document.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const card=e.target.closest('.photo-card-link,.cat-line');if(!card)return;const r=card.getBoundingClientRect();card.style.setProperty('--track',`${Math.max(5,Math.min(95,(e.clientX-r.left)/r.width*100))}%`);},{passive:true});
  const normalize=t=>t.toLowerCase().replaceAll('ё','е').trim();
  for(const group of $$('[data-filter]')) {
    const input=$('[data-search]',group), cards=$$('[data-find]',group), more=$('[data-more]',group), empty=$('[data-empty]',group), count=$('[data-count]',group), sections=$$('[data-group]',group);
    const size=Number(group.dataset.limit)||cards.length;let limit=size;
    function update(){const tokens=normalize(input.value).split(/\s+/).filter(Boolean);let matches=0;for(const card of cards){const s=normalize(card.dataset.find);const match=tokens.every(t=>s.includes(t));card.hidden=!match||matches>=limit;if(match)matches++;}for(const s of sections)s.hidden=!s.querySelector('[data-find]:not([hidden])');if(more)more.hidden=matches<=limit;if(count)count.textContent=`Найдено проектов: ${matches}`;if(empty)empty.hidden=matches>0;}
    input.addEventListener('input',()=>{limit=size;update();});if(more)more.addEventListener('click',()=>{const first=cards.find(c=>c.hidden&&normalize(c.dataset.find).includes(normalize(input.value)));limit+=size;update();const target=first&&!first.hidden?$('a',first):null;if(target)target.focus({preventScroll:true});});update();
  }
  const viewer=$('.viewer');
  if(viewer){const shots=$$('.gallery-shot');const image=$('.viewer-img img',viewer), next=$('[data-next]',viewer), prev=$('[data-prev]',viewer);let current=0, opener=null;
    function paint(index){current=Math.min(shots.length-1,Math.max(0,index));const button=shots[current];image.src=button.dataset.full;image.alt=button.dataset.caption;$('[data-view-caption]',viewer).textContent=button.dataset.caption;$('[data-view-count]',viewer).textContent=`${current+1} / ${shots.length}`;$('[data-view-original]',viewer).href=button.dataset.original;const select=$('[data-view-select]',viewer);select.hidden=!button.dataset.choose;if(button.dataset.choose)select.href=button.dataset.choose;prev.disabled=current===0;next.disabled=current===shots.length-1;}
    shots.forEach((b,i)=>b.addEventListener('click',()=>{opener=b;paint(i);viewer.showModal();document.documentElement.style.overflow='hidden';$('.viewer-close',viewer).focus({preventScroll:true});}));
    $('.viewer-close',viewer).addEventListener('click',()=>viewer.close());viewer.addEventListener('close',()=>{document.documentElement.style.overflow='';if(opener)opener.focus({preventScroll:true});});next.addEventListener('click',()=>paint(current+1));prev.addEventListener('click',()=>paint(current-1));viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();paint(current+(e.key==='ArrowRight'?1:-1));}});
  }
  const profiles={
    jewelry:{label:'Украшения',mods:[['case','Стеклянная витрина'],['tower','Витрина-башня'],['till','Кассовый прилавок'],['store','Тумба хранения']],ask:'Для показа украшений обсудите высоту выкладки, замки и подсветку.'},
    beauty:{label:'Косметика и парфюмерия',mods:[['shelf','Пристенный стеллаж'],['display','Тестерный стенд'],['till','Кассовый прилавок'],['store','Тумба хранения']],ask:'Возьмите размеры флаконов и перечень марок, которым нужны собственные стенды.'},
    clothes:{label:'Одежда и обувь',mods:[['rail','Стойка для коллекции'],['shelf','Пристенный стеллаж'],['till','Кассовая стойка'],['mirror','Зеркало']],ask:'Укажите длину развески, размеры полок и место для примерки.'},
    food:{label:'Кофе и продукты',mods:[['bar','Рабочая стойка'],['case','Витрина для продукции'],['till','Кассовый модуль'],['store','Тумба хранения']],ask:'Приложите размеры техники и отметьте точки подключения воды и электричества.'},
    retail:{label:'Аксессуары и другие товары',mods:[['shelf','Торговый стеллаж'],['case','Витрина для выкладки'],['till','Кассовый прилавок'],['store','Тумба хранения']],ask:'Укажите размеры упаковок и место для товарного запаса.'},
    service:{label:'Услуги и стойки',mods:[['desk','Стойка приёма'],['work','Рабочее место'],['show','Демонстрационный модуль'],['store','Тумба хранения']],ask:'Уточните число сотрудников в смене и оборудование на каждом рабочем месте.'},
    mall:{label:'Общие зоны ТЦ',mods:[['desk','Информационная стойка'],['seat','Скамья'],['plant','Цветочница'],['bin','Урна']],ask:'Отметьте входы, потоки посетителей и точки подключения на плане торгового центра.'}
  };
  const formats={island:'Остров',wall:'Пристенный отдел',shop:'Магазин',hall:'Общая зона ТЦ'};
  const starting={island:[2,0,1,1],wall:[2,1,1,0],shop:[3,2,1,1],hall:[1,2,1,1]};
  let samplesPromise;
  function loadSamples(){if(!samplesPromise)samplesPromise=fetch(local('assets/samples.json')).then(r=>{if(!r.ok)throw new Error('catalogue');return r.json();});return samplesPromise;}
  async function readState(){let sample=null,id=q.get('sample')||'';if(/^[a-f0-9]{12}$/.test(id)){try{sample=(await loadSamples())[id]||null;}catch{sample=null;}}
    const profile=Object.hasOwn(profiles,q.get('profile'))?q.get('profile'):sample?.profile||'jewelry';const format=Object.hasOwn(formats,q.get('format'))?q.get('format'):sample?.format||(profile==='mall'?'hall':'island');
    const sourceArea=q.get('area')||'', area=sourceArea&&Number.isFinite(Number(sourceArea))&&Number(sourceArea)>=.1&&Number(sourceArea)<=100000?sourceArea:'';
    const str=q.get('qty'), quantities=str&&/^\d{1,2},\d{1,2},\d{1,2},\d{1,2}$/.test(str)?str.split(',').map(Number):[...starting[format]];
    const pic=q.get('pic')||'';const frame=sample?.frames&&Object.hasOwn(sample.frames,pic)?pic:'';return {profile,format,area,quantities,sample,id:sample?id:'',frame};
  }
  function getParams(state){const p=new URLSearchParams({profile:state.profile,format:state.format,qty:state.quantities.join(',')});if(state.area)p.set('area',state.area);if(state.sample&&state.id)p.set('sample',state.id);if(state.frame)p.set('pic',state.frame);return p;}
  function sampleBlock(state){const box=el('div',undefined,'sample-figure');if(state.sample.image){const image=el('img');image.src=local(state.frame?state.sample.frames[state.frame]:state.sample.image);image.alt=state.sample.name;box.append(image);}const text=el('div');text.append(el('p','Выбранный образец'));text.append(changeLink(el('a',state.sample.name),state.sample.path));const source=el('a','Карточка производителя','sample-source');source.href=state.sample.source;source.target='_blank';source.rel='noopener noreferrer';text.append(source);box.append(text);return box;}
  function itemList(state){const list=el('ul',undefined,'inventory-list');profiles[state.profile].mods.forEach((m,i)=>{if(!state.quantities[i])return;const row=el('li');row.append(el('span',m[1]),el('b',`${state.quantities[i]} шт.`));list.append(row);});return list;}
  function summary(state){return [profiles[state.profile].label,formats[state.format],state.area?`${Number(state.area).toLocaleString('ru-RU')} м²`:'площадь уточняется'].join(' · ');}
  function initPicker(container, entries, initial, selected) {
    const trigger=$('.pick-trigger',container),value=$('#profile-value',container),list=$('.pick-options',container);let key=initial;const opts=[];
    function close(focus=false){list.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
    function set(k){key=k;value.textContent=entries[k].label;opts.forEach(o=>o.setAttribute('aria-selected',String(o.dataset.key===k)));}
    function open(target){const r=trigger.getBoundingClientRect();container.classList.toggle('up',innerHeight-r.bottom<190&&r.top>innerHeight-r.bottom+68);list.hidden=false;trigger.setAttribute('aria-expanded','true');(opts[target??opts.findIndex(o=>o.dataset.key===key)]||opts[0]).focus({preventScroll:true});}
    Object.entries(entries).forEach(([k,entry],i)=>{const b=el('button',entry.label);b.type='button';b.tabIndex=-1;b.dataset.key=k;b.setAttribute('role','option');b.addEventListener('click',()=>{set(k);close(true);selected(k);});b.addEventListener('keydown',e=>{let index=i;if(e.key==='ArrowDown')index=(i+1)%opts.length;else if(e.key==='ArrowUp')index=(i-1+opts.length)%opts.length;else if(e.key==='Home')index=0;else if(e.key==='End')index=opts.length-1;else if(e.key==='Escape'){e.preventDefault();close(true);return;}else if(e.key==='Tab'){close(true);return;}else return;e.preventDefault();opts[index].focus();});opts.push(b);list.append(b);});
    trigger.addEventListener('click',()=>list.hidden?open():close(true));trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open();}});document.addEventListener('pointerdown',e=>{if(!container.contains(e.target))close();});container.addEventListener('focusout',e=>{if(!container.contains(e.relatedTarget))close();});set(initial);return set;
  }
  async function initBuilder(container){const form=$('form',container),sample=$('[data-sample]',form),rows=$('[data-modules]',form),formatBox=$('[data-formats]',form),space=$('#space',form),inventory=$('[data-inventory]',container),status=$('[data-kit-status]',container),handoff=$('[data-handoff]',container);let state=await readState(),ready=false;
    const markDirty=()=>{ready=false;handoff.hidden=true;status.textContent='';};
    function renderResult(){const count=state.quantities.reduce((a,b)=>a+b,0);inventory.replaceChildren(el('p',summary(state),'inventory-meta'));if(state.sample)inventory.append(el('p',`Образец: ${state.sample.name}`,'sample-summary'));if(count)inventory.append(itemList(state));else inventory.append(el('p','Выберите хотя бы один модуль.','inventory-meta'));inventory.append(el('p',profiles[state.profile].ask,'inventory-meta inventory-advice'));if(ready){handoff.href=local('kontakty/?'+getParams(state).toString()+'#zayavka');handoff.hidden=false;}}
    function renderRows(){rows.replaceChildren();profiles[state.profile].mods.forEach(([code,label],i)=>{const row=el('div',undefined,'module-row'),step=el('div',undefined,'stepper');row.append(el('span',label));const val=el('output',String(state.quantities[i]));val.setAttribute('aria-label',label);const make=(sign,n)=>{const b=el('button');b.type='button';b.setAttribute('aria-label',`${n>0?'Добавить':'Убрать'}: ${label}`);b.append(icon(sign));b.addEventListener('click',()=>{state.quantities[i]=Math.max(0,Math.min(99,state.quantities[i]+n));markDirty();sync();renderResult();});return b;};const less=make('minus',-1),more=make('plus',1);function sync(){val.textContent=state.quantities[i];less.disabled=state.quantities[i]===0;more.disabled=state.quantities[i]===99;}sync();step.append(less,val,more);row.append(step);rows.append(row);});}
    function renderFormat(){formatBox.replaceChildren();Object.entries(formats).forEach(([k,name])=>{const label=el('label'),input=el('input');input.type='radio';input.name='format';input.value=k;input.checked=k===state.format;input.addEventListener('change',()=>{state.format=k;state.quantities=[...starting[k]];markDirty();renderRows();renderResult();});label.append(input,el('span',name));formatBox.append(label);});}
    function renderSample(){sample.replaceChildren();sample.hidden=!state.sample;if(state.sample)sample.append(sampleBlock(state));}
    const updatePicker=initPicker($('[data-picker]',form),profiles,state.profile,k=>{if(k===state.profile)return;state.profile=k;state.format=k==='mall'?'hall':state.format==='hall'?'island':state.format;state.quantities=[...starting[state.format]];markDirty();renderFormat();renderRows();renderResult();});
    function syncAll(){space.value=state.area;updatePicker(state.profile);renderSample();renderFormat();renderRows();renderResult();}
    space.addEventListener('input',()=>{state.area=space.value;markDirty();renderResult();});form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;if(!state.quantities.some(Boolean)){status.textContent='Добавьте модуль в комплект.';rows.querySelector('button:not(:disabled)')?.focus();return;}ready=true;status.textContent='Комплект собран. Состав и образец будут приложены к заявке.';renderResult();handoff.focus({preventScroll:true});handoff.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'nearest'});});
    form.addEventListener('reset',e=>{e.preventDefault();state={profile:'jewelry',format:'island',area:'',quantities:[...starting.island],sample:null,id:''};markDirty();syncAll();status.textContent='Можно собрать новый комплект.';const here=new URL(location.href);['sample','pic','profile','format','area','qty'].forEach(k=>here.searchParams.delete(k));history.replaceState(null,'',here);});syncAll();container.dataset.initialized='true';
  }
  const builder=$('[data-builder]');if(builder)initBuilder(builder);
  const inquiry=$('.request-form');
  if(inquiry){const visitor=$('#visitor-name'),channel=$('#channel'),label=$('[data-contact-label]'),error=$('#field-error'),success=$('[data-success]'),transfer=$('[data-transfer]');
    if(q.has('qty')||q.has('sample'))readState().then(state=>{transfer.hidden=false;transfer.append(el('h3','Комплект к обсуждению'),el('p',summary(state)),itemList(state));if(state.sample)transfer.append(sampleBlock(state));transfer.append(changeLink(el('a','Изменить комплект'),'komplekt/?'+getParams(state)));});
    const selected=()=>inquiry.elements.intent.value;
    function check(announce){const raw=channel.value.trim(),tel=/^\+?[\d\s().-]+$/.test(raw)&&raw.replace(/\D/g,'').length>=7&&raw.replace(/\D/g,'').length<=15;const mail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);const phoneOnly=selected()==='Обратный звонок';const msg=!raw?'':(tel||!phoneOnly&&mail)?'':phoneOnly?'Укажите номер телефона с кодом города или страны.':'Введите номер телефона или адрес почты.';channel.setCustomValidity(msg);visitor.setCustomValidity(visitor.value&&!visitor.value.trim()?'Укажите имя.':'');if(announce){error.textContent=msg;error.hidden=!msg;}}
    function updateChannel(){const call=selected()==='Обратный звонок';label.textContent=call?'Телефон для звонка':'Телефон или почта';channel.placeholder=call?'+7 и номер телефона':'+7 или адрес почты';channel.type=call?'tel':'text';check(true);}
    inquiry.addEventListener('input',e=>{if(e.target.name==='intent')updateChannel();else check(!error.hidden);});channel.addEventListener('blur',()=>check(true));channel.addEventListener('invalid',()=>check(true));
    inquiry.addEventListener('submit',e=>{e.preventDefault();check(true);if(!inquiry.reportValidity())return;const intent=selected();$('[data-confirmation]').textContent=`Цель обращения — ${intent.toLowerCase()}. Данные не отправлены.`;inquiry.reset();updateChannel();inquiry.hidden=true;success.hidden=false;success.focus();});
    $('[data-restart]').addEventListener('click',()=>{success.hidden=true;inquiry.hidden=false;inquiry.reset();updateChannel();visitor.focus();});
  }
})();
