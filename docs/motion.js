'use strict';
const uiMotion=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const glide='cubic-bezier(.22,.75,.22,1)';
 const active=new WeakMap();
 function play(el,frames,duration,delay=0){
  if(!el||reduce.matches||!el.animate)return;
  active.get(el)?.cancel();
  active.set(el,el.animate(frames,{duration,delay,easing:glide,fill:'backwards'}));
 }
 function reveal(el,delay=0){
  play(el,[{opacity:.26,filter:'blur(3px)',translate:'0 4px'},{opacity:1,filter:'blur(0px)',translate:'0 0'}],240,delay);
 }
 // Measure the rendered size, including a partially completed previous step.
 function resize(el,update){
  if(reduce.matches||!el.animate)return update();
  const from={width:el.offsetWidth+'px',height:el.offsetHeight+'px'};
  active.get(el)?.cancel();
  update();
  const to={width:el.offsetWidth+'px',height:el.offsetHeight+'px'};
  if(from.width!==to.width||from.height!==to.height)play(el,[from,to],290);
 }
 function dismiss(panel){
  if(reduce.matches||!panel.getAnimations)return panel.remove();
  // Native close restores focus immediately. Only retain the outgoing visual layer.
  const exit=panel.getAnimations().find(a=>a.transitionProperty==='opacity');
  const remove=()=>{if(!panel.open)panel.remove()};
  if(exit)exit.finished.then(remove,remove);
  else remove();
 }
 function cards(nodes){
  if(reduce.matches)return;
  let i=0;
  for(const node of nodes){
   const rect=node.getBoundingClientRect();
   if(rect.bottom>0&&rect.top<innerHeight)reveal(node,Math.min(i++,4)*32);
  }
 }
 document.addEventListener('change',event=>{
  const field=event.target;
  if(field.matches('select'))play(field,[{opacity:.5,filter:'blur(2px)'},{opacity:1,filter:'blur(0px)'}],200);
 });
 return {reveal,resize,dismiss,cards};
})();
