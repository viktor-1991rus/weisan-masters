function setupHero(copy){
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
  light:'<path d="M7 16 15 8l9 9-8 8zM15 8l3-3 9 9-3 3M5 22l-2 2m7 1-3 4m9-1-1 2M4 16l-2 1"/>',
  readout:'<rect x="3" y="5" width="26" height="19" rx="2"/><path d="M7 10h10m-10 5h10M7 19h6m9-9h3m-3 5h3m-3 4h3M16 24v4m-5 0h10"/>',
  mill:'<path d="M4 25h24v3H4zM6 25V5h7v20m0-18h12v6H13m5 0v3h4v-3M11 21h17v4H11zM20 16v3m-4-1h-2m10 0h2M8 9h3m-3 4h3"/>',
  chuck:'<path d="M3 8h7v16H3zM6 9v14m4-13h4l4 3v6l-4 3h-4m8-8h9l3 2-3 2h-9m4-4-2 4m6-4-2 4"/>',
  turn:'<path d="M3 5h5v22H3zM8 10h10v2h9v8h-9v2H8m10-10v8M4 8h3m-3 16h3M11 16h17m-6 7 6 5v-6h-6zM25 5h-9l3-3m-3 3 3 3"/>',
  sleeve:'<ellipse cx="11" cy="19" rx="8" ry="9"/><ellipse cx="11" cy="19" rx="4" ry="5"/><path d="m6 12 10-7c7-5 17 7 11 14L16 26"/>'
 };
 const orderSpecs=[['turn','Обработка','Точение'],['sleeve','Деталь','Латунная втулка']];
 // Обе надписи занимают общую ячейку, поэтому вёрстка учитывает более длинную.
 for(const [selector,key] of [['#main-title','title'],['#subtitle','sub'],['.intro .primary span','cta']]){
  const cell=document.querySelector(selector);
  cell.classList.add('mode-copy');
  for(const mode of ['drive','order']){
   const item=document.createElement('span');
   item.className=mode+'-copy';
   item.textContent=copy[mode][key];
   cell.append(item);
  }
 }
 const legend=document.querySelector('.photo-specs');
 const controls=document.createElement('div');
 controls.className='spec-row drive-copy workshop-controls';
 controls.setAttribute('role','group');
 controls.setAttribute('aria-label','Переключение фотографий мастерских');
 controls.innerHTML=`
  <span class="spec frame-spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>
   <span><small></small><strong></strong></span></span>
  <span class="frame-actions">
   <button type="button" aria-label="Предыдущее фото"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
   <button type="button" class="playback"><svg viewBox="0 0 24 24"><path/></svg></button>
   <button type="button" aria-label="Следующее фото"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
  </span>`;
 const row=document.createElement('div');
 row.className='spec-row order-copy';
 row.innerHTML=orderSpecs.map(([symbol,label,value])=>
   `<span class="spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[symbol]}</svg>
    <span><small>${label}</small><strong>${value}</strong></span></span>`).join('');
 const counter=document.createElement('span');
 counter.className='frame-number';
 legend.append(controls,row,counter);
 return workshopSlides(document.querySelector('.drive-photo'),controls,counter,symbols);
}

function workshopSlides(stage,controls,counter,symbols){
 const photos=[
  ['01','Владелец WM210F400 у верстака с инструментами', 'lathe', 'Токарный станок', 'WM210F400'],
  ['02','Игорь из Бикина у синего токарного станка', 'lathe', 'Токарный станок', 'Серия RC'],
  ['03','Мастер у настольного станка в мастерской', 'light', 'Рабочая зона', 'Подсветка станка'],
  ['05','Владелец у станка с цифровым индикатором', 'readout', 'Токарный станок', 'Цифровая индикация'],
  ['06','Мастер между двумя станками', 'mill', 'Два станка', 'Токарный и фрезерный'],
  ['07','Мастер в синей футболке рядом с токарным станком', 'chuck', 'Оснастка', 'Сверлильный патрон'],
  ['08','Владелец станка CJM за работой', 'lathe', 'Токарный станок', 'Серия CJM'],
  ['10','Мастер обрабатывает деталь на станке', 'turn', 'За станком', 'Токарные работы']
 ];
 const [previous,play,next]=controls.querySelectorAll('button');
 const spec=controls.querySelector('.frame-spec');
 function describe(index){
  const [,,icon,label,value]=photos[index];
  spec.querySelector('svg').innerHTML=symbols[icon];
  spec.querySelector('small').textContent=label;
  spec.querySelector('strong').textContent=value;
  counter.textContent=format(index+1)+' / '+format(photos.length);
  counter.style.setProperty('--progress', (index+1)/photos.length);
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 760px)');
 const format=n=>String(n).padStart(2,'0');
 let enabled=false,visible=false,paused=motion.matches,gesture=null;
 let current=-1,target=0,timer,request=0,preload;
 const file=i=>'media/hero/owners/'+photos[i][0]+(mobile.matches?'-sm':'')+'.webp';
 const wrap=i=>(i+photos.length)%photos.length;

 // Для портретов подгружаем продолжение мастерской. Поверх всегда лежит оригинал.
 function prepare(index,priority){
  const [id,alt]=photos[index];
  const img=new Image();
  img.fetchPriority=priority;
  img.alt=alt;
  img.draggable=false;
  img.src=file(index);
  let room;
  if(['07','08','10'].includes(id)){
   room=new Image();
   room.alt='';
   room.fetchPriority=priority;
   room.src='media/hero/owners/'+id+'-bg.webp';
  }
  return {img,room};
 }
 function schedule(){
  clearTimeout(timer);
  if(!enabled||paused||!visible||document.hidden||gesture||current<0||target!==current)return;
  // Подготавливаем только один следующий кадр, когда галерея видна.
  const upcoming=wrap(current+1);
  if(preload?.img.getAttribute('src')!==file(upcoming))preload=prepare(upcoming,'low');
  timer=setTimeout(()=>show(upcoming),4000);
 }
 async function show(index,instant=false,attempt=0){
  clearTimeout(timer);
  const ticket=++request;
  target=index;
  const src=file(index);
  const {img,room}=preload?.img.getAttribute('src')===src?preload:prepare(index,current<0?'high':'auto');
  preload=null;
  try{
   await Promise.all([img.decode(),room?.decode().catch(()=>null)]);
  }catch{
   if(ticket!==request)return;
   if(attempt+1<photos.length)return show(wrap(index+1),instant,attempt+1);
   target=current;
   return;
  }
  if(ticket!==request||!enabled)return;
  const frame=document.createElement('div');
  frame.className='workshop-frame';
  frame.dataset.photo=photos[index][0];
  if(room?.naturalWidth){
   const print=document.createElement('span');
   print.className='extended-photo';
   print.style.backgroundImage='url("'+room.getAttribute('src')+'")';
   print.append(img);
   frame.append(print);
  }else frame.append(img);
  frame.style.setProperty('--shot','url("'+(room?.naturalWidth?room.getAttribute('src'):src)+'")');
  // При быстром свайпе сохраняем более заметный из двух кадров под новым.
  if(stage.children.length===2){
   const incoming=stage.lastElementChild;
   const transition=incoming.getAnimations()[0];
   if(transition && transition.effect.getComputedTiming().progress<.5){
    incoming.remove();
    transition.cancel();
   }else{
    transition?.finish();
    stage.firstElementChild.remove();
   }
  }
  const old=stage.lastElementChild;
  old?.setAttribute('aria-hidden','true');
  stage.append(frame);
  if(old&&!instant&&!motion.matches){
   const fade=frame.animate([{opacity:0},{opacity:1}],{duration:620,easing:'ease-in-out'});
   fade.onfinish=()=>old.remove();
  }else old?.remove();
  if(index!==current){
   describe(index);
   if(old&&!instant&&!motion.matches)uiMotion.reveal(spec);
  }
  current=index;
  schedule();
 }
 function step(delta){if(enabled)show(wrap(target+delta))}
 function playback(stop){
  paused=stop;
  play.setAttribute('aria-label',stop?'Включить показ фотографий':'Приостановить показ фотографий');
  play.querySelector('path').setAttribute('d',stop?'M7 4v16l12-8z':'M8 5v14M16 5v14');
  schedule();
 }
 playback(paused);
 previous.onclick=()=>step(-1);
 next.onclick=()=>step(1);
 play.onclick=()=>playback(!paused);
 controls.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   step(e.key==='ArrowRight'?1:-1);
  }
 });
 stage.addEventListener('pointerdown',e=>{
  if(!enabled||!e.isPrimary||e.button!==0)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
  stage.setPointerCapture(e.pointerId);
  clearTimeout(timer);
 });
 stage.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  gesture=null;
  if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);
  else schedule();
 });
 stage.addEventListener('lostpointercapture',e=>{
  if(gesture?.id===e.pointerId){gesture=null;schedule()}
 });
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.25;
  schedule();
 },{threshold:.25}).observe(stage);
 document.addEventListener('visibilitychange',schedule);
 motion.addEventListener('change',()=>playback(motion.matches));
 mobile.addEventListener('change',()=>{if(enabled)show(target,true)});
 return mode=>{
  enabled=mode==='drive';
  stage.inert=controls.inert=!enabled;
  gesture=null;
  if(!enabled){request++;clearTimeout(timer);return}
  if(current<0||stage.querySelector('.workshop-frame:last-child img')?.getAttribute('src')!==file(target))show(target,true);
  else schedule();
 };
}
