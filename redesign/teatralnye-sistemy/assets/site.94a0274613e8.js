(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const root = document.body.dataset.root;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const make = (tag, value, cls) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  };
  const menu = $('#site-nav'), menuButton = $('.menu-button');
  function showMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }
  menuButton.addEventListener('click', () => showMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) showMenu(false); });
  document.addEventListener('pointerdown', e => {
    if (!menu.hidden && !e.target.closest('.mast')) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { showMenu(false); menuButton.focus(); }
  });
  $('.mast').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.relatedTarget.closest('.mast')) showMenu(false);
  });

  const contact = $('.contact-link');
  contact.addEventListener('pointermove', e => {
    if (!fine.matches || reduce.matches) return;
    const r = contact.getBoundingClientRect();
    contact.style.setProperty('--mx', (e.clientX - r.left - r.width / 2) * .07 + 'px');
    contact.style.setProperty('--my', (e.clientY - r.top - r.height / 2) * .09 + 'px');
  });
  contact.addEventListener('pointerleave', () => {
    contact.style.removeProperty('--mx');contact.style.removeProperty('--my');
  });

  const assembly = $('[data-assembly]');
  if (assembly) {
    let scheduled = false;
    function redraw() {
      scheduled = false;
      const r = assembly.getBoundingClientRect();
      const t = reduce.matches ? .72 : Math.max(0, Math.min(1, (innerHeight * 1.04 - r.top) / (innerHeight * .82 + r.height * .4)));
      assembly.style.setProperty('--frame-rise', -33 * (1 - Math.min(1, t * 2.5)) + 'px');
      assembly.style.setProperty('--deck-rise', -77 * (1 - Math.max(0, Math.min(1, (t - .13) / .54))) + 'px');
      assembly.style.setProperty('--disc-angle', (Math.max(0, (t - .65) / .35) * 64) + 'deg');
      const index = t < .33 ? 0 : t < .68 ? 1 : 2;
      $$('.phase', assembly).forEach((part, i) => part.classList.toggle('active', i === index));
    }
    function update() {
      if (!scheduled) { scheduled = true; requestAnimationFrame(redraw); }
    }
    addEventListener('scroll', update, {passive: true});
    addEventListener('resize', update, {passive: true}); reduce.addEventListener('change', update);update();
  }
  document.addEventListener('pointermove', e => {
    if (!fine.matches || reduce.matches) return;
    const el = e.target.closest('.react, .pick-result, .home-project, .factory-photo, .archive-card, .contact-info');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', (e.clientX-r.left) + 'px');
    el.style.setProperty('--py', (e.clientY-r.top) + 'px');
    el.style.setProperty('--glow', ((e.clientX-r.left)/r.width*100).toFixed(1) + '%');
  }, {passive: true});

  const lightbox = $('.lightbox');
  let opener = null;
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a.zoomable');
    if (!anchor || !lightbox.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();opener = anchor;
    const img = $('img', lightbox), from = $('img', anchor);
    img.src = reduce.matches && from?.currentSrc ? from.currentSrc : anchor.href; img.alt = from?.alt || '';
    $('p', lightbox).textContent = from?.alt || '';
    lightbox.showModal();
  });
  $('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('close', () => {
    $('img', lightbox).removeAttribute('src');opener?.focus({preventScroll:true});
  });

  const normalize = s => s.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[‐‑‒–—]/g,'-').trim();
  const lookup = $('#lookup');
  if (lookup) {
    const status = $('#search-status'), list = $('#search-results');
    let catalog, pending;
    function getData() {
      if (!pending) pending = fetch(root+'assets/catalog.952ac94ae589.json').then(r => {
        if (!r.ok) throw Error();
        return r.json();
      }).then(entries => catalog = entries.map(a => ({...a, key:normalize([a.code,a.title,a.detail].join(' '))})))
        .catch(error => { pending = null; throw error; });
      return pending;
    }
    let turn = 0;
    async function find() {
      const version = ++turn;
      const q = normalize(lookup.value);
      list.replaceChildren();list.hidden = true;status.textContent = '';
      if (!q) return;
      try { if (!catalog) await getData(); }
      catch {
        if (version === turn) status.textContent = 'Поиск временно недоступен. Выберите раздел ниже.';
        return;
      }
      if (version !== turn) return;
      const words = q.split(/\s+/);
      const matches = catalog.filter(a => words.every(w => a.key.includes(w)));
      matches.sort((a,b)=>Number(normalize(b.title)===q||b.code===q)-Number(normalize(a.title)===q||a.code===q));
      const limit = 28;
      status.textContent = matches.length ? 'Найдено позиций: '+matches.length+(matches.length>limit?'. Показаны первые '+limit+'.':'') : 'Совпадений нет. Попробуйте часть названия или артикула.';
      for (const record of matches.slice(0,limit)) {
        const a = make('a');a.href = root+record.route;
        a.append(make('strong', record.title),make('span',record.code+' · '+record.detail));list.append(a);
      }
      list.hidden = !matches.length;
    }
    lookup.addEventListener('input',find);
    lookup.addEventListener('focus',()=>{ if (!catalog) getData().catch(()=>{}); });
    lookup.addEventListener('keydown',e=>{
      if (e.key==='Escape') { lookup.value=''; find(); }
      if (e.key==='ArrowDown' && !list.hidden) { e.preventDefault();list.querySelector('a')?.focus(); }
      if (e.key==='Enter' && list.children.length===1) { e.preventDefault(); list.firstChild.click(); }
    });
    const initial=new URLSearchParams(location.search).get('q');if(initial){lookup.value=initial;find();}
  }

  // A tab's selection contains public equipment references only.
  const basketKey='ttsy-catalog-selection-v1';
  let basket=[];
  try {
    const stored=JSON.parse(sessionStorage.getItem(basketKey)||'[]');
    if (Array.isArray(stored)) basket=stored.filter(a=>a && /^\d+$/.test(a.id) && typeof a.code==='string' && typeof a.model==='string');
  } catch {}
  function persist() { try{sessionStorage.setItem(basketKey,JSON.stringify(basket));}catch{} }
  const addButton=$('.add-item');
  function buttonState() {
    if (!addButton) return;
    const active=basket.some(a=>a.id===addButton.dataset.id);
    addButton.setAttribute('aria-pressed',String(active));
    $('span',addButton).textContent=active?'Убрать из перечня':'В перечень';
  }
  if (addButton) {
    buttonState();
    addButton.addEventListener('click',()=>{
      const {id,code,model}=addButton.dataset;
      const active=basket.some(a=>a.id===id);
      if(active)basket=basket.filter(a=>a.id!==id);
      else basket.push({id,code,model});
      persist();buttonState();
      $('.live-status').textContent = active?'Позиция удалена.':'Позиция добавлена. Перечень доступен в заявке.';
    });
  }
  const enquiry=$('#enquiry');
  function appendMessage(str) {
    if (!enquiry) return;
    const field=enquiry.elements.message, text=field.value.trim();
    if(!text.includes(str))field.value=text?text+'\n\n'+str:str;
    $('#success').hidden=true;enquiry.hidden=false;
    field.removeAttribute('aria-invalid');$('#enquiry-error').textContent='';
  }
  function basketList() {
    const area=$('#basket-area');if(!area)return;
    const list=$('#basket-list');list.replaceChildren();area.hidden=!basket.length;
    for(const item of basket){
      const li=make('li'), a=make('a',item.model+' · '+item.code), remove=make('button','Убрать','small-link');
      a.href=root+'catalog/item-'+item.id+'/';remove.type='button';
      remove.setAttribute('aria-label','Убрать '+item.model);
      remove.addEventListener('click',()=>{basket=basket.filter(i=>i.id!==item.id);persist();basketList();const next=list.querySelector('button')||enquiry.elements.name;next.focus();});
      li.append(a,remove);list.append(li);
    }
  }
  if (enquiry) {
    basketList();
    $('#basket-paste').addEventListener('click',()=>{
      appendMessage('Оборудование из каталога:\n'+basket.map(a=>'• '+a.model+', арт. '+a.code).join('\n'));
      enquiry.elements.message.focus();
    });
    const success=$('#success'), error=$('#enquiry-error');
    enquiry.addEventListener('submit', e=>{
      e.preventDefault();
      const fields=['name','email','message'].map(k=>enquiry.elements[k]);
      fields.forEach(f=>f.removeAttribute('aria-invalid'));
      const invalid=fields.find(f=>!f.value.trim()||!f.checkValidity());
      if(invalid){
        invalid.setAttribute('aria-invalid','true');
        error.textContent=invalid.name==='email'?'Укажите электронную почту в формате name@example.ru.':invalid.name==='name'?'Введите ваше имя.':'Добавьте сообщение о площадке или оборудовании.';
        invalid.focus();return;
      }
      error.textContent='';
      const text=fields[2].value.trim()+'\n\n'+fields[0].value.trim()+'\n'+fields[1].value.trim();
      $('#draft-text').textContent=text;
      $('#mail-draft').href='mailto:info@ttsy.ru?subject='+encodeURIComponent('Запрос на оборудование сцены')+'&body='+encodeURIComponent(text);
      enquiry.hidden=true;success.hidden=false;$('#success h4').focus();
    });
    enquiry.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');error.textContent='';});
    $('#edit-draft').addEventListener('click',()=>{success.hidden=true;enquiry.hidden=false;enquiry.elements.message.focus();});
    $('#new-draft').addEventListener('click',()=>{enquiry.reset();success.hidden=true;enquiry.hidden=false;$('#draft-text').textContent='';$('#mail-draft').href='mailto:info@ttsy.ru';enquiry.elements.name.focus();});
  }

  const picker=$('#picker');
  if (picker) {
    const result=$('#selection-output'), actions=$('.result-actions'), error=$('#picker-error'), title=$('#result-head');
    const defaultMessage='Здесь появятся серии и модели для выбранных задач.';
    let prepared='', generated=false;
    const venueNotes={
      'Театр':'Укажите размеры портала и состав действующего оборудования.',
      'Концертный зал':'Укажите размеры эстрады и типы мероприятий.',
      'Дом культуры':'Укажите, какие постановки и концерты проходят в зале.',
      'Учебная сцена':'Укажите размер сцены и виды учебных постановок.'
    };
    function buildResult(moveFocus=false) {
      const chosen=$$('input[name="need"]:checked',picker);
      if (!chosen.length) {
        result.replaceChildren(make('p', defaultMessage));actions.hidden=true;prepared='';
        if(moveFocus){error.textContent='Отметьте хотя бы одну задачу.';$('input[name="need"]',picker).focus();}
        return;
      }
      const venue=$('input[name="venue"]:checked',picker).value;
      error.textContent='';generated=true;
      result.replaceChildren(make('p',venue,'result-venue'));
      const ul=make('ul');
      chosen.forEach(c=>{const li=make('li'),a=make('a',c.dataset.model);a.href=c.dataset.page;li.append(a);ul.append(li);});
      result.append(ul,make('p',venueNotes[venue]));actions.hidden=false;
      prepared='Площадка: '+venue+'.\nПредварительный перечень:\n'+chosen.map(c=>'• '+c.dataset.label+' — '+c.dataset.model).join('\n')+'\nПрошу уточнить комплектацию и стоимость.';
      if(moveFocus){title.tabIndex=-1;title.focus({preventScroll:true});if(innerWidth<800)title.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});}
    }
    picker.addEventListener('submit',e=>{e.preventDefault();buildResult(true);});
    picker.addEventListener('change',()=>{error.textContent='';if(generated)buildResult(false);});
    $('#start-over').addEventListener('click',()=>{picker.reset();generated=false;prepared='';error.textContent='';actions.hidden=true;result.replaceChildren(make('p',defaultMessage));$('input[name="venue"]',picker).focus();});
    $('#to-request').addEventListener('click',()=>{
      if(!prepared)return;
      appendMessage(prepared);
      if(location.hash!=='#contacts')history.pushState(null,'','#contacts');
      $('#contacts').scrollIntoView({block:'start',behavior:'instant'});enquiry.elements.name.focus({preventScroll:true});
    });
  }
})();
