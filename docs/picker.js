'use strict';
// Значения и зависимости хранятся в исходных select. Поле ввода служит только для поиска.
const pickers=(()=>{
 const controls=new WeakMap(),places=new WeakMap(),regions=new WeakSet();
 // Одна цепочка полей для карты и регистрации. Первый пункт — подсказка или сброс фильтра.
 function locationFields(country,region,place,clearError){
  places.set(place,{country,region});
  regions.add(region);
  function populate(field,options=[]){
   field.length=1;
   for(const name of options)field.add(new Option(name,name));
   field.disabled=!options.length;
   field.selectedIndex=0;
   clearError?.(field,'');
  }
  populate(country,Object.keys(locationsDB.countries));
  region.onchange=()=>{
   populate(place);
   place.disabled=!region.value;
  };
  country.onchange=()=>{
   const code=locationsDB.countries[country.value];
   populate(region,regionNames[code]);
   if(code)locationsDB.load(code).catch(()=>{});
   region.onchange();
  };
  country.onchange();
  return country.onchange;
 }
 const {normalize}=locationsDB;
 const placeTypes=new Map(Object.entries({г:'город',д:'деревня',дер:'деревня',с:'село',п:'поселок',пос:'поселок'}));
 const regionAliases=new Map(Object.entries({
  спб:'санкт петербург',мск:'москва',хмао:'ханты мансийский',янао:'ямало ненецкий',рт:'татарстан'
 }));
 let current;
 function enhance(select){
  if(controls.has(select))return;
  const free=select.tagName==='INPUT';
  const place=places.get(select);
  const dialog=select.closest('dialog');
  const label=select.labels[0];
  const input=free?select:document.createElement('input');
  if(!free)input.id=select.id+'-search';
  input.type='text';
  input.className='picker-input';
  input.autocomplete='off';
  input.spellcheck=false;
  input.setAttribute('role','combobox');
  input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-expanded','false');
  input.setAttribute('aria-required',String(select.required));
  for(const name of ['aria-label','aria-describedby']){
   if(select.hasAttribute(name))input.setAttribute(name,select.getAttribute(name));
  }
  if(!free){
   if(label)label.htmlFor=input.id;
   select.hidden=true;
   select.after(input);
  }
  if(dialog){
   const wrap=document.createElement('div');
   wrap.className='control picker-control';
   input.before(wrap);
   wrap.append(input);
   wrap.insertAdjacentHTML('beforeend',icon('down',16));
  }
  const list=document.createElement('div');
  list.className='picker-list';
  list.id=select.id+'-options';
  list.setAttribute('role','listbox');
  list.setAttribute('aria-label',select.getAttribute('aria-label')||label.textContent.trim());
  input.setAttribute('aria-controls',list.id);
  if(list.showPopover)list.setAttribute('popover','manual');
  let matches=[],cursor=-1,request=0,rendered=0;
  const emptyHint=free?input.placeholder:select.options[0]?.text;
  function sync(){
   if(free){input.placeholder=emptyHint;return}
   input.disabled=select.disabled;
   input.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');
   input.placeholder=select.options[0]?.text||'';
   input.value=select.value?select.selectedOptions[0].text:'';
   input.title=[input.value,select.selectedOptions[0]?.dataset.area].filter(Boolean).join(' · ');
  }
  function close(){
   if(current!==control)return;
   current=null;
   request++;
   input.setAttribute('aria-expanded','false');
   input.removeAttribute('aria-activedescendant');
   if(list.hidePopover&&list.matches(':popover-open'))list.hidePopover();
   list.remove();
   sync();
  }
  function position(){
   if(current!==control)return;
   const box=input.getBoundingClientRect();
   const viewport=window.visualViewport;
   let top=viewport?.offsetTop||0,bottom=top+(viewport?.height||innerHeight);
   // На телефоне список адресов помещается между закреплёнными панелями мастерской.
   if(input.closest('.editor')&&matchMedia('(max-width:850px)').matches){
    top=Math.max(top,document.getElementById('dock').getBoundingClientRect().bottom);
    bottom=Math.min(bottom,input.form.querySelector('.editor-buttons').getBoundingClientRect().top);
   }
   if(!box.width||box.bottom<top||box.top>bottom)return close();
   const below=bottom-box.bottom-14,above=box.top-top-14;
   const up=below<Math.min(260,Math.max(matches.length,1)*42+14)&&above>below;
   const w=Math.min(Math.max(198,box.width),document.documentElement.clientWidth-20);
   list.style.width=w+'px';
   list.style.maxHeight=Math.max(56,Math.min(286,up?above:below))+'px';
   list.style.left=Math.max(10,Math.min(box.left,document.documentElement.clientWidth-w-10))+'px';
   list.style.top=(up?box.top-list.offsetHeight-6:box.bottom+6)+'px';
   list.classList.toggle('above',up);
  }
  function highlight(index){
   list.querySelector('.active')?.classList.remove('active');
   cursor=index;
   while(index>=rendered&&rendered<matches.length)appendRows();
   const row=list.children[index];
   if(!row||!matches.length){input.removeAttribute('aria-activedescendant');return}
   row.classList.add('active');
   input.setAttribute('aria-activedescendant',row.id);
   if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop-5;
   else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight+5;
  }
  function appendRows(){
   const end=Math.min(matches.length,rendered+50);
   const fragment=document.createDocumentFragment();
   for(;rendered<end;rendered++){
    const opt=matches[rendered],row=document.createElement('div');
    row.id=list.id+'-'+rendered;
    row.dataset.index=rendered;
    row.setAttribute('role','option');
    row.setAttribute('aria-posinset',rendered+1);
    row.setAttribute('aria-setsize',matches.length);
    const choice=free?null:select.selectedOptions[0];
    const chosen=opt.region?choice?.value===opt.text&&choice.dataset.area===opt.area&&choice.dataset.region===opt.region:opt.selected;
    row.setAttribute('aria-selected',String(!!chosen));
    row.setAttribute('aria-label',opt.text);
    const title=document.createElement('span');
    title.textContent=opt.text;
    const hint=[!place&&opt.region,opt.area].filter(Boolean).join(' · ');
    if(hint){
     const note=document.createElement('small');
     note.textContent=hint;
     title.append(note);
     row.setAttribute('aria-description',hint);
    }
    row.append(title);
    fragment.append(row);
   }
   list.append(fragment);
  }
  list.addEventListener('scroll',()=>{
   if(list.scrollTop+list.clientHeight>=list.scrollHeight-60&&rendered<matches.length)appendRows();
  });
  function render(query){
   const stamp=++request;
   let q=normalize(query);
   let kind='';
   if(place||free){
    const type=q.match(/^(г|д|п|с|пос|дер|город|деревня|село|поселок|хутор|станица) +/);
    if(type){
     kind=placeTypes.get(type[1])||type[1];
     q=q.slice(type[0].length);
    }
   }
   if(regions.has(select))q=regionAliases.get(q)||q.replace(/^респ /,'республика ');
   const local=free?[]:[...select.options].filter(o=>!o.disabled&&(!place||!o.value)&&
    (o.value||(!select.required&&!q))&&normalize(o.text).includes(q));
   if(q)local.sort((a,b)=>Number(normalize(b.text).startsWith(q))-Number(normalize(a.text).startsWith(q)));
   function show(items,status){
    if(stamp!==request||current!==control)return;
    matches=items;
    rendered=0;
    list.replaceChildren();
    appendRows();
    if(!matches.length){
     const empty=document.createElement('div');
     empty.setAttribute('role','status');
     empty.textContent=status||'Ничего не найдено';
     list.append(empty);
    }
    position();
    list.scrollTop=0;
    const selected=matches.findIndex(o=>o.selected);
    highlight(q&&matches.length?0:selected<50?selected:-1);
   }
   if(free&&q.length<2)return show([],'Введите хотя бы две буквы');
   if(!place&&!free)return show(local);
   const country=place?.country.value||'';
   const region=place?.region.value||'';
   const result=locationsDB.search(q,country,region);
   function display(items){
    if(stamp!==request||current!==control)return;
    if(kind){
     const filtered=items.filter(o=>normalize(o.area.split(',')[0])===kind);
     if(filtered.length)items=filtered;
    }
    show(local.concat(items));
   }
   if(!result.then)return display(result);
   show([],'Загружаем справочник…');
   result.then(display,()=>show([],'Не удалось загрузить список. Повторите ввод.'));
  }
  function open(){
   if(input.disabled||current===control)return;
   current?.close();
   current=control;
   (dialog||document.body).append(list);
   list.showPopover?.();
   input.setAttribute('aria-expanded','true');
   if(!free){
    input.placeholder=place?'Введите название':'Начните вводить';
    input.value='';
   }
   render(input.value);
  }
  function choose(index){
   const option=matches[index];
   if(!option)return;
   if(free){
    input.value=option.text;
    close();
    if(window.matchMedia('(pointer:coarse)').matches)input.blur();
    return;
   }
   const changed=select.selectedIndex!==option.index;
   if(option.region){
    const picked=new Option(option.text,option.text,false,true);
    picked.dataset.area=option.area;
    picked.dataset.region=option.region;
    picked.locationPoint=option;
    select.length=1;
    select.add(picked);
    select.selectedIndex=picked.index;
   }else select.selectedIndex=option.index;
   close();
   if(window.matchMedia('(pointer:coarse)').matches)input.blur();
   else input.select();
   if(changed){
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.dispatchEvent(new Event('change',{bubbles:true}));
    uiMotion.reveal(input);
   }
  }
  const control={input,list,sync,close,position};
  controls.set(select,control);
  sync();
  if(!free){
   select.addEventListener('change',sync);
   new MutationObserver(sync).observe(select,{childList:true,attributes:true,attributeFilter:['disabled','aria-invalid']});
  }
  input.addEventListener('focus',()=>{if(!free)input.select()});
  input.addEventListener('click',e=>{
   if(current===control&&e.clientX>=input.getBoundingClientRect().right-34){
    close();
    input.blur();
   }else open();
  });
  input.addEventListener('input',()=>{
   const q=input.value;
   if(current!==control){open();input.value=q;if(free)return}
   render(q);
  });
  if(!free)input.addEventListener('change',e=>e.stopPropagation());
  input.addEventListener('blur',close);
  input.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    if(current!==control)return open();
    const last=matches.length-1;
    highlight(e.key==='ArrowDown'?Math.min(last,cursor+1):Math.max(0,cursor-1));
   }else if(current===control){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
    if(e.key==='Enter'){e.preventDefault();choose(cursor)}
    if(e.key==='Tab'){
     if(input.value&&(matches.length===1||matches[0]&&normalize(matches[0].text)===normalize(input.value)&&matches[1]?.text!==matches[0].text))choose(0);
     else close();
    }
   }else if(e.key==='Enter'){e.preventDefault();open()}
  });
  list.addEventListener('mousedown',e=>e.preventDefault());
  list.addEventListener('click',e=>{
   const row=e.target.closest('[role=option]');
   if(row)choose(Number(row.dataset.index));
  });
  dialog?.addEventListener('close',close);
 }
 function mount(root){root.querySelectorAll('select').forEach(enhance)}
 function sync(root){root.querySelectorAll('select').forEach(s=>controls.get(s)?.sync())}
 document.addEventListener('pointerdown',e=>{
  if(current&&e.target!==current.input&&!current.list.contains(e.target))current.close();
 },true);
 const reposition=()=>current?.position();
 document.addEventListener('scroll',e=>{if(e.target!==current?.list)reposition()},true);
 window.addEventListener('resize',reposition);
 window.visualViewport?.addEventListener('resize',reposition);
 window.visualViewport?.addEventListener('scroll',reposition);
 return {mount,sync,locationFields,suggest:enhance,focus:el=>(controls.get(el)?.input||el).focus()};
})();
