import { SEED, TRIP_START, TRIP_END, PLAN_VERSION } from './data.js';
import { findGuide } from './guide.js';
import { openPitch } from './pitch.js';
import { initExpenses, normalizeExpenses, renderExpenses, bindExpenses, expenseForm, voiceSheet, balanceText, totalSpentJpy } from './expenses.js';
import { initBookings, normalizeBookings, renderBookings, bindBookings, bookingCounts, nextBooking, syncReminders } from './bookings.js';

/* =========================================================
   STORE — tutto in localStorage
   ========================================================= */
const KEY = 'jt.state.v1';
const UI_KEY = 'jt.ui.v1';
const clone = (o) => JSON.parse(JSON.stringify(o));

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { console.warn('Stato non leggibile, uso i dati iniziali', e); }
  return normalize(clone(SEED));
}
function normalize(s) {
  const base = clone(SEED);
  s = s && typeof s === 'object' ? s : {};
  s.version = 1;
  s.settings = { ...base.settings, ...(s.settings || {}) };
  s.flights = s.flights || {};
  s.flights.outbound = { ...base.flights.outbound, ...(s.flights.outbound || {}) };
  s.flights.inbound = { ...base.flights.inbound, ...(s.flights.inbound || {}) };
  s.hotels = Array.isArray(s.hotels) ? s.hotels : base.hotels;
  s.days = s.days && typeof s.days === 'object' ? s.days : {};
  for (const d of tripDates()) if (!s.days[d]) s.days[d] = { title: '', stops: [] };
  for (const k of Object.keys(s.days)) {
    const day = s.days[k];
    day.title = day.title || '';
    day.stops = Array.isArray(day.stops) ? day.stops : [];
  }
  normalizeExpenses(s);
  normalizeBookings(s);
  return s;
}
let state = load();
let ui = (() => { try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch { return {}; } })();

function save(msg) {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (msg) toast(msg);
  } catch (e) {
    toast('⚠︎ Salvataggio non riuscito: memoria piena?');
  }
  renderLastSaved();
  clearTimeout(save._r); save._r = setTimeout(() => syncReminders(), 1500);
}
function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch {} }

/* =========================================================
   UTILITY
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = 's') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '');
const hasCoords = (o) => Number.isFinite(+o.lat) && Number.isFinite(+o.lng) && o.lat !== null && o.lng !== null && o.lat !== '' && o.lng !== '';

function tripDates() {
  const out = [];
  const d = new Date(TRIP_START + 'T12:00:00');
  const end = new Date(TRIP_END + 'T12:00:00');
  while (d <= end) { out.push(iso(d)); d.setDate(d.getDate() + 1); }
  return out;
}
function iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function allDates() { return Object.keys(state.days).sort(); }
const WD_IT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const WD_JA = ['日', '月', '火', '水', '木', '金', '土'];
const MONTHS_IT = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
function dateParts(k) {
  const d = new Date(k + 'T12:00:00');
  return { d, wd: WD_IT[d.getDay()], wdJa: WD_JA[d.getDay()], n: d.getDate(), m: MONTHS_IT[d.getMonth()] };
}
function fmtDate(k) {
  if (!k) return '';
  const p = dateParts(k);
  return `${p.wd} ${p.n} ${p.m}`;
}

const CATS = {
  visit: { label: 'Visita', ja: '観光', icon: '⛩' },
  walk: { label: 'Passeggiata', ja: '散歩', icon: '🚶' },
  food: { label: 'Ristorante', ja: '食事', icon: '🍣' },
  move: { label: 'Spostamento', ja: '移動', icon: '🚇' }
};

const SLOTS = {
  mattina: { label: 'Mattina', ja: '朝', icon: '☀︎' },
  pomeriggio: { label: 'Pomeriggio', ja: '昼', icon: '◐' },
  sera: { label: 'Sera', ja: '夜', icon: '☾' }
};
const SLOT_ORDER = ['mattina', 'pomeriggio', 'sera'];
const slotOf = (s) => (SLOTS[s.slot] ? s.slot : guessSlot(s.time));
function guessSlot(t) {
  if (!t) return 'mattina';
  const h = +t.slice(0, 2);
  return h < 12 ? 'mattina' : h < 17 ? 'pomeriggio' : 'sera';
}
/* "≈ ¥6.000–12.000" → 9000 · "Gratis" → 0 · testo senza numeri → null */
function parseYen(str) {
  const t = String(str || '').toLowerCase();
  if (!t.trim()) return null;
  if (/gratis|free|incluso/.test(t) && !/\d/.test(t)) return 0;
  const nums = (t.match(/\d[\d.,]*/g) || []).map((x) => +x.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')).filter((x) => x >= 50);
  if (!nums.length) return /gratis|incluso/.test(t) ? 0 : null;
  return nums.length > 1 ? Math.round((nums[0] + nums[1]) / 2) : nums[0];
}
const fmtYen = (n) => '¥' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function dayCost(day) {
  return day.stops.reduce((a, s) => a + (Number.isFinite(+s.costYen) && s.costYen !== null && s.costYen !== '' ? +s.costYen : 0), 0);
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2000);
}

function mapsUrl(o, modeOverride) {
  const mode = modeOverride || o.mode || state.settings.travelMode || 'walking';
  let dest = '';
  if (o.mapsSearch) dest = o.mapsSearch;
  else if (hasCoords(o)) dest = `${(+o.lat).toFixed(6)},${(+o.lng).toFixed(6)}`;
  else dest = o.addressJa || o.address || o.nameJa || o.name || '';
  if (!dest) return '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=${mode}`;
}

/* =========================================================
   GIORNO CORRENTE
   ========================================================= */
let current = (() => {
  const today = iso(new Date());
  if (state.days[today]) return today;
  if (ui.day && state.days[ui.day]) return ui.day;
  return allDates()[0];
})();
const curDay = () => state.days[current];

function setDay(k) {
  current = k;
  ui.day = k; saveUi();
  renderAll();
  const el = $(`.day[data-day="${k}"]`);
  el && el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================================
   RENDER
   ========================================================= */
function renderAll() {
  renderDays();
  renderHeader();
  renderPlanBanner();
  renderDayInfo();
  renderStops();
  renderHotelTonight();
  renderMap();
  if (activeView === 'logistics') renderLogistics();
  if (activeView === 'home') renderHome();
  if (activeView === 'expenses') renderExpenses();
  if (activeView === 'bookings') renderBookings();
  renderDrawerBadges();
}

function renderDays() {
  const today = iso(new Date());
  $('#days').innerHTML = allDates().map((k) => {
    const p = dateParts(k);
    const st = state.days[k].stops;
    const cls = ['day', k === current ? 'active' : '', st.length ? 'has' : '',
      st.length && st.every((s) => s.done) ? 'complete' : '', k === today ? 'today' : ''].join(' ');
    return `<button class="${cls}" data-day="${k}" role="tab" aria-selected="${k === current}" aria-label="${p.wd} ${p.n} ${p.m}">
      <span class="dw">${p.wd}</span><span class="dn">${p.n}</span><span class="dot"></span></button>`;
  }).join('');
}

function renderHeader() {
  const p = dateParts(current);
  const idx = allDates().indexOf(current) + 1;
  $('#dayDate').textContent = `Giorno ${idx} · ${p.wd} ${p.n} ${p.m} · ${p.wdJa}曜日`;
  $('#dayTitle').textContent = curDay().title || 'Senza titolo — tocca per rinominare';
  const st = curDay().stops;
  const done = st.filter((s) => s.done).length;
  $('#dayProgress').innerHTML = st.length ? `<b>${done}</b>/${st.length}` : '';
}

function renderDayInfo() {
  const d = curDay();
  const box = $('#dayInfo');
  const cost = dayCost(d);
  const sights = d.stops.filter((s) => s.cat !== 'move');
  const must = sights.filter((s) => s.priority !== 'opt').length;
  const opt = sights.length - must;
  const parts = [];
  if (d.area) parts.push(`<span class="di-area">📍 ${esc(d.area)}</span>`);
  if (sights.length) parts.push(`<span>★ ${must} imperdibili${opt ? ` · ${opt} opzionali` : ''}</span>`);
  if (cost) parts.push(`<span>≈ ${fmtYen(cost)} a persona</span>`);
  const luggage = /valigi|zainetto|bagagl/i.test(d.note || '');
  box.innerHTML = (parts.length ? `<div class="di-row">${parts.join('')}</div>` : '') +
    (d.note ? `<div class="di-note ${luggage ? 'bag' : ''}">${luggage ? '🧳 ' : 'ℹ︎ '}${esc(d.note)}</div>` : '');
}

function renderPlanBanner() {
  const box = $('#planBanner');
  const show = state.planVersion !== PLAN_VERSION && ui.planDismissed !== PLAN_VERSION;
  box.innerHTML = show ? `<div class="plan-banner">
      <div><b>Nuovo programma 9–22 maggio</b><br><span>Tokyo · Hakone in ryokan · Kyoto e Nara · Osaka, Himeji e Kobe. Con fasce orarie, costi e valigie.</span></div>
      <div class="pb-actions"><button class="btn primary" data-plan="load">Carica programma</button>
      <button class="btn ghost" data-plan="later">Non ora</button></div>
      <p class="small muted">Le tappe attuali vengono sostituite; prima ne salvo una copia di sicurezza sul telefono.</p>
    </div>` : '';
}

function renderStops() {
  const st = curDay().stops;
  const list = $('#stops');
  $('#sortByTime').parentElement.hidden = st.length < 2;
  if (!st.length) {
    list.innerHTML = `<li class="empty-day"><span class="big">空</span>Nessuna tappa per questa giornata.<br>Tocca <b>＋ Tappa</b> in basso per aggiungerne una.</li>`;
    return;
  }
  let lastSlot = null;
  list.innerHTML = st.map((s, i) => {
    const sl = slotOf(s);
    let head = '';
    if (sl !== lastSlot) {
      const S = SLOTS[sl];
      head = `<li class="slot-head"><span class="sh-ico">${S.icon}</span>${S.label}<span class="sh-ja">${S.ja}</span></li>`;
      lastSlot = sl;
    }
    return head + stopCard(s, i, st.length);
  }).join('');
}

function stopCard(s, i, n) {
  const c = CATS[s.cat] || CATS.visit;
  const url = mapsUrl(s);
  const hasJa = s.nameJa || s.addressJa;
  const longRoute = (s.route || '').length > 160;
  return `<li class="stop ${s.done ? 'done' : ''} ${s.priority === 'opt' ? 'optional' : ''}" data-id="${esc(s.id)}">
    <div class="stop-top">
      <div class="stop-meta">
        <div class="row-badges">
          <span class="time ${s.time ? '' : 'empty'}">${esc(s.time || '--:--')}</span>
          <span class="badge cat-${esc(s.cat)}">${c.icon} ${c.label}</span>
          ${s.cat === 'move' ? '' : s.priority === 'opt' ? '<span class="prio opt">Opzionale</span>' : s.priority === 'must' ? '<span class="prio must">★ Imperdibile</span>' : ''}
        </div>
        <h3 class="stop-name">${esc(s.name || 'Senza nome')}</h3>
        ${s.nameJa ? `<div class="stop-ja" lang="ja">${esc(s.nameJa)}</div>` : ''}
      </div>
      <button class="check" data-act="done" aria-label="Segna come fatto" aria-pressed="${!!s.done}"><i>✓</i></button>
    </div>
    ${s.exit ? `<div class="exit">${esc(s.exit)}</div>` : ''}
    ${s.booking && s.booking.needed ? `<button class="bk-chip ${s.booking.status === 'done' ? 'ok' : ''}" data-act="booking">${s.booking.status === 'done' ? '✓ Prenotato' + (s.booking.ref ? ' · #' + esc(s.booking.ref) : '') : '🎟 Da prenotare'}</button>` : ''}
    ${s.how || s.cost ? `<div class="meta-row">
      ${s.how ? `<div class="how"><span>🚆</span><p>${esc(s.how)}</p></div>` : ''}
      ${s.cost ? `<div class="cost ${+s.costYen === 0 ? 'free' : ''}">${esc(s.cost)}<small>a persona</small></div>` : ''}
    </div>` : ''}
    ${s.route ? `<div class="detail collapsible ${longRoute ? '' : 'open'}"><h4>Percorso</h4><p>${esc(s.route)}</p>
      ${longRoute ? `<button class="more-btn" data-act="expand">Mostra tutto ▾</button>` : ''}</div>` : ''}
    ${s.food ? `<div class="detail food"><h4>Focus cibo · 肉・魚</h4><p>${esc(s.food)}</p></div>` : ''}
    ${s.notes ? `<div class="detail"><h4>Note</h4><p>${esc(s.notes)}</p></div>` : ''}
    <div class="actions">
      <a class="act maps" ${url ? `href="${esc(url)}" target="_blank" rel="noopener"` : 'aria-disabled="true"'}>📍 Google Maps</a>
      <button class="act ja" data-act="ja" ${hasJa ? '' : 'aria-disabled="true"'}>あ Giapponese</button>
    </div>
    ${s.cat !== 'move' || findGuide(s) ? `<button class="act story-btn" data-act="story">📖 Storia e curiosità${findGuide(s) || s.wiki ? '' : ' <small>· online</small>'}</button>` : ''}
    <div class="edit-row">
      <button data-act="up" ${i === 0 ? 'disabled style="opacity:.3"' : ''} aria-label="Sposta su">↑</button>
      <button data-act="down" ${i === n - 1 ? 'disabled style="opacity:.3"' : ''} aria-label="Sposta giù">↓</button>
      <button data-act="edit">✎ Modifica</button>
      <button data-act="del" class="del" aria-label="Elimina">🗑</button>
    </div>
  </li>`;
}

function hotelFor(dateKey) {
  return state.hotels.find((h) => h.checkInDate && h.checkInDate <= dateKey && (!h.checkOutDate || dateKey < h.checkOutDate));
}
function renderHotelTonight() {
  const h = hotelFor(current);
  const box = $('#hotelTonight');
  if (!h) { box.innerHTML = ''; return; }
  box.innerHTML = `<button class="hotel-chip" data-hotel="${esc(h.id)}">🏨 <span>Stanotte: <b>${esc(h.name || 'Hotel ' + h.city + ' (da definire)')}</b>${h.exit ? ' · ' + esc(h.exit) : ''}</span></button>`;
}

/* =========================================================
   MAPPA (Leaflet + OpenStreetMap, resa scura via CSS)
   CARTO ora richiede una chiave a pagamento: si usano tessere OSM gratuite,
   con un secondo server OSM di riserva se il primo non risponde.
   ========================================================= */
let map, markers;
const CAT_COLORS = { visit: '#6d8be0', walk: '#8fb173', food: '#d9432f', move: '#9a958c' };
const TILE_SOURCES = [
  { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    opts: { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' } },
  { url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    opts: { maxZoom: 19, subdomains: 'abc', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · HOT' } }
];
let tileSrc = 0;
function addTiles(m, idx = tileSrc) {
  m.getContainer().classList.add('osm-dark');
  const src = TILE_SOURCES[idx];
  const layer = L.tileLayer(src.url, src.opts).addTo(m);
  let ok = 0, bad = 0;
  layer.on('tileload', () => { ok++; });
  layer.on('tileerror', () => {
    bad++;
    if (!ok && bad >= 4 && idx + 1 < TILE_SOURCES.length) {
      tileSrc = idx + 1;
      m.removeLayer(layer);
      addTiles(m, tileSrc);
    }
  });
  return layer;
}

function initMap() {
  if (!window.L) { $('#mapWrap').hidden = true; return; }
  map = L.map('map', { zoomControl: false, attributionControl: true, tap: true }).setView([35.6812, 139.7671], 12);
  addTiles(map);
  markers = L.layerGroup().addTo(map);
}
function pinIcon(label, color, extra = '') {
  return L.divIcon({
    className: '', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
    html: `<div class="pin ${extra}" style="background:${color}"><span>${label}</span></div>`
  });
}
function renderMap() {
  if (!map) return;
  markers.clearLayers();
  const pts = [];
  curDay().stops.forEach((s, i) => {
    if (!hasCoords(s)) return;
    const ll = [+s.lat, +s.lng];
    pts.push(ll);
    L.marker(ll, { icon: pinIcon(i + 1, CAT_COLORS[s.cat] || '#ccc', s.done ? 'done' : '') })
      .bindPopup(`<b>${i + 1}. ${esc(s.name)}</b><br><span class="ja">${esc(s.nameJa || '')}</span>${s.time ? '<br>' + esc(s.time) : ''}`)
      .addTo(markers);
  });
  if (pts.length > 1) L.polyline(pts, { color: '#ece6da', weight: 2, opacity: .35, dashArray: '4 6' }).addTo(markers);
  const h = hotelFor(current);
  if (h && hasCoords(h)) {
    const ll = [+h.lat, +h.lng];
    pts.push(ll);
    L.marker(ll, { icon: pinIcon('宿', '#c9a45c', 'hotel') }).bindPopup(`<b>🏨 ${esc(h.name || h.city)}</b>`).addTo(markers);
  }
  setTimeout(() => {
    map.invalidateSize();
    if (pts.length === 1) map.setView(pts[0], 15);
    else if (pts.length > 1) map.fitBounds(pts, { padding: [28, 28], maxZoom: 16 });
  }, 60);
}

/* =========================================================
   VISTE / NAVIGAZIONE
   ========================================================= */
let activeView = 'day';
const VIEW_TITLES = {
  expenses: ['Spese condivise', '割り勘'], bookings: ['Attività prenotate', '予約'],
  logistics: ['Voli e hotel', '手配'], more: ['Dati e impostazioni', '設定'], home: ['', '']
};
function showView(v) {
  activeView = v;
  closeDrawer();
  $$('.view').forEach((el) => el.classList.toggle('active', el.id === 'view-' + v));
  $$('.tab[data-view]').forEach((t) => t.classList.toggle('active', t.dataset.view === v));
  $('#days').style.display = v === 'day' ? '' : 'none';
  document.body.classList.toggle('on-home', v === 'home');
  document.body.classList.toggle('on-day', v === 'day');
  const t = VIEW_TITLES[v];
  $('#viewHead').innerHTML = t && t[0] ? `<span>${t[0]}</span><span class="ja">${t[1]}</span>` : '';
  if (v === 'logistics') renderLogistics();
  if (v === 'more') { renderModeSeg(); renderLastSaved(); }
  if (v === 'day') renderMap();
  if (v === 'home') renderHome();
  if (v === 'expenses') renderExpenses();
  if (v === 'bookings') renderBookings();
  window.scrollTo({ top: 0 });
}

/* ---------- HOME ---------- */
const todayIso = () => iso(new Date());
function tripPhase() {
  const dates = allDates(), t = todayIso();
  if (t < dates[0]) return { phase: 'before', days: Math.ceil((new Date(dates[0] + 'T00:00:00') - new Date(t + 'T00:00:00')) / 864e5) };
  if (t <= dates[dates.length - 1]) return { phase: 'during', idx: dates.indexOf(t) + 1, of: dates.length };
  return { phase: 'after' };
}
function renderHome() {
  const ph = tripPhase();
  const names = (state.people || []).map((p) => p.name).filter(Boolean);
  const bc = bookingCounts();
  const nb = nextBooking();
  const out = state.flights.outbound;
  const exp = (state.expenses || []).filter((e) => !e.deleted).length;
  const started = ui.mode === 'trip';
  const status = ph.phase === 'before' ? `<b>${ph.days}</b> ${ph.days === 1 ? 'giorno' : 'giorni'} alla partenza`
    : ph.phase === 'during' ? `Giorno <b>${ph.idx}</b> di ${ph.of} · ${esc(state.days[todayIso()].area || '')}` : 'Viaggio concluso · おかえり';
  $('#home').innerHTML = `
    <div class="home-hero">
      <div class="home-sun"></div>
      <div class="home-ja" lang="ja">旅</div>
      <h1>Giappone</h1>
      <p class="home-dates">9 → 22 maggio 2027${names.length === 2 ? ` · ${esc(names[0])} & ${esc(names[1])}` : ' · in due'}</p>
      <p class="home-count">${status}</p>
    </div>
    <button class="btn primary home-start" data-home="trip">▶ ${started || ph.phase === 'during' ? 'Continua il viaggio' : 'Inizia viaggio'}</button>
    <div class="home-grid">
      <button class="home-card" data-home="expenses"><span class="hc-ico">¥</span><b>Spese</b><small>${exp ? esc(balanceText(true)) : 'Dividete i costi in due'}</small></button>
      <button class="home-card" data-home="bookings"><span class="hc-ico">予</span><b>Prenotazioni</b><small>${bc.done}/${bc.total} prenotate${nb ? ` · prossima: ${esc(nb.stop.name)}` : ''}</small></button>
      <button class="home-card" data-home="logistics"><span class="hc-ico">✈︎</span><b>Voli e hotel</b><small>${out.airline || out.number ? esc([out.airline, out.number].filter(Boolean).join(' ')) : 'Voli da inserire'} · 4 hotel</small></button>
      <button class="home-card" data-home="pitch"><span class="hc-ico">▶</span><b>Pitch</b><small>Il viaggio in 75 secondi</small></button>
    </div>`;
}
function startTrip() {
  ui.mode = 'trip'; saveUi();
  if (state.days[todayIso()]) current = todayIso();
  showView('day'); renderAll();
  requestAnimationFrame(() => { const el = $(`.day[data-day="${current}"]`); el && el.scrollIntoView({ inline: 'center', block: 'nearest' }); });
}

/* ---------- MENU ≡ ---------- */
function openDrawer() {
  renderDrawerBadges();
  $('#drawer').hidden = false; $('#drawerBackdrop').hidden = false;
  requestAnimationFrame(() => $('#drawer').classList.add('open'));
  $('#menuBtn').setAttribute('aria-expanded', 'true');
}
function closeDrawer() {
  const d = $('#drawer');
  if (!d || d.hidden) return;
  d.classList.remove('open'); $('#drawerBackdrop').hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!d.classList.contains('open')) d.hidden = true; }, 220);
}
function renderDrawerBadges() {
  if (!$('#navExp')) return;
  const bc = bookingCounts();
  $('#navBk').textContent = bc.total ? `${bc.done}/${bc.total}` : '';
  const n = (state.expenses || []).filter((e) => !e.deleted).length;
  $('#navExp').textContent = n ? String(n) : '';
  $('#navTrip').lastChild.textContent = ui.mode === 'trip' ? 'Programma del viaggio' : 'Inizia viaggio';
  $('#navExitTrip').hidden = ui.mode !== 'trip';
  const me = ui.me && (state.people || []).find((p) => p.id === ui.me);
  $('#drawerFoot').textContent = me && me.name ? `Su questo telefono: ${me.name}` : '';
}

/* ---------- AZIONE ＋ ---------- */
function addSheet() {
  openSheet(`<h2>Aggiungi</h2>
    <div class="add-grid">
      <button class="add-big" data-add="voice"><span>🎤</span><b>Spesa a voce</b><small>«taxi 2300 yen pagato da me»</small></button>
      <button class="add-big" data-add="expense"><span>¥</span><b>Spesa</b><small>scrivi importo e chi ha pagato</small></button>
      <button class="add-big" data-add="stop"><span>📍</span><b>Tappa</b><small>nel giorno ${esc(fmtDate(current))}</small></button>
    </div>
    <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Chiudi</button></div>`, (root) => {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]');
      if (!b) return;
      closeSheet();
      if (b.dataset.add === 'voice') voiceSheet();
      else if (b.dataset.add === 'expense') expenseForm(null);
      else { if (activeView !== 'day') showView('day'); stopForm(null); }
    });
  });
}

/* =========================================================
   BOTTOM SHEET
   ========================================================= */
let sheetCleanup = null;
function openSheet(html, onMount) {
  $('#sheetBody').innerHTML = html;
  $('#sheet').hidden = false;
  $('#sheetBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
  $('#sheetBody').scrollTop = 0;
  sheetCleanup = onMount ? onMount($('#sheetBody')) : null;
}
function closeSheet() {
  if (typeof sheetCleanup === 'function') sheetCleanup();
  sheetCleanup = null;
  $('#sheet').hidden = true;
  $('#sheetBackdrop').hidden = true;
  $('#sheetBody').innerHTML = '';
  document.body.style.overflow = '';
}

const field = (name, label, value = '', opts = {}) => {
  const { type = 'text', ph = '', cls = '', area = false, extra = '' } = opts;
  const v = esc(value);
  return `<div class="field"><label for="f-${name}">${label}</label>${area
    ? `<textarea id="f-${name}" name="${name}" class="${cls}" placeholder="${esc(ph)}" ${extra}>${v}</textarea>`
    : `<input id="f-${name}" name="${name}" type="${type}" class="${cls}" value="${v}" placeholder="${esc(ph)}" ${extra}>`}</div>`;
};
const formData = (root) => Object.fromEntries(new FormData($('form', root)).entries());

/* ---------- Coordinate: parsing di "lat, lng" o link Google Maps ---------- */
function parseCoords(str) {
  const s = String(str || '').trim();
  if (!s) return { lat: null, lng: null };
  const pats = [/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /[?&](?:q|query|destination|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /(-?\d{1,2}\.\d+)\s*[,; ]\s*(-?\d{1,3}\.\d+)/];
  for (const p of pats) {
    const m = s.match(p);
    if (m) {
      const lat = +m[1], lng = +m[2];
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
    }
  }
  return null;
}
const coordStr = (o) => (hasCoords(o) ? `${(+o.lat).toFixed(5)}, ${(+o.lng).toFixed(5)}` : '');

function coordField(o) {
  return `<div class="field"><label for="f-coords">Coordinate (lat, lng)</label>
    <input id="f-coords" name="coords" inputmode="text" value="${esc(coordStr(o))}" placeholder="35.71477, 139.79661 oppure link Google Maps">
    <div class="hint">Incolla "lat, lng" o un link di Google Maps, usa il GPS o tocca la mappa.</div>
    <div class="coord-tools">
      <button type="button" class="btn small" data-coord="gps">◎ Posizione attuale</button>
      <button type="button" class="btn small" data-coord="map">🗺 Scegli su mappa</button>
    </div>
    <div class="picker-map" id="pickerMap" hidden></div></div>`;
}
function mountCoordTools(root) {
  let pmap = null, pmark = null;
  const input = $('#f-coords', root);
  const setVal = (lat, lng) => {
    input.value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    if (pmap) { pmark ? pmark.setLatLng([lat, lng]) : (pmark = L.marker([lat, lng]).addTo(pmap)); }
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-coord]');
    if (!b) return;
    if (b.dataset.coord === 'gps') {
      if (!navigator.geolocation) return toast('GPS non disponibile');
      b.textContent = '… attendo GPS';
      navigator.geolocation.getCurrentPosition(
        (p) => { setVal(p.coords.latitude, p.coords.longitude); b.textContent = '◎ Posizione attuale'; toast('Posizione inserita'); },
        () => { b.textContent = '◎ Posizione attuale'; toast('Permesso posizione negato'); },
        { enableHighAccuracy: true, timeout: 12000 }
      );
    } else if (b.dataset.coord === 'map') {
      const el = $('#pickerMap', root);
      el.hidden = !el.hidden;
      if (!el.hidden && !pmap && window.L) {
        const cur = parseCoords(input.value);
        const center = cur && cur.lat !== null ? [cur.lat, cur.lng] : (map ? map.getCenter() : [35.6812, 139.7671]);
        pmap = L.map(el, { zoomControl: true }).setView(center, 15);
        addTiles(pmap);
        if (cur && cur.lat !== null) pmark = L.marker(center).addTo(pmap);
        pmap.on('click', (ev) => setVal(ev.latlng.lat, ev.latlng.lng));
        setTimeout(() => pmap.invalidateSize(), 80);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
  return () => { if (pmap) pmap.remove(); };
}

/* =========================================================
   FORM TAPPA
   ========================================================= */
function stopForm(stop) {
  const isNew = !stop;
  const s = stop || { id: uid(), slot: '', time: '', cat: 'visit', priority: 'must', name: '', nameJa: '', addressJa: '', exit: '', lat: null, lng: null, mode: '', how: '', cost: '', costYen: null, mapsSearch: '', route: '', food: '', notes: '', done: false };
  const curSlot = s.slot || '';
  const catRadios = Object.entries(CATS).map(([k, c]) =>
    `<label class="cat-${k}"><input type="radio" name="cat" value="${k}" ${s.cat === k ? 'checked' : ''}><span><b>${c.icon} ${c.label}</b></span></label>`).join('');
  openSheet(`
    <h2>${isNew ? 'Nuova tappa' : 'Modifica tappa'} <span class="muted small">· ${esc(fmtDate(current))}</span></h2>
    <form class="form-grid" autocomplete="off">
      <div class="field"><label>Categoria</label><div class="cats">${catRadios}</div></div>
      <div class="field"><label>Quando</label><div class="seg seg3" id="slotSeg">
        ${SLOT_ORDER.map((k) => `<label><input type="radio" name="slot" value="${k}" ${curSlot === k ? 'checked' : ''}><span>${SLOTS[k].icon} ${SLOTS[k].label}</span></label>`).join('')}
      </div><div class="hint">Se lasci vuoto lo deduco dall'orario.</div></div>
      <div class="field"><label>Importanza</label><div class="seg seg2">
        <label><input type="radio" name="priority" value="must" ${s.priority !== 'opt' ? 'checked' : ''}><span>★ Imperdibile</span></label>
        <label><input type="radio" name="priority" value="opt" ${s.priority === 'opt' ? 'checked' : ''}><span>Opzionale</span></label>
      </div></div>
      <div class="two">
        ${field('time', 'Orario', s.time, { type: 'time' })}
        <div class="field"><label for="f-mode">Google Maps</label>
          <select id="f-mode" name="mode">
            <option value="" ${!s.mode ? 'selected' : ''}>Predefinito</option>
            <option value="walking" ${s.mode === 'walking' ? 'selected' : ''}>🚶 A piedi</option>
            <option value="transit" ${s.mode === 'transit' ? 'selected' : ''}>🚇 Mezzi</option>
          </select></div>
      </div>
      ${field('name', 'Nome (IT/EN)', s.name, { ph: 'es. Senso-ji Temple', extra: 'required' })}
      ${field('nameJa', 'Nome giapponese', s.nameJa, { ph: 'es. 浅草寺', cls: 'ja-in', extra: 'lang="ja"' })}
      ${field('addressJa', 'Indirizzo giapponese', s.addressJa, { ph: '東京都台東区浅草2-3-1', cls: 'ja-in', extra: 'lang="ja"' })}
      ${field('exit', 'Uscita stazione', s.exit, { ph: 'es. Asakusa Station – Exit 1' })}
      ${field('how', 'Come ci si arriva', s.how, { ph: 'es. Ginza Line da Tawaramachi, 10 min' })}
      ${field('cost', 'Costo a persona (stima)', s.cost, { ph: 'es. Gratis · ≈ ¥500 · ≈ ¥8.000–12.000' })}
      ${coordField(s)}
      ${field('mapsSearch', 'Nome da cercare su Google Maps (facoltativo)', s.mapsSearch, { ph: 'es. Ginza Kyubey Honten — utile per i ristoranti' })}
      <label class="check-row"><input type="checkbox" name="bookingNeeded" ${s.booking && s.booking.needed ? 'checked' : ''}> 🎟 Da prenotare (compare in «Attività prenotate» con promemoria alle 7:00)</label>
      ${field('route', 'Strada da percorrere', s.route, { area: true, ph: 'Vie, svolte, punti di riferimento…' })}
      ${field('food', 'Focus cibo (proteine nobili)', s.food, { area: true, ph: 'es. Wagyu A5 Misuji, Otoro, Teppanyaki…' })}
      ${field('notes', 'Note', s.notes, { area: true, ph: 'Prenotazioni, orari, prezzi…' })}
      <div class="sheet-actions">
        <button type="button" class="btn ghost" data-close>Annulla</button>
        <button type="submit" class="btn primary">${isNew ? 'Aggiungi' : 'Salva'}</button>
      </div>
    </form>`, (root) => {
    const cleanup = mountCoordTools(root);
    $('form', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const f = formData(root);
      const c = parseCoords(f.coords);
      if (c === null) { toast('Coordinate non valide'); $('#f-coords', root).focus(); return; }
      const cost = (f.cost || '').trim();
      const upd = {
        ...s, cat: f.cat || 'visit', time: f.time || '', mode: f.mode || '',
        slot: f.slot || guessSlot(f.time), priority: f.priority === 'opt' ? 'opt' : 'must',
        name: f.name.trim(), nameJa: f.nameJa.trim(), addressJa: f.addressJa.trim(), exit: f.exit.trim(),
        how: (f.how || '').trim(), cost, costYen: cost === (s.cost || '') && s.costYen !== undefined ? s.costYen : parseYen(cost),
        mapsSearch: (f.mapsSearch || '').trim(),
        lat: c.lat, lng: c.lng, route: f.route.trim(), food: f.food.trim(), notes: f.notes.trim(),
        booking: { ...(s.booking || { status: 'todo', ref: '', time: '', link: '', note: '' }), needed: !!f.bookingNeeded, updatedAt: new Date().toISOString() }
      };
      const list = curDay().stops;
      if (isNew) {
        // inserisce nella sua fascia, in ordine di orario
        const key = (x) => SLOT_ORDER.indexOf(slotOf(x)) * 10000 + (x.time ? +x.time.replace(':', '') : 9999);
        let at = list.findIndex((x) => key(x) > key(upd));
        if (at < 0) at = list.length;
        list.splice(at, 0, upd);
      } else {
        const j = list.findIndex((x) => x.id === s.id);
        if (j >= 0) list[j] = upd;
      }
      save(isNew ? 'Tappa aggiunta' : 'Tappa aggiornata');
      closeSheet();
      renderAll();
    });
    return cleanup;
  });
}

function dayTitleForm() {
  openSheet(`<h2>Giornata · ${esc(fmtDate(current))}</h2>
    <form class="form-grid">${field('title', 'Titolo', curDay().title, { ph: 'es. Asakusa & Ueno' })}
      ${field('area', 'Zona', curDay().area, { ph: 'es. Tokyo · Asakusa' })}
      ${field('note', 'Nota del giorno (valigie, prenotazioni…)', curDay().note, { area: true })}
      <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Annulla</button>
      <button class="btn primary">Salva</button></div></form>`, (root) => {
    $('form', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const f = formData(root);
      curDay().title = f.title.trim();
      curDay().area = (f.area || '').trim();
      curDay().note = (f.note || '').trim();
      save('Titolo salvato'); closeSheet(); renderAll();
    });
  });
}

/* =========================================================
   VISTA GIAPPONESE
   ========================================================= */
function showJa(o) {
  const parts = [];
  if (o.nameJa) parts.push(`<div class="ja-label">目的地 · Destinazione</div><div class="ja-name" lang="ja">${esc(o.nameJa)}</div>`);
  else parts.push(`<div class="ja-name">${esc(o.name)}</div>`);
  if (o.addressJa) parts.push(`<div><div class="ja-label">住所 · Indirizzo</div><div class="ja-addr" lang="ja">${esc(o.addressJa)}</div></div>`);
  if (o.exit) parts.push(`<div class="ja-exit">${esc(o.exit)}</div>`);
  parts.push(`<div class="ja-phrase" lang="ja">ここへ行きたいです。<br>道を教えていただけますか？<small>Vorrei andare qui. Può indicarmi la strada?</small></div>`);
  $('#jaContent').innerHTML = parts.join('');
  $('#jaView').hidden = false;
  document.body.style.overflow = 'hidden';
}
function hideJa() { $('#jaView').hidden = true; document.body.style.overflow = ''; }

/* =========================================================
   STORIA & CURIOSITÀ — scheda breve per ogni tappa
   ========================================================= */
let storyStop = null;
let speakText = '';

function showStory(stop) {
  storyStop = stop;
  const g = findGuide(stop);
  renderStory(stop, g);
  $('#storyView').hidden = false;
  $('#storyView').scrollTop = 0;
  $('#storyBody').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  if (!g && !stop.wiki) loadWiki(stop, false);
}
function hideStory() {
  stopSpeak();
  $('#storyView').hidden = true;
  document.body.style.overflow = '';
  storyStop = null;
}

function renderStory(stop, g, state) {
  const c = CATS[stop.cat] || CATS.visit;
  const body = $('#storyBody');
  if (g) {
    const typeLbl = g.type === 'cibo' ? '🍣 Il piatto' : `${c.icon} Il luogo`;
    body.innerHTML = `
      <div class="st-hero">
        <span class="st-chip">${typeLbl}</span>
        <div class="st-ja" lang="ja">${esc(g.ja)}</div>
        <h2 class="st-title">${esc(g.title)}</h2>
        ${stop.name && stop.name !== g.title ? `<div class="st-sub">Tappa: ${esc(stop.name)}</div>` : ''}
      </div>
      <section class="st-sec"><h3>In breve</h3><p class="st-brief">${esc(g.brief)}</p></section>
      ${g.facts && g.facts.length ? `<section class="st-sec"><h3>Numeri chiave</h3><div class="st-facts">
        ${g.facts.map(([k, v]) => `<div class="st-fact"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div></section>` : ''}
      ${g.know && g.know.length ? `<section class="st-sec"><h3>Cosa sapere</h3><ol class="st-know">
        ${g.know.map((k) => `<li>${esc(k)}</li>`).join('')}</ol></section>` : ''}
      ${g.curiosity ? `<section class="st-box curio"><h3>✦ Curiosità</h3><p>${esc(g.curiosity)}</p></section>` : ''}
      ${g.tip ? `<section class="st-box tip"><h3>➜ Consiglio</h3><p>${esc(g.tip)}</p></section>` : ''}
      <p class="st-src">Fonte: guida integrata dell'app · disponibile offline</p>`;
    speakText = [g.title + '.', g.brief, ...(g.know || []), g.curiosity ? 'Curiosità: ' + g.curiosity : '', g.tip ? 'Consiglio: ' + g.tip : ''].filter(Boolean).join(' ');
    $('#storySpeak').disabled = false;
    return;
  }
  const head = `<div class="st-hero"><span class="st-chip">${c.icon} ${c.label}</span>
      ${stop.nameJa ? `<div class="st-ja" lang="ja">${esc(stop.nameJa)}</div>` : ''}
      <h2 class="st-title">${esc(stop.name || 'Tappa')}</h2></div>`;
  const w = stop.wiki;
  if (w && w.extract) {
    const url = safeUrl(w.url);
    body.innerHTML = `${head}
      <section class="st-sec"><h3>In breve</h3><p class="st-brief">${esc(w.extract)}</p></section>
      ${w.title && w.title.toLowerCase() !== (stop.name || '').toLowerCase() ? `<p class="st-src">Voce trovata: <b>${esc(w.title)}</b> — se non è il posto giusto, controlla il nome della tappa.</p>` : ''}
      <div class="st-row">
        ${url ? `<a class="btn small" href="${esc(url)}" target="_blank" rel="noopener">Leggi su Wikipedia</a>` : ''}
        <button class="btn small ghost" data-wiki="retry">↻ Aggiorna</button>
      </div>
      <p class="st-src">Fonte: Wikipedia (${esc(w.lang)}) · salvata sul telefono per l'uso offline</p>`;
    speakText = `${w.title}. ${w.extract}`;
    $('#storySpeak').disabled = false;
    return;
  }
  speakText = '';
  $('#storySpeak').disabled = true;
  if (state === 'loading') {
    body.innerHTML = `${head}<div class="st-empty"><span class="spin"></span>Cerco la storia di questo posto…</div>`;
  } else {
    const msg = state === 'offline' ? 'Sei offline: collegati a internet una volta per scaricare la scheda, poi resterà salvata.'
      : state === 'notfound' ? 'Non ho trovato una scheda per questo posto. Prova ad aggiungere il nome in inglese o giapponese nella tappa.'
      : 'Nessuna scheda disponibile per questa tappa.';
    body.innerHTML = `${head}<div class="st-empty">${msg}<br><button class="btn small" data-wiki="retry" style="margin-top:14px">↻ Riprova</button></div>`;
  }
}

async function wikiSummary(lang, query) {
  const api = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=${encodeURIComponent(query)}`;
  const r = await fetch(api);
  if (!r.ok) throw new Error('http');
  const j = await r.json();
  const hit = j.query && j.query.search && j.query.search[0];
  if (!hit) return null;
  const sr = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`);
  if (!sr.ok) return null;
  const sj = await sr.json();
  if (!sj.extract || sj.type === 'disambiguation') return null;
  // tiene il testo breve: massimo 4 frasi
  const sentences = sj.extract.match(/[^.!?。]+[.!?。]+/g) || [sj.extract];
  return {
    lang, title: sj.title, extract: sentences.slice(0, 4).join(' ').trim(),
    url: (sj.content_urls && sj.content_urls.mobile && sj.content_urls.mobile.page) || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(sj.title)}`,
    fetchedAt: new Date().toISOString()
  };
}

async function loadWiki(stop, force) {
  if (!force && stop.wiki) return;
  if (!navigator.onLine) { renderStory(stop, null, 'offline'); return; }
  renderStory(stop, null, 'loading');
  const clean = (t) => String(t || '').replace(/\(.*?\)|–.*$|-\s.*$/g, '').replace(/→.*/, '').trim();
  const tries = [['it', clean(stop.name)], ['en', clean(stop.name)], ['ja', stop.nameJa]].filter(([, q]) => q);
  let res = null;
  try {
    for (const [lang, q] of tries) { res = await wikiSummary(lang, q); if (res) break; }
  } catch (e) {
    if (storyStop === stop) renderStory(stop, null, 'offline');
    return;
  }
  if (res) {
    stop.wiki = res;
    save();
    renderStops();
  }
  if (storyStop === stop) renderStory(stop, null, res ? undefined : 'notfound');
}

/* ---------- Lettura ad alta voce ---------- */
let speaking = false;
function setSpeakBtn(on) {
  speaking = on;
  $('#storySpeak').innerHTML = on ? '■ Stop' : '🔊 Ascolta';
  $('#storySpeak').classList.toggle('on', on);
}
function toggleSpeak() {
  if (speaking) { stopSpeak(); return; }
  if (!speakText) return;
  if (window.AndroidBridge && window.AndroidBridge.speak) {
    window.AndroidBridge.speak(speakText);
    setSpeakBtn(true);
    return;
  }
  if (!('speechSynthesis' in window)) { toast('Lettura vocale non disponibile'); return; }
  const u = new SpeechSynthesisUtterance(speakText);
  u.lang = 'it-IT';
  u.rate = 1;
  const voice = speechSynthesis.getVoices().find((v) => /^it[-_]/i.test(v.lang));
  if (voice) u.voice = voice;
  u.onend = u.onerror = () => setSpeakBtn(false);
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  setSpeakBtn(true);
}
function stopSpeak() {
  if (window.AndroidBridge && window.AndroidBridge.stopSpeak) window.AndroidBridge.stopSpeak();
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
  setSpeakBtn(false);
}
window.__onSpeakEnd = () => setSpeakBtn(false);

/* =========================================================
   LOGISTICA & PRENOTAZIONI
   ========================================================= */
const kv = (label, val) => `<dt>${label}</dt><dd class="${val ? '' : 'empty'}">${val ? esc(val) : 'da definire'}</dd>`;

function flightCard(key, title, icon) {
  const f = state.flights[key];
  const ok = f.airline && f.number && f.depTime;
  return `<div class="panel lg-card">
    <div class="lg-head"><span class="ico">${icon}</span><h3>${title}</h3><span class="tag ${ok ? 'ok' : ''}">${ok ? 'Prenotato' : 'Da prenotare'}</span></div>
    <div class="flight-line">
      <div class="ap">${esc(f.from || '???')}<small>${esc(fmtDate(f.depDate))} ${esc(f.depTime)}</small></div>
      <div class="arrow"></div>
      <div class="ap" style="text-align:right">${esc(f.to || '???')}<small>${esc(fmtDate(f.arrDate))} ${esc(f.arrTime)}</small></div>
    </div>
    <dl class="kv">${kv('Compagnia', f.airline)}${kv('Volo', f.number)}${f.notes ? kv('Note', f.notes) : ''}</dl>
    <div class="lg-actions"><button class="btn small" data-edit-flight="${key}">✎ Modifica</button></div>
  </div>`;
}
function hotelCard(h) {
  const link = safeUrl(h.link), mlink = safeUrl(h.mapsLink) || mapsUrl(h, 'transit');
  return `<div class="panel lg-card">
    <div class="lg-head"><span class="ico">🏨</span><h3>${esc(h.city || 'Alloggio')}</h3><span class="tag ${h.name ? 'ok' : ''}">${h.name ? 'Prenotato' : 'Da prenotare'}</span></div>
    <dl class="kv">
      ${kv('Struttura', h.name)}${h.nameJa ? kv('Nome JA', h.nameJa) : ''}
      ${kv('Indirizzo', h.address)}${kv('Uscita', h.exit)}
      ${kv('Check-in', [fmtDate(h.checkInDate), h.checkInTime].filter(Boolean).join(' · '))}
      ${kv('Check-out', [fmtDate(h.checkOutDate), h.checkOutTime].filter(Boolean).join(' · '))}
      ${h.notes ? kv('Note', h.notes) : ''}
    </dl>
    <div class="lg-actions">
      ${link ? `<a class="btn small" href="${esc(link)}" target="_blank" rel="noopener">🔗 Prenotazione</a>` : ''}
      ${mlink ? `<a class="btn small" href="${esc(mlink)}" target="_blank" rel="noopener">📍 Maps</a>` : ''}
      ${h.nameJa || h.addressJa ? `<button class="btn small" data-ja-hotel="${esc(h.id)}">あ JA</button>` : ''}
      <button class="btn small" data-edit-hotel="${esc(h.id)}">✎ Modifica</button>
    </div>
  </div>`;
}
function renderLogistics() {
  const hotels = [...state.hotels].sort((a, b) => (a.checkInDate || '9').localeCompare(b.checkInDate || '9'));
  $('#logistics').innerHTML = `
    <div class="section-label">Voli · 航空券</div>
    ${flightCard('outbound', 'Andata', '🛫')}
    ${flightCard('inbound', 'Ritorno', '🛬')}
    <div class="section-label">Alloggi · 宿泊</div>
    ${hotels.map(hotelCard).join('')}
    <div style="padding:0 16px"><button class="btn block" data-add-hotel>＋ Aggiungi alloggio</button></div>`;
}

function flightForm(key) {
  const f = state.flights[key];
  openSheet(`<h2>Volo ${key === 'outbound' ? 'di andata' : 'di ritorno'}</h2>
    <form class="form-grid" autocomplete="off">
      <div class="two">${field('airline', 'Compagnia', f.airline, { ph: 'es. ITA Airways' })}${field('number', 'Codice volo', f.number, { ph: 'es. AZ786' })}</div>
      <div class="two">${field('from', 'Da (aeroporto)', f.from, { ph: 'MXP' })}${field('to', 'A (aeroporto)', f.to, { ph: 'HND / NRT' })}</div>
      <div class="two">${field('depDate', 'Data partenza', f.depDate, { type: 'date' })}${field('depTime', 'Ora partenza', f.depTime, { type: 'time' })}</div>
      <div class="two">${field('arrDate', 'Data arrivo', f.arrDate, { type: 'date' })}${field('arrTime', 'Ora arrivo', f.arrTime, { type: 'time' })}</div>
      ${field('notes', 'Note (PNR, terminal, bagagli…)', f.notes, { area: true })}
      <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">Salva</button></div>
    </form>`, (root) => {
    $('form', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const d = formData(root);
      d.from = d.from.trim().toUpperCase(); d.to = d.to.trim().toUpperCase();
      state.flights[key] = { ...f, ...d };
      save('Volo salvato'); closeSheet(); renderLogistics();
    });
  });
}

function hotelForm(id) {
  const isNew = !id;
  const h = isNew
    ? { id: uid('h'), city: '', name: '', nameJa: '', address: '', addressJa: '', exit: '', link: '', mapsLink: '', checkInDate: '', checkInTime: '15:00', checkOutDate: '', checkOutTime: '11:00', lat: null, lng: null, notes: '' }
    : state.hotels.find((x) => x.id === id);
  if (!h) return;
  openSheet(`<h2>${isNew ? 'Nuovo alloggio' : 'Alloggio · ' + esc(h.city)}</h2>
    <form class="form-grid" autocomplete="off">
      ${field('city', 'Città / periodo', h.city, { ph: 'Tokyo', extra: 'required' })}
      ${field('name', 'Nome struttura', h.name)}
      ${field('nameJa', 'Nome giapponese', h.nameJa, { cls: 'ja-in', extra: 'lang="ja"' })}
      ${field('address', 'Indirizzo', h.address)}
      ${field('addressJa', 'Indirizzo giapponese', h.addressJa, { cls: 'ja-in', extra: 'lang="ja"' })}
      ${field('exit', 'Uscita stazione consigliata', h.exit, { ph: 'es. Ginza Station – Exit A2' })}
      <div class="two">${field('checkInDate', 'Check-in', h.checkInDate, { type: 'date' })}${field('checkInTime', 'Ora check-in', h.checkInTime, { type: 'time' })}</div>
      <div class="two">${field('checkOutDate', 'Check-out', h.checkOutDate, { type: 'date' })}${field('checkOutTime', 'Ora check-out', h.checkOutTime, { type: 'time' })}</div>
      ${field('link', 'Link prenotazione', h.link, { type: 'url', ph: 'https://…' })}
      ${field('mapsLink', 'Link Google Maps', h.mapsLink, { type: 'url', ph: 'https://maps.app.goo.gl/…' })}
      ${coordField(h)}
      ${field('notes', 'Note', h.notes, { area: true })}
      <div class="sheet-actions">
        ${isNew ? '' : '<button type="button" class="btn ghost" data-del-hotel>🗑</button>'}
        <button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">Salva</button>
      </div>
    </form>`, (root) => {
    const cleanup = mountCoordTools(root);
    const form = $('form', root);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = formData(root);
      let c = parseCoords(d.coords);
      if (c === null) { toast('Coordinate non valide'); return; }
      if (c.lat === null && d.mapsLink) c = parseCoords(d.mapsLink) || c; // prova dal link
      delete d.coords;
      const upd = { ...h, ...d, lat: c.lat, lng: c.lng };
      if (isNew) state.hotels.push(upd); else state.hotels[state.hotels.findIndex((x) => x.id === h.id)] = upd;
      save('Alloggio salvato'); closeSheet(); renderLogistics(); renderHotelTonight(); renderMap();
    });
    const del = $('[data-del-hotel]', root);
    del && del.addEventListener('click', () => {
      if (!confirm('Eliminare questo alloggio?')) return;
      state.hotels = state.hotels.filter((x) => x.id !== h.id);
      save('Alloggio eliminato'); closeSheet(); renderLogistics(); renderHotelTonight(); renderMap();
    });
    return cleanup;
  });
}

/* =========================================================
   BACKUP JSON
   ========================================================= */
async function exportBackup() {
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  const name = `giappone-backup-${stamp}.json`;
  const json = JSON.stringify({ app: 'japan-trip', exportedAt: new Date().toISOString(), state }, null, 2);
  // App Android: il salvataggio passa dal sistema (scegli cartella/Drive)
  if (window.AndroidBridge && window.AndroidBridge.saveFile) {
    window.AndroidBridge.saveFile(name, json);
    return;
  }
  const blob = new Blob([json], { type: 'application/json' });
  // In modalità app (schermata Home) iOS gestisce meglio il foglio di condivisione
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && window.matchMedia('(display-mode: standalone)').matches) {
      await navigator.share({ files: [file], title: 'Backup viaggio Giappone' });
      toast('Backup esportato');
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Backup scaricato');
}
function importBackup(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      const incoming = data.state || data;
      if (!incoming || typeof incoming.days !== 'object') throw new Error('formato');
      const nDays = Object.keys(incoming.days).length;
      const nStops = Object.values(incoming.days).reduce((a, d) => a + ((d && d.stops) || []).length, 0);
      if (!confirm(`Importare il backup?\n${nDays} giorni · ${nStops} tappe${data.exportedAt ? '\nEsportato: ' + new Date(data.exportedAt).toLocaleString('it-IT') : ''}\n\nI dati attuali verranno sostituiti.`)) return;
      state = normalize(incoming);
      save('Backup importato ✓');
      if (!state.days[current]) current = allDates()[0];
      renderAll(); renderModeSeg();
    } catch (e) {
      toast('File non valido');
    }
  };
  r.readAsText(file);
}
function renderLastSaved() {
  const el = $('#lastSaved');
  if (el) el.textContent = state.updatedAt ? 'Ultima modifica: ' + new Date(state.updatedAt).toLocaleString('it-IT') : '';
}
function renderModeSeg() {
  $$('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === state.settings.travelMode));
}

/* =========================================================
   EVENTI
   ========================================================= */
function bind() {
  $('#days').addEventListener('click', (e) => {
    const b = e.target.closest('.day');
    if (b) setDay(b.dataset.day);
  });
  $$('.tab[data-view]').forEach((t) => t.addEventListener('click', () => showView(t.dataset.view)));
  $('#addStop').addEventListener('click', addSheet);
  $('#menuBtn').addEventListener('click', () => ($('#drawer').hidden ? openDrawer() : closeDrawer()));
  $('#drawerBackdrop').addEventListener('click', closeDrawer);
  $('#brandBtn').addEventListener('click', () => showView('home'));
  $('#drawer').addEventListener('click', (e) => {
    const b = e.target.closest('[data-nav]');
    if (!b) return;
    const n = b.dataset.nav;
    if (n === 'close') return closeDrawer();
    if (n === 'trip') return startTrip();
    if (n === 'pitch') { closeDrawer(); return startPitch(); }
    if (n === 'exitTrip') { ui.mode = 'home'; saveUi(); return showView('home'); }
    showView(n);
  });
  $('#home').addEventListener('click', (e) => {
    const b = e.target.closest('[data-home]');
    if (!b) return;
    const n = b.dataset.home;
    if (n === 'trip') startTrip(); else if (n === 'pitch') startPitch(); else showView(n);
  });
  bindExpenses();
  bindBookings();
  $('#dayTitle').addEventListener('click', dayTitleForm);
  $('#mapToggle').addEventListener('click', () => {
    const w = $('#mapWrap');
    w.classList.toggle('expanded');
    $('#mapToggle').textContent = w.classList.contains('expanded') ? '⤡' : '⤢';
    setTimeout(() => renderMap(), 280);
  });
  $('#sortByTime').addEventListener('click', () => {
    const list = curDay().stops;
    const key = (x) => SLOT_ORDER.indexOf(slotOf(x)) * 10000 + (x.time ? +x.time.replace(':', '') : 9999);
    list.sort((a, b) => key(a) - key(b));
    save('Ordinate per fascia e orario'); renderAll();
  });

  $('#stops').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const li = b.closest('.stop');
    const list = curDay().stops;
    const i = list.findIndex((s) => s.id === li.dataset.id);
    if (i < 0) return;
    const s = list[i];
    switch (b.dataset.act) {
      case 'done':
        s.done = !s.done;
        if (navigator.vibrate) navigator.vibrate(12);
        save(); renderAll(); break;
      case 'expand':
        b.parentElement.classList.toggle('open');
        b.textContent = b.parentElement.classList.contains('open') ? 'Riduci ▴' : 'Mostra tutto ▾'; break;
      case 'ja': showJa(s); break;
      case 'story': showStory(s); break;
      case 'booking': showView('bookings'); break;
      case 'edit': stopForm(s); break;
      case 'up': if (i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); renderAll(); } break;
      case 'down': if (i < list.length - 1) { [list[i + 1], list[i]] = [list[i], list[i + 1]]; save(); renderAll(); } break;
      case 'del':
        if (confirm(`Eliminare "${s.name}"?`)) { list.splice(i, 1); save('Tappa eliminata'); renderAll(); }
        break;
    }
  });

  $('#hotelTonight').addEventListener('click', () => showView('logistics'));
  $('#logistics').addEventListener('click', (e) => {
    const t = e.target;
    const ef = t.closest('[data-edit-flight]'); if (ef) return flightForm(ef.dataset.editFlight);
    const eh = t.closest('[data-edit-hotel]'); if (eh) return hotelForm(eh.dataset.editHotel);
    const jh = t.closest('[data-ja-hotel]'); if (jh) return showJa(state.hotels.find((h) => h.id === jh.dataset.jaHotel));
    if (t.closest('[data-add-hotel]')) return hotelForm(null);
  });

  $('#sheetBackdrop').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(); });
  $('#jaClose').addEventListener('click', hideJa);
  $('#storyClose').addEventListener('click', hideStory);
  $('#storySpeak').addEventListener('click', toggleSpeak);
  $('#storyBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-wiki]');
    if (b && storyStop) loadWiki(storyStop, b.dataset.wiki === 'retry');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); hideJa(); closeDrawer(); } });

  $('#exportBtn').addEventListener('click', exportBackup);
  $('#importFile').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) importBackup(f); e.target.value = ''; });
  $('#modeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    state.settings.travelMode = b.dataset.mode;
    save('Modalità: ' + (b.dataset.mode === 'walking' ? 'a piedi' : 'mezzi pubblici'));
    renderModeSeg(); renderStops();
  });
  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('Sostituire TUTTI i dati con quelli di esempio? Esporta prima un backup se ti servono.')) return;
    state = normalize(clone(SEED));
    save('Dati di esempio ripristinati'); current = allDates()[0]; renderAll();
  });
  $('#planBtn').addEventListener('click', () => {
    if (!confirm('Caricare il programma 9–22 maggio? Le tappe e gli alloggi attuali vengono sostituiti (prima salvo una copia di sicurezza sul telefono).')) return;
    loadPlan();
  });
  $('#undoPlanBtn').addEventListener('click', restoreBeforePlan);
  $('#planBanner').addEventListener('click', (e) => {
    const b = e.target.closest('[data-plan]');
    if (!b) return;
    if (b.dataset.plan === 'load') loadPlan();
    else { ui.planDismissed = PLAN_VERSION; saveUi(); renderPlanBanner(); toast('Puoi caricarlo quando vuoi dalla scheda Dati'); }
  });
}

/* =========================================================
   PROGRAMMA DI VIAGGIO (versione inclusa nell'app)
   ========================================================= */
const BACKUP_KEY = 'jt.state.before-plan';
function loadPlan() {
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify(state)); } catch {}
  const plan = clone(SEED);
  const fresh = normalize(plan);
  fresh.settings = { ...fresh.settings, ...(state.settings || {}) };
  // spese, nomi e cambio non fanno parte del programma: restano
  fresh.people = state.people; fresh.peopleAt = state.peopleAt; fresh.expenses = state.expenses || [];
  // voli già compilati dall'utente: si tengono
  for (const k of ['outbound', 'inbound']) {
    const old = state.flights && state.flights[k];
    if (old && (old.airline || old.number)) fresh.flights[k] = { ...fresh.flights[k], ...old };
  }
  // dati Wikipedia già scaricati per tappe con lo stesso nome
  const wiki = {};
  for (const d of Object.values(state.days || {})) for (const st of d.stops || []) if (st.wiki) wiki[st.name] = st.wiki;
  for (const d of Object.values(fresh.days)) for (const st of d.stops) if (wiki[st.name]) st.wiki = wiki[st.name];
  state = fresh;
  state.planVersion = PLAN_VERSION;
  current = allDates()[0];
  ui.day = current; saveUi();
  save('Programma 9–22 maggio caricato ✓');
  renderAll(); renderModeSeg();
  showView('day');
}
function restoreBeforePlan() {
  let raw = null;
  try { raw = localStorage.getItem(BACKUP_KEY); } catch {}
  if (!raw) { toast('Nessuna copia precedente salvata'); return; }
  if (!confirm('Tornare ai dati che avevi prima di caricare il programma?')) return;
  state = normalize(JSON.parse(raw));
  state.planVersion = PLAN_VERSION; // non riproporre il banner
  current = allDates()[0];
  save('Dati precedenti ripristinati'); renderAll();
}

/* =========================================================
   PITCH DEL VIAGGIO
   ========================================================= */
function startPitch(opts = {}) {
  stopSpeak();
  openPitch({
    state, hotels: state.hotels, cats: CATS, dayCost, fmtYen,
    speak: (t) => {
      if (window.AndroidBridge && window.AndroidBridge.speak) { window.AndroidBridge.speak(t); return; }
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'it-IT';
      const v = speechSynthesis.getVoices().find((x) => /^it[-_]/i.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    },
    stopSpeak: () => {
      if (window.AndroidBridge && window.AndroidBridge.stopSpeak) window.AndroidBridge.stopSpeak();
      else if ('speechSynthesis' in window) speechSynthesis.cancel();
    },
    onOpenPlan: () => startTrip(),
    ...opts
  });
}

/* =========================================================
   AVVIO
   ========================================================= */
const ctx = {
  getState: () => state, save, toast, openSheet, closeSheet, field, formData, esc, uid, safeUrl, fmtDate, dateParts,
  $, ui, saveUi, setDay, showView, todayIso,
  refresh: () => renderAll(),
  defaultDate: () => todayIso(),
  plannedJpy: () => allDates().reduce((a, k) => a + dayCost(state.days[k]), 0)
};
initExpenses(ctx);
initBookings(ctx);
bind();
initMap();
renderAll();
showView(ui.mode === 'trip' ? 'day' : 'home');
setTimeout(syncReminders, 2500);
{
  const q = new URLSearchParams(location.search).get('pitch');
  if (q) startPitch({ record: q === 'record' });
}
requestAnimationFrame(() => {
  const el = $(`.day[data-day="${current}"]`);
  el && el.scrollIntoView({ inline: 'center', block: 'nearest' });
});
if (!localStorage.getItem(KEY)) save();

/* ---------- Integrazione app Android ---------- */
// Tasto Indietro: chiude prima schermo giapponese / pannello / altre schede
window.__back = () => {
  if (!$('#jaView').hidden) { hideJa(); return true; }
  if (!$('#storyView').hidden) { hideStory(); return true; }
  if (document.querySelector('.pitch')) { document.querySelector('.pitch [data-pitch="close"]').click(); return true; }
  if (!$('#sheet').hidden) { closeSheet(); return true; }
  if (!$('#drawer').hidden) { closeDrawer(); return true; }
  if (ui.mode === 'trip' && activeView !== 'day') { showView('day'); return true; }
  if (ui.mode !== 'trip' && activeView !== 'home') { showView('home'); return true; }
  return false;
};
// Esito del salvataggio backup fatto dal sistema Android
window.__onSaved = (ok) => {
  if (ok === null) return; // annullato
  toast(ok ? 'Backup salvato ✓' : '⚠︎ Backup non salvato');
};

if ('serviceWorker' in navigator && !window.AndroidBridge) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw && nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('Nuova versione: riapri l\'app per aggiornare');
        });
      });
    }).catch((e) => console.warn('SW non registrato', e));
  });
}
