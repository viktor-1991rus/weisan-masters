'use strict';
// Значения и зависимости хранятся в исходных select. Поле ввода служит только для поиска.
const pickers=(()=>{
 const controls=new WeakMap();
 const normalize=value=>value.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
 let current;
 function enhance(select){
  if(controls.has(select))return;
  const dialog=select.closest('dialog');
  const label=select.labels[0];
  const input=document.createElement('input');
  input.id=select.id+'-search';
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
  if(label)label.htmlFor=input.id;
  select.hidden=true;
  select.after(input);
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
  let matches=[],cursor=-1;
  function sync(){
   input.disabled=select.disabled;
   input.setAttribute('aria-invalid',select.getAttribute('aria-invalid')||'false');
   input.placeholder=select.options[0]?.text||'';
   input.value=select.value?select.selectedOptions[0].text:'';
  }
  function close(){
   if(current!==control)return;
   current=null;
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
   const top=viewport?.offsetTop||0,bottom=top+(viewport?.height||innerHeight);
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
   const row=list.children[index];
   if(!row||!matches.length){input.removeAttribute('aria-activedescendant');return}
   row.classList.add('active');
   input.setAttribute('aria-activedescendant',row.id);
   if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop-5;
   else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight+5;
  }
  function render(query){
   const q=normalize(query);
   matches=[...select.options].filter(o=>!o.disabled&&(o.value||(!select.required&&!q))&&normalize(o.text).includes(q));
   if(q)matches.sort((a,b)=>Number(normalize(b.text).startsWith(q))-Number(normalize(a.text).startsWith(q)));
   list.replaceChildren();
   for(const [i,opt] of matches.entries()){
    const row=document.createElement('div');
    row.id=list.id+'-'+i;
    row.dataset.index=i;
    row.setAttribute('role','option');
    row.setAttribute('aria-selected',String(opt.selected));
    row.textContent=opt.text;
    list.append(row);
   }
   if(!matches.length){
    const empty=document.createElement('div');
    empty.setAttribute('role','status');
    empty.textContent='Ничего не найдено';
    list.append(empty);
   }
   position();
   list.scrollTop=0;
   highlight(q&&matches.length?0:matches.findIndex(o=>o.selected));
  }
  function open(){
   if(input.disabled||current===control)return;
   current?.close();
   current=control;
   (dialog||document.body).append(list);
   list.showPopover?.();
   input.setAttribute('aria-expanded','true');
   input.placeholder='Начните вводить';
   input.value='';
   render('');
  }
  function choose(index){
   const option=matches[index];
   if(!option)return;
   const changed=select.selectedIndex!==option.index;
   select.selectedIndex=option.index;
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
  select.addEventListener('change',sync);
  new MutationObserver(sync).observe(select,{childList:true,attributes:true,attributeFilter:['disabled','aria-invalid']});
  input.addEventListener('focus',()=>input.select());
  input.addEventListener('click',e=>{
   if(current===control&&e.clientX>=input.getBoundingClientRect().right-34){
    close();
    input.blur();
   }else open();
  });
  input.addEventListener('input',()=>{
   const q=input.value;
   if(current!==control){open();input.value=q}
   render(q);
  });
  input.addEventListener('change',e=>e.stopPropagation());
  input.addEventListener('blur',close);
  input.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    if(current!==control)return open();
    const last=matches.length-1;
    highlight(e.key==='ArrowDown'?(cursor>=last?0:cursor+1):(cursor<=0?last:cursor-1));
   }else if(current===control){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
    if(e.key==='Enter'){e.preventDefault();choose(cursor)}
    if(e.key==='Tab')close();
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
 return {mount,sync,focus:el=>(controls.get(el)?.input||el).focus()};
})();
