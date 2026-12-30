'use strict';
const chapters = [...document.querySelectorAll('.chapter')];
const status = document.querySelector('#chapter-status');
const nextChapter = document.querySelector('#chapter-next');
const previousChapter = document.querySelector('#chapter-previous');
const portrait = document.querySelector('.portrait');
let previewTimer;
let lensFrame = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)');
let current = -1;
let lastWheel = 0;
let gestureStart;

document.body.classList.add('enhanced');
function show(index, updateHistory = true, focus = false) {
  const chapter = chapters[index];
  if (!chapter || index === current) return;
  if (chapters[current]?.contains(document.activeElement)) focus = true;
  document.body.dataset.direction = index < current ? 'back' : 'forward';
  current = index;
  chapters.forEach((panel, position) => {
    panel.classList.toggle('active', position === index);
    panel.inert = position !== index;
  });
  document.body.dataset.chapter = chapter.id;
  status.textContent = (index + 1) + ' / ' + chapters.length + ' · ' + chapter.dataset.name;
  if (updateHistory) history.replaceState(null, '', chapterUrl(chapter.id));
  nextChapter.hidden = index === chapters.length - 1;
  previousChapter.hidden = index === 0;
  if (chapter.id === 'intro') previewPortrait();
  else {
    stopPortraitPreview();
    releaseLens();
  }
  window.scrollTo(0, 0);
  if (focus) chapter.querySelector('h1,h2').focus({preventScroll:true});
}
function chapterUrl(id) {
  const url = new URL(location.href);
  url.searchParams.delete('demo');
  url.hash = id && id !== 'intro' ? id : '';
  return url;
}
const cleanUrl = chapterUrl(location.hash.slice(1));
if (cleanUrl.href !== location.href) history.replaceState(null, '', cleanUrl);
function fromHash() {
  show(Math.max(0, chapters.findIndex(chapter => '#' + chapter.id === location.hash)), false);
}
chapters.forEach(chapter => chapter.querySelector('h1,h2').tabIndex = -1);
fromHash();
nextChapter.addEventListener('click', () => show(current + 1, true, true));
previousChapter.addEventListener('click', () => show(current - 1, true, true));
window.addEventListener('hashchange', fromHash);
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  show(chapters.findIndex(chapter => '#' + chapter.id === link.hash), true, true);
}));

function canAdvance(direction) {
  const root = document.documentElement;
  return direction > 0 ? scrollY + innerHeight >= root.scrollHeight - 16 : scrollY <= 3;
}
window.addEventListener('wheel', event => {
  if (event.ctrlKey || Math.abs(event.deltaY) < 4 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const now = performance.now();
  const newGesture = now - lastWheel > 220;
  lastWheel = now;
  const direction = Math.sign(event.deltaY);
  if (!canAdvance(direction)) return;
  event.preventDefault();
  if (newGesture) show(current + direction);
}, {passive:false});
window.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;

  const space = event.code === 'Space' || event.key === ' ';
  if (space && (!desktopPointer.matches || target.closest('button,a,[role="button"]'))) return;
  if (event.key === 'Home' || event.key === 'End') {
    if (target.closest('button')) return;
    event.preventDefault();
    show(event.key === 'Home' ? 0 : chapters.length - 1, true, true);
    return;
  }

  const forward = ['ArrowDown','PageDown','ArrowRight'].includes(event.key);
  const backward = ['ArrowUp','PageUp','ArrowLeft'].includes(event.key);
  const direction = space ? (event.shiftKey ? -1 : 1) : forward ? 1 : backward ? -1 : 0;
  const direct = desktopPointer.matches && (space || ['ArrowDown','ArrowUp'].includes(event.key));
  if (!direction || (!direct && !canAdvance(direction))) return;
  event.preventDefault();
  if (!event.repeat) show(current + direction, true, true);
});
window.addEventListener('touchstart', event => {
  if (event.target.closest('#theme') || event.touches.length !== 1) { gestureStart = null; return; }
  const touch = event.touches[0];
  gestureStart = {x:touch.clientX,y:touch.clientY,top:canAdvance(-1),bottom:canAdvance(1)};
}, {passive:true});
window.addEventListener('touchend', event => {
  if (!gestureStart) return;
  const touch = event.changedTouches[0];
  const delta = gestureStart.y - touch.clientY;
  if (Math.abs(delta) > 65 && Math.abs(gestureStart.x - touch.clientX) < Math.abs(delta) && (delta > 0 ? gestureStart.bottom : gestureStart.top)) show(current + Math.sign(delta));
  gestureStart = null;
}, {passive:true});
const header = document.querySelector('header');
function syncHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
}
syncHeaderHeight();
new ResizeObserver(syncHeaderHeight).observe(header);

function stopPortraitPreview() {
  clearTimeout(previewTimer);
  portrait.classList.remove('intro-preview');
}
function previewPortrait() {
  stopPortraitPreview();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || portrait.classList.contains('revealed')) return;
  portrait.style.removeProperty('--lens-x');
  portrait.style.removeProperty('--lens-y');
  previewTimer = setTimeout(() => {
    portrait.classList.add('intro-preview');
    previewTimer = setTimeout(stopPortraitPreview, 1250);
  }, 560);
}
function positionLens(event) {
  const bounds = portrait.getBoundingClientRect();
  portrait.style.setProperty('--lens-x', event.clientX - bounds.left + 'px');
  portrait.style.setProperty('--lens-y', event.clientY - bounds.top + 'px');
}
function trackLens(event) {
  if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
  if (!portrait.classList.contains('lens-tracking')) {
    positionLens(event);
    portrait.classList.add('lens-tracking');
    stopPortraitPreview();
    return;
  }
  cancelAnimationFrame(lensFrame);
  lensFrame = requestAnimationFrame(() => positionLens(event));
}
function releaseLens() {
  cancelAnimationFrame(lensFrame);
  portrait.classList.remove('lens-tracking');
}
portrait.addEventListener('pointerenter', trackLens);
portrait.addEventListener('pointermove', trackLens);
portrait.addEventListener('pointerleave', releaseLens);
portrait.addEventListener('pointercancel', releaseLens);
portrait.addEventListener('click', event => {
  stopPortraitPreview();
  if (event.detail > 0) positionLens(event);
  else {
    portrait.style.removeProperty('--lens-x');
    portrait.style.removeProperty('--lens-y');
  }
  const revealed = portrait.classList.toggle('revealed');
  portrait.setAttribute('aria-pressed', String(revealed));
});
portrait.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    portrait.classList.remove('revealed');
    portrait.setAttribute('aria-pressed', 'false');
  }
});

const translations = {
  intro: ['HÀ NỘI, VIỆT NAM', 'PhapLe', 'Lập trình viên Full-stack<br><em>Tích hợp AI</em>', 'Tôi xây dựng ứng dụng web, tích hợp AI và tự động hóa quy trình.', 'Xem kỹ năng ↓'],
  expertise: ['CHUYÊN MÔN', 'Kỹ năng <em>kỹ thuật</em>', '<strong>Web full-stack</strong>Next.js, TypeScript, Tailwind CSS, Node.js, NestJS, MySQL', '<strong>AI và tự động hóa</strong>RAG, chatbot, API AI, OpenClaw, n8n', '<strong>Triển khai</strong>Docker, Linux, Nginx, Git, REST API', '<strong>Làm việc nhóm</strong>Làm rõ yêu cầu, xử lý lỗi production, đọc tài liệu tiếng Anh.', '<strong>Kỹ năng bổ trợ</strong>SEO cơ bản, tìm hiểu AEO và GEO.'],
  journey: ['2024–2028 · HỌC VẤN', 'Đại học<br>Thăng Long', 'Khoa học máy tính', 'Tập trung vào backend, cơ sở dữ liệu và tích hợp AI.'],
  arcanic: ['06/2025 – 08/2026 · KINH NGHIỆM', 'ARCANIC', 'Lập trình viên Full-stack', 'Phát triển tính năng với Next.js, NestJS và MySQL.', 'Xây dựng mẫu quy trình n8n và tích hợp RAG.', 'Tham gia phát triển hệ thống học tập AI cho học sinh trung học tại Singapore.'],
  'cham-van': ['09–11/2025 · DỰ ÁN', 'Chạm Vân', 'Lập trình viên Full-stack', 'Xây dựng website bán đồ gỗ thủ công.', 'Viết API quản lý sản phẩm và đơn hàng.', 'Tích hợp chatbot hỗ trợ khách hàng và lên lịch nội dung bằng n8n.'],
  '3bow': ['12/2025 – 02/2026 · KINH NGHIỆM', '3BOW<br>DIGITAL', 'Lập trình viên Web', 'Phát triển website doanh nghiệp và REST API với Next.js, Node.js, MySQL.', 'Triển khai với Docker, Linux và Nginx.', 'Tối ưu hiệu năng và quản lý dữ liệu backend.'],
  telegram: ['03–06/2026 · DỰ ÁN CÁ NHÂN', 'Telegram<br>Ads AI Bot', 'Lập trình viên tự động hóa AI', 'Dùng OpenClaw AI và API AI để xử lý nội dung quảng cáo, tự động hóa tác vụ SEO.'],
  community: ['CUỘC THI VÀ CỘNG ĐỒNG', 'AI thực chiến 2026', 'Thí sinh · Bảng 7', 'Có mặt trong phần giới thiệu Bảng 7.', 'Tham gia VPNT AI 2026.', 'Giới thiệu thí sinh Bảng 7 · AI thực chiến 2026', 'Phát sóng trên VTV2 · Mùa 2, Tập 9'],
  contact: ['LIÊN HỆ', 'Kết nối với tôi', 'Tôi đang tìm cơ hội phát triển Full-stack và tích hợp AI.', 'Gửi email ↗', 'LinkedIn ↗']
};
const chapterNames = ['Giới thiệu','Chuyên môn','Học vấn','ARCANIC','Chạm Vân','3BOW DIGITAL','Telegram Ads AI Bot','Cộng đồng','Liên hệ'];
const language = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const nav = document.querySelector('header nav');
const englishNames = chapters.map(chapter => chapter.dataset.name);
const localizedNodes = chapters.map(chapter => [...chapter.querySelectorAll('.copy h1,.copy h2,.copy p,.copy li,.copy a,figcaption')]);
const englishCopy = localizedNodes.map(nodes => nodes.map(node => node.innerHTML));
const evidence = document.querySelector('.community-evidence');
const evidenceImages = [...evidence.querySelectorAll('img')];
const englishAlts = evidenceImages.map(image => image.alt);
let locale = localStorage.getItem('phaple-language') === 'vi' ? 'vi' : 'en';
let theme = localStorage.getItem('phaple-theme') === 'light' ? 'light' : 'dark';

function updateThemeLabel() {
  const dark = theme === 'dark';
  const label = locale === 'vi'
    ? dark ? 'Nhấn giữ để đổi sang giao diện sáng' : 'Nhấn giữ để đổi sang giao diện tối'
    : dark ? 'Hold to switch to light mode' : 'Hold to switch to dark mode';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  themeButton.querySelector('.theme-hint').textContent = locale === 'vi' ? 'Giữ' : 'Hold';
  themeButton.setAttribute('aria-pressed', String(!dark));
  themeButton.querySelector('.theme-icon').textContent = dark ? '☾' : '☀';
}
function setTheme(value) {
  theme = value;
  document.documentElement.dataset.theme = value;
  localStorage.setItem('phaple-theme', value);
  updateThemeLabel();
}
function setLanguage(value) {
  locale = value;
  const vi = value === 'vi';
  document.documentElement.lang = value;
  document.title = vi ? 'PhapLe · Full-stack và AI' : 'PhapLe · Full-stack & AI';
  document.querySelector('meta[name="description"]').content = vi
    ? 'PhapLe, lập trình viên Full-stack và kỹ sư tích hợp AI tại Hà Nội.'
    : 'PhapLe, Full-stack Developer and AI Integration Engineer based in Hà Nội.';
  chapters.forEach((chapter,index) => {
    chapter.dataset.name = vi ? chapterNames[index] : englishNames[index];
    const copy = vi ? translations[chapter.id] : englishCopy[index];
    localizedNodes[index].forEach((node,position) => { node.innerHTML = copy[position]; node.hidden = copy[position] === ''; });
  });
  nav.setAttribute('aria-label', vi ? 'Các mục hồ sơ' : 'Portfolio chapters');
  nav.querySelectorAll('a').forEach((link,index) => {
    link.textContent = (vi ? ['Kỹ năng','Kinh nghiệm','Liên hệ'] : ['Skills','Experience','Contact'])[index];
  });
  portrait.setAttribute('aria-label', vi ? 'Xem avatar 3D của PhapLe' : 'Inspect PhapLe’s digital twin');
  portrait.querySelector('.portrait-label').textContent = vi ? 'Xem avatar 3D' : 'Reveal digital twin';
  evidence.setAttribute('aria-label', vi ? 'Minh chứng tham gia cuộc thi' : 'Competition participation evidence');
  evidenceImages.forEach((image,index) => { image.alt = vi ? [
    'PhapLe trong phần giới thiệu Bảng 7, có logo gốc của AI thực chiến',
    'Các đội thi trên sóng VTV2, AI thực chiến Mùa 2, Tập 9'
  ][index] : englishAlts[index]; });
  nextChapter.title = vi ? 'Phần tiếp theo' : 'Next chapter';
  nextChapter.setAttribute('aria-label', nextChapter.title);
  previousChapter.title = vi ? 'Phần trước' : 'Previous chapter';
  previousChapter.setAttribute('aria-label', previousChapter.title);
  previousChapter.parentElement.setAttribute('aria-label', vi ? 'Chuyển phần' : 'Chapter navigation');
  language.textContent = vi ? 'EN' : 'VI';
  language.setAttribute('aria-label', vi ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese');
  status.textContent = (current + 1) + ' / ' + chapters.length + ' · ' + chapters[current].dataset.name;
  localStorage.setItem('phaple-language', value);
  updateThemeLabel();
}
language.addEventListener('click', () => setLanguage(locale === 'en' ? 'vi' : 'en'));
setTheme(theme);
setLanguage(locale);

const holdDuration = 850;
let holdTimer;
let heldKey;
let drag;
let floatingPosition;
function cancelHold() {
  clearTimeout(holdTimer);
  themeButton.classList.remove('holding');
}
function beginHold() {
  cancelHold();
  themeButton.classList.add('holding');
  holdTimer = setTimeout(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
    cancelHold();
  }, holdDuration);
}
function moveTheme(x, y) {
  const bounds = themeButton.getBoundingClientRect();
  const maxX = Math.max(8, innerWidth - bounds.width - 8);
  const maxY = Math.max(8, innerHeight - bounds.height - 8);
  floatingPosition = {x:Math.max(8,Math.min(x,maxX)),y:Math.max(8,Math.min(y,maxY))};
  Object.assign(themeButton.style,{left:floatingPosition.x+'px',top:floatingPosition.y+'px',bottom:'auto'});
  themeButton.classList.toggle('hint-left', floatingPosition.x + bounds.width + 70 > innerWidth);
}
themeButton.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  const rect = themeButton.getBoundingClientRect();
  drag = {id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top,moved:false};
  themeButton.setPointerCapture(event.pointerId);
  beginHold();
});
themeButton.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx,dy) < 7) return;
  drag.moved = true;
  cancelHold();
  moveTheme(drag.left + dx, drag.top + dy);
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  themeButton.addEventListener(event, () => { drag = null; cancelHold(); });
}
themeButton.addEventListener('keydown', event => {
  if (![' ','Enter'].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) { heldKey = event.key; beginHold(); }
});
themeButton.addEventListener('keyup', event => {
  if (event.key !== heldKey) return;
  event.preventDefault();
  heldKey = null;
  cancelHold();
});
themeButton.addEventListener('blur', () => { heldKey = null; if (!drag) cancelHold(); });
window.addEventListener('resize', () => { if (floatingPosition) moveTheme(floatingPosition.x,floatingPosition.y); });
