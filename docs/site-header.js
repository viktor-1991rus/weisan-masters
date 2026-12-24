// Все пути относительные, в том числе при публикации в подпапке GitHub Pages.
(() => {
  const header = document.currentScript.parentElement;
  const page = header.dataset.page;
  const current = name => page === name ? 'aria-current="page"' : '';
  // При открытии диалогов карты сохраняем место под обычную полосу
  // прокрутки. Наложенная полоса не должна сдвигать шапку.
  if (page === 'map') {
    const root = document.documentElement;
    const gutter = window.innerWidth - root.clientWidth;
    if (gutter && CSS.supports('scrollbar-gutter', 'stable')) root.style.scrollbarGutter = 'stable';
    else if (gutter) root.style.setProperty('--map-scrollbar', gutter + 'px');
  }
  const userIcon = `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21a9 7 0 0 1 18 0"/>
  </svg>`;
  // На карте открытием окна и состоянием кнопки управляет dialogs.js.
  const login = page === 'map'
    ? `<button class="site-login" id="account" type="button" aria-label="Войти">${userIcon}<span>Войти</span></button>`
    : `<a class="site-login" href="./?panel=login" aria-label="Войти">${userIcon}<span>Войти</span></a>`;

  header.innerHTML = `
    <div class="site-inner">
      <a class="brand" href="./" aria-label="WEISAN — Карта мастеров">
        <img src="./cabinet-logo.svg?v=2" width="276" height="97" alt="WEISAN">
      </a>
      <nav class="site-nav" aria-label="Основное меню">
        <a href="${page === 'map' ? '#search' : './'}" ${current('map')} aria-label="Карта мастеров">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8.5 4 3 6v15l6-2 6 2 6-2V6l-4-1.4M9 14v5m6-4v6"/>
            <path d="M17 7c0 3-4 7-4 7s-4-4-4-7a4 4 0 1 1 8 0Z"/><circle cx="13" cy="7" r="1.2"/>
          </svg>
          <span>Карта<span class="site-long"> мастеров</span></span>
        </a>
        <a href="./v3.html" ${current('product')} aria-label="Карточка станка">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 17h20v3H2zM3 17V6h6v11M9 8h2v5H9m2-2.5h5m5 6V9h-4v5h4M6 9v1m7 4v3m-1-3h3"/>
          </svg>
          <span class="site-long">Карточка станка</span><span class="site-short">Станок</span>
        </a>
        ${login}
        <a class="demo-link" href="${page === 'cabinet' ? '#account' : './cabinet.html'}" ${current('cabinet')}
           aria-label="Демо ЛК без регистрации" title="Открыть личный кабинет без регистрации">Демо ЛК</a>
      </nav>
    </div>`;
})();
