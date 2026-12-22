'use strict';
// Local preview only. No account credentials or API requests.
const storageKey='weisan.local.v1';
let user=JSON.parse(sessionStorage.getItem(storageKey)||'null');
const save=()=>{
 if(user)sessionStorage.setItem(storageKey,JSON.stringify(user));
 else sessionStorage.removeItem(storageKey);
 $('#account span').textContent=user?'Кабинет':'Войти';
 $('#account').ariaLabel=user?'Личный кабинет':'Войти';
};
save();
function modal(title,body,kind=''){
 const d=document.createElement('dialog');
 d.className='panel '+kind;
 d.innerHTML=`<div class="panel-top"><h2 tabindex="-1">${title}</h2><button aria-label="Закрыть" class="close">${icon('close')}</button></div><div class="panel-body">${body}</div>`;
 d.setAttribute('aria-label',$('h2',d).textContent);
 document.body.append(d);
 $('.close',d).onclick=()=>d.close();
 d.onclose=()=>d.remove();
 d.onclick=e=>{if(e.target===d&&e.clientX>=0){
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 }};
 d.showModal();
 $('h2',d).focus({preventScroll:true});
 return d;
}
function gallery(o,index=0,big=false){
 const shots=photos(o);
 const hasPhotos=shots.some(s=>!s.catalog);
 const d=modal(big?'Фотографии':o.name+' · '+o.city,`
 <div class="gallery" ${hasPhotos?'':'hidden'}>
  <button class="hero-shot" aria-label="${big?'Закрыть фотографию':'Увеличить фотографию'}"><img alt="">${icon(big?'minus':'zoom')}</button>
  <div class="thumbs">${shots.map((s,i)=>`<button aria-label="${s.label}, фото ${i+1}" data-photo="${i}"><img src="${s.thumb||s.src}" alt=""></button>`).join('')}</div>
  <div class="caption"></div>
 </div>
 ${big?'':`<div class="bio">
  ${tags(o)}
  <h3>${order?'О работе мастера':'Опыт владельца'}</h3>
  <p>${o.text||o.specialty||content.fallback}</p>
  <h3>Оборудование</h3>
  <div class="machine-list">${o.machines.map(name=>`<span>${icon('lathe',18)}${name}</span>`).join('')}</div>
  ${!order&&o.works.length?`<h3>Работы на заказ</h3><p>${o.works.map(i=>workNames[i]).join(' · ')}</p>`:''}

  <p class="note">Демонстрационная анкета. Примеры деталей подобраны по типу обработки. Фотографии с карты, из каталога и раздела «Ваши истории» WEISAN.</p></div>`}`,big?'large':'profile');
 if(!big){
  d.insertAdjacentHTML('beforeend',contacts(o));
  if(!hasPhotos){
   d.classList.add('no-photos');
   $('.gallery',d).remove();
   return;
  }
 }
 function display(n){
  index=(n+shots.length)%shots.length;
  const shot=shots[index], img=$('.hero-shot img',d);
  img.src=shot.src;img.alt=shot.label;
  $('.caption',d).textContent=`${index+1} / ${shots.length}  ·  ${shot.catalog?shot.label+' · Каталог WEISAN':shot.label+(shot.type!==undefined?' · Пример работы':'')}`;
  const active=$('[data-photo="'+index+'"]',d);
  const strip=$('.thumbs',d);
  strip.scrollLeft=active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
  $$('[data-photo]',d).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
 }
 $$('[data-photo]',d).forEach((b,i)=>b.onclick=()=>display(i));
 $('.hero-shot',d).onclick=()=>big?d.close():gallery(o,index,true);
 let start;
 const hero=$('.hero-shot',d);
 hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 hero.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0], dx=end.clientX-start.clientX;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))display(index+(dx<0?1:-1));
  start=null;
 },{passive:true});
 d.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();display(index+(e.key==='ArrowRight'?1:-1))}
 };
 display(index);
}
function profile(o){gallery(o)}
function access(next,reason='contact'){
 if(user)return next();
 const contact=reason==='contact';
 const title=contact?content.login:reason==='apply'?'Войдите, чтобы заполнить анкету':'Личный кабинет';
 const text=contact?'После входа сможете написать мастеру на сайте или в его мессенджер. Если вы здесь впервые, создайте аккаунт.':'Войдите в личный кабинет или создайте аккаунт, чтобы разместить мастерскую на карте.';
 const d=modal(title,`<p>${text}</p>
  <p class="notice">Демонстрационный режим. Вход без пароля, данные хранятся в этой вкладке.</p>
  <div class="buttons"><button class="primary">Войти</button><button class="second">Создать аккаунт</button></div>`);
 const enter=name=>{user={name,messages:{}};save();d.close();next()};
 $('.primary',d).onclick=()=>enter('Мастер');
 $('.second',d).onclick=()=>{
  const reg=modal('Создать аккаунт',`<form><label class="field">Как к вам обращаться?<input name="name" required maxlength="45" placeholder="Ваше имя"></label><p class="notice">Демоаккаунт доступен в этой вкладке. Регистрация на map.weisan.ru не выполняется.</p>
  <button class="primary">Создать аккаунт</button></form>`);
  $('form',reg).onsubmit=e=>{
   e.preventDefault();const name=$('input',reg).value.trim();
   if(!name)return $('input',reg).focus();
   reg.close();enter(name);
  };
 };
}
function connect(o,channel){
 access(()=>{
  if(channel==='site')return chat(o);
  const title=channel==='tg'?'Telegram':'ВКонтакте';
  const d=modal(contactText[channel],identity(o)+`<p class="notice">Это демонстрационная анкета. У реального мастера здесь откроется диалог в ${title} по ссылке из его анкеты.</p>
   <div class="buttons"><button class="primary">Написать на сайте</button><button class="second">Назад</button></div>`);
  $('.primary',d).onclick=()=>{d.close();chat(o)};
  $('.second',d).onclick=()=>d.close();
 });
}
function chat(o){
 const messages=user.messages[o.id]||[];
 const d=modal('Личный кабинет · Сообщения',`${identity(o)}
 <div class="thread" aria-live="polite"></div>
 <form><label class="field">Сообщение<textarea maxlength="1800" rows="3" placeholder="Напишите мастеру"></textarea></label>
 <div class="buttons"><label class="second sketch">${icon('plus',17)} Эскиз<input type="file" accept="image/*,application/pdf" hidden></label><button class="primary">Отправить</button></div>
 <small class="attachment"></small></form><p class="note">Демонстрация переписки. Сообщения и эскизы не отправляются мастеру.</p>`,'chat');
 const thread=$('.thread',d),input=$('textarea',d),file=$('input',d);
 function render(){
  thread.innerHTML=messages.length?messages.map(m=>`<p>${esc(m.text)}${m.file?`<small>📎 ${esc(m.file)}</small>`:''}</p>`).join(''):'<small>Начните переписку с мастером</small>';
  thread.scrollTop=thread.scrollHeight;
 }
 render();
 if(!messages.length)input.value=order?'Здравствуйте! Хочу обсудить изготовление детали. ':'Здравствуйте! Хочу узнать подробнее о станке '+o.machines[0]+'. ';
 file.onchange=()=>$('.attachment',d).textContent=file.files[0]?.name||'';
 $('form',d).onsubmit=e=>{
  e.preventDefault();
  if(!input.value.trim()&&!file.files.length)return;
  messages.push({text:input.value.trim(),file:file.files[0]?.name});user.messages[o.id]=messages;
  save();render();input.value='';file.value='';$('.attachment',d).textContent='';
 };
}
const rewardText='Кэшбэк 1% от суммы покупки, но не меньше 2 000 ₽, — за каждый тест-драйв, после которого гость купил станок WEISAN. Во время встречи попросите его назвать менеджеру WEISAN вашу фамилию — так мы узнаем, что он пришёл от вас.';
const sent='Когда мы одобрим анкету, ваша мастерская появится на карте.';
function cabinet(){
 const ids=Object.keys(user.messages).filter(id=>getOwner(id));
 const app=user.application;
 const d=modal('Личный кабинет',`<div class="bar"><h3>${esc(user.name)}</h3><button class="text-btn" data-logout>Выйти</button></div>
 <h3>Моя мастерская</h3>
 ${app?`<div class="notice"><b>Анкета отправлена на проверку</b><p>${esc(app.city)} · ${app.machines.join(' · ')}</p><p>${sent}</p></div>
 <aside class="cash"><h3>Вознаграждение за тест-драйв</h3><p>${rewardText}</p></aside>`:'<p>Расскажите о своих станках и добавьте фотографии работ.</p>'}
 <button class="second" data-edit>${app?'Изменить анкету':'Заполнить анкету'}</button>
 <h3>Сообщения</h3>${ids.length?ids.map(id=>`<button data-thread="${id}" class="who">${identity(getOwner(id))}${icon('right')}</button>`).join(''):'<p>Пока нет переписки с мастерами.</p>'}
 <p class="note">Демонстрационный кабинет. При выходе данные этой сессии будут очищены.</p>`,'cabinet');
 $('[data-edit]',d).onclick=()=>{d.close();application()};
 $$('[data-thread]',d).forEach(b=>b.onclick=()=>{d.close();chat(getOwner(b.dataset.thread))});
 $('[data-logout]',d).onclick=()=>{
  const confirm=modal('Выйти из демоаккаунта?',`<p>Анкета и сообщения этой сессии будут удалены.</p><div class="buttons"><button class="second">Отмена</button><button class="primary">Выйти</button></div>`);
  $('.second',confirm).onclick=()=>confirm.close();
  $('.primary',confirm).onclick=()=>{confirm.close();d.close();user=null;userPhotos=[];save()};
 };
}
const cash=`<aside class="cash"><h3>Кэшбэк 1% за тест-драйв с покупкой</h3>
<p>Гость посмотрел станок у вас и купил WEISAN — вы получаете 1% от суммы его покупки, но не меньше 2 000 ₽.</p>
<details><summary>Как получить кэшбэк</summary>
<ol><li><b>Проведите тест-драйв</b>К вам приезжает человек, который выбирает станок. Покажите, как вы на нём работаете.</li>
<li><b>Попросите назвать фамилию</b>Скажите гостю: «При покупке назовите менеджеру WEISAN мою фамилию».</li>
<li><b>Получите кэшбэк</b>1% от суммы покупки гостя, но не меньше 2 000 ₽. Условие — в покупке есть станок WEISAN.</li></ol>
<p>Просите об этом во время тест-драйва, а не заранее в переписке.</p></details></aside>`;
let userPhotos=[];
function application(){
 const app=user.application||{machines:[],works:[]};
 const steps=['Мастерская','Услуги','Фотографии','Связь'];
 const choice=(name,value,checked)=>`<label class="choice"><input type="checkbox" name="${name}" value="${value}" ${checked?'checked':''}>${value}</label>`;
 const d=modal('Анкета мастера',`<form id="ownerForm">
  <div class="progress"></div><h3 class="step-title"></h3>
  <fieldset>
   <label class="field">Город<input name="city" required maxlength="60" placeholder="Например, Казань" value="${esc(app.city||'')}"><small>Укажите город мастерской. Точный адрес не нужен.</small></label>
   <h3>Станки</h3><p>Отметьте все станки WEISAN, на которых работаете. Можно несколько.</p>
   ${groups.map((g,i)=>`<div class="model-group"><b>${types[i]}</b><div class="choices">${g.flatMap(k=>models[k]).map(m=>choice('machines',m,app.machines.includes(m))).join('')}</div></div>`).join('')}
   <label class="field">Что делаете на станке<textarea name="story" rows="2" maxlength="2000" placeholder="Например: «Точу втулки из бронзы и валы из стали».">${esc(app.story||'')}</textarea></label>
  </fieldset>
  <fieldset hidden>
   <label class="option"><input type="checkbox" name="orders" ${app.works.length?'checked':''}><span><b>Беру заказы</b>Отметьте, если готовы делать детали на заказ, и выберите виды работ. Вас найдут в режиме «Заказать деталь».</span></label>
   <div class="choices" id="services">${workNames.map(w=>choice('works',w,app.works.includes(w))).join('')}</div>
   <label class="option"><input type="checkbox" name="ready" ${app.ready?'checked':''}><span><b>Готов провести тест-драйв</b>За каждую покупку станка после вашего тест-драйва — 1% от суммы, минимум 2 000 ₽.</span></label>
   ${cash}
  </fieldset>
  <fieldset hidden>
   <p>Добавьте три фото: вы у станка, ваша мастерская, готовые детали крупным планом. По ним человек решает, ехать ли к вам на тест-драйв и доверить ли вам заказ.</p>
   <div class="uploads">${['Вы у станка','Мастерская','Готовые детали'].map((t,i)=>`<div><label>${icon('photos',29)}<img hidden alt="${t}"><input type="file" accept="image/png,image/jpeg,image/webp" aria-label="${t}"><span>${t}</span></label><button type="button" class="text-btn" hidden>Удалить</button></div>`).join('')}</div>
   <small>JPG, PNG или WebP до 10 МБ. Этот шаг можно пропустить. Предпросмотр фото доступен до обновления страницы.</small>
  </fieldset>
  <fieldset hidden>
   <p>Укажите Telegram или ВКонтакте — покупатели смогут написать вам туда. Телефон на карте не показываем.</p>
   <label class="field">Telegram<input name="tg" placeholder="@username" maxlength="160" value="${esc(app.tg||'')}"></label>
   <label class="field">ВКонтакте<input name="vk" placeholder="vk.com/username" maxlength="160" value="${esc(app.vk||'')}"></label>
   <p class="notice">Вам всегда можно написать на сайте. Мессенджеры указывать необязательно.</p>
   <button class="text-btn" type="button" data-rules>Правила публикации ${icon('arrowOut',16)}</button>
   <p class="note">Демонстрационный режим. Анкета останется в этой вкладке и не поступит на сервер WEISAN.</p>
  </fieldset>
  <p role="alert"></p>
  <div class="buttons"><button type="button" class="second">Назад</button><button class="primary" type="submit"></button></div>
 </form>`,'application');
 let current=0;
 const form=$('form',d),err=$('[role=alert]',form),files=userPhotos.slice();
 const sync=()=>$('#services',form).hidden=!form.elements.orders.checked;
 sync();form.elements.orders.onchange=sync;
 $('[data-rules]',form).onclick=rules;
 $$('.uploads>div',form).forEach((box,i)=>{
  const input=$('input',box),img=$('img',box),remove=$('button',box);
  function paint(){
   img.hidden=remove.hidden=!files[i];
   if(files[i])img.src=files[i];
  }
  input.onchange=()=>{
   const f=input.files[0];if(!f)return;
   if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>10485760){err.textContent='Выберите изображение JPG, PNG или WebP до 10 МБ.';input.value='';return}
   files[i]=URL.createObjectURL(f);err.textContent='';paint();
  };
  remove.onclick=()=>{files[i]=null;input.value='';paint()};paint();
 });
 function step(n){
  current=n;err.textContent='';
  $('.progress',form).innerHTML=steps.map((t,i)=>`<i class="${i<=n?'done':''}"></i>`).join('');
  $('.step-title',form).textContent=`${n+1} из 4 · ${steps[n]}`;
  $$('fieldset',form).forEach((field,i)=>{field.hidden=field.disabled=n!==i});
  $('.second',form).hidden=!n;
  $('.primary',form).textContent=n===3?'Отправить анкету':'Продолжить';
  d.scrollTop=0;
 }
 $('.second',form).onclick=()=>step(current-1);
 step(0);
 form.onsubmit=e=>{
  e.preventDefault();
  const values=name=>$$(`[name="${name}"]:checked`,form).map(c=>c.value);
  const machines=values('machines'),works=form.elements.orders.checked?values('works'):[];
  const value=name=>form.elements[name].value.trim();
  if(!current&&(!value('city')||!machines.length)){err.textContent='Укажите город и выберите хотя бы один станок.';return}
  if(current===1&&form.elements.orders.checked&&!works.length){err.textContent='Выберите хотя бы один вид работ.';return}
  if(current<3)return step(current+1);
  userPhotos=files;
  user.application={machines,works,ready:form.elements.ready.checked,city:value('city'),story:value('story'),tg:value('tg'),vk:value('vk')};
  save();d.close();
  const ok=modal('Анкета отправлена на проверку',`<p>${sent}</p><p class="notice">Это демонстрация. Реальная заявка не отправлена.</p><button class="primary">Личный кабинет</button>`);
  $('.primary',ok).onclick=()=>{ok.close();cabinet()};
 };
}
function rules(){
 modal('Правила публикации',`<p>Укажите станки WEISAN, на которых работаете, и город мастерской. Не публикуйте точный адрес или номер телефона.</p>
 <p>Используйте собственные фотографии. По желанию добавьте Telegram или ВКонтакте. Переписка на сайте доступна после входа.</p>
 <p>Отметьте, готовы ли вы принимать заказы или проводить тест-драйвы. Все анкеты проходят проверку перед размещением.</p>`);
}
$('#rules').onclick=rules;
$('#apply').onclick=()=>access(application,'apply');
$('#account').onclick=()=>access(cabinet,'cabinet');
