'use strict';
// Неразрывные пробелы только в отображаемом тексте. Данные и значения полей не меняются.
(()=>{
 const forward=new Set('а в во и к ко о об обо с со у я не ни по на под подо от ото до за для из из-за из-под перед без над про при но да то или либо что как чтобы если когда хотя чем также пока между через после кроме потому поскольку лишь даже зато ведь передо вместо включая среди около ради будто чтоб согласно путём г. д. кв. ип'.split(' '));
 const backward=/ +(?=(?:же|ли|бы|ль|ж|б)(?:[\s.,!?;:»)]|$)|[—–](?:\s|$))/giu;
 const unit=/(\d) +(?=(?:₽|%|мм|см|МБ|кг|шт\.)(?:[\s.,!?;:»)]|$))/giu;
 const skip='script,style,svg,template,textarea,select,option,[role=listbox],[contenteditable],.thread,.attachment,.avatar,.wm-layer';
 function bind(node){
  const text=node.data;
  if(!text.includes(' ')||!/[а-яё₽%]/i.test(text)||node.parentElement?.closest(skip))return;
  const result=text.replace(/([а-яё.-]+) +/giu,(match,word)=>
   forward.has(word.toLowerCase())?word+'\u00a0':match
  ).replace(backward,'\u00a0').replace(unit,'$1\u00a0');
  if(text!==result)node.data=result;
 }
 function typeset(node){
  if(node.nodeType===Node.TEXT_NODE)return bind(node);
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches(skip))return;
  const texts=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  while(texts.nextNode())bind(texts.currentNode);
 }
 typeset(document.body);
 // Результаты фильтра, модальные окна и шаги форм создаются после загрузки.
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)typeset(node);
 }).observe(document.body,{subtree:true,childList:true});
})();
