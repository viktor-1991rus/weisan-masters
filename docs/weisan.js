'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const workNames = ['Токарные','Фрезерные','Распил металла'];
const badges = ['Токарные работы на заказ','Фрезерные работы на заказ','Распил металла на заказ'];
const types = ['Токарные','Фрезерные','Ленточнопильные'];
const groups = [['210','250','280','360'],['BF13','BF20','BF28','BF32'],['GFW']];
const models = {
  '210':['RC210H800D MAX','WM210H400','RC210F400','RC210H600','RC210F600','RC210H400D MAX'],
  '250':['RC250H550'], '280':['RC280H660D MAX'], '360':['WX360K1000 MAX'],
  BF13:['BF13'], BF20:['BF20M'], BF28:['BF28ML'], BF32:['BF32ML'], GFW:['GFW5012']
};
const family = name => Object.keys(models).find(k=>models[k].includes(name));
// The original WX360 catalog cover crops the stand. Use the complete view first.
const equipmentPhoto = name => name==='WX360K1000 MAX'?'media/360.webp':
 catalogImages[name.toLowerCase().replaceAll(' ','')+'-1.webp'] || 'media/'+family(name)+'.webp';
const media = id => 'media/'+id+'.jpg';
// Демонстрационные данные. Социальные профили реальных людей не подключены.
// Миниатюры https://randomuser.me/api/portraits/men/ для демонстрационных анкет.
const demoPortraits=[36,29,21,41,32,72,24,43,75,37,10,76,79,19,14,81,31];
const owners = [
 ['Роман Л.','Первомайское',['RC210H800D MAX'],true,[0],['part1','bushings'],'Втулки и шайбы по образцу','Точу втулки и шайбы по образцу или эскизу.','tg'],
 ['Максим В.','Москва',['WM210H400','BF20M'],true,[1,0],['knob','p21','part2','nuts','part4'],'Оснастка для мастерской','Делаю кронштейны, гайки и оснастку для домашней мастерской.','both'],
 ['Олег Н.','Саров',['WX360K1000 MAX'],true,[0],['part3','p27','shop1'],'Штуцеры и переходники','Работаю с латунью и сталью. Точу штуцеры и переходники.','vk'],
 ['Кирилл П.','Приозерск',['RC210F400'],true,[0],['part5','rotor','gauge'],'Проточка и проверка биения','Покажу, как выставить заготовку и проверить биение индикатором.','both'],
 ['Егор Д.','Миасс',['RC210H600'],true,[0],['part4','handle'],'Мелкие токарные работы','Занимаюсь мелкими токарными работами.','tg'],
 ['Виктор А.','Людиново',['RC210F600'],false,[0],['rings','p22'],'Кольца и шкивы'],
 ['Леонид Р.','Владимир',['RC280H660D MAX','WM210H400'],true,[],['bushings','p21'],'Втулки и расточка заготовок'],
 ['Фёдор С.','Обнинск',['RC210F400'],false,[],['sprocket','rotor'],'Расточка деталей мотоциклов'],
 ['Денис К.','Казань',['WX360K1000 MAX','RC210F600'],true,[0],['shaft','p23','shop2'],'Обработка валов и шкивов','Покажу мастерскую и расскажу о выборе оснастки.','vk'],
 ['Вадим Ю.','Калуга',['RC210F400','RC210H600'],false,[0],['gauge','p36'],'Токарные работы по латуни'],
 ['Глеб Т.','Нижний Тагил',['RC210F400','WM210H400'],true,[],['handle','knob'],'Рукоятки с накаткой'],
 ['Борис М.','Новосибирск',['RC280H660D MAX'],true,[],['housing','p24'],'Расточка крышек и шкивов'],
 ['Иван А.','Самара',['RC250H550'],true,[0],['clamp','p47'],'Струбцины и планшайбы','','tg'],
 ['Андрей П.','Пермь',['BF13'],true,[1],['brass','part2'],'Фрезеровка пазов и карманов'],
 ['Павел Ю.','Воронеж',['BF28ML','GFW5012'],true,[1,2],['nuts','plate','round','tubes'],'Фрезеровка и распил металла','Фрезерую пазы, режу стальной прокат в размер.','both'],
 ['Артур М.','Уфа',['BF32ML'],false,[1],['plate','brass'],'Фрезеровка плит и пазов','','vk'],
 ['Сергей К.','Тула',['GFW5012'],true,[2],['tubes','round'],'Распил труб и прутка в размер']
].map(([name,city,machines,ready,works,images,specialty,text='',social=''],i)=>({
 id:i+1,name,city,machines,ready,works,images,specialty,text,
 avatar:demoPortraits[i]?'media/portraits/'+demoPortraits[i]+'.jpg':'',
 channels:['site',...(['both','tg'].includes(social)?['tg']:[]),...(['both','vk'].includes(social)?['vk']:[])]
}));
// Пример по материалам «Ваших историй» WEISAN. Не участвует в поиске и на карте.
const sampleOwner={
 id:'sample',name:'Алексей С.',city:'Мотомастерская',avatar:media('master1'),
 machines:['RC210F400'],images:['part5','sprocket','p36','master1'],
 specialty:'Токарные работы для мотоциклов',works:[],channels:['site']
};
const copy = {
 drive:{
  title:'Тест-драйв станка WEISAN у владельца рядом с вами',
  sub:'Найдите мастера, который уже работает на нужном станке. Приезжайте на тест-драйв: посмотрите станок в деле и спросите владельца о том, чего нет в каталоге.',
  cta:'Найти станок рядом',why:'Почему тест-драйв лучше обзоров',
  benefits:[
   ['lathe','Живой станок, а не фото','Услышите, как он работает, и подержите в руках детали, сделанные на нём.'],
   ['talk','Честный ответ владельца','Он работает на станке каждый день и расскажет и о сильных сторонах, и о мелочах.'],
   ['atlas','Рядом с вами','Выберите мастера в своём городе или по пути и договоритесь напрямую.']
  ],
  map:'Где пройти тест-драйв', hint:'Выберите серию станка — на карте останутся владельцы, у которых его можно посмотреть.',
  how:'Как пройти тест-драйв',
  steps:[
   ['Выберите серию и город','На карте останутся владельцы нужного станка. Включите «Только с тест-драйвом», чтобы увидеть тех, кто готов принять гостей.'],
   ['Напишите мастеру','Войдите и напишите мастеру — на сайте или в мессенджер. Спросите всё, что важно перед покупкой.'],
   ['Приезжайте на тест-драйв','Договоритесь о времени, посмотрите станок в работе и решите, подходит ли он вам.']
  ],
  empty:['Рядом владельцев этой серии пока нет.','Выберите другую серию или посмотрите соседние города.'],
  fallback:'Спросите мастера, что он делает на этом станке.',
  login:'Войдите, чтобы договориться о тест-драйве',list:'Владельцы станков'
 },
 order:{
  title:'Закажите деталь у мастера рядом с вами',
  sub:'Найдите мастера в своём городе, посмотрите фото его работ и договоритесь напрямую: пришлите эскиз или размеры и обсудите срок и цену.',
  cta:'Найти мастера',why:'Почему мастер с карты',
  benefits:[
   ['atlas','Мастер в вашем городе','Не нужно искать по объявлениям: на карте видно, кто рядом и на каком станке работает.'],
   ['photos','Работы видно до заказа','В анкете — фото деталей мастера. Сразу понятно, справится ли он с вашей задачей.'],
   ['talk','Договариваетесь напрямую','Пришлите мастеру эскиз или размеры и обсудите срок и цену без посредников.']
  ],
  map:'Мастера, которые берут заказы',hint:'Выберите вид работ — на карте останутся мастера рядом, которые делают детали на заказ.',
  how:'Как заказать деталь',
  steps:[
   ['Выберите вид работ','На карте останутся мастера, которые делают такие детали на заказ.'],
   ['Посмотрите работы','Откройте анкету: фото деталей покажут, подходит ли мастер для вашей задачи.'],
   ['Обсудите заказ','Напишите мастеру, пришлите эскиз или размеры и договоритесь о сроке и цене.']
  ],
  empty:['Рядом мастеров с такими работами пока нет.','Посмотрите соседние города или другой вид работ.'],
  fallback:'Напишите мастеру и обсудите вашу задачу.',
  login:'Войдите, чтобы обсудить заказ', list:'Мастера на заказ'
 }
};
const perks = [
 ['gear','Заказы на токарные и фрезерные работы','Кому-то рядом нужна втулка, вал или кронштейн. По карте вас найдут и напишут напрямую.'],
 ['photos','Портфолио, которое приводит заказчиков','Фото ваших деталей покажут, что вы умеете, лучше любых слов.'],
 ['masters','Знакомства с мастерами','Находите тех, кто работает на таких же станках, и делитесь опытом.'],
 ['talk','Ваш опыт поможет другим','Ваш совет поможет кому-то выбрать станок и не ошибиться с покупкой.'],
 ['shield','Бесплатно и на ваших условиях','На карте только город. Вы сами решаете, что рассказать и кого принимать.']
];
function feature([symbol,title,body]){
 return `<div class="feature">${icon(symbol,32)}<div><h3>${title}</h3><p>${body}</p></div></div>`;
}
const contactText = {site:'Написать на сайте',tg:'Написать в Telegram',vk:'Написать ВКонтакте'};
const channelIcons = {site:'chat',tg:'telegram',vk:'vk'};
function contacts(o,compact=false) {
 const channels=compact?['site']:o.channels;
 const buttons=channels.map(c=>`<button data-contact="${c}" data-id="${o.id}">
  ${icon(channelIcons[c],compact?21:17)}${contactText[c]}
 </button>`);
 return `<div class="contacts">${buttons.join('')}</div>`;
}
let order=false, content=copy.drive;
const getOwner=id=>id===sampleOwner.id?sampleOwner:owners.find(o=>o.id===Number(id));
const initials=o=>o.name.split(' ').map(s=>s[0]).join('');
function identity(o){
 const portrait=o.avatar?`<img loading="lazy" src="${o.avatar}" alt="">`:'';
 return `<span class="identity"><span class="avatar" aria-hidden="true">${initials(o)}${portrait}</span>
  <span><b>${o.name}</b><small>${o.city}</small></span></span>`;
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('.avatar img'))e.target.remove();
},true);
function tags(o,isOrder=order){
 return `<div class="tags">${(isOrder?o.works.map(i=>badges[i]):o.ready?['Тест-драйв']:[]).map(t=>`<span>${t}</span>`).join('')}</div>`;
}
// Examples illustrate a type of operation, not a verified commission by this owner.
const workExamples={
 part1:[0,'Втулка с буртом и шайба'], part2:[1,'Кронштейн с фрезерованным карманом'],
 part3:[0,'Штуцеры и переходники'], part4:[0,'Гайки с ромбической накаткой'],
 part5:[0,'Проверка биения шестерни'], rings:[0,'Кольца под подшипники'],
 bushings:[0,'Новая и изношенная втулки'], sprocket:[0,'Звёздочка после расточки'],
 shaft:[0,'Обработка вала'], gauge:[0,'Контроль биения латунной детали'],
 knob:[0,'Рукоятка с накаткой'], housing:[0,'Расточка крышки электродвигателя'],
 clamp:[0,'Струбцина с винтовым зажимом'], handle:[0,'Алюминиевая рукоятка'],
 p21:[0,'Обработка трубчатой заготовки'], p22:[0,'Шкив под клиновой ремень'],
 p23:[0,'Заготовка шкива в патроне'], p24:[0,'Ручьи поликлинового шкива'],
 p27:[0,'Заглушки с уплотнительными кольцами'], p36:[0,'Латунные жиклёры карбюратора'],
 p47:[0,'Стальная планшайба'], rotor:[0,'Деталь мотоцикла после проточки'],
 nuts:[1,'Т-образные сухари для пазов стола'],
 brass:[1,'Латунная деталь с пазом',true], round:[2,'Распил стального круга',true],
 plate:[1,'Фрезерованная плита',true], tubes:[2,'Распил профильной трубы',true]
};
const workThumb=id=>'media/work/thumb/'+id+'.webp';
const operation=name=>groups.findIndex(series=>series.includes(family(name)));
function photos(o){
 const own=o.images.map(id=>{
  if(!workExamples[id])return {src:media(id),label:id.startsWith('master')?'Мастер у станка':'Мастерская'};
  const [type,label,illustration]=workExamples[id];
  const src=id.startsWith('part')?media(id):'media/work/'+id+'.webp';
  return {id,type,label,illustration,src,thumb:workThumb(id)};
 });
 const catalog=o.machines.map(name=>({src:equipmentPhoto(name),label:name,catalog:true}));
 const extra=o.machines.flatMap(name=>[2,3].map(n=>({src:catalogImages[name.toLowerCase().replaceAll(' ','')+'-'+n+'.webp'],label:name,catalog:true})).filter(p=>p.src));
 const filter=order?workNames.indexOf(workField.value):types.indexOf(typeField.value);
 const series=order?'':seriesField.value;
 const model=catalog.find(s=>series?family(s.label)===series:operation(s.label)===filter)||catalog[0];
 const parts=own.filter(p=>p.type===operation(model.label)).slice(0,2);
 const cover=order?[...parts,model]:[model,...parts];
 return [...cover,...own.filter(s=>!parts.includes(s)),...catalog.filter(s=>s!==model),...extra];
}

// Visible bounds in the original catalog frames, including space for handles and stands.
// Cropping is confined to the card. Opening it always shows the original photograph.
const modelFrames={
 'RC210H800D MAX':[205,110,1215,770], WM210H400:[286,322,1125,632],
 RC210F400:[122,158,430,250,1073], RC210H600:[323,303,1030,538],
 RC210F600:[110,234,1490,650], 'RC210H400D MAX':[350,65,1000,930],
 'RC280H660D MAX':[145,42,1390,1032], RC250H550:[195,229,1290,660],
 'WX360K1000 MAX':[288,48,1105,1025], BF13:[428,55,820,1010],
 BF20M:[524,0,730,1050], BF28ML:[344,83,918,935], BF32ML:[380,85,922,948],
 GFW5012:[414,78,854,1020]
};
function collage(o,shots,interactive=true){
 const model=shots.find(s=>s.catalog);
 const parts=shots.filter(s=>s.thumb).slice(0,2);
 const more=shots.length-1-parts.length;
 const [x,y,w,h,sourceWidth=1680]=modelFrames[model.label];
 const crop=`width:${sourceWidth/w*100}%;left:${-x/w*100}%;top:${-y/h*100}%`;
 const tag=interactive?'button':'span';
 const attrs=(shot,count=0)=>interactive?`data-owner="${o.id}" data-start="${shots.indexOf(shot)}" aria-label="${esc(shot.label)} — ${o.name}${count?', ещё фото: '+count:''}"`:'';
 return `<span class="collage">
  <${tag} class="machine-photo" data-model="${model.label}" ${attrs(model)}>
   <span class="model-space" style="--ratio:${w/h}"><span class="model-frame"><img loading="lazy" decoding="async" style="${crop}" src="${model.src}" alt=""></span></span>
  </${tag}>
  ${parts.map((part,i)=>{
   const count=interactive&&i===parts.length-1?more:0;
   return `<${tag} class="work-photo" ${attrs(part,count)}>
    <img loading="lazy" decoding="async" data-work="${part.id}" src="${part.thumb}" alt="">
    ${count?`<span class="more-photos">+${count}</span>`:''}
   </${tag}>`;
  }).join('')}
 </span>`;
}
function card(o){
 const shots=photos(o);
 const model=shots.find(s=>s.catalog);
 return `<article class="master">
  <button data-owner="${o.id}" class="who">${identity(o)}${icon('arrowOut',22)}</button>
  ${collage(o,shots)}
  <div class="info"><strong class="equipment">WEISAN ${model.label}</strong>
   <p>${o.specialty}</p></div>
  ${contacts(o,true)}
 </article>`;
}
const atlas=makeMasterMap($('#map'),id=>profile(getOwner(id)),o=>collage(o,photos(o),false));
function options(arr,label){return `<option value="">${label}</option>`+arr.map(s=>`<option>${s}</option>`).join('')}
const typeField=$('#type'), seriesField=$('#series'), cityField=$('#city'), workField=$('#work'), readyField=$('#ready');
typeField.innerHTML=options(types,'Все станки');
workField.innerHTML=options(workNames,'Все работы');
cityField.innerHTML=options([...new Set(owners.map(o=>o.city))].sort((a,b)=>a.localeCompare(b,'ru')),'Все города');
function seriesOptions(){
 const group=groups[types.indexOf(typeField.value)];
 seriesField.innerHTML=options(group||[],group?'Все серии':'Сначала тип');
 seriesField.disabled=!group;
}
function visible(){
 return owners.filter(o=>{
  if(cityField.value && cityField.value!==o.city) return false;
  if(order) return o.works.length && (!workField.value||o.works.includes(workNames.indexOf(workField.value)));
  if(readyField.checked&&!o.ready) return false;
  return !typeField.value||o.machines.some(m=>seriesField.value?family(m)===seriesField.value:groups[types.indexOf(typeField.value)].includes(family(m)));
 });
}
function rail(){
 const strip=$('#strip');
 const entries=order?workNames:(groups[types.indexOf(typeField.value)]||groups.flat());
 const selected=order?workField.value:seriesField.value;
 $('#rail h2').textContent=order?'Какая работа нужна?':'Выберите серию';
 strip.innerHTML=entries.map((name,i)=>{
  const photo=order?[media('part3'),media('part2'),'media/GFW.webp'][i]:equipmentPhoto(models[name][0]);
  return `<button class="${order && i<2?'work-shot':''}" data-choice="${name}" aria-pressed="${selected===name}"><img class="subject" alt="" src="${photo}"><i class="blend"><img class="wash" alt="" src="${photo}"></i><span>${order?name:'Серия '+name}</span>${icon('arrowOut',17)}</button>`;
 }).join('');
 const active=$('[aria-pressed=true]',strip);
 if(active)strip.scrollLeft=active.offsetLeft-16;
 else strip.scrollLeft=0;
 arrows();
}
function arrows(){
 const strip=$('#strip'), overflow=strip.scrollWidth-strip.clientWidth;
 $('.toolset').hidden=overflow<2;
 $('[data-slide="-1"]').disabled=strip.scrollLeft<2;
 $('[data-slide="1"]').disabled=strip.scrollLeft>=overflow-2;
}
$('#strip').onscroll=arrows;
new ResizeObserver(arrows).observe($('#strip'));
$$('[data-slide]').forEach(b=>b.onclick=()=>$('#strip').scrollBy({left:Number(b.dataset.slide)*($('#strip button').offsetWidth+16),behavior:'smooth'}));
$('#strip').onclick=e=>{
 const b=e.target.closest('[data-choice]');
 if(!b)return;
 const name=b.dataset.choice, clear=b.getAttribute('aria-pressed')==='true';
 if(order)workField.value=clear?'':name;
 else{
  typeField.value=clear?'':types[groups.findIndex(arr=>arr.includes(name))];
  seriesOptions();
  seriesField.value=clear?'':name;
 }
 refresh();
 $('#search').scrollIntoView();
};
function reset(){ $('.filters').reset();readyField.checked=false;seriesOptions();refresh() }
function revealCards(limit){
 const cards=$$('#list article');
 cards.forEach((card,i)=>card.hidden=i>=limit);
 const more=$('#more');
 more.hidden=cards.length<=limit;
 more.onclick=()=>revealCards(limit+6);
 if(!more.hidden)more.textContent='Показать ещё '+Math.min(cards.length-limit,6)+' из '+(cards.length-limit);
}
function refresh(){
 const hits=visible();
 const n=hits.length;
 const suffix=(forms,num=n)=>forms[num%100>10&&num%100<15?2:num%10===1?0:num%10>=2&&num%10<=4?1:2];
 const facts=[['masters',n,suffix(order?['Мастер','Мастера','Мастеров']:['Владелец','Владельца','Владельцев'])],['atlas',new Set(hits.map(o=>o.city)).size,'География']];
 $('.facts').innerHTML=facts.map(([ic,value,label],i)=>`<div>${icon(ic)}<span><b>${value}</b>${i?suffix(['Город','Города','Городов'],value):label}</span></div>`).join('');
 $('.no-results').hidden=!!n;
 $('#map').inert=!n;
 $('#count').textContent=$('.go-list b').textContent=n;
 $('.go-list').setAttribute('aria-disabled',String(!n));
 $('.go-list').toggleAttribute('href',!!n);
 if(n)$('.go-list').href='#results';
 const pins=hits.map(o=>({
  ...o,
  summary:order?o.works.map(i=>workNames[i]).join(' · '):[...new Set(o.machines.map(family))].map(s=>'Серия '+s).join(' · ')
 }));
 atlas.update(pins,hits.find(o=>o.id===9)?.id||hits[0]?.id);
 $('#list').innerHTML=n?hits.map(o=>card(o)).join(''):`<div class="empty">${content.empty.join(' ')} <button class="text-btn" data-reset>Сбросить фильтры</button></div>`;
 $('#sample').innerHTML='<small>Пример заполненной анкеты</small>'+card(sampleOwner);
 revealCards(6);
 rail();
}
function switchMode(mode,write=false){
 order=mode==='order';content=copy[mode];
 document.body.dataset.mode=mode;
 if(write){
  const u=new URL(location.href);
  if(order)u.searchParams.set('detal','');else u.searchParams.delete('detal');
  history.pushState(null,'',u.pathname+u.search.replace(/detal=(?=&|$)/,'detal'));
 }
 document.title=(order?'Заказать деталь':'Тест-драйв станка')+' · Карта мастеров WEISAN';
 $$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#main-title').textContent=content.title.replace('у владельца','у\u00a0владельца').replace('у мастера','у\u00a0мастера').replace('с вами','с\u00a0вами');
 $('#subtitle').textContent=content.sub;
 $('.actions .primary span').textContent=content.cta;
 $('#benefits').innerHTML='<h2>'+content.why+'</h2>'+content.benefits.map(feature).join('');
 $('#finder-title').textContent=content.map;
 $('.find-copy p').textContent=content.hint;
 $('#help span').textContent=content.how;
 $('#steps').innerHTML=content.steps.map(([t,s])=>`<li><b>${t}</b>${s}</li>`).join('');
 $('.no-results strong').textContent=content.empty[0];
 $('.no-results p').textContent=content.empty[1];
 $('#results h2 span').textContent=content.list;
 $('#workField').hidden=!order;
 $('#typeField').hidden=$('#seriesField').hidden=$('#testFilter').hidden=order;
 // Keep the historical comparison link separate from the photographic hero.
 if(new URLSearchParams(location.search).get('hero')==='map'){
  const showcase=$('#showcase');
  showcase.classList.remove('production');
  graphiteScene(showcase,owners);
  if(order) $('.machine',showcase).outerHTML='<img class="machine parts" src="media/parts.png" alt="Вал, втулка, шестерня и кронштейн">';
 }else showProductionPhoto(mode);
 reset();
}
$('.filters').onchange=e=>{if(e.target===typeField)seriesOptions();refresh()};
$('.filters').onsubmit=e=>e.preventDefault();
readyField.onchange=refresh;
$('#help').onclick=()=>{
 const el=$('#steps');el.hidden=!el.hidden;
 $('#help').setAttribute('aria-expanded',String(!el.hidden));
 if(!el.hidden)el.scrollIntoView({block:'nearest'});
};
function view(v){
 $('#list').dataset.view=v;
 $$('.views button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.mode&&d.mode!==document.body.dataset.mode)switchMode(d.mode,true);
 if(d.view)view(d.view);
 if(d.reset!==undefined)reset();
 if(d.owner)gallery(getOwner(d.owner),Number(d.start)||0);
 if(d.contact)connect(getOwner(d.id),d.contact);
});
$('#perks').innerHTML=perks.map(feature).join('');
function route(){
 const params=new URLSearchParams(location.search);
 const mode=params.has('detal')?'order':'drive';
 if(document.body.dataset.mode!==mode)switchMode(mode);
}
window.addEventListener('popstate',route);
route();
