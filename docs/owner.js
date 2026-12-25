'use strict';
// Общие данные демонстрации. Профиль и фотографии живут только в текущей вкладке.
const Owner = (() => {
const types = ['Токарные','Фрезерные','Ленточнопильные'];
const groups = [['210','250','280','360'],['BF13','BF20','BF28','BF32'],['GFW']];
const models = {
  '210':['RC210H800D MAX','WM210H400','RC210F400','RC210H600','RC210F600','RC210H400D MAX'],
  '250':['RC250H550'], '280':['RC280H660D MAX'], '360':['WX360K1000 MAX'],
  BF13:['BF13'], BF20:['BF20M'], BF28:['BF28ML'], BF32:['BF32ML'], GFW:['GFW5012']
};

const key='weisan.demo.25', club='weisan.participation.25';
const standard = () => ({
 country:'Россия',region:'Республика Татарстан',city:'Казань',
 machines:['WM210H400'], drive:true, orders:true, works:['Токарные'],
 materials:['Сталь','Латунь и бронза'], parts:['Втулки','Валы'],
 description:'Работаю с латунью и сталью. Точу втулки и валы по чертежам, могу показать станок в работе.',
 portrait:'', photos:[], max:'', tg:'', vk:''
});
const conversations=()=>[
 {name:'Андрей П.',topic:'Тест-драйв · WM210H400',unread:1,time:'14:32',items:[{text:'Здравствуйте! Можно посмотреть станок в работе в субботу?',time:'14:32'}]},
 {name:'Михаил К.',topic:'Заказ детали · Токарные работы',unread:1,time:'11:05',items:[{text:'Добрый день! Нужны четыре втулки из латуни. Куда отправить чертёж?',time:'11:05'}]}
];
const initial=()=>({
 name:'Александр Волков', phone:'+7 000 000-00-00', email:'master@example.com',
 alerts:[true,false,true,true], draft:standard(), status:'draft', review:'', live:null,
 chats:conversations(), earnings:'off', sales:[], transfers:[]
});
let data=initial();
// При одобрении на карту переходит только отправленная версия.
// В готовом примере добавляем фото, если мастер ещё не отправлял форму.
function approve(){
 const w=data.pending||data.draft;
 if(!data.pending&&!w.portrait)w.portrait='media/owners/master_51.jpg';
 if(!data.pending&&!w.photos.length)w.photos=['media/part4.jpg','media/part2.jpg'];
 data.live=structuredClone(w);data.pending=null;
 data.status='published'; data.review='';
 if(data.earnings==='off')data.earnings='invite';
}
function restore(){
 const raw=sessionStorage.getItem(key);
 data=raw?JSON.parse(raw):initial();
 if(data.images){
  for(const w of [data.live,data.draft,data.pending].filter(Boolean)){
   w.portrait=data.images[w.portrait]||'';
   w.photos=w.photos.map(i=>data.images[i]);
  }
  data.rejected=data.images[data.rejected]||'';
  delete data.images;
 }
 if(!raw&&localStorage.getItem(club)){
  approve();Object.assign(data,JSON.parse(localStorage.getItem(club)));
 }
 return data;
}
restore();
function save(){
 try{
  // Одинаковые фото в черновике и опубликованной версии записываем один раз.
  const store={...data,images:[]};
  const imageId=src=>{
   if(!src)return -1;
   const index=store.images.indexOf(src);
   return index<0?store.images.push(src)-1:index;
  };
  for(const k of ['draft','live','pending']){
   const w=data[k];
   if(w)store[k]={...w,portrait:imageId(w.portrait),photos:w.photos.map(imageId)};
  }
  store.rejected=imageId(data.rejected);
  sessionStorage.setItem(key,JSON.stringify(store));
  const {earnings,sales,transfers}=data;
  if(!['invite','off'].includes(earnings))localStorage.setItem(club,JSON.stringify({earnings,sales,transfers}));
  else localStorage.removeItem(club);
 }catch{
  window.dispatchEvent(new Event('storage-full'));return false;
 }
 window.dispatchEvent(new Event('owner-change'));return true;
}
const active=()=>!!sessionStorage.getItem('weisan.local.v1');
function login(info){
 if(info){
  data=initial();data.chats=[];
  Object.assign(data,{name:info.name,phone:info.phone,email:info.email});
  Object.assign(data.draft,info.location,{city:info.city,machines:[],description:'',drive:false,orders:false,works:[],parts:[],materials:[]});
 }
 sessionStorage.setItem('weisan.local.v1',JSON.stringify({name:data.name,messages:{}}));save();
}
function logout(){
 sessionStorage.removeItem(key);sessionStorage.removeItem('weisan.local.v1');
 location.href='./';
}
const unread=()=>data.chats.reduce((n,c)=>n+c.unread,0);
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fullName=()=>data.name.split(/\s+/)[0];
const initials=name=>name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase();
const details=(w,k)=>w[k].map(v=>v==='Другое'?w[k+'Other']:v).filter(Boolean).join(', ');
const publicName=()=>fullName()+(data.name.split(' ')[1]?' '+data.name.split(' ')[1][0]+'.':'');
function publicCard(w,preview=false){
 const attrs=preview?'data-action="preview"':'data-owner="9001"';
 const pics=w.photos.length?w.photos:w.portrait?[w.portrait]:[];
 return `<article class="master owner-card">
  <button type="button" class="who" ${attrs}>
   <span class="owner-round">${w.portrait?`<img src="${esc(w.portrait)}" alt="">`:esc(initials(data.name))}</span>
   <span><strong>${esc(publicName())}</strong><small>${esc(w.city||'Населённый пункт')}</small></span><span aria-hidden="true">↗</span>
  </button>
  ${pics.length?`<span class="collage">${pics.slice(0,2).map(p=>`<img src="${esc(p)}" alt="Мастерская и работы">`).join('')}</span>`:'<div class="blank-photo">Здесь появятся фотографии</div>'}
  <div class="info"><div class="owner-tags">${[w.drive?'Тест-драйв':'',...w.orders?w.works:[]].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
  <strong class="equipment">WEISAN ${esc(w.machines.join(' · '))}</strong><p>${esc(w.description)}</p></div>
  <button type="button" class="open-profile" ${attrs}>Посмотреть мастерскую</button>
 </article>`;
}
return {types,groups,models,restore,save,get data(){return data},approve,login,logout,active,unread,esc,initials,fullName,publicName,publicCard,details,standard,conversations};
})();
