'use strict';
// Локальная демоверсия. При интеграции справочник заменят данными WEISAN.
const demoPlaces={
 'Россия':{
  'Москва':['Москва','Зеленоград'],'Московская область':['Балашиха','Мытищи','Подольск','Химки'],
  'Санкт-Петербург':['Санкт-Петербург'],'Ленинградская область':['Первомайское','Приозерск'],
  'Башкортостан':['Уфа'],'Владимирская область':['Владимир'],'Воронежская область':['Воронеж'],
  'Калужская область':['Калуга','Людиново','Обнинск'],'Нижегородская область':['Нижний Новгород','Саров'],
  'Новосибирская область':['Новосибирск'],'Пермский край':['Пермь'],'Самарская область':['Самара','Тольятти'],
  'Свердловская область':['Екатеринбург','Нижний Тагил'],'Татарстан':['Казань','Набережные Челны'],
  'Тульская область':['Тула'],'Челябинская область':['Миасс','Челябинск']
 },
 'Беларусь':{'Витебская область':['Витебск','Новополоцк','Полоцк'],'Минск':['Минск'],'Минская область':['Борисов','Молодечно']},
 'Казахстан':{'Алматы':['Алматы'],'Астана':['Астана'],'Карагандинская область':['Караганда','Темиртау']},
 'Узбекистан':{'Ташкент':['Ташкент'],'Самаркандская область':['Самарканд']}
};
function access(next,reason='contact',initial='login'){
 if(user)return next();
 const title=reason==='contact'?content.login:reason==='apply'?'Войдите, чтобы заполнить анкету':'Личный кабинет';
 const eye='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
 const input=(key,label,placeholder,type='text')=>`<div class="field">
  <label for="${key}">${label}</label>
  <div class="control"><input id="${key}" required type="${type}" placeholder="${placeholder}" aria-describedby="${key}Error" autocomplete="${type==='password'?'new-password':'off'}" maxlength="${type==='tel'?22:key==='regName'?45:254}">
  ${type==='password'?`<button class="reveal" type="button" aria-label="Показать пароль" aria-pressed="false">${eye}</button>`:''}</div>
  <small id="${key}Error" class="field-error" aria-live="polite"></small></div>`;
 const select=(key,label,placeholder)=>`<div class="field"><label for="${key}">${label}</label>
  <select id="${key}" required aria-describedby="${key}Error"><option value="">${placeholder}</option></select>
  <small id="${key}Error" class="field-error" aria-live="polite"></small></div>`;
 const hint='<p class="form-hint">Минимум 8 символов, включая латинскую букву и цифру.</p>';
 const back='<button type="button" class="inline-link" data-back>Вернуться ко входу</button>';
 const d=modal(title,`
  <div class="auth-switch" role="group" aria-label="Действие">
   <button type="button" data-form="login">Вход</button><button type="button" data-form="register">Регистрация</button>
  </div>
  <div class="demo-hint"><span>Демо. Используйте вымышленные данные.</span><button class="inline-link" type="button" data-example>Заполнить пример</button></div>
  <form id="login" novalidate autocomplete="off">
   ${input('logLogin','E-mail или телефон','Почта или номер телефона')}
   ${input('logPassword','Пароль','Ваш пароль','password')}
   <button class="inline-link forgot" type="button" data-forgot>Забыли пароль?</button>
   <button class="primary">Войти</button>
  </form>
  <form id="register" novalidate autocomplete="off" hidden>
   ${input('regName','Имя','Иван Иванов')}
   <div class="pair">${input('regPhone','Номер телефона','+7 900 000-00-00','tel')}${input('regEmail','E-mail','mail@example.com','email')}</div>
   <div class="pair">${select('country','Страна','Выберите страну')}${select('region','Область','Выберите область')}</div>
   <div class="pair"><div>${select('place','Населённый пункт','Выберите из списка')}
   <p class="form-hint">После регистрации изменить населённый пункт нельзя.</p></div>
    <div>${input('regPassword','Пароль','Придумайте пароль','password')}${hint}</div></div>
   <div class="accept"><input type="checkbox" id="regConsent" required aria-labelledby="consentLabel" aria-describedby="regConsentError">
    <div><span id="consentLabel"><label for="regConsent">Я принимаю </label><button class="inline-link" type="button" data-terms>условия использования карты покупателей</button><label for="regConsent"> и даю согласие на обработку данных.</label></span>
    <small class="field-error" id="regConsentError" aria-live="polite"></small></div>
   </div>
   <button class="primary">Зарегистрироваться</button>
   <p class="form-hint legal-hint">Нажимая на кнопку, вы даете <a href="https://wm210.ru/privacy" target="_blank" rel="noopener noreferrer">Согласие на обработку персональных данных</a> и соглашаетесь с Правилами использования сервиса</p>
  </form>
  <form id="recover" novalidate autocomplete="off" hidden>
   ${input('resetLogin','E-mail или телефон','Укажите почту или номер телефона')}
   <button class="primary">Отправить ссылку</button>${back}
  </form>
  <form id="resetDemo" novalidate autocomplete="off" hidden>
   ${input('pass1','Новый пароль','Придумайте пароль','password')}${hint}
   ${input('pass2','Повторите пароль','Введите пароль ещё раз','password')}
   <button class="primary">Сохранить пароль</button>${back}
  </form>
  <div class="auth-result" hidden aria-live="polite"><p></p><button class="primary"></button></div>`,'auth');
 const one=s=>$(s,d);
 const value=id=>one('#'+id).value.trim();
 const country=one('#country'),region=one('#region'),place=one('#place');
 function populate(field,options=[]){
  field.length=1;
  for(const name of options)field.add(new Option(name,name));
  field.disabled=!options.length;
  field.selectedIndex=0;
  error(field,'');
 }
 populate(country,Object.keys(demoPlaces));
 country.onchange=()=>{
  populate(region,Object.keys(demoPlaces[country.value]||{}));
  populate(place);
 };
 region.onchange=()=>populate(place,demoPlaces[country.value]?.[region.value]);
 country.onchange();
 const captions={login:title,register:'Создать аккаунт',recover:'Восстановить пароль',resetDemo:'Новый пароль'};
 const result=one('.auth-result');
 function paint(id,heading=captions[id]){
  const tabs=['login','register'].includes(id);
  d.classList.toggle('registering',id==='register');
  one('h2').textContent=heading;
  d.setAttribute('aria-label',heading);
  one('.auth-switch').hidden=!tabs;
  one('.demo-hint').hidden=!id;
  for(const btn of $$('[data-form]',d))btn.setAttribute('aria-pressed',String(btn.dataset.form===id));
  for(const f of $$('form',d))f.hidden=f.id!==id;
  result.hidden=!!id;
  $('.panel-body',d).scrollTop=0;
  one('h2').focus({preventScroll:true});
 }
 function show(id,heading){
  if(id && !one('#'+id).hidden)return;
  uiMotion.resize(d,()=>paint(id,heading));
  uiMotion.reveal(one('h2'));
 }
 function message(heading,description,label,action){
  one('.auth-result p').textContent=description;
  const btn=one('.auth-result button');
  btn.textContent=label;btn.onclick=action;
  show('',heading);
 }
 function enter(name,city){
  user={name,city,messages:{}};
  save();d.close();next();
 }
 function error(field,msg){
  field.setAttribute('aria-invalid',String(!!msg));
  one('#'+field.id+'Error').textContent=msg;
 }
 for(const field of $$('input,select',d))field.addEventListener('input',()=>error(field,''));
 for(const btn of $$('[data-form]',d))btn.onclick=()=>show(btn.dataset.form);
 for(const btn of $$('[data-back]',d))btn.onclick=()=>show('login');
 for(const btn of $$('.reveal',d))btn.onclick=()=>{
  const field=btn.previousElementSibling;
  const reveal=field.type==='password';
  field.type=reveal?'text':'password';
  btn.setAttribute('aria-pressed',String(reveal));
  btn.setAttribute('aria-label',reveal?'Скрыть пароль':'Показать пароль');
 };
 one('[data-terms]').onclick=()=>showDocument('terms','Вернуться к регистрации');
 one('[data-forgot]').onclick=()=>{one('#resetLogin').value=value('logLogin');show('recover')};
 one('[data-example]').onclick=()=>{
  const form=one('form:not([hidden])');
  if(form.id==='register'){
   country.value='Россия';country.onchange();region.value='Татарстан';region.onchange();place.value='Казань';
  }
  for(const el of $$('input:not([type=checkbox],.picker-input)',form)){
   el.value=({regName:'Иван Иванов',regPhone:'+7 000 000-00-00',regEmail:'demo@example.com',logLogin:'demo@example.com',resetLogin:'demo@example.com'})[el.id]||'Demo2026';
   error(el,'');
  }
  error(country,'');
  pickers.sync(form);
 };
 const phone=v=>/^\+?[\d\s()\-]+$/.test(v)&&/^\d{10,15}$/.test(v.replace(/\D/g,''));
 const email=v=>/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(v);
 function validate(el){
  const v=el.value.trim();
  switch(el.id){
   case 'regName':return v?'':'Укажите имя.';
   case 'regPhone':return phone(v)?'':'Введите от 10 до 15 цифр с кодом страны.';
   case 'regEmail':return email(v)?'':'Укажите e-mail латиницей.';
   case 'country':case 'region':case 'place':return v?'':'Выберите значение из списка.';
   case 'regConsent':return el.checked?'':'Примите условия регистрации.';
   case 'regPassword':case 'pass1':return /^[!-~]{8,}$/.test(el.value)&&/[a-z]/i.test(v)&&/\d/.test(v)?'':'Нужны латинская буква, цифра и минимум 8 символов без пробелов.';
   case 'pass2':return v&&el.value===one('#pass1').value?'':'Пароли не совпадают.';
   case 'logPassword':return v?'':'Введите тестовый пароль.';
   default:return phone(v)||email(v)?'':'Проверьте e-mail или номер телефона.';
  }
 }
 for(const form of $$('form',d))form.onsubmit=e=>{
  e.preventDefault();
  for(const el of $$('input:not(.picker-input),select',form))error(el,validate(el));
  const first=$('[aria-invalid=true]:not(:disabled,.picker-input)',form);
  if(first){pickers.focus(first);return}
  for(const el of $$('.reveal',form))el.previousElementSibling.value='';
  if(form.id==='login')return enter('Мастер');
  if(form.id==='register'){
   const name=value('regName'),city=place.value;
   message('Подтвердите почту','На сайте WEISAN подтверждение приходит по почте. В демоверсии письмо не отправляется.','Подтвердить в демоверсии',()=>enter(name,city));
  }else if(form.id==='recover'){
   message('Ссылка для восстановления','В демоверсии письмо не отправляется. Откройте следующий шаг здесь.','Перейти к смене пароля',()=>show('resetDemo'));
  }else message('Пароль изменён в демоверсии','Действующий пароль WEISAN остался прежним.','Вернуться ко входу',()=>show('login'));
 };
 pickers.mount(one('#register'));
 paint(initial);
}

// Прямые ссылки для просмотра окон карты.
const panelLink=new URL(location.href).searchParams.get('panel');
if(panelLink==='rules')rules();
else if(panelLink==='login'||panelLink==='register')access(cabinet,'cabinet',panelLink);
