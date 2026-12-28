/* ATTIVITÀ PRENOTATE — tutte le cose da prenotare in un'unica pagina, senza dividerle per giorno.
   Il giorno dell'attività arriva un promemoria alle 7:00 (ora del Giappone):
   - app Android: notifica del telefono (programmata dall'app);
   - iPhone / browser: eventi nel Calendario con avviso alle 7:00 (file .ics). */

let C;
export function initBookings(ctx) { C = ctx; }

const st = () => C.getState();
const REMIND_H = 7; // ora locale giapponese (UTC+9, niente ora legale)

export function normalizeBookings(s) {
  for (const d of Object.values(s.days || {})) for (const x of d.stops || []) {
    if (!x.booking) x.booking = { needed: /prenot/i.test(x.notes || ''), status: 'todo', ref: '', time: '', link: '', note: '' };
  }
  return s;
}
export function allBookings() {
  const s = st();
  const out = [];
  for (const k of Object.keys(s.days).sort()) for (const x of s.days[k].stops) if (x.booking && x.booking.needed) out.push({ date: k, stop: x });
  return out.sort((a, b) => a.date.localeCompare(b.date) || ((a.stop.booking.time || a.stop.time || '99') .localeCompare(b.stop.booking.time || b.stop.time || '99')));
}
export function bookingCounts() {
  const all = allBookings();
  return { total: all.length, done: all.filter((b) => b.stop.booking.status === 'done').length };
}
export function nextBooking() {
  const today = C.todayIso();
  return allBookings().find((b) => b.date >= today) || null;
}
const touch = (b) => { b.updatedAt = new Date().toISOString(); return b; };
/* 7:00 del giorno in Giappone, come istante assoluto */
const remindAt = (dateKey) => { const [y, m, d] = dateKey.split('-').map(Number); return Date.UTC(y, m - 1, d, REMIND_H - 9, 0, 0); };

/* ---------- vista ---------- */
let filter = 'all';
export function renderBookings() {
  const root = C.$('#bookings');
  if (!root) return;
  const all = allBookings();
  const { total, done } = bookingCounts();
  const shown = all.filter((b) => filter === 'all' || (filter === 'todo' ? b.stop.booking.status !== 'done' : b.stop.booking.status === 'done'));
  const android = !!(window.AndroidBridge && window.AndroidBridge.scheduleReminders);
  const on = C.ui.reminders !== false;
  root.innerHTML = `
    <div class="bk-head">
      <div class="bk-count"><b>${done}</b> di ${total} prenotate</div>
      <div class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></div>
    </div>
    <div class="seg seg3 bk-filter">
      ${[['all', 'Tutte'], ['todo', 'Da prenotare'], ['done', 'Prenotate']].map(([k, l]) => `<button class="${filter === k ? 'on' : ''}" data-bkf="${k}">${l}</button>`).join('')}
    </div>
    <div class="panel bk-remind">
      <div class="bk-remind-row"><span class="bk-bell">🔔</span><div><b>Promemoria alle 7:00</b><small>Il giorno dell'attività, ora del Giappone</small></div>
      ${android ? `<button class="switch ${on ? 'on' : ''}" data-bk="toggle" role="switch" aria-checked="${on}"><i></i></button>` : ''}</div>
      ${android
        ? `<p class="muted small">${on ? 'Attivi: riceverai una notifica alle 7:00 nei giorni con attività da prenotare o prenotate.' : 'Disattivati.'}</p>
           <button class="btn small block" data-bk="test">Prova una notifica (tra 10 secondi)</button>`
        : `<p class="muted small">Su iPhone aggiungi i promemoria al Calendario: un evento per giorno, con avviso alle 7:00 ora del Giappone. Ripeti dopo aver cambiato orari o prenotazioni.</p>
           <button class="btn primary small block" data-bk="ics">📅 Aggiungi al Calendario</button>`}
    </div>
    <div class="bk-list">${shown.map(cardHtml).join('') || `<p class="muted center">${filter === 'done' ? 'Ancora nessuna prenotazione confermata.' : 'Niente da prenotare 🎉'}</p>`}</div>
    <p class="muted small center bk-hint">Per aggiungere un'attività a questa lista: apri la tappa nel programma → Modifica → «Da prenotare».</p>`;
}
function cardHtml({ date, stop }) {
  const b = stop.booking;
  const ok = b.status === 'done';
  const time = b.time || stop.time;
  const link = C.safeUrl(b.link);
  return `<div class="bk-card ${ok ? 'ok' : ''}" data-id="${C.esc(stop.id)}" data-date="${date}">
    <div class="bk-top">
      <div class="bk-date"><b>${C.dateParts(date).n}</b><span>${C.dateParts(date).wd}</span></div>
      <div class="bk-main">
        <b>${C.esc(stop.name)}</b>
        ${stop.nameJa ? `<small lang="ja">${C.esc(stop.nameJa)}</small>` : ''}
        <span class="bk-meta">${time ? '🕒 ' + C.esc(time) : ''}${b.ref ? ` · # ${C.esc(b.ref)}` : ''}${stop.cost ? ` · ${C.esc(stop.cost)}` : ''}</span>
      </div>
      <button class="bk-status" data-bk="status">${ok ? '✓ Prenotato' : 'Da prenotare'}</button>
    </div>
    ${b.note ? `<p class="bk-note">${C.esc(b.note)}</p>` : ''}
    <div class="bk-actions">
      <button class="btn small" data-bk="edit">✎ Dettagli</button>
      ${link ? `<a class="btn small" href="${C.esc(link)}" target="_blank" rel="noopener">🔗 Apri link</a>` : `<a class="btn small" href="https://www.google.com/search?q=${encodeURIComponent((stop.mapsSearch || stop.name) + ' reservation')}" target="_blank" rel="noopener">🔎 Cerca</a>`}
      <button class="btn small" data-bk="day">Vai al giorno</button>
    </div>
  </div>`;
}

function editForm(stop, date) {
  const b = stop.booking;
  C.openSheet(`<h2>${C.esc(stop.name)}</h2>
    <p class="muted small">${C.esc(C.fmtDate(date))}${stop.time ? ' · in programma alle ' + C.esc(stop.time) : ''}</p>
    <form class="form-grid" autocomplete="off">
      <div class="field"><label>Stato</label><div class="seg seg2">
        <label><input type="radio" name="status" value="todo" ${b.status !== 'done' ? 'checked' : ''}><span>Da prenotare</span></label>
        <label><input type="radio" name="status" value="done" ${b.status === 'done' ? 'checked' : ''}><span>✓ Prenotato</span></label></div></div>
      <div class="two">${C.field('time', 'Orario prenotato', b.time || stop.time, { type: 'time' })}${C.field('ref', 'Codice prenotazione', b.ref, { ph: 'es. AB12CD' })}</div>
      ${C.field('link', 'Link (prenotazione o sito)', b.link, { type: 'url', ph: 'https://…' })}
      ${C.field('note', 'Note', b.note, { area: true, ph: 'es. a nome Rossi, 2 persone, arrivare 10 min prima' })}
      <label class="check-row"><input type="checkbox" name="needed" ${b.needed ? 'checked' : ''}> Tieni in questa lista</label>
      <div class="sheet-actions"><button type="button" class="btn ghost" data-close>Annulla</button><button class="btn primary">Salva</button></div>
    </form>`, (root) => {
    C.$('form', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const d = C.formData(root);
      stop.booking = touch({ ...b, status: d.status, time: d.time || '', ref: d.ref.trim(), link: d.link.trim(), note: d.note.trim(), needed: !!d.needed });
      C.save('Prenotazione aggiornata'); C.closeSheet(); C.refresh(); syncReminders();
    });
  });
}

/* ---------- promemoria ---------- */
function reminderList() {
  const days = {};
  for (const b of allBookings()) (days[b.date] = days[b.date] || []).push(b.stop);
  const now = Date.now();
  return Object.entries(days).map(([date, stops]) => {
    const todo = stops.filter((s) => s.booking.status !== 'done').length;
    const text = stops.map((s) => `${s.booking.time || s.time || ''} ${s.name}${s.booking.status === 'done' ? ' ✓' : ' (da prenotare!)'}`.trim()).join(' · ');
    return { id: date, at: remindAt(date), title: `旅 Oggi: ${stops.length === 1 ? stops[0].name : stops.length + ' attività prenotate'}${todo ? ' · ' + todo + ' da prenotare' : ''}`, text };
  }).filter((r) => r.at > now);
}
export function syncReminders() {
  if (!(window.AndroidBridge && window.AndroidBridge.scheduleReminders)) return;
  const list = C.ui.reminders === false ? [] : reminderList();
  try { window.AndroidBridge.scheduleReminders(JSON.stringify(list)); } catch (e) { console.warn(e); }
}
function icsDate(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
const icsText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
function exportIcs() {
  const days = {};
  for (const b of allBookings()) (days[b.date] = days[b.date] || []).push(b.stop);
  const now = icsDate(Date.now());
  const ev = Object.entries(days).map(([date, stops]) => {
    const at = remindAt(date);
    const todo = stops.filter((s) => s.booking.status !== 'done').length;
    const desc = stops.map((s) => `${s.booking.time || s.time || '--:--'} ${s.name}${s.booking.status === 'done' ? ' ✓ prenotato' : ' — DA PRENOTARE'}${s.booking.ref ? ' (#' + s.booking.ref + ')' : ''}`).join('\n');
    return ['BEGIN:VEVENT', `UID:jt-bk-${date}@japan-trip`, `DTSTAMP:${now}`, `DTSTART:${icsDate(at)}`, `DTEND:${icsDate(at + 15 * 60000)}`,
      `SUMMARY:${icsText(`旅 Oggi: ${stops.map((s) => s.name).join(', ')}`)}`, `DESCRIPTION:${icsText(desc)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(todo ? `${todo} attività da prenotare oggi` : 'Attività prenotate di oggi')}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//japan-trip//promemoria//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Giappone · prenotazioni', ...ev, 'END:VCALENDAR'].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'giappone-promemoria.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  C.toast(`${ev.length} promemoria pronti: aprili e scegli «Aggiungi tutti»`);
}

export function bindBookings() {
  C.$('#bookings').addEventListener('click', (e) => {
    const f = e.target.closest('[data-bkf]');
    if (f) { filter = f.dataset.bkf; renderBookings(); return; }
    const b = e.target.closest('[data-bk]');
    if (!b) return;
    const a = b.dataset.bk;
    if (a === 'ics') return exportIcs();
    if (a === 'toggle') { C.ui.reminders = C.ui.reminders === false; C.saveUi(); syncReminders(); renderBookings(); C.toast(C.ui.reminders === false ? 'Promemoria disattivati' : 'Promemoria attivi alle 7:00'); return; }
    if (a === 'test') { window.AndroidBridge.testReminder && window.AndroidBridge.testReminder(); C.toast('Notifica di prova tra 10 secondi'); return; }
    const card = b.closest('.bk-card');
    if (!card) return;
    const date = card.dataset.date;
    const stop = st().days[date].stops.find((x) => x.id === card.dataset.id);
    if (!stop) return;
    if (a === 'status') {
      stop.booking.status = stop.booking.status === 'done' ? 'todo' : 'done';
      touch(stop.booking);
      if (navigator.vibrate) navigator.vibrate(12);
      C.save(stop.booking.status === 'done' ? 'Segnata come prenotata ✓' : 'Rimessa tra le cose da prenotare');
      C.refresh(); syncReminders();
    } else if (a === 'edit') editForm(stop, date);
    else if (a === 'day') { C.setDay(date); C.showView('day'); }
  });
}
