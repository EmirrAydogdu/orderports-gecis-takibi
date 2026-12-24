"use strict";
const source = window.orderPortsData || {pages:[]};
const storageKey = 'orderports-migration-v2';
const fingerprint = JSON.stringify(source);
let data = JSON.parse(JSON.stringify(source));
let storageAvailable = true;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (saved && Array.isArray(saved.data?.pages)) {
    if (saved.fingerprint === fingerprint) data = saved.data;
    else {
      // Kategori eklenmeden önce tarayıcıda kaydedilen durumları koru.
      const previous = JSON.parse(saved.fingerprint);
      const comparable = value => JSON.stringify(value.pages.map(({name,migrated,erpConnected}) => ({name,migrated,erpConnected})));
      if (comparable(previous) === comparable(source)) {
        data.pages.forEach((page,index) => {
          const stored = saved.data.pages[index];
          if (stored?.name === page.name) { page.migrated = stored.migrated === true; page.erpConnected = stored.erpConnected === true; }
        });
      }
    }
  }
} catch { storageAvailable = false; }
const pages = Array.isArray(data.pages) ? data.pages : [];
const $ = selector => document.querySelector(selector);
const search = $('#search');
const migrationFilter = $('#migration-filter');
const erpFilter = $('#erp-filter');
let activeCategory = 'store';
const categories = ['store','admin','report'];
const categoryOf = page => categories.includes(page.category) ? page.category : 'admin';
let toastTimer;
function toast(message) { $('#toast').textContent = message; $('#toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 3200); }
function today() { return new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Istanbul'}).format(new Date()); }
function persist() {
  data.updatedAt = today();
  try { localStorage.setItem(storageKey, JSON.stringify({fingerprint, data})); storageAvailable = true;  }
  catch { storageAvailable = false;  }
}
function updateSummary() {
  const migrationPages = pages.filter(page => categoryOf(page) !== 'report');
  const completed = migrationPages.filter(page => page.migrated === true).length;
  const percent = migrationPages.length ? Math.round(completed / migrationPages.length * 100) : 0;
  $('#total-count').textContent = pages.length;
  $('#progress-label').textContent = `${completed} / ${migrationPages.length} sayfa`;
  $('#progress-fill').style.width = `${percent}%`;
  $('#percent').replaceChildren(document.createTextNode(String(percent)), Object.assign(document.createElement('span'), {textContent:'%'}));
}
function statusButton(page, field) {
  const migrated = field === 'migrated';
  const enabled = page[field] === true;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `status-button ${migrated ? (enabled ? 'completed' : 'pending') : (enabled ? 'connected' : 'disconnected')}`;
  button.setAttribute('aria-pressed', String(enabled));
  const text = migrated ? (enabled ? 'Geçiş yapıldı' : 'Geçiş yapılmadı') : (page[field] == null ? 'Belirtilmedi' : enabled ? 'Bağlantı var' : 'Bağlantı yok');
  button.setAttribute('aria-label', `${page.name}: ${text}. Değiştirmek için tıklayın.`);
  const symbol = document.createElement('span'); symbol.className = 'status-symbol'; symbol.setAttribute('aria-hidden','true'); symbol.textContent = enabled ? '✓' : '−';
  button.append(symbol, document.createTextNode(text));
  button.addEventListener('click', () => {
    const index = pages.indexOf(page);
    page[field] = !enabled;
    persist(); render();
    const next = document.querySelector(`[data-page="${index}"] [data-field="${field}"]`);
    if (next) next.focus();
    else $('#result-count').focus();
    toast(storageAvailable ? `${page.name} güncellendi.` : 'Değişiklik yapıldı ancak tarayıcıya kaydedilemedi.');
  });
  button.dataset.field = field;
  return button;
}
function render() {
  updateSummary();
  for (const category of categories) $('#'+category+'-count').textContent = pages.filter(page => categoryOf(page) === category).length;
  $('#report-note').hidden = activeCategory !== 'report';
  const categoryPages = pages.filter(page => categoryOf(page) === activeCategory);
  const query = search.value.trim().toLocaleLowerCase('tr-TR');
  const matches = categoryPages.filter(page => String(page.name).toLocaleLowerCase('tr-TR').includes(query)
    && (migrationFilter.value === 'all' || (page.migrated === true) === (migrationFilter.value === 'yes'))
    && (erpFilter.value === 'all' || page.erpConnected === (erpFilter.value === 'yes')));
  $('#page-rows').replaceChildren(...matches.map(page => {
    const row = document.createElement('tr'); row.dataset.page = pages.indexOf(page);
    const name = document.createElement('td');
    const wrapper = document.createElement('div'); wrapper.className = 'name-cell';
    const icon = document.createElement('span'); icon.className = 'page-icon'; icon.setAttribute('aria-hidden','true');
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 12h8M8 16h6"/></svg>';
    wrapper.append(icon, document.createTextNode(String(page.name))); if (page.category === 'report') {
      const origin = document.createElement('span'); origin.className = 'report-origin';
      origin.textContent = page.origin === 'store' ? 'Mağaza' : 'Admin';
      wrapper.append(origin);
    }
    name.append(wrapper); row.append(name);
    for (const field of ['migrated','erpConnected']) { const cell = document.createElement('td'); cell.append(statusButton(page,field)); row.append(cell); }
    return row;
  }));
  $('#empty-state').hidden = matches.length !== 0;
  $('#empty-state strong').textContent = categoryPages.length ? 'Sonuç bulunamadı' : 'Henüz sayfa eklenmedi';
  $('#empty-state p').textContent = categoryPages.length ? 'Aramayı veya filtreleri değiştirin.' : activeCategory === 'report' ? 'Rapor sayfalarını data.js dosyasına report kategorisiyle ekleyebilirsiniz.' : 'Bu kategoriye henüz sayfa eklenmedi.';
  $('#reset-filters').hidden = categoryPages.length === 0;
  $('#result-count').textContent = `${categoryPages.length} sayfadan ${matches.length} tanesi gösteriliyor`;
}
document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
  activeCategory = button.dataset.category;
  document.querySelectorAll('[data-category]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
  render();
}));
search.addEventListener('input',render);
migrationFilter.addEventListener('change',render);
erpFilter.addEventListener('change',render);
$('#result-count').setAttribute('tabindex','-1');
$('#reset-filters').addEventListener('click',() => {search.value='';migrationFilter.value='all';erpFilter.value='all';render();search.focus();});
document.addEventListener('keydown',event => {if(event.key==='/' && !event.ctrlKey && !event.metaKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){event.preventDefault();search.focus();}});
render();

