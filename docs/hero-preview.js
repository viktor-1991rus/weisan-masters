function setupHero(copy){
 const symbols={
  lathe:'<path d="M2 25h28v3H2zM4 25V9h7v16m-7-12h7m0 1h3v7h-3m13 4v-9h5v9M5 6h5M7.5 6v3M14 16h10v3H14zM17 7h8m-3-3 3 3-3 3m-5 15v-3h4v3"/>',
  mill:'<path d="M4 25h24v3H4zM6 25V5h7v20m0-18h12v6H13m5 0v3h4v-3M11 21h17v4H11zM20 16v3m-4-1h-2m10 0h2M8 9h3m-3 4h3"/>',
  turn:'<path d="M3 5h5v22H3zM8 10h10v2h9v8h-9v2H8m10-10v8M4 8h3m-3 16h3M11 16h17m-6 7 6 5v-6h-6zM25 5h-9l3-3m-3 3 3 3"/>',
  sleeve:'<ellipse cx="11" cy="19" rx="8" ry="9"/><ellipse cx="11" cy="19" rx="4" ry="5"/><path d="m6 12 10-7c7-5 17 7 11 14L16 26"/>'
 };
 const specs={
  drive:[['lathe','Токарный','WM210F400'],['mill','Фрезерный','BF28']],
  order:[['turn','Обработка','Точение'],['sleeve','Деталь','Латунная втулка']]
 };
 // Обе надписи занимают общую ячейку, поэтому вёрстка учитывает более длинную.
 for(const [selector,key] of [['#main-title','title'],['#subtitle','sub'],['.intro .primary span','cta']]){
  const cell=document.querySelector(selector);
  cell.classList.add('mode-copy');
  for(const mode of ['drive','order']){
   const item=document.createElement('span');
   item.className=mode+'-copy';
   item.textContent=copy[mode][key];
   cell.append(item);
  }
 }
 const legend=document.querySelector('.photo-specs');
 for(const mode of ['drive','order']){
  const row=document.createElement('div');
  row.className='spec-row '+mode+'-copy';
  row.innerHTML=specs[mode].map(([symbol,label,value])=>
   `<span class="spec"><svg viewBox="0 0 32 32" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[symbol]}</svg>
    <span><small>${label}</small><strong>${value}</strong></span></span>`).join('');
  legend.append(row);
 }
}
