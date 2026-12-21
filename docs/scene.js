// Одна сетка и общий штрих у элементов управления и технических значков.
const paths = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  plug: '<rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="var(--teal)" fill-opacity=".08"/><circle cx="12" cy="12" r="6.8"/><path class="detail" stroke="var(--teal)" stroke-width="2.7" d="M9.6 12h.1m4.5 0h.1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
  phone: '<path d="M7.8 3.2 10 7.6a1.5 1.5 0 0 1-.3 1.8l-1.6 1.4a14.6 14.6 0 0 0 5.2 5.1l1.5-1.6a1.6 1.6 0 0 1 1.8-.3l4.2 2.2a1.6 1.6 0 0 1 .8 1.9c-.8 2.9-2.7 4-5.8 3C10 19.3 4.7 14 2.9 8.3c-1-3.1.1-5.1 3-5.9a1.6 1.6 0 0 1 1.9.8Z"/>',
  cart: '<path d="M2 3h2.5a1 1 0 0 1 1 .8l2.2 11a1.5 1.5 0 0 0 1.5 1.1h8.6a2 2 0 0 0 2-1.5l1.8-7.5H6.3"/><circle cx="9.5" cy="20" r="1.15"/><circle cx="18" cy="20" r="1.15"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  heart: '<path d="M20.1 5.4a5.4 5.4 0 0 0-7.6 0l-.5.6-.6-.6a5.4 5.4 0 0 0-7.6 7.7l7.5 7.2a1 1 0 0 0 1.4 0l7.4-7.2a5.4 5.4 0 0 0 0-7.7Z"/>',
  share: '<path d="M8.2 6 12 2.2 15.8 6M12 2.5v12M7.5 9.5H5.8A1.8 1.8 0 0 0 4 11.3v8A1.7 1.7 0 0 0 5.7 21h12.6a1.7 1.7 0 0 0 1.7-1.7v-8a1.8 1.8 0 0 0-1.8-1.8h-1.7"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2.6"/><path d="M15.5 5.5V5c0-1.1-.9-2-2-2h-8A2.5 2.5 0 0 0 3 5.5v8c0 1.1.9 2 2 2h.5"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  length: '<path d="M2 4.5v15M22 4.5v15"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="M5.5 12h13M9 8.5 5.5 12 9 15.5m6-7 3.5 3.5-3.5 3.5"/>',
  diameter: '<circle cx="12" cy="12" r="8" fill="var(--teal)" fill-opacity=".08"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="M3 21 21 3"/>',
  bore: '<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2"/><circle class="detail" cx="12" cy="12" r="4.3" stroke="var(--teal)" stroke-width="2" fill="var(--teal)" fill-opacity=".12"/>',
  power: '<path d="m13.6 2-9.4 12h6.7l-.7 8 9.6-12h-6.9Z" fill="var(--teal)" fill-opacity=".14"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="m4 8 3-4m10 16 3-4"/>',
  bed: '<path d="M2.5 7.5h3v5H12v-5h3V21h-3v-5.5H5.5V21h-3ZM15 7.5l6.5-4v13.6L15 21M2.5 7.5l6.5-4h3l-6.5 4M12 7.5l6.5-4h3" fill="var(--teal)" fill-opacity=".09"/><path class="detail" stroke="var(--teal)" d="M18.3 9v7"/>',
  gear: '<path d="M10.3 2h3.4l.2 2.3 2.3 1 1.7-1.6 2.4 2.4-1.6 1.7 1 2.3 2.3.2v3.4l-2.3.2-1 2.3 1.6 1.7-2.4 2.4-1.7-1.6-2.3 1-.2 2.3h-3.4l-.2-2.3-2.3-1-1.7 1.6-2.4-2.4 1.6-1.7-1-2.3-2.3-.2v-3.4l2.3-.2 1-2.3-1.6-1.7 2.4-2.4 1.7 1.6 2.3-1Z"/><circle class="detail" cx="12" cy="12" r="3.7" stroke="var(--teal)" fill="var(--teal)" fill-opacity=".12"/>',
  display: '<rect x="2" y="3.5" width="20" height="13.5" rx="2.2"/><path d="M12 17v3.5m-4 0h8M16 7v6"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="M6 8.5h6M6 12h4"/>',
  tool: '<path d="M4 8h14v3h-7v6h7v3H4ZM11 8V3h8" fill="var(--teal)" fill-opacity=".09"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="M14 14h6l2-1"/>',
  gauge: '<circle cx="12" cy="10" r="8"/><path d="M12 2v2M4 10h2m12 0h2M12 18v4m-2.5-3h5"/><g class="detail" stroke="var(--teal)"><path d="m10.5 11.5 5-5" stroke-width="2"/><circle cx="12" cy="10" r=".7" fill="var(--teal)"/></g>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5m-9 5v10" fill="var(--teal)" fill-opacity=".07"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="m7.5 4.5 9 5v4"/>',
  ruler: '<g transform="rotate(-45 12 12)"><rect x="1" y="7.5" width="22" height="9" rx="1.5" fill="var(--teal)" fill-opacity=".08"/><path class="detail" stroke="var(--teal)" d="M5 7.5v3m3.5-3v4.5M12 7.5v3m3.5-3v4.5M19 7.5v3"/></g>',
  tag: '<path d="M3 5a2 2 0 0 1 2-2h6l9.4 9.4a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0L3 11Z" fill="var(--teal)" fill-opacity=".09"/><circle class="detail" cx="8" cy="8" r="1.6" stroke="var(--teal)" stroke-width="2"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M7 10.5h7m-3.5-3.5v7"/>',
  truck: '<path d="M2 7V6a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 14 6v11H9M4.5 17H2v-1m12-8.5h4.5l3.5 5V17h-2m-6-4.5h8M14 17h1.5"/><circle cx="6.75" cy="17.5" r="2.25"/><circle cx="17.75" cy="17.5" r="2.25"/><path class="detail" stroke="var(--teal)" stroke-width="2" d="M1.5 10h7m-6 3h4"/>',
  store: '<path d="M4 11v9h16v-9M9.8 20v-6h4.4v6M4.6 4h14.8l2.2 5.2a2.43 2.43 0 0 1-4.8 0 2.43 2.43 0 0 1-4.8 0 2.43 2.43 0 0 1-4.8 0 2.43 2.43 0 0 1-4.8 0L4.6 4Z"/>',
  card: '<rect x="2" y="4.5" width="20" height="15" rx="2.5" fill="var(--teal)" fill-opacity=".07"/><path d="M2 9h20"/><path class="detail" stroke="var(--teal)" stroke-width="2.2" d="M6 15h4"/>',
  qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 0v4h3m4 0h-.1M21 14h-.1M6.5 6.5h.1m11 0h.1m-11.2 11h.1"/>',
  receipt: '<path d="M5 22V2l3.5 2L12 2l3.5 2L19 2v20l-3.5-2-3.5 2-3.5-2Z M8.5 9h7m-7 3.5h7m-7 3.5H12"/>',
  shield: '<path d="M12 2 4 5.2V11q0 7.2 8 11 8-3.8 8-11V5.2L12 2Z" fill="var(--teal)" fill-opacity=".09"/><path class="detail" stroke="var(--teal)" stroke-width="2.2" d="m8.5 11.8 2.3 2.4 4.9-5.1"/>',
  telegram: '<path fill="currentColor" stroke="none" d="M2 11.1 20.6 3.8c1.2-.4 1.8.2 1.5 1.7l-3 14.1c-.2 1.1-.9 1.4-1.9.8L10 15.2c-.7-.5-.7-1 .1-1.7l7.2-6.4c.4-.4.1-.6-.3-.3L7.8 12.6c-.8.5-1.3.6-2.2.3l-3.4-1c-1.2-.3-1.2-.4-.2-.8Z"/>',
  vk: '<path fill="currentColor" stroke="none" d="M1 5.7h3.7c.5 4.4 2.3 7.4 5.1 8.4V5.7h3.6v4.8c2.6-.3 4.5-2.9 5.2-4.8h3.7c-.8 2.7-2.7 5-4.6 6 2.1 1 4.4 3.2 5.3 6.6h-4c-.8-2.1-2.8-4.4-5.6-4.7v4.7h-.8C5.7 18.3 1.7 13.7 1 5.7Z"/>',
  youtube: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 4.3c-2.5 0-5.6 0-7.9.4a3.1 3.1 0 0 0-2.6 2.6 27 27 0 0 0 0 9.4 3.1 3.1 0 0 0 2.6 2.6c2.3.4 5.4.4 7.9.4s5.6 0 7.9-.4a3.1 3.1 0 0 0 2.6-2.6 27 27 0 0 0 0-9.4 3.1 3.1 0 0 0-2.6-2.6c-2.3-.4-5.4-.4-7.9-.4ZM10 8.5v7l6-3.5Z"/>',
  arrowUp: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  arrowOut: '<path d="M5 19 19 5M7 5h12v12"/>',
  chat: '<path d="M21.5 11.4a9.2 9.2 0 0 1-9.5 9q-2.3 0-4.1-.9l-5 1.7 1.4-4.9a8.6 8.6 0 0 1-1.8-4.9 9.2 9.2 0 0 1 9.5-9 9.2 9.2 0 0 1 9.5 9Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.2"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m4 0-1 13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 4v7m4-7v7"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  check: '<path d="m4 12 5 5L20 6"/>'
};

function drawIcons(root = document) {
  for (const icon of root.querySelectorAll('i[data-icon]')) {
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[icon.dataset.icon] + '</svg>';
  }
}
// Пиктограммы в той же сетке 24 × 24 и с тем же техническим акцентом, что у V3.
Object.assign(paths,{
  pin: '<path d="M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  mapPin: '<path d="M19.5 9.5C19.5 14.5 12 22 12 22S4.5 14.5 4.5 9.5a7.5 7.5 0 0 1 15 0Z"/><circle class="detail" cx="12" cy="9.5" r="2.8" stroke="var(--teal)" fill="var(--teal)" fill-opacity=".09"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M3.5 21c0-4.3 3.3-7 8.5-7s8.5 2.7 8.5 7"/>',
  photos: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 16 5-5 5 5 3-3 5 5"/><circle cx="15.3" cy="9.5" r="1"/>',
  reset: '<path d="M3 4v6h6M3.3 10a9 9 0 1 1 .8 6"/>',
  list: '<path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  review: '<path d="M16 4h3q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h3"/><rect x="8" y="2" width="8" height="5" rx="1"/><path stroke="var(--teal)" stroke-width="2" d="m8 14 2.7 2.7 5.5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/><path stroke="var(--teal)" d="m9 15 2 2 4-4"/>',
  masters: '<circle cx="9.4" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2m-11 0v-2m7 0v2"/><path d="M16 4.4a4 4 0 0 1 0 7.3M18 14a5 5 0 0 1 4 5v2" stroke="var(--teal)"/>',
  atlas:'<path d="M8.5 5.2 2 2.6v16.2l6.5 2.5 7-2.6 6.5 2.5v-8M8.5 10v11m7-5v2.5"/><g stroke="var(--teal)"><path d="M21 7c0 3-5.5 8-5.5 8S10 10 10 7a5.5 5.5 0 0 1 11 0Z" fill="var(--teal)" fill-opacity=".09"/><circle cx="15.5" cy="7" r="1.7"/></g>',
  lathe:'<path d="M2 18h20v2.5H2zm1 0V6.5h5V18m0-7.5h2.5V14H8m11 1v-5h2.5v5M3 10h5M4.6 6V3.5M11 12h8m-6 3.5h9V18"/><path stroke="var(--teal)" d="M12.5 6H21m-5.5-2.5-3 2.5 3 2.5M5.5 13.5v1.2"/>',
  pointer:'<path d="m8 8 13 5-5 2 5 5-1 1-5-5-2 5Z"/><path stroke="var(--teal)" d="M8 2v2m-6 4h2M3.5 3.5 5 5m7 0 1.5-1.5m-10 10L5 12"/>',
  talk:'<path d="M19 11a8 8 0 0 1-8 8q-2 0-4-1l-5 2 1.5-5A8 8 0 1 1 19 11Z"/><path d="M20 8.5a7 7 0 0 1 1 9l1 4-4.5-1.5-2.5.7"/><path stroke="var(--teal)" stroke-width="2.5" d="M7.5 11h.1m3.3 0h.1m3.3 0h.1"/>'
});
window.icon = (name,size=20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
drawIcons();

// Исходный снимок 06. Контур в родных координатах фотографии, без перерисовки деталей.
// Поверхность и линии связи — отдельные слои интерфейса.
window.graphiteScene = function(cover, owners) {
  const links = [2,9,5].map(id=>owners.find(o=>o.id===id));
  const product = catalogImages['rc210h400dmax-1.webp'];
  const trace = `M378 879 L378 586 395 552 458 555 458 497 487 498 488 407 484 405 485 361 490 360 491 342 495 331 508 329 508 318 489 314 483 293 448 122 475 93 482 92 756 122 Q765 123 768 139 L808 300 Q808 311 775 330 L751 331 724 343 663 346 660 336 645 348 645 358 654 359 654 405 644 406 644 425 636 427 628 425 628 414 621 405 515 405 515 500 594 499 598 493 626 492 Q627 471 649 482 Q662 485 663 499 L669 512 684 484 844 491 868 549 941 550 942 526 909 495 910 493 987 493 1040 533 Q1046 523 1052 528 L1070 545 1108 545 1129 584 1171 584 Q1181 553 1209 559 Q1243 578 1230 629 Q1246 627 1244 640 L1204 641 Q1182 641 1173 620 L1159 621 1170 656 1184 660 1184 690 1191 705 1228 704 1233 710 1277 709 1280 714 1280 724 1265 726 1265 754 1273 757 1281 775 1276 789 1258 792 1256 801 1236 804 1232 846 1323 859 1322 874 565 966 398 915 398 898 441 894 Z
  M513 334 L584 342 612 323 621 338 627 341 628 358 515 360Z
  M777 501 L833 502 Q839 503 842 514 L859 550 834 552 Q827 535 778 539 L769 519 Z`;
  cover.innerHTML = `<div class="geo-scene">
    <div class="relief"></div>
    <svg class="paths" viewBox="0 0 720 470" fill="none" aria-hidden="true" preserveAspectRatio="none">
      <g stroke="#86cafe" stroke-width="1">
        <path opacity=".23" d="M75 187Q305 -23 497 86T655 232M75 187Q490 441 655 232M75 187Q348 67 655 232"/>
        <path class="route" stroke="#61ecd6" stroke-dasharray="4 7" d="M75 187Q305 -23 497 86T655 232"/>
        <g opacity=".24" stroke-dasharray="1 5"><path d="M6 187H696M14 232H712M75 68V397M497 10V396M655 48V397"/></g>
        <ellipse cx="371" cy="369" rx="299" ry="62" opacity=".22" transform="rotate(-4 371 369)"/>
        <ellipse cx="371" cy="369" rx="276" ry="55" opacity=".33" stroke-dasharray="2 6" transform="rotate(-4 371 369)"/>
      </g>
    </svg>
    <div class="machine-shadow"></div>
    <svg viewBox="358 68 988 921" class="machine" role="img" aria-label="Токарный станок WEISAN">
      <defs>
        <clipPath id="machine-outline">
          <path d="${trace}" clip-rule="evenodd"/>
        </clipPath>
        <clipPath id="flex">
          <path d="M474 263Q369 379 487 458L488 452Q377 380 478 268Z M482 289Q325 416 487 487L487 482Q337 418 484 295Z M513 475L539 495 532 496 513 482Z"/>
        </clipPath>
      </defs>
      <image href="${product}" width="1680" height="1119" clip-path="url(#machine-outline)"/>
      <image href="${product}" width="1680" height="1119" clip-path="url(#flex)"/>
      <path d="M909 493L988 493 1051 543 973 546Z" fill="#192d406e"/>
    </svg>
    ${links.map((o,i)=>`<button class="city-link city-${i}" data-owner="${o.id}" aria-label="Открыть анкету — ${o.city}, ${o.name}">
      <span><i></i>${o.city} ${icon('arrowOut',14)}</span></button>`).join('')}
  </div>`;
};
