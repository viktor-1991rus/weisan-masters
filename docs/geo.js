'use strict';
// Names are searched locally. Only static country files are requested, never user input.
const locationsDB=(()=>{
 const countries={Россия:'RU',Беларусь:'BY',Казахстан:'KZ',Узбекистан:'UZ'};
 const catalogs=new Map(),pending=new Map();
 const normalize=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function add(code,regions){
  catalogs.set(code,regions);
 }
 function load(code){
  if(catalogs.has(code))return Promise.resolve();
  if(pending.has(code))return pending.get(code);
  const task=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='geo/'+code+'.js?v=2';
   script.onload=()=>catalogs.has(code)?resolve():reject();
   script.onerror=()=>reject();
   document.head.append(script);
  }).finally(()=>pending.delete(code));
  pending.set(code,task);
  return task;
 }
 const lists=new Map();
 function entries(code,region){
  const key=code+region;
  if(!lists.has(key)){
   const items=[];
   for(const [area,names] of Object.entries(catalogs.get(code)[region])){
    for(const [text,lat,lon,basis] of names)items.push({text,key:normalize(text),area,region,lat,lon,basis});
   }
   lists.set(key,items);
  }
  return lists.get(key);
 }
 function search(query,country,region){
  const codes=country?[countries[country]]:Object.values(countries);
  if(!codes.every(c=>catalogs.has(c)))return Promise.all(codes.map(load)).then(()=>search(query,country,region));
  const exact=[],prefix=[],inside=[];
  for(const code of codes){
   for(const r of region?[region]:regionNames[code]){
    for(const item of entries(code,r)){
     if(!query||item.key===query)exact.push(item);
     else if(item.key.startsWith(query))prefix.push(item);
     else if(item.key.includes(query))inside.push(item);
    }
   }
  }
  if(!country&&query)exact.sort((a,b)=>Number(b.area==="город"||b.text===b.region)-Number(a.area==="город"||a.text===a.region));
  return exact.concat(prefix,inside);
 }
 return {countries,add,load,normalize,search};
})();
