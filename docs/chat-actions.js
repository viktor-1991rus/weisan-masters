'use strict';
// У одного собеседника могут быть разные темы и станки. Ограничение общее для всех.
const ChatActions=(()=>{
 const mapPeer=id=>'map:'+id;
 const peer=c=>c.id?mapPeer(c.id.split(':')[0]):'demo:'+c.name;
 const blocked=id=>Owner.data.blocked?.includes(id)??false;
 const trigger=`<button type="button" class="peer-actions" aria-label="Действия с собеседником" aria-haspopup="dialog" title="Действия с собеседником">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>`;
 const notice='<div class="peer-note"><span>Собеседник заблокирован</span><button type="button">Разблокировать</button></div>';
 function open(id,name,topic,refresh,mode='menu'){
  const d=document.createElement('dialog');
  d.className='peer-dialog';
  d.setAttribute('aria-labelledby','peer-heading');
  d.onclose=()=>d.remove();
  const isBlocked=blocked(id);
  const action=isBlocked?'Разблокировать':'Заблокировать';
  function draw(title,content){
   d.innerHTML=`<div class="peer-head"><h2 id="peer-heading">${title}</h2><button type="button" aria-label="Закрыть">×</button></div>
    <p><b>${Owner.esc(name)}</b> · ${Owner.esc(topic)}</p>${content}`;
   d.querySelector('button').onclick=()=>d.close();
   if(d.open)d.querySelector('textarea, [data-cancel], [data-done]')?.focus();
  }
  function confirmation(title,body,label,submit){
   draw(title,`<form>${body}<div class="peer-buttons"><button type="button" data-cancel>Отмена</button><button type="submit">${label}</button></div></form>`);
   d.querySelector('[data-cancel]').onclick=()=>d.close();
   d.querySelector('form').onsubmit=e=>{e.preventDefault();submit()};
  }
  function save(){
   if(Owner.save())return true;
   if(!d.querySelector('[role=alert]'))d.insertAdjacentHTML('beforeend','<p role="alert">Не удалось сохранить изменения. В хранилище браузера недостаточно места.</p>');
   return false;
  }
  function report(){
   confirmation('Пожаловаться на собеседника',`<label>Причина жалобы<textarea name="reason" rows="4" required maxlength="1000" placeholder="Опишите, что произошло"></textarea></label>
    <p>В демоверсии жалоба останется в этой вкладке. Модератор её не получит.</p>`,'Отправить жалобу',()=>{
    const input=d.querySelector('textarea'),reason=input.value.trim();
    if(!reason){
     input.setCustomValidity('Укажите причину жалобы.');
     input.oninput=()=>input.setCustomValidity('');
     input.reportValidity();return;
    }
    const reports=Owner.data.reports??=[];
    reports.push({id,topic,reason});
    if(!save()){reports.pop();return}
    draw('Жалоба сохранена','<p>Демоверсия не отправляет жалобы модератору.</p><button data-done>Готово</button>');
    d.querySelector('[data-done]').onclick=()=>d.close();
   });
  }
  function toggle(){
   confirmation(action+' собеседника?',`<p>${isBlocked?'Вы снова сможете обмениваться сообщениями.':'Обмен сообщениями прекратится во всех диалогах с этим собеседником. История сохранится.'}</p>`,action,()=>{
    const previous=Owner.data.blocked||[];
    Owner.data.blocked=isBlocked?previous.filter(key=>key!==id):[...previous,id];
    if(!save()){Owner.data.blocked=previous;return}
    d.close();refresh();
   });
  }
  if(mode==='unblock')toggle();
  else{
   draw('Действия в диалоге',`<button data-report>Пожаловаться</button><button data-block>${action}</button>`);
   d.querySelector('[data-report]').onclick=report;
   d.querySelector('[data-block]').onclick=toggle;
  }
  document.body.append(d);d.showModal();
 }
 return {mapPeer,peer,blocked,trigger,notice,open};
})();
