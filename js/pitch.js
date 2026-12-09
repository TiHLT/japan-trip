/* PITCH DEL VIAGGIO — una "storia" a schermo intero, animata, che presenta il viaggio.
   I contenuti si costruiscono dai dati dell'app (alloggi, giornate, tappe), quindi
   si aggiorna da solo quando modifichi il programma.
   Tocca a destra/sinistra per andare avanti/indietro, tieni premuto per mettere in pausa.
   ?pitch=record apre la modalità usata per esportare il video (niente pulsanti, nessun loop). */

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WD = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const day = (k) => { const d = new Date(k + 'T12:00:00'); return `${WD[d.getDay()]} ${d.getDate()}`; };
const nights = (a, b) => (a && b ? Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5) : 0);
const d = (s) => `style="--d:${s}s"`;

/* ---------- illustrazioni (SVG, niente emoji: si vedono uguali ovunque) ---------- */
const ART = {
  sun: `<svg class="art sun-art" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="110" fill="#d9432f"/></svg>`,
  route: (nodes) => {
    const h = 520, top = 30, step = (h - 2 * top) / Math.max(1, nodes.length - 1);
    const pts = nodes.map((_, i) => top + i * step);
    return `<svg class="art route-art" viewBox="0 0 320 ${h}" aria-hidden="true">
      <path class="route-line" d="M60 ${pts[0]} ${pts.map((y, i) => (i ? `C ${i % 2 ? 150 : -30} ${y - step / 2}, ${i % 2 ? 150 : -30} ${y - step / 2}, 60 ${y}` : '')).join(' ')}" />
      ${nodes.map((n, i) => `<g class="node" style="--d:${0.6 + i * 0.9}s">
        <circle cx="60" cy="${pts[i]}" r="13" fill="#0e0e10" stroke="#d9432f" stroke-width="4"/>
        <circle cx="60" cy="${pts[i]}" r="5" fill="#ece6da"/>
        <text x="92" y="${pts[i] - 4}" class="nd-city">${esc(n.city)}</text>
        <text x="92" y="${pts[i] + 22}" class="nd-sub">${esc(n.sub)}</text>
        <text x="310" y="${pts[i] - 4}" text-anchor="end" class="nd-ja">${esc(n.ja)}</text></g>`).join('')}
    </svg>`;
  },
  tokyo: `<svg class="art city-art" viewBox="0 0 400 220" aria-hidden="true">
    <g fill="#1d1d23">
      <rect x="0" y="130" width="46" height="90"/><rect x="40" y="105" width="36" height="115"/><rect x="72" y="140" width="40" height="80"/>
      <rect x="248" y="120" width="44" height="100"/><rect x="288" y="95" width="34" height="125"/><rect x="318" y="135" width="46" height="85"/><rect x="360" y="115" width="40" height="105"/>
      <rect x="118" y="150" width="50" height="70"/><rect x="200" y="145" width="52" height="75"/>
    </g>
    <g class="skytree"><path d="M178 220 L184 40 L186 40 L192 220 Z" fill="#2a2a33"/><rect x="176" y="96" width="18" height="10" rx="3" fill="#2a2a33"/><rect x="178" y="70" width="14" height="7" rx="3" fill="#2a2a33"/><line x1="185" y1="10" x2="185" y2="42" stroke="#2a2a33" stroke-width="2"/></g>
    <g class="windows">${Array.from({ length: 26 }, (_, i) => `<rect x="${[8, 20, 48, 60, 80, 96, 126, 140, 154, 208, 222, 236, 256, 270, 294, 306, 326, 340, 368, 382, 12, 52, 84, 262, 300, 372][i]}" y="${[150, 170, 120, 160, 155, 185, 165, 190, 175, 160, 180, 200, 135, 170, 110, 150, 150, 180, 130, 165, 195, 200, 200, 205, 200, 190][i]}" width="5" height="6" style="--t:${(i * 0.37) % 2.4}s"/>`).join('')}</g>
  </svg>`,
  fuji: `<svg class="art fuji-art" viewBox="0 0 400 240" aria-hidden="true">
    <circle cx="300" cy="70" r="34" fill="#d9432f" opacity=".9"/>
    <path d="M40 200 L170 62 Q200 40 230 62 L360 200 Z" fill="#2b3346"/>
    <path d="M170 62 Q200 40 230 62 L252 86 L234 80 L220 94 L204 82 L188 96 L176 82 L148 86 Z" fill="#ece6da"/>
    <rect x="0" y="200" width="400" height="40" fill="#16202b"/>
    <path d="M40 200 L170 230 L230 230 L360 200 Z" fill="#2b3346" opacity=".35"/>
    <g class="steam" fill="none" stroke="#ece6da" stroke-width="3" stroke-linecap="round" opacity=".5">
      <path style="--t:0s" d="M70 196 q-10 -16 0 -30 q10 -14 0 -28"/><path style="--t:.9s" d="M92 196 q-10 -16 0 -30 q10 -14 0 -28"/><path style="--t:1.7s" d="M114 196 q-10 -16 0 -30 q10 -14 0 -28"/>
    </g>
  </svg>`,
  torii: `<svg class="art torii-art" viewBox="0 0 400 300" aria-hidden="true">
    ${Array.from({ length: 6 }, (_, i) => `<g class="tg" style="--t:${i * 0.6}s"><g transform="translate(200 230)">
      <path d="M-120 -170 Q0 -190 120 -170 L116 -156 Q0 -174 -116 -156 Z" fill="#d9432f"/>
      <rect x="-96" y="-138" width="192" height="12" fill="#d9432f"/>
      <rect x="-82" y="-160" width="16" height="160" fill="#c33a28"/><rect x="66" y="-160" width="16" height="160" fill="#c33a28"/>
      <rect x="-86" y="-8" width="24" height="8" fill="#1a1a1a"/><rect x="62" y="-8" width="24" height="8" fill="#1a1a1a"/></g></g>`).join('')}
  </svg>`,
  osaka: `<svg class="art osaka-art" viewBox="0 0 400 240" aria-hidden="true">
    <g class="castle" fill="#ece6da">
      <rect x="150" y="170" width="100" height="40"/><path d="M135 172 L265 172 L250 158 L150 158 Z" fill="#3f6e5b"/>
      <rect x="160" y="128" width="80" height="30"/><path d="M145 130 L255 130 L240 116 L160 116 Z" fill="#3f6e5b"/>
      <rect x="170" y="92" width="60" height="24"/><path d="M158 94 L242 94 L228 80 L172 80 Z" fill="#3f6e5b"/>
      <rect x="180" y="62" width="40" height="18"/><path d="M170 64 L230 64 L216 48 L184 48 Z" fill="#3f6e5b"/>
      <rect x="120" y="208" width="160" height="12" fill="#55545a"/>
    </g>
    <text x="40" y="120" class="neon n1">大阪</text>
    <text x="392" y="196" text-anchor="end" class="neon n2">道頓堀</text>
  </svg>`,
  bag: `<svg class="art bag-art" viewBox="0 0 400 200" aria-hidden="true">
    <path d="M30 150 C 120 150, 140 60, 200 60 S 300 150, 370 150" fill="none" stroke="#3a3a44" stroke-width="3" stroke-dasharray="6 8"/>
    <text x="30" y="185" class="lbl">TOKYO</text><text x="370" y="185" text-anchor="end" class="lbl">KYOTO</text><text x="200" y="40" text-anchor="middle" class="lbl">HAKONE</text>
    <g class="suitcase"><rect x="-18" y="-20" width="36" height="30" rx="5" fill="#c9a45c"/><rect x="-8" y="-27" width="16" height="7" rx="3" fill="none" stroke="#c9a45c" stroke-width="3"/><rect x="-18" y="-8" width="36" height="3" fill="#0e0e10" opacity=".4"/></g>
    <g class="pack"><rect x="-11" y="-16" width="22" height="24" rx="7" fill="#d9432f"/><rect x="-7" y="-4" width="14" height="8" rx="3" fill="#0e0e10" opacity=".35"/></g>
  </svg>`,
  deer: `<svg class="art deer-art" viewBox="0 0 120 100" aria-hidden="true"><g fill="#c9a45c">
    <ellipse cx="60" cy="58" rx="28" ry="14"/><rect x="38" y="66" width="5" height="26"/><rect x="48" y="68" width="5" height="24"/><rect x="70" y="68" width="5" height="24"/><rect x="80" y="66" width="5" height="26"/>
    <g class="deer-head"><rect x="80" y="30" width="8" height="28" transform="rotate(15 84 44)"/><ellipse cx="94" cy="28" rx="10" ry="7"/>
    <path d="M90 22 l-4 -14 M88 14 l-6 -4 M96 21 l4 -14 M99 12 l6 -4" stroke="#c9a45c" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>
  </svg>`
};

/* ---------- costruzione delle slide dai dati ---------- */
function buildSlides({ state, dayCost, fmtYen }) {
  const dates = Object.keys(state.days).sort();
  const first = dates[0], last = dates[dates.length - 1];
  const hotels = [...state.hotels].filter((h) => h.checkInDate).sort((a, b) => a.checkInDate.localeCompare(b.checkInDate));
  const allStops = dates.flatMap((k) => state.days[k].stops.map((s) => ({ ...s, date: k })));
  const must = allStops.filter((s) => s.priority !== 'opt' && s.cat !== 'move').length;
  const visits = allStops.filter((s) => s.cat !== 'move').length;
  const foodStops = allStops.filter((s) => s.cat === 'food').length;
  const total = dates.reduce((a, k) => a + dayCost(state.days[k]), 0);
  const totNights = hotels.reduce((a, h) => a + nights(h.checkInDate, h.checkOutDate), 0) || dates.length - 1;
  const toBook = allStops.filter((s) => /prenot/i.test(s.notes || '')).length;
  const trad = allStops.filter((s) => /momento tradizionale/i.test(s.notes || '') || /^onsen prima|kaiseki/i.test(s.name)).slice(0, 6);
  const tradKanji = (s) => {
    const t = (s.name + ' ' + (s.notes || '')).toLowerCase();
    if (/cerimonia|matcha|tè/.test(t)) return '茶';
    if (/kaiseki/.test(t)) return '膳';
    if (/onsen/.test(t)) return '湯';
    if (/fiume|yuka/.test(t)) return '川';
    if (/jingu|santuario|shrine/.test(t)) return '神';
    return (s.nameJa || '・').slice(0, 1);
  };
  const cityShort = (h) => h.city.split('·')[0].trim();
  const JA = { Tokyo: '東京', Hakone: '箱根', Kyoto: '京都', Osaka: '大阪', Nara: '奈良' };
  const extra = (c) => (/kyoto/i.test(c) ? ' · + Nara' : /osaka/i.test(c) ? ' · + Himeji e Kobe' : /hakone/i.test(c) ? ' · ryokan e onsen' : '');
  // giorni passati in una città; il giorno d'arrivo si salta se è dedicato alla città precedente
  const daysIn = (h) => {
    const others = hotels.filter((x) => x !== h).map(cityShort);
    return dates.filter((k) => k >= h.checkInDate && (!h.checkOutDate || k < h.checkOutDate) &&
      !(k === h.checkInDate && others.some((c) => (state.days[k].title || '').includes(c))));
  };
  const dayList = (keys, max = 6) => `<ul class="p-days">${keys.slice(0, max).map((k, i) =>
    `<li class="a" ${d(1 + i * 0.35)}><b>${day(k)}</b><span>${esc(state.days[k].title || '')}</span></li>`).join('')}</ul>`;
  const hotelBy = (re) => hotels.find((h) => re.test(h.city)) || null;
  const fmtRange = () => {
    const a = new Date(first + 'T12:00:00'), b = new Date(last + 'T12:00:00');
    return `${a.getDate()} → ${b.getDate()} maggio ${b.getFullYear()}`;
  };

  const slides = [];
  slides.push({
    cls: 's-cover', dur: 5600,
    say: `Giappone, ${fmtRange()}. Due settimane in due: ritmo umano, cammini lunghi, cibo serio.`,
    html: `${ART.sun}<div class="p-body center">
      <div class="p-kicker a" ${d(0.3)}>Giappone · in due</div>
      <div class="p-big a" ${d(0.6)} lang="ja">旅</div>
      <h1 class="p-title a" ${d(1)}>${fmtRange()}</h1>
      <p class="p-sub a" ${d(1.5)}>${hotels.map(cityShort).join(' · ')}</p>
      <p class="p-tag a" ${d(2.2)}>Ritmo umano. Cammini lunghi. Cibo serio.</p></div>`
  });
  slides.push({
    cls: 's-route', dur: 7200,
    say: `Quattro basi, zero corse. ${hotels.map((h) => `${cityShort(h)}, ${nights(h.checkInDate, h.checkOutDate)} notti`).join('; ')}.`,
    html: `<div class="p-body"><div class="p-kicker a" ${d(0.2)}>Il percorso</div>
      <h2 class="p-h a" ${d(0.4)}>Quattro basi,<br>zero corse.</h2>
      ${ART.route(hotels.map((h) => { const c = cityShort(h); const n = nights(h.checkInDate, h.checkOutDate); return { city: c, ja: JA[c] || '', sub: `${n} ${n === 1 ? 'notte' : 'notti'}${extra(c)}` }; }))}</div>`
  });
  const tokyo = hotelBy(/tokyo/i);
  if (tokyo) slides.push({
    cls: 's-tokyo', dur: 7200,
    say: `Tokyo: ${nights(tokyo.checkInDate, tokyo.checkOutDate)} notti ad Asakusa. Templi all'alba, neon la sera.`,
    html: `${ART.tokyo}<div class="p-body"><div class="p-kicker a" ${d(0.2)}>東京 · ${nights(tokyo.checkInDate, tokyo.checkOutDate)} notti</div>
      <h2 class="p-h a" ${d(0.4)}>Tokyo: templi all'alba,<br>neon la sera.</h2>${dayList(daysIn(tokyo))}</div>`
  });
  slides.push({
    cls: 's-bags', dur: 6800,
    say: 'Zero sbattimenti con le valigie: partono da Tokyo e le ritroviamo a Kyoto. A Hakone si va solo con lo zainetto.',
    html: `<div class="p-body"><div class="p-kicker a" ${d(0.2)}>Logistica furba</div>
      <h2 class="p-h a" ${d(0.4)}>Valigie? Viaggiano da sole.</h2>${ART.bag}
      <ol class="p-steps">
        <li class="a" ${d(1.4)}><b>13/5 sera</b> le valigie grandi partono per Kyoto (Ta-Q-Bin)</li>
        <li class="a" ${d(2.2)}><b>14–15/5</b> Hakone con il solo zainetto</li>
        <li class="a" ${d(3)}><b>15/5</b> le ritroviamo in hotel a Kyoto</li>
        <li class="a" ${d(3.8)}><b>19/5</b> Kyoto → Osaka: 45 minuti di treno</li></ol></div>`
  });
  const hakone = hotelBy(/hakone/i);
  if (hakone) slides.push({
    cls: 's-hakone', dur: 6800,
    say: 'Hakone: una notte in ryokan. Yukata, onsen, cena kaiseki. Poi funivia sopra il vulcano e battello sul lago.',
    html: `${ART.fuji}<div class="p-body"><div class="p-kicker a" ${d(0.2)}>箱根 · una notte in ryokan</div>
      <h2 class="p-h a" ${d(0.4)}>La pausa nella natura.</h2>
      <div class="p-chips">${['Yukata', 'Onsen', 'Cena kaiseki', 'Colazione giapponese'].map((t, i) => `<span class="a" ${d(1 + i * 0.3)}>${t}</span>`).join('')}</div>
      <p class="p-line a" ${d(2.6)}>Funivia sopra il vulcano, nave pirata sul lago, torii nell'acqua.</p></div>`
  });
  const kyoto = hotelBy(/kyoto/i);
  if (kyoto) slides.push({
    cls: 's-kyoto', dur: 7200,
    say: `Kyoto: ${nights(kyoto.checkInDate, kyoto.checkOutDate)} notti tra mille torii, templi Zen, la cerimonia del tè. E mezza giornata a Nara con i cervi.`,
    html: `${ART.torii}<div class="p-body"><div class="p-kicker a" ${d(0.2)}>京都 · ${nights(kyoto.checkInDate, kyoto.checkOutDate)} notti</div>
      <h2 class="p-h a" ${d(0.4)}>Kyoto: mille torii<br>e il passo lento.</h2>${dayList(daysIn(kyoto))}
      <div class="p-deer a" ${d(3)}>${ART.deer}<span>Nara: i cervi che fanno l'inchino</span></div></div>`
  });
  const osaka = hotelBy(/osaka/i);
  if (osaka) slides.push({
    cls: 's-osaka', dur: 6800,
    say: 'Osaka: neon e street food, il castello, e una gita a Himeji con pranzo di vero manzo di Kobe.',
    html: `${ART.osaka}<div class="p-body"><div class="p-kicker a" ${d(0.2)}>大阪 · ${nights(osaka.checkInDate, osaka.checkOutDate)} notti</div>
      <h2 class="p-h a" ${d(0.4)}>Osaka: neon, castelli<br>e manzo di Kobe.</h2>${dayList(daysIn(osaka))}</div>`
  });
  slides.push({
    cls: 's-food', dur: 6800,
    say: `Il cibo, preso sul serio: ${foodStops} tappe gastronomiche. Wagyu A5, otoro, manzo di Kobe e di Matsusaka, anguilla, kaiseki.`,
    html: `<div class="p-body center"><div class="p-kicker a" ${d(0.2)}>${foodStops} tappe gastronomiche</div>
      <h2 class="p-h a" ${d(0.4)}>Il cibo,<br>preso sul serio.</h2>
      <div class="p-menu">${[['和牛 A5', 'Wagyu'], ['大トロ', 'Otoro'], ['神戸牛', 'Manzo di Kobe'], ['松阪牛', 'Matsusaka'], ['鰻', 'Unagi'], ['会席', 'Kaiseki'], ['焼き鳥', 'Yakitori'], ['蟹', 'Granchio']]
        .map(([ja, it], i) => `<div class="a" ${d(1 + i * 0.28)}><b lang="ja">${ja}</b><span>${it}</span></div>`).join('')}</div>
      <p class="p-line a" ${d(3.6)}>Proteine nobili, niente riempitivi.</p></div>`
  });
  if (trad.length) slides.push({
    cls: 's-trad', dur: 6200,
    say: 'E qualche momento lento, tradizionale: ' + trad.map((s) => s.name).join(', ') + '.',
    html: `<div class="p-body"><div class="p-kicker a" ${d(0.2)}>Momenti tradizionali</div>
      <h2 class="p-h a" ${d(0.4)}>Rallentare,<br>alla giapponese.</h2>
      <ul class="p-trad">${trad.map((s, i) => `<li class="a" ${d(1 + i * 0.4)}><span lang="ja">${tradKanji(s)}</span><b>${esc(s.name)}</b><small>${day(s.date)}</small></li>`).join('')}</ul></div>`
  });
  slides.push({
    cls: 's-num', dur: 6800,
    say: `In numeri: ${dates.length} giorni, ${totNights} notti, ${visits} tappe di cui ${must} imperdibili. Spesa stimata per attività, cibo e trasporti: circa ${Math.round(total / 1000)} mila yen a persona, hotel esclusi.`,
    html: `<div class="p-body"><div class="p-kicker a" ${d(0.2)}>In numeri</div>
      <div class="p-nums">
        <div class="a" ${d(0.5)}><b data-count="${dates.length}">0</b><span>giorni</span></div>
        <div class="a" ${d(0.8)}><b data-count="${totNights}">0</b><span>notti</span></div>
        <div class="a" ${d(1.1)}><b data-count="${visits}">0</b><span>tappe</span></div>
        <div class="a" ${d(1.4)}><b data-count="${must}">0</b><span>imperdibili</span></div>
      </div>
      <div class="p-budget a" ${d(2)}><span>Spesa stimata a persona</span><b>≈ ${fmtYen(total)}</b><small>attività, cibo e trasporti in Giappone · hotel e voli esclusi</small></div></div>`
  });
  slides.push({
    cls: 's-end', dur: 6000, end: true,
    say: 'Pronti a partire? Prossimo passo: prenotare voli e ristoranti.',
    html: `${ART.sun}<div class="p-body center">
      <div class="p-big small a" ${d(0.3)} lang="ja">行こう</div>
      <h1 class="p-title a" ${d(0.7)}>Pronti a partire?</h1>
      <p class="p-sub a" ${d(1.2)}>Prossimi passi: voli${toBook ? ` · ${toBook} prenotazioni da fare` : ''} · Freepass e Shinkansen</p>
      <button class="btn primary p-cta a" ${d(1.8)} data-pitch="plan">Apri il programma</button></div>`
  });
  return slides;
}

/* ---------- player ---------- */
export function openPitch(opts) {
  const { record = false, speak, stopSpeak, onOpenPlan } = opts;
  const slides = buildSlides(opts);
  const el = document.createElement('div');
  el.className = 'pitch' + (record ? ' record' : '');
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Pitch del viaggio');
  el.innerHTML = `
    <div class="p-bars">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <div class="p-top">
      <button class="p-btn" data-pitch="sound" aria-label="Narrazione">Voce: off</button>
      <button class="p-btn" data-pitch="close" aria-label="Chiudi">✕</button>
    </div>
    <div class="p-stage">${slides.map((s, i) => `<section class="slide ${s.cls}" data-i="${i}">${s.html}</section>`).join('')}</div>
    <div class="p-tap left" data-pitch="prev"></div><div class="p-tap right" data-pitch="next"></div>
    <div class="p-paused">II</div>`;
  document.body.appendChild(el);
  document.body.style.overflow = 'hidden';

  let i = -1, t0 = 0, elapsed = 0, raf = 0, paused = false, voice = false, holdT = 0, closed = false, held = false;
  const bars = [...el.querySelectorAll('.p-bars b')];
  const secs = [...el.querySelectorAll('.slide')];

  function countUp(sec) {
    sec.querySelectorAll('[data-count]').forEach((b) => {
      const to = +b.dataset.count, start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start - 500) / 1400);
        b.textContent = Math.max(0, Math.round(to * (1 - Math.pow(1 - Math.max(0, p), 3))));
        if (p < 1 && !closed) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function go(n) {
    if (n < 0) n = 0;
    if (n >= slides.length) { if (record) { window.__pitchDone = true; return; } n = slides.length - 1; paused = true; }
    i = n; elapsed = 0; t0 = performance.now();
    secs.forEach((s, k) => s.classList.toggle('on', k === i));
    bars.forEach((b, k) => { b.style.width = k < i ? '100%' : '0%'; });
    countUp(secs[i]);
    if (voice && speak) speak(slides[i].say);
  }
  function tick(now) {
    if (closed) return;
    if (!paused) {
      const p = Math.min(1, (elapsed + now - t0) / slides[i].dur);
      bars[i].style.width = (p * 100) + '%';
      if (p >= 1) {
        if (i === slides.length - 1) { bars[i].style.width = '100%'; if (record) window.__pitchDone = true; paused = !record; }
        else go(i + 1);
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function pause(on) {
    if (on === paused) return;
    if (on) elapsed += performance.now() - t0; else t0 = performance.now();
    paused = on;
    el.classList.toggle('is-paused', on);
  }
  function close() {
    closed = true;
    cancelAnimationFrame(raf);
    if (stopSpeak) stopSpeak();
    el.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (e.key === 'ArrowRight' || e.key === ' ') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'Escape') close();
  }
  document.addEventListener('keydown', onKey);

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pitch]');
    if (!b) return;
    const a = b.dataset.pitch;
    if (held && (a === 'next' || a === 'prev')) { held = false; return; }
    if (a === 'close') close();
    else if (a === 'next') { if (i === slides.length - 1) { paused = false; el.classList.remove('is-paused'); go(0); } else go(i + 1); }
    else if (a === 'prev') go(i - 1);
    else if (a === 'plan') { close(); onOpenPlan && onOpenPlan(); }
    else if (a === 'sound') {
      voice = !voice;
      b.textContent = voice ? 'Voce: on' : 'Voce: off';
      if (voice && speak) speak(slides[i].say); else if (stopSpeak) stopSpeak();
    }
  });
  // tieni premuto per mettere in pausa
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.p-top, .p-cta')) return;
    held = false;
    holdT = setTimeout(() => { held = true; pause(true); }, 260);
  });
  const release = () => { clearTimeout(holdT); if (el.classList.contains('is-paused') && i < slides.length - 1) setTimeout(() => pause(false), 0); };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  go(0);
  raf = requestAnimationFrame(tick);
  return { close };
}
