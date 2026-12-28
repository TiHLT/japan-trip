/* SPESE CONDIVISE — stile Settle Up, per due persone.
   Ognuno segna sul proprio telefono quello che paga; il saldo dice chi deve quanto a chi.
   I due telefoni si allineano mandandosi un codice (WhatsApp, messaggio…): le spese
   si uniscono senza doppioni, anche offline. Si può dettare la spesa a voce. */

export const EXP_CATS = {
  food: { label: 'Cibo', icon: '🍣' },
  transport: { label: 'Trasporti', icon: '🚆' },
  activity: { label: 'Attività', icon: '🎟' },
  lodging: { label: 'Alloggio', icon: '🏨' },
  shopping: { label: 'Shopping', icon: '🛍' },
  other: { label: 'Altro', icon: '•' }
};
const CAT_WORDS = {
  food: /sushi|cena|pranzo|colazione|ramen|ristorant|caff|bar\b|birra|sake|wagyu|yakiniku|yakitori|teppan|unagi|kaiseki|mercato|konbini|spuntino|gelato|t[eè]\b|matcha|dolc|izakaya|kushikatsu|granchio|okonomiyaki|takoyaki|bento|cibo|mangiat/,
  transport: /treno|metro|taxi|shinkansen|bus|suica|pasmo|romancecar|funivia|traghett|battello|aeroporto|rapi|freepass|pass\b|biglietto del treno|benzina|noleggio/,
  activity: /museo|ingresso|tempio|santuario|castello|teamlab|biglietto|tour|cerimonia|onsen|spettacolo|kabuki|sky|osservatorio|giardino|parco|attivit/,
  lodging: /hotel|ryokan|albergo|alloggio|tassa di soggiorno|deposito/,
  shopping: /souvenir|regalo|negozio|vestit|scarpe|coltell|ceramic|shopping|uniqlo|cosmetic|libr|manga|elettronic|duty/
};

let C; // contesto fornito da app.js
export function initExpenses(ctx) { C = ctx; }

/* ---------- dati ---------- */
export function normalizeExpenses(s) {
  if (!Array.isArray(s.people) || s.people.length !== 2) s.people = [{ id: 'p1', name: '' }, { id: 'p2', name: '' }];
  if (!Array.isArray(s.expenses)) s.expenses = [];
  s.settings = s.settings || {};
  if (!(+s.settings.eurJpy > 0)) s.settings.eurJpy = 176;
  return s;
}
const st = () => C.getState();
const people = () => st().people;
const P = (id) => people().find((p) => p.id === id) || { id, name: id };
const nameOf = (id) => P(id).name || (id === 'p1' ? 'Persona 1' : 'Persona 2');
const other = (id) => (id === 'p1' ? 'p2' : 'p1');
export const meId = () => C.ui.me || null;
const rate = () => +st().settings.eurJpy || 176;
const toJpy = (amt, cur) => (cur === 'EUR' ? amt * rate() : amt);
const group = (n) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const yen = (n) => (n < 0 ? '−' : '') + '¥' + group(n);
export const eur = (n) => { const v = Math.round(Math.abs(n) * 100) / 100; const [i, d] = v.toFixed(v < 100 ? 2 : 0).split('.'); return '€' + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
const money = (amt, cur) => (cur === 'EUR' ? eur(amt) : yen(amt));
const alt = (amt, cur) => (cur === 'EUR' ? yen(amt * rate()) : eur(amt / rate()));
const live = () => st().expenses.filter((e) => !e.deleted);
const touch = (e) => { e.updatedAt = new Date().toISOString(); e.by = meId() || ''; return e; };

/* Saldo in yen: positivo = p1 deve ricevere da p2 */
export function balance() {
  const net = { p1: 0, p2: 0 };
  for (const e of live()) {
    const a = toJpy(+e.amount || 0, e.cur);
    if (e.kind === 'transfer') { net[e.payer] += a; net[e.to] -= a; continue; }
    net[e.payer] += a;
    if (e.split === 'p1' || e.split === 'p2') net[e.split] -= a;
    else if (e.split === 'custom' && e.shares) {
      const s1 = toJpy(+e.shares.p1 || 0, e.cur), s2 = toJpy(+e.shares.p2 || 0, e.cur);
      const tot = s1 + s2 || 1;
      net.p1 -= a * (s1 / tot); net.p2 -= a * (s2 / tot);
    } else { net.p1 -= a / 2; net.p2 -= a / 2; }
  }
  return net.p1;
}
export function balanceText(short = false) {
  const b = balance();
  if (!live().length) return short ? 'Nessuna spesa ancora' : 'Nessuna spesa ancora';
  if (Math.abs(b) < 1) return 'Siete pari ✓';
  const creditor = b > 0 ? 'p1' : 'p2', debtor = other(creditor), amt = Math.abs(b);
  const me = meId();
  const v = `${yen(amt)} (≈ ${eur(amt / rate())})`;
  if (me === debtor) return `Devi ${v} a ${nameOf(creditor)}`;
  if (me === creditor) return `${nameOf(debtor)} ti deve ${v}`;
  return `${nameOf(debtor)} deve ${v} a ${nameOf(creditor)}`;
}
export function totalSpentJpy() {
  return live().filter((e) => e.kind !== 'transfer').reduce((a, e) => a + toJpy(+e.amount || 0, e.cur), 0);
}

/* ---------- vista ---------- */
let filter = 'all';
export function renderExpenses() {
  const root = C.$('#expenses');
  if (!root) return;
  const ready = people().every((p) => p.name) && meId();
  if (!ready) {
    root.innerHTML = `<div class="panel ex-setup">
      <div class="ex-hero-ico">💴</div>
      <h3>Spese condivise</h3>
      <p class="muted">Segnate chi paga cosa durante il viaggio: l'app calcola chi deve quanto all'altro, in yen e in euro. Si può anche dettare la spesa a voce.</p>
      <button class="btn primary block" data-ex="setup">Inizia: inserisci i vostri nomi</button>
      <button class="btn block" data-ex="sync">Ho un codice dall'altra persona</button></div>`;
    return;
  }
  const list = live().sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''));
  const b = balance();
  const settled = Math.abs(b) < 1;
  const tot = totalSpentJpy();
  const paid = { p1: 0, p2: 0 };
  const byCat = {};
  for (const e of list) if (e.kind !== 'transfer') {
    const a = toJpy(+e.amount || 0, e.cur);
    paid[e.payer] += a;
    byCat[e.cat || 'other'] = (byCat[e.cat || 'other'] || 0) + a;
  }
  const planned = C.plannedJpy() * 2; // stima del programma per due persone
  const shown = filter === 'all' ? list : list.filter((e) => (filter === 'transfer' ? e.kind === 'transfer' : e.cat === filter));
  const groups = {};
  for (const e of shown) (groups[e.date || ''] = groups[e.date || ''] || []).push(e);

  root.innerHTML = `
    <div class="ex-balance ${settled ? 'ok' : ''}">
      <span class="ex-lbl">Saldo</span>
      <b>${C.esc(balanceText())}</b>
      ${!settled && list.length ? `<button class="btn small" data-ex="settle">⇄ Salda il debito</button>` : ''}
    </div>
    <div class="ex-actions">
      <button class="btn primary ex-voice" data-ex="voice">🎤 Detta una spesa</button>
      <button class="btn" data-ex="add">＋ Spesa</button>
      <button class="btn" data-ex="sync">⇄ Allinea</button>
    </div>
    ${list.length ? `<div class="ex-stats">
      <div><span>Spesa totale</span><b>${yen(tot)}</b><small>≈ ${eur(tot / rate())}</small></div>
      <div><span>Ha pagato ${C.esc(nameOf('p1'))}</span><b>${yen(paid.p1)}</b><small>≈ ${eur(paid.p1 / rate())}</small></div>
      <div><span>Ha pagato ${C.esc(nameOf('p2'))}</span><b>${yen(paid.p2)}</b><small>≈ ${eur(paid.p2 / rate())}</small></div>
    </div>
    ${planned ? `<div class="ex-budget"><div class="ex-budget-row"><span>Rispetto al programma (stima per due)</span><b>${Math.round(tot / planned * 100)}%</b></div>
      <div class="bar"><i style="width:${Math.min(100, tot / planned * 100)}%"></i></div>
      <small>${yen(tot)} spesi su ≈ ${yen(planned)} stimati per attività, cibo e trasporti</small></div>` : ''}
    <div class="ex-cats">${Object.entries(EXP_CATS).map(([k, c]) => byCat[k] ? `<button class="ex-cat ${filter === k ? 'on' : ''}" data-filter="${k}"><span>${c.icon} ${c.label}</span><b>${yen(byCat[k])}</b></button>` : '').join('')}
      ${filter !== 'all' ? `<button class="ex-cat on" data-filter="all"><span>✕ Tutte</span></button>` : ''}</div>` : ''}
    <div class="ex-list">${Object.keys(groups).sort().reverse().map((d) => `
      <div class="ex-day">${d ? C.esc(C.fmtDate(d)) : 'Senza data'}</div>
      ${groups[d].map(rowHtml).join('')}`).join('') || `<p class="muted center ex-empty">Ancora nessuna spesa. Prova «🎤 Detta una spesa»: per esempio «cena sushi 8400 yen pagato da me a metà».</p>`}</div>
    <div class="panel ex-settings">
      <h3>Impostazioni spese</h3>
      <p class="muted small">Su questo telefono sei <b>${C.esc(nameOf(meId()))}</b> · Cambio: 1 € = ${rate()} ¥</p>
      <button class="btn block small" data-ex="setup">Nomi, chi sei e tasso di cambio</button>
    </div>`;
}
function rowHtml(e) {
  const c = EXP_CATS[e.cat] || EXP_CATS.other;
  if (e.kind === 'transfer') {
    return `<button class="ex-row transfer" data-edit="${C.esc(e.id)}"><span class="ico">⇄</span>
      <span class="main"><b>${C.esc(nameOf(e.payer))} → ${C.esc(nameOf(e.to))}</b><small>Rimborso</small></span>
      <span class="amt"><b>${money(+e.amount, e.cur)}</b><small>${alt(+e.amount, e.cur)}</small></span></button>`;
  }
  const split = e.split === 'p1' || e.split === 'p2' ? `solo per ${nameOf(e.split)}` : e.split === 'custom' ? 'divisa su misura' : 'a metà';
  return `<button class="ex-row" data-edit="${C.esc(e.id)}"><span class="ico">${c.icon}</span>
    <span class="main"><b>${C.esc(e.desc || c.label)}</b><small>Ha pagato ${C.esc(nameOf(e.payer))} · ${split}</small></span>
    <span class="amt"><b>${money(+e.amount, e.cur)}</b><small>${alt(+e.amount, e.cur)}</small></span></button>`;
}

/* ---------- impostazioni: nomi e chi sei ---------- */
export function setupForm(after) {
  const p = people();
  const me = meId() || 'p1';
  C.openSheet(`<h2>Spese condivise</h2>
    <form class="form-grid" autocomplete="off">
      <div class="two">${C.field('n1', 'Nome 1', p[0].name, { ph: 'es. Marco', extra: 'required' })}${C.field('n2', 'Nome 2', p[1].name, { ph: 'es. Giulia', extra: 'required' })}</div>
      <div class="field"><label>Chi sei su questo telefono?</label><div class="seg seg2">
        <label><input type="radio" name="me" value="p1" ${me === 'p1' ? 'checked' : ''}><span id="meL1">${C.esc(p[0].name || 'Nome 1')}</span></label>
        <label><input type="radio" name="me" value="p2" ${me === 'p2' ? 'checked' : ''}><span id="meL2">${C.esc(p[1].name || 'Nome 2')}</span></label>
      </div><div class="hint">Serve solo per scrivere «devi» o «ti deve». Sull'altro telefono si sceglie l'altro nome.</div></div>
      ${C.field('rate', 'Cambio: quanti yen per 1 euro', rate(), { type: 'number', extra: 'step="0.1" min="50" max="400" inputmode="decimal"' })}
      <div class="hint">Valore di partenza ≈ 176 (fine 2026): aggiornalo prima di partire o in viaggio.</div>
      <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">Salva</button></div>
    </form>`, (root) => {
    const f = C.$('form', root);
    f.addEventListener('input', () => {
      C.$('#meL1', root).textContent = C.$('#f-n1', root).value || 'Nome 1';
      C.$('#meL2', root).textContent = C.$('#f-n2', root).value || 'Nome 2';
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = C.formData(root);
      const s = st();
      s.people = [{ id: 'p1', name: d.n1.trim() }, { id: 'p2', name: d.n2.trim() }];
      s.peopleAt = new Date().toISOString();
      if (+d.rate > 0) { s.settings.eurJpy = +d.rate; s.settings.rateAt = new Date().toISOString(); }
      C.ui.me = d.me || 'p1'; C.saveUi();
      C.save('Impostazioni salvate'); C.closeSheet(); C.refresh();
      if (after) after();
    });
  });
}

/* ---------- form spesa ---------- */
export function expenseForm(exp, prefill = {}) {
  if (!(people().every((p) => p.name) && meId())) { setupForm(() => expenseForm(exp, prefill)); return; }
  const isNew = !exp;
  const e = exp || { id: C.uid('e'), kind: 'expense', date: C.defaultDate(), desc: '', amount: '', cur: 'JPY', payer: meId(), split: 'equal', shares: { p1: '', p2: '' }, cat: 'food', note: '', ...prefill };
  if (e.kind === 'transfer') return transferForm(e);
  const catRadios = Object.entries(EXP_CATS).map(([k, c]) => `<label><input type="radio" name="cat" value="${k}" ${e.cat === k ? 'checked' : ''}><span>${c.icon} ${c.label}</span></label>`).join('');
  C.openSheet(`<h2>${isNew ? 'Nuova spesa' : 'Modifica spesa'}</h2>
    <form class="form-grid" autocomplete="off">
      ${C.field('desc', 'Descrizione', e.desc, { ph: 'es. Cena sushi a Shibuya' })}
      <div class="ex-amount">
        <div class="field"><label for="f-amount">Importo</label><input id="f-amount" name="amount" type="number" inputmode="decimal" step="any" min="0" value="${C.esc(e.amount)}" placeholder="0" required></div>
        <div class="field"><label>Valuta</label><div class="seg seg2">
          <label><input type="radio" name="cur" value="JPY" ${e.cur !== 'EUR' ? 'checked' : ''}><span>¥ yen</span></label>
          <label><input type="radio" name="cur" value="EUR" ${e.cur === 'EUR' ? 'checked' : ''}><span>€ euro</span></label></div></div>
      </div>
      <div class="hint" id="convHint"></div>
      <div class="field"><label>Chi ha pagato</label><div class="seg seg2">
        ${['p1', 'p2'].map((p) => `<label><input type="radio" name="payer" value="${p}" ${e.payer === p ? 'checked' : ''}><span>${C.esc(nameOf(p))}</span></label>`).join('')}</div></div>
      <div class="field"><label>Per chi</label><div class="seg seg-split">
        <label><input type="radio" name="split" value="equal" ${!['p1', 'p2', 'custom'].includes(e.split) ? 'checked' : ''}><span>A metà</span></label>
        <label><input type="radio" name="split" value="p1" ${e.split === 'p1' ? 'checked' : ''}><span>Solo ${C.esc(nameOf('p1'))}</span></label>
        <label><input type="radio" name="split" value="p2" ${e.split === 'p2' ? 'checked' : ''}><span>Solo ${C.esc(nameOf('p2'))}</span></label>
        <label><input type="radio" name="split" value="custom" ${e.split === 'custom' ? 'checked' : ''}><span>Su misura</span></label></div></div>
      <div class="two" id="customShares" ${e.split === 'custom' ? '' : 'hidden'}>
        ${C.field('s1', 'Quota ' + C.esc(nameOf('p1')), e.shares && e.shares.p1, { type: 'number', extra: 'inputmode="decimal" step="any" min="0"' })}
        ${C.field('s2', 'Quota ' + C.esc(nameOf('p2')), e.shares && e.shares.p2, { type: 'number', extra: 'inputmode="decimal" step="any" min="0"' })}
      </div>
      <div class="field"><label>Categoria</label><div class="ex-catpick">${catRadios}</div></div>
      ${C.field('date', 'Data', e.date, { type: 'date' })}
      ${C.field('note', 'Note', e.note, { area: true, ph: 'facoltativo' })}
      <div class="sheet-actions">
        ${isNew ? '' : '<button type="button" class="btn ghost" data-del>🗑</button>'}
        <button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">${isNew ? 'Aggiungi' : 'Salva'}</button>
      </div>
    </form>`, (root) => {
    const f = C.$('form', root);
    const upd = () => {
      const d = C.formData(root);
      C.$('#customShares', root).hidden = d.split !== 'custom';
      const a = +d.amount;
      C.$('#convHint', root).textContent = a > 0 ? `≈ ${alt(a, d.cur)} · ${d.split === 'equal' ? `${money(a / 2, d.cur)} a testa` : ''}` : '';
    };
    f.addEventListener('input', upd); f.addEventListener('change', upd); upd();
    if (isNew && !e.amount) setTimeout(() => C.$('#f-amount', root).focus(), 250);
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const d = C.formData(root);
      const amt = +d.amount;
      if (!(amt > 0)) { C.toast('Inserisci un importo'); return; }
      const out = touch({
        ...e, desc: d.desc.trim(), amount: amt, cur: d.cur === 'EUR' ? 'EUR' : 'JPY', payer: d.payer, split: d.split,
        shares: d.split === 'custom' ? { p1: +d.s1 || 0, p2: +d.s2 || 0 } : null,
        cat: d.cat || 'other', date: d.date || C.defaultDate(), note: d.note.trim()
      });
      if (!out.createdAt) out.createdAt = out.updatedAt;
      const list = st().expenses;
      const i = list.findIndex((x) => x.id === out.id);
      if (i >= 0) list[i] = out; else list.push(out);
      C.save(isNew ? 'Spesa aggiunta ✓' : 'Spesa aggiornata'); C.closeSheet(); C.refresh();
    });
    const del = C.$('[data-del]', root);
    del && del.addEventListener('click', () => {
      if (!confirm('Eliminare questa spesa?')) return;
      const x = st().expenses.find((y) => y.id === e.id);
      if (x) { x.deleted = true; touch(x); }
      C.save('Spesa eliminata'); C.closeSheet(); C.refresh();
    });
  });
}
function transferForm(t) {
  const b = balance();
  const isNew = !st().expenses.some((x) => x.id === t.id);
  C.openSheet(`<h2>${isNew ? 'Salda il debito' : 'Rimborso'}</h2>
    <form class="form-grid">
      <div class="field"><label>Chi dà i soldi</label><div class="seg seg2">
        ${['p1', 'p2'].map((p) => `<label><input type="radio" name="payer" value="${p}" ${t.payer === p ? 'checked' : ''}><span>${C.esc(nameOf(p))}</span></label>`).join('')}</div></div>
      <div class="ex-amount">
        ${C.field('amount', 'Importo', t.amount, { type: 'number', extra: 'inputmode="decimal" step="any" min="0" required' })}
        <div class="field"><label>Valuta</label><div class="seg seg2">
          <label><input type="radio" name="cur" value="JPY" ${t.cur !== 'EUR' ? 'checked' : ''}><span>¥</span></label>
          <label><input type="radio" name="cur" value="EUR" ${t.cur === 'EUR' ? 'checked' : ''}><span>€</span></label></div></div>
      </div>
      ${C.field('date', 'Data', t.date, { type: 'date' })}
      <p class="hint">Saldo attuale: ${C.esc(balanceText())}${Math.abs(b) >= 1 ? '' : ''}</p>
      <div class="sheet-actions">
        ${isNew ? '' : '<button type="button" class="btn ghost" data-del>🗑</button>'}
        <button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">Registra</button></div>
    </form>`, (root) => {
    C.$('form', root).addEventListener('submit', (ev) => {
      ev.preventDefault();
      const d = C.formData(root);
      if (!(+d.amount > 0)) { C.toast('Inserisci un importo'); return; }
      const out = touch({ ...t, kind: 'transfer', payer: d.payer, to: other(d.payer), amount: +d.amount, cur: d.cur, date: d.date || C.defaultDate(), cat: 'other' });
      if (!out.createdAt) out.createdAt = out.updatedAt;
      const list = st().expenses;
      const i = list.findIndex((x) => x.id === out.id);
      if (i >= 0) list[i] = out; else list.push(out);
      C.save('Rimborso registrato ✓'); C.closeSheet(); C.refresh();
    });
    const del = C.$('[data-del]', root);
    del && del.addEventListener('click', () => {
      const x = st().expenses.find((y) => y.id === t.id);
      if (x) { x.deleted = true; touch(x); }
      C.save('Rimborso eliminato'); C.closeSheet(); C.refresh();
    });
  });
}
function settle() {
  const b = balance();
  if (Math.abs(b) < 1) { C.toast('Siete già pari'); return; }
  const debtor = b > 0 ? 'p2' : 'p1';
  transferForm({ id: C.uid('t'), kind: 'transfer', payer: debtor, to: other(debtor), amount: Math.round(Math.abs(b)), cur: 'JPY', date: C.defaultDate() });
}

/* ---------- dettatura vocale ---------- */
const NUMW = { zero: 0, un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15, sedici: 16, diciassette: 17, diciotto: 18, diciannove: 19, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90 };
/* "ottomilaquattrocento" → 8400 (numeri scritti a parole, fino a 999.999) */
function wordsToNumber(w) {
  let s = w.toLowerCase().replace(/[^a-zà]/g, '');
  if (!s) return null;
  let total = 0, cur = 0, matched = false;
  const keys = Object.keys(NUMW).sort((a, b) => b.length - a.length);
  while (s.length) {
    if (s.startsWith('mila')) { total += (cur || 1) * 1000; cur = 0; s = s.slice(4); matched = true; continue; }
    if (s.startsWith('mille')) { total += 1000; s = s.slice(5); matched = true; continue; }
    if (s.startsWith('cento')) { cur = (cur || 1) * 100; s = s.slice(5); matched = true; continue; }
    const k = keys.find((x) => s.startsWith(x)) || keys.find((x) => s.startsWith(x.slice(0, -1)) && x.length > 3 && /[aeio]$/.test(x));
    if (!k) return null;
    const used = s.startsWith(k) ? k.length : k.length - 1;
    cur += NUMW[k]; s = s.slice(used); matched = true;
  }
  return matched ? total + cur : null;
}
export function parseExpense(text) {
  const raw = String(text || '').trim();
  let t = ' ' + raw.toLowerCase().replace(/\s+/g, ' ') + ' ';
  const out = {};
  // valuta
  if (/€|\beur[oi]?\b/.test(t)) out.cur = 'EUR'; else out.cur = 'JPY';
  // importo: cifre (8.400 / 8400 / 8 400 / 12,50) oppure parole, con "mila"
  let amount = null;
  const m = t.match(/(\d{1,3}(?:[.\s]\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(mila|k\b)?/);
  if (m) {
    let n = m[1].replace(/\s/g, '');
    n = /[.]\d{3}(\D|$)/.test(n) && !/,/.test(n) ? n.replace(/\./g, '') : n.replace(/\./g, '').replace(',', '.');
    amount = parseFloat(n) * (m[2] ? 1000 : 1);
    t = t.replace(m[0], ' ');
  } else {
    for (const w of t.split(' ')) { const v = wordsToNumber(w); if (v && v >= 10) { amount = v; t = t.replace(' ' + w + ' ', ' '); break; } }
  }
  if (amount) out.amount = Math.round(amount * 100) / 100;
  t = t.replace(/€|\b(yen|euro|euri|eur|jpy)\b|¥/g, ' ');
  // chi ha pagato
  const me = meId() || 'p1', you = other(me);
  const nm = (id) => (nameOf(id) || '').toLowerCase();
  const findName = (str) => ['p1', 'p2'].find((p) => nm(p) && new RegExp('\\b' + nm(p) + '\\b').test(str));
  let payer = null;
  const who = (w) => (w === 'me' || w === 'io' ? me : findName(w) || (/^(lei|lui)$/.test(w) ? you : null));
  const before = t.match(/\b(\w+) (?:ha|l'ha) (?:pagat[oa]|offert[oa])/);
  const after = t.match(/\b(?:pagat[oa]|offert[oa]|ha pagato|ha offerto|paga)\s+(?:da\s+)?(\w+)/);
  if (/\bho pagato\b|\bpagato da me\b|\bpago io\b|\bl'?ho pagat[oa]\b|\boffro io\b|\bho offerto\b/.test(t)) payer = me;
  if (!payer && before) payer = who(before[1]);
  if (!payer && after) payer = who(after[1]);
  out.payer = payer || me;
  // divisione
  const sm = t.match(/\b(?:solo|tutto|tutta)\s+(?:per\s+|di\s+)?(\w+)/) || t.match(/\bregalo (?:per|a)\s+(\w+)/);
  if (sm) {
    const w = sm[1];
    out.split = w === 'me' || w === 'mio' || w === 'mia' || w === 'io' ? me : findName(w) || (/^(lei|lui)$/.test(w) ? you : 'equal');
  } else if (/\bper me\b(?! e)/.test(t) && !/a met[aà]|divis|insieme|per due/.test(t)) out.split = me;
  else out.split = 'equal';
  // categoria
  out.cat = Object.keys(CAT_WORDS).find((k) => CAT_WORDS[k].test(t)) || 'other';
  // descrizione: quello che resta, senza le parole di servizio
  const E = '(?=\\s|$)';
  let desc = t
    .replace(new RegExp("\\b(ho pagato|ho offerto|pagato da \\w+|pagata da \\w+|ha pagato (lei|lui|" + ['p1', 'p2'].map(nm).filter(Boolean).join('|') + ")|(lei|lui|" + ['p1', 'p2'].map(nm).filter(Boolean).join('|') + ") (ha|l'ha) (pagat[oa]|offert[oa])|ha pagato|pagat[oa]|pago io|offro io|offert[oa] da \\w+|l'?ho pagat[oa])" + E, 'g'), ' ')
    .replace(new RegExp('\\b(a met[aà]|divis[oa]( a met[aà]| in due)?|insieme|per due|solo (per |di )?\\w+|tutto (per |di )?\\w+|per me)' + E, 'g'), ' ')
    .replace(/\bregalo (per|a) \w+/g, ' regalo ')
    .replace(/\b(spesa|spesi|speso|costat[oa]|costa|di|da|per|il|lo|la|i|gli|le|un|una|uno)\s*$/g, ' ')
    .replace(/^\s*(spesa|ho speso|abbiamo speso)\b/, ' ')
    .replace(/\s+/g, ' ').trim();
  desc = desc.replace(/^(di|da|per|il|la|lo|un|una)\s+/, '').replace(/\s+(di|da|per)$/, '');
  // ripristina le maiuscole originali (nomi di luoghi, marchi…)
  const orig = {};
  for (const w of raw.split(/\s+/)) orig[w.toLowerCase().replace(/[.,!?;:]+$/, '')] = w.replace(/[.,!?;:]+$/, '');
  desc = desc.split(' ').map((w) => orig[w] || w).join(' ');
  out.desc = desc ? desc.charAt(0).toUpperCase() + desc.slice(1) : '';
  return out;
}

let recog = null;
export function voiceSheet() {
  if (!(people().every((p) => p.name) && meId())) { setupForm(voiceSheet); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const android = !!(window.AndroidBridge && window.AndroidBridge.listen);
  const canListen = android || !!SR;
  C.openSheet(`<h2>Detta una spesa</h2>
    <div class="voice">
      <button type="button" class="mic ${canListen ? '' : 'off'}" id="micBtn" aria-label="Avvia dettatura"><span>🎤</span></button>
      <p class="muted center" id="micState">${canListen ? 'Tocca il microfono e parla' : 'Usa il microfono della tastiera per dettare qui sotto'}</p>
      <textarea id="voiceText" class="voice-text" rows="3" placeholder="es. Cena sushi 8400 yen pagato da me a metà"></textarea>
      <div class="voice-ex">
        <span>Esempi:</span>
        <button type="button" data-ex-say="Cena sushi 8400 yen pagato da me a metà">«Cena sushi 8400 yen pagato da me a metà»</button>
        <button type="button" data-ex-say="Taxi 2300 yen ha pagato ${C.esc(nameOf(other(meId())))}">«Taxi 2300 yen ha pagato ${C.esc(nameOf(other(meId())))}»</button>
        <button type="button" data-ex-say="Coltello 15000 yen solo per me">«Coltello 15000 yen solo per me»</button>
      </div>
      <div id="voicePreview"></div>
    </div>
    <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Annulla</button><button type="button" class="btn primary" id="voiceGo">Continua →</button></div>`, (root) => {
    const ta = C.$('#voiceText', root), stEl = C.$('#micState', root), mic = C.$('#micBtn', root), pv = C.$('#voicePreview', root);
    const preview = () => {
      const p = parseExpense(ta.value);
      pv.innerHTML = ta.value.trim() ? `<div class="voice-pv">
        <span>${(EXP_CATS[p.cat] || EXP_CATS.other).icon} ${C.esc(p.desc || '—')}</span>
        <b>${p.amount ? money(p.amount, p.cur) : 'importo?'}</b>
        <small>Paga ${C.esc(nameOf(p.payer))} · ${p.split === 'equal' ? 'a metà' : 'solo per ' + C.esc(nameOf(p.split))}</small></div>` : '';
    };
    ta.addEventListener('input', preview);
    root.addEventListener('click', (e) => {
      const ex = e.target.closest('[data-ex-say]');
      if (ex) { ta.value = ex.dataset.exSay; preview(); }
    });
    const setListening = (on) => { mic.classList.toggle('on', on); stEl.textContent = on ? 'Ti ascolto… parla pure' : 'Tocca il microfono e parla'; };
    window.__onSpeech = (txt) => {
      setListening(false);
      if (txt) { ta.value = txt; preview(); } else stEl.textContent = 'Non ho capito: riprova o scrivi';
    };
    mic.addEventListener('click', () => {
      if (android) { setListening(true); window.AndroidBridge.listen(); return; }
      if (!SR) { ta.focus(); C.toast('Tocca 🎙 sulla tastiera per dettare'); return; }
      if (recog) { try { recog.stop(); } catch {} recog = null; setListening(false); return; }
      recog = new SR();
      recog.lang = 'it-IT'; recog.interimResults = true; recog.maxAlternatives = 1; recog.continuous = false;
      recog.onresult = (ev) => { ta.value = [...ev.results].map((r) => r[0].transcript).join(' '); preview(); };
      recog.onerror = (ev) => { stEl.textContent = ev.error === 'not-allowed' ? 'Permesso microfono negato: scrivi o usa la tastiera' : 'Non ho sentito bene: riprova'; };
      recog.onend = () => { recog = null; mic.classList.remove('on'); if (/ascolto/.test(stEl.textContent)) stEl.textContent = 'Fatto. Controlla e tocca Continua'; };
      try { recog.start(); setListening(true); } catch { setListening(false); }
    });
    C.$('#voiceGo', root).addEventListener('click', () => {
      const p = parseExpense(ta.value);
      if (recog) { try { recog.stop(); } catch {} recog = null; }
      C.closeSheet();
      expenseForm(null, { ...p, note: ta.value.trim() ? 'Dettato: «' + ta.value.trim() + '»' : '' });
    });
    return () => { if (recog) { try { recog.abort(); } catch {} recog = null; } window.__onSpeech = null; };
  });
}

/* ---------- allineamento tra i due telefoni ---------- */
const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function pipe(bytes, Stream, fmt) {
  const r = new Blob([bytes]).stream().pipeThrough(new Stream(fmt));
  return new Uint8Array(await new Response(r).arrayBuffer());
}
async function encode(obj) {
  const json = new TextEncoder().encode(JSON.stringify(obj));
  if (window.CompressionStream) {
    try { return 'JT1.' + b64u(await pipe(json, CompressionStream, 'deflate-raw')); } catch {}
  }
  let s = ''; for (let i = 0; i < json.length; i += 8192) s += String.fromCharCode(...json.subarray(i, i + 8192));
  return 'JT0.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function decode(text) {
  const m = String(text).match(/JT([01])\.([A-Za-z0-9_-]+)/);
  if (!m) throw new Error('codice');
  const bytes = unb64u(m[2]);
  const raw = m[1] === '1' ? await pipe(bytes, DecompressionStream, 'deflate-raw') : bytes;
  return JSON.parse(new TextDecoder().decode(raw));
}
function payload() {
  const s = st();
  const bookings = {};
  for (const d of Object.values(s.days)) for (const x of d.stops) if (x.booking && x.booking.updatedAt) bookings[x.id] = x.booking;
  return { t: 'jt-sync', v: 1, from: meId(), at: new Date().toISOString(), people: s.people, peopleAt: s.peopleAt || '', rate: s.settings.eurJpy, rateAt: s.settings.rateAt || '', expenses: s.expenses, bookings };
}
function merge(p) {
  const s = st();
  let added = 0, changed = 0, books = 0;
  const byId = new Map(s.expenses.map((e) => [e.id, e]));
  for (const e of p.expenses || []) {
    const mine = byId.get(e.id);
    if (!mine) { s.expenses.push(e); added++; }
    else if ((e.updatedAt || '') > (mine.updatedAt || '')) { Object.assign(mine, e); changed++; }
  }
  const localNames = s.people.every((x) => x.name);
  if (Array.isArray(p.people) && p.people.every((x) => x.name) && (!localNames || (p.peopleAt || '') > (s.peopleAt || ''))) { s.people = p.people; s.peopleAt = p.peopleAt; }
  if (+p.rate > 0 && (p.rateAt || '') > (s.settings.rateAt || '')) { s.settings.eurJpy = +p.rate; s.settings.rateAt = p.rateAt; }
  const stops = {};
  for (const d of Object.values(s.days)) for (const x of d.stops) stops[x.id] = x;
  for (const [id, b] of Object.entries(p.bookings || {})) {
    const x = stops[id];
    if (x && (b.updatedAt || '') > ((x.booking && x.booking.updatedAt) || '')) { x.booking = { ...x.booking, ...b }; books++; }
  }
  return { added, changed, books };
}
export function syncSheet() {
  const ready = people().every((p) => p.name) && meId();
  const otherName = ready ? nameOf(other(meId())) : "l'altra persona";
  C.openSheet(`<h2>Allinea i due telefoni</h2>
    <p class="muted">Ognuno segna le spese sul proprio telefono. Ogni tanto mandatevi il codice: le spese e lo stato delle prenotazioni si uniscono senza doppioni. Funziona anche offline.</p>
    ${ready ? `<div class="panel sync-step"><h3>1 · Invia a ${C.esc(otherName)}</h3>
      <button class="btn primary block" id="syncSend">Invia le mie spese</button>
      <textarea id="syncOut" class="voice-text" rows="2" readonly hidden></textarea></div>` : ''}
    <div class="panel sync-step"><h3>${ready ? '2 · ' : ''}Ricevi da ${C.esc(otherName)}</h3>
      <p class="muted small">Copia tutto il messaggio ricevuto e incollalo qui.</p>
      <textarea id="syncIn" class="voice-text" rows="3" placeholder="Incolla qui il messaggio con il codice JT…"></textarea>
      <div class="two"><button class="btn block" id="syncPaste">📋 Incolla</button><button class="btn primary block" id="syncMerge">Unisci</button></div></div>
    <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Chiudi</button></div>`, (root) => {
    const send = C.$('#syncSend', root);
    send && send.addEventListener('click', async () => {
      const code = await encode(payload());
      const msg = `旅 Spese e prenotazioni Giappone da ${nameOf(meId())}\nApri l'app → Spese → ⇄ Allinea → incolla tutto questo messaggio in «Ricevi».\n\n${code}`;
      if (window.AndroidBridge && window.AndroidBridge.shareText) { window.AndroidBridge.shareText('Spese Giappone', msg); return; }
      if (navigator.share) { try { await navigator.share({ title: 'Spese Giappone', text: msg }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      const out = C.$('#syncOut', root); out.hidden = false; out.value = msg; out.select();
      try { await navigator.clipboard.writeText(msg); C.toast('Copiato: incollalo in WhatsApp'); } catch { C.toast('Copia il testo qui sotto'); }
    });
    C.$('#syncPaste', root).addEventListener('click', async () => {
      try { C.$('#syncIn', root).value = await navigator.clipboard.readText(); } catch { C.toast('Tieni premuto nel riquadro e scegli Incolla'); }
    });
    C.$('#syncMerge', root).addEventListener('click', async () => {
      let p;
      try { p = await decode(C.$('#syncIn', root).value); } catch { C.toast('Codice non valido: copia tutto il messaggio'); return; }
      if (!p || p.t !== 'jt-sync') { C.toast('Codice non valido'); return; }
      const r = merge(p);
      if (!meId() && p.from) { C.ui.me = other(p.from); C.saveUi(); }
      C.save(`Unite: ${r.added} nuove spese, ${r.changed} aggiornate${r.books ? `, ${r.books} prenotazioni` : ''}`);
      C.closeSheet(); C.refresh();
      if (!(people().every((x) => x.name) && meId())) setupForm();
    });
  });
}

/* ---------- eventi della vista ---------- */
export function bindExpenses() {
  C.$('#expenses').addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) { filter = f.dataset.filter; renderExpenses(); return; }
    const ed = e.target.closest('[data-edit]');
    if (ed) { const x = st().expenses.find((y) => y.id === ed.dataset.edit); if (x) expenseForm(x); return; }
    const b = e.target.closest('[data-ex]');
    if (!b) return;
    ({ setup: () => setupForm(), sync: syncSheet, add: () => expenseForm(null), voice: voiceSheet, settle }[b.dataset.ex] || (() => {}))();
  });
}
