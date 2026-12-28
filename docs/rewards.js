'use strict';
const promo='MASTER1024';
const referralLink='https://viktor-1991rus.github.io/weisan-masters/v3.html?ref='+promo;
const qr='media/master-qr.svg';
const statusNames={available:'Доступно к выплате',waiting:'Ожидает выплаты',paid:'Выплачено'};
const sum=items=>items.reduce((n,item)=>n+item.amount,0);
const amount=status=>sum(state.sales.filter(s=>s.status===status));
const phoneValid=value=>/^[+\d ()-]+$/.test(value)&&/^\d{10,15}$/.test(value.replace(/\D/g,''));
const terms=`<section class="box terms"><h2>Условия программы</h2>
 <ol role="list">
  <li><h3>Порекомендуйте WEISAN</h3><p>Знакомый переходит по вашей ссылке или называет менеджеру ваш промокод либо вашу фамилию.</p></li>
  <li><h3>Знакомый покупает станок</h3><p>Если в заказе есть станок WEISAN, вам начислят <strong>1% от суммы покупки</strong>, но не меньше <strong>2 000 ₽</strong>, а клиент получит подарок при покупке.</p></li>
  <li><h3>Запросите выплату</h3><p>Когда сумма станет доступна, отправьте заявку. Деньги переведём на карту или на баланс телефона.</p></li>
 </ol></section>`;
function simulateEarnings(key){
 if(key==='off')return setScenario('draft');
 if(!state.live)setScenario('published');
 state.earnings=key;
 const paid=key==='paid';
 state.sales=(paid?[1,2,3,4,5,1]:['first','waiting'].includes(key)?[1]:[]).map((buyer,i)=>({
  buyer,amount:2000,date:[2,5,11,14,18,23][i],status:paid&&i<4?'paid':key==='waiting'?'waiting':'available'
 }));
 state.transfers=paid?[{date:8,amount:4000},{date:16,amount:4000}]:[];
}
function rewardHistory(){
 const events=[...state.sales,...state.transfers].sort((a,b)=>b.date-a.date);
 return `<section class="box history"><h2>История начислений и выплат</h2>${events.length?events.map(e=>`<div><div>${e.buyer?'Покупка станка WEISAN':'Перевод вознаграждения'}<small>${e.date} декабря 2026</small></div><b>${money(e.amount)}</b><span class="${e.status||'paid'}">${statusNames[e.status]||'Выплачено'}</span></div>`).join(''):'<p>Отправьте ссылку знакомому, который выбирает станок</p>'}</section>`;
}
const shareText=()=>`Станки WEISAN · Промокод ${promo}\n${referralLink}`;
const materials=[
 ['Фото станка BF13','media/BF13.webp','Скачать','Camera'],
 ['Обзоры WEISAN','https://weisan.ru/blog','Поделиться','FileText'],
 ['Видео о станках','https://www.youtube.com/@weisan_ru','Поделиться','ExternalLink'],
 ['Карточка для отправки','card','Скачать','Images'],
 ['Фото станка WX360K1000 MAX','media/360.webp','Скачать','Camera']
];
function resources(){
 return `<section class="box resources"><h2>Материалы для рекомендаций</h2>
 ${materials.map(([title,url,label,ic],i)=>`<div class="resource"><div>${icon(ic)}${url.startsWith('http')?`<a href="${url}" target="_blank" rel="noopener">${title}</a>`:title}</div>
 <div>${url.startsWith('media/')?`<a class="text-link" download href="${url}">Скачать</a>`:i===3?btn(label,'downloadCard','text-link'):''}${btn('Поделиться','share'+i,'text-link','Share2')}</div></div>`).join('')}</section>`;
}
function rewards(){
 const {earnings,sales,transfers}=state;
 const available=amount('available'),waiting=amount('waiting'),paid=sum(transfers);
 const buyers=new Set(sales.map(s=>s.buyer)).size;
 const heading=`<div><h1>Зарабатывайте вместе с WEISAN</h1><p>Рекомендуйте станки, которыми пользуетесь сами</p></div>`;
 const intro=`<article class="box join"><h2>От 2 000 ₽ за станок</h2><p>${state.live?'Поделитесь персональной ссылкой или промокодом.':'Чтобы участвовать, опубликуйте мастерскую.'}</p>${state.live?btn('Участвовать','join','primary'):link('Моя мастерская','#workshop','primary')}</article>`;
 const copyButton=key=>{
  const label=key==='copyLink'?'Скопировать ссылку':'Скопировать промокод';
  return `<button type="button" class="text-link" data-action="${key}" aria-label="${label}" title="${label}">${icon('Copy',19)}</button>`;
 };
 const shared=(title,key,value)=>`<div><small>${title}</small><div class="share-value"><span>${value}</span>${copyButton(key)}</div></div>`;
 const results=`<div class="success">${icon('CircleCheck')} Вы участвуете в программе</div>
 <section class="box amounts">
 <div><small>Вознаграждение за всё время</small><strong>${money(sum(sales))}</strong></div>
 <div><small>Доступно к выплате</small><strong>${money(available)}</strong>${available?btn('Получить выплату','payout','primary'):''}</div>
 ${waiting?`<div><small>Ожидает выплаты</small><strong>${money(waiting)}</strong></div>`:''}
 ${paid?`<div><small>Выплачено</small><strong>${money(paid)}</strong></div>`:''}</section>
 <section class="box sharing"><div class="stack"><h2>Ваши материалы</h2>
 ${shared('Персональная ссылка','copyLink',referralLink)}${shared('Промокод','copyPromo',promo)}
 ${btn('Поделиться','sharePromo','secondary','Share2')}</div>
 <div class="qr"><img src="${qr}" alt="Персональный QR-код"><a class="text-link" href="${qr}" download="WEISAN-QR.svg">${icon('Download',18)}Скачать QR-код</a></div></section>
 <section class="box purchases"><h2>Купили станок по вашей рекомендации</h2><strong>${buyers}</strong> <span>за всё время</span>
 ${!buyers?'<p>Здесь появятся покупки тех, кто воспользовался вашим промокодом или перешёл по вашей ссылке</p>':''}
 <div class="amounts">${['Переходы','Заявки','Продажи'].map((l,i)=>`<div><small>${l}</small><strong>${sales.length>1?[86,12,sales.length][i]:sales.length?[9,2,1][i]:0}</strong></div>`).join('')}</div></section>
 ${paid?`<section class="box"><h2>Вы уже получили</h2><strong>${money(paid)} · ${transfers.length} ${transfers.length===1?'выплата':'выплаты'}</strong></section>`:''}
 ${rewardHistory()}${resources()}`;
 stage.innerHTML=`<div class="rewards stack">${heading}${['off','invite'].includes(earnings)?intro:results}${terms}</div>`;
}
actions.join=()=>popup('Участвовать в программе?',`<div class="stack"><p>Подтвердите участие, чтобы получить персональную ссылку, промокод и QR-код.</p>${btn('Подтвердить участие','confirm','primary')}</div>`);
actions.confirm=b=>busy(b,()=>{simulateEarnings('joined');Owner.save();render()});
actions.payout=()=>{
 const available=amount('available');
 if(!available)return;
 const d=popup('Получить выплату',`<form class="stack"><strong class="total">${money(available)}</strong>
 ${field('ФИО получателя','person',state.name,'text','required maxlength="100"')+field('Номер телефона','phone',state.phone,'tel','required maxlength="22"')}
 <fieldset><legend>Способ получения</legend>
 <label class="radio"><input type="radio" name="method" value="bank" checked> На карту</label>
 <label class="radio"><input type="radio" name="method" value="phone"> На баланс телефона</label></fieldset>
 <div class="bank">${field('В какой банк перевести деньги?','bank','','text','required maxlength="100"')}<small>Укажите номер телефона, привязанный к этому банку</small></div>
 <small>Демонстрация. Используйте вымышленные данные. Деньги не переводятся.</small>
 <button class="primary">Отправить заявку</button></form>`);
 const form=$('form',d),fields=form.elements;
 form.onchange=()=>{
  const bank=fields.method.value==='bank';
  $('.bank',d).hidden=!bank;fields.bank.disabled=!bank;
 };
 form.onsubmit=e=>{
  e.preventDefault();
  for(const [el,error] of [[fields.person,'Укажите ФИО получателя'],[fields.phone,'Проверьте номер телефона'],[fields.bank,'Укажите банк']]){
   const invalid=el===fields.phone?!phoneValid(el.value):!el.value.trim();
   if(el.disabled||!invalid)continue;
   el.setAttribute('aria-invalid','true');
   el.oninput=()=>el.removeAttribute('aria-invalid');
   el.focus();toast(error);return;
  }
  busy($('button.primary',form),()=>{
   if(!d.open||available!==amount('available'))return;
   for(const sale of state.sales)if(sale.status==='available')sale.status='waiting';
   state.earnings='waiting';Owner.save();render();
   popup('Заявка на выплату принята',`<div class="stack"><strong class="total">${money(available)}</strong><p>Демонстрация · Ожидает выплаты</p>${btn('Закрыть','close','primary')}</div>`);
  });
 };
};
actions.transfer=()=>{
 const value=amount('waiting');
 if(!value)return;
 state.sales.forEach(s=>{if(s.status==='waiting')s.status='paid'});
 state.transfers.push({date:25,amount:value});state.earnings='paid';Owner.save();
 $('dialog[open]').close();go('referral');
};
async function copyText(text){
 try{await navigator.clipboard.writeText(text);toast('Скопировано')}
 catch{popup('Скопируйте текст',`<textarea readonly>${esc(text)}</textarea>`).querySelector('textarea').select()}
}
actions.copyLink=()=>copyText(referralLink);
actions.copyPromo=()=>copyText(promo);
function download(file){
 const url=URL.createObjectURL(file),a=document.createElement('a');
 a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
}
async function share(text,file){
 const files=file&&navigator.canShare?.({files:[file]})?[file]:null;
 if(navigator.share&&(files||text)){
  try{await navigator.share({title:'WEISAN',text,...files?{files}:{}});return}
  catch(e){if(e.name==='AbortError')return}
 }
 if(file)download(file);
 if(text)await copyText(text);
}
async function graphic(kind){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const isCert=kind==='certificate',isQr=kind==='qr';
 canvas.width=isQr?658:1400;canvas.height=isQr?658:900;
 async function draw(src,x,y,width){
  const img=new Image();img.src=src;await img.decode();
  ctx.drawImage(img,x,y,width,width*img.naturalHeight/img.naturalWidth);
 }
 if(isQr)await draw(qr,0,0,658);
 else{
  await document.fonts.ready;
  ctx.fillStyle='#0e1e33';ctx.fillRect(0,0,1400,900);
  ctx.strokeStyle='#1084d1';ctx.lineWidth=3;ctx.strokeRect(32,32,1336,836);
  await draw('media/weisan-white.png',104,94,245);
  ctx.fillStyle='#1084d1';ctx.fillRect(104,250,130,7);
  function line(text,y,size,color='#fff'){
   ctx.fillStyle=color;ctx.font=`600 ${size}px Montserrat, sans-serif`;ctx.fillText(text,104,y,isCert?1170:790);
  }
  if(isCert){
   line('СЕРТИФИКАТ УЧАСТНИКА',352,39,'#9bd5ff');
   line(state.name,494,74);line('Мастер WEISAN',595,46);
   line((state.live.city||state.draft.city)+'   ·   25 декабря 2026',771,32,'#d7e5f4');
  }else{
   line('Станки WEISAN',417,74);line('Промокод',580,37,'#9bd5ff');line(promo,695,73);
   await draw(qr,900,326,376);
  }
 }
 return new Promise(resolve=>canvas.toBlob(blob=>resolve(new File([blob],'WEISAN-'+kind+'.png',{type:'image/png'}))));
}
async function certificate(){
 const file=await graphic('certificate'),url=URL.createObjectURL(file);
 const d=popup('Сертификат участника',`<img class="cert" src="${url}" alt="Именной сертификат участника WEISAN"><div class="actions">${btn('Скачать','certFile','primary','Download')}${btn('Поделиться','certShare','secondary','Share2')}</div>`,'certificate');
 actions.certFile=()=>download(file);actions.certShare=()=>share('',file);
 d.addEventListener('close',()=>URL.revokeObjectURL(url));
}
actions.sharePromo=async()=>share(shareText(),await graphic('qr'));
actions.downloadCard=async()=>download(await graphic('card'));
materials.forEach(([,url],i)=>actions['share'+i]=async()=>i===3?share(shareText(),await graphic('card')):share(new URL(url,location.href).href));
