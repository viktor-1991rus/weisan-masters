/* WEISAN, карта мастерских. Локальная проекция от 0° до 92° в.д., от 35° до 72° с.ш.
   Рельеф, дороги, реки и населённые пункты — Natural Earth, public domain.
   https://www.naturalearthdata.com/about/terms-of-use/
   Метки привязаны к центру города и не указывают точный адрес мастерской. */
(() => {
  'use strict';
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const svg = (path, size=20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const pin = `<svg viewBox="0 0 34 41" aria-hidden="true"><path d="M17 39C13 35 2 24 2 16.5a15 15 0 1 1 30 0C32 24 21 35 17 39Z" stroke="white" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17" cy="16.5" r="5.6" fill="white"/></svg>`;
  const create = (tag, cls, parent, label) => {
    const node = document.createElement(tag);
    node.className = cls;
    if (tag === 'button') node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    parent.append(node);
    return node;
  };

  window.makeMasterMap = function makeMasterMap(root, onOpen, renderCover) {
    root.classList.add('weisan-map');
    root.setAttribute('role','region');
    root.setAttribute('aria-label','Карта владельцев WEISAN. Перемещайтесь стрелками, меняйте масштаб клавишами плюс и минус. Для выбора метки нажмите Tab.');
    root.tabIndex = 0;
    root.replaceChildren();
    const land = create('div', 'wm-land', root);
    const canvas = create('canvas', 'wm-labels', root);
    canvas.setAttribute('aria-hidden','true');
    const ctx = canvas.getContext('2d');
    const markers = create('div', 'wm-points', root);
    const tools = create('div', 'wm-tools', root);
    const zoomBox = create('div', 'wm-scale', tools);
    const zoomIn = create('button', 'wm-plus', zoomBox, 'Приблизить карту');
    const zoomOut = create('button', 'wm-minus', zoomBox, 'Отдалить карту');
    const reset = create('button', 'wm-fit', tools, 'Показать все метки');
    const expand = create('button', 'wm-expand', tools);
    zoomIn.innerHTML = svg('M5 12h14M12 5v14');
    zoomOut.innerHTML = svg('M5 12h14');
    reset.innerHTML = svg('M12 2v3m0 14v3M2 12h3m14 0h3m-3 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z');
    [zoomIn,zoomOut,reset].forEach(b => {b.title=b.getAttribute('aria-label')});
    create('span', 'wm-credit', root).textContent = 'Natural Earth';
    const panel = create('div', 'wm-pop', root, 'Владельцы в этой точке');
    panel.setAttribute('role', 'group');
    panel.hidden = true;
    const preview = create('div','wm-preview',root);
    preview.setAttribute('aria-hidden','true');
    preview.hidden = true;
    const fullscreen = document.createElement('dialog');
    fullscreen.className = 'wm-fullscreen';
    fullscreen.setAttribute('aria-label','Карта владельцев на весь экран');
    const placeholder = document.createElement('div');
    placeholder.setAttribute('aria-hidden','true');

    // В окне работает та же карта. Диалог профиля открывается поверх неё,
    // поэтому Esc из профиля возвращает к исходной метке.
    function setExpandLabel(open) {
      expand.title = open ? 'Свернуть карту' : 'Развернуть карту на весь экран';
      expand.setAttribute('aria-label',expand.title);
      expand.setAttribute('aria-expanded',String(open));
      expand.innerHTML = svg(open ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6' :
        'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
    }
    setExpandLabel(false);
    function collapse() {
      if (!fullscreen.open) return;
      closePanel();
      fullscreen.close();
      placeholder.replaceWith(root);
      fullscreen.remove();
      setExpandLabel(false);
      expand.focus({preventScroll:true});
    }
    expand.onclick = () => {
      if (fullscreen.open) return collapse();
      closePanel();
      placeholder.style.height = root.offsetHeight+'px';
      root.replaceWith(placeholder);
      fullscreen.append(root);
      document.body.append(fullscreen);
      setExpandLabel(true);
      fullscreen.showModal();
      expand.focus({preventScroll:true});
    };
    fullscreen.oncancel = event => {
      event.preventDefault();
      if (popup) closePanel(true);
      else collapse();
    };
    fullscreen.onclick = event => {
      if (event.target === fullscreen) collapse();
    };

    let cities = [], groups = [], active, popup, drag, frame, zoom = 1;
    let motion, previousScale, ready = false;
    let width, height, stepX, stepY, originX, originY, minZoom;
    let cx = 45.45, cy = 54, sx, sy;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const maxZoom = () => Math.max(3.75, 100 / stepY);
    const compact = () => width < 660;
    function margins() {
      // Свободное место под управление, маркеры и названия крайних городов.
      return compact() ? {l:32, r:32, t:54, b:80} : {l:45, r:88, t:54, b:43};
    }
    function stopMotion() {
      if (motion) cancelAnimationFrame(motion.frame);
      motion = null;
    }
    // У рельефа, надписей и меток одна камера. Любой жест отменяет перелёт.
    function fly(x, y, z, ms) {
      stopMotion();
      const startX = cx, startY = cy, startZ = zoom;
      if (!ms || reduced.matches || (x === cx && y === cy && z === zoom)) {
        cx = x; cy = y; zoom = z;
        draw();
        return;
      }
      const begin = performance.now();
      motion = {x,y,z};
      function tick(time) {
        const k = clamp((time-begin)/ms,0,1);
        const p = k*k*(3-2*k);
        cx = startX + (x-startX)*p;
        cy = startY + (y-startY)*p;
        zoom = startZ + (z-startZ)*p;
        if (k < 1) motion.frame = requestAnimationFrame(tick);
        else motion = null;
        draw();
      }
      tick(begin);
    }
    function fit(animate=true) {
      closePanel();
      if (!width || !height) return;
      let x = 56, y = 57, z = 1;
      if (cities.length) {
        const {l,r,t,b} = margins();
        const xs = cities.map(g => g.lon), ys = cities.map(g => g.lat);
        const west = Math.min(...xs), east = Math.max(...xs);
        const north = Math.max(...ys), south = Math.min(...ys);
        z = clamp(Math.min((width-l-r)/((east-west)*stepX), (height-t-b)/((north-south)*stepY)),minZoom,2.4);
        x = (west+east)/2+(r-l)/(2*stepX*z);
        y = (south+north)/2+(t-b)/(2*stepY*z);
      }
      fly(x,y,z,animate ? 380 : 0);
    }
    function measure() {
      width = root.clientWidth;
      height = root.clientHeight;
      if (!width || !height) return;
      root.classList.toggle('wm-compact',compact());
      const {l,r,t,b} = margins();
      // Ширина градуса долготы на широте средней полосы. Пропорции проекции
      // остаются постоянными, пока рамка не упирается в края подложки.
      const ratio = 1 / Math.cos(55*Math.PI/180);
      // Примерно 53° от Приозерска до Новосибирска. Подбор под текущую выборку — в fit().
      stepX = Math.max(width/92, (width-l-r)/53);
      stepY = Math.max(height/37, Math.min((height-t-b)/7.2,Math.max(17,stepX*ratio)));
      minZoom = Math.min(1, Math.max(.74, width/(92*stepX), height/(37*stepY)));
      previousScale = null;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = Math.ceil(width*dpr);
      canvas.height = Math.ceil(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      fit(false);
    }
    function changeZoom(factor, x=width/2, y=height/2) {
      closePanel();
      const from = motion || {x:cx, y:cy, z:zoom};
      const next = clamp(from.z*factor,minZoom,maxZoom());
      const dx = (x-width/2)*(1/from.z - 1/next)/stepX;
      const dy = (y-height/2)*(1/from.z - 1/next)/stepY;
      fly(from.x+dx, from.y-dy, next, 240);
    }
    function draw() {
      if (!width || !height) return;
      sx = stepX*zoom;
      sy = stepY*zoom;
      const halfW = width/(2*sx), halfH = height/(2*sy);
      cx = clamp(cx, halfW, 92-halfW);
      cy = clamp(cy, 35+halfH, 72-halfH);
      originX = width/2-cx*sx;
      originY = height/2+cy*sy;
      land.style.transform = `translate(${originX}px,${originY-72*sy}px) scale(${92*sx/width},${37*sy/height})`;
      zoomIn.disabled = zoom >= maxZoom()-1e-6;
      zoomOut.disabled = zoom <= minZoom;
      root.classList.toggle('wm-zoom', zoom>1);
      if (previousScale !== sx) {
        regroup();
        previousScale = sx;
      }
      groups.forEach(g => {
        g.x = Math.round(originX+g.lon*sx);
        g.y = Math.round(originY-g.lat*sy);
        g.b.style.left = g.x+'px';
        g.b.style.top = g.y+'px';
        g.b.hidden = g.x<0 || g.y<0 || g.x>width || g.y>height;
        g.b.style.display = g.b.hidden ? 'none' : '';
        g.current = g.owners.some(owner => owner.id === active);
        g.b.classList.toggle('wm-current',g.current);
        g.b.setAttribute('aria-pressed',String(g.current));
      });
      drawLabels();
    }
    // Индекс занятых областей хранит метки, кнопки и уже отрисованные названия.
    function drawLabels() {
      const css = getComputedStyle(root);
      const color = key => css.getPropertyValue('--wm-'+key).trim();
      const halo = color('halo'), ink = color('ink'), city = color('city'), small = color('small');
      ctx.clearRect(0,0,width,height);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      const busy = compact() ? [[width-180,height-55,width,height],[width-95,0,width,26]] :
        [[width-65,height/2-100,width,height/2+100],[width-100,height-25,width,height]];
      const free = (l,t,r,b) => l>1 && r<width-1 && t>1 && b<height-1 &&
        busy.every(([a,c,d,e]) => l>d || r<a || t>e || b<c);
      const visible = groups.filter(g => !g.b.hidden);
      for (const g of visible) {
        const {x,y,cluster} = g;
        const radius = cluster ? 24 : 21;
        busy.push([x-radius, y-(cluster?24:40), x+radius, y+(cluster?24:7)]);
      }
      function label(text,x,y,fill,weight=3) {
        ctx.lineWidth = weight;
        ctx.strokeStyle = halo;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = fill;
        ctx.fillText(text, x, y);
      }
      visible.sort((a,b) => b.current-a.current || b.city.length-a.city.length);
      const shortNames = {'Санкт-Петербург':'СПб', 'Нижний Новгород':'Н. Новгород', 'Ростов-на-Дону':'Ростов-н/Д', 'Екатеринбург':'Екб', 'Нижний Тагил':'Н. Тагил'};
      for (const {city:cityName,x,y,current,cluster} of visible) {
        const size = width<680 ? 11 : 13;
        ctx.font = '700 '+size+'px Montserrat, Arial, sans-serif';
        const h = current?13:9;
        const below = y+(cluster?31:12)+h;
        const above = y-(cluster?31:47)-h;
        const mid = y-(cluster?0:20);
        const names = [cityName];
        if (width<680 && shortNames[cityName]) names.push(shortNames[cityName]);
        for (const text of names) {
          const w = Math.ceil(ctx.measureText(text).width/2)+(current?10:4);
          const edge = clamp(x,w+5,width-w-5);
          // Сохраняем вертикальную связь подписи с меткой, даже у края карты.
          const sites = [[x,below],[edge,below],[x,above],[edge,above]];
          // Боковая подпись рядом с чужой точкой выглядит как её название.
          for(const px of [x-27-w,x+27+w]){
            if(visible.every(g=>g.x===x && g.y===y ||
              Math.hypot(Math.max(0,Math.abs(px-g.x)-w),mid-g.y)>48))sites.push([px,mid]);
          }
          const site = sites.find(([px,py]) => free(px-w,py-h,px+w,py+h));
          if (!site) continue;
          const [px,py] = site;
          if (current) {
            ctx.fillStyle = color('current');
            ctx.beginPath();
            ctx.roundRect(px-w,py-h,2*w,2*h,6);
            ctx.fill();
            ctx.fillStyle = color('current-text');
            ctx.fillText(text,px,py+1);
          } else label(text,px,py+1,ink,3.8);
          busy.push([px-w-4,py-h-5,px+w+4,py+h+4]);
          break;
        }
      }
      const cityCutoff = width<680 ? 230 : 55;
      const represented = new Set(cities.map(g=>g.city));
      const density = zoom>1.3 ? 5 : width<680 ? 12 : 17;
      for (const [name,lon,lat,pop] of places) {
        if (pop<cityCutoff/zoom || name.length>22 || represented.has(name)) continue;
        const x = Math.round(originX+lon*sx), y = Math.round(originY-lat*sy);
        if (!free(x-4,y-4,x+4,y+4)) continue;
        const major = pop>700;
        ctx.font = major ? '600 12px Montserrat, Arial, sans-serif' : '500 11px Montserrat, Arial, sans-serif';
        const w = Math.ceil(ctx.measureText(name).width/2);
        for (const direction of [1,-1]) {
          const px = x+direction*(w+6);
          if (!free(px-w-5,y-10,px+w+5,y+10)) continue;
          ctx.beginPath();
          ctx.arc(x,y,major?2.3:1.75,0,Math.PI*2);
          ctx.lineWidth = 2;
          ctx.strokeStyle = halo;
          ctx.stroke();
          ctx.fillStyle = major?city:small;
          ctx.fill();
          label(name,px,y+1,major?city:small);
          busy.push([px-w-density,y-8-density,px+w+density,y+8+density]);
          break;
        }
      }
    }
    function select(id) {
      stopMotion();
      active = id;
      const chosen = groups.find(g => g.owners.some(o => o.id === id));
      const {l,r,t,b} = margins();
      if (chosen && (chosen.x<l-2 || chosen.x>width-r+2 || chosen.y<t-2 || chosen.y>height-b+2)) {
        fly(chosen.lon,chosen.lat,zoom,250);
        return;
      }
      draw();
    }
    function closePanel(restore=false) {
      preview.hidden = true;
      if (!popup) return;
      const source = popup.b;
      popup = null;
      panel.hidden = true;
      source.setAttribute('aria-expanded','false');
      if (restore) source.focus({preventScroll:true});
    }
    function renderOwner(container, owner, withCity) {
      container.insertAdjacentHTML('beforeend', renderCover(owner));
      const detail = create('span','wm-summary',container);
      if (withCity) create('small','',detail).textContent = owner.city;
      create('b','',detail).textContent = owner.name;
      create('span','',detail).textContent = owner.summary;
      container.insertAdjacentHTML('beforeend',svg('M6 18 18 6M6 6h12v12',16));
    }
    function showPreview(g) {
      if (popup || drag || motion || g.b.hidden) return;
      preview.replaceChildren();
      renderOwner(preview,g.owners[0],true);
      preview.hidden = false;
      const w = preview.offsetWidth, h = preview.offsetHeight;
      // Держим карточку снаружи от метки и от кнопок навигации.
      let x = g.x-w/2, y = g.y-h-52;
      if (y < 12) y = g.y+16;
      x = clamp(x,12,width-w-(compact() ? 12 : 70));
      preview.style.left = x+'px';
      preview.style.top = clamp(y,12,height-h-12)+'px';
    }
    function openProfile(g, owner) {
      closePanel();
      g.b.focus({preventScroll:true});
      select(owner.id);
      onOpen(owner.id);
    }
    function togglePanel(g) {
      stopMotion();
      const wasOpen = popup === g;
      closePanel();
      if (wasOpen) return;
      popup = g;
      g.b.setAttribute('aria-expanded','true');
      panel.replaceChildren();
      const head = create('div','wm-pop-head',panel);
      head.textContent = g.multiple ? 'Мастера рядом · '+g.owners.length : g.city;
      const close = create('button','wm-close',head,'Закрыть список владельцев');
      close.innerHTML = svg('M6 6l12 12M18 6 6 18',18);
      close.onclick = () => closePanel(true);
      for (const owner of g.owners) {
        const row = create('button','wm-person',panel);
        renderOwner(row,owner,g.multiple);
        row.onclick = () => openProfile(g,owner);
      }
      panel.hidden = false;
      panel.scrollTop = 0;
      const w = panel.offsetWidth, h = panel.offsetHeight;
      const px = g.x+36+w < width-12 ? g.x+36 : g.x-36-w;
      panel.style.left = clamp(px,12,width-w-12)+'px';
      panel.style.top = clamp(g.y-h/2,12,height-h-12)+'px';
      panel.querySelector('.wm-person').focus({preventScroll:true});
    }
    // Учитываем реальный размер зон нажатия и разные точки привязки значка
    // и круглого счётчика. Сначала объединяем ближайшие пересекающиеся метки.
    function regroup() {
      const candidates = cities.map(city => ({...city, names:[city.city]}));
      const anchor = g => g.owners.length>1 ? 0 : 17;
      while (candidates.length>1) {
        let pair, distance = Infinity;
        for(let i=0;i<candidates.length;i++) {
          for(let j=i+1;j<candidates.length;j++) {
            const a = candidates[i], b = candidates[j];
            const dx = (a.lon-b.lon)*sx;
            const dy = (b.lat-a.lat)*sy + anchor(b)-anchor(a);
            const extra = Number(a.owners.length>1) + Number(b.owners.length>1);
            if (Math.abs(dx)>=43+4*extra || Math.abs(dy)>=47+2*extra) continue;
            const d = dx*dx + dy*dy;
            if (d<distance) {pair=[i,j]; distance=d;}
          }
        }
        if (!pair) break;
        const [i,j] = pair;
        const a = candidates[i], b = candidates[j];
        const first = a.priority >= b.priority ? a : b;
        const names = a.names.concat(b.names);
        const average = key => (a[key]*a.names.length+b[key]*b.names.length)/names.length;
        candidates[i] = {city:first.city,priority:first.priority,names,
          lon:average('lon'),lat:average('lat'),owners:a.owners.concat(b.owners)};
        candidates.splice(j,1);
      }
      for (const candidate of candidates) candidate.key = candidate.owners.map(o=>o.id).join('-');
      if (candidates.length===groups.length && candidates.every((c,i)=>groups[i].key===c.key)) return;
      const focused = groups.find(g=>g.b===document.activeElement)?.owners[0].id;
      closePanel();
      markers.replaceChildren();
      groups = candidates;
      for (const group of groups) {
        const {names,owners:list} = group;
        const cluster = group.cluster = list.length>1;
        group.multiple = names.length > 1;
        if (group.multiple) group.city += ' +'+(names.length-1);
        const label = cluster ? `${names.join(', ')}, владельцев: ${list.length}. Раскрыть список` :
          [group.city,list[0].name,list[0].summary].join(', ');
        const b = group.b = create('button',cluster?'wm-dot wm-cluster':'wm-dot',markers,label);
        b.dataset.city = names.join(', ');
        if (cluster) {
          b.title = label;
          create('span','',b).textContent = list.length;
          b.setAttribute('aria-expanded','false');
        } else {
          b.innerHTML = pin;
          b.onpointerenter = e => { if (e.pointerType === 'mouse') showPreview(group); };
          b.onpointerleave = () => { preview.hidden = true; };
          b.onfocus = () => { if (b.matches(':focus-visible')) showPreview(group); };
          b.onblur = () => { preview.hidden = true; };
        }
        b.onclick = () => cluster ? togglePanel(group) : openProfile(group,list[0]);
      }
      if (focused!=null) groups.find(g=>g.owners.some(o=>o.id===focused))?.b.focus({preventScroll:true});
    }
    function coordinates(city) {
      const point = places.find(p => p[0]===city.replace('ё','е'));
      if (point) return {lon:point[1],lat:point[2],priority:point[3]};
    }
    function update(owners, selectedId=9) {
      closePanel();
      markers.replaceChildren();
      groups = [];
      cities = [];
      previousScale = null;
      const grouped = new Map();
      for (const owner of owners) {
        if (!grouped.has(owner.city)) grouped.set(owner.city,[]);
        grouped.get(owner.city).push(owner);
      }
      for (const [city,list] of grouped) {
        const coords = list.find(o=>o.point)?.point || coordinates(city);
        if (!coords) continue;
        cities.push({city,owners:list,...coords});
      }
      active = selectedId;
      fit(ready && owners.length > 0);
      ready=true;
    }
    root.addEventListener('keydown', e => {
      if (e.key==='Escape' && popup) {
        e.preventDefault();
        e.stopPropagation();
        closePanel(true);
        return;
      }
      if (e.key === 'Escape') preview.hidden = true;
      if (panel.contains(e.target) || e.altKey || e.ctrlKey || e.metaKey) return;
      const pan = (dx,dy) => {stopMotion(); closePanel(); cx+=dx/sx; cy+=dy/sy; draw()};
      const actions = {
        ArrowLeft:()=>pan(-72,0), ArrowRight:()=>pan(72,0),
        ArrowUp:()=>pan(0,72), ArrowDown:()=>pan(0,-72),
        '+':()=>changeZoom(1.45), '=':()=>changeZoom(1.45), '-':()=>changeZoom(1/1.45),
        Home:fit
      };
      if (!Object.hasOwn(actions,e.key)) return;
      e.preventDefault();
      actions[e.key]();
    });
    root.addEventListener('pointerdown', e => {
      preview.hidden = true;
      if (panel.contains(e.target)) return;
      if (popup && !popup.b.contains(e.target)) closePanel();
      if (e.target.closest('button,.wm-tools') || e.button!==0 || !e.isPrimary) return;
      stopMotion();
      root.setPointerCapture(e.pointerId);
      drag = {x:e.clientX, y:e.clientY, cx, cy};
    });
    root.addEventListener('pointermove', e => {
      if (!drag || !e.isPrimary) return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if (!root.classList.contains('wm-drag') && Math.hypot(dx,dy)<4) return;
      root.classList.add('wm-drag');
      cx = drag.cx - dx/sx;
      cy = drag.cy + dy/sy;
      if (!frame) frame = requestAnimationFrame(() => {frame=null; draw()});
    });
    root.addEventListener('lostpointercapture', () => {
      drag = null;
      root.classList.remove('wm-drag');
    });
    root.addEventListener('focusout', e => {
      if (popup && !root.contains(e.relatedTarget)) closePanel();
    });
    root.addEventListener('dblclick',e => {
      if (e.target!==root) return;
      const r = root.getBoundingClientRect();
      changeZoom(1.45,e.clientX-r.left,e.clientY-r.top);
    });
    zoomIn.onclick = () => changeZoom(1.45);
    zoomOut.onclick = () => changeZoom(1/1.45);
    reset.onclick = fit;
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    const variants = new MutationObserver(draw);
    variants.observe(document.body,{attributes:true,attributeFilter:['data-variant']});
    document.fonts.ready.then(draw);
    measure();
    return {update,select,coordinates,destroy() {
      collapse();
      stopMotion();
      resize.disconnect();
      variants.disconnect();
      if (frame) cancelAnimationFrame(frame);
    }};
  };

  // Приоритет подписей уменьшается от крупных населённых пунктов к небольшим.
  const places = [
    ["Москва",37.614,55.754,10452],
    ["Стамбул",28.974,41.018,10061],
    ["Париж",2.353,48.858,9904],
    ["Тегеран",51.422,35.674,7873],
    ["Барселона",2.181,41.385,4920],
    ["Санкт-Петербург",30.314,59.941,4553],
    ["Анкара",32.862,39.929,3716],
    ["Урумчи",87.573,43.807,3575],
    ["Берлин",13.4,52.524,3406],
    ["Алжир",3.049,36.765,3354],
    ["Рим",12.481,41.898,3339],
    ["Афины",23.731,37.985,3242],
    ["Милан",9.203,45.472,2945],
    ["Штутгарт",9.2,48.78,2944],
    ["Франкфурт-на-Майне",8.675,50.1,2895],
    ["Катовице",19.02,50.26,2746],
    ["Алеппо",37.168,36.232,2738],
    ["Киев",30.515,50.435,2709],
    ["Измир",27.15,38.438,2587],
    ["Мешхед",59.568,36.272,2469],
    ["Тунис",10.18,36.803,2412],
    ["Вена",16.365,48.202,2400],
    ["Мангейм",8.47,49.5,2362],
    ["Неаполь",14.243,40.842,2250],
    ["Ташкент",69.269,41.304,2184],
    ["Баку",49.86,40.397,2122],
    ["Бухарест",26.098,44.435,1942],
    ["Минск",27.565,53.902,1805],
    ["Гамбург",9.998,53.552,1757],
    ["Брюссель",4.331,50.835,1743],
    ["Эссен",7.017,51.45,1742],
    ["Варшава",21.005,52.231,1707],
    ["Будапешт",19.081,47.502,1679],
    ["Турин",7.668,45.072,1652],
    ["Флоренция",11.25,43.78,1500],
    ["Бурса",29.068,40.202,1492],
    ["Харьков",36.248,50.002,1461],
    ["Кередж",50.968,35.802,1423],
    ["Лион",4.828,45.772,1423],
    ["Тебриз",46.299,38.088,1413],
    ["Гаага",4.27,52.08,1406],
    ["Марсель",5.373,43.292,1400],
    ["Новосибирск",82.958,55.032,1389],
    ["Мосул",43.143,36.347,1316],
    ["Екатеринбург",60.598,56.852,1313],
    ["Адана",35.318,36.997,1293],
    ["Нижний Новгород",43.998,56.335,1278],
    ["Дуйсбург",6.75,51.43,1276],
    ["Мюнхен",11.573,48.132,1275],
    ["Стокгольм",18.066,59.324,1264],
    ["Женева",6.14,46.21,1240],
    ["Дюссельдорф",6.78,51.22,1220],
    ["Алма-Ата",76.913,43.327,1209],
    ["София",23.315,42.685,1185],
    ["Прага",14.423,50.087,1162],
    ["Самара",50.149,53.197,1137],
    ["Омск",73.398,54.992,1135],
    ["Казань",49.124,55.752,1115],
    ["Хельсинки",24.932,60.164,1115],
    ["Цюрих",8.548,47.382,1108],
    ["Ереван",44.512,40.183,1102],
    ["Тбилиси",44.789,41.727,1100],
    ["Белград",20.466,44.821,1099],
    ["Челябинск",61.437,55.157,1091],
    ["Душанбе",68.774,38.56,1086],
    ["Копенгаген",12.562,55.681,1085],
    ["Ростов-на-Дону",39.711,47.237,1052],
    ["Днепр",34.998,48.482,1050],
    ["Лилль",3.078,50.652,1044],
    ["Газиантеп",37.383,37.077,1044],
    ["Амстердам",4.915,52.352,1031],
    ["Уфа",56.038,54.792,1018],
    ["Роттердам",4.478,51.922,1005],
    ["Кёльн",6.948,50.932,1004],
    ["Пермь",56.248,58.002,997],
    ["Одесса",30.708,46.492,991],
    ["Донецк",37.828,48.002,988],
    ["Дахук",43,36.867,986],
    ["Волгоград",44.498,48.712,984],
    ["Салерно",14.77,40.68,954],
    ["Ницца",7.263,43.717,927],
    ["Эрбиль",44.007,36.181,926],
    ["Антверпен",4.413,51.222,920],
    ["Конья",32.473,37.877,919],
    ["Тирана",19.819,41.328,895],
    ["Тарсус",34.88,36.92,894],
    ["Палермо",13.348,38.127,863],
    ["Яркенд",77.25,38.426,851],
    ["Тулуза",1.448,43.622,847],
    ["Воронеж",39.187,51.665,844],
    ["Саратов",46.028,51.582,843],
    ["Бишкек",74.583,42.875,837],
    ["Осло",10.748,59.919,835],
    ["Базель",7.59,47.58,830],
    ["Салоники",22.883,40.698,828],
    ["Львов",24.03,49.835,803],
    ["Запорожье",35.175,47.859,788],
    ["Анталья",30.698,36.892,783],
    ["Вупперталь",7.17,51.25,776],
    ["Саарбрюккен",6.97,49.25,770],
    ["Трабзон",39.72,40.98,764],
    ["Лодзь",19.458,51.768,758],
    ["Краков",19.958,50.062,756],
    ["Фергана",71.78,40.39,750],
    ["Наманган",71.67,41,750],
    ["Льеж",5.58,50.63,749],
    ["Рига",24.1,56.95,742],
    ["Гданьск",18.64,54.36,740],
    ["Нюрнберг",11.08,49.45,737],
    ["Ашхабад",58.383,37.95,727],
    ["Бремен",8.8,53.08,724],
    ["Сулеймания",45.431,35.561,723],
    ["Ганновер",9.717,52.367,722],
    ["Загреб",16,45.8,722],
    ["Самарканд",66.945,39.67,708],
    ["Тольятти",49.42,53.508,702],
    ["Сараево",18.383,43.85,696],
    ["Аксу",80.25,41.15,695],
    ["Кишинёв",28.858,47.005,688],
    ["Бонн",7.08,50.72,680],
    ["Катания",15.08,37.5,674],
    ["Бытом",18.91,50.35,662],
    ["Кривой Рог",33.345,47.928,652],
    ["Турфан",89.165,42.935,651],
    ["Андижан",72.34,40.79,650],
    ["Краснодар",39,45.02,649],
    ["Генуя",8.93,44.41,647],
    ["Диярбакыр",40.23,37.92,644],
    ["Утрехт",5.12,52.1,640],
    ["Шихэцзы",86.03,44.3,640],
    ["Ульяновск",48.41,54.33,640],
    ["Вроцлав",17.03,51.11,634],
    ["Ижевск",53.23,56.85,631],
    ["Познань",16.9,52.406,623],
    ["Саутенд-он-Си",0.72,51.55,618],
    ["Висбаден",8.25,50.08,617],
    ["Дрезден",13.75,51.05,617],
    ["Мерсин",34.62,36.8,616],
    ["Корла",86.15,41.73,613],
    ["Самсун",36.344,41.28,609],
    ["Ярославль",39.87,57.62,606],
    ["Константина",6.6,36.36,605],
    ["Киркук",44.392,35.472,601],
    ["Барнаул",83.745,53.355,599],
    ["Решт",49.63,37.3,594],
    ["Кайсери",35.49,38.735,592],
    ["Дортмунд",7.45,51.53,588],
    ["Урмия",45,37.53,577],
    ["Махачкала",47.5,42.98,554],
    ["Оренбург",55.11,51.78,550],
    ["Лейпциг",12.41,51.335,542],
    ["Кульджа",81.35,43.9,542],
    ["Вильнюс",25.317,54.683,542],
    ["Латакия",35.78,35.54,539],
    ["Новокузнецк",87.115,53.75,539],
    ["Гётеборг",11.979,57.709,537],
    ["Томск",84.975,56.495,535],
    ["Руан",1.08,49.43,532],
    ["Рязань",39.72,54.62,520],
    ["Тюмень",65.53,57.14,519],
    ["Липецк",39.64,52.62,515],
    ["Эскишехир",30.53,39.795,514],
    ["Пенза",45,53.18,512],
    ["Блида",2.83,36.42,511],
    ["Николаев",31.984,46.968,510],
    ["Гливице",18.67,50.33,507],
    ["Кашгар",75.97,39.476,506],
    ["Аннаба",7.76,36.92,503],
    ["Астрахань",48.055,46.349,502],
    ["Бари",16.873,41.114,500],
    ["Шахрисабз",66.831,39.062,498],
    ["Скопье",21.433,42,494],
    ["Тула",37.63,54.2,489],
    ["Болонья",11.34,44.5,488],
    ["Мариуполь",37.556,47.096,481],
    ["Гомель",31,52.43,480],
    ["Острава",18.25,49.83,478],
    ["Кемерово",86.09,55.34,477],
    ["Куча",82.936,41.728,470],
    ["Пирей",23.7,37.95,466],
    ["Измит",29.931,40.776,466],
    ["Приштина",21.166,42.667,465],
    ["Шымкент",69.595,42.32,465],
    ["Казвин",50,36.27,464],
    ["Набережные Челны",52.392,55.732,461],
    ["Малатья",38.3,38.37,461],
    ["Хама",36.73,35.15,460],
    ["Мазари-Шариф",67.1,36.7,458],
    ["Киров",49.67,58.59,457],
    ["Луганск",39.334,48.57,452],
    ["Караганда",73.115,49.885,451],
    ["Шлеф",1.32,36.17,449],
    ["Шанлыурфа",38.795,37.17,449],
    ["Чебоксары",47.25,56.13,446],
    ["Гент",3.7,51.03,444],
    ["Страсбург",7.75,48.58,439],
    ["Худжанд",69.62,40.29,437],
    ["Калининград",20.497,54.7,434],
    ["Брянск",34.43,53.26,427],
    ["Гейдельберг",8.7,49.42,426],
    ["Братислава",17.117,48.15,423],
    ["Эрзурум",41.29,39.92,420],
    ["Иваново",41.01,57.01,420],
    ["Ардебиль",48.3,38.25,414],
    ["Магнитогорск",58.98,53.423,413],
    ["Мец",6.18,49.12,409],
    ["Курск",36.19,51.74,409],
    ["Хотан",79.927,37.1,408],
    ["Щецин",14.53,53.42,407],
    ["Тверь",35.89,56.86,400],
    ["Сургут",73.425,61.26,400],
    ["Хмельницкий",27.002,49.425,398],
    ["Эйндховен",5.5,51.43,398],
    ["Горловка",38.055,48.3,396],
    ["Таллин",24.728,59.434,394],
    ["Ош",72.79,40.54,391],
    ["Гренобль",5.72,45.18,388],
    ["Брно",16.61,49.2,388],
    ["Карши",65.8,38.87,386],
    ["Беджая",5.07,36.76,384],
    ["Нижний Тагил",59.975,57.92,381],
    ["Севастополь",33.524,44.604,379],
    ["Карлсруэ",8.4,49,377],
    ["Макеевка",37.975,48.03,376],
    ["Кахраманмараш",36.945,37.61,376],
    ["Пальма",2.654,39.574,375],
    ["Каунас",23.88,54.95,374],
    ["Денизли",29.08,37.77,372],
    ["Ван",43.4,38.495,371],
    ["Могилёв",30.325,53.899,369],
    ["Валлетта",14.515,35.9,368],
    ["Быдгощ",18.01,53.12,366],
    ["Владикавказ",44.67,43.05,364],
    ["Ставрополь",41.98,45.05,363],
    ["Люблин",22.573,51.25,360],
    ["Аугсбург",10.9,48.35,358],
    ["Симферополь",34.099,44.949,358],
    ["Тараз",71.365,42.9,358],
    ["Зенджан",48.5,36.67,357],
    ["Тулон",5.919,43.134,357],
    ["Архангельск",40.545,64.575,356],
    ["Винница",28.482,49.225,352],
    ["Коканд",70.94,40.54,350],
    ["Сенендедж",47.02,35.3,349],
    ["Харлем",4.63,52.38,349],
    ["Линц",14.289,48.319,349],
    ["Верона",10.99,45.44,347],
    ["Шарлеруа",4.45,50.42,345],
    ["Белгород",36.6,50.63,345],
    ["Астана",71.428,51.181,345],
    ["Курган",65.345,55.46,343],
    ["Витебск",30.185,55.189,342],
    ["Пловдив",24.754,42.154,340],
    ["Калуга",36.27,54.52,338],
    ["Орёл",36.07,52.97,334],
    ["Билефельд",8.53,52.03,331],
    ["Павлодар",76.95,52.3,329],
    ["Монпелье",3.87,43.61,327],
    ["Сус",10.625,35.83,327],
    ["Сочи",39.73,43.59,327],
    ["Яссы",27.575,47.168,325],
    ["Йошкар-Ола",47.875,56.635,324],
    ["Волжский",44.774,48.795,323],
    ["Херсон",32.601,46.633,320],
    ["Подольск",37.53,55.38,320],
    ["Смоленск",32.047,54.783,320],
    ["Бухара",64.43,39.78,319],
    ["Усть-Каменогорск",82.615,49.99,319],
    ["Мурманск",33.1,68.97,319],
    ["Владимир",40.41,56.13,318],
    ["Полтава",34.57,49.574,317],
    ["Гродно",23.834,53.678,317],
    ["Клуж-Напока",23.598,46.788,316],
    ["Тимишоара",21.223,45.759,315],
    ["Гдыня",18.53,54.52,314],
    ["Пескара",14.219,42.455,314],
    ["Любляна",14.515,46.055,314],
    ["Кобленц",7.6,50.35,312],
    ["Варна",27.895,43.216,312],
    ["Бохтар",68.771,37.837,311],
    ["Галац",28.046,45.456,311],
    ["Брашов",25.607,45.648,311],
    ["Череповец",37.91,59.14,311],
    ["Семей",80.275,50.435,311],
    ["Дайр-эз-Заур",40.13,35.33,309],
    ["Чернигов",31.302,51.505,307],
    ["Нальчик",43.618,43.498,307],
    ["Крайова",23.826,44.326,304],
    ["Гянджа",46.35,40.685,303],
    ["Саранск",45.18,54.17,303],
    ["Констанца",28.61,44.203,303],
    ["Хемниц",12.92,50.83,302],
    ["Батман",41.14,37.89,302],
    ["Тамбов",41.43,52.73,301],
    ["Кызылорда",65.465,44.8,300],
    ["Брест",23.7,52.1,300],
    ["Черновцы",25.922,48.305,298],
    ["Черкассы",32.071,49.435,297],
    ["Искендерун",36.17,36.58,297],
    ["Сумы",34.781,50.924,294],
    ["Вологда",39.92,59.21,294],
    ["Белосток",23.182,53.132,291],
    ["Кальяри",9.104,39.222,291],
    ["Кассель",9.5,51.3,289],
    ["Адапазары",30.4,40.767,286],
    ["Житомир",28.662,50.246,282],
    ["Горган",54.48,36.83,281],
    ["Батна",6.17,35.57,280],
    ["Ризе",40.522,41.021,279],
    ["Таганрог",38.92,47.23,279],
    ["Сумгайыт",49.63,40.58,279],
    ["Кострома",40.94,57.77,277],
    ["Прокопьевск",86.71,53.9,275],
    ["Берн",7.467,46.917,275],
    ["Сетиф",5.4,36.18,274],
    ["Элязыг",39.23,38.68,271],
    ["Сари",53.1,36.55,271],
    ["Мюнстер",7.62,51.97,270],
    ["Венеция",12.335,45.439,270],
    ["Киль",10.13,54.33,269],
    ["Мальмё",13.023,55.599,269],
    ["Нанси",6.2,48.684,268],
    ["Стерлитамак",55.96,53.63,267],
    ["Лозанна",6.65,46.53,265],
    ["Сент-Этьен",4.38,45.43,265],
    ["Петрозаводск",34.361,61.781,265],
    ["Сивас",37.035,39.745,264],
    ["Грац",15.41,47.078,263],
    ["Актобе",57.17,50.28,262],
    ["Балыкесир",27.89,39.65,261],
    ["Карамай",84.86,45.59,261],
    ["Адапазары",30.415,40.8,260],
    ["Канибадам",70.427,40.292,259],
    ["Кундуз",68.873,36.728,259],
    ["Тампере",23.75,61.5,259],
    ["Дзержинск",43.46,56.25,256],
    ["Ровно",26.253,50.617,255],
    ["Фрайбург-им-Брайсгау",7.87,48,254],
    ["Мессина",15.55,38.2,252],
    ["Казерта",14.337,41.06,250],
    ["Комо",9.08,45.81,250],
    ["Люцерн",8.28,47.05,250],
    ["Ниш",21.9,43.33,250],
    ["Мелён",2.667,48.533,249],
    ["Кропивницкий",32.26,48.504,249],
    ["Джалал-Абад",73.003,40.943,248],
    ["Каттакурган",66.261,39.901,247],
    ["Мишкольц",20.78,48.1,247],
    ["Орск",58.627,51.21,246],
    ["Жешув",21.996,50.029,245],
    ["Брауншвейг",10.5,52.25,244],
    ["Тернополь",25.582,49.536,244],
    ["Нижневартовск",76.58,60.935,244],
    ["Маниса",27.44,38.63,243],
    ["Гавр",0.105,49.505,242],
    ["Ивано-Франковск",24.709,48.935,241],
    ["Новороссийск",37.77,44.73,241],
    ["Фюрт",11,49.47,237],
    ["Орхус",10.211,56.157,237],
    ["Кошице",21.25,48.73,236],
    ["Тур",0.7,47.38,236],
    ["Костанай",63.628,53.221,236],
    ["Джизак",67.83,40.1,235],
    ["Любек",10.67,53.87,235],
    ["Нижнекамск",51.82,55.64,234],
    ["Туркменабад",63.58,39.11,234],
    ["Клермон-Ферран",3.08,45.78,233],
    ["Кременчуг",33.43,49.084,232],
    ["Плоешти",26.036,44.947,232],
    ["Дебрецен",21.63,47.53,231],
    ["Оснабрюк",8.05,52.28,231],
    ["Сыктывкар",50.82,61.66,230],
    ["Нукус",59.615,42.47,230],
    ["Ногинск",38.48,55.87,229],
    ["Магдебург",11.62,52.13,229],
    ["Ногинск",91.233,64.483,229],
    ["Петропавловск",69.22,54.88,228],
    ["Старый Оскол",37.84,51.3,226],
    ["Себзевар",57.63,36.22,226],
    ["Грозный",45.699,43.319,226],
    ["Колпино",30.65,59.73,225],
    ["Нови-Сад",19.85,45.25,225],
    ["Скикда",6.9,36.88,225],
    ["Никосия",33.367,35.167,224],
    ["Адыяман",38.28,37.77,223],
    ["Нишапур",58.82,36.22,221],
    ["Шахты",40.27,47.72,221],
    ["Амоль",52.363,36.471,221],
    ["Баня-Лука",17.18,44.78,221],
    ["Бобруйск",29.193,53.127,220],
    ["Потсдам",13.07,52.4,218],
    ["Великий Новгород",31.33,58.5,218],
    ["Баглан",68.699,36.139,218],
    ["Денау",67.887,38.277,217],
    ["Орлеан",1.9,47.9,217],
    ["Гронинген",6.58,53.22,216],
    ["Гилгит",74.3,35.917,216],
    ["Рыбинск",38.82,58.05,216],
    ["Триест",13.8,45.65,216],
    ["Бийск",85.18,52.534,215],
    ["Кельце",20.66,50.89,215],
    ["Мюлуз",7.35,47.75,215],
    ["Навои",65.355,40.11,214],
    ["Сплит",16.47,43.52,214],
    ["Брэила",27.969,45.292,213],
    ["Орадя",21.92,47.05,213],
    ["Луцк",25.333,50.747,213],
    ["Берген",5.325,60.391,213],
    ["Кырыккале",33.53,39.85,211],
    ["Уральск",51.335,51.271,209],
    ["Боджнурд",57.32,37.47,208],
    ["Зальцбург",13.04,47.81,206],
    ["Эрфурт",11.03,50.97,203],
    ["Пиза",10.4,43.72,203],
    ["Росток",12.15,54.07,203],
    ["Ангрен",70.155,41.03,202],
    ["Таранто",17.23,40.508,202],
    ["Хой",44.97,38.53,202],
    ["Дашогуз",59.965,41.84,201],
    ["Псков",28.33,57.83,201],
    ["Бергамо",9.67,45.7,200],
    ["Белая Церковь",30.131,49.774,199],
    ["Бакэу",26.92,46.578,199],
    ["Армавир",41.13,45,199],
    ["Меймене",64.77,35.93,199],
    ["Балаково",47.8,52.03,199],
    ["Айдын",27.85,37.85,198],
    ["Энгельс",46.12,51.5,196],
    ["Реймс",4.03,49.25,196],
    ["Искандер",69.681,41.551,195],
    ["Бургас",27.475,42.515,195],
    ["Северодвинск",39.83,64.57,194],
    ["Клайпеда",21.12,55.72,192],
    ["Златоуст",59.65,55.175,191],
    ["Норидж",1.3,52.63,190],
    ["Сызрань",48.48,53.17,189],
    ["Мостаганем",0.09,35.94,188],
    ["Сегед",20.15,46.25,187],
    ["Ольштын",20.486,53.773,186],
    ["Печ",18.22,46.08,186],
    ["Кютахья",29.93,39.42,185],
    ["Майнц",8.273,49.982,184],
    ["Краматорск",37.534,48.719,184],
    ["Тиарет",1.32,35.38,184],
    ["Русе",25.973,43.854,184],
    ["Матаро",2.45,41.54,183],
    ["Чорум",34.95,40.52,183],
    ["Кутаиси",42.73,42.25,183],
    ["Каменск-Уральский",61.935,56.42,182],
    ["Атырау",51.92,47.113,182],
    ["Реджо-ди-Калабрия",15.641,38.115,180],
    ["Варамин",51.647,35.317,179],
    ["Балх",66.9,36.75,179],
    ["Мары",61.833,37.6,178],
    ["Тревизо",12.24,45.67,177],
    ["Эр-Ракка",39.02,35.93,177],
    ["Термез",67.273,37.233,177],
    ["Ньиредьхаза",21.719,47.965,176],
    ["Модена",10.92,44.65,175],
    ["Саве",50.331,35.022,175],
    ["Турку",22.255,60.454,175],
    ["Ставангер",5.68,58.97,173],
    ["Ыспарта",30.53,37.77,172],
    ["Ульм",10,48.4,172],
    ["Призрен",20.75,42.229,171],
    ["Крагуевац",20.92,44.02,171],
    ["Питешти",24.876,44.856,171],
    ["Тебесса",8.12,35.41,171],
    ["Риека",14.45,45.33,170],
    ["Чачак",20.33,43.89,170],
    ["Темиртау",72.965,50.065,170],
    ["Арад",21.32,46.17,169],
    ["Ним",4.35,43.83,169],
    ["Дижон",5.03,47.33,169],
    ["Барановичи",26.013,53.137,168],
    ["Вюрцбург",9.95,49.8,168],
    ["Чирчик",69.56,41.455,167],
    ["Ольденбург",8.22,53.13,167],
    ["Миасс",60.095,54.995,167],
    ["Волгодонск",42.16,47.51,167],
    ["Березники",56.76,59.42,167],
    ["Абакан",91.445,53.704,167],
    ["Новочеркасск",40.08,47.42,166],
    ["Парма",10.32,44.81,166],
    ["Эльбасан",20.084,41.122,165],
    ["Норильск",88.225,69.34,165],
    ["Зеница",17.92,44.22,164],
    ["Пльзень",13.36,49.74,164],
    ["Регенсбург",12.12,49.02,164],
    ["Ингольштадт",11.45,48.77,163],
    ["Мостар",17.82,43.35,163],
    ["Патры",21.73,38.23,163],
    ["Лечче",18.15,40.36,162],
    ["Мехабад",45.72,36.77,162],
    ["Рубцовск",81.21,51.52,161],
    ["Салават",55.93,53.37,159],
    ["Находка",77.52,67.75,159],
    ["Гомбеде-Кавус",55.171,37.252,159],
    ["Майкоп",40.12,44.61,158],
    ["Мелитополь",35.377,46.838,158],
    ["Оденсе",10.383,55.4,158],
    ["Тирасполь",29.64,46.853,157],
    ["Рустави",45.05,41.57,157],
    ["Кашмер",58.451,35.181,157],
    ["Истаравшан",69.001,39.922,156],
    ["Афьонкарахисар",30.55,38.75,156],
    ["Зонгулдак",31.78,41.43,156],
    ["Ливорно",10.302,43.551,156],
    ["Сибиу",24.137,45.797,155],
    ["Орду",37.87,41,155],
    ["Фоджа",15.56,41.46,155],
    ["Шкодер",19.519,42.068,155],
    ["Инсбрук",11.41,47.28,155],
    ["Борисов",28.492,54.226,155],
    ["Батуми",41.63,41.6,155],
    ["Антакья",36.117,36.233,154],
    ["Ковров",41.33,56.36,154],
    ["Нусайбин",41.218,37.075,152],
    ["Новокуйбышевск",49.92,53.12,152],
    ["Керчь",36.488,45.369,152],
    ["Ушак",29.42,38.68,152],
    ["Лимож",1.25,45.83,152],
    ["Бельцы",27.905,47.759,151],
    ["Мероге",46.22,37.42,151],
    ["Мсила",4.545,35.7,150],
    ["Ужгород",22.25,48.63,150],
    ["Ургенч",60.64,41.56,150],
    ["Хива",60.356,41.391,149],
    ["Тыргу-Муреш",24.558,46.558,149],
    ["Перуджа",12.39,43.11,149],
    ["Джиджель",5.766,36.822,148],
    ["Гюмри",43.847,40.789,148],
    ["Актау",51.142,43.69,147],
    ["Коломна",38.785,55.08,147],
    ["Медеа",2.77,36.27,147],
    ["Тронхейм",10.417,63.417,147],
    ["Экс-ан-Прованс",5.45,43.52,146],
    ["Перпиньян",2.9,42.7,146],
    ["Брюгге",3.23,51.22,146],
    ["Кучан",58.501,37.112,145],
    ["Подгорица",19.266,42.466,145],
    ["Тизи-Узу",4.046,36.712,144],
    ["Секешфехервар",18.408,47.195,144],
    ["Кайруан",10.1,35.68,144],
    ["Ле-Ман",0.203,48.004,144],
    ["Талль-Афар",42.45,36.376,144],
    ["Тузла",18.68,44.55,144],
    ["Ипсуич",1.17,52.07,143],
    ["Амьен",2.3,49.9,143],
    ["Стара-Загора",25.623,42.423,143],
    ["Пятигорск",43.09,44.08,142],
    ["Арзамас",43.8,55.4,142],
    ["Дуррес",19.448,41.318,142],
    ["Алтай",88.117,47.867,142],
    ["Арнем",5.923,51.988,141],
    ["Бордж-Бу-Арреридж",4.765,36.078,140],
    ["Орехово-Зуево",38.98,55.82,140],
    ["Альметьевск",52.32,54.9,140],
    ["Бизерта",9.855,37.29,139],
    ["Гёттинген",9.92,51.52,139],
    ["Бремерхафен",8.58,53.55,137],
    ["Ираклион",25.13,35.325,137],
    ["Дьёр",17.63,47.7,136],
    ["Бая-Маре",23.579,47.659,136],
    ["Оулу",25.47,65,136],
    ["Серпухов",37.43,54.93,135],
    ["Орша",30.422,54.515,135],
    ["Хертогенбос",5.317,51.683,134],
    ["Невинномысск",41.95,44.62,134],
    ["Равенна",12.22,44.42,134],
    ["Заху",42.687,37.145,134],
    ["Сук-Ахрас",7.95,36.29,134],
    ["Шяуляй",23.325,55.939,133],
    ["Уппсала",17.64,59.86,133],
    ["Первоуральск",59.955,56.91,133],
    ["Кисловодск",42.72,43.91,132],
    ["Димитровград",49.56,54.25,132],
    ["Ополе",17.931,50.685,131],
    ["Имамшехр",54.963,36.423,131],
    ["Муром",42.04,55.57,131],
    ["Бузэу",26.807,45.157,130],
    ["Новомосковск",38.289,54.011,130],
    ["Никополь",34.406,47.567,130],
    ["Феррара",11.61,44.85,130],
    ["Пинск",26.094,52.128,130],
    ["Токат",36.563,40.306,129],
    ["Эрзинджан",39.493,39.753,129],
    ["Идлиб",36.632,35.93,128],
    ["Эль-Хасака",40.75,36.483,128],
    ["Карабюк",32.6,41.2,128],
    ["Безансон",6.03,47.23,128],
    ["Кембридж",0.117,52.2,128],
    ["Камышин",45.4,50.08,128],
    ["Лариса",22.42,39.63,128],
    ["Кокшетау",69.42,53.3,128],
    ["Паневежис",24.37,55.74,127],
    ["Эльблонг",19.403,54.154,127],
    ["Экибастуз",75.32,51.73,127],
    ["Таррагона",1.25,41.12,126],
    ["Эдирне",26.57,41.67,126],
    ["Нефтекамск",54.263,56.084,126],
    ["Леуварден",5.783,53.25,125],
    ["Дрогобыч",23.499,49.344,124],
    ["Лисичанск",38.427,48.92,124],
    ["Злин",17.65,49.23,124],
    ["Семнан",53.374,35.555,124],
    ["Рудный",63.13,52.953,124],
    ["Гельма",7.428,36.466,123],
    ["Сиракуза",15.29,37.07,123],
    ["Маастрихт",5.677,50.853,122],
    ["Текирдаг",27.51,40.991,122],
    ["Ольборг",9.917,57.034,122],
    ["Алмалык",69.595,40.85,121],
    ["Манбидж",37.956,36.527,120],
    ["Караман",33.215,37.182,120],
    ["Сассари",8.57,40.73,120],
    ["Тетово",20.97,42.009,119],
    ["Удине",13.24,46.07,119],
    ["Бердянск",36.787,46.757,118],
    ["Зелёна-Гура",15.5,51.95,118],
    ["Плевен",24.613,43.424,118],
    ["Ачинск",90.5,56.27,117],
    ["Выборг",28.755,60.704,117],
    ["Нежин",31.89,51.054,116],
    ["Черкесск",42.06,44.29,116],
    ["Елец",38.5,52.58,115],
    ["Набуль",10.73,36.46,115],
    ["Куляб",69.776,37.921,115],
    ["Сиирт",41.933,37.944,114],
    ["Каменец-Подольский",26.581,48.684,114],
    ["Марибор",15.65,46.54,114],
    ["Ботошани",26.66,47.748,114],
    ["Берум",11.347,59.913,113],
    ["Кечкемет",19.7,46.9,113],
    ["Тобольск",68.265,58.2,113],
    ["Сату-Маре",22.885,47.792,112],
    ["Токмак",75.285,42.83,112],
    ["Нефтеюганск",72.608,61.092,112],
    ["Мозырь",29.272,52.046,112],
    ["Зволле",6.097,52.524,111],
    ["Даугавпилс",26.51,55.88,111],
    ["Волос",22.95,39.37,110],
    ["Балканабад",54.365,39.512,110],
    ["Буира",3.9,36.38,110],
    ["Ноябрьск",75.617,63.167,110],
    ["Сомбатхей",16.629,47.225,109],
    ["Сергиев Посад",38.17,56.33,109],
    ["Батайск",39.745,47.137,109],
    ["Ленинск-Кузнецкий",86.17,54.66,109],
    ["Сольнок",20.179,47.186,109],
    ["Октябрьский",53.46,54.46,108],
    ["Капошвар",17.8,46.367,108],
    ["Маскара",0.14,35.4,108],
    ["Рымнику-Вылча",24.383,45.11,107],
    ["Вестерос",16.558,59.609,107],
    ["Чапаевск",49.724,52.974,107],
    ["Барлетта",16.27,41.32,107],
    ["Кошалин",16.183,54.2,107],
    ["Каган",64.546,39.721,107],
    ["Обнинск",36.62,55.08,107],
    ["Тренто",11.12,46.08,107],
    ["Пардубице",15.76,50.04,107],
    ["Люксембург",6.13,49.612,107],
    ["Дробета-Турну-Северин",22.666,44.646,106],
    ["Новотроицк",58.33,51.2,106],
    ["Намюр",4.87,50.47,106],
    ["Элиста",44.209,46.329,106],
    ["Жезказган",67.77,47.78,104],
    ["Соликамск",56.75,59.67,100],
    ["Серов",60.585,59.615,98],
    ["Новый Уренгой",76.633,66.083,94],
    ["Талдыкорган",78.4,45,88],
    ["Троицк",61.57,54.106,82],
    ["Асбест",61.458,57.023,81],
    ["Балхаш",74.95,46.853,81],
    ["Шадринск",63.633,56.084,79],
    ["Сарканд",79.915,45.42,76],
    ["Чусовой",57.813,58.293,72],
    ["Ишим",69.45,56.15,67],
    ["Ханты-Мансийск",69.002,61.002,67],
    ["Кунгур",56.954,57.435,66],
    ["Полевской",60.188,56.443,65],
    ["Краснотурьинск",60.208,59.762,64],
    ["Сибай",58.639,52.709,61],
    ["Когалым",74.494,62.045,58],
    ["Нижняя Тура",59.798,58.644,56],
    ["Аркалык",66.898,50.242,55],
    ["Нягань",65.381,62.147,52],
    ["Кыштым",60.56,55.7,50],
    ["Чугучак",82.95,46.75,49],
    ["Верхняя Салда",60.55,58.05,48],
    ["Мегион",76.095,61.061,48],
    ["Житикара",61.24,52.193,46],
    ["Надым",72.515,65.53,46],
    ["Печора",57.209,65.159,46],
    ["Аягуз",80.43,47.965,45],
    ["Усинск",57.403,65.923,45],
    ["Алапаевск",61.692,57.847,44],
    ["Стрежевой",77.578,60.733,44],
    ["Артёмовский",61.87,57.365,44],
    ["Камень-на-Оби",81.339,53.794,44],
    ["Красноуфимск",57.759,56.599,43],
    ["Еманжелинск",61.294,54.749,42],
    ["Гай",58.454,51.475,41],
    ["Тавда",65.258,58.054,39],
    ["Урай",64.755,60.14,39],
    ["Обь",82.708,54.998,39],
    ["Аша",57.273,54.998,38],
    ["Салехард",66.61,66.535,38],
    ["Североуральск",59.962,60.157,36],
    ["Жаркент",79.98,44.162,36],
    ["Байконур",63.241,45.691,36],
    ["Ялуторовск",66.298,56.674,35],
    ["Атбасар",68.348,51.822,35],
    ["Славгород",78.67,53.005,34],
    ["Верхний Уфалей",60.231,56.066,33],
    ["Аральск",61.667,46.8,33],
    ["Барабинск",78.352,55.357,31],
    ["Губаха",57.589,58.869,31],
    ["Карпинск",60.01,59.76,30],
    ["Медногорск",57.579,51.419,30],
    ["Шиели",66.75,44.167,29],
    ["Карталы",60.682,53.047,28],
    ["Невьянск",60.215,57.49,28],
    ["Алейск",82.778,52.492,28],
    ["Карасук",78.022,53.727,28],
    ["Кандыагаш",57.445,49.473,28],
    ["Алга",57.335,49.903,28],
    ["Шемонаиха",81.905,50.632,27],
    ["Колпашево",82.907,58.311,27],
    ["Шалкар",59.614,47.836,27],
    ["Бакал",58.796,54.946,26],
    ["Тара",74.378,56.898,26],
    // Дополнения к базовой карте. Центры населённых пунктов, без адресов.
    // dateandtime.info/ru/citycoordinates.php?id=498525 и poehali.net/point/5463/
    ["Саров",43.324,54.936,88],
    ["Приозерск",30.125,61.039,18],
    // ru.wikipedia.org/wiki/Людиново и Первомайское_(Ленинградская_область)
    ["Людиново",34.467,53.867,36],
    ["Первомайское",29.738,60.358,5]
  ];
})();
