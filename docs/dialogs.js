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
 d.onclose=()=>uiMotion.dismiss(d);
 d.onclick=e=>{if(e.target===d&&e.clientX>=0){
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 }};
 d.showModal();
 $('h2',d).focus({preventScroll:true});
 return d;
}
function gallery(o,index=0,big=false){
 if(o.id===9001)return ownerWindow('public');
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

  <p class="note">Демонстрационная анкета. Примеры деталей подобраны по типу обработки. В галерее использованы материалы WEISAN и иллюстрации.</p></div>`}`,big?'large':'profile');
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
  if(img.getAttribute('src')!==shot.src){
   const changed=img.hasAttribute('src');
   img.src=shot.src;img.alt=shot.label;
   if(changed){
    uiMotion.reveal($('.caption',d));
    img.decode().then(()=>{
     if(d.open&&img.getAttribute('src')===shot.src)uiMotion.reveal(img);
    }).catch(()=>{});
   }
  }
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
// Закрытая панель остаётся в DOM до конца анимации. Подпись должна вести в новый список.
let chatSequence=0;
function chat(o){
 const fieldId='chat-machine-'+(++chatSequence);
 const machines=[...new Set(o.machines)];
 const model=machines.find(m=>seriesField.value?family(m)===seriesField.value:
  groups[types.indexOf(typeField.value)]?.includes(family(m)))||machines[0];
 const work=o.works.includes(workNames.indexOf(workField.value))?workField.value:workNames[o.works[0]];
 const service=work&&work!=='Распил металла'?work+' работы':work;
 const options=[
  {kind:'drive',title:'Тест-драйв',symbol:'lathe'},
  {kind:'order',title:'Заказ детали',symbol:'gear'}
 ];
 const peer=ChatActions.mapPeer(o.id);
 const d=modal('<span>Личный кабинет · </span>Сообщения',`<div class="chat-owner">${identity(o)}${ChatActions.trigger}</div>
 <fieldset class="chat-purpose"><legend>Цель обращения</legend>
  <div>${options.map(({kind,title,symbol})=>`<label><input type="radio" name="purpose" value="${kind}">
   <span>${icon(symbol,18)}${title}</span></label>`).join('')}</div>
 </fieldset>
 ${machines.length>1?`<div class="field chat-machine"><label for="${fieldId}">Станок</label>
  <select id="${fieldId}" required>${machines.map(m=>`<option ${m===model?'selected':''}>${esc(m)}</option>`).join('')}</select></div>`:''}
 <div class="chat-content"></div>
 ${ChatActions.notice}
 <p class="note">Демонстрация переписки. Сообщения и эскизы не отправляются мастеру.</p>`,'chat');
 // У каждой темы свой редактор. При переключении сохраняются текст, файл и история.
 const editors=new Map();
 const selector=$('.chat-machine select',d);
 if(selector){
  pickers.mount(d);
  selector.onchange=()=>choose('drive');
 }
 function editor(topic,kind,detail){
  const greeting=kind==='drive'?'Здравствуйте! Хочу узнать подробнее о станке '+detail+'. ':
   service?'Здравствуйте! Хочу обсудить изготовление детали. ':'Здравствуйте! Принимаете ли вы заказы на изготовление деталей? ';
  const id=o.id+':'+topic;
  let conversation=Owner.data.chats.find(c=>c.id===id);
  const messages=conversation?.items||[];
  const section=document.createElement('section');
  section.setAttribute('aria-label',topic);
  const context=kind==='drive'?'Станок':'Вид работ';
  const hint=detail?context+' · <b>'+esc(detail)+'</b>':'Уточните у мастера, принимает ли он заказы.';
  section.innerHTML=`${selector&&kind==='drive'?'':'<p class="chat-detail">'+hint+'</p>'}
   <div class="thread" aria-live="polite"></div>
   <form><label class="field">Сообщение<textarea maxlength="1800" rows="3" placeholder="Напишите мастеру"></textarea></label>
   <div class="buttons"><label class="second sketch">${icon('plus',17)} Эскиз<input type="file" accept="image/*,application/pdf"></label><button class="primary">Отправить</button></div>
   <small class="attachment"></small></form>`;
  const thread=$('.thread',section),input=$('textarea',section),file=$('input',section),attachment=$('.attachment',section);
  function render(){
   thread.innerHTML=messages.map(m=>`<p>${esc(m.text)}${m.file?`<small>📎 ${esc(m.file)}</small>`:''}</p>`).join('');
   thread.scrollTop=thread.scrollHeight;
  }
  render();
  input.value=conversation?.draft??(messages.length?'':greeting);
  file.onchange=()=>attachment.textContent=file.files[0]?.name||'';
  $('form',section).onsubmit=e=>{
   e.preventDefault();
   if(ChatActions.blocked(peer))return;
   const text=input.value.trim(),filename=file.files[0]?.name;
   if(!text&&!filename)return;
   const time=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
   if(!conversation)conversation={name:o.name,id,topic,items:messages,unread:0};
   const chats=Owner.data.chats,index=chats.indexOf(conversation);
   if(index>=0)chats.splice(index,1);
   chats.unshift(conversation);
   conversation.time=time;conversation.draft='';
   messages.push({mine:true,time,text,file:filename});
   Owner.save();
   save();render();uiMotion.reveal(thread.lastElementChild);
   input.value='';file.value='';attachment.textContent='';
  };
  return section;
 }
 function choose(kind){
  const {title}=options.find(opt=>opt.kind===kind);
  const detail=kind==='drive'?selector?.value||model:service;
  const topic=detail?title+' · '+detail:title;
  if(!editors.has(topic))editors.set(topic,editor(topic,kind,detail));
  const section=editors.get(topic);
  d.dataset.purpose=kind;
  $('.chat-content',d).replaceChildren(section);
  const thread=$('.thread',section);
  thread.scrollTop=thread.scrollHeight;
  const blocked=ChatActions.blocked(peer);
  $('form',section).hidden=blocked;
  $('.peer-note',d).hidden=!blocked;
  const actions=mode=>ChatActions.open(peer,o.name,topic,()=>choose(kind),mode);
  $('.peer-actions',d).onclick=()=>actions();
  $('.peer-note button',d).onclick=()=>actions('unblock');
 }
 const selected=$('[name=purpose][value="'+(order?'order':'drive')+'"]',d);
 selected.checked=true;
 $('.chat-purpose',d).onchange=e=>choose(e.target.value);
 choose(selected.value);
}
function cabinet(){location.href='./cabinet.html'}
function ownerWindow(view){
 const d=document.createElement('dialog');
 d.className='owner-frame';
 d.innerHTML=`<iframe title="Мастерская WEISAN" src="./cabinet.html?embed=${view}#workshop"></iframe>`;
 document.body.append(d);
 d.showModal();
 if(view==='workshop')d.oncancel=e=>{
  const frame=d.firstChild.contentWindow;
  if(!frame.document.querySelector('.editor'))return;
  e.preventDefault();frame.postMessage('cancel-workshop',location.origin);
 };
 function finish(e){
  if(e.origin===location.origin&&e.source===d.firstChild.contentWindow&&e.data==='close-workshop')d.close();
 }
 window.addEventListener('message',finish);
 d.onclose=()=>{
  window.removeEventListener('message',finish);
  d.remove();Owner.restore();syncWorkshop();refresh();window.dispatchEvent(new Event('owner-change'));
 };
}
function application(){ownerWindow('workshop')}
if(new URLSearchParams(location.search).get('workshop')==='mine'&&getOwner(9001))ownerWindow('public');
function showDocument(id,back){
 const template=document.getElementById(id);
 const d=modal(template.dataset.title,template.innerHTML,'document-panel '+id);
 const footer=document.createElement('div');footer.className='document-actions';
 const button=document.createElement('button');
 button.className='primary';
 button.textContent=back;
 button.onclick=()=>d.close();
 footer.append(button);
 d.append(footer);
}
function rules(){
 showDocument('publication',$('#ownerForm')?'Вернуться к анкете':'Вернуться на карту');
}
$('#rules').onclick=rules;
$('#apply').onclick=()=>access(application,'apply');
$('#account').onclick=()=>access(cabinet,'cabinet');
