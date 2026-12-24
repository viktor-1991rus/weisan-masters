'use strict';
// Данные прототипа живут только в открытой странице.
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const paths = {
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  machine:'M2 17h20v3H2zM3 17V6h6v11M9 8h2v5H9m2-2.5h5m5 6V9h-4v5h4M6 9v1m7 4v3m-1-3h3',
  chat:'M6 3h12q3 0 3 3v10q0 3-3 3H9l-6 3V6q0-3 3-3ZM8 9h8M8 13h5',
  down:'M6 9l6 6 6-6',
  gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 9 5-2 10 4l2 4c11 1 7-10 2-4z',
  edit:'M4 16 16.5 3.5a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4M13 21h8',
  phone:'M5 3h3l2 5-3 3q2 4 6 6l3-3 5 2v3q0 2-3 2C10 21 3 14 3 6q0-3 2-3Z',
  email:'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM3 6l9 7 9-7',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
  arrow:'M3 12h17M13 5l7 7-7 7', x:'M6 6l12 12M6 18 18 6',
  check:'M5 12l5 5L19 7', plus:'M4 12h16M12 4v16',
  calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M8 15h2',
  link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  card:'M2 5h20v14H2zM2 10h20M6 15h4',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  clip:'M20 10 10 20A5.66 5.66 0 1 1 2 12l10-10a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',
  send:'M22 2 2 10l9 3 3 9zM11 13 22 2'
};
const svg = key => '<svg data-svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
all('[data-i]').forEach(i => i.innerHTML = svg(i.dataset.i));
const initials = name => name.split(/\s+/).slice(0,2).map(s => s[0]).join('').toUpperCase();

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const glide = 'cubic-bezier(.22,.74,.18,1)';
const travel = 'cubic-bezier(.42,0,.16,1)';
const motionAllowed = () => !reducedMotion.matches && !document.hidden && !!Element.prototype.animate;
const effects = new Set();
const headingLead = 50;

function play(node, frames, duration, delay = 0, easing = glide) {
  if (!node || !motionAllowed()) return;
  const animation = node.animate(frames, {duration, delay, easing, fill:'backwards'});
  effects.add(animation);
  animation.onfinish = animation.oncancel = () => effects.delete(animation);
  return animation;
}
function enter(node, start, duration, delay = 0) {
  return play(node, {opacity:[0,1], transform:[start,'none']}, duration, delay);
}
function trace(path, delay) {
  const size = path.getTotalLength();
  play(path, {strokeDasharray:[size,size], strokeDashoffset:[size,0]}, 320, delay, travel);
}
function meter(scope, delay) {
  const bar = scope.querySelector('progress');
  play(bar, {clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']}, 570, delay, travel);
  enter(scope.querySelector('.ratio'), 'translateY(5px)', 375, delay + 130);
}

// Чертёж разворачивается отдельно от кабинета. Его можно пропустить
// сразу же, без ожидания завершения вращения или блокировки меню.
let endArrival;
function arrival(page) {
  const scene = $('.arrival');
  if (!scene) return 0;
  if (!motionAllowed() || page.id !== 'account' || location.hash) {
    scene.remove();
    return 0;
  }
  play($('.drawing'), {opacity:[0,1], transform:['scale(.91)','scale(1)']}, 445);
  play($('.chuck'), {transform:['rotate(-120deg)','rotate(0deg)']}, 970, 0, 'cubic-bezier(.35,.03,.13,1)');
  all('.chuck g use').forEach(jaw =>
    play(jaw, {transform:['translateY(-12px)','translateY(0px)']}, 540, 255, travel));
  play($('.scribe'), {strokeDashoffset:[55,0]}, 815, 65, travel);
  play($('.drawing img'), {opacity:[0,1]}, 370, 240);
  const out = play(scene, {opacity:[1,0]}, 260, 1000, 'ease-in-out');
  out.effect.updateTiming({fill:'forwards'});
  const events = new AbortController();
  endArrival = () => {
    events.abort();
    scene.remove();
    endArrival = null;
  };
  out.addEventListener('finish', endArrival);
  for (const event of ['pointerdown','keydown','scroll','resize','pagehide']) {
    window.addEventListener(event, stopMotion, {signal:events.signal, passive:true});
  }
  return 1110;
}

function accountMotion(t) {
  enter($('.workshop-cover'), 'scale(.984)', 360, t);
  enter($('.stage'), 'translateX(-9px)', 330, t + 90);
  meter($('.completion'), t + 90);
  enter($('.cover-bar .action'), 'translateX(12px)', 410, t + 140);
  enter($('.personal'), 'translateX(12px)', 410, t + 40);
  all('.profile-info>div').forEach((row,i) => {
    const at = t + 90 + 47*i;
    enter(row.querySelector('svg'), 'scale(.65)', 420, at);
    enter(row.querySelector('dd'), 'translateY(6px)', 360, at + 35);
  });
  enter($('.alerts'), 'translateY(12px)', 390, t + 70);
  all('.alerts .setting').forEach((row,i) => {
    enter(row.firstElementChild, 'translateX(-9px)', 355, t + 120 + 65*i);
    enter(row.lastElementChild, 'translateX(9px)', 375, t + 150 + 65*i);
  });
}

function checks(t) {
  if (!$('#criteria').offsetWidth) return;
  all('#criteria .done path').forEach((path,i) => trace(path, t + 55*i));
}
function chips(container, t) {
  // Движение идёт по строкам даже при переносе моделей на телефоне.
  const rows = new Set();
  for (const button of container.children) {
    rows.add(button.offsetTop);
    enter(button, 'translateY(7px)', 330, t + Math.min(rows.size,5)*32);
  }
}
function formGroup(group, t) {
  if (group.matches('.chips')) chips(group,t);
  else if (group.matches('.gallery')) {
    [...group.children].forEach((tile,i) => enter(tile,'scale(.9)',410,t + 55*i));
  } else {
    [...group.children].forEach((label,i) => enter(label,'translateY(9px)',370,t + 45*i));
  }
}
// Нижние поля и галерея появляются один раз при попадании в окно.
const belowFold = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting || !target.offsetWidth) continue;
    belowFold.unobserve(target);
    if (!target.matches(':focus-within')) formGroup(target,0);
  }
});
function workshopMotion(t) {
  if (!$('#editor').hidden) {
    enter($('.score'), 'translateX(10px)', 380, t);
    meter($('.score'),t + 30);
    checks(t + 170);
    enter($('#application'), 'translateY(5px)', 285, t);
    all('#application :is(.pair, .chips, .channels, .gallery)').forEach(group => {
      if (!group.offsetWidth) return;
      if (group.getBoundingClientRect().top < innerHeight) formGroup(group,t + 55);
      else belowFold.observe(group);
    });
  } else {
    enter($('.sent'), 'scale(.99)', 315, t);
    enter($('.sent i'), 'scale(.75)', 370, t);
    trace($('.sent path'),t + 115);
    enter($('.sent h2'), 'translateY(8px)', 365, t + 120);
    enter($('.sent p'), 'translateY(6px)', 365, t + 165);
  }
}
function referralMotion(t) {
  enter($('.benefits'), 'translateY(-5px)', 310, t);
  all('.benefits>div').forEach((row,i) => {
    const at = t + 45 + 60*i;
    enter(row.querySelector('i'), 'scale(.78)', 355, at);
    enter(row.querySelector('h3'), 'translateX(-9px)', 350, at + 20);
    enter(row.querySelector('p'), 'translateY(5px)', 355, at + 65);
  });
  enter($('.feature'), 'translateY(10px)', 370, t);
  play($('.photo'), {transform:['scale(1.055)','scale(1)']}, 740, t);
  play($('.ticks'), {clipPath:['inset(0 100% 0 0)','inset(0)']}, 510, t+100, travel);
  enter($('.feature-body p'), 'translateY(9px)', 420, t+90);
}
function threadListMotion(t) {
  enter($('.search'), 'translateY(-7px)', 330, t);
  all('#threads button').forEach((thread,i) => {
    enter(thread.querySelector('.initial'), 'scale(.75)', 350, t + 52*i);
    enter(thread.querySelector('span'), 'translateX(-10px)', 355, t + 35 + 52*i);
  });
}
function chatMotion(t) {
  if ($('#chat').hidden) {
    trace($('#empty-chat path'), t + 90);
    return;
  }
  enter($('.chat-title strong'), 'translateX(-6px)', 275, t);
  all('#history p').slice(-5).forEach((message,i) => {
    const x = message.classList.contains('own') ? 12 : -12;
    enter(message, 'translate('+x+'px,5px)', 330, t + 37*i);
  });
  enter($('#compose'), 'translateY(9px)', 365, t + 65);
}
function animateSection(page, t) {
  if (!motionAllowed()) return;
  enter(page.querySelector('h1'), 'translateY(6px)', 310, Math.max(0,t - headingLead));
  switch (page.id) {
    case 'account': accountMotion(t); break;
    case 'workshop': workshopMotion(t); break;
    case 'referral': referralMotion(t); break;
    case 'messages':
      enter($('.mess'), 'scale(.99)', 345, t);
      threadListMotion(t + 45);
      chatMotion(t + 70);
  }
}

// Меню и навигация
function toggleMenu(open) {
  $('#dropdown').hidden = !open;
  $('#user-menu').setAttribute('aria-expanded',String(open));
}
$('#user-menu').onclick = () => toggleMenu($('#dropdown').hidden);
document.addEventListener('click', e => {
  if (!e.target.closest('#user-menu')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#dropdown').hidden) {
    toggleMenu(false);
    $('#user-menu').focus();
  }
});
$('#exit').onclick = () => {
  if (confirm('Выйти из демоверсии? Изменения в кабинете будут сброшены.')) location.replace('index.html');
};
// Ссылки разделов меняют адрес без встроенной прокрутки к якорю.
const pages = all('.page');
const tabs = all('.tabs a');
const marker = $('.tab-marker');
function placeMarker(tab, move) {
  const from = marker.getBoundingClientRect();
  marker.getAnimations?.().forEach(animation => animation.cancel());
  const nav = $('.tabs').getBoundingClientRect();
  const to = tab.getBoundingClientRect();
  Object.assign(marker.style, {
    left:to.x - nav.x + 'px', top:to.y - nav.y + 'px',
    width:to.width + 'px', height:to.height + 'px'
  });
  if (!move || !motionAllowed()) return;
  const dx = from.x - to.x + (from.width - to.width)/2;
  const dy = from.y - to.y + (from.height - to.height)/2;
  const stretch = Math.abs(dx) > Math.abs(dy) ? ' scaleX(1.45)' : ' scaleY(1.45)';
  marker.animate([
    {transform:`translate(${dx}px,${dy}px)`},
    {transform:`translate(${dx/2}px,${dy/2}px)` + stretch, offset:.5},
    {transform:'none'}
  ], {duration:420, easing:travel});
}

// На время затухания отключаем только прежние блоки. Новая форма доступна сразу.
let endExit;
function leaveSection(page) {
  if (!motionAllowed() || window.scrollY) return 0;
  const rect = page.getBoundingClientRect();
  page.inert = true;
  page.classList.add('leaving');
  Object.assign(page.style, {top:rect.top+'px', left:rect.left+'px', width:rect.width+'px'});
  const blocks = page.querySelectorAll('h1, .workshop-cover, .paper, #application, .benefits, .feature');
  // Заголовок сменяется первым. Текст двух разделов не накладывается.
  const duration = 120;
  const outgoing = [];
  for (const block of blocks) {
    if (!block.offsetWidth) continue;
    outgoing.push(block.animate({opacity:[1,0]}, {
      duration:block.matches('h1') ? duration - headingLead : duration, easing:'ease-out', fill:'forwards'
    }));
  }
  endExit = () => {
    page.hidden = true;
    outgoing.forEach(animation => animation.cancel());
    page.inert = false;
    page.classList.remove('leaving');
    page.style.top = page.style.left = page.style.width = '';
    endExit = null;
  };
  outgoing.at(-1).onfinish = endExit;
  return duration;
}
function stopMotion() {
  endArrival?.();
  endExit?.();
  belowFold.disconnect();
  effects.forEach(animation => animation.cancel());
  effects.clear();
}
window.addEventListener('resize', () => endExit?.());
window.addEventListener('scroll', () => endExit?.(), {passive:true});
reducedMotion.addEventListener('change', () => {
  stopMotion();
  placeMarker($('.tabs [aria-current]'),false);
});

history.scrollRestoration = 'manual';
function showPage() {
  const page = pages.find(el => el.id === location.hash.slice(1)) || $('#account');
  const tab = tabs.find(a => a.hash === '#'+page.id);
  if (tab.hasAttribute('aria-current')) return;
  const previous = $('.tabs [aria-current]');
  // При быстрых кликах не дорисовываем пропущенный раздел между двумя кадрами.
  const interrupted = previous && $(previous.hash+' h1').getAnimations?.().length;
  stopMotion();
  const delay = interrupted ? 0 : previous ? leaveSection($(previous.hash)) : arrival(page);
  pages.forEach(el => el.hidden = el !== page && !el.inert);
  tabs.forEach(a => a.removeAttribute('aria-current'));
  tab.setAttribute('aria-current','page');
  document.title = tab.querySelector('span').textContent+' — Личный кабинет WEISAN';
  if (window.scrollY) window.scrollTo(0,0);
  placeMarker(tab, previous);
  animateSection(page, delay);
  if (page.id === 'messages') scrollChat();
}
window.addEventListener('hashchange', showPage);
all('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (location.hash === a.hash) return;
  history.pushState(null, '', a.hash);
  showPage();
}));
$('#points').onclick = function(){
  this.setAttribute('aria-expanded',String(this.getAttribute('aria-expanded') !== 'true'));
  checks(40);
};
function showDialog(dialog) {
  // При блокировке прокрутки сохраняем только фактическую ширину полосы.
  const root = document.documentElement;
  root.style.setProperty('--scrollbar', (window.innerWidth - root.clientWidth) + 'px');
  dialog.showModal();
}
all('[data-close]').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
all('[data-doc]').forEach(btn => btn.onclick = () => {
  const doc = $('#'+btn.dataset.doc);
  $('#doc-title').textContent = doc.dataset.title;
  $('#terms-body').replaceChildren(doc.content.cloneNode(true));
  showDialog($('#document'));
  $('#document').scrollTop = 0;
});

// Личные данные
const profile = {realname:'Александр Волков', phone:'+7 000 123-45-67', email:'a.volkov@example.com'};
function renderProfile(){
  for (const [field,value] of Object.entries(profile)) $('#'+field).textContent = value;
  $('#shortname').textContent = profile.realname.split(' ')[0];
  $('#avatar').textContent = initials(profile.realname);
}
renderProfile();
const details = $('#details');
$('#edit').onclick = () => {
  for (const [field,value] of Object.entries(profile)) details.elements[field].value = value;
  details.elements.phone.setCustomValidity('');
  showDialog($('#modify'));
};
details.elements.phone.oninput = function(){ this.setCustomValidity(''); };
details.onsubmit = e => {
  e.preventDefault();
  const phone = details.elements.phone;
  if (!/^\+?[\d\s()\-]+$/.test(phone.value.trim()) || !/^\d{10,15}$/.test(phone.value.replace(/\D/g,''))) {
    phone.setCustomValidity('Укажите от 10 до 15 цифр с кодом страны.');
    phone.reportValidity();
    return;
  }
  for (const field of Object.keys(profile)) profile[field] = details.elements[field].value.trim();
  renderProfile();
  $('#modify').close();
  all('.profile-info dd').forEach((value,i) => enter(value,'translateY(4px)',275,35*i));
};

// Анкета
function choices(id, names, active) {
  for (const name of names) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = name;
    btn.setAttribute('aria-pressed',String(active.includes(name)));
    btn.onclick = () => {
      btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed') !== 'true'));
      play(btn, {transform:['scale(.96)','scale(1)']}, 260);
      updateScore();
    };
    $(id).append(btn);
  }
}
choices('#models',['RC210H800D MAX','WM210H400','RC210F400','RC210H600','RC210F600','RC210H400D MAX','RC250H550','RC280H660D MAX','WX360K1000 MAX','BF13','BF20M','BF28ML','BF32ML','GFW5012'],['WM210H400']);
choices('#services',['Токарные работы','Фрезерные работы','Распил металла'],['Токарные работы']);
const photos = {portrait:[], extra:['media/part1.jpg','media/part2.jpg']};
function renderPhotos(id) {
  const list = photos[id], max = id === 'portrait' ? 1 : 5;
  const container = $('#'+id);
  const positions = new Map([...container.children].map(node =>
    [node.querySelector('img')?.src || 'add',node.getBoundingClientRect()]));
  container.replaceChildren();
  function release(url) { if (url.startsWith('blob:')) URL.revokeObjectURL(url); }
  function choose(replaceIndex) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png';
    input.multiple = max > 1 && replaceIndex == null;
    input.onchange = async () => {
      const error = $('#photo-error');
      error.textContent = '';
      const files = Array.from(input.files);
      if (!files.length) return;
      if (files.some(f => !['image/jpeg','image/png'].includes(f.type) || f.size > 10485760)) {
        error.textContent = 'Выберите JPEG или PNG до 10 МБ на файл.';
        return;
      }
      const urls = files.map(file => URL.createObjectURL(file));
      try {
        await Promise.all(urls.map(url => { const img = new Image(); img.src=url; return img.decode(); }));
        if (replaceIndex == null && list.length + urls.length > max) throw Error('limit');
        if (replaceIndex == null) list.push(...urls);
        else release(list.splice(replaceIndex,1,urls[0])[0]);
        renderPhotos(id);
        updateScore();
      } catch (err) {
        urls.forEach(release);
        error.textContent = err.message === 'limit' ? 'Можно добавить до пяти дополнительных фотографий.' : 'Не удалось прочитать изображение.';
      }
    };
    input.click();
  }
  list.forEach((url,index) => {
    const box = document.createElement('div');
    box.innerHTML = '<img alt="Заменить фото" title="Заменить фото" tabindex="0" role="button"><button type="button" aria-label="Удалить фото">'+svg('x')+'</button>';
    const img = box.firstChild;
    img.src = url;
    img.onclick = () => choose(index);
    img.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); img.click(); } };
    box.lastChild.onclick = () => {
      release(list.splice(index,1)[0]);
      $('#photo-error').textContent = '';
      renderPhotos(id);
      updateScore();
    };
    container.append(box);
  });
  if (list.length < max) {
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'add-photo';
    add.setAttribute('aria-label',max === 1 ? 'Добавить фото со станком' : 'Добавить фотографии');
    add.innerHTML = svg('plus');
    add.onclick = () => choose();
    container.append(add);
  }
  if (!positions.size || !motionAllowed()) return;
  for (const node of container.children) {
    const before = positions.get(node.querySelector('img')?.src || 'add');
    if (!before) enter(node,'scale(.86)',370);
    else {
      const now = node.getBoundingClientRect();
      const dx = before.x - now.x, dy = before.y - now.y;
      if (dx || dy) play(node, {transform:[`translate(${dx}px,${dy}px)`,'none']},340);
    }
  }
}
renderPhotos('portrait');
renderPhotos('extra');
const selected = id => $(id+' [aria-pressed=true]');
function updateScore() {
  $('#services').hidden = !$('#orders').checked;
  if (selected('#models')) $('#model-error').textContent = '';
  if (!$('#orders').checked || selected('#services')) $('#service-error').textContent = '';
  $('#counter').textContent = $('#story').value.length+' / 800';
  const items = [
    ['Адрес',10,$('#address').value.trim()],
    ['Модель станка',10,selected('#models')],
    ['Способы связи',15,all('.channels input').some(input => input.value.trim())],
    ['Готовность к заказам',10,$('#orders').checked && selected('#services')],
    ['Фото со станком',20,photos.portrait.length],
    ['Дополнительные фото',20,photos.extra.length],
    ['О себе',15,$('#story').value.trim()]
  ];
  const score = items.reduce((sum,[,points,done]) => sum + (done ? points : 0),0);
  const criteria = $('#criteria');
  if (!criteria.childElementCount) {
    criteria.innerHTML = items.map(([name,points]) =>
      '<div class="line"><i data-i="check">'+svg('check')+'</i>'+name+'<b>+'+points+'</b></div>'
    ).join('');
  }
  items.forEach(([, ,done],i) => {
    const row = criteria.children[i];
    if (row.classList.contains('done') === !!done) return;
    row.classList.toggle('done',!!done);
    if (done && row.offsetWidth) trace(row.querySelector('path'),50);
  });
  if (score === $('progress').value && $('.ratio').textContent) return;
  all('progress').forEach(bar => bar.value = score);
  all('.ratio').forEach(text => {
    const previous = parseInt(text.textContent,10);
    text.textContent = score+'%';
    if (text.offsetWidth && Number.isFinite(previous))
      enter(text,score>previous?'translateY(5px)':'translateY(-5px)',285);
  });
}
$('#orders').addEventListener('change', () => {
  if ($('#orders').checked) chips($('#services'),0);
});
$('#application').oninput = updateScore;
updateScore();
function setSubmitted(sent) {
  $('#editor').hidden = sent;
  $('.sent').hidden = !sent;
  $('.stage').textContent = sent ? 'На проверке' : 'Черновик';
  $('#guide').textContent = sent ? 'Анкета отправлена на проверку в демоверсии.' : 'Завершите анкету, чтобы разместить мастерскую на карте WEISAN.';
  $('#continue').textContent = sent ? 'Посмотреть статус' : 'Продолжить заполнение';
  stopMotion();
  window.scrollTo(0,0);
  if (motionAllowed()) workshopMotion(0);
}
$('#application').onsubmit = e => {
  e.preventDefault();
  if (!selected('#models')) {
    $('#model-error').textContent = 'Выберите хотя бы одну модель.';
    $('#models button').focus();
  } else if ($('#orders').checked && !selected('#services')) {
    $('#service-error').textContent = 'Укажите хотя бы один вид работ.';
    $('#services button').focus();
  } else setSubmitted(true);
};
$('#amend').onclick = () => setSubmitted(false);

// Локальная переписка. Вложения показываем только по имени файла.
const threads = [
  {name:'Андрей Лебедев',unread:1,items:[[false,'Добрый день! Вы показываете станок WM210H400 в работе?'],[true,'Здравствуйте! Да, могу показать, как точу втулки.'],[false,'Можно подъехать в субботу после обеда?']]},
  {name:'Дмитрий Орлов',unread:1,items:[[false,'Нужно выточить две детали из латуни. Можно прислать чертёж?']]},
  {name:'Сергей Белов',unread:0,items:[[true,'Подскажите, когда можно посмотреть ваш BF20M?'],[false,'В среду после 18 часов.']]}
];
let current;
function renderThreads() {
  const unread = threads.reduce((n,t) => n+t.unread,0);
  $('#unread').hidden = !unread;
  $('#unread').textContent = unread;
  const box = $('#threads');
  box.replaceChildren();
  for (const t of threads) {
    if (!t.name.toLowerCase().includes($('#query').value.toLowerCase().trim())) continue;
    const btn = document.createElement('button');
    btn.innerHTML = '<b class="initial"></b><span><strong></strong><small></small></span><b class="count"></b>';
    btn.querySelector('.initial').textContent = initials(t.name);
    btn.querySelector('strong').textContent = t.name;
    btn.querySelector('small').textContent = t.items.at(-1)[1];
    btn.querySelector('.count').textContent = t.unread || '';
    btn.querySelector('.count').hidden = !t.unread;
    if (current === t) btn.setAttribute('aria-current','true');
    btn.onclick = () => openChat(t);
    box.append(btn);
  }
  if (!box.childElementCount) box.innerHTML = '<p>Диалоги не найдены</p>';
}
function scrollChat(){ $('#history').scrollTop = $('#history').scrollHeight; }
function addMessage([own,body]) {
  const message = document.createElement('p');
  if (own) message.classList.add('own');
  message.textContent = body;
  $('#history').append(message);
  return message;
}
function drawChat() {
  $('#history').replaceChildren();
  current.items.forEach(addMessage);
  scrollChat();
}
function openChat(thread) {
  if (current) current.draft = $('#message').value;
  current = thread;
  $('#chat').hidden = !thread;
  $('#empty-chat').hidden = !!thread;
  if (thread) {
    thread.unread = 0;
    $('.chat-title strong').textContent = thread.name;
    $('#message').value = thread.draft || '';
    drawChat();
  }
  clearFile();
  renderThreads();
  if (thread) chatMotion(0);
  else threadListMotion(0);
}
$('#back').onclick = () => openChat(null);
$('#query').oninput = renderThreads;
$('#paperclip').onclick = () => $('#sketch').click();
$('#sketch').onchange = () => {
  const file = $('#sketch').files[0];
  $('#remove-file').hidden = !file;
  $('#remove-file').textContent = file ? file.name+' ×' : '';
};
$('#remove-file').onclick = clearFile;
function clearFile() {
  $('#sketch').value = '';
  $('#remove-file').hidden = true;
};
$('#compose').onsubmit = e => {
  e.preventDefault();
  const file = $('#sketch').files[0];
  const text = $('#message').value.trim();
  if (!text && !file) return;
  current.items.push([true,[text,file?.name].filter(Boolean).join('\n')]);
  $('#message').value = '';
  clearFile();
  const bubble = addMessage(current.items.at(-1));
  scrollChat();
  enter(bubble,'translateY(12px) scale(.97)',335);
  renderThreads();
};
renderThreads();
showPage();
const navObserver = new ResizeObserver(() => placeMarker($('.tabs [aria-current]'), false));
navObserver.observe($('.tabs'));
