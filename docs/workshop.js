'use strict';
let draft;
const moved=(a,b)=>Object.keys(names).some(k=>a[k]!==b[k])||a.point?.area!==b.point?.area;
const specialties={
 works:['Какие работы выполняю','Токарные','Фрезерные','Распил металла'],
 materials:['С какими материалами работаю','Сталь','Нержавейка','Алюминий','Латунь и бронза','Чугун','Пластик','Другое'],
 parts:['Какие детали изготавливаю','Втулки','Валы','Резьбовые детали','Кронштейны','Оснастка','Другое']
};
const channels={max:'MAX',tg:'Telegram',vk:'ВКонтакте'};
const dataFields={...names,machines:'Станки',drive:'Тест-драйв',orders:'Приём заказов',works:'Работы',materials:'Материалы',parts:'Детали',description:'О себе',portrait:'Фото со станком',photos:'Примеры работ',...channels};
const contactFormats={
 max:{hosts:['max.ru'],handle:/^[a-z][a-z0-9_]{4,}$/i,example:'Вставьте ссылку из профиля MAX или введите логин, например @master_01.'},
 tg:{hosts:['t.me','telegram.me'],handle:/^[a-z][a-z0-9_]{3,30}[a-z0-9]$/i,example:'Введите логин или ссылку, например @master_01 или t.me/master_01.'},
 vk:{hosts:['vk.com','vk.ru','m.vk.com','m.vk.ru'],handle:/^(?:id[1-9]\d*|[a-z][a-z0-9_.]{3,}[a-z0-9])$/i,example:'Введите логин или ссылку, например master_01 или vk.com/master_01.'}
};
function validContact(key,value){
 const text=value.trim(),{hosts,handle}=contactFormats[key];
 if(!text)return true;
 if(/\s|\\/.test(text))return false;
 if(/^(?:www\.)?(?:max\.ru|telegram\.me|t\.me|(?:m\.)?vk\.(com|ru))$/i.test(text))return false;
 if(handle.test(text.replace(/^@/,'')))return true;
 if(!text.includes('.'))return false;
 let url;
 try{url=new URL(/^https?:\/\//i.test(text)?text:'https://'+text)}catch{return false}
 if(url.username||url.password||url.port)return false;
 const host=url.hostname.replace(/^www\./,'');
 const path=url.pathname.slice(1).replace(/\/$/,'');
 if(key==='tg'&&!path&&host.endsWith('.t.me'))return handle.test(host.slice(0,-5));
 if(!hosts.includes(host))return false;
 if(key==='max'&&/^u\/[\w-]+$/.test(path))return true;
 if(key==='tg'&&/^\+\d{10,15}$/.test(path))return true;
 return handle.test(path);
}
function contactFields(w){
 return Object.entries(channels).map(([key,title])=>
  `<div class="contact-field">
   ${field(title,key,w[key],'text','maxlength="160" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Логин или ссылка"')}
   <div class="contact-warning" id="warning-${key}" role="alert" hidden>${icon('AlertCircle',18)}<div><strong>Неверный формат</strong><span></span></div></div>
  </div>`).join('');
}
function checkContact(input){
 const valid=validContact(input.name,input.value);
 const warning=$('#warning-'+input.name);
 if(valid){
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
 }else{
  const short=/^@?[a-z][a-z0-9_]{0,3}$/i.test(input.value.trim());
  const message=short?'В логине нужно хотя бы 5 знаков. Например, @master_01.':contactFormats[input.name].example;
  const hint=$('span',warning);
  if(hint.textContent!==message)hint.textContent=message;
  input.setAttribute('aria-invalid','true');
  input.setAttribute('aria-describedby',warning.id);
 }
 warning.hidden=valid;
 return valid;
}
function checkContacts(){
 const invalid=$$('.contact-field input').filter(el=>!checkContact(el));
 return invalid[0];
}
function watchContacts(){
 for(const input of $$('.contact-field input')){
  input.onblur=()=>checkContact(input);
  input.oninput=()=>{if(input.hasAttribute('aria-invalid'))checkContact(input)};
  if(input.value)checkContact(input);
 }
}
function publicProfile(w){
 return `<article class="public-info">
 <div class="person">${w.portrait?`<img src="${esc(w.portrait)}" alt="Мастер">`:''}<div><h2>${esc(Owner.publicName())}</h2><p>${esc(w.city)}</p></div></div>
 <div class="owner-tags">${w.drive?'<span>Тест-драйв</span>':''}${w.orders?'<span>Работы на заказ</span>':''}</div>
 <h3>WEISAN ${esc(w.machines.join(' · '))}</h3>
 <div class="portfolio">${[w.portrait,...w.photos].filter(Boolean).map(p=>`<img src="${esc(p)}" alt="Мастерская и работы">`).join('')}</div>
 <p>${esc(w.description)}</p>
 ${Object.keys(specialties).map(k=>Owner.details(w,k)?`<div><small>${dataFields[k]}</small>${esc(Owner.details(w,k))}</div>`:'').join('')}
 <div class="actions">${btn('Написать на сайте','contact','primary','MessagesSquare')}${Object.entries(channels).filter(([k])=>w[k]).map(([,name])=>btn(name,'contact')).join('')}</div>
 </article>`;
}
actions.contact=()=>toast('Это ваша карточка. Клиент сможет связаться с вами после входа.');
function publicPage(){
 stage.innerHTML=btn('Назад','back','text-link','ArrowLeft')+(state.live&&state.status==='published'?`<section class="box public-page">${publicProfile(state.live)}</section>`:'Мастерская скрыта');
}
function preview(){
 const w=draft&&current==='workshop'?draft:state.pending||state.draft;
 const d=popup('Как видят клиенты',`<div class="preview-grid"><section><h3>Карточка на карте</h3>${Owner.publicCard(w,true)}</section><section id="full"><h3>Полная анкета</h3>${publicProfile(w)}</section></div>`,'full-preview');
 $('[data-action="preview"]',d).closest('article').onclick=e=>{
  e.stopPropagation();$('#full',d).scrollIntoView({block:'start',behavior:motion.matches?'smooth':'instant'});
 };
}
function comparison(){
 if(!state.review||!state.live)return '';
 const w=state.pending||state.draft;
 function value(o,k){
  if(k in specialties)return Owner.details(o,k);
  if(k==='machines')return o[k].join(', ');
  if(typeof o[k]==='boolean')return o[k]?'Да':'Нет';
  return o[k];
 }
 const diff=Object.keys(dataFields).filter(k=>JSON.stringify(value(w,k))!==JSON.stringify(value(state.live,k)));
 return `<div class="compare"><div class="versions"><b>${state.status==='hidden'?'Одобренная версия':'Сейчас на карте'}</b><b>${state.review==='fix'?'На доработке':'Ожидает проверки'}</b></div>
 ${diff.map(k=>`<div class="changed"><small>${icon('Pencil',15)} ${dataFields[k]}</small><div class="versions">${[state.live,w].map(o=>{
 const v=value(o,k);
 return `<div>${k==='photos'||k==='portrait'?[].concat(v).filter(Boolean).map(src=>`<img src="${esc(src)}" alt="${dataFields[k]}">`).join('')||'—':esc(v||'—')}</div>`;
 }).join('')}</div></div>`).join('')}</div>`;
}
function checklist(w){
 return scale(w)+`<div class="criteria">${readiness(w).items.map(([id,text,score,done])=>`<button type="button" class="${done?'done':''}" data-to="${id}">${icon(done?'CircleCheck':'Circle',20)}${text}<small>${score}%</small></button>`).join('')}</div>
 <small>Укажите специализацию, приём заказов и мессенджеры — так вас быстрее найдут.</small>`;
}
function chips(w){
 return Object.entries(specialties).map(([k,[title,...list]])=>`<fieldset><legend>${title}</legend><div class="chips">${list.map(v=>`<label><input type="checkbox" name="${k}" value="${v}" ${w[k].includes(v)?'checked':''}><span>${v}</span></label>`).join('')}</div>
 ${k==='works'?'':`<div id="${k}Other" ${w[k].includes('Другое')?'':'hidden'}>${field(k==='parts'?'Другие детали':'Другие материалы',k+'Other',w[k+'Other'],'text','maxlength="140"')}</div>`}</fieldset>`).join('');
}
function workshop(){
 draft=structuredClone(state.draft);
 const w=draft;
 stage.innerHTML=`<div class="work-head">${btn('Назад','back','text-link','ArrowLeft')}<h1>Моя мастерская</h1>${statusChips()}</div>
 <div class="work-layout">
 <section class="box visibility">
 ${issue()?`<div class="error">${statusInfo.returned[1]} ${btn('Исправить','fix','text-link','Pencil')}</div>`:''}
 ${state.live?toggle('Показывать мастерскую на карте','visible',state.status==='published','Анкета и переписка сохранятся. Вернуть мастерскую можно в любой момент.'):'<p>'+statusInfo[state.status][1]+'</p>'}
 ${comparison()}
 </section>
 <aside class="support"><section class="box" id="readiness"></section><div id="cardPreview"></div>${btn('Посмотреть, как видят клиенты','preview','secondary','Eye')}</aside>
 <form class="editor" novalidate>
 <section class="box" id="place"><h2>Место</h2>${placeFields()}<small>На карте показываем только населённый пункт.</small><small id="moved" hidden>${addressNote}</small></section>
 <section class="box" id="machines"><h2>Станки</h2>
 <div class="model-picker"><label class="search">${icon('Search',19)}<input id="model" type="search" autocomplete="off" placeholder="Найти модель станка" aria-label="Поиск модели станка" aria-expanded="false" aria-controls="catalog">${icon('ChevronDown',18)}</label><div id="catalog" hidden></div></div>
 <div id="manual" hidden><label for="custom">Моей модели нет в списке</label><div class="row"><input id="custom" maxlength="64" placeholder="Введите модель">${btn('Добавить','addModel')}</div></div>
 <div class="selected-models"></div></section>
 <section class="box" id="services"><h2>Работы</h2>${toggle('Готов провести тест-драйв','drive',w.drive)}${toggle('Принимаю заказы','orders',w.orders)}${chips(w)}</section>
 <section class="box"><h2>Фото и описание</h2><p>Вы у станка, ваша мастерская, готовые детали крупным планом</p><small>JPEG или PNG до 10 МБ каждый. Нажмите на фото, чтобы заменить его.</small>
 <div id="portrait" class="${issue()?'problem':''}"><h3>Ваше фото со станком</h3>${issue()?`<p class="error">${statusInfo.returned[1]}</p>`:''}<div class="uploads"></div></div>
 <div id="photos"><h3>Мастерская и примеры работ · до 5 фото</h3><div class="uploads"></div></div>
 <label class="input-label" id="description">О себе<textarea rows="5" name="description" maxlength="800" placeholder="Расскажите о своей мастерской">${esc(w.description)}</textarea><small id="counter"></small></label></section>
 <section class="box"><h2>Связь</h2><p>Клиенты могут написать на сайте. Мессенджеры можно добавить по желанию.</p>
 ${contactFields(w)}
 <small>Контакты видны только пользователям, вошедшим в аккаунт.</small></section>
 <div class="legal">
  <p>Прочитайте <a class="inline" href="#publication" data-action="publication" aria-haspopup="dialog">правила публикации</a>.</p>
  <p>Нажимая «Отправить на проверку», вы принимаете <a class="inline" href="#terms" data-action="terms" aria-haspopup="dialog">условия сервиса</a> и даёте <a class="inline" href="https://wm210.ru/privacy" target="_blank" rel="noopener noreferrer">согласие на обработку персональных данных</a>.</p>
 </div>
 <div class="editor-buttons">${btn('<span>Сохранить черновик</span>','saveDraft')}${btn('<span>Отправить на проверку</span>','submitWorkshop','primary')}</div>
 </form></div>`;
 const form=$('.editor');
 form.onsubmit=e=>e.preventDefault();
 locationEditor(w,updateWorkshop);
 const visible=$('[name=visible]');
 if(visible)visible.onchange=()=>{
  state.status=visible.checked?'published':'hidden';Owner.save();
  $('.statuses').outerHTML=statusChips();
  if($('.compare'))$('.compare').outerHTML=comparison();
 };
 form.oninput=e=>{
  const {name,value,checked}=e.target;
  if(!name||Object.hasOwn(names,name))return;
  if(name in specialties){
   w[name]=$$('input[name="'+name+'"]:checked').map(el=>el.value);
   if(name!=='works')$('#'+name+'Other').hidden=!w[name].includes('Другое');
  }else w[name]=e.target.type==='checkbox'?checked:value;
  updateWorkshop();
 };
 modelPicker();photoRows();watchContacts();updateWorkshop();
 if(focusProblem){focusProblem=false;requestAnimationFrame(()=>jump('portrait'))}
}
function updateWorkshop(){
 syncUnload();
 $('#readiness').innerHTML=checklist(draft);
 $('#cardPreview').innerHTML=Owner.publicCard(draft,true);
 $('#counter').textContent=draft.description.length+' / 800';
 $('#moved').hidden=!state.live||!moved(state.live,draft);$('#moved').textContent=addressNote;
}
function jump(id){
 const t=$('#'+id);t.scrollIntoView({block:'center',behavior:motion.matches?'smooth':'instant'});
 $('input:not([hidden]),textarea,button',t)?.focus({preventScroll:true});
 t.classList.add('highlight');setTimeout(()=>t.classList.remove('highlight'),1800);
}
function modelPicker(){
 const input=$('#model'),list=$('#catalog'),manual=$('#manual'),custom=$('#custom'),selection=$('.selected-models');
 function close(){list.hidden=true;input.setAttribute('aria-expanded','false')}
 function selected(){
  selection.innerHTML=draft.machines.map((m,i)=>`<button type="button" data-remove="${i}" aria-label="Убрать ${esc(m)}">${esc(m)}${icon('X',17)}</button>`).join('');
 }
 const normalize=s=>s.toUpperCase().replace(/\s+/g,'');
 const find=m=>draft.machines.findIndex(v=>normalize(m)===normalize(v));
 function show(){
  const q=normalize(input.value);
  list.innerHTML=Owner.groups.map((group,i)=>{
   const matches=group.flatMap(id=>Owner.models[id]).filter(v=>normalize(v).includes(q));
   return matches.length?`<b>${Owner.types[i]}</b>${matches.map(m=>`<button type="button" data-model="${m}" aria-pressed="${find(m)>=0}">${m}${find(m)>=0?icon('Check',18):''}</button>`).join('')}`:'';
  }).join('')+'<button type="button" class="manual-choice">Моей модели нет в списке</button>';
  list.hidden=false;input.setAttribute('aria-expanded','true');
 }
 input.onfocus=input.onclick=input.oninput=show;
 $('.model-picker').onfocusout=e=>{
  if(e.relatedTarget&&!$('.model-picker').contains(e.relatedTarget))close();
 };
 $('.model-picker').onkeydown=e=>{
  if(e.key==='Escape'){input.focus();close()}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();$('button',list)?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();if(list.hidden)show();
   const buttons=$$('button',list);
   buttons[Math.max(0,buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1))]?.focus();
  }
 };
 list.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const m=b.dataset.model;
  if(!m){manual.hidden=false;custom.value=input.value;input.value='';close();custom.focus();return}
  const index=find(m);
  if(index===-1)draft.machines.push(m);else draft.machines.splice(index,1);
  selected();updateWorkshop();input.value='';input.focus();show();
 };
 selection.onclick=e=>{
  const b=e.target.closest('button');
  if(b){draft.machines.splice(+b.dataset.remove,1);selected();updateWorkshop()}
 };
 actions.addModel=()=>{
  const text=custom.value.trim();
  if(!text)return custom.focus();
  if(find(text)===-1)draft.machines.push(text);
  custom.value='';manual.hidden=true;selected();updateWorkshop();
 };
 custom.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();actions.addModel()}};
 selected();
}
document.addEventListener('click',e=>{
 const to=e.target.closest('[data-to]');
 if(to)jump(to.dataset.to);
 const picker=$('.model-picker');
 if(picker&&!picker.contains(e.target)&&!e.target.closest('[data-model]')){
  $('#catalog').hidden=true;$('#model').setAttribute('aria-expanded','false');
 }
});


// Сохраняем уменьшенные копии без метаданных в памяти вкладки.
async function imageData(file){
 if(!['image/jpeg','image/png'].includes(file.type))throw Error('Выберите JPEG или PNG');
 if(file.size>10*1024*1024)throw Error('Файл больше 10 МБ');
 const image=new Image(),url=URL.createObjectURL(file);
 try{
  image.src=url;await image.decode();
  const canvas=document.createElement('canvas'),s=Math.min(1,800/Math.max(image.width,image.height));
  canvas.width=image.width*s;canvas.height=image.height*s;
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  let jpeg=canvas.toDataURL('image/jpeg',.76);
  if(jpeg.length>275000)jpeg=canvas.toDataURL('image/jpeg',.54);
  return jpeg;
 }finally{URL.revokeObjectURL(url)}
}
function photoRows(){
 for(const id of ['portrait','photos']){
  const single=id==='portrait',arr=single?(draft.portrait?[draft.portrait]:[]):draft.photos;
  const row=$('#'+id+' .uploads'),max=single?1:5;
  row.innerHTML=Array.from({length:Math.min(max,arr.length+1)},(_,i)=>`<div><label aria-label="${arr[i]?'Заменить':'Добавить'} фото" tabindex="0" role="button">${arr[i]?`<img src="${esc(arr[i])}" alt="Фотография">`:icon('Plus',27)}<input type="file" accept="image/jpeg,image/png" ${!single&&!arr[i]?'multiple':''} hidden></label>${arr[i]?`<button type="button" aria-label="Удалить фото">${icon('X',19)}</button>`:''}</div>`).join('');
  $$('label',row).forEach((label,i)=>{
   label.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('input',label).click()}};
   const remove=label.nextElementSibling;
   if(remove)remove.onclick=()=>{
    if(single)draft.portrait='';else draft.photos.splice(i,1);
    photoRows();updateWorkshop();
   };
   $('input',label).onchange=async e=>{
    const files=[...e.target.files];
    if(!files.length)return;
    const target=draft;
    if(i+files.length>max){toast('Можно добавить не более пяти фото');e.target.value='';return}
    const controls=$$('.editor-buttons button');
    controls.forEach(b=>b.disabled=true);row.inert=true;syncUnload();
    try{
     const pics=[];
     for(const file of files)pics.push(await imageData(file));
     if(draft!==target||!row.isConnected)return;
     if(single)draft.portrait=pics[0];else draft.photos.splice(i,pics.length,...pics);
     photoRows();updateWorkshop();
    }catch(err){toast(err.name==='Error'?err.message:'Не удалось открыть изображение');e.target.value=''}
    finally{
     row.inert=false;
     if(draft===target&&controls[0].isConnected){
      controls.forEach(b=>b.disabled=!!$('.uploads[inert]'));
      syncUnload();
     }
    }
   };
  });
 }
}
for(const id of ['publication','terms'])actions[id]=()=>{
 const template=$('#'+id);
 popup(template.dataset.title,template.innerHTML,'document');
};
// Фотографии уже представлены строками. Сравниваем их без копирования в JSON при каждом вводе.
function workshopChanged(){
 if(current!=='workshop'||!draft)return false;
 const saved=state.draft;
 if($('.uploads[inert]')||moved(draft,saved))return true;
 return [...Object.keys(dataFields),'materialsOther','partsOther'].some(key=>{
  const a=draft[key],b=saved[key];
  if(Array.isArray(a))return a.length!==b.length||a.some((item,i)=>item!==b[i]);
  return (a??'')!==(b??'');
 });
}
function warnOnUnload(event){
 if(!workshopChanged())return;
 event.preventDefault();
 event.returnValue=true;
}
function syncUnload(){
 if(workshopChanged())window.addEventListener('beforeunload',warnOnUnload);
 else window.removeEventListener('beforeunload',warnOnUnload);
}
function storeWorkshop(submit=false){
 if($('.uploads[inert]')){toast('Дождитесь загрузки фото и нажмите «Сохранить» ещё раз.');return false}
 const previous={draft:state.draft,pending:state.pending,status:state.status,review:state.review};
 state.draft=structuredClone(draft);
 if(submit){
  state.pending=structuredClone(draft);
  if(state.live)state.review='checking';
  else state.status='pending';
 }
 if(!Owner.save()){
  Object.assign(state,previous);
  return false;
 }
 syncUnload();
 return true;
}
function requestWorkshopExit(leave,{stay,logout=false}={}){
 if(!workshopChanged()){leave();return}
 if($('.unsaved[open]'))return;
 const explanation=logout
  ?'При выходе из демоверсии данные вкладки удалятся. «Сохранить» запишет черновик и оставит вас в кабинете.'
  :'Сохранить правки в черновике перед выходом? На карте ничего не изменится.';
 const d=popup('Несохранённые изменения',`
  <p id="exit-note" tabindex="-1" autofocus>${explanation}</p>
  <div class="exit-choices">
   ${btn('Сохранить','saveExit','primary','FileCheck2')}
   ${btn('Выйти без сохранения','discardExit','secondary')}
   <button type="button" class="text-link" data-action="close">Остаться</button>
  </div>`,'unsaved');
 d.setAttribute('aria-describedby','exit-note');
 d.addEventListener('close',()=>{if(!d.returnValue)stay?.()},{once:true});
 d.onclick=e=>{
  const action=e.target.closest('button')?.dataset.action;
  if(action!=='saveExit'&&action!=='discardExit')return;
  if(action==='saveExit'){
   if(!storeWorkshop())return;
   if(logout){d.close();toast('Черновик сохранён');return}
  }
  d.close('leave');
  draft=null;syncUnload();
  leave();
 };
}
actions.saveDraft=()=>{
 if(!storeWorkshop())return;
 toast(checkContacts()?'Черновик сохранён. Проверьте раздел «Связь».':'Черновик сохранён');
};
actions.submitWorkshop=()=>{
 const invalidContact=checkContacts();
 if(!validLocation())return;
 if(!draft.machines.length){toast('Выберите хотя бы один станок');return jump('machines')}
 if(draft.orders&&!draft.works.length){toast('Выберите вид работ для заказов');return jump('services')}
 if(issue()&&(!draft.portrait||draft.portrait===state.rejected)){toast('Замените фото со станком');return jump('portrait')}
 for(const k of ['parts','materials']){
  if(draft[k].includes('Другое')&&!draft[k+'Other']?.trim()){toast('Добавьте свой вариант');return jump(k+'Other')}
 }
 if(invalidContact){
  invalidContact.focus({preventScroll:true});
  invalidContact.closest('.contact-field').scrollIntoView({block:'center',behavior:motion.matches?'smooth':'instant'});
  return;
 }
 for(const key of Object.keys(channels))draft[key]=draft[key].trim();
 if(!storeWorkshop(true))return;
 draft=null;render();toast('Мастерская отправлена на проверку в демоверсии');
};
