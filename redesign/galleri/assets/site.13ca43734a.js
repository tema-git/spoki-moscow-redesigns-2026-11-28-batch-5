(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector,root=document) => Array.from(root.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const precise = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (n,min=0,max=1) => Math.max(min,Math.min(max,n));

  const menu=$('.menu-toggle'), panel=$('#menu-panel');
  function setMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    panel.hidden=!open;
  }
  menu.addEventListener('click',()=>setMenu(panel.hidden));
  menu.closest('header').addEventListener('click',e=>{if(!panel.hidden&&e.target.closest('a'))setMenu(false);});
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('.top'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setMenu(false);menu.focus();}});
  matchMedia('(min-width:971px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});

  const contactButton=$('.contact-button');
  contactButton.addEventListener('pointermove',e=>{
    if(!precise.matches||reduced.matches)return;
    const b=contactButton.getBoundingClientRect();
    contactButton.style.setProperty('--mx',(((e.clientX-b.left)/b.width-.5)*6)+'px');
    contactButton.style.setProperty('--my',(((e.clientY-b.top)/b.height-.5)*5)+'px');
  });
  contactButton.addEventListener('pointerleave',()=>{contactButton.style.removeProperty('--mx');contactButton.style.removeProperty('--my');});

  let frame=0, target=null, x=0,y=0;
  document.addEventListener('pointermove',e=>{
    if(!precise.matches||reduced.matches)return;
    const next=e.target.closest('.react,.list-link,.selection-intro,.contact-info,.catalog-band-intro');
    if(!next)return;
    target=next;x=e.clientX;y=e.clientY;
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const b=target.getBoundingClientRect();
      target.style.setProperty('--px',clamp((x-b.left)/b.width)*100+'%');
      target.style.setProperty('--py',clamp((y-b.top)/b.height)*100+'%');
    });
  },{passive:true});

  const assembly=$('.assembly');
  if(assembly){
    const phases=$$('.phases li',assembly);
    let watch=true, ticket=0;
    function updateAssembly(){
      ticket=0;
      if(!watch)return;
      const b=assembly.getBoundingClientRect();
      const progress=reduced.matches?1:clamp((innerHeight-b.top)/(innerHeight*.63+b.height*.54));
      const phase=(start,end)=>{const t=clamp((progress-start)/(end-start));return t*t*(3-2*t);};
      const a=1-phase(0,.43),p=1-phase(.19,.72),g=1-phase(.44,.99);
      const offsets={'frame-x':-37*a,'frame-y':17*a,'panel-x':-31*p,'panel-y':-48*p,'panel2-x':42*p,'panel2-y':-30*p,'exhibit-x':65*g,'exhibit-y':-42*g};
      Object.entries(offsets).forEach(([prop,n])=>assembly.style.setProperty('--'+prop,n.toFixed(2)+'px'));
      phases.forEach((el,i)=>el.classList.toggle('active',progress>=[0,.40,.72][i]));
    }
    function queue(){if(watch&&!ticket)ticket=requestAnimationFrame(updateAssembly);}
    new IntersectionObserver(([entry])=>{watch=entry.isIntersecting;if(watch)queue();},{rootMargin:'60px'}).observe(assembly);
    window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});reduced.addEventListener('change',queue);updateAssembly();
  }

  const form=$('#price-form'), msg=$('#message'), success=$('.form-success');
  function openForm(){
    if(!form)return;
    form.hidden=false;success.hidden=true;$('.form-error',form).hidden=true;
  }
  if(form){
    const allowedModel=new URLSearchParams(location.search).get('model');
    if(allowedModel)msg.value='Прошу предоставить прайс-лист. '+allowedModel.slice(0,200)+'.';
    const buyer=$('#buyer'),email=$('#mail'),tel=$('#telephone'),err=$('.form-error',form);
    const resetErrors=()=>$$('[aria-invalid]',form).forEach(i=>i.removeAttribute('aria-invalid'));
    form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');err.hidden=true;});
    form.addEventListener('submit',e=>{
      e.preventDefault();resetErrors();
      const checks=[
        [buyer,buyer.value.trim().length>0,'Укажите имя.'],
        [email,email.value.trim()!==''&&email.validity.valid,'Укажите электронную почту в формате name@example.ru.'],
        [tel,tel.value.trim()===''||(/^[+\d()\s.\-]+$/.test(tel.value)&&tel.value.replace(/\D/g,'').length>=5),'Проверьте номер телефона или оставьте поле пустым.'],
        [msg,msg.value.trim()!=='','Напишите, для какого оборудования нужен прайс-лист.']
      ];
      const failed=checks.find(([,valid])=>!valid);
      if(failed){const [input,,reason]=failed;input.setAttribute('aria-invalid','true');err.textContent=reason;err.hidden=false;input.focus();return;}
      $('#saved-message').textContent=msg.value.trim();form.reset();form.hidden=true;success.hidden=false;success.focus();
    });
    $('#form-again').addEventListener('click',()=>{form.reset();$('#saved-message').textContent='';resetErrors();openForm();buyer.focus();});
  }

  const picker=$('#selection');
  if(picker){
    const catalog='yekspozicionnoe-oborudovanie/';
    const wall=catalog+'podiumy-i-stendy/modulnye-stendy-mw.html';
    const data={
      art:{name:'Живопись и графика',unit:['элемент','элемента','элементов'],legend:'Стыковка стендов MW',count:'Количество элементов',items:[
        {label:'В линию',name:'Модульные стенды MW',link:wall,kind:'line'},
        {label:'Под прямым углом',name:'Модульные стенды MW',link:wall,kind:'angle'}]},
      paper:{name:'Документы и медали',unit:['витрина','витрины','витрин'],legend:'Горизонтальная витрина',count:'Количество витрин',items:[
        {label:'Витрина HO',name:'Горизонтальная витрина HO',link:catalog+'gorizontalnye-vitriny/vitrina-gorizontalnaja-ho.html',kind:'desk'},
        {label:'Витрина HD',name:'Горизонтальная витрина HD',link:catalog+'gorizontalnye-vitriny/vitrina-gorizontalnaja-hd.html',kind:'drawer'}]},
      object:{name:'Объёмный предмет',unit:['витрина','витрины','витрин'],legend:'Способ показа',count:'Количество витрин',items:[
        {label:'Островная витрина',name:'Вертикальная витрина OLV',link:catalog+'vertikalnye-vitriny/vitrina-olv.html',kind:'island'},
        {label:'Витрина-подиум',name:'Витрина-подиум Р',link:catalog+'podiumy-i-stendy/vitrina-podium-r.html',kind:'podium'}]}
    };
    const input=$('#module-count'), options=$('#variant-options'), svg=$('#configuration'),detail=$('#result-detail'),transfer=$('#to-price');
    const less=$('#fewer'),more=$('#more');
    let purpose='art',variant=0,count=3,spec='';
    function plural(n,forms){
      const last=n%10;return forms[n%100>=11&&n%100<=14?2:last===1?0:last>=2&&last<=4?1:2];
    }
    function drawing(kind,num){
      const ns='http://www.w3.org/2000/svg';
      svg.replaceChildren();
      function polygon(coords,color,stroke='#696b5c'){
        const p=document.createElementNS(ns,'polygon');p.setAttribute('points',coords.map(pair=>pair.join(',')).join(' '));p.setAttribute('fill',color);p.setAttribute('stroke',stroke);p.setAttribute('stroke-width','.9');p.setAttribute('stroke-linejoin','round');svg.appendChild(p);
      }
      const isWall=kind==='line'||kind==='angle';
      const total=Math.min(num,isWall?7:3),wide=isWall?20:36,depth=isWall?3:19,h=isWall?50:kind==='island'?53:kind==='podium'?30:24;
      const units=Array.from({length:total},(_,i)=>{
        const corner=kind==='angle'&&i>=Math.ceil(total/2);return [corner?Math.ceil(total/2)*wide:i*(wide+(isWall?0:8)),corner?(i-Math.ceil(total/2)+1)*wide:0,corner?depth:wide,corner?wide:depth];
      });
      const iso=(a,y,z)=>[a*.94+z*.46,a*.16-z*.31-y];
      const bounds=units.flatMap(([a,z,w,d])=>[iso(a,0,z),iso(a+w,0,z+d),iso(a+w,0,z),iso(a,h,z+d)]);
      const minX=Math.min(...bounds.map(p=>p[0])),maxX=Math.max(...bounds.map(p=>p[0])),minY=Math.min(...bounds.map(p=>p[1])),maxY=Math.max(...bounds.map(p=>p[1]));
      const scale=Math.min(1.32,165/Math.max(1,maxX-minX),78/Math.max(1,maxY-minY)),offX=(190-(maxX-minX)*scale)/2,offY=(100-(maxY-minY)*scale)/2;
      const pr=(a,y,z)=>{const [u,v]=iso(a,y,z);return [offX+(u-minX)*scale,offY+(v-minY)*scale];};
      function box(a,z,w,d,y1,y2,colors){
        const b=[pr(a,y1,z),pr(a+w,y1,z),pr(a+w,y1,z+d),pr(a,y1,z+d)];
        const t=[pr(a,y2,z),pr(a+w,y2,z),pr(a+w,y2,z+d),pr(a,y2,z+d)];
        polygon([b[1],b[2],t[2],t[1]],colors[1]);polygon([b[0],b[1],t[1],t[0]],colors[0]);polygon(t,colors[2]);
      }
      for(const [a,z,w,d] of [...units].reverse()){
        if(isWall){box(a,z,w,d,0,h,['#c8c4ac','#8d917c','#e9e6d5']);}
        else{
          const base=kind==='drawer'?12:kind==='island'?10:9;
          box(a,z,w,d,0,base,['#aa9679','#82795e','#cbc3aa']);box(a,z,w,d,base,h,['#dce4d9aa','#b8ccc4aa','#e5eadeaa']);
        }
      }
      svg.setAttribute('aria-label','Схема. '+data[purpose].items[variant].name+', '+num+' '+plural(num,data[purpose].unit)+'.');
    }
    function limits(){return {min:data[purpose].items[variant].kind==='angle'?2:1,max:99};}
    function render(){
      const item=data[purpose],opt=item.items[variant], lim=limits();
      input.min=lim.min;
      const valid=Number.isInteger(Number(input.value))&&Number(input.value)>=lim.min&&Number(input.value)<=lim.max&&input.value.trim()!=='';
      if(valid)count=Number(input.value);
      less.disabled=valid&&count<=lim.min;more.disabled=valid&&count>=lim.max;
      input.toggleAttribute('aria-invalid',!valid);
      if(!valid)input.setAttribute('aria-invalid','true');
      transfer.setAttribute('aria-disabled',String(!valid));
      $('#result-title').textContent=opt.name;$('#model-link').setAttribute('href',opt.link);
      detail.textContent=valid?(purpose==='art'?opt.label+' · ':'')+count+' '+plural(count,item.unit):'Введите целое число от '+lim.min+' до '+lim.max+'.';
      spec='Прошу предоставить прайс-лист. Экспонат: '+item.name+'. Оборудование: '+opt.name+'. '+(purpose==='art'?'Стыковка: '+opt.label.toLowerCase()+'. ':'')+item.count+': '+count+'.';
      if(valid)drawing(opt.kind,count);
    }
    function variants(){
      const item=data[purpose];$('#variants legend').textContent=item.legend;$('.qty-line>label').textContent=item.count;
      options.replaceChildren();
      item.items.forEach((opt,i)=>{
        const label=document.createElement('label'),r=document.createElement('input'),s=document.createElement('span');
        r.type='radio';r.name='variant';r.value=i;r.checked=i===variant;s.textContent=opt.label;label.append(r,s);options.append(label);
      });
      input.value=count;render();
    }
    $('#purposes').addEventListener('change',e=>{purpose=e.target.value;variant=0;count=purpose==='art'?3:1;variants();});
    options.addEventListener('change',e=>{variant=Number(e.target.value);count=clamp(count,limits().min,limits().max);input.value=count;render();});
    input.addEventListener('input',render);
    function step(delta){const lim=limits();count=clamp((Number(input.value)||count)+delta,lim.min,lim.max);input.value=count;render();}
    less.addEventListener('click',()=>step(-1));more.addEventListener('click',()=>step(1));
    $('#start-again').addEventListener('click',()=>{purpose='art';variant=0;count=3;const first=$('input[value="art"]',picker);first.checked=true;variants();first.focus({preventScroll:true});});
    transfer.addEventListener('click',e=>{
      if(transfer.getAttribute('aria-disabled')==='true'){e.preventDefault();input.focus();return;}
      openForm();msg.value=spec;msg.removeAttribute('aria-invalid');$('#buyer').focus({preventScroll:true});
    });
    variants();
  }

  const viewer=$('#viewer'), photo=$('#large-photo'), caption=$('#large-caption'),indexLabel=$('#viewer-count');
  let collection=[],pos=0;
  const prev=$('[data-view="prev"]'),next=$('[data-view="next"]');
  function display(posNew){
    pos=clamp(posNew,0,collection.length-1);const link=collection[pos];
    photo.src=link.href;photo.alt=link.dataset.caption;caption.textContent=link.dataset.caption;
    indexLabel.textContent=(pos+1)+' / '+collection.length;
    prev.hidden=next.hidden=collection.length<2;prev.disabled=pos===0;next.disabled=pos===collection.length-1;
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a.light-open');
    if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!viewer.showModal)return;
    e.preventDefault();const album=link.closest('.album-gallery,.article-images');collection=album?$$('.light-open',album):$$('.light-open').filter(a=>a.getClientRects().length);display(collection.indexOf(link));viewer.showModal();$('[data-view="close"]').focus();document.body.classList.add('is-viewing');
  });
  prev.addEventListener('click',()=>display(pos-1));next.addEventListener('click',()=>display(pos+1));
  $('[data-view="close"]').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer||e.target===photo.parentElement)viewer.close();});
  viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();display(pos-1);}if(e.key==='ArrowRight'){e.preventDefault();display(pos+1);}});
  viewer.addEventListener('close',()=>{document.body.classList.remove('is-viewing');photo.removeAttribute('src');});
})();
