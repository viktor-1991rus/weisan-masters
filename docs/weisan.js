'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const workNames = ['Токарные','Фрезерные','Распил металла'];
const badges = [
 {kind:'turning',label:'Токарные работы на заказ'},
 {kind:'milling',label:'Фрезерные работы на заказ'},
 {kind:'sawing',label:'Распил металла на заказ'}
];
const driveBadge={kind:'drive',label:'Тест-драйв'};
const {types,groups,models}=Owner;
const family = name => Object.keys(models).find(k=>models[k].includes(name));
// The original WX360 catalog cover crops the stand. Use the complete view first.
const equipmentPhoto = name => name==='WX360K1000 MAX'?'media/360.webp':
 catalogImages[name.toLowerCase().replaceAll(' ','')+'-1.webp'] || 'media/'+family(name)+'.webp';
const media = id => 'media/'+id+'.jpg';
// Демонстрационные данные. Социальные профили реальных людей не подключены.
// Публичные снимки map.weisan.ru. В демо сохраняем город владельца.
// В аватаре — снимок мастера или его мастерской с карты WEISAN.
const workshops={'Первомайское':73,'Саров':91,'Приозерск':62,'Людиново':61,'Владимир':49,'Обнинск':79,'Казань':51,'Калуга':70,'Нижний Тагил':90};
const portraits=[73,91,51];
const workshopPhoto=city=>'media/owners/master_'+workshops[city]+'.jpg';
const owners = [
 ['Иван Е.','Первомайское','Ленинградская область',['RC210H800D MAX'],true,[0],['part1','bushings'],'Втулки и шайбы по образцу','Точу втулки и шайбы по образцу или эскизу.','tg'],
 ['Максим В.','Москва','Москва',['WM210H400','BF20M'],true,[1,0],['knob','p21','part2'],'Оснастка для мастерской','Делаю кронштейны, гайки и оснастку для домашней мастерской.','both'],
 ['Илья Ф.','Саров','Нижегородская область',['WX360K1000 MAX'],true,[0],['part3','p27'],'Штуцеры и переходники','Работаю с латунью и сталью. Точу штуцеры и переходники.','vk'],
 ['Дмитрий','Приозерск','Ленинградская область',['RC210F400'],true,[0],['p42'],'Стальные опоры по размерам'],
 ['Егор Д.','Миасс','Челябинская область',['RC210H600'],true,[0],[],''],
 ['Алексей М.','Людиново','Калужская область',['RC210F600'],false,[0],['rings','p22'],'Кольца и шкивы'],
 ['Андрей','Владимир','Владимирская область',['RC280H660D MAX','WM210H400'],true,[],['p52'],'Поводковые центры для станков'],
 ['Павел','Обнинск','Калужская область',['RC210F400'],false,[],['sprocket','rotor'],'Расточка деталей мотоциклов'],
 ['Антон У.','Казань','Республика Татарстан',['WX360K1000 MAX','RC210F600'],true,[0],['shaft','p23'],'Обработка валов и шкивов','Покажу мастерскую и расскажу о выборе оснастки.','vk'],
 ['Сергей Е.','Калуга','Калужская область',['RC210F400','RC210H600'],false,[0],['gauge','p36'],'Токарные работы по латуни'],
 ['Сергей З.','Нижний Тагил','Свердловская область',['RC210F400','WM210H400'],true,[],['handle'],'Рукоятки с накаткой'],
 ['Борис М.','Новосибирск','Новосибирская область',['RC280H660D MAX'],true,[],['housing','p24'],'Расточка крышек и шкивов'],
 ['Иван А.','Самара','Самарская область',['RC250H550'],true,[0],['clamp','p47'],'Струбцины и планшайбы','','tg'],
 ['Андрей П.','Пермь','Пермский край',['BF13'],true,[1],['brass'],'Фрезеровка пазов в латуни'],
 ['Павел Ю.','Воронеж','Воронежская область',['BF28ML','GFW5012'],true,[1,2],['nuts','round'],'Фрезеровка и распил металла','Фрезерую пазы, режу стальной прокат в размер.','both'],
 ['Артур М.','Уфа','Республика Башкортостан',['BF32ML'],false,[1],['plate'],'Фрезеровка плит и пазов','','vk'],
 ['Сергей К.','Тула','Тульская область',['GFW5012'],true,[2],['tubes'],'Распил профильных труб в размер']
].map(([name,city,region,machines,ready,works,images,specialty,text='',social=''],i)=>({
 id:i+1,name,city,country:'Россия',region,machines,ready,works,images,specialty,text,
 avatar:workshops[city]?workshopPhoto(city):'',
 channels:['site',...(['both','tg'].includes(social)?['tg']:[]),...(['both','vk'].includes(social)?['vk']:[])]
})).filter(owner=>owner.images.length || owner.avatar);
function syncWorkshop(){
 const index=owners.findIndex(o=>o.id===9001);
 if(index>=0)owners.splice(index,1);
 const w=Owner.data.live;
 if(!w||Owner.data.status!=='published'||!Owner.active())return;
 owners.unshift({id:9001,...w,name:Owner.publicName(),ready:w.drive,
  works:w.orders?w.works.map(t=>workNames.indexOf(t)):[],avatar:w.portrait,channels:['site'],images:[]});
}
syncWorkshop();
const copy = {
 drive:{
  title:'Тест-драйв WEISAN рядом с вами',
  sub:'Найдите владельца нужного станка и договоритесь о встрече в его мастерской.',
  cta:'Найти станок рядом',why:'Почему тест-драйв лучше обзоров',
  benefits:[
   ['lathe','Живой станок, а не фото','Услышите, как он работает, и подержите в руках детали, сделанные на нём.'],
   ['talk','Честный ответ владельца','Он работает на станке каждый день и расскажет и о сильных сторонах, и о мелочах.'],
   ['atlas','Рядом с вами','Выберите мастера в своём городе или по пути и договоритесь напрямую.']
  ],
  map:'Где пройти тест-драйв', hint:'Выберите серию станка и укажите, где искать владельца.',
  how:'Как пройти тест-драйв',
  steps:[
   ['Выберите серию и город','На карте останутся владельцы нужного станка. Включите «Только с тест-драйвом», чтобы увидеть тех, кто готов принять гостей.'],
   ['Напишите мастеру','Войдите и напишите мастеру — на сайте или в мессенджер. Спросите всё, что важно перед покупкой.'],
   ['Приезжайте на тест-драйв','Договоритесь о времени, посмотрите станок в работе и решите, подходит ли он вам.']
  ],
  fallback:'Спросите мастера, что он делает на этом станке.',
  login:'Войдите, чтобы договориться о тест-драйве',list:'Владельцы станков'
 },
 order:{
  title:'Закажите деталь у мастера рядом',
  sub:'Сравните работы мастеров. Отправьте эскиз и обсудите цену и срок напрямую.',
  cta:'Найти мастера',why:'Почему мастер с карты',
  benefits:[
   ['atlas','Мастер в вашем городе','Не нужно искать по объявлениям: на карте видно, кто рядом и на каком станке работает.'],
   ['photos','Работы видно до заказа','В анкете — фото деталей мастера. Сразу понятно, справится ли он с вашей задачей.'],
   ['talk','Договариваетесь напрямую','Пришлите мастеру эскиз или размеры и обсудите срок и цену без посредников.']
  ],
  map:'Мастера, которые берут заказы',hint:'Выберите вид работ и укажите, где искать мастера.',
  how:'Как заказать деталь',
  steps:[
   ['Выберите вид работ','На карте останутся мастера, которые делают такие детали на заказ.'],
   ['Посмотрите работы','Откройте анкету: фото деталей покажут, подходит ли мастер для вашей задачи.'],
   ['Обсудите заказ','Напишите мастеру, пришлите эскиз или размеры и договоритесь о сроке и цене.']
  ],
  fallback:'Напишите мастеру и обсудите вашу задачу.',
  login:'Войдите, чтобы обсудить заказ', list:'Мастера на заказ'
 }
};
const perks = [
 ['gear','Заказы на токарные и фрезерные работы','Заказчики из вашего города смогут написать вам напрямую.'],
 ['photos','Портфолио работ','Покажите на фото, какие детали вы делаете.'],
 ['masters','Обмен опытом','Находите тех, кто работает на таких же станках, и делитесь опытом.'],
 ['talk','Ваш опыт поможет другим','Ваш совет поможет кому-то выбрать станок и не ошибиться с покупкой.'],
 ['shield','Ваши условия','На карте только город. Вы сами решаете, что рассказать и кого принимать.']
];
function feature([symbol,title,body]){
 return `<div class="feature">${icon(symbol,32)}<div><h3>${title}</h3><p>${body}</p></div></div>`;
}
const contactText = {site:'Написать на сайте',tg:'Написать в Telegram',vk:'Написать ВКонтакте'};
const channelIcons = {site:'chat',tg:'telegram',vk:'vk'};
function contacts(o) {
 const buttons=o.channels.map(c=>`<button type="button" data-contact="${c}" data-id="${o.id}" aria-label="${contactText[c]}" title="${contactText[c]}">
   ${icon(channelIcons[c],20)}${c==='site'?contactText[c]:''}
 </button>`);
 return `<div class="contacts" role="group" aria-label="Связаться с мастером">${buttons.join('')}</div>`;
}
let order=false, content=copy.drive;
const getOwner=id=>owners.find(o=>o.id===Number(id));
const initials=o=>o.name.split(' ').map(s=>s[0]).join('');
function identity(o){
 const km=Number.isFinite(o.distance)?Math.round(o.distance):null;
 const distance=km===null?'':`, <span class="distance">${km?km.toLocaleString('ru-RU'):'менее 1'} км</span>`;
 const portrait=o.avatar?`<img loading="lazy" src="${o.avatar}" alt="">`:'';
 return `<span class="identity"><span class="avatar" aria-hidden="true">${esc(initials(o))}${portrait}</span>
  <span><b>${esc(o.name)}</b><small>${esc(o.city)}${distance}</small></span></span>`;
}
document.addEventListener('error',e=>{
 if(e.target.matches?.('.avatar img'))e.target.remove();
},true);
function tags(o){
 const labels=order
  ?o.works.filter(i=>!workField.value||workNames[i]===workField.value).map(i=>badges[i])
  :o.ready?[driveBadge]:[];
 return labels.length?`<div class="tags">${labels.map(({kind,label})=>`<span data-kind="${kind}">${label}</span>`).join('')}</div>`:'';
}
// Examples illustrate a type of operation, not a verified commission by this owner.
const workExamples={
 part1:[0,'Втулка с буртом и шайба'], part2:[1,'Кронштейн с фрезерованным карманом'],
 part3:[0,'Штуцеры и переходники'],
 rings:[0,'Кольца под подшипники'],
 bushings:[0,'Новая и изношенная втулки'], sprocket:[0,'Звёздочка после расточки'],
 shaft:[0,'Обработка вала'], gauge:[0,'Контроль биения латунной детали'],
 knob:[0,'Рукоятка с накаткой'], housing:[0,'Расточка крышки электродвигателя'],
 clamp:[0,'Струбцина с винтовым зажимом'], handle:[0,'Алюминиевая рукоятка'],
 p21:[0,'Обработка трубчатой заготовки'], p22:[0,'Шкив под клиновой ремень'],
 p23:[0,'Заготовка шкива в патроне'], p24:[0,'Ручьи поликлинового шкива'],
 p27:[0,'Заглушки с уплотнительными кольцами'], p36:[0,'Латунные жиклёры карбюратора'],
 p47:[0,'Стальная планшайба'], rotor:[0,'Деталь мотоцикла после проточки'],
 nuts:[1,'Т-образные сухари для пазов стола'],
 p42:[0,'Стальные опоры для профиля'],p48:[0,'Державки и сменные резцы'],
 p51:[0,'Удлинители для свёрл Форстнера'],p52:[0,'Поводковые центры для токарного станка'],
 brass:[1,'Латунная деталь с пазом'],plate:[1,'Фрезерованная плита с карманом'],
 round:[2,'Распил стального прутка'],tubes:[2,'Нарезанные профильные трубы']
};
const workThumb=id=>'media/work/'+(['p42','p48','p51','p52'].includes(id)?'':'thumb/')+id+'.webp';
const operation=name=>groups.findIndex(series=>series.includes(family(name)));
function photos(o){
 const own=o.images.map(id=>{
  const [type,label]=workExamples[id];
  const src=id.startsWith('part')?media(id):'media/work/'+id+'.webp';
  return {id,type,label,src,thumb:workThumb(id)};
 });
 if(o.avatar)own.unshift({src:o.avatar,label:portraits.includes(workshops[o.city])?'Владелец в мастерской':'Фото из мастерской'});
 const type=order?workNames.indexOf(workField.value):types.indexOf(typeField.value);
 const matches=name=>!order&&seriesField.value?family(name)===seriesField.value:operation(name)===type;
 const names=[...o.machines].sort((a,b)=>Number(matches(b))-Number(matches(a)));
 // Первым идёт снимок мастерской, при заказе — деталь выбранного типа.
 const rank=s=>s.type===undefined?(order?2:0):s.type===type?0:1;
 if(order)own.sort((a,b)=>rank(a)-rank(b));
 const catalog=names.map(name=>({src:equipmentPhoto(name),label:name,catalog:true}));
 return [...own,...catalog];
}
function cover(o,shots){
 const live=shots.filter(s=>!s.catalog);
 // Фото с карты остаётся первым в анкете. В плитке не дублируем аватар.
 const details=live.filter(s=>s.src!==o.avatar);
 const pictures=(details.length?details:live).slice(0,2);
 return `<span class="collage">${pictures.map(s=>
   `<img loading="lazy" decoding="async" src="${s.thumb||s.src}" alt="${esc(s.label)}">`).join('')}</span>`;
}
function card(o){
 if(o.id===9001)return Owner.publicCard(o);
 const shots=photos(o);
 return `<article class="master">
  <button type="button" data-owner="${o.id}" class="who" aria-label="Открыть анкету — ${o.name}, ${o.city}">${identity(o)}${icon('arrowOut',20)}</button>
  ${cover(o,shots)}
  <div class="info">${tags(o)}
   <strong class="equipment">WEISAN ${o.machines.map(esc).join(' · ')}</strong>
   <p>${esc(o.specialty||content.fallback)}</p></div>
  ${contacts(o)}
 </article>`;
}
const atlas=makeMasterMap($('#map'),id=>profile(getOwner(id)),o=>{
 const shot=photos(o)[0];
 return `<img alt="" src="${shot.thumb||shot.src}">`;
});
function options(arr,label){return `<option value="">${label}</option>`+arr.map(s=>`<option>${s}</option>`).join('')}
const typeField=$('#type'), seriesField=$('#series'), cityField=$('#city'), workField=$('#work'), readyField=$('#ready');
typeField.innerHTML=options(types,'Все станки');
workField.innerHTML=options(workNames,'Все работы');
const countryField=$('#mapCountry'),regionField=$('#mapRegion');
const resetLocation=pickers.locationFields(countryField,regionField,cityField);
function seriesOptions(){
 const group=groups[types.indexOf(typeField.value)];
 seriesField.innerHTML=options(group||[],group?'Все серии':'Сначала тип');
 seriesField.disabled=!group;
}
// Расстояние между центрами населённых пунктов по прямой, в километрах.
function kilometers(a,b){
 if(!a||!b)return Infinity;
 const rad=Math.PI/180;
 const h=Math.sin((b.lat-a.lat)*rad/2)**2+
  Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
 return 2*6371*Math.asin(Math.sqrt(Math.min(1,h)));
}
function searchResults(){
 const eligible=owners.filter(o=>{
  if(order) return o.works.length && (!workField.value||o.works.includes(workNames.indexOf(workField.value)));
  if(readyField.checked&&!o.ready) return false;
  return !typeField.value||o.machines.some(m=>seriesField.value?family(m)===seriesField.value:groups[types.indexOf(typeField.value)].includes(family(m)));
 });
 const country=countryField.value,region=regionField.value,city=cityField.value;
 const regional=eligible.filter(o=>(!country||o.country===country)&&(!region||o.region===region));
 if(!city||!eligible.length)return {hits:regional,needsPlace:!regional.length&&!!eligible.length};
 const origin=cityField.selectedOptions[0].locationPoint;
 // В одном регионе могут совпадать названия города и деревни.
 const local=regional.filter(o=>o.city===city&&(
  o.point?o.point.area===origin.area:o.city==='Первомайское'?origin.area==='посёлок, Выборгский район':origin.area.startsWith('город')
 ));
 if(local.length)return {hits:local};
 const hits=eligible.map(o=>({...o,distance:kilometers(origin,o.point||atlas.coordinates(o.city))}))
  .sort((a,b)=>a.distance-b.distance);
 return {hits,origin};
}
function reset(){ $('.filters').reset();resetLocation();readyField.checked=false;seriesOptions();pickers.sync($('.filters'));refresh() }
function revealCards(limit){
 const cards=$$('#list article');
 cards.forEach((card,i)=>card.hidden=i>=limit);
 const more=$('#more');
 more.hidden=cards.length<=limit;
 more.onclick=()=>{
  revealCards(limit+6);
  uiMotion.cards(cards.slice(limit,limit+6));
 };
 if(!more.hidden)more.textContent='Показать ещё '+Math.min(cards.length-limit,6);
}
let rendered=false;
function refresh(){
 const {hits,origin,needsPlace}=searchResults();
 const note=$('.nearby-note');
 note.hidden=!origin;
 const caption=$('.demo-caption');
 caption.textContent='Демонстрационные анкеты';
 if(origin){
  const basis=origin.basis==='district'?'от центра района':origin.basis==='region'?'от центра региона':'';
  const from=basis?'Примерные расстояния по прямой '+basis:'Расстояния по прямой';
  caption.textContent=`${cityField.value} · ${from}`;
  note.textContent='Здесь нет подходящих мастеров. Показываем ближайших.'+
   (basis?' '+from+'.':'');
 }else note.textContent='';
 const n=hits.length;
 const suffix=(forms,num=n)=>forms[num%100>10&&num%100<15?2:num%10===1?0:num%10>=2&&num%10<=4?1:2];
 const facts=[['masters',n,suffix(order?['Мастер','Мастера','Мастеров']:['Владелец','Владельца','Владельцев'])],['atlas',new Set(hits.map(o=>o.city)).size,'География']];
 $('.facts').innerHTML=facts.map(([ic,value,label],i)=>`<div>${icon(ic)}<span><b>${value}</b>${i?suffix(['Город','Города','Городов'],value):label}</span></div>`).join('');
 const empty=order?'По выбранным фильтрам мастеров пока нет.':
  seriesField.value?`По выбранным фильтрам владельцев станков серии ${seriesField.value} пока нет.`:
  'По выбранным фильтрам владельцев станков пока нет.';
 $('.no-results strong').textContent=empty;
 $('.no-results p').textContent=needsPlace
  ?'Выберите населённый пункт, чтобы увидеть ближайших мастеров.'
  :'Попробуйте снять часть фильтров.';
 $('.no-results').hidden=!!n;
 $('#map').inert=!n;
 $('#count').textContent=$('.go-list b').textContent=n;
 $('.go-list').setAttribute('aria-disabled',String(!n));
 $('.go-list').toggleAttribute('href',!!n);
 if(n)$('.go-list').href='#results';
 const pins=hits.map(o=>({
  ...o,
  summary:o.id===9001?o.machines.join(' · '):order?o.works.map(i=>workNames[i]).join(' · '):[...new Set(o.machines.map(family))].map(s=>'Серия '+s).join(' · ')
 }));
 atlas.update(pins,origin?hits[0].id:hits.find(o=>o.id===9)?.id||hits[0]?.id);
 $('#list').innerHTML=n?hits.map(o=>card(o)).join(''):`<div class="empty">${esc(empty)} <button class="text-btn" data-reset>Сбросить фильтры</button></div>`;
 revealCards(6);
 if(n>=3)$('#list article:nth-of-type(3)').insertAdjacentHTML('afterend',
   `<aside class="join-prompt"><span class="join-icon">${icon('mapPin',28)}</span><p><b>Есть станок WEISAN?</b> Разместите мастерскую бесплатно</p>
   <a href="#vladeltsam">Подробнее ${icon('arrow',17)}</a></aside>`);
 if(rendered){
  uiMotion.cards($$('#list .master:not([hidden])'));
  for(const el of $$('.facts,#count,.go-list b'))uiMotion.reveal(el);
 }
 rendered=true;
}
const setHeroMode=setupHero(copy);
function switchMode(mode,write=false){
 order=mode==='order';content=copy[mode];
 document.body.dataset.mode=mode;
 setHeroMode(mode);
 if(write&&location.protocol!=="file:"){
  const u=new URL(location.href);
  if(order)u.searchParams.set('detal','');else u.searchParams.delete('detal');
  history.pushState(null,'',u.pathname+u.search.replace(/detal=(?=&|$)/,'detal'));
 }
 document.title=(order?'Заказать деталь':'Тест-драйв станка')+' · Карта мастеров WEISAN';
 $$('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('.mobile-search span').textContent=content.cta;
 $('#benefits').innerHTML='<h2>'+content.why+'</h2>'+content.benefits.map(feature).join('');
 $('#finder-title').textContent=content.map;
 $('.find-copy p').textContent=content.hint;
 $('#how-title').textContent=content.how;
 $('#steps').innerHTML=content.steps.map(([t,s])=>`<li><b>${t}</b>${s}</li>`).join('');
 $('#results h2 span').textContent=content.list;
 $('#workField').hidden=!order;
 $('#typeField').hidden=$('#seriesField').hidden=$('#testFilter').hidden=order;
 reset();
 if(write)for(const el of $$('.mobile-search span,.find-copy,.filters,.subfilters,#results h2,#steps,#benefits'))uiMotion.reveal(el);
}
pickers.mount($('.filters'));
$('.filters').onchange=e=>{if(e.target===typeField)seriesOptions();refresh()};
$('.filters').onsubmit=e=>e.preventDefault();
readyField.onchange=refresh;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(d.mode&&d.mode!==document.body.dataset.mode)switchMode(d.mode,true);
 if(d.reset!==undefined)reset();
 if(d.owner)gallery(getOwner(d.owner),Number(d.start)||0);
 if(d.contact)connect(getOwner(d.id),d.contact);
});
$('#perks').innerHTML=perks.map(feature).join('');
function route(){
 const params=new URLSearchParams(location.search);
 const mode=location.protocol==='file:'&&document.body.dataset.mode||(params.has('detal')?'order':'drive');
 if(document.body.dataset.mode!==mode)switchMode(mode);
 if(params.get('region')==='mine'||params.get('workshop')==='mine'){
  const w=params.has('workshop')?Owner.data.live:Owner.data.draft;
  if(!w)return;
  countryField.value=w.country;countryField.onchange();
  regionField.value=w.region;regionField.onchange();
  pickers.sync($('.filters'));refresh();
 }
}
window.addEventListener('popstate',route);
route();
