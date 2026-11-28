'use strict';

const one = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rootPath = document.documentElement.dataset.root;

function mainNavigation() {
  const toggle = one('.menu-toggle');
  const panel = one('#mobile-nav');
  const setOpen = (open, returnFocus = false) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false, true);
  });
  document.addEventListener('click', event => {
    if (!panel.hidden && (!event.target.closest('.header') || event.target.closest('a'))) setOpen(false);
  });
  matchMedia('(max-width: 1040px)').addEventListener('change', () => setOpen(false));
}

function catalogSearch() {
  const input = one('#catalog-search');
  if (!input) return;
  const cards = all('[data-entry]');
  const more = one('.load-more');
  const count = one('#list-total');
  const empty = one('.empty-message');
  const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
  const words = cards.map(card => normalize(card.dataset.search));
  const pageSize = 18;
  let limit = pageSize;
  const totalLabel = count.textContent;
  function refresh() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    let matches = 0;
    cards.forEach((card, index) => {
      const match = terms.every(term => words[index].includes(term));
      if (match) matches++;
      card.hidden = !match || matches > limit;
    });
    count.textContent = terms.length ? 'Найдено ' + matches + ' из ' + cards.length : totalLabel;
    empty.hidden = matches !== 0;
    more.hidden = matches <= limit;
    more.textContent = 'Показать ещё ' + Math.min(pageSize, Math.max(0, matches - limit));
  }
  input.addEventListener('input', () => { limit = pageSize; refresh(); });
  more.addEventListener('click', () => {
    const visible = new Set(cards.filter(card => !card.hidden));
    limit += pageSize;
    refresh();
    const next = cards.find(card => !card.hidden && !visible.has(card));
    if (next) one('a', next)?.focus({preventScroll:true});
  });
  refresh();
}

function photoViewer() {
  const dialog = one('.viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const large = one('img', dialog);
  const caption = one('p', dialog);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-photo]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    large.src = link.href;
    large.alt = link.dataset.photo;
    caption.textContent = link.dataset.photo;
    dialog.showModal();
  });
  one('.viewer-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { large.removeAttribute('src'); });
}

function heroViews() {
  const object = one('.hero-object');
  if (!object) return;
  const choices = all('[data-model]', object);
  const labels = choices.map(button => button.getAttribute('aria-label'));
  const activate = index => {
    object.dataset.mode = index;
    one('#model-caption').textContent = labels[index];
    one('#model-index').textContent = '0' + (index + 1) + ' / 03';
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  };
  choices.forEach((button, index) => {
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 :
        (index + (event.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length;
      activate(next);
      choices[next].focus();
    });
  });
}

function pointerResponse() {
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = one('.hero');
  let pending = null;
  let frame = 0;
  const targets = '.scene-track,.head-contact,.picture-link,.zoomable,.plan-result,.request-section';
  function position() {
    frame = 0;
    if (!pending) return;
    const {target, clientX, clientY} = pending;
    const box = target.getBoundingClientRect();
    const x = Math.max(0,Math.min(1,(clientX - box.left) / box.width));
    const y = Math.max(0,Math.min(1,(clientY - box.top) / box.height));
    if (target.matches('.scene-track')) {
      const object = target.parentElement;
      object.style.setProperty('--turn-x', ((x-.5)*12).toFixed(2)+'deg');
      object.style.setProperty('--turn-y', ((.5-y)*9).toFixed(2)+'deg');
      object.style.setProperty('--shift-x', ((x-.5)*13).toFixed(2)+'px');
      hero.style.setProperty('--halo-x', Math.round(37+x*46)+'%');
      hero.style.setProperty('--halo-y', Math.round(32+y*45)+'%');
    } else if (target.matches('.head-contact')) {
      target.style.setProperty('--mx', ((x-.5)*6).toFixed(2)+'px');
      target.style.setProperty('--my', ((y-.5)*5).toFixed(2)+'px');
    } else {
      target.style.setProperty('--px',Math.round(x*100)+'%');
      target.style.setProperty('--py',Math.round(y*100)+'%');
    }
  }
  document.addEventListener('pointermove', event => {
    if (!pointer.matches || reducedMotion.matches) return;
    const target=event.target.closest(targets);
    if (!target) return;
    pending = {target,clientX:event.clientX,clientY:event.clientY};
    if (!frame) frame=requestAnimationFrame(position);
  },{passive:true});
  document.addEventListener('pointerout', event => {
    const current = event.target.closest('.scene-track,.head-contact');
    if (!current || (event.relatedTarget instanceof Node && current.contains(event.relatedTarget))) return;
    if (pending?.target === current) pending = null;
    if (current.matches('.head-contact')) {
      current.style.removeProperty('--mx');current.style.removeProperty('--my');
    } else {
      for (const prop of ['--turn-x','--turn-y','--shift-x']) current.parentElement.style.removeProperty(prop);
    }
  });
}

function scrollScene() {
  if (!one('.hero') || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const hero = one('.hero');
    gsap.to('.hero-object',{'--scroll-lift':'-21px','--stage-r':'-2.2deg', ease:'none',
      scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    const section=one('.assembly');
    const phases=all('[data-phase]',section);
    const sequence=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:section,start:'top 95%',end:'bottom 44%',scrub:true,
      onUpdate:trigger=>phases.forEach((phase,index)=>phase.classList.toggle('active',index===Math.min(2,Math.floor(trigger.progress*3))))}});
    sequence.fromTo('.draw-truss',{y:-40},{y:0,duration:.38},0)
      .fromTo('.draw-cloth',{y:42,scaleX:1.12,transformOrigin:'50% 0%',opacity:.60},{y:0,scaleX:1,opacity:1,duration:.48},.17)
      .fromTo('.draw-fixtures',{y:-32},{y:0,duration:.32},.43)
      .fromTo('.draw-light',{opacity:.04},{opacity:1,duration:.35},.65);
    return ()=>phases.forEach(phase=>phase.classList.remove('active'));
  });
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
  window.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
}

function productSelection() {
  const button = one('#pick-product');
  if (!button) return;
  const radios = all('input[name="detail-shade"]');
  const base = new URL(button.href);
  radios.forEach(radio=>radio.addEventListener('change',()=>{
    const target = new URL(base);
    target.searchParams.set('shade',radio.value);
    button.href = target.href;
  }));
}

function formReference(item) {
  const box=one('.selection-ref');
  if (!box) return;
  box.replaceChildren();
  box.hidden = !item;
  if (!item) return;
  const anchor=document.createElement('a');
  anchor.href=rootPath+item.path;
  anchor.textContent='Карточка в каталоге — '+item.name;
  box.append(anchor);
}

function demoForm() {
  const form=one('.demo-form');
  if (!form) return;
  const success=one('.demo-success');
  const errors=one('#form-errors');
  const name=one('#client-name');
  const contact=one('#client-contact');
  const notes=one('#request-text');
  const params=new URLSearchParams(location.search);
  const id=params.get('item');
  const selection=window.stageSelections;
  const item=id && selection && Object.hasOwn(selection.items,id) ? selection.items[id] : null;
  if (item) {
    const palette=selection.palettes.find(p=>p.path===item.path);
    const shade=params.get('shade');
    notes.value=item.name+(palette?.codes.includes(shade) ? ' — оттенок '+shade : '');
    formReference(item);
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const text=contact.value.trim();
    const validMail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(text);
    const digits=text.replace(/\D/g,'');
    const validPhone=/^\+?[\d ()\-.]+$/.test(text) && digits.length>=7 && digits.length<=15;
    const badName=!name.value.trim();
    const badContact=!(validMail||validPhone);
    name.setAttribute('aria-invalid',String(badName));
    contact.setAttribute('aria-invalid',String(badContact));
    errors.textContent=badName ? 'Укажите имя.' : badContact ? 'Укажите телефон с кодом города или электронную почту.' : '';
    if (badName || badContact) { (badName?name:contact).focus(); return; }
    form.hidden=true;success.hidden=false;success.focus();
  });
  form.addEventListener('input',event=>{
    event.target.removeAttribute('aria-invalid');
    if(errors.textContent) errors.textContent='';
  });
  one('.plain-again').addEventListener('click',()=>{
    form.reset();formReference(null);errors.textContent='';
    success.hidden=true;form.hidden=false;name.focus();
  });
}

function solutionPlanner() {
  const form=one('.planner');
  if (!form) return;
  const palettes=window.stageSelections.palettes;
  const cloth=one('#cloth-options');
  const apply=one('#apply-plan');
  const formEl=one('.demo-form');
  function state() {
    const venue=one('[name=venue]:checked',form).value;
    const needs=all('[name=need]:checked',form).map(input=>input.value);
    const hasCloth=needs.includes('Одежда сцены');
    const palette=Number(one('[name=palette]:checked',form).value);
    const shade=hasCloth ? one('[name=shade]:checked',form)?.value : '';
    return {venue,needs,hasCloth,palette,shade,notes:one('#planner-notes').value.trim()};
  }
  function refresh() {
    const {venue,needs,hasCloth,palette,shade}=state();
    cloth.hidden=!hasCloth;
    all('[data-group]',form).forEach(group=>{group.hidden=Number(group.dataset.group)!==palette;});
    all('[data-palette-link]',form).forEach(a=>a.hidden=Number(a.dataset.paletteLink)!==palette);
    one('#plan-venue').textContent=venue;
    const list=one('#plan-items');
    list.replaceChildren();
    for(const label of needs) {const li=document.createElement('li');li.textContent=label;list.append(li);}
    one('#plan-shade').textContent=!needs.length ? 'Выберите хотя бы одно направление.' : hasCloth ?
      (shade ? 'Димаут (колер '+palette+') — оттенок '+shade : 'Оттенок ткани можно выбрать позже.') : '';
    apply.disabled=!needs.length;
  }
  form.addEventListener('change',event=>{
    if (event.target.name==='palette') all('[name=shade]',form).forEach(input=>input.checked=false);
    refresh();
  });
  form.addEventListener('submit',e=>e.preventDefault());
  one('#reset-plan').addEventListener('click',()=>{form.reset();refresh();});
  apply.addEventListener('click',()=>{
    const {venue,needs,hasCloth,palette,shade,notes}=state();
    if (!needs.length)return;
    const lines=['Площадка — '+venue+'.','Направления — '+needs.join(', ')+'.'];
    const selected=hasCloth && shade;
    const clothName='Димаут (колер '+palette+')';
    if (selected) lines.push(clothName+' — оттенок '+shade+'.');
    if (notes) lines.push(notes);
    one('#request-text').value=lines.join('\n');
    formReference(selected?{name:clothName,path:palettes[palette-1].path}:null);
    one('.demo-success').hidden=true;formEl.hidden=false;
    one('#zayavka').scrollIntoView({behavior:'instant'});
    one('#request-text').focus({preventScroll:true});
  });
  refresh();
}
mainNavigation();
catalogSearch();
photoViewer();
heroViews();
pointerResponse();
scrollScene();
productSelection();
demoForm();
solutionPlanner();

