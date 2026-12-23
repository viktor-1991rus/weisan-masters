function setupHero(copy){
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
  mill:'<path d="M4 25h24v3H4zM6 25V5h7v20m0-18h12v6H13m5 0v3h4v-3M11 21h17v4H11zM20 16v3m-4-1h-2m10 0h2M8 9h3m-3 4h3"/>',
  turn:'<path d="M3 5h5v22H3zM8 10h10v2h9v8h-9v2H8m10-10v8M4 8h3m-3 16h3M11 16h17m-6 7 6 5v-6h-6zM25 5h-9l3-3m-3 3 3 3"/>',
  sleeve:'<ellipse cx="11" cy="19" rx="8" ry="9"/><ellipse cx="11" cy="19" rx="4" ry="5"/><path d="m6 12 10-7c7-5 17 7 11 14L16 26"/>'
 };
 symbols.holder='<path d="M5 11 16 5l11 6v11l-11 6-11-6zM5 11l11 6 11-6M16 17v11M11 8l11 6M21 8l-11 6M3 18l9 5m8 0 9-5"/>';
 symbols.tail='<path d="M2 27h28M11 25l3-9h10l3 9M10 7h14v10H10zM10 10H6l-4 3h8m14-1h5m0-5v10M16 7V4h5"/>';
 symbols.readout='<rect x="3" y="5" width="26" height="18" rx="2"/><path d="M7 10h8m-8 4h8m-8 4h8M20 10h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1M16 23v5m-5 0h10"/>';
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
 controls.className='spec-row drive-copy workshop-caption';
 function caption(icon='',label='',value=''){
  return `<span class="spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[icon]||''}</svg>
   <span><small>${label}</small><strong>${value}</strong></span></span>`;
 }
 controls.innerHTML=caption()+caption();
 const row=document.createElement('div');
 row.className='spec-row order-copy';
 row.innerHTML=orderSpecs.map(item=>caption(...item)).join('');
 const progress=document.createElement('span');
 progress.className='frame-progress drive-copy';
 progress.setAttribute('aria-hidden','true');
 legend.append(controls,row,progress);
 return workshopSlides(document.querySelector('.drive-photo'),controls,progress,symbols);
}

function workshopSlides(stage,controls,progress,symbols){
 // Порядок выносок повторяет порядок объектов слева направо без отражения фото.
 // Модель 10 и обозначение токарного на 06 не читаются. Используем только видимые признаки.
 const photos=[
  {id:'01',alt:'Токарный станок WEISAN WM210F400 у верстака',notes:[
   ['lathe','Токарный станок','WM210F400',.24,.71],
   ['holder','Резцедержатель','На 4 резца',.39,.61]]},
  // По компоновке панели и таблице резьб вероятна RC210F. Индекс длины на фото закрыт.
  {id:'03',baseWidth:1920,alt:'Мастер рядом с токарным станком WEISAN, предположительно серии RC210F',notes:[
   ['lathe','Токарный станок','Серия RC210F',.271,.655],
   ['turn','Подача резца','Суппорт',.526,.653]]},
  {id:'10',alt:'Мастер работает на токарном станке WEISAN',notes:[
   ['turn','Токарный станок','WEISAN',.23,.555],
   ['tail','Узел станка','Задняя бабка',.507,.452]]},
  {id:'91',baseWidth:1440,alt:'Токарный станок WEISAN WX360K1000 MAX в мастерской',notes:[
   ['lathe','Токарный станок','WX360K1000 MAX',.33,.678],
   ['readout','Управление','Дисплей',.546,.51]]},
  {id:'06',alt:'Токарный станок с цифровой индикацией и фрезерный WEISAN BF32XC',notes:[
   ['readout','Токарный станок','С блоком УЦИ',.404,.259],
   ['mill','Фрезерный станок','BF32XC',.852,.404]]}
 ];
 const labels=[...controls.querySelectorAll('.spec')];
 const guides=document.createElementNS('http://www.w3.org/2000/svg','svg');
 guides.setAttribute('class','photo-guides drive-copy');
 guides.setAttribute('aria-hidden','true');
 controls.parentElement.append(guides);
 // Ширина и доступный текст всегда соответствуют итоговой подписи.
 // Временные символы рисуются поверх неё и не попадают в озвучивание.
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let scanFrame;
 function decodeLabels(labels){
  cancelAnimationFrame(scanFrame);
  const slots=[];
  labels.forEach(([node,text],row)=>{
   node.textContent=text;
   if(motion.matches)return;
   const layer=document.createElement('span');
   layer.className='readout';
   layer.setAttribute('aria-hidden','true');
   [...text].forEach((letter,i)=>{
    const alphabet=/\d/.test(letter)?'0123456789':/[A-Z]/.test(letter)?'WXRCFHMBDK':/[А-ЯЁ]/i.test(letter)?'АВЕКЛМНОРСТУХ':'';
    const cell=document.createElement('span');
    cell.textContent=letter;
    if(alphabet){
     const start=110+row*95+i*360/text.length;
     cell.dataset.glyph='';
     slots.push({cell,start,alphabet,i});
    }
    layer.append(cell);
   });
   node.append(layer);
  });
  const started=performance.now();
  function update(now){
   const elapsed=now-started;
   if(!enabled||motion.matches||elapsed>840){
    for(const [node,text] of labels)node.textContent=text;
    return;
   }
   for(const {cell,start,alphabet,i} of slots){
    const tick=Math.floor((elapsed-start)/56);
    if(tick<0)continue;
    if(tick>=4){delete cell.dataset.glyph;continue}
    const symbol=alphabet[(i*3+tick*7)%alphabet.length];
    if(cell.dataset.glyph!==symbol)cell.dataset.glyph=symbol;
   }
   scanFrame=requestAnimationFrame(update);
  }
  if(slots.length)scanFrame=requestAnimationFrame(update);
 }
 function describe(index){
  decodeLabels(photos[index].notes.map(([icon,label,value],i)=>{
   const item=labels[i];
   item.querySelector('svg').innerHTML=symbols[icon];
   item.querySelector('small').textContent=label;
   return [item.querySelector('strong'),value];
  }));
  progress.style.setProperty('--progress', (index+1)/photos.length);
 }

 let enabled=false,visible=false,paused=motion.matches,gesture=null;
 let current=-1,target=0,timer,request=0,preload;
 const file=i=>'media/hero/owners/'+photos[i].id+'.webp';
 const wrap=i=>(i+photos.length)%photos.length;

 function locate(){
  const img=stage.querySelector('.workshop-frame:last-child img');
  if(!enabled||!img||current<0||img.closest('.workshop-frame').getAnimations().length)return;
  const box=guides.getBoundingClientRect(), shot=img.getBoundingClientRect();
  const paths=photos[current].notes.map(([,,,px,py],i)=>{
   const label=labels[i].getBoundingClientRect();
   const x=Math.round(shot.left+shot.width*px-box.left);
   const y=Math.round(shot.top+shot.height*py-box.top);
   const sy=Math.round(label.top-box.top)-8;
   const sx=Math.round(label.left-box.left+(i?9:label.width*.33));
   const dy=sy-y;
   if(dy<20)return '';
   // Переломы под 45°. У короткой выноски нет лишнего горизонтального участка.
   const reach=dy-10, dx=x-sx, dir=Math.sign(dx);
   const run=Math.min(Math.abs(dx),Math.round(reach*.56),68);
   const rise=Math.round((reach-run)*(i ? .39 : .25));
   const turn=sy-rise;
   let d=`M${sx} ${sy}V${turn}`;
   if(Math.abs(dx)>run+12){
    const first=Math.round(run*.56);
    d+=`l${dir*first} -${first}H${x-dir*(run-first)}`;
   }
   d+=`L${x} ${turn-run}V${y+9}`;
   return `<circle cx="${sx}" cy="${sy}" r="2" fill="currentColor" stroke="none"/>
    <path class="leader" pathLength="1" d="${d}"/>
    <g transform="translate(${x},${y})">
     <path d="M-3.5 13 0 9l3.5 4M-7-3v-4h4M3-7h4v4M7 3v4H4M-4 7h-3V3"/>
     <circle class="target-point" r="2.7" fill="currentColor" stroke="none"/>
    </g>`;
  });
  const drawing=paths.join('');
  if(drawing!==lastDrawing){
   guides.innerHTML=drawing;
   lastDrawing=drawing;
  }
 }
 let lastDrawing='';
 const layout=new ResizeObserver(locate);
 layout.observe(stage);
 layout.observe(controls);
 labels.forEach(el=>layout.observe(el));
 document.fonts.ready.then(locate);

 // В кадре 10 поверх широкого фона лежит оригинальный портрет.
 function prepare(index,priority){
  const {id,alt,baseWidth}=photos[index];
  const img=new Image();
  img.fetchPriority=priority;
  img.alt=alt;
  img.draggable=false;
  if(baseWidth){
   img.sizes='(max-width:760px) 116vw, (max-width:1600px) 60vw, 970px';
   img.srcset=file(index)+' '+baseWidth+'w, media/hero/owners/'+id+'-4k.webp 3840w';
  }
  img.src=file(index);
  let room;
  if(id==='10'){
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
  timer=setTimeout(()=>show(upcoming),4100);
 }
 async function show(index,instant=false,attempt=0,direction=1){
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
  frame.dataset.photo=photos[index].id;
  if(room?.naturalWidth){
   const print=document.createElement('span');
   print.className='extended-photo';
   print.style.backgroundImage='url("'+room.getAttribute('src')+'")';
   print.append(img);
   frame.append(print);
  }else if(photos[index].id==='03'){
   const focus=document.createElement('span');
   focus.className='focus-shot';
   focus.append(img);
   frame.append(focus);
  }else{
   if(photos[index].id==='10')frame.classList.add('portrait-fallback');
   frame.append(img);
  }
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
  if(index!==current){
   describe(index);
   current=index;
  }
  locate();
  if(old&&!instant&&!motion.matches){
   const fade=frame.animate([
    {opacity:0,transform:'translateX('+direction*2.8+'%) scale(1.055)'},
    {opacity:1,transform:'translateX(0) scale(1)'}
   ],{duration:780,easing:'cubic-bezier(.28,.65,.24,1)'});
   fade.onfinish=()=>{old.remove();locate()};
  }else old?.remove();
  schedule();
 }
 function step(delta){if(enabled)show(wrap(target+delta),false,0,delta)}
 function playback(stop){
  paused=stop;
  stage.setAttribute('aria-label','Мастерские WEISAN. Стрелки — сменить фото, пробел — '+(stop?'продолжить показ':'приостановить показ'));
  schedule();
 }
 stage.tabIndex=0;
 playback(paused);
 stage.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){
   e.preventDefault();
   playback(!paused);
  }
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
  else if(Math.hypot(dx,dy)<7)playback(!paused);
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

 return mode=>{
  enabled=mode==='drive';
  stage.inert=!enabled;
  gesture=null;
  if(!enabled){request++;clearTimeout(timer);return}
  if(current<0||stage.querySelector('.workshop-frame:last-child img')?.getAttribute('src')!==file(target))show(target,true);
  else {locate();schedule()}
 };
}
