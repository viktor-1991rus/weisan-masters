// Фотография для заказа детали общая для всех вариантов карты.
(()=>{
 const root=document.documentElement;
 const picture=document.getElementById('showcase');
 const turning=['hero/turning-1536.webp','Точение латунной втулки на станке WEISAN','turning'];
 const isOrder=()=>document.body.dataset.mode?document.body.dataset.mode==='order':new URLSearchParams(location.search).has('detal');
 function makePhoto([src,alt,format]){
  const photo=document.createElement('picture');
  if(format){
   const source=document.createElement('source');
   source.type='image/avif';
   source.sizes=format==='turning'?'(max-width:760px) 540px, (max-width:1600px) 74vw, 1250px':'(max-width:760px) 140vw, (max-width:1280px) 105vw, 1440px';
   source.srcset=[960,1536,2208,format==='turning'?2752:3168].map(w=>'media/hero/'+format+'-'+w+'.avif '+w+'w').join(', ');
   photo.append(source);
  }
  const img=new Image();
  img.alt=alt;img.fetchPriority='high';
  photo.append(img);
  img.src='media/'+src;
  return photo;
 }
 function watchMode(show){
  new MutationObserver(show).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
  show();
 }
 if(!root.dataset.hero){
  const owner=picture.querySelector('img');
  let detail;
  watchMode(()=>{
   if(isOrder())detail??=makePhoto(turning);
   const target=isOrder()?detail:owner;
   if(picture.firstElementChild!==target)picture.replaceChildren(target);
  });
  return;
 }

 const intro=document.querySelector('.intro');
 const stage=document.createElement('div');
 stage.className='night hero-stage';
 const frame=document.createElement('div');
 frame.className='wrap';
 document.querySelector('.discovery').before(stage);
 stage.append(frame);
 frame.append(intro);
 const choices=['Мастерская','Владелец','Крупный план'];
 const nav=document.createElement('nav');
 nav.className='hero-select';
 const stories=[
  [33,'За работой','Мастер в защитных очках за станком WEISAN'],
  [13,'Мастерская','Владелец с ящиком WEISAN между станками']
 ];
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
  mill:'<path d="M4 25h24v3H4zM6 25V5h7v20m0-18h12v6H13m5 0v3h4v-3M11 21h17v4H11zM20 16v3m-4-1h-2m10 0h2M8 9h3m-3 4h3"/>',
  length:'<path d="M4 7v18M28 7v18M8 16h16m-4-4 4 4-4 4M12 12l-4 4 4 4"/>',
  turn:'<path d="M3 5h5v22H3zM8 10h10v2h9v8h-9v2H8m10-10v8M4 8h3m-3 16h3M11 16h17m-6 7 6 5v-6h-6zM25 5h-9l3-3m-3 3 3 3"/>',
  sleeve:'<ellipse cx="11" cy="19" rx="8" ry="9"/><ellipse cx="11" cy="19" rx="4" ry="5"/><path d="m6 12 10-7c7-5 17 7 11 14L16 26"/>'
 };
 const specs={
  33:[['lathe','Токарный','RC210F400'],['length','Между центрами','400 мм']],
  13:[['lathe','Токарный','WM210F400'],['mill','Фрезерный','BF28']],
  turning:[['turn','Обработка','Точение'],['sleeve','Деталь','Латунная втулка']]
 };
 const legend=document.createElement('div');
 legend.className='photo-specs';
 function showLegend(id){
  legend.innerHTML=specs[id].map(([symbol,label,value])=>
   `<span class="spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[symbol]}</svg>
    <span><small>${label}</small><strong>${value}</strong></span></span>`).join('');
  intro.append(legend);
 }
 const story=id=>'hero/story-'+id+'.webp';
 if(!new URLSearchParams(location.search).has('clean'))stage.before(nav);
 const shots={
  1:['hero/workshop-1536.webp','Мастер за токарным станком в мастерской','workshop'],
  3:['hero/workshop-hero.jpg','Патрон и резцедержатель токарного станка']
 };
 let latest='';
 function show(){
  const v=root.dataset.hero;
  const order=isOrder();
  const compare=v==='2';
  const param=new URLSearchParams(location.search).get('photo');
  const current=compare?(param==='2'?'2':'1'):v;
  const group=compare?'photo':'layout';
  const key=group+'-'+current+'-'+Number(order);
  if(latest===key)return;
  latest=key;
  nav.hidden=compare&&order;
  if(nav.dataset.group!==group){
   nav.dataset.group=group;
   nav.classList.toggle('photo-choices',compare);
   nav.setAttribute('aria-label',compare?'Сравнение фотографий':'Сравнение первых экранов');
   const options=compare?stories:choices.map(name=>[null,name]);
   nav.innerHTML='<span>'+(compare?'Фото':'Вариант')+'</span>'+options.map(([id,name],i)=>
    `<button type="button" value="${i+1}" aria-label="${i+1}. ${name}">${id?'<img alt="" src="media/'+story(id)+'">':''}${i+1}<span>${name}</span></button>`).join('');
  }
  for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===current));
  const [id,,description]=compare?stories[current-1]:[];
  const photo=makePhoto(order?turning:compare?[story(id),description]:shots[v]);
  const render=()=>{
   if(key!==latest)return;
   picture.dataset.frame=order?'turning':String(id||'');
   picture.replaceChildren(photo);
   if(compare)showLegend(picture.dataset.frame);
   else legend.remove();
  };
  if(picture.dataset.loaded)photo.querySelector('img').decode().then(render,render);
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
 watchMode(show);
})();
