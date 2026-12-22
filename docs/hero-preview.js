// Три варианта одного экрана. Загрузка только по ссылке с ?hero=1, 2 или 3.
(()=>{
 const root=document.documentElement;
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
 nav.setAttribute('aria-label','Сравнение первых экранов');
 nav.innerHTML='<span>Вариант</span>'+choices.map((name,i)=>
    `<button type="button" value="${i+1}" aria-label="${i+1}. ${name}">${i+1}<span>${name}</span></button>`).join('');
 if(!new URLSearchParams(location.search).has('clean'))stage.before(nav);
 const shots={
  1:[['hero/workshop-1536.webp','Мастер за токарным станком в мастерской','workshop'],
     ['hero/turning-1536.webp','Токарная обработка латунной втулки','turning']],
  2:[['master1.jpg','Владелец мотомастерской за станком WEISAN RC210F400'],
     ['part5.jpg','Проверка биения шестерни часовым индикатором']],
  3:[['hero/workshop-hero.jpg','Патрон и резцедержатель токарного станка'],
     ['hero/turning-hero.jpg','Обработка латунной детали резцом']]
 };
 let latest='';
 function show(){
  const v=root.dataset.hero;
  const order=document.body.dataset.mode?document.body.dataset.mode==='order':new URLSearchParams(location.search).has('detal');
  const key=v+Number(order);
  if(latest===key)return;
  latest=key;
  for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===v));
  const [src,alt,format]=shots[v][+order];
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
   picture.replaceChildren(photo);
  };
  if(picture.dataset.loaded)img.decode().then(render,render);
  else render();
  picture.dataset.loaded=key;
 }
 nav.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.value===root.dataset.hero)return;
  const url=new URL(location.href);
  url.searchParams.set('hero',button.value);
  history.replaceState(null,'',url);
  root.dataset.hero=button.value;
  show();
 });
 window.addEventListener('popstate',()=>{
  const v=new URLSearchParams(location.search).get('hero');
  if(shots[v])root.dataset.hero=v;
  show();
 });
 new MutationObserver(show).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 show();
})();
