'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const {esc}=Owner, state=Owner.data, stage=$('#stage');
const embed=window.self!==window.top&&new URLSearchParams(location.search).get('embed');
// В мобильном Chromium клавиатура уменьшает рабочую область вместе с панелью действий.
if('virtualKeyboard' in navigator)document.querySelector('meta[name=viewport]').content+=', interactive-widget=resizes-content';
const motion=matchMedia('(prefers-reduced-motion:no-preference)');
const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name==='down'?'ChevronDown':name].map(([tag,attr])=>`<${tag} ${Object.entries(attr).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`).join('')}</svg>`;
const btn=(label,action,style='secondary',ic='')=>`<button type="button" class="${style}" data-action="${action}">${ic?icon(ic,19):''}${label}</button>`;
const link=(text,href,kind='text-link')=>`<a href="${href}" class="${kind}">${text} ${icon('ArrowRight',19)}</a>`;
const goWorkshop=()=>link('Перейти в мою мастерскую','#workshop','primary');
const toggle=(label,key,checked,hint='')=>`<label class="switch"><span>${label}${hint?`<small>${hint}</small>`:''}</span><input type="checkbox" role="switch" name="${key}" ${checked?'checked':''}></label>`;
const field=(label,key,value='',type='text',extra='')=>`<label class="input-label">${label}<input type="${type}" name="${key}" value="${esc(value)}" ${extra}></label>`;
const money=n=>new Intl.NumberFormat('ru-RU').format(n).replace(/^(\d)(\d{3})$/,'$1 $2')+' ₽';
const menu=[
 ['account','House','Главная'],['workshop','Warehouse','Моя мастерская','Мастерская'],
 ['messages','MessagesSquare','Сообщения'],['referral','HandCoins','Заработок на рекомендациях','Заработок'],
 ['machines','Cog','Мои станки'],['map','Map','Карта мастеров'],['settings','Settings','Настройки']
];
const statusInfo={
 draft:['Черновик','Заполните анкету, чтобы клиенты могли найти вас.','Завершить заполнение','#workshop'],
 pending:['На модерации','Проверяем вашу мастерскую. После одобрения она появится на карте.','Посмотреть карточку','preview'],
 returned:['Требуется исправление','Добавьте фото, на котором видно станок.','Исправить','fix'],
 published:['Опубликована','Ваша мастерская на карте. Клиенты могут вам написать.','Посмотреть на карте','./?workshop=mine#search'],
 hidden:['Скрыта','Мастерская временно скрыта с карты. Анкета и переписка сохранены.','Вернуть на карту','show']
};
const reviewLabels={checking:'Изменения на проверке',fix:'Нужно исправить изменения'};
const issue=()=>state.review==='fix'||state.status==='returned';
const statusChips=()=>`<div class="statuses"><span class="flag ${state.status}">${statusInfo[state.status][0]}</span>${state.review?`<span class="flag ${state.review}">${reviewLabels[state.review]}</span>`:''}</div>`;
const addressNote='Новое место появится на карте после проверки. До этого мастерская показана по прежнему.';
const names={country:'Страна',region:'Регион',city:'Населённый пункт'};
const placeFields=()=>`<div class="address">${Object.entries(names).map(([k,v])=>`<div><label for="${k}">${v}</label><select required name="${k}" id="${k}"><option value="">Выберите ${k==='country'?'страну':v.toLowerCase()}</option></select>${icon('ChevronDown',18)}</div>`).join('')}</div>`;
function locationEditor(w,onChange){
 const area=$('.address'),[country,region,place]=$$('select',area);
 pickers.locationFields(country,region,place);
 country.value=w.country;country.onchange();region.value=w.region;region.onchange();
 if(w.city){const opt=new Option(w.city,w.city,true,true);opt.locationPoint=w.point;place.add(opt)}
 pickers.mount(area);
 area.onchange=()=>{
  pickers.sync(area);
  Object.assign(w,{country:country.value,region:region.value,city:place.value,point:place.selectedOptions[0]?.locationPoint});
  onChange();
 };
}
function validLocation(){
 const missing=$$('.address select').find(el=>!el.value);
 if(!missing)return true;
 const input=$('#'+missing.id+'-search');
 input.setAttribute('aria-invalid','true');
 missing.addEventListener('change',()=>input.removeAttribute('aria-invalid'),{once:true});
 toast('Заполните поле «'+names[missing.id]+'»');pickers.focus(missing);return false;
}
let timer;
function toast(message){
 clearTimeout(timer);
 const toast=$('#toast');
 const container=$$('dialog[open]').at(-1)||document.body;
 container.append(toast);
 toast.textContent=message;
 timer=setTimeout(()=>toast.textContent='',3200);
}
window.addEventListener('storage-full',()=>toast('Не хватает места для сохранения. Уменьшите размер фото.'));
function popup(title,body,kind=''){
 const d=document.createElement('dialog');
 d.className='popup '+kind;
 d.innerHTML=`<div class="row modal-head"><h2>${title}</h2><button type="button" aria-label="Закрыть" data-action="close">${icon('X')}</button></div><div class="dialog-body">${body}</div>`;
 d.setAttribute('aria-label',$('h2',d).textContent);
 document.body.append(d);d.onclose=()=>{if($('#toast',d))document.body.append($('#toast',d));d.remove()};d.showModal();
 return d;
}
function busy(button,done){
 if(button.disabled)return;
 button.disabled=true;button.setAttribute('aria-busy','true');
 setTimeout(()=>{button.removeAttribute('aria-busy');button.disabled=false;if(button.isConnected)done()},380);
}
function navigation(items,dock=false){
 return items.map(([id,ic,title,short])=>{
  const count=dock&&id==='messages'?'<b aria-hidden="true" hidden></b>':'';
  const label=icon(ic)+`<span>${dock&&short||title}</span>`+count;
  if(id==='machines')return `<button disabled>${label}<small>Скоро</small></button>`;
  return `<a href="${id==='map'?'./':'#'+id}" ${id===current?'aria-current="page"':''}>${label}</a>`;
 }).join('');
}
function updateDockCount(){
 const inbox=$('#dock a[href="#messages"]');
 if(!inbox)return;
 const count=Owner.unread();
 inbox.setAttribute('aria-label',count?'Сообщения, новых '+count:'Сообщения');
 const badge=$('b',inbox);
 badge.hidden=!count;
 badge.textContent=count>99?'99+':count;
}
window.addEventListener('owner-change',updateDockCount);
function drawNav(){
 $('.rail').innerHTML=`<nav aria-label="Личный кабинет">${navigation(menu)}</nav>${btn('Демо-сценарии','demo','demo','SlidersHorizontal')}`;
 $('#dock').innerHTML=navigation(menu.slice(0,4),true)+`<button type="button" data-action="more" aria-haspopup="dialog" ${current==='settings'?'aria-current="page"':''}>${icon('Ellipsis')}<span>Ещё</span></button>`;
 updateDockCount();
}
function demo(){
 const presets=(list,key,selected)=>Object.entries(list).map(([id,t])=>`<button data-${key}="${id}" aria-pressed="${selected===id}">${t}${selected===id?icon('Check',18):''}</button>`).join('');
 const d=popup('Демо-сценарии',`<p>Примеры меняют данные в этой вкладке. Сообщения и заявки никуда не отправляются.</p>
 <h3>Моя мастерская</h3><div class="presets">${presets({...Object.fromEntries(Object.entries(statusInfo).map(([k,v])=>[k,v[0]])),...reviewLabels},'scenario',state.review||state.status)}</div>
 <h3>Заработок на рекомендациях</h3><div class="presets">${presets({off:'До публикации',invite:'До вступления',joined:'Без покупок',first:'Первая покупка',waiting:'Заявка на выплату',paid:'После выплат'},'reward',state.earnings)}</div>
 ${amount('waiting')?btn('Показать перевод '+money(amount('waiting')),'transfer','secondary'):''}
 <h3>Сообщения</h3><div class="presets">${presets({empty:'Нет обращений',talk:'Есть переписка'},'chatset',state.chats.length?'talk':'empty')}</div>`,'scenarios');
 d.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {scenario,reward,chatset}=b.dataset;
  if(!scenario&&!reward&&!chatset)return;
  d.close();
  requestWorkshopExit(()=>{
    let dest=current==='workshop'?'workshop':'account';
    if(scenario)setScenario(scenario);
    if(reward){simulateEarnings(reward);dest='referral'}
    if(chatset){
     if(chatset==='empty'){if(state.chats.length)state.previous=state.chats;state.chats=[]}
     else state.chats=state.previous||Owner.conversations();
     dest='messages';
    }
    Owner.save();go(dest);
  });
 };
}
function setScenario(key){
 draft=null;
 const w=state.draft;
 if(['draft','pending','returned'].includes(key)){
  state.pending=null;state.rejected=key==='returned'?w.portrait:'';
  if(key==='draft')state.draft=Owner.standard();
  state.status=key;state.review='';state.live=null;
  state.earnings='off';state.sales=[];state.transfers=[];return;
 }
 if(!w.city||!w.machines.length)Object.assign(w,Owner.standard());
 if(key==='published'||!state.live)Owner.approve();
 state.status=key==='hidden'?'hidden':'published';
 state.review=reviewLabels[key]?key:'';
 if(state.review&&JSON.stringify(state.live)===JSON.stringify(w)){
  w.description='Точу втулки и валы по чертежам. Принимаю заказы на небольшие партии деталей из алюминия.';
  w.portrait='media/owners/master_73.jpg';
 }
 state.pending=state.review?structuredClone(w):null;state.rejected=key==='fix'?w.portrait:'';
}
function readiness(w){
 const items=[
  ['place',workshopTitles.place,20,w.city&&w.region&&w.country],
  ['machines',workshopTitles.machines,25,w.machines.length],
  ['description',workshopTitles.description,25,w.description.trim()],
  ['portrait','Фото со станком',15,w.portrait],
  ['photos','Примеры работ',15,w.photos.length]
 ];
 return {items,total:items.reduce((n,[,,v,ok])=>ok?n+v:n,0)};
}
function scale(w){
 const {total}=readiness(w);
 return `<div class="scale"><div class="row"><span>Готовность мастерской</span><strong>${total}%</strong></div><div class="ruler" role="progressbar" aria-label="Готовность мастерской" aria-valuenow="${total}"><i style="width:${total}%"></i></div></div>`;
}
function community(){
 return `<div class="community ${state.live?'verified':''}"><div class="seal">${icon('BadgeCheck',34)}</div><div>${state.live?'<small>Официальное сообщество</small>':''}<strong>Мастер WEISAN</strong>
 ${state.live?'Подтверждённый участник<small>Участник сообщества с декабря 2026</small>'+btn('Сертификат участника','certificate','text-link','FileCheck2'):'Опубликуйте мастерскую, чтобы стать подтверждённым участником'}</div></div>`;
}
function stats(){
 const unpaid=state.sales.filter(s=>s.status!=='paid');
 const items=[['Eye','Просмотры мастерской',248,'За 30 дней','workshop'],['MessagesSquare','Обращения клиентов',state.chats.length?12:0,'За 30 дней','messages'],['Users','Рекомендации',unpaid.length,'Без выплаты','referral'],['HandCoins','Вознаграждение',money(sum(unpaid)),'Ещё не выплачено','referral']];
 return `<div class="stats">${items.map(([ic,label,value,note,page])=>`<a class="box" href="#${page}"><div class="row">${icon(ic,23)}${icon('ArrowUpRight',18)}</div><strong>${value}</strong>${label}<small>${note}</small></a>`).join('')}</div>`;
}
function home(){
 const [,copy,cta,target]=statusInfo[issue()?'returned':state.status];
 const blue=$('.drawing svg').outerHTML.replaceAll('chuck-','plan-').replaceAll('var(--ink)','#f0f7fd').replace('var(--teal)','#1084d1');
 return `<div class="welcome"><div><h1>Добро пожаловать, ${esc(Owner.fullName())}!</h1><p>Ваш личный кабинет мастера WEISAN</p></div>${community()}</div>
 ${state.live?stats():''}
 <section class="box overview ${state.live?'compact':''}">
 <div class="blueprint" aria-hidden="true">${blue}</div>
 <div class="summary"><div class="headline"><h2>Ваша мастерская на карте</h2>${statusChips()}</div>
 <div class="town">${icon('MapPin',18)}${esc((state.live||state.draft).city||'Укажите населённый пункт')}</div>
 <p class="${issue()?'error':''}">${copy}</p>
 ${scale(state.draft)}
 ${target.startsWith('#')||target.startsWith('.')?link(cta,target,'primary'):btn(cta+icon('ArrowRight',19),target,'primary')}</div>
 </section>
 ${state.live?'':`<div class="future">${icon('ChartNoAxesCombined',21)}Показатели появятся, когда мастерская будет на карте</div>`}
 <div class="promos"><article class="box earn"><h2>Зарабатывайте вместе с WEISAN</h2><p>От 2 000 ₽ за станок по вашей рекомендации</p>${link('О программе','#referral')}</article>
 <article class="box meet"><h2>Найдите единомышленников</h2><p>Знакомьтесь с мастерами WEISAN в своём регионе</p>${link('Перейти на карту мастеров','./?region=mine#search')}</article></div>`;
}


let current,focusProblem=false;
function messages(){
 let thread=-1;
 const list=state.chats;
 stage.innerHTML=`<h1>Сообщения</h1>`+(list.length?`<section class="box chats"><aside><label class="search">${icon('Search',19)}<input type="search" placeholder="Поиск по диалогам" aria-label="Поиск по диалогам"></label>
 <div id="threads"></div></aside><div id="chat"></div></section>`:`<div class="box empty">${icon('MessagesSquare',40)}<h2>Здесь появятся сообщения от клиентов</h2>${goWorkshop()}</div>`);
 if(!list.length)return;
 const search=$('.search input');
 function rows(){
  $('#threads').innerHTML=list.map((c,i)=>{
   if(![c.name,c.topic].join(' ').toLowerCase().includes(search.value.toLowerCase()))return '';
   const m=c.items.at(-1);
   return `<button data-index="${i}" class="${i===thread?'selected':''}"><span class="row"><b>${esc(c.name)}</b><small>${esc(c.time)}</small></span><span class="topic">${esc(c.topic)}</span><span class="row"><span class="excerpt">${esc(m.text||m.file)}</span>${c.unread?`<b class="count">${c.unread}</b>`:''}</span></button>`;
  }).join('')||'<p>Диалоги не найдены</p>';
 }
 function show(i){
  thread=i;
  const c=list[i],chat=$('#chat');
  document.body.classList.toggle('talking',!!c);
  if(!c){
   chat.innerHTML=`<div class="select-thread">${icon('MessagesSquare',32)}<p>Выберите диалог, чтобы прочитать сообщения</p></div>`;
   rows();return;
  }
  if(c.unread){c.unread=0;Owner.save()}
  rows();
  const peer=ChatActions.peer(c);
  const options=mode=>ChatActions.open(peer,c.name,c.topic,()=>show(i),mode);
  chat.innerHTML=`<div class="chat-top"><button aria-label="Назад" class="mobile">${icon('ArrowLeft')}</button><div><h3>${esc(c.name)}</h3><span class="topic">${esc(c.topic)}</span></div>${ChatActions.trigger}</div>
  <div class="bubbles" aria-live="polite">${c.items.map(m=>`<div class="bubble ${m.mine?'mine':''}">${esc(m.text)}${m.file?`<small>${icon('Paperclip',16)} ${esc(m.file)}</small>`:''}<time>${esc(m.time)}</time></div>`).join('')}</div>
  ${ChatActions.blocked(peer)?ChatActions.notice:`<form class="compose"><div class="row"><label aria-label="Прикрепить эскиз">${icon('Paperclip')}<input type="file" accept="image/*,application/pdf" hidden></label><textarea aria-label="Сообщение" maxlength="1800" rows="1" placeholder="Написать сообщение…">${esc(c.draft)}</textarea><button class="primary" aria-label="Отправить">${icon('Send')}</button></div><small></small></form>`}`;
  const log=$('.bubbles',chat);
  log.scrollTop=log.scrollHeight;
  $('.chat-top .mobile',chat).onclick=()=>show(-1);
  $('.peer-actions',chat).onclick=()=>options();
  if(ChatActions.blocked(peer)){
   $('.peer-note button',chat).onclick=()=>options('unblock');
   return;
  }
  const input=$('textarea',chat),file=$('input',chat);
  input.oninput=()=>{c.draft=input.value;Owner.save()};
  file.onchange=()=>$('.compose small').textContent=file.files[0]?.name||'';
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();input.form.requestSubmit()}};
  input.form.onsubmit=e=>{
   e.preventDefault();
   const text=input.value.trim(),attachment=file.files[0]?.name;
   if(!text&&!attachment)return;
   c.time=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
   c.items.push({text,file:attachment,time:c.time,mine:true});c.draft='';
   list.splice(i,1);list.unshift(c);Owner.save();show(0);$('.compose textarea').focus();
  };
 }
 search.oninput=rows;
 $('#threads').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.index)};
 show(-1);
}
function settings(){
 const w=state.draft;
 stage.innerHTML=`<h1>Настройки</h1><div class="settings-grid"><section class="box"><h2>Личные данные</h2>
 ${Object.entries({name:'Имя',phone:'Телефон',email:'Электронная почта',...names}).map(([k,v])=>`<div class="profile-field"><small>${v}</small>${esc(state[k]||w[k]||'Не указано')}${k==='phone'?'<small>На карте не показываем</small>':''}</div>`).join('')}
 ${btn('Редактировать','edit','secondary','Pencil')}</section>
 <div class="stack"><section class="box"><h2>Оповещения</h2>${['Новые сообщения','Новые мастера рядом','Статус мастерской','Новое вознаграждение'].map((l,i)=>toggle(l,i,state.alerts[i])).join('')}</section>
 <section class="box"><h2>Управление аккаунтом</h2>${btn('Сменить пароль','password','text-link','KeyRound')}${btn('Выйти из аккаунта','logout','text-link','LogOut')}</section></div></div>`;
 $$('.switch input').forEach(el=>el.onchange=()=>{state.alerts[el.name]=el.checked;Owner.save()});
}
function edit(){
 const w={...state.draft};
 const d=popup('Личные данные',`<form class="stack">${field('Имя','person',state.name,'text','required maxlength="45"')}${field('Телефон','phone',state.phone,'tel','required maxlength="22"')}<small>На карте не показываем</small>${field('Электронная почта','email',state.email,'email','required maxlength="254"')}${placeFields()}<small id="moved" hidden>${addressNote}</small><button class="primary">Сохранить</button></form>`);
 locationEditor(w,()=>$('#moved').hidden=!state.live);
 $('form',d).onsubmit=e=>{
  e.preventDefault();
  const values=new FormData(e.target);
  if(!validLocation())return;
  if(!values.get('person').trim()||!phoneValid(values.get('phone')))return toast('Проверьте имя и номер телефона');
  if(state.live&&moved(w,state.draft)){
   state.pending={...(state.review&&state.pending||state.live),country:w.country,region:w.region,city:w.city,point:w.point};
   if(state.review!=='fix')state.review='checking';
  }
  Object.assign(state,{draft:w,name:values.get('person').trim(),phone:values.get('phone'),email:values.get('email')});
  if(Owner.save()){d.close();settings();toast('Данные сохранены')}
 };
}
function password(){
 const d=popup('Смена пароля',`<form class="stack" autocomplete="off"><p>Демонстрация. Используйте вымышленный пароль.</p>${['Текущий пароль','Новый пароль','Повторите пароль'].map((t,i)=>field(t,'p'+i,'','password','required minlength="8" autocomplete="new-password"')).join('')}<button class="primary">Сменить пароль</button></form>`);
 $('form',d).onsubmit=e=>{
  e.preventDefault();const f=e.target.elements;
  if(f.p1.value!==f.p2.value)return toast('Пароли не совпадают');
  d.close();toast('Пароль изменён в демоверсии');
 };
}
function go(dest){
 if(location.hash==='#'+dest)render();else location.hash=dest;
}
function render(){
 $$('dialog[open]').forEach(d=>d.close());
 document.body.classList.remove('talking');
 const views={account:()=>stage.innerHTML=home(),workshop,messages,settings,referral:rewards};
 current=Object.hasOwn(views,location.hash.slice(1))?location.hash.slice(1):'account';
 document.body.dataset.view=current;
 document.body.classList.toggle('embedded',!!embed);
 if(!embed)drawNav();
 document.title=menu.find(x=>x[0]===current)[2]+' — WEISAN';
 window.scrollTo({top:0,behavior:'instant'});
 if(embed==='public')return publicPage();
 views[current]();
 if(motion.matches){
  const blocks=$$('.welcome,.stats>a,.overview,.promos article,.settings-grid .box,.chats,.rewards>.box,.editor>.box,.support>.box',stage);
  blocks.forEach((el,i)=>{
   const from=el.matches('.overview')?'scale(.993)':el.closest('.support')?'translateX(10px)':el.matches('.welcome')?'translateY(-5px)':'translateY(9px)';
   el.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.25,1)',delay:Math.min(i*45,210),fill:'backwards'});
  });
 }
}
const actions={
 demo,edit,password,logout:Owner.logout,certificate:()=>certificate(),preview:()=>preview(),
 show:()=>{state.status='published';Owner.save();render()},
 fix:()=>{if(current==='workshop')return jump('portrait');focusProblem=true;go('workshop')},
 more:()=>popup('Ещё',`<nav class="extras">${navigation(menu.slice(4))}${btn('Демо-сценарии','demo','text-link','SlidersHorizontal')}</nav>`),
 back:()=>requestWorkshopExit(()=>embed?window.parent.postMessage('close-workshop',location.origin):go('account'))
};
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-action],a');
 if(!target)return;
 if(target.matches('.legal a[data-action]')){
  e.preventDefault();
  actions[target.dataset.action]();
  return;
 }
 if(target.tagName==='A'){
  if(workshopChanged()&&target.hash!=='#workshop'&&!target.target&&!target.hasAttribute('download')&&
     !e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
   e.preventDefault();
   target.closest('dialog')?.close();
   requestWorkshopExit(()=>location.assign(target.href));
   return;
  }
  if(target.closest('dialog')&&target.hash)target.closest('dialog').close();
  if(target.hash==='#messages'&&current==='messages'&&document.body.classList.contains('talking'))render();
  else if(target.closest('#dock')&&target.hash==='#'+current){
   e.preventDefault();window.scrollTo({top:0,behavior:motion.matches?'smooth':'instant'});
  }
  return;
 }
 const act=target.dataset.action;
 if(act==='close')return target.closest('dialog').close();
 if(act==='demo')target.closest('dialog')?.close();
 actions[act]?.(target);
});
// Номер записи позволяет вернуться к анкете после отмены «Назад» или «Вперёд».
let step=history.state?.cabinetStep??0;
history.replaceState({...history.state,cabinetStep:step},'');
history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{
 const next=history.state?.cabinetStep??step+1;
 history.replaceState({...history.state,cabinetStep:next},'');
 if(current==='workshop'&&location.hash==='#workshop'&&$('.editor')){
  step=next;
  $('.unsaved[open]')?.close('returned');
  return;
 }
 requestWorkshopExit(()=>{step=history.state.cabinetStep;render()},{
  stay:()=>{
   const offset=step-history.state.cabinetStep;
   if(offset)history.go(offset);
  }
 });
});
document.addEventListener('click',e=>{
 if(!e.target.closest('#signOut')||!workshopChanged())return;
 e.preventDefault();e.stopPropagation();
 requestWorkshopExit(Owner.logout,{logout:true});
},true);
if(embed==='workshop')window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==window.parent||e.data!=='cancel-workshop')return;
 const modal=$$('dialog[open]').at(-1);
 if(modal)modal.close();else actions.back();
});
window.addEventListener('DOMContentLoaded',()=>{
 const intro=$('.arrival');
 function start(){intro.hidden=true;if(!current)render()}
 if(embed||location.hash||!motion.matches||performance.getEntriesByType('navigation')[0]?.type==='back_forward'){start();return}
 const options={duration:1150,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'};
 $('.chuck',intro).animate([{transform:'rotate(-70deg)'},{transform:'rotate(0)'}],options);
 $('.scribe',intro).animate([{strokeDasharray:'0 100'},{strokeDasharray:'100 100'}],options);
 $('.drawing img',intro).animate([{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],{...options,duration:660});
 const fade=intro.animate([{opacity:1,offset:.72},{opacity:0}],options);
 fade.onfinish=start;intro.onclick=()=>fade.finish();
});
