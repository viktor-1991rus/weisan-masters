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
 // Истории владельцев — weisan.ru/you. Характеристики относятся к модели, не к режиму съёмки.
 paths.milling='<path d="M3 19h18v2H3zm2 0V3h13v5H9v11M14 8v3h3V8m-6 8h10v3"/><path stroke="var(--teal)" d="M15.5 11v3M5 6h4"/>';
 const specs={
  33:[['lathe','Токарный','RC210F400'],['diameter','Над станиной','210 мм'],['length','Между центрами','400 мм']],
  13:[['lathe','Токарный','WM210F400'],['milling','Фрезерный','BF28']],
  34:[['gear','Деталь','Шестерня'],['gauge','Проверка','Биение']],
  37:[['lathe','Обработка','Точение'],['tool','Операция','Проточка']]
 };
 function legend(id){
  const box=document.createElement('div');
  box.className='photo-specs';
  box.innerHTML=specs[id].map(([symbol,label,value])=>
   `<span>${icon(symbol,21)}<span><small>${label}</small>${value}</span></span>`).join('');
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
  const current=compare?(param==='2'?'2':'1'):v;
  const group=compare?'photo-'+Number(order):'layout';
  const key=group+'-'+current+'-'+Number(order);
  if(latest===key)return;
  latest=key;
  if(nav.dataset.group!==group){
   nav.dataset.group=group;
   nav.classList.toggle('photo-choices',compare);
   nav.setAttribute('aria-label',compare?'Сравнение фотографий':'Сравнение первых экранов');
   const options=compare?stories.map(pair=>pair[+order]):choices.map(name=>[null,name]);
   nav.innerHTML='<span>'+(compare?'Фото':'Вариант')+'</span>'+options.map(([id,name],i)=>
    `<button type="button" value="${i+1}" aria-label="${i+1}. ${name}">${id?'<img alt="" src="media/'+story(id)+'">':''}${i+1}<span>${name}</span></button>`).join('');
  }
  for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===current));
  const [id,,description]=compare?stories[current-1][+order]:[];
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
   if(compare)picture.append(legend(id));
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
