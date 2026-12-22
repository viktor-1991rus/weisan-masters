function setupHero(copy){
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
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
  <span class="spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols.lathe}</svg>
   <span><small>Мастерские WEISAN</small><strong class="frame-number"></strong></span></span>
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
 legend.append(controls,row);
 return workshopSlides(document.querySelector('.drive-photo'),controls);
}

function workshopSlides(stage,controls){
 const photos=[
  ['01','Владелец WM210F400 у верстака с инструментами'],
  ['02','Игорь из Бикина у синего токарного станка'],
  ['03','Мастер у настольного станка в мастерской'],
  ['05','Владелец у станка с цифровым индикатором'],
  ['06','Мастер между двумя станками'],
  ['07','Мастер в синей футболке рядом с токарным станком'],
  ['08','Владелец станка CJM за работой'],
  ['10','Мастер обрабатывает деталь на станке']
 ];
 const [previous,play,next]=controls.querySelectorAll('button');
 const counter=controls.querySelector('.frame-number');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 760px)');
 const format=n=>String(n).padStart(2,'0');
 let enabled=false,visible=false,paused=motion.matches,gesture=null;
 let current=-1,target=0,timer,request=0,preload;
 const file=i=>'media/hero/owners/'+photos[i][0]+(mobile.matches?'-sm':'')+'.webp';
 const wrap=i=>(i+photos.length)%photos.length;

 function schedule(){
  clearTimeout(timer);
  if(!enabled||paused||!visible||document.hidden||gesture||current<0||target!==current)return;
  // Подготавливаем только один следующий кадр, когда галерея видна.
  const upcoming=wrap(current+1);
  if(preload?.getAttribute('src')!==file(upcoming)){
   preload=new Image();
   preload.fetchPriority='low';
   preload.src=file(upcoming);
  }
  timer=setTimeout(()=>show(upcoming),4000);
 }
 async function show(index,instant=false,attempt=0){
  clearTimeout(timer);
  const ticket=++request;
  target=index;
  const src=file(index);
  const img=preload?.getAttribute('src')===src?preload:new Image();
  preload=null;
  img.alt=photos[index][1];
  img.draggable=false;
  if(!img.hasAttribute('src')){
   img.fetchPriority=current<0?'high':'auto';
   img.src=src;
  }
  try{await img.decode()}catch{
   if(ticket!==request)return;
   if(attempt+1<photos.length)return show(wrap(index+1),instant,attempt+1);
   target=current;
   return;
  }
  if(ticket!==request||!enabled)return;
  const frame=document.createElement('div');
  frame.className='workshop-frame';
  frame.dataset.photo=photos[index][0];
  frame.style.setProperty('--shot','url("'+src+'")');
  frame.append(img);
  const old=stage.lastElementChild;
  if(old){
   while(stage.firstElementChild!==old)stage.firstElementChild.remove();
   old.setAttribute('aria-hidden','true');
  }
  stage.append(frame);
  if(old&&!instant&&!motion.matches){
   const fade=frame.animate([{opacity:0},{opacity:1}],{duration:620,easing:'ease-in-out'});
   fade.finished.then(()=>old.remove(),()=>old.remove());
  }else old?.remove();
  current=index;
  counter.textContent=format(index+1)+' / '+format(photos.length);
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
