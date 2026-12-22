// Три варианта одного экрана. Загрузка только по ссылке с ?hero=1, 2 или 3.
(()=>{
 const root=document.documentElement;
 if(!root.dataset.hero)return;
 const intro=document.querySelector('.intro');
 const stage=document.createElement('div');
 stage.className='night hero-stage';
 const frame=document.createElement('div');
 frame.className='wrap';
 document.querySelector('.discovery').before(stage);
 stage.append(frame);
 frame.append(intro);
 const picture=document.getElementById('showcase');
 const choices=['Мастерская','Владелец','Крупный план'];
 const nav=document.createElement('nav');
 nav.className='hero-select';
 const stories=[
  [[33,'За работой','Мастер в защитных очках за станком WEISAN'],[34,'Шестерня','Проверка биения шестерни часовым индикатором']],
  [[13,'Мастерская','Владелец с ящиком WEISAN между станками'],[37,'Проточка','Проточка ступенчатой детали в мастерской']],
 ];
 // Мини-схемы иллюстрируют тип оборудования или операцию, без привязки к модели.
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3"/><path class="cut" d="M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
  mill:'<path d="M4 25h24v3H4zM6 25V5h7v20m0-18h12v6H13m5 0v3h4v-3M11 21h17v4H11z"/><path class="cut" d="M20 16v3m-4-1h-2m10 0h2M8 9h3m-3 4h3"/>',
  gauge:'<circle cx="16" cy="13" r="10"/><path d="M14 23v3h4v-3m-2 3v3M5 29h22M9 13h2m5-7v2m5 5h2"/><path class="cut" d="m16 13 4-4M13 18h6"/><circle cx="16" cy="13" r="1.5"/>',
  turn:'<path d="M3 5h5v22H3zM8 10h10v2h9v8h-9v2H8m10-10v8M4 8h3m-3 16h3"/><path class="cut" d="M11 16h17m-6 7 6 5v-6h-6zM25 5h-9l3-3m-3 3 3 3"/>'
 };
 const specs={
  33:[['lathe','Токарный','станок']],
  13:[['lathe','Токарный','станок'],['mill','Фрезерный','станок']],
  34:[['gauge','Контроль биения','Шестерня']],
  37:[['turn','Проточка','Стальная деталь']]
 };
 function legend(id,order){
  const box=document.createElement('div');
  box.className='photo-specs';
  const labels=order&&id===33?[['turn','Точение','Обработка металла']]:specs[id];
  box.innerHTML=labels.map(([symbol,title,subtitle])=>
   `<span class="callout"><span class="callout-text">
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[symbol]}</svg>
      <span>${title}<small>${subtitle}</small></span>
    </span></span>`).join('');
  return box;
 }
 const story=id=>'hero/story-'+id+'.webp';
 if(!new URLSearchParams(location.search).has('clean'))stage.before(nav);
 const shots={
  1:[['hero/workshop-1536.webp','Мастер за токарным станком в мастерской','workshop'],
     ['hero/turning-1536.webp','Токарная обработка латунной втулки','turning']],
  3:[['hero/workshop-hero.jpg','Патрон и резцедержатель токарного станка'],
     ['hero/turning-hero.jpg','Обработка латунной детали резцом']]
 };
 let latest='';
 function show(){
  const v=root.dataset.hero;
  const order=document.body.dataset.mode?document.body.dataset.mode==='order':new URLSearchParams(location.search).has('detal');
  const compare=v==='2';
  const param=new URLSearchParams(location.search).get('photo');
  const views=stories.map(pair=>pair[+order]);
  if(order)views.push([33,'У станка',stories[0][0][2]]);
  const current=compare?(param==='2'||(order&&param==='3')?param:'1'):v;
  const group=compare?'photo-'+Number(order):'layout';
  const key=group+'-'+current+'-'+Number(order);
  if(latest===key)return;
  latest=key;
  if(nav.dataset.group!==group){
   nav.dataset.group=group;
   nav.classList.toggle('photo-choices',compare);
   nav.setAttribute('aria-label',compare?'Сравнение фотографий':'Сравнение первых экранов');
   const options=compare?views:choices.map(name=>[null,name]);
   nav.innerHTML='<span>'+(compare?'Фото':'Вариант')+'</span>'+options.map(([id,name],i)=>
    `<button type="button" value="${i+1}" aria-label="${i+1}. ${name}">${id?'<img alt="" src="media/'+story(id)+'">':''}${i+1}<span>${name}</span></button>`).join('');
  }
  for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===current));
  const [id,,description]=compare?views[current-1]:[];
  const [src,alt,format]=compare?[story(id),description]:shots[v][+order];
  const photo=document.createElement('picture');
  if(format){
   const source=document.createElement('source');
   source.type='image/avif';
   source.sizes='(max-width:760px) 140vw, (max-width:1280px) 105vw, 1440px';
   source.srcset=[960,1536,2208,order?2752:3168].map(w=>`media/hero/${format}-${w}.avif ${w}w`).join(', ');
   photo.append(source);
  }
  const img=new Image();
  img.alt=alt;img.fetchPriority='high';
  photo.append(img);
  img.src='media/'+src;
  const render=()=>{
   if(key!==latest)return;
   picture.dataset.frame=compare?String(id):'';
   picture.replaceChildren(photo);
   if(compare)picture.append(legend(id,order));
  };
  if(picture.dataset.loaded)img.decode().then(render,render);
  else render();
  picture.dataset.loaded=key;
 }
 nav.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.getAttribute('aria-pressed')==='true')return;
  const url=new URL(location.href);
  if(root.dataset.hero==='2')url.searchParams.set('photo',button.value);
  else {
   url.searchParams.set('hero',button.value);
   if(button.value==='2'){location.assign(url);return}
   root.dataset.hero=button.value;
  }
  history.replaceState(null,'',url);
  show();
 });
 window.addEventListener('popstate',()=>{
  const v=new URLSearchParams(location.search).get('hero');
  if(v==='2'||shots[v])root.dataset.hero=v;
  show();
 });
 new MutationObserver(show).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 show();
})();
