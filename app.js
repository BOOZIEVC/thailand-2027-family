{
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const D = s => new Date(String(s) + 'T00:00:00Z');
const iso = d => d.toISOString().slice(0, 10);
const addD = (s, n) => iso(new Date(D(s).getTime() + n * 864e5));
const diffD = (a, b) => Math.round((D(b) - D(a)) / 864e5);
const dm = s => s ? `${+s.slice(8, 10)}.${+s.slice(5, 7)}` : '';
const dd = s => s ? `${s.slice(8, 10)}.${s.slice(5, 7)}` : '';
const DOW = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const todayLocal = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
const ICON = {
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M5 4h14v12l-4 4H5zM15 20v-4h4M8 9h8M8 13h5"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z"/><circle cx="12" cy="10" r="2"/></svg>'
};
const DEF = {
  title: 'תאילנד 2027', start: '2027-01-22', end: '2027-02-19', travelers: (window.TRIP_STANDALONE ? ['מטייל 1', 'מטייל 2'] : []), kg: 7, rate: 0.0975, usd: 3.308, eur: 3.532, ratesAt: '2026-12-23', ratesPrev: null,
  modes: ['טיסה', 'מעבורת', 'סירה', 'מיניוואן', 'אוטובוס', 'רכבת', 'מונית / רכב', 'קטנוע'],
  packCats: ['מסמכים וכסף', 'בגדים', 'היגיינה ופארם', 'תרופות', 'אלקטרוניקה', 'שונות'],
  pointKinds: ['לעשות', 'לאכול', 'לראות', 'לינה'],
  taskOwners: ['שנינו'],
  docKinds: ['מלון', 'טיסה', 'מעבר', 'ביטוח', 'דרכון', 'כרטיס כניסה', 'קבלה', 'אחר'],
  budget: 0, costCats: ['לינה', 'טיסות', 'מעברים', 'אוכל', 'אטרקציות', 'קניות', 'אחר']
};
const PHOTOS = [['bangkok', 13.75, 100.5], ['chiangmai', 18.79, 98.98], ['pai', 19.36, 98.44], ['railay', 8.03, 98.82], ['kohtao', 9.75, 100.0]];
const SHOTS = { bangkok: 3, chiangmai: 4, pai: 1, railay: 4, kohtao: 4 }; // more pictures of each region, for the days that are already booked
const STOP_COLORS = ['#e8775a', '#d99a1c', '#5a9a4a', '#a8659c', '#0e8a9c', '#3f7fc4', '#e8775a'];
const AIRPORTS = { 'תל אביב': [34.88, 32.01], 'אבו דאבי': [54.65, 24.43], 'בנגקוק': [100.75, 13.69], 'דובאי': [55.36, 25.25] };
const KIND_COLORS = ['#f26b1d', '#c2185b', '#0b7480', '#6a4cc2', '#2e7d32', '#8d6e00', '#1565c0'];
const PRESETS = [
  ['בנגקוק', 13.7563, 100.5018], ["צ'אנג מאי", 18.7883, 98.9853], ['פאי', 19.3583, 98.4403], ["צ'אנג ראי", 19.9105, 99.8406],
  ['איוטאיה', 14.3532, 100.5689], ['קנצ\'נבורי', 14.0228, 99.5328], ['סוקוטאי', 17.0078, 99.8236], ['הואה הין', 12.5684, 99.9577],
  ['קראבי / אאו נאנג', 8.032, 98.8236], ['ריילי', 8.011, 98.839], ['קו לנטה', 7.6247, 99.079], ['קו פי פי', 7.7407, 98.7784],
  ['פוקט', 7.8804, 98.3923], ['קאו לאק', 8.6367, 98.2486], ['קאו סוק', 8.9133, 98.53], ['קו ליפה', 6.488, 99.306],
  ['סוראט תאני', 9.1382, 99.3215], ['קו סמוי', 9.512, 100.0136], ['קו פנגן', 9.75, 100.03], ['קו טאו', 10.0956, 99.8404],
  ["קו צ'אנג", 12.057, 102.327], ['קו סאמט', 12.565, 101.456]
];
const MI = {
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>',
  air: '<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>',
  boat: '<svg viewBox="0 0 24 24"><path d="M20 21c-1.4 0-2.8-.5-4-1.3a7 7 0 0 1-8 0c-1.2.8-2.6 1.3-4 1.3H2v2h2c1.4 0 2.7-.4 4-1a8.8 8.8 0 0 0 8 0c1.3.6 2.6 1 4 1h2v-2zM4 19c1.6 0 3-.9 4-2 1 1.1 2.4 2 4 2s3-.9 4-2c1 1.1 2.4 2 4 2l1.9-6.7a1 1 0 0 0-.7-1.3L20 10.6V6a2 2 0 0 0-2-2h-3V1H9v3H6a2 2 0 0 0-2 2v4.6l-1.3.4a1 1 0 0 0-.6 1.3zM6 6h12v4l-6-2-6 2z"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M18.9 6a1.5 1.5 0 0 0-1.4-1h-11a1.5 1.5 0 0 0-1.4 1L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8zM6.5 16a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM5 11l1.5-4.5h11L19 11z"/></svg>',
  bus: '<svg viewBox="0 0 24 24"><path d="M4 16c0 .9.4 1.7 1 2.2V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.8c.6-.5 1-1.3 1-2.2V6c0-3.5-3.6-4-8-4S4 2.5 4 6zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12z"/></svg>',
  train: '<svg viewBox="0 0 24 24"><path d="M12 2C8 2 4 2.5 4 6v9.5C4 17.4 5.6 19 7.5 19L6 20.5v.5h2.2l2-2H14l2 2h2v-.5L16.5 19c1.9 0 3.5-1.6 3.5-3.5V6c0-3.5-3.6-4-8-4zM7.5 17a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3.5-7H6V6h5zm2 0V6h5v4zm3.5 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>'
};
MI.bed = '<svg viewBox="0 0 24 24"><path d="M7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9a4 4 0 0 0-4-4z"/></svg>';
MI.play = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; MI.stop = '<svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>';
const line = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="ln"><path d="${p}"/></svg>`;
const CATI = { 'אוכל': line('M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1-3 4-3 7h3zm0 0v18'), 'אטרקציות': line('M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 8v10'), 'קניות': line('M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0') };
const modeIcon = m => { m = m || ''; return /טיס/.test(m) ? MI.air : /מעבור|סיר|שייט/.test(m) ? MI.boat : /אוטובוס/.test(m) ? MI.bus : /רכבת/.test(m) ? MI.train : MI.car; };
const LABELS = [
  ['בנגקוק',13.7563,100.5018,1],["צ'אנג מאי",18.7883,98.9853,1],["צ'אנג ראי",19.9105,99.8406,1],['פוקט',7.8804,98.3923,1],['קראבי',8.0863,98.9063,1],['קו סמוי',9.512,100.0136,1],
  ['פאי',19.3583,98.4403,2],['מאה הונג סון',19.302,97.9654,2],['סוקוטאי',17.0078,99.8236,2],['פיטסנולוק',16.8211,100.2659,2],['אודון תאני',17.4138,102.787,2],['קון קאן',16.4419,102.835,2],
  ['אובון ראצ\'אתאני',15.2448,104.8473,2],['קוראט',14.9799,102.0978,2],['איוטאיה',14.3532,100.5689,2],["קנצ'נבורי",14.0228,99.5328,2],['פטאיה',12.9236,100.8825,2],["קו צ'אנג",12.057,102.327,2],
  ['הואה הין',12.5684,99.9577,2],["צ'ומפון",10.493,99.18,2],['סוראט תאני',9.1382,99.3215,2],['קו טאו',10.0956,99.8404,2],['קו פנגן',9.75,100.03,2],['קו פי פי',7.7407,98.7784,2],
  ['קו לנטה',7.6247,99.079,2],['האט יאי',7.0086,100.4747,2],['קו ליפה',6.488,99.306,2],['נונג קאי',17.8783,102.7413,3],['קאו סוק',8.9133,98.53,3],['קאו לאק',8.6367,98.2486,3],
  ['טראנג',7.5563,99.6114,3],['ריילי',8.011,98.839,3],['קו סאמט',12.565,101.456,3],['לופבורי',14.7995,100.6534,3],['נאן',18.7756,100.773,3],['לאמפאנג',18.2888,99.4908,3],
  ['צפון',18.3,100.2,'rg'],['איסאן',16.3,103.6,'rg'],['מרכז',15.6,100.0,'rg'],['מזרח',13.4,101.8,'rg'],['דרום',8.9,99.6,'rg'],
  ['ים אנדמן',8.3,97.2,'wt'],['מפרץ תאילנד',11.0,101.1,'wt'],['מיאנמר',17.2,96.5,'ct'],['לאוס',19.6,102.6,'ct'],['קמבודיה',13.1,104.6,'ct'],['מלזיה',5.4,101.6,'ct']
];
const modeClass = m => /טיס/.test(m || '') ? 'air' : /מעבור|סיר|שייט/.test(m || '') ? 'water' : 'ground';

/* ---------- state ---------- */
const COLS = ['stops', 'flights', 'days', 'tasks', 'pack', 'points', 'docs', 'costs', 'cards', 'config'];
const S = {}; COLS.forEach(c => S[c] = []);
const loaded = {}, fresh = {};
let db = null, assetsNs = null, mode = 'wait', readOnly = false, view = 'map', sheet = null, pick = null, saving = 0;
const pendVals = {}, timers = {}, chains = {};
const LS = 'thai-trip-local-v1';
const shortName = n => String(n || '').split(/[–—(]/)[0].trim();
const openNotes = new Set();
let openDone = false;
let packTab = (() => { try { return localStorage.getItem('thai-pack-tab') || ''; } catch (e) { return ''; } })();

const cfg = () => { const c = S.config.find(x => x.id === 'main') || {}; const o = {}; for (const k in DEF) o[k] = c[k] ?? DEF[k]; return o; };
const byOrder = a => [...a].sort((x, y) => (x.order ?? 0) - (y.order ?? 0) || String(x.id).localeCompare(y.id));
const stops = () => byOrder(S.stops);
const get = (col, id) => S[col].find(x => x.id === id);
const newId = () => (db ? db.collection('tasks').doc().id : 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));

function setSync() {
  const el = $('#sync');
  if (mode === 'db') { el.textContent = saving ? 'שומר…' : 'מסונכרן'; el.classList.toggle('on', !saving); }
  else if (mode === 'local') { el.textContent = 'רק במכשיר הזה'; el.classList.remove('on'); }
  else { el.textContent = 'טוען…'; el.classList.remove('on'); }
}
function banner(t) { const b = $('#banner'); b.hidden = !t; b.textContent = t || ''; }
function toast(t, undo, label = 'ביטול') {
  const el = $('#toast'); el.hidden = false; el.innerHTML = `<span>${esc(t)}</span>` + (undo ? `<button id="undo">${label}</button>` : '');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, label === 'ביטול' ? 6000 : 12000);
  if (undo) $('#undo').onclick = () => { el.hidden = true; undo(); };
}
function onErr(e) {
  saving = Math.max(0, saving - 1); setSync();
  const c = e && e.code;
  if (c === 'invalid_argument' && !readOnly) { readOnly = true; banner(window.TRIP_TEXT?.readonly || 'אפשר רק לצפות כאן. כדי לערוך צריך הרשאת עריכה .'); }
  else if (c === 'quota_exceeded') banner('המאגר מלא, ולכן שינויים חדשים לא נשמרים.');
  else if (c && c !== 'invalid_argument') toast('שינוי אחד לא נשמר. נסו שוב.');
}
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }

function run(k, fn) {
  saving++; setSync();
  chains[k] = (chains[k] || Promise.resolve()).then(fn).then(() => { saving = Math.max(0, saving - 1); setSync(); }, onErr);
}
function flush(col, id) {
  const k = col + '/' + id; clearTimeout(timers[k]);
  const p = pendVals[k]; if (!p) return; delete pendVals[k];
  if (mode !== 'db') { saveLocal(); return; }
  if (!get(col, id)) return;
  const patch = {}; for (const f in p) patch[f] = p[f] ?? null;
  run(k, () => db.doc(k).update(patch));
}
function setField(col, id, field, val, delay = 0) {
  if (readOnly) return;
  let it = get(col, id);
  if (!it) { create(col, { [field.split('.')[0]]: null }, id); it = get(col, id); }
  const parts = field.split('.');
  if (parts.length === 1) it[field] = val;
  else { const top = parts[0]; const arr = JSON.parse(JSON.stringify(it[top] || [])); let o = arr; for (let i = 1; i < parts.length - 1; i++) o = o[parts[i]]; o[parts[parts.length - 1]] = val; it[top] = arr; }
  const k = col + '/' + id; (pendVals[k] = pendVals[k] || {})[parts[0]] = it[parts[0]];
  clearTimeout(timers[k]);
  if (delay) timers[k] = setTimeout(() => flush(col, id), delay); else flush(col, id);
  if (!delay) render();
}
function create(col, data, id) {
  if (readOnly) return null;
  id = id || newId();
  const doc = { ...data, created: Date.now() }; S[col].push({ ...doc, id });
  if (mode === 'db') run(col + '/' + id, () => db.doc(col + '/' + id).set(doc)); else saveLocal();
  render(); return id;
}
function remove(col, id, label) {
  if (readOnly) return;
  const it = get(col, id); if (!it) return;
  S[col] = S[col].filter(x => x.id !== id);
  if (mode === 'db') run(col + '/' + id, () => db.doc(col + '/' + id).delete()); else saveLocal();
  render();
  const { id: _, ...body } = it;
  toast(`${label || 'הפריט'} ${/^ה(טיסה|עצירה|נקודה|משימה|הוצאה|גלויה)/.test(label || '') ? 'נמחקה' : 'נמחק'}`, () => { S[col].push(it); if (mode === 'db') run(col + '/' + id, () => db.doc(col + '/' + id).set(body)); else saveLocal(); render(); });
}
function setCfg(field, val) {
  if (!get('config', 'main')) { const c = cfg(); create('config', { ...c }, 'main'); }
  setField('config', 'main', field, val, 0);
}

/* ---------- derived ---------- */
function nightAt(date) { return stops().find(s => s.from && s.to && s.from <= date && date < s.to); }
const realF = f => !!(f.code || f.dep || f.from || f.to); // a flight that was added and never filled in is not shown
function flightsOn(date) { return S.flights.filter(f => f.date === date && realF(f)).sort((a, b) => String(a.dep || '').localeCompare(String(b.dep || ''))); }
function arrivalsOn(date) { return stops().filter((s, i) => s.from === date && i > 0); }
function placeName(date) { const d = get('days', date); if (d && d.place) return d.place; const s = nightAt(date); return s ? shortName(s.name) : ''; }

/* ---------- motion ---------- */
const calm = () => LOOK.still();
function burst(from) { // a small shower of petals when something is done
  if (calm() || !document.body.animate) return;
  const b = from?.getBoundingClientRect?.(), x = b ? b.x + b.width / 2 : innerWidth / 2, y = b ? b.y + b.height / 2 : innerHeight * .45, C = ['#ffd166', '#e8775a', '#3cc3d2', '#7cc493', '#ff9ec4'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'), a = Math.random() * 6.28, d = 40 + Math.random() * 80; p.className = 'petal'; p.style.cssText = `left:${x}px;top:${y}px;background:${C[i % 5]}`; document.body.append(p);
    p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 30}px) rotate(${a * 200}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 60}px) rotate(${a * 320}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
  }
}

/* a ring where the finger lands, and money that counts up */
addEventListener('pointerdown', e => {
  if (calm() || !e.target.closest?.('button,a,summary,label')) return;
  const r = document.createElement('i'); r.className = 'ring'; r.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; document.body.append(r);
  const a = r.animate?.([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .55 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: 480, easing: 'ease-out' }); if (a) a.onfinish = () => r.remove(); else r.remove();
}, { passive: true });
function countUp(el) {
  const m = /^([^\d]*)([\d,]+)(.*)$/s.exec(el?.textContent || ''), to = m && +m[2].replace(/,/g, ''); if (!to || calm()) return;
  const t0 = performance.now(), step = t => { const p = Math.min(1, (t - t0) / 900); if (!el.isConnected || view !== 'budget') return; if (p === 1) { el.firstChild.data = el.dataset.v || m[0]; return render(); } el.firstChild.data = m[1] + Math.round(to * (1 - (1 - p) ** 3)).toLocaleString('en-US') + m[3]; requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- render ---------- */
let raf = 0;
function render() { cancelAnimationFrame(raf); raf = requestAnimationFrame(doRender); }
const keyOf = n => n.nodeType === 1 ? n.id || n.dataset.key || n.dataset.k || n.dataset.open || '' : '';
function syncNode(m, n) {
  if (n.nodeType !== 1) { if (m.data !== n.data) m.data = n.data; return; }
  for (const a of [...m.attributes]) if (!n.hasAttribute(a.name)) m.removeAttribute(a.name);
  for (const a of n.attributes) if (m.getAttribute(a.name) !== a.value) m.setAttribute(a.name, a.value);
  const T = m.nodeName, on = m === document.activeElement, k = n.dataset.k || '';
  if (T === 'INPUT') { if (/checkbox|radio/.test(n.type)) m.checked = n.checked; else if (!on && n.hasAttribute('value') && m.value !== n.value) m.value = n.value; return; }
  if (T === 'TEXTAREA') { if (!on && (n.value || !k.startsWith('ui|')) && m.value !== n.value) m.value = n.value; return; }
  morph(m, n);
  if (T === 'SELECT' && (k || n.querySelector('[selected]')) && m.value !== n.value) m.value = n.value;
}
function morph(a, b) {
  const want = [...b.childNodes], keys = new Set(want.map(keyOf)); let x = a.firstChild;
  for (const n of want) {
    while (x && keyOf(x) && !keys.has(keyOf(x))) { const y = x.nextSibling; x.remove(); x = y; }
    const k = keyOf(n); let m = null;
    if (k) { for (let y = x; y; y = y.nextSibling) if (y.nodeName === n.nodeName && keyOf(y) === k) { m = y; break; } } else if (x && !keyOf(x) && x.nodeName === n.nodeName) m = x;
    if (!m) { a.insertBefore(n, x); continue; }
    if (m === x) x = x.nextSibling; else a.insertBefore(m, x);
    syncNode(m, n);
  }
  while (x) { const y = x.nextSibling; x.remove(); x = y; }
}
function paint(el, html) {
  const a = document.activeElement; let k = null, v, s, e;
  if (a && el.contains(a) && a.dataset && a.dataset.k) { k = a.dataset.k; v = a.value; try { s = a.selectionStart; e = a.selectionEnd; } catch (x) {} }
  const t = document.createElement('template'); t.innerHTML = html; morph(el, t.content);
  if (k && document.activeElement !== a) { const n = el.querySelector(`[data-k="${CSS.escape(k)}"]`); if (n) { if (n.type !== 'checkbox' && n.tagName !== 'SELECT') n.value = v; n.focus({ preventScroll: true }); try { if (s != null) n.setSelectionRange(s, e); } catch (x) {} } }
}
function doRender() {
  const c = cfg();
  document.title = c.title; $('#ttl').textContent = c.title; document.body.dataset.screen = view;
  if (view === 'home') paint($('#home'), homeHTML());
  if (view === 'map') { const h = stripHTML(), el = $('#strip'); if (el._h !== h) { el._h = h; el.innerHTML = h; } drawMap(); }
  if (view === 'calendar') paint($('#cal'), calHTML());
  if (view === 'tasks') paint($('#tasks'), tasksHTML());
  if (view === 'packing') paint($('#pack'), packHTML());
  if (view === 'docs') paint($('#docs'), docsHTML());
  if (view === 'budget') paint($('#budget'), budgetHTML());
  if (view === 'cards') paint($('#cards'), postcardsHTML());
  if (view === 'prefs') paint($('#settings'), settingsHTML());
  if (sheet) paint($('#sheetIn'), sheetFull());
  setSync();
}
const ready = () => mode === 'local' || COLS.every(c => loaded[c]);

/* ---------- map ---------- */
const ll = s => [s.lng, s.lat], placed = s => typeof s?.lat === 'number' && typeof s?.lng === 'number';
function photoOf(s, i = -1) {
  if (!placed(s)) return '';
  const p = PHOTOS.map(p => [p[0], Math.hypot(p[1] - s.lat, p[2] - s.lng)]).sort((a, b) => a[1] - b[1])[0];
  if (p[1] > .9) return '';
  const again = i > 0 && p[0] === 'chiangmai' && stops().slice(0, i).some(x => placed(x) && Math.hypot(x.lat - s.lat, x.lng - s.lng) < .2);
  return `photos/${again ? 'north' : p[0]}.jpg`;
}
const bg = u => u ? ` style="background-image:url('${u}')"` : '';
const isStay = d => /מלון|לינה/.test(d.kind || '');
const airport = n => AIRPORTS[String(n || '').trim()] || (p => p && [p[2], p[1]])(PRESETS.find(p => p[0] === String(n || '').trim()));
const flightsSorted = () => S.flights.filter(realF).sort((a, b) => (a.date + (a.dep || '')).localeCompare(b.date + (b.dep || '')));
let mapSig = '';
function drawMap() {
  const T = window.TripMap; if (!T) return;
  if (!T.init($('#mapbox'), { onPick: onMapPick, onPlace: showSpot, onBase: baseUI })) { $('#nomap').hidden = false; $('#dock').hidden = $('#strip').hidden = true; return; }
  drawDock(); const st = stops().filter(placed), kinds = cfg().pointKinds;
  const sig = JSON.stringify([S.stops, S.points, S.flights, S.docs, kinds]); if (sig === mapSig) return; if (T.open) { if (sig !== drawMap.open) { drawMap.open = sig; T.setItems(tourModel().items); } return; } mapSig = drawMap.open = sig;
  const legs = [];
  flightsSorted().forEach(f => { const a = airport(f.from), b = airport(f.to); if (a && b) legs.push({ a, b, kind: 'intl', booked: true, icon: MI.air }); });
  for (let i = 1; i < st.length; i++) { const a = ll(st[i - 1]), b = ll(st[i]); if (a[0] !== b[0] || a[1] !== b[1]) legs.push({ a, b, kind: modeClass(st[i].mode), booked: st[i].booked, icon: modeIcon(st[i].mode), open: () => T.area([[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) }); }
  const seen = {};
  stops().forEach((x, i) => { if (!placed(x)) return; const k = x.lat.toFixed(2) + ',' + x.lng.toFixed(2); (seen[k] = seen[k] || { s: x, n: [], ph: photoOf(x, i) }).n.push(i + 1); });
  T.draw({
    legs,
    labels: LABELS.filter(([, la, ln, t]) => !(typeof t === 'number' && st.some(x => Math.abs(x.lat - la) < .15 && Math.abs(x.lng - ln) < .15))).map(([n, la, ln, t]) => ({ ll: [ln, la], cls: typeof t === 'number' ? 't' + t : t, html: esc(n) })),
    points: S.points.filter(placed).map(p => ({ ll: ll(p), color: KIND_COLORS[Math.max(0, kinds.indexOf(p.kind)) % KIND_COLORS.length], done: p.done, html: esc(p.name || 'נקודה'), open: () => openSheet('point', p.id) })),
    hotels: S.docs.filter(d => isStay(d) && placed(d)).map(d => ({ ll: ll(d), html: `${MI.bed}<span>${esc(d.name)}</span>`, open: () => openSheet('doc', d.id) })),
    pins: Object.values(seen).map(({ s: x, n, ph }) => ({ ll: ll(x), html: `<i${bg(ph)}></i><b>${n.join(',')}</b><span>${esc(shortName(x.name))}</span>`, open: () => zoomStop(x) }))
  });
}
function stripHTML() {
  return stops().map((x, i) => `<button class="sc" data-fly="${esc(x.id)}"${bg(photoOf(x, i))}><b>${i + 1}</b><span><strong>${esc(shortName(x.name) || 'עצירה')}</strong><small>${dm(x.from)} עד ${dm(x.to)}</small></span></button>`).join('');
}
/* The whole trip on one axis, in days: a place for the flights out, then each night, then the flights home. */
function tourModel() {
  const st = stops(), c = cfg(), first = st[0]?.from || c.start, last = st[st.length - 1]?.to || c.end, fl = flightsSorted(), out = fl.filter(f => f.date <= first), home = fl.filter(f => f.date > first);
  const A = out.length ? 1 : 0, N = Math.max(1, diffD(first, last)), len = A + N + (home.length ? 1 : 0), at = d => A + Math.max(0, Math.min(N, diffD(first, d))), items = [];
  const fly = (l, from) => l.forEach((f, i) => { const a = airport(f.from), b = airport(f.to); if (a && b) items.push({ key: 'f:' + f.id, u0: from + i / l.length, type: 'leg', a, b, kind: 'intl', icon: MI.air, zoom: 5.5, f }); });
  fly(out, 0);
  let p = null, end = A;
  st.filter(s => placed(s) && s.from && s.to).forEach(s => {
    const u = at(s.from);
    if (p && (p.lat !== s.lat || p.lng !== s.lng)) { items.push({ key: 'l:' + s.id, u0: Math.max(u - .35, end + .1), type: 'leg', a: ll(p), b: ll(s), kind: modeClass(s.mode), icon: modeIcon(s.mode), zoom: 9.4, s, p }); end = u + .35; } else end = u;
    items.push({ key: 's:' + s.id, u0: end, type: 'stay', ll: ll(s), s }); p = s;
  });
  fly(home, A + N);
  items.forEach((x, i) => x.u1 = items[i + 1] ? items[i + 1].u0 : len); if (items[0]) items[0].u0 = 0;
  return { A, N, len, first, items: items.filter(x => x.u1 > x.u0), out: out.length, home: home.length };
}
let tour = null; // where the map's timeline stands: {key,u,playing}, or null when the whole route is shown
const put = (el, html) => { if (el._h !== html) { el._h = html; el.innerHTML = html; } };
function drawDock() {
  const m = tourModel(), st = stops(), it = tour && m.items.find(x => x.key === tour.key), s = it?.s, R = $('#tlR');
  put($('#tlSeg'), (m.out ? `<span>${MI.air}</span>` : '') + st.map((x, i) => { const n = nightsOf(x) || 0; return n ? `<span class="${s?.id === x.id ? 'on' : ''}" style="flex-grow:${n};--c:${STOP_COLORS[i % STOP_COLORS.length]};background-image:url('${photoOf(x, i)}')">${n > 1 ? n : ''}</span>` : ''; }).join('') + (m.home ? `<span>${MI.air}</span>` : ''));
  if (+R.max !== m.len) R.max = m.len; if (!tour) R.value = 0; else if (Math.abs(+R.value - tour.u) > .004) R.value = tour.u;
  let a = 'הפעלת המסלול', b = `${dm(m.first)} עד ${dm(addD(m.first, m.N))} · גוררים את הפס כדי לזוז בזמן`;
  if (it?.f) { a = `${it.f.from} ← ${it.f.to}`; b = `${it.f.code} · ${dm(it.f.date)} · ${it.f.dep}`; }
  else if (it?.type === 'leg') { a = `${shortName(it.p.name)} ← ${shortName(s.name)}`; b = `${s.mode || 'מעבר'} · ${dm(s.from)} `; }
  else if (it) { const n = nightsOf(s), k = Math.max(0, Math.min(n - 1, Math.floor(tour.u - m.A - diffD(m.first, s.from)))); a = shortName(s.name); b = `${dm(addD(s.from, k))} · ${n === 1 ? 'לילה אחד' : `לילה ${k + 1} מתוך ${n}`}`; }
  const T = $('#dkTx'); put(T, `<strong>${esc(a)}</strong><small>${esc(b)}</small>`); s ? T.dataset.open = 'stop:' + s.id : it?.f ? T.dataset.open = 'flight:' + it.f.id : delete T.dataset.open;
  R.setAttribute('aria-valuetext', `${a}, ${b}`); put($('#dkEd'), s ? stepper(s) : '');
  const P = $('#playTrip'); put(P, tour?.playing ? MI.pause : MI.play); P.setAttribute('aria-label', tour?.playing ? 'עצירה' : 'הפעלת המסלול');
  const cap = $('#caption'); const card = it?.type === 'stay' && !tour.free && !noCard; cap.hidden = !card; if (card) put(cap, `<div class="polaroid" data-s="${esc(s.id)}"><button class="pcx" data-act="free" aria-label="סגירת הגלויה והסתכלות במפה">×</button><i${bg((x => x && window.TRIP_FAMILY.photo(x.p))(S.cards.filter(c => c.stopId === s.id).at(-1)) || photoOf(s, st.indexOf(s)))}></i><strong>${esc(shortName(s.name))}</strong><small>${dm(s.from)} עד ${dm(s.to)} · ${nWord(nightsOf(s))}</small></div>`); else cap._h = '';
}
/* A place on the route, seen from close: the whole area with its islands, not one dot. */
const FRAMES = { bangkok: [[100.40, 13.66], [100.80, 13.84]], chiangmai: [[98.90, 18.74], [99.03, 18.83]], pai: [[98.38, 19.30], [98.49, 19.41]], railay: [[98.68, 7.62], [99.02, 8.16]], kohtao: [[99.76, 9.42], [100.11, 10.13]] };
function zoomStop(s) {
  const p = ll(s), f = FRAMES[areaOf(s)], ok = f && p[0] > f[0][0] && p[0] < f[1][0] && p[1] > f[0][1] && p[1] < f[1][1];
  document.querySelectorAll('.sc').forEach(x => { const on = x.dataset.fly === s.id; x.classList.toggle('on', on); if (on) x.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
  window.TripMap?.area(ok ? f : [[p[0] - .09, p[1] - .09], [p[0] + .09, p[1] + .09]], p);
}
let noCard = false; // the postcard was closed: moving along the bar shows only the map, until the film is played again
function lookAround() { noCard = true; window.TripMap?.free(); }
function onTour(x) {
  if (x && !x.free && !x.playing && noCard && x.key.startsWith('s:')) { setTimeout(() => { if (noCard && tour && !tour.free && !tour.playing) window.TripMap?.free(); }); }
  const was = tour; tour = x; $('#v-map').classList.toggle('playing', !!x && !x.free); $('#freeMap').hidden = !x || !!x.free; $('#addPoint').hidden = !!x && !x.free; drawDock(); if (was && !x) render(); }
function playTrip() {
  const T = window.TripMap, m = tourModel(); if (!T || !m.items.length) return;
  if (T.playing) { T.pause(); return; }
  closeSheet(); noCard = false; T.play(m.items, onTour);
  if (LOOK.byDevice() && !playTrip.told) { playTrip.told = true; toast('האנימציות כבויות במכשיר הזה, אז רק המטוס זז.', () => { LOOK.set({ still: false }); render(); }, 'להפעיל כאן'); }
}
const seekTrip = u => { const m = tourModel(); window.TripMap?.seek(m.items, u, onTour); };
function onMapPick(ll) {
  if (!pick) return false; doPick(ll); return true;
}
function doPick(ll) {
  const lat = +ll.lat.toFixed(4), lng = +ll.lng.toFixed(4);
  const p = pick; endPick();
  if (p.type === 'newpoint') {
    let near = null, best = 1e9; stops().forEach(s => { if (typeof s.lat !== 'number') return; const d = (s.lat - lat) ** 2 + (s.lng - lng) ** 2; if (d < best) { best = d; near = s.id; } });
    const id = create('points', { name: '', kind: cfg().pointKinds[0], lat, lng, stopId: p.stopId || near, note: '', link: '', done: false });
    if (id) openSheet('point', id);
  } else if (p.type === 'stop') { setField('stops', p.id, 'lat', lat); setField('stops', p.id, 'lng', lng); openSheet('stop', p.id); }
  else if (p.type === 'doc') { setField('docs', p.id, 'lat', lat); setField('docs', p.id, 'lng', lng); openSheet('doc', p.id); }
  else if (p.type === 'point') { setField('points', p.id, 'lat', lat); setField('points', p.id, 'lng', lng); openSheet('point', p.id); }
}
/* ---------- addresses ---------- */
const spots = new Map(); // what the page's own data says about a spot: {en, th, plus}
function spotAt(la, ln) {
  if (typeof la !== 'number' || typeof ln !== 'number' || !window.TRIP_STREETS) return null; const k = la.toFixed(5) + ',' + ln.toFixed(5), x = spots.get(k); if (x !== undefined) return x;
  spots.set(k, null); window.TRIP_STREETS.place(la, ln).then(v => { spots.set(k, v); render(); if (spot) drawSpot(); }, () => spots.delete(k)); return null;
}
/* The full address, what a driver can read, and the exact spot. Taps: copy, and see it close up on our own map. */
function addrHTML(own, name, la, ln, o = {}) {
  const at = spotAt(la, ln), en = own || GUIDE.addr[name] || (at?.en ? (o.road ? o.road + ', ' : '') + at.en : ''); if (!en && !at) return '';
  const text = o.th ? en + '\n' + o.th : en, show = typeof la === 'number' && window.TRIP_STREETS && !o.here ? `<button data-street="${la},${ln}">לראות בתרשים</button>` : '';
  return `<div class="adr">${en && !o.bare ? `<button class="acp" data-copy="${esc(text)}" aria-label="העתקת הכתובת: ${esc(en)}"><span dir="ltr">${esc(en)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h10v11H9zM15 9V4H5v11h4"/></svg></button>` : ''}${o.full && at ? `${at.th ? `<p dir="ltr" lang="th" class="th">${o.th ? esc(o.th) + '<br>' : ''}${esc(at.th)}</p>` : ''}<p class="pc">נקודה מדויקת לחיפוש בגוגל: <b dir="ltr">${esc(at.plus)}</b></p>` : ''}${(show || o.bare) && !o.links ? `<div class="na">${o.bare ? `<button data-copy="${esc(text)}">העתקת הכתובת</button>` : ''}${show}</div>` : ''}</div>${o.links ? `<div class="na">${show}${o.links}</div>` : ''}`;
}
async function copyText(s) { try { await navigator.clipboard.writeText(s); toast('הכתובת הועתקה'); } catch { toast('לא הצלחתי להעתיק. אפשר ללחוץ לחיצה ארוכה על הכתובת.'); } }

/* ---------- a place tapped on the street map ---------- */
let spot = null;
const SPOT_KIND = { food: 'לאכול', cafe: 'לאכול', bar: 'לאכול', hotel: 'לינה', see: 'לראות', temple: 'לראות', green: 'לעשות', spa: 'לעשות', shop: 'לעשות' };
function showSpot(p) { spot = p; drawSpot(); }
function drawSpot() {
  const el = $('#spot'), p = spot; el.hidden = !p; if (!p) return;
  const on = S.points.some(x => x.name === p.name && Math.abs(x.lat - p.lat) < .001);
  el.innerHTML = `<div class="sph"><div><strong dir="auto">${esc(p.name)}</strong>${p.what ? `<small>${esc(p.what)}</small>` : ''}</div><button class="x" id="spotX" aria-label="סגירה">×</button></div>${addrHTML(null, '', p.lat, p.lng, { road: p.road, full: true, th: p.th, here: true })}
  <div class="addrow"><a class="btn pri" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + p.lat.toFixed(5) + ',' + p.lng.toFixed(5))}">במפות גוגל</a>${on ? '<span class="chip">במפה שלנו ✓</span>' : readOnly ? '' : '<button class="btn" id="spotAdd">הוספה לנקודות שלנו</button>'}</div>`;
}
function addSpot() {
  const p = spot; if (!p) return; const kinds = cfg().pointKinds, k = SPOT_KIND[p.cat], at = spotAt(p.lat, p.lng); let near = null, best = 1e9;
  stops().filter(placed).forEach(s => { const d = km([s.lat, s.lng], [p.lat, p.lng]); if (d < best) { best = d; near = s.id; } });
  if (create('points', { name: p.name, kind: kinds.includes(k) ? k : kinds[0], lat: +p.lat.toFixed(5), lng: +p.lng.toFixed(5), stopId: best < 120 ? near : '', addr: at?.en ? (p.road ? p.road + ', ' : '') + at.en : '', note: '', link: '', done: false })) { toast('נוסף לנקודות שלנו'); drawSpot(); }
}
function baseUI(b) { const m = b !== 'sat', x = $('#baseMap'); $('#v-map').classList.toggle('drawn', m); x.dataset.to = m ? 'sat' : 'streets'; x.querySelector('span').textContent = m ? 'לוויין' : 'תרשים'; x.setAttribute('aria-label', m ? 'מעבר לתצוגת לוויין' : 'מעבר לתרשים רחובות'); if (!m) showSpot(null); }
function startPick(p, text) { closeSheet(); showSpot(null); go('map'); window.TripMap?.stop(); pick = p; $('#picktxt').textContent = text; $('#pickbar').hidden = false; window.TripMap?.cursor('crosshair'); window.scrollTo({ top: 0 }); }
function endPick() { pick = null; $('#pickbar').hidden = true; window.TripMap?.cursor(''); }

/* ---------- route list ---------- */
const nightsOff = d => flightsOn(addD(d, 1)).some(f => f.dep && f.dep < '06:00' && f.date > cfg().start); // the night we leave for a flight before dawn
function stayOn(d) { return S.docs.find(x => isStay(x) && x.from && x.to && x.from <= d && d < x.to); }
function lodging() {
  const c = cfg(), gaps = []; let all = 0, ok = 0;
  if (!c.start || !c.end) return { all, ok, gaps };
  for (let d = c.start; d < c.end; d = addD(d, 1)) {
    if (nightsOff(d)) continue; all++;
    if (stayOn(d)) { ok++; continue; }
    const s = nightAt(d), g = gaps[gaps.length - 1];
    if (g && g.to === d && g.id === (s?.id || '')) g.to = addD(d, 1); else gaps.push({ id: s?.id || '', name: s ? shortName(s.name) : 'בלי עצירה', from: d, to: addD(d, 1) });
  }
  return { all, ok, gaps };
}
const baht = n => '฿' + Math.round(n).toLocaleString('en-US'), ils = n => '₪' + Math.round(n * (+cfg().rate || 0)).toLocaleString('en-US');
const CUR = { THB: '฿', ILS: '₪', USD: '$', EUR: '€' }, rateOf = cur => cur === 'ILS' ? 1 : +cfg()[{ USD: 'usd', EUR: 'eur' }[cur] || 'rate'] || 0;
const cash = (p, cur) => cur === 'ILS' ? '₪' + Math.round(p).toLocaleString('en-US') : cur === 'USD' || cur === 'EUR' ? CUR[cur] + (+p).toLocaleString('en-US', { maximumFractionDigits: 2 }) : baht(p);
const toIls = (p, cur) => (+p || 0) * rateOf(cur);
const nis = n => (n < 0 ? '-' : '') + '₪' + Math.abs(Math.round(n)).toLocaleString('en-US');
const curSel = (k, v) => `<select class="cur" data-k="${k}" aria-label="מטבע">${[['THB', 'באט'], ['ILS', 'שקל'], ['USD', 'דולר'], ['EUR', 'אירו']].map(([c, n]) => `<option value="${c}"${c === (CUR[v] ? v : 'THB') ? ' selected' : ''}>${CUR[c]} ${n}</option>`).join('')}</select>`;
const cancelTxt = v => v ? `${dm(v)}${v.length > 10 ? ' ב-' + v.slice(11, 16) : ''}` : '';
function nextUp() {
  const n = new Date(), now = todayLocal() + `T${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`, ev = [];
  const at = (dep, min, day) => { const be = hm(dep, -min); return `להיות בשדה ב-${be}${be > dep ? ` ב-${dm(addD(day, -1))}` : ''}`; }, dots = a => a.filter(Boolean).join(' · ');
  S.flights.filter(f => f.date && realF(f)).forEach(f => { const conn = flightsOn(f.date).some(x => x.to === f.from && x.arr && f.dep && x.arr < f.dep); ev.push({ day: f.date, t: f.date + 'T' + (f.dep || '12:00'), icon: MI.air, a: f.from && f.to ? `${f.from} ← ${f.to}` : `טיסה ${f.code || ''}`, b: dots([f.code, f.dep && 'המראה ' + f.dep, f.dep && (conn ? 'טיסת המשך' : at(f.dep, 180, f.date))]) }); });
  S.docs.filter(d => isStay(d) && d.from && d.name).forEach(d => ev.push({ day: d.from, t: d.from + 'T24:00', icon: MI.bed, a: d.name, b: `${nWord(diffD(d.from, d.to || addD(d.from, 1)))} · צ'ק אין` }));
  stops().forEach((s, i, st) => { if (!i || !s.from) return; const lf = legFlight(s, st[i - 1]), dep = lf?.dep; ev.push({ day: s.from, t: s.from + 'T' + (dep || '13:00'), icon: modeIcon(s.mode), a: `${shortName(st[i - 1].name)} ← ${shortName(s.name)}`, b: dots([dep ? lf.code : s.mode || 'מעבר', dep && 'המראה ' + dep, dep && at(dep, 120, s.from), !s.booked && 'עוד לא הוזמן']) }); });
  return ev.filter(e => e.t >= now).sort((a, b) => a.t.localeCompare(b.t))[0];
}
function flightCard(f) {
  return `<button class="flight" data-open="flight:${esc(f.id)}"><span class="mi air">${MI.air}</span><span class="fx"><span class="fr"><b>${esc(f.dep || '')}</b><small>${esc(f.from || '')}</small></span><span class="fl"><small>${esc(f.code || 'טיסה')} · ${dm(f.date)}</small><i></i></span><span class="fr"><b>${esc(f.arr || '')}</b><small>${esc(f.to || '')}</small></span></span></button>`;
}
const wave = c => `<svg class="wv ${c}" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="M0 30Q100 8 200 30T400 30T600 30T800 30V60H0Z"/></svg>`;
const SEA = `<div class="sea" aria-hidden="true">${wave('w1')}<div class="boat"><svg viewBox="0 0 120 62"><path d="M36 20h42l5 6H31z" fill="#ffd166"/><path d="M38 26v14M57 26v16M76 26v14" stroke="#3b2417" stroke-width="2.4"/><path d="M4 33c26 11 70 12 90 3 9-4 15-15 19-30 4 20-1 38-13 49H22C12 51 6 43 4 33Z" fill="#8a4b2a"/><path d="M4 33c26 11 70 12 90 3 5-2 9-7 12-13-2 12-6 17-11 20-22 8-66 6-88-3Z" fill="#b8683a"/><path d="M108 20l5 1-2 15-4-4-3 4z" fill="#ff7aa8"/><path d="M107 23l6 1-6 12-2-5z" fill="#3cc3d2"/></svg></div>${wave('w2')}${wave('w3')}</div>`;
/* time to the first flight, by the clock of the device */
function clock() {
  const c = cfg(), f = flightsOn(c.start).find(x => x.dep); if (!f) return null;
  const s = Math.floor((new Date(`${c.start}T${f.dep}:00`) - Date.now()) / 1000); if (!(s > 0)) return null;
  const p = n => String(n).padStart(2, '0'); return { d: Math.floor(s / 86400), h: p(Math.floor(s / 3600) % 24), m: p(Math.floor(s / 60) % 60), s: p(s % 60) };
}
let lastDay = null;
setInterval(() => {
  if (view !== 'home' || document.hidden) return; const c = clock(); if (!c) { if (lastDay != null) { lastDay = null; render(); } return; }
  if (lastDay !== c.d) { if (lastDay != null) render(); lastDay = c.d; }
  document.querySelectorAll('.tick [data-u]').forEach(b => { const v = c[b.dataset.u]; if (b.textContent === v) return; b.textContent = v; if (!calm()) b.animate?.([{ transform: 'translateY(-45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
}, 1000);
/* ---------- exchange rates ---------- */
let fxStop = false, fxBusy = false;
const FX = [['שקל', 'באט', c => 1 / c.rate, 2], ['דולר', 'שקל', c => c.usd, 2], ['דולר', 'באט', c => c.usd / c.rate, 1], ['אירו', 'שקל', c => c.eur, 2], ['אירו', 'באט', c => c.eur / c.rate, 1], ['100 באט', 'שקל', c => 100 * c.rate, 2]];
const fxOk = c => !!c && +c.rate > 0 && +c.usd > 0 && +c.eur > 0;
function fxHTML() {
  const c = cfg(), old = fxOk(c.ratesPrev) ? c.ratesPrev : null; if (!fxOk(c)) return '';
  const it = FX.map(([a, b, f, n]) => { const v = f(c), ch = old ? (v / f(old) - 1) * 100 : 0, up = Math.abs(ch) < .05 ? 0 : Math.sign(ch); return { a, b, v: v.toFixed(n), up, ch: Math.abs(ch).toFixed(1) }; });
  const day = c.ratesAt ? `שערים מ-${dm(c.ratesAt)}` : 'שערי חליפין', word = x => x.up ? `, ${x.up > 0 ? 'עלה' : 'ירד'} ב-${x.ch} אחוז` : '';
  const run = `<span class="fxs"><em>${day}</em>${it.map(x => `<span>${x.a}<i>/</i>${x.b} <b>${x.v}</b>${x.up ? `<u class="${x.up > 0 ? 'up' : 'dn'}">${x.up > 0 ? '▲' : '▼'}${x.ch}%</u>` : ''}</span>`).join('')}</span>`;
  return `<div class="rates${fxStop ? ' off' : ''}" data-key="rates"><button class="fxw" data-act="fxStop" aria-pressed="${fxStop}" aria-label="${day}. ${it.map(x => `${x.a} שווה ${x.v} ${x.b}${word(x)}`).join('. ')}. לחיצה עוצרת או מפעילה את התנועה"><span class="fxt" aria-hidden="true">${run}${run}</span></button>${window.TRIP_RATES && !readOnly ? `<button class="fxb${fxBusy ? ' busy' : ''}" data-act="fxNew" aria-label="${fxBusy ? 'מחפש שערים חדשים' : 'רענון השערים'}"${fxBusy ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.6M20 4.5V11h-6.5"/></svg></button>` : ''}</div>`;
}
async function fxNew() {
  if (fxBusy) return; fxBusy = true; render();
  try {
    const x = await window.TRIP_RATES(todayLocal()), c = cfg(); if (['rate', 'usd', 'eur'].some(k => +c[k] !== x[k])) setCfg('ratesPrev', { rate: +c.rate, usd: +c.usd, eur: +c.eur }); // what the arrows compare with
    ['rate', 'usd', 'eur', 'ratesAt'].forEach(k => setCfg(k, x[k]));
    toast(`השערים עודכנו: שקל אחד הוא ${(1 / x.rate).toFixed(2)} באט.`);
  } catch (e) { toast({ denied: 'צריך לאשר ל-Claude לחפש. אפשר ללחוץ שוב על הרענון.', no_search: 'חיפוש ברשת לא זמין כאן. אפשר לעדכן את השערים בהגדרות.', limit: 'נגמרה כרגע המכסה ב-Claude. אפשר לנסות אחר כך, או לעדכן בהגדרות.' }[e?.code] || 'לא הצלחתי למצוא שערים מעודכנים. השערים הקודמים נשארו.'); }
  fxBusy = false; render();
}

/* ---------- what to do in each area ---------- */
let tipSel = '';
const areaOf = s => { const m = placed(s) && /photos\/(\w+)\.jpg/.exec(photoOf(s)); return m && GUIDE.areas[m[1]] ? m[1] : ''; };
function tipList(key) {
  const a = GUIDE.areas[key], s = stops().find(x => areaOf(x) === key);
  return a.see.map((x, i) => `<div class="near"><i>${i + 1}</i><div><b>${esc(x[0])}</b> <small>${esc(x[4])}</small><p>${esc(x[3])}</p>${addrHTML(null, x[0], x[1], x[2], { links: `<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((x[5] || x[0]) + ', ' + a.q)}">במפות גוגל</a>${S.points.some(p => p.name === x[0]) ? '<span>במפה שלנו ✓</span>' : readOnly || !s ? '' : `<button data-tipadd="${key}|${i}">הוספה למפה שלנו</button>`}` })}</div></div>`).join('');
}
function tipsHTML() {
  const t = todayLocal(), st = stops(), keys = [...new Set(st.map(areaOf).filter(Boolean))]; if (!keys.length) return '';
  const cur = keys.includes(tipSel) ? tipSel : areaOf(st.find(s => s.to > t && areaOf(s)) || {}) || keys[0];
  return `<h2 class="rt" id="tips">מה לעשות בכל אזור</h2><div class="tpk" role="group" aria-label="בחירת אזור">${keys.map(k => `<button data-tip="${k}" aria-pressed="${k === cur}"${bg(`photos/${k}.jpg`)}><span>${esc(GUIDE.areas[k].name)}</span></button>`).join('')}</div><div class="tpl" data-key="tp-${cur}">${tipList(cur)}<p class="lead">מחירים ושעות משתנים, אז בודקים לפני שיוצאים.</p></div>`;
}
function homeHTML() {
  const c = cfg(), left = diffD(todayLocal(), c.start), day = diffD(c.start, todayLocal()) + 1, len = diffD(c.start, c.end);
  const t = todayLocal(), num = n => `<b class="cnt" style="--n:${n}" aria-label="${n}"></b>`;
  const ck = clock(), big = ck ? `${num(ck.d)}<span>${ck.d === 1 ? 'יום' : 'ימים'}<br>לטיסה</span>` : left > 0 ? `${num(left)}<span>${left === 1 ? 'יום' : 'ימים'}<br>לטיסה</span>` : t <= c.end ? `${num(day)}<span>היום ה־${day}<br>בטיול</span>` : `${num(len)}<span>ימים<br>של טיול</span>`;
  let h = `<div class="hero"><i class="hbg"></i><svg class="sky" viewBox="0 0 400 170" aria-hidden="true"><path class="trail0" d="M-20 150C90 40 250 20 420 70"/><g class="fly"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="translate(-12 -12)"/></g></svg>${fxHTML()}<div class="hin"><p>${c.travelers.map(esc).join(' ו')}</p><h1>${esc(c.title)}</h1><div class="hrow"><p>${dm(c.start)} עד ${dm(c.end)}</p><div class="count">${big}</div></div>${ck ? `<div class="tick" role="img" aria-label="ועוד ${ck.h} שעות ו־${ck.m} דקות"><span><b data-u="h">${ck.h}</b>שעות</span><span><b data-u="m">${ck.m}</b>דקות</span><span><b data-u="s">${ck.s}</b>שניות</span></div>` : ''}</div>${SEA}</div><div class="wrap">`;
  if (!ready()) return h + '<p class="lead">טוען את הטיול…</p></div>';
  const nx = nextUp(), lo = lodging(), legs = stops().filter((s, i) => i && !s.booked);
  if (nx) h += `<button class="next" data-day="${esc(nx.day)}"><span class="mi">${nx.icon}</span><span><small>הדבר הבא בלוח · ${dm(nx.day)}</small><strong>${esc(nx.a)}</strong><span>${esc(nx.b)}</span></span></button>`;
  h += routeHTML();
  const sum = spent(), dl = S.docs.filter(d => d.cancelBy && d.cancelBy.slice(0, 10) >= t).sort((a, b) => a.cancelBy.localeCompare(b.cancelBy));
  h += `<a class="pcgo" href="#cards"><span class="mi">${line('M3 6h18v13H3zM3 16l5-5 4 4 3-3 6 5M16 9.5h.01')}</span><span><strong>גלויות להורים</strong><small>${S.cards.length ? (S.cards.length === 1 ? 'גלויה אחת נשלחה' : S.cards.length + ' גלויות נשלחו') : 'תמונה ומילה קטנה מהדרך'}</small></span></a>`;
  h += `<h2 class="rt">מה עוד פתוח</h2><div class="stats"><div class="st"><b>${lo.ok}<small> מתוך ${lo.all}</small></b><span>לילות עם לינה</span><div class="prog"><i style="width:${lo.all ? lo.ok / lo.all * 100 : 0}%"></i></div></div><a class="st" href="#tasks"><b>${legs.length}</b><span>מעברים להזמין</span></a><a class="st" href="#budget"><b>${nis(sum.all)}</b><span>${+c.budget ? `מתוך ${nis(c.budget)}` : 'בתקציב עד עכשיו'}</span></a></div>`;
  if (lo.gaps.length) h += `<div class="sec">איפה עוד לא סגרנו לינה <small>לחיצה מוסיפה הזמנה</small></div><div class="chips">${lo.gaps.map(g => `<button class="chip" data-gap="${esc(g.id)}|${g.from}|${g.to}">${esc(g.name)} · ${dm(g.from)} עד ${dm(g.to)}</button>`).join('')}</div>`;
  if (dl.length) h += `<div class="sec">ביטול חינם עד</div><div class="chips">${dl.map(d => `<button class="chip" data-open="doc:${esc(d.id)}">${esc(d.name)} · ${cancelTxt(d.cancelBy)}</button>`).join('')}</div>`;
  h += tipsHTML();
  return h + '</div>';
}

/* ---------- nights at each place ----------
   The flights home and booked transfers do not move. One more night here comes out of the last free place before the next fixed date, and one less goes back to it. */
const nightsOf = s => s?.from && s?.to ? diffD(s.from, s.to) : null;
const nWord = n => n === 1 ? 'לילה אחד' : `${n} לילות`;
function planNights(id, delta) {
  const st = stops(), i = st.findIndex(x => x.id === id), s = st[i], n = nightsOf(s), name = shortName(s?.name);
  if (n == null) return { err: 'קודם צריך תאריכים לעצירה הזו.' };
  if (n + delta < 1) return { err: `ב${name} נשאר לילה אחד. כדי לוותר על המקום מוחקים את העצירה.` };
  const mv = (x, a, b) => ({ id: x.id, from: addD(x.from, a), to: addD(x.to, b) });
  let end = i + 1; while (end < st.length && !st[end].booked) end++;
  if (end - 1 > i) { // later places move, and the last one that can gives or takes the nights
    for (let k = end - 1; k > i; k--) { const m = nightsOf(st[k]); if (m == null) return { err: `חסרים תאריכים ב${shortName(st[k].name)}.` }; if (m - delta >= 1) return { with: st[k], set: [mv(s, 0, delta), ...st.slice(i + 1, k).map(x => mv(x, delta, delta)), mv(st[k], delta, 0)] }; }
    return { err: 'אין לילות פנויים אחרי המקום הזה. קודם מורידים לילה ממקום אחר.' };
  }
  const why = i === st.length - 1 ? 'הטיסה הביתה' : `המעבר ל${shortName(st[i + 1].name)}`; // the day we leave is fixed, so the day we arrive moves
  const set = [mv(s, -delta, 0)];
  for (let k = i; k > 0; k--) {
    if (st[k].booked) return { err: `ההגעה ל${shortName(st[k].name)} ו${why} כבר סגורים, אז אין מאיפה לקחת לילות.`, fixed: true };
    const p = st[k - 1], m = nightsOf(p); if (m == null) return { err: `חסרים תאריכים ב${shortName(p.name)}.` };
    if (m - delta >= 1) { set.push(mv(p, 0, -delta)); return { with: p, set }; }
    set.push(mv(p, -delta, -delta));
  }
  return { err: `ההגעה ל${name} ו${why} כבר סגורים, אז מספר הלילות קבוע.`, fixed: true };
}
function applyNights(id, delta, quiet) {
  if (readOnly) return;
  const p = planNights(id, delta), s = get('stops', id); if (p.err) { toast(p.err); return; }
  const back = p.set.map(x => { const o = get('stops', x.id); return { id: x.id, from: o.from, to: o.to }; });
  putDates(p.set);
  const k = Math.abs(delta), w = shortName(p.with.name);
  if (!quiet) toast(`${shortName(s.name)}: ${nWord(nightsOf(get('stops', id)))}. ${delta > 0 ? `${k === 1 ? 'הלילה נלקח' : 'הלילות נלקחו'} מ${w}` : `${k === 1 ? 'הלילה עבר' : 'הלילות עברו'} ל${w}`}.`, () => putDates(back));
}
function stepper(s) {
  const n = nightsOf(s); if (n == null) return '';
  const less = planNights(s.id, -1), more = planNights(s.id, 1), id = esc(s.id);
  if (readOnly || (less.fixed && more.fixed) || (more.fixed && n === 1)) return `<span class="stepper lock" title="${esc(more.err || '')}"><b>${n}</b><small>${n === 1 ? 'לילה' : 'לילות'}</small></span>`;
  return `<span class="stepper" role="group" aria-label="לילות ב${esc(shortName(s.name))}"><button data-n="${id}|-1" aria-label="לילה פחות"${less.err ? ' class="no"' : ''}>−</button><span aria-live="polite"><b data-key="n${n}" class="pop">${n}</b><small>${n === 1 ? 'לילה' : 'לילות'}</small></span><button data-n="${id}|1" aria-label="עוד לילה"${more.err ? ' class="no"' : ''}>+</button></span>`;
}
/* The day of one transfer moves: what one place loses the other gets, and nothing else changes. */
function edgePlan(id, to, force) {
  const st = stops(), i = st.findIndex(x => x.id === id), s = st[i], p = st[i - 1];
  if (!p || !s.from || !s.to || !p.from) return { err: 'חסרים תאריכים כדי להזיז את המעבר.' };
  if (s.booked && !force) return { err: `המעבר ל${shortName(s.name)} כבר הוזמן, אז היום שלו קבוע.` };
  if (diffD(p.from, to) < 1 || diffD(to, s.to) < 1) return { err: 'בכל מקום נשאר לפחות לילה אחד.' };
  return { set: [{ id: p.id, from: p.from, to }, { id, from: to, to: s.to }] };
}
function putDates(set) { set.forEach(x => { setField('stops', x.id, 'from', x.from, 500); setField('stops', x.id, 'to', x.to, 500); if (get('stops', x.id).shifted) setField('stops', x.id, 'shifted', false, 500); }); render(); }
function applyEdge(id, to, force, quiet) {
  if (readOnly) return; const e = edgePlan(id, to, force); if (e.err) { toast(e.err); return; }
  const back = e.set.map(x => { const o = get('stops', x.id); return { id: x.id, from: o.from, to: o.to }; }); putDates(e.set);
  if (!quiet) { const [a, b] = e.set.map(x => get('stops', x.id)); toast(`${shortName(a.name)}: ${nWord(nightsOf(a))}. ${shortName(b.name)}: ${nWord(nightsOf(b))}. המעבר ב-${dm(to)}.`, () => putDates(back)); }
}
let tlSel = ''; // the place chosen on the bar
function trailHTML(st) { // to look at only: dates change in the place itself and on the map
  const all = st.reduce((a, s) => a + (nightsOf(s) || 0), 0); if (!all) return '';
  const t = todayLocal(); let sel = st.findIndex(s => s.id === tlSel); if (sel < 0) sel = Math.max(0, st.findIndex(s => s.from <= t && t < s.to));
  const s = st[sel];
  return `<div class="tlbox"><div class="trail" role="group" aria-label="המסלול לפי לילות">${st.map((x, i) => { const n = nightsOf(x) || 0; return `<button data-key="tr-${esc(x.id)}" data-goto="${esc(x.id)}" aria-pressed="${i === sel}"${i === sel ? ' class="on"' : ''} style="flex-grow:${n};background-image:url('${photoOf(x, i)}');--c:${STOP_COLORS[i % STOP_COLORS.length]}" aria-label="${esc(shortName(x.name))}, ${nWord(n)}"><b>${n}</b>${n > 4 ? `<small>${esc(shortName(x.name).split(/[ /]/).slice(0, 2).join(' '))}</small>` : ''}</button>`; }).join('')}</div>
  <div class="tli"><div><strong>${esc(shortName(s.name) || 'עצירה')}</strong><small>${s.from ? dm(s.from) : '?'} עד ${s.to ? dm(s.to) : '?'} · ${nWord(nightsOf(s) || 0)}</small></div></div>
  <div class="tlb"><button class="btn" data-tmap="${esc(s.id)}">לראות במפה</button><button class="btn" data-tmap="">${MI.play}הפעלת המסלול</button></div></div>`;
}
/* "Not booked yet" in the free text stops being true once the transfer is booked. */
const howText = s => s.booked ? String(s.how || '').split(/(?<=[.!?])\s+/).filter(x => !/לא הוזמנ|לבדוק|להזמין/.test(x)).join(' ') : s.how;
function routeHTML() {
  const st = stops(), fl = flightsSorted(), first = st[0]?.from || cfg().start;
  const up = canScan() ? `<button class="pill sea" data-act="scan">העלאת הזמנה</button>` : '';
  let h = `<div class="rhead"><h2>המסלול</h2>${up}</div>${waiting() ? `<button class="btn pri wide" data-act="scanOpen">${waiting() === 1 ? 'קובץ אחד מחכה' : waiting() + ' קבצים מחכים'} לאישור</button>` : ''}${trailHTML(st)}<div class="route">`;
  fl.filter(f => f.date <= first).forEach(f => h += flightCard(f));
  if (!st.length) h += `<div class="empty">עוד אין עצירות במסלול.</div>`;
  st.forEach((s, i) => {
    if (i > 0 || s.mode || s.how) {
      const m = modeClass(s.mode);
      h += `<button class="leg-row" data-open="stop:${esc(s.id)}"><span class="mi ${m}">${modeIcon(s.mode)}</span><span class="how"><b>${esc(s.mode || 'מעבר')}${s.from ? ` · ${dm(s.from)}` : ''}</b> ${esc(howText(s) || 'איך מגיעים? לחיצה להוספה')}</span>${s.booked ? '<span class="tag ok">הוזמן</span>' : '<span class="tag warn">לא הוזמן</span>'}</button>`;
    }
    const stays = S.docs.filter(d => isStay(d) && d.stopId === s.id);
    const links = (s.links || []).filter(l => l && (l.u || l.t)).length, pts = S.points.filter(p => p.stopId === s.id).length, nd = S.docs.filter(d => d.stopId === s.id).length - stays.length;
    const extra = [nd ? (nd === 1 ? 'עוד מסמך אחד' : `עוד ${nd} מסמכים`) : '', links ? `${links} קישורים` : '', pts ? `${pts} נקודות` : ''].filter(Boolean).join(' · ');
    const off = stays.find(d => d.from && d.to && s.from && s.to && (d.from < s.from || d.to > s.to)), now = s.from <= todayLocal() && todayLocal() < s.to;
    const ph = photoOf(s, i);
    h += `<article class="stop" data-key="s-${esc(s.id)}" id="stop-${esc(s.id)}"><i class="ph"${bg(ph)}></i><button class="hit" data-open="stop:${esc(s.id)}" aria-label="${esc(s.name || 'עצירה')}, פרטים"></button><span class="n">${i + 1}</span><span class="tx">${now ? '<span class="tag ok">אתם כאן</span>' : ''}<h3>${esc(s.name || 'עצירה בלי שם')}</h3><span class="d">${s.from ? dm(s.from) : '?'} עד ${s.to ? dm(s.to) : '?'}</span>${stays.map(d => `<span class="stay">${MI.bed}<span><bdi>${esc(d.name || 'מלון בלי שם')}</bdi>${d.from && d.to ? ` · ${dm(d.from)} עד ${dm(d.to)}` : ''}</span></span>`).join('')}${extra ? `<span class="x">${extra}</span>` : ''}${off ? `<span class="tag warn">${esc(off.name)} מוזמן ל-${dm(off.from)} עד ${dm(off.to)}, לא תואם לתאריכים</span>` : ''}${placed(s) ? '' : '<span class="tag">בלי מיקום במפה</span>'}</span>${nightsOf(s) ? `<span class="stepper lock"><b>${nightsOf(s)}</b><small>${nightsOf(s) === 1 ? 'לילה' : 'לילות'}</small></span>` : ''}</article>`;
  });
  fl.filter(f => f.date > first).forEach(f => h += flightCard(f));
  h += `</div><div class="addrow"><button class="btn pri" data-act="addStop">עצירה חדשה בסוף</button><button class="btn" data-act="addFlight">טיסה בינלאומית</button></div>`;
  const loose = S.points.filter(p => !get('stops', p.stopId));
  if (loose.length) h += `<div class="sec">נקודות בלי אזור</div><div class="chips">${loose.map(p => `<button class="chip" data-open="point:${esc(p.id)}">${esc(p.name || 'נקודה')}</button>`).join('')}</div>`;
  return h;
}

/* ---------- calendar ---------- */
/* The night is booked, or it is the morning you leave a booked hotel and stay on in the same place. */
const settled = (d, here) => !!here && (!!stayOn(d) || (here.from < d && S.docs.some(x => isStay(x) && x.from && x.to === d)));
function dayPhoto(d, here, si) { // the first day shows the region's own picture, each day after it another one
  const main = here ? photoOf(here, si) : ''; if (!main || here.from >= d) return main;
  const key = /north/.test(main) ? 'chiangmai' : main.slice(7, -4), n = Math.round((D(d) - D(here.from)) / 864e5), k = SHOTS[key]; if (!k) return main;
  const i = n % (k + 1); return i ? `photos/day-${key}-${i}.jpg` : main;
}
function calHTML() {
  if (!ready()) return '<p class="lead">טוען את הלוח…</p>';
  const c = cfg(); if (!c.start || !c.end || c.end < c.start) return '<p class="lead">צריך תאריכי התחלה וסיום בהגדרות.</p>';
  const a = addD(c.start, -D(c.start).getUTCDay()), b = addD(c.end, 6 - D(c.end).getUTCDay()), t = todayLocal();
  let h = `<h2>לוח הטיול</h2><p class="lead">לחיצה על יום מראה את הסדר שלו: טיסות, מעברים, המלון וכל ההערות. הכול מתעדכן לבד מההזמנות ומהמסלול.</p><div class="dows">${['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map(x => `<div>${x}</div>`).join('')}</div><div class="cal">`;
  for (let d = a; d <= b; d = addD(d, 1)) {
    if (d < c.start || d > c.end) { h += `<div class="cell off" aria-hidden="true"><span class="dt">${dd(d)}</span></div>`; continue; }
    const day = get('days', d), arr = arrivalsOn(d), fl = flightsOn(d);
    const st = stops(), si = st.findIndex(x => x.from && x.to && x.from <= d && d < x.to), here = st[si], start = here && (here.from === d || d === a), ph = settled(d, here) ? dayPhoto(d, here, si) : start ? photoOf(here, si) : '';
    const ic = [...fl.map(() => MI.air), ...arr.map(s => modeIcon(s.mode))].slice(0, 3).map(x => x === MI.air ? `<i class="fi">${x}</i>` : x).join('');
    const nt = day?.note ? String(day.note) : '', stay = stayOn(d);
    h += `<button class="cell${nt ? ' has' : ''}${d === t ? ' today' : ''}${ph ? ' ph' : ''}" data-day="${d}" style="--c:${STOP_COLORS[Math.max(0, si) % STOP_COLORS.length]}${ph ? `;background-image:url('${ph}')` : ''}"><span class="dt">${+d.slice(8)}${+d.slice(8) === 1 || d === c.start ? '.' + +d.slice(5, 7) : ''}</span>${start || day?.place ? `<span class="pl">${esc(placeName(d))}</span>` : ''}${stay ? `<span class="ht" dir="auto">${esc(stay.name)}</span>` : ''}${nt ? `<span class="nt">${esc(nt)}</span>` : ''}<span class="ics">${ic}${stay ? MI.bed : ''}</span></button>`;
  }
  h += `</div><div class="legend"><span>צבע: אזור במסלול</span><span>מיטה: יש לינה ללילה</span><span>נקודה כתומה: יש הערה</span></div>`;
  return h;
}

/* ---------- tasks ---------- */
function ownerSel(k, val, opts) { return `<select data-k="${k}" aria-label="של מי">${opts.map(o => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`; }
function taskRow(t, owners) {
  const k = f => `tasks|${esc(t.id)}|${f}`;
  return `<div data-key="t-${esc(t.id)}" class="row${t.done ? ' done' : ''}"><label class="chk"><input type="checkbox" data-k="${k('done')}"${t.done ? ' checked' : ''} aria-label="בוצע"></label><div class="main"><input class="t" data-k="${k('text')}" value="${esc(t.text)}" aria-label="משימה"><div class="meta">${ownerSel(k('owner'), t.owner || owners[owners.length - 1], owners)}<input type="date" data-k="${k('due')}" value="${esc(t.due || '')}" aria-label="עד מתי"><button class="ib" data-tog="n-${esc(t.id)}" aria-label="הערה">${ICON.note}</button></div><div id="n-${esc(t.id)}" ${t.note || openNotes.has('n-' + t.id) ? '' : 'hidden'}><textarea data-k="${k('note')}" placeholder="הערות, קישורים, מה כבר בדקנו">${esc(t.note || '')}</textarea></div></div><button class="ib" data-del="tasks:${esc(t.id)}" aria-label="מחיקה">${ICON.trash}</button></div>`;
}
function tasksHTML() {
  if (!ready()) return '<p class="lead">טוען משימות…</p>';
  const c = cfg(), owners = [...c.travelers, ...c.taskOwners];
  const all = byOrder(S.tasks), open = all.filter(t => !t.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.order ?? 0) - (b.order ?? 0)), done = all.filter(t => t.done);
  const legs = stops().map((s, i) => ({ s, i })).filter(({ s, i }) => !s.booked && (i > 0 || s.mode));
  let h = `<h2>משימות לפני הטיול</h2><p class="lead">${done.length} מתוך ${all.length} בוצעו</p><div class="prog"><i style="width:${all.length ? Math.round(done.length / all.length * 100) : 0}%"></i></div>`;
  h += `<form class="add" id="addTask"><input class="grow" name="t" data-k="ui|addTask|t" placeholder="משימה חדשה" aria-label="משימה חדשה"><button class="btn pri">הוספה</button></form>`;
  if (legs.length) h += `<div class="sec">מעברים שעוד לא הוזמנו <small>מתוך המפה</small></div><div class="chips">${legs.map(({ s }) => `<button class="chip" data-open="stop:${esc(s.id)}">${esc(s.mode || 'מעבר')} ל${esc(shortName(s.name))} · ${dm(s.from)}</button>`).join('')}</div>`;
  h += `<div class="sec">פתוחות <small>${open.length}</small></div><div class="list">${open.map(t => taskRow(t, owners)).join('') || '<div class="empty">אין משימות פתוחות.</div>'}</div>`;
  if (done.length) h += `<details class="done"${openDone ? ' open' : ''} id="doneBox"><summary>בוצעו (${done.length})</summary><div class="list">${done.map(t => taskRow(t, owners)).join('')}</div></details>`;
  return h;
}

/* ---------- packing ---------- */
const WH = [['bag', 'בטרולי'], ['worn', 'עליי בטיסה'], ['buy', 'לקנות שם']];
function packRow(it, c, owners) {
  const k = f => `pack|${esc(it.id)}|${f}`, key = 'x-' + it.id, open = openNotes.has(key), buy = it.where === 'buy';
  const g = (+it.grams || 0) * (+it.qty || 1);
  const meta = buy ? '' : (g ? `${g >= 1000 ? (g / 1000).toFixed(1) + ' ק"ג' : g + ' ג׳'}` : 'בלי משקל');
  return `<div data-key="p-${esc(it.id)}"><div class="prow${it.packed ? ' done' : ''}"><label class="chk"><input type="checkbox" data-k="${k('packed')}"${it.packed ? ' checked' : ''} aria-label="${buy ? 'נקנה' : 'נארז'}"></label><input class="t" data-k="${k('name')}" value="${esc(it.name)}" aria-label="פריט">${(+it.qty || 1) > 1 ? `<span class="g">×${esc(it.qty)}</span>` : ''}<span class="g">${meta}</span><button class="ib" data-tog="${key}" aria-label="פרטים">${open ? ICON.up : ICON.down}</button></div>
  <div class="pdet" id="${key}" ${open ? '' : 'hidden'}>${ownerSel(k('owner'), it.owner || 'משותף', owners)}<select data-k="${k('where')}" aria-label="איפה">${WH.map(([v, l]) => `<option value="${v}"${(it.where || 'bag') === v ? ' selected' : ''}>${l}</option>`).join('')}</select><select data-k="${k('cat')}" aria-label="קטגוריה">${[...new Set([...c.packCats, it.cat || ''])].filter(Boolean).map(x => `<option${x === it.cat ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select><label>כמות <input type="number" min="1" inputmode="numeric" data-k="${k('qty')}" value="${esc(it.qty ?? 1)}" style="width:56px"></label><label>גרם ליחידה <input type="number" min="0" inputmode="numeric" data-k="${k('grams')}" value="${esc(it.grams ?? '')}" style="width:76px"></label>${it.note ? `<span class="g" style="flex-basis:100%;white-space:normal">${esc(it.note)}</span>` : ''}<button class="btn del" data-del="pack:${esc(it.id)}">מחיקה</button></div></div>`;
}
function packHTML() {
  if (!ready()) return '<p class="lead">טוען ציוד…</p>';
  const c = cfg(), owners = [...c.travelers, 'משותף'], lim = (+c.kg || 7) * 1000;
  const items = byOrder(S.pack), w = it => (+it.grams || 0) * (+it.qty || 1);
  const tot = {}; c.travelers.forEach(p => tot[p] = 0);
  items.filter(i => (i.where || 'bag') === 'bag').forEach(i => { if (!(i.owner in tot)) c.travelers.forEach(p => tot[p] += w(i) / c.travelers.length); else tot[i.owner] += w(i); });
  const tabs = [...c.travelers, 'buy'];
  if (!tabs.includes(packTab)) packTab = c.travelers[0] || 'buy';
  const buy = items.filter(i => i.where === 'buy');
  let h = `<h2>ציוד</h2><div class="seg" role="group" aria-label="רשימה">${c.travelers.map(p => `<button data-ptab="${esc(p)}" aria-pressed="${packTab === p}">${esc(p)}<small>${(tot[p] / 1000).toFixed(1)} מתוך ${esc(c.kg)} ק"ג</small></button>`).join('')}<button data-ptab="buy" aria-pressed="${packTab === 'buy'}">קניות בתאילנד<small>${buy.filter(i => !i.packed).length} לקנות</small></button></div>`;
  if (packTab === 'buy') {
    h += `<p class="lead">מה שקונים שם ולא סוחבים מהבית. סמנו כשקניתם.</p><form class="add" id="addPack" data-who="buy"><input class="grow" name="t" data-k="ui|addBuy|t" placeholder="מה לקנות שם" aria-label="מה לקנות שם"><button class="btn pri">הוספה</button></form>`;
    const open = buy.filter(i => !i.packed), got = buy.filter(i => i.packed);
    h += `<div class="plist">${open.map(i => packRow(i, c, owners)).join('') || '<div class="empty">אין כרגע מה לקנות.</div>'}</div>`;
    if (got.length) h += `<div class="sec">כבר קנינו <small>${got.length}</small></div><div class="plist">${got.map(i => packRow(i, c, owners)).join('')}</div>`;
    return h;
  }
  const p = packTab, kg = tot[p] / 1000, pct = Math.min(100, tot[p] / lim * 100);
  h += `<div class="meter"><p>הטרולי של ${esc(p)}, כולל הטרולי עצמו וחצי מהדברים המשותפים</p><b>${kg.toFixed(1)}</b> <span>מתוך ${esc(c.kg)} ק"ג</span><div class="prog${tot[p] > lim ? ' over' : ''}"><i style="width:${pct}%"></i></div><p>${tot[p] > lim ? `עודף של ${((tot[p] - lim) / 1000).toFixed(1)} ק"ג` : `נשארו ${((lim - tot[p]) / 1000).toFixed(1)} ק"ג`}</p></div>`;
  h += `<form class="add" id="addPack" data-who="${esc(p)}"><input class="grow" name="t" data-k="ui|addPack|t" placeholder="פריט חדש של ${esc(p)}" aria-label="פריט חדש"><select name="cat" aria-label="קטגוריה">${c.packCats.map(x => `<option>${esc(x)}</option>`).join('')}</select><button class="btn pri">הוספה</button></form>`;
  const mine = items.filter(i => i.owner === p && (i.where || 'bag') === 'bag');
  const cats = [...new Set([...c.packCats, ...mine.map(i => i.cat).filter(Boolean)])];
  cats.forEach(cat => { const l = mine.filter(i => (i.cat || c.packCats[0]) === cat); if (!l.length) return; h += `<div class="sec">${esc(cat)} <small>${(l.reduce((s, i) => s + w(i), 0) / 1000).toFixed(2)} ק"ג</small></div><div class="plist">${l.map(i => packRow(i, c, owners)).join('')}</div>`; });
  const worn = items.filter(i => i.owner === p && i.where === 'worn');
  if (worn.length) h += `<div class="sec">עליי בטיסה <small>לא נספר במשקל</small></div><div class="plist">${worn.map(i => packRow(i, c, owners)).join('')}</div>`;
  const shared = items.filter(i => !c.travelers.includes(i.owner) && i.where !== 'buy');
  if (shared.length) h += `<div class="sec">משותף לשניכם <small>המשקל מתחלק ביניכם</small></div><div class="plist">${shared.map(i => packRow(i, c, owners)).join('')}</div>`;
  return h;
}

/* ---------- documents ---------- */
const DOCI = '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></svg>';
const isImg = f => /^image\//.test(f?.type || '');
const blobUrl = id => window.TRIP_BLOB ? window.TRIP_BLOB(id) : '/_blob/' + encodeURIComponent(id);
/* Every file opens inside the page: a link to it is blocked by the frame that Claude shows the page in. */
const isPdf = f => f?.type === 'application/pdf' || /\.pdf$/i.test(f?.name || ''), inPage = f => isImg(f) || !!window.TRIP_PDF;
const fileCache = new Map(), thumbs = new Map();
function fileBlob(id) {
  let b = fileCache.get(id);
  if (!b) { b = fetch(blobUrl(id)).then(r => { if (!r.ok) throw new Error('file ' + r.status); return r.blob(); }); b.catch(() => fileCache.delete(id)); fileCache.set(id, b); }
  return b;
}
function thumbOf(f) { // a picture of the first page
  if (isImg(f)) return blobUrl(f.id);
  if (!isPdf(f) || !window.TRIP_PDF) return '';
  if (!thumbs.has(f.id)) {
    thumbs.set(f.id, '');
    (async () => {
      const pdf = await window.TRIP_PDF(await fileBlob(f.id));
      try { const cv = document.createElement('canvas'); await pdf.draw(1, cv, 420); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .85)); if (b) { thumbs.set(f.id, URL.createObjectURL(b)); render(); } } finally { pdf.close(); }
    })().catch(e => console.info('no preview', e?.code || e?.message));
  }
  return thumbs.get(f.id);
}
function fileCard(f, j) { // j: its place in the document, when it can be removed here
  const th = thumbOf(f), name = f.name || (isImg(f) ? 'תמונה' : 'קובץ'), pic = th ? `<img src="${esc(th)}" alt="" loading="lazy">` : DOCI;
  const inner = `<span class="fp">${pic}</span><span class="fn"><b dir="auto">${esc(name)}</b><small>פתיחה</small></span>`;
  return `<div class="file" data-key="f-${esc(f.id)}">${inPage(f) ? `<button class="open" data-view="${esc(f.id)}">${inner}</button>` : `<a class="open" href="${esc(blobUrl(f.id))}" target="_blank" rel="noopener">${inner}</a>`}${assetsNs && j != null ? `<button class="rm" data-frm="${j}" aria-label="להסיר את הקובץ">${ICON.x}</button>` : ''}</div>`;
}
const flightDocs = code => { const c = nrm(code); return c.length < 3 ? [] : S.docs.filter(d => !isStay(d) && nrm(`${d.name} ${d.code} ${d.note}`).includes(c)); };
const flightFiles = code => flightDocs(code).flatMap(d => d.files || []);
let shown = null, downloadsNs = null;
const FILE_EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'text/csv': 'csv' };
async function openFile(id) {
  const f = S.docs.flatMap(d => d.files || []).find(x => x.id === id); if (!f) return;
  const v = shown = { f, zoom: 1, back: document.activeElement }, body = $('#viewerBody'), say = t => { const p = document.createElement('p'); p.className = 'vmsg'; p.textContent = t; body.replaceChildren(p); };
  $('#viewerName').textContent = f.name || 'קובץ'; $('#viewerSave').hidden = !downloadsNs; $('#viewerSave').disabled = true; body.style.setProperty('--z', 1); zoomTo(1);
  say('פותח את הקובץ…'); $('#viewer').hidden = false; document.documentElement.classList.add('noscroll'); $('#viewerX').focus({ preventScroll: true });
  try {
    if (isImg(f)) { // shown straight from its address; the copy for saving is fetched beside it
      const im = new Image(); im.alt = f.name || ''; im.className = 'vpage'; im.src = blobUrl(id);
      fileBlob(id).then(b => { if (shown === v) { v.blob = b; $('#viewerSave').disabled = false; } }, () => {});
      await im.decode(); if (shown === v) body.replaceChildren(im); return;
    }
    const b = await fileBlob(id); if (shown !== v) return;
    v.blob = b; $('#viewerSave').disabled = false;
    if (!isPdf(f)) { const pre = document.createElement('pre'); pre.className = 'vtext'; pre.dir = 'auto'; pre.textContent = await b.text(); if (shown === v) body.replaceChildren(pre); return; }
    const pdf = await window.TRIP_PDF(b); if (shown !== v) { pdf.close(); return; }
    v.pdf = pdf; const [w0, h0] = await pdf.size(1); if (shown !== v) return;
    const pages = Array.from({ length: pdf.n }, (_, i) => { const d = document.createElement('div'); d.className = 'vpage'; d.style.aspectRatio = `${w0}/${h0}`; d.dataset.n = i + 1; d.setAttribute('role', 'img'); d.setAttribute('aria-label', `עמוד ${i + 1} מתוך ${pdf.n}`); return d; });
    body.replaceChildren(...pages); body.scrollTop = 0;
    v.see = new IntersectionObserver(es => es.forEach(e => { e.target.near = e.isIntersecting; if (e.isIntersecting) drawPage(v, e.target); else { e.target.replaceChildren(); e.target.w = 0; } }), { root: body, rootMargin: '120% 0px' }); // only pages near the screen are kept drawn
    pages.forEach(p => v.see.observe(p));
  } catch (e) { console.warn('file', e); if (shown === v) say(e?.code === 'locked' ? 'הקובץ נעול בסיסמה, ולכן אי אפשר להציג אותו כאן.' : 'לא הצלחתי לפתוח את הקובץ. כדאי לבדוק את החיבור ולנסות שוב.'); }
}
async function drawPage(v, el) {
  const w = Math.min(2200, Math.round(el.clientWidth * Math.min(3, devicePixelRatio || 1))); if (!w || el.w === w) return; el.w = w;
  try {
    const cv = document.createElement('canvas'), [a, b] = await v.pdf.size(+el.dataset.n); el.style.aspectRatio = `${a}/${b}`;
    await v.pdf.draw(+el.dataset.n, cv, w); if (shown === v && el.near && el.w === w) el.replaceChildren(cv);
  } catch (e) { if (shown === v) { console.warn('page', e); el.w = 0; el.textContent = 'העמוד הזה לא נטען'; } }
}
function zoomTo(z) {
  if (!shown) return; const b = $('#viewerBody'), was = shown.zoom, mid = (b.scrollTop + b.clientHeight / 2) / (b.scrollHeight || 1), side = (b.scrollLeft + b.clientWidth / 2) / (b.scrollWidth || 1); shown.zoom = z = Math.max(1, Math.min(4, z));
  b.style.setProperty('--z', z); $('#viewerOut').disabled = z <= 1; $('#viewerIn').disabled = z >= 4;
  if (was !== z) { b.scrollTop = mid * b.scrollHeight - b.clientHeight / 2; b.scrollLeft = side * b.scrollWidth - b.clientWidth / 2; b.querySelectorAll('div.vpage').forEach(p => p.near && drawPage(shown, p)); }
}
function closeFile() {
  const v = shown; shown = null; v?.see?.disconnect(); v?.pdf?.close(); $('#viewer').hidden = true; $('#viewerBody').replaceChildren(); document.documentElement.classList.remove('noscroll');
  if (v?.back?.isConnected) v.back.focus({ preventScroll: true });
}
async function saveFile() {
  const v = shown; if (!v?.blob || !downloadsNs) return;
  const ext = FILE_EXT[v.f.type] || 'txt', name = String(v.f.name || 'קובץ').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 120);
  try { await downloadsNs.save({ filename: name.toLowerCase().endsWith('.' + ext) || (ext === 'jpg' && /\.jpeg$/i.test(name)) ? name : `${name}.${ext}`, data: v.blob }); toast('הקובץ נשמר למכשיר.'); }
  catch (e) {
    if (e?.code === 'declined') return;
    if (e?.code === 'rate_limited') toast('כבר פתוחה בקשת שמירה. נסו שוב עוד רגע.');
    else if (e?.code === 'host_unavailable') { toast('האפליקציה הזאת לא יכולה לשמור קבצים. פתחו את הדף בדפדפן כדי לשמור.'); $('#viewerSave').hidden = true; }
    else toast('השמירה לא הצליחה. נסו שוב.');
  }
}
/* What is stored for a file that was chosen. Mails and text are kept as text, other pictures as JPG. */
async function storable(file) {
  if (file.type === 'application/pdf' || /^image\/(png|jpeg|gif|webp)$/.test(file.type)) { const blob = await shrink(file); return { blob, type: blob === file ? file.type : 'image/jpeg', name: file.name }; }
  if (/\.pdf$/i.test(file.name) && !file.type) return { blob: file, type: 'application/pdf', name: file.name };
  if (window.TRIP_TEXTOF && (/^(text\/|message\/rfc822)/.test(file.type) || /\.(txt|eml|html?|ics|csv)$/i.test(file.name))) { const t = await window.TRIP_TEXTOF(file); return t.trim() ? { blob: new Blob([t], { type: 'text/plain' }), type: 'text/plain', name: /\.txt$/i.test(file.name) ? file.name : file.name + '.txt' } : null; }
  if (/^image\//.test(file.type) || /\.hei[cf]$/i.test(file.name)) try {
    const bmp = await createImageBitmap(file), k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas'); cv.width = bmp.width * k; cv.height = bmp.height * k; cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .88)); return blob && { blob, type: 'image/jpeg', name: file.name.replace(/\.\w+$/, '') + '.jpg' };
  } catch (e) {}
  return null;
}
function docRow(d) {
  const f = (d.files || [])[0], n = (d.files || []).length;
  const ic = f && isImg(f) ? `<img src="${esc(blobUrl(f.id))}" alt="" loading="lazy">` : isStay(d) ? MI.bed.replace('<svg', '<svg class="fill"') : /טיס/.test(d.kind || '') ? MI.air.replace('<svg', '<svg class="fill"') : DOCI;
  return `<button class="drow" data-open="doc:${esc(d.id)}"><span class="dic">${ic}</span><span style="flex:1"><b>${esc(d.name || 'מסמך בלי שם')}</b><br><span class="s">${esc(d.kind || '')}${n ? ` · ${n} ${n === 1 ? 'קובץ' : 'קבצים'}` : ''}${d.from ? ` · ${dm(d.from)}${d.to ? ' עד ' + dm(d.to) : ''}` : ''}${+d.price ? ` · ${cash(d.price, d.cur)}` : ''}${!d.from && d.note ? ' · ' + esc(String(d.note).split('\n')[0].slice(0, 60)) : ''}</span></span></button>`;
}
function docsHTML() {
  if (!ready()) return '<p class="lead">טוען מסמכים…</p>';
  const st = stops(), all = byOrder(S.docs);
  let h = `<h2>מסמכים והזמנות</h2><p class="lead">אישורי מלונות, כרטיסים וצילומים, מסודרים לפי אזור. אותם מסמכים מופיעים גם כשלוחצים על העצירה במפה.</p>${scanBtn(1)}
  <form class="add" id="addDoc"><input class="grow" name="t" data-k="ui|addDoc|t" placeholder="שם המסמך, למשל מלון בפאי" aria-label="שם המסמך"><select name="stop" aria-label="אזור"><option value="">לכל הטיול</option>${st.map(s => `<option value="${esc(s.id)}">${esc(shortName(s.name))} · ${dm(s.from)}</option>`).join('')}</select><button class="btn pri">הוספה</button></form>`;
  const general = all.filter(d => !get('stops', d.stopId));
  h += `<div class="sec">לכל הטיול <small>${general.length}</small></div><div class="plist">${general.map(docRow).join('') || '<div class="empty">דרכונים, ביטוח וכרטיסי טיסה יכולים לשבת כאן.</div>'}</div>`;
  st.forEach(s => { const l = all.filter(d => d.stopId === s.id); h += `<div class="sec">${esc(shortName(s.name))} <small>${dm(s.from)} עד ${dm(s.to)}</small></div><div class="plist">${l.map(docRow).join('') || `<button class="drow" data-newdoc="${esc(s.id)}"><span class="dic">+</span><span class="s">אין עדיין מסמכים. להוסיף?</span></button>`}</div>`; });
  return h;
}
/* ---------- flight and hotel guides (facts live in guide.js) ---------- */
const hm = (t, min) => { const [h, m] = t.split(':').map(Number), x = ((h * 60 + m + min) % 1440 + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const li = a => `<ul class="gl">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const ext = (u, t, pri) => u ? `<a class="btn${pri ? ' pri' : ''}" target="_blank" rel="noopener" href="${esc(u)}">${t}</a>` : '';
const gdir = (to, from, mode) => `https://www.google.com/maps/dir/?api=1${from ? `&origin=${from.join(',')}` : ''}&destination=${to.join(',')}&travelmode=${mode || 'driving'}`;
const km = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371; };
const kmT = k => k < 1 ? `${Math.round(k * 20) * 50} מ'` : `${k.toFixed(1)} ק"מ`;
function satView(c, d, pins, label, key) { // still picture with pins on it, 2:1. The Claude version carries its own maps.
  const own = window.TRIP_STILLS?.[key]; if (own) ({ c, d } = own);
  const h = d * Math.cos(c[0] * Math.PI / 180) / 2, n = x => x.toFixed(5);
  return `<div class="sat" role="img" aria-label="${esc(label)}"><img loading="lazy" alt="" onerror="this.remove()" src="${own ? own.src : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${n(c[1] - d)},${n(c[0] - h)},${n(c[1] + d)},${n(c[0] + h)}&bboxSR=4326&imageSR=3857&size=1000,500&format=jpg&f=image`}">${pins.map(([t, la, lo, cls]) => `<span dir="auto" class="sp ${cls || ''}" style="left:${((lo - c[1] + d) / (2 * d) * 100).toFixed(1)}%;top:${((c[0] + h - la) / (2 * h) * 100).toFixed(1)}%">${esc(t)}</span>`).join('')}<small${own ? ' class="osm"' : ''}>${own ? '© OpenStreetMap, OpenFreeMap' : '© Esri, Maxar'}</small></div>`;
}
function airportBox(city, dir, extra, conn) {
  const a = GUIDE.airports[String(city || '').trim()]; if (!a) return '';
  const tips = a[dir] || []; if (!tips.length) return '';
  return `<div class="gbox"><h4>${conn ? 'קונקשן' : dir === 'go' ? 'ממריאים' : 'נוחתים'}: ${esc(a.name)} <b dir="ltr">${a.code}</b></h4>${satView(a.at, a.d, a.pins, 'מפת ' + a.name, a.code)}${li([...(extra || []), ...tips])}<div class="addrow">${dir === 'go' && !conn ? ext(gdir(a.pins[0].slice(1)), 'ניווט לשדה', 1) : ''}${ext(`https://www.google.com/maps/@${a.pins[0][1]},${a.pins[0][2]},17z`, 'מפת הטרמינל')}${ext(a.site, 'אתר השדה')}${dir === 'land' && a.tdac ? ext('https://tdac.immigration.go.th', 'טופס TDAC') : ''}</div></div>`;
}
function flightGuide(f, k) { // f: code,date,from,to,dep,arr + the fields the couple fills in
  const al = GUIDE.airlines[String(f.code || '').slice(0, 2).toUpperCase()], intl = f.intl, id = String(f.code || '').replace(/\s/g, '').toLowerCase();
  const conn = intl && GUIDE.airports[f.from]?.code === 'AUH';
  const be = f.dep && !conn ? hm(f.dep, intl ? -180 : -120) : '', prev = be && be > f.dep;
  const when = [be ? `להיות בשדה עד ${be}${prev && f.date ? ` ב-${dm(addD(f.date, -1))}, הערב שלפני` : ''} (${intl ? '3 שעות' : 'שעתיים'} לפני).` : ''].filter(Boolean);
  const inb = conn && f.dep && flightsOn(f.date).find(x => x.to === f.from && x.arr && x.arr < f.dep);
  if (inb) { const m = hm(f.dep, -(+inb.arr.slice(0, 2) * 60 + +inb.arr.slice(3))); when.push(`יש לכם ${m.replace(/^0/, '')} שעות בין הנחיתה של ${inb.code} להמראה.`); }
  const a = GUIDE.airports[f.from];
  return `<div class="pass"><div class="pr"><span><small>${esc(f.from)}</small><b>${esc(f.dep || '--:--')}</b></span><span class="mi air">${MI.air}</span><span><small>${esc(f.to)}</small><b>${esc(f.arr || '--:--')}</b></span></div><div class="pm"><span dir="ltr">${esc(f.code || '')}</span><span>${f.date ? dm(f.date) : ''}</span>${a?.term ? `<span>${esc(a.term)}</span>` : ''}</div></div>
  <div class="three">${fld('טרמינל', `<input dir="auto" data-k="${k('terminal')}" value="${esc(f.terminal || '')}" placeholder="${esc(a?.term || '')}">`)}${fld('שער', `<input dir="ltr" data-k="${k('gate')}" value="${esc(f.gate || '')}" placeholder="?">`)}${fld('מושבים', `<input dir="ltr" data-k="${k('seats')}" value="${esc(f.seats || '')}" placeholder="?">`)}</div>
  ${(fs => fs.length ? `<div class="sec">הכרטיס והאישור</div><div class="files">${fs.map(x => fileCard(x)).join('')}</div>` : '')(flightFiles(f.code))}
  <p class="lead">השער נקבע סמוך לטיסה. בודקים בסטטוס או על המסכים בשדה, וכותבים כאן.</p>
  <div class="addrow">${id ? ext('https://www.flightradar24.com/data/flights/' + encodeURIComponent(id), 'סטטוס ושער', 1) : ''}${al ? ext(al[1], `צ'ק אין ב${al[0] === 'אתיחאד' ? '' : '-'}${al[0]}`) : ''}</div>
  ${airportBox(f.from, 'go', when, conn)}${airportBox(f.to, 'land')}`;
}
function legFlight(s, prev) { // the domestic flight is written as free text on the stop
  const c = /\b([A-Z]{2}\d{2,4})\b/.exec(s.how || ''); if (!c || !prev) return null;
  const t = (s.how.match(/\b\d{1,2}:\d{2}\b/g) || []);
  return { code: c[1], date: s.from, from: shortName(prev.name), to: shortName(s.name), dep: t[0], arr: t[1], terminal: s.terminal, gate: s.gate, seats: s.seats };
}
function hotelGuide(d) {
  const g = isStay(d) && GUIDE.hotels.find(h => h.re.test(d.name || '')); if (!g || !placed(d)) return '';
  const me = [d.lat, d.lng], all = [me, g.apt, ...g.see.map(x => [x[1], x[2]])], la = all.map(x => x[0]), lo = all.map(x => x[1]);
  const c = [(Math.min(...la) + Math.max(...la)) / 2, (Math.min(...lo) + Math.max(...lo)) / 2];
  const r = Math.max((Math.max(...lo) - Math.min(...lo)) / 2, (Math.max(...la) - Math.min(...la)) / Math.cos(c[0] * Math.PI / 180)) * 1.3;
  return `<div class="gbox"><h4>איך מגיעים מהשדה <small>${kmT(km(me, g.apt))} בקו אווירי</small></h4>${satView(c, r, [...g.see.map((x, i) => [i + 1, x[1], x[2]]), ['שדה התעופה', ...g.apt, 'ap'], ['המלון', ...me, 'me']], 'מפת הסביבה של המלון', g.key)}${li(g.go)}<div class="addrow">${ext(gdir(me, g.apt), 'מסלול מהשדה', 1)}</div></div>
  <div class="gbox"><h4>מה יש בסביבה</h4>${g.see.map((x, i) => { const w = km(me, [x[1], x[2]]), on = S.points.some(p => p.name === x[0]); return `<div class="near"><i>${i + 1}</i><div><b>${esc(x[0])}</b> <small>${kmT(w)}</small><p>${esc(x[3])}</p>${addrHTML(null, x[0], x[1], x[2], { links: `<a target="_blank" rel="noopener" href="${esc(gdir([x[1], x[2]], me, w < 2 ? 'walking' : 'driving'))}">${w < 2 ? 'הליכה מהמלון' : 'נסיעה מהמלון'}</a>${on ? '<span>במפה שלנו ✓</span>' : `<button data-near="${i}">הוספה למפה שלנו</button>`}` })}</div></div>`; }).join('')}<p class="lead">המרחקים בקו אווירי. הדרך עצמה ארוכה יותר.</p></div>`;
}
function docSheet(d, close) {
  const c = cfg(), k = f => `docs|${esc(d.id)}|${f}`, files = d.files || [], u = safeUrl(d.link);
  return `<div class="sh"><input class="big" dir="auto" data-k="${k('name')}" value="${esc(d.name)}" placeholder="שם המסמך" aria-label="שם המסמך">${close}</div>
  ${files.length ? `<div class="files">${files.map((f, j) => fileCard(f, j)).join('')}</div>` : ''}
  <div class="addrow upl">${assetsNs ? `<button class="btn${files.length ? '' : ' pri'}" data-act="upload">${files.length ? 'הוספת קובץ' : 'הוספת צילום או PDF'}</button> ${local() && files.length ? '<button class="btn" data-act="readFiles">לקרוא שוב את הקבצים</button>' : ''} <span id="upMsg" class="uploading"></span>${local() ? `<label class="rd"><input type="checkbox" data-k="ui|att|${esc(d.id)}"${wantRead(d) ? ' checked' : ''}><span>Claude יקרא את הקובץ וימלא מחיר, תאריכים ופרטים. לדרכון ומסמך רגיש מכבים.</span></label>` : ''}` : files.length ? '' : `<p class="lead">רק מי שיש לו הרשאת עריכה יכול להעלות קבצים.</p>`}</div>
  <div class="two">${fld('אזור', `<select data-k="${k('stopId')}"><option value="">לכל הטיול</option>${stops().map(s => `<option value="${esc(s.id)}"${s.id === d.stopId ? ' selected' : ''}>${esc(shortName(s.name))} · ${dm(s.from)}</option>`).join('')}</select>`)}${fld('סוג', `<select data-k="${k('kind')}">${[...new Set([...c.docKinds, d.kind || ''])].filter(Boolean).map(x => `<option${x === d.kind ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`)}</div>
  <div class="two">${fld(isStay(d) ? "צ'ק אין" : 'מתאריך', `<input type="date" data-k="${k('from')}" value="${esc(d.from || '')}">`)}${fld(isStay(d) ? "צ'ק אאוט" : 'עד תאריך', `<input type="date" data-k="${k('to')}" value="${esc(d.to || '')}">`)}</div>
  <div class="two"><div class="f"><span>מחיר${+d.price && d.cur !== 'ILS' ? ` (כ-${nis(toIls(d.price, d.cur))})` : ''}</span><div class="money"><input type="number" min="0" step="any" inputmode="decimal" data-k="${k('price')}" value="${esc(d.price ?? '')}" aria-label="מחיר">${curSel(k('cur'), d.cur)}</div></div>${fld('מספר הזמנה', `<input dir="ltr" data-k="${k('code')}" value="${esc(d.code || '')}">`)}</div>
  <div class="f"><span>מי שילם</span>${whoPicks('by-' + d.id, d.by, `data-k="${k('by')}"`)}</div>
  <div class="two">${fld('ביטול חינם עד', `<input type="datetime-local" data-k="${k('cancelBy')}" value="${esc(d.cancelBy || '')}">`)}<label class="f"><span>תשלום</span><span class="chip" style="min-height:44px"><input type="checkbox" data-k="${k('paid')}"${d.paid ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--ok)"> כבר שולם</span></label></div>
  ${fld('כתובת', `<textarea rows="2" dir="auto" data-k="${k('addr')}">${esc(d.addr || '')}</textarea>`)}${isStay(d) ? addrHTML(d.addr, '', d.lat, d.lng, { full: true, bare: !!d.addr }) : ''}
  <div class="addrow">${placed(d) || d.addr ? `<a class="btn pri" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placed(d) ? d.lat + ',' + d.lng : d.addr)}">ניווט</a>` : ''}${d.phone ? `<a class="btn" href="tel:${esc(String(d.phone).replace(/[^+\d]/g, ''))}">חיוג <span dir="ltr">${esc(d.phone)}</span></a>` : ''}<button class="btn" data-act="placeDoc">${placed(d) ? 'שינוי מיקום במפה' : 'סימון במפה'}</button></div>
  ${hotelGuide(d)}
  ${fld('פרטים', `<textarea data-k="${k('note')}" rows="4" placeholder="מספר הזמנה, כתובת, שעת צ'ק אין, טלפון">${esc(d.note || '')}</textarea>`)}
  ${fld('קישור', `<input dir="ltr" inputmode="url" data-k="${k('link')}" value="${esc(d.link || '')}" placeholder="https://">`)}${u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">פתיחת הקישור</a></p>` : ''}
  <div class="addrow"><button class="btn del" data-act="delDoc">מחיקת המסמך</button></div>`;
}
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.5e6) return file;
  try {
    const bmp = await createImageBitmap(file), sc = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .85)); return b && b.size < file.size ? b : file;
  } catch (e) { return file; }
}
async function uploadFiles(list, docId) {
  const msg = t => { const m = $('#upMsg'); if (m) m.textContent = t; }, kept = [];
  for (const file of list) {
    const s = await storable(file).catch(() => null);
    if (!s) { toast(`אי אפשר להעלות את ${file.name}. אפשר תמונה (JPG או PNG) או PDF.`); continue; }
    msg(`מעלה את ${file.name}…`);
    try {
      const r = await assetsNs.upload(s.blob, { type: s.type });
      const d = get('docs', docId); if (!d) return;
      setField('docs', docId, 'files', [...(d.files || []), { id: r.id, type: s.type, name: s.name }]); kept.push({ id: r.id, type: s.type, name: s.name, raw: file });
      msg('');
    } catch (e) {
      msg('');
      if (e?.code === 'unsupported_type') toast(e.message || 'סוג הקובץ לא נתמך');
      else if (e?.code === 'too_large') toast('הקובץ גדול מדי.');
      else if (e?.code === 'quota_or_state') toast('אין יותר מקום לקבצים בדף הזה.');
      else toast('ההעלאה לא הצליחה. נסו שוב.');
    }
  }
  const d = get('docs', docId); if (d && kept.length && wantRead(d) && sheet?.kind === 'doc' && sheet.id === docId) readInto(docId, kept);
}

/* ---------- postcards for the parents: a picture and a few words, shown on the family site ---------- */
/* Where a picture was taken: what the couple chose, or else the place of its date on the route. Before and after the trip that is Israel. */
const dayPlace = d => { const c = cfg(), s = d && nightAt(d); return s ? shortName(s.name) : d && (d < c.start || d > c.end) ? 'ישראל' : 'בדרך'; };
const cardPlace = c => { const s = get('stops', c.stopId); return s ? shortName(s.name) : c.stopId === 'home' ? 'ישראל' : c.stopId === 'way' ? 'בדרך' : dayPlace(c.date); };
let cardBusy = 0; const HANDY = matchMedia('(any-pointer: coarse)').matches; // a phone or a tablet: only there does the camera button open a camera
function postcardsHTML() {
  if (!ready()) return '<p class="lead">טוען גלויות…</p>';
  const l = [...S.cards].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0)), F = get('config', 'main')?.family, k = (c, f) => `cards|${esc(c.id)}|${f}`;
  let h = `<h2>גלויות להורים</h2><p class="lead">מצלמים או בוחרים תמונה, כותבים מילה, וזה מגיע לאתר של ההורים בעדכון הבא.</p>`;
  if (!readOnly) h += assetsNs ? `<div class="pcadd">${HANDY ? `<button class="btn pri" data-act="cardCam"${cardBusy ? ' disabled' : ''}>${line('M4 8h3.5l1.7-2.5h5.6L16.5 8H20v11H4zM12 10a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6')}לצלם עכשיו</button>` : ''}<button class="btn${HANDY ? '' : ' pri'}" data-act="cardAdd"${cardBusy ? ' disabled' : ''}>${line('M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01')}${HANDY ? 'מהגלריה' : 'גלויה חדשה'}</button></div>${cardBusy ? '<p class="lead" role="status">מעלה את התמונה…</p>' : ''}` : '<div class="empty">כדי להעלות תמונות צריך הרשאת עריכה.</div>';
  h += l.length ? `<div class="pcs">${l.map(c => `<article class="pce" data-key="pc-${esc(c.id)}"><img src="${blobUrl(c.photo)}" alt="${esc(c.text || 'גלויה בלי כיתוב')}" loading="lazy" style="aspect-ratio:${(+c.w || 4)}/${(+c.h || 3)}"><textarea data-k="${k(c, 'text')}" rows="2" maxlength="600" aria-label="מה לכתוב" placeholder="אוהבים אתכם, מתגעגעים…">${esc(c.text || '')}</textarea><div class="two"><input type="date" data-k="${k(c, 'date')}" value="${esc(c.date || '')}" aria-label="תאריך"><select data-k="${k(c, 'stopId')}" aria-label="איפה"><option value="">${esc(dayPlace(c.date))}, לפי התאריך</option>${[['home', 'ישראל'], ...stops().map(s => [s.id, `${shortName(s.name)}, מ-${dm(s.from)}`]), ['way', 'בדרך']].map(([v, n]) => `<option value="${esc(v)}"${v === c.stopId ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>${readOnly ? '' : `<button class="btn del" data-cdel="${esc(c.id)}">מחיקה</button>`}</article>`).join('')}</div>` : '<div class="empty">עוד אין גלויות.</div>';
  if (F?.url) h += `<div class="box"><p><b>האתר של ההורים</b></p><p>שולחים את הקישור המלא ואת הקוד. בלי שניהם אי אפשר להיכנס.</p><div class="addrow"><button class="btn" data-copy="${esc(F.url)}">העתקת הקישור</button>${(F.homes || []).map(x => `<span class="chip">משפחת ${esc(x.name)}: <b dir="ltr">${esc(x.code)}</b></span>`).join('')}</div></div>`;
  return h;
}
async function addCards(list) {
  cardBusy++; render(); const c = cfg(), t = todayLocal();
  for (const f of list) try {
    const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }), z = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * z); cv.height = Math.round(bmp.height * z);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close(); const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .84)); // drawn anew, so the place and time hidden in the phone's file stay out
    const r = await assetsNs.upload(blob, { type: 'image/jpeg' }), m = new Date(f.lastModified || Date.now()), day = iso(new Date(Date.UTC(m.getFullYear(), m.getMonth(), m.getDate()))), date = day >= c.start && day <= t && day <= c.end ? day : t;
    create('cards', { photo: r.id, text: '', date, stopId: '', w: cv.width, h: cv.height });
  } catch (e) { toast(e?.code === 'quota_or_state' ? 'אין יותר מקום לתמונות בדף הזה.' : `התמונה ${f.name} לא עלתה. אפשר לנסות שוב, או לשלוח JPG.`); }
  cardBusy--; render();
}

/* ---------- smart upload: Claude reads the file, the couple approves, then it is saved ---------- */
let scans = [];
const local = () => !!window.TRIP_READ?.local; // inside Claude: the page itself reads the file, so a file that cannot be stored is still read
const canScan = () => !!(window.TRIP_READ && !readOnly && (assetsNs || local()));
const nrm = x => String(x || '').toLowerCase().replace(/[^a-z0-9א-ת]/g, '');
const SCAN_ERR = {
  no_key: 'עוד לא הוגדר מפתח Claude ב-Supabase.', bad_key: 'המפתח של Claude לא תקין. צריך לעדכן אותו ב-Supabase.', no_credit: 'נגמר הקרדיט בחשבון Claude API.',
  not_installed: 'הפונקציה read-file עוד לא הותקנה ב-Supabase.', offline: 'לא הגעתי לשירות הקריאה. או שאין קליטה, או שהפונקציה read-file עוד לא הותקנה.',
  busy: 'השירות עמוס כרגע. אפשר לנסות שוב בעוד דקה.', too_large: 'הקובץ גדול מדי לקריאה (עד 10MB).', unreadable: 'לא הצלחתי לקרוא את הקובץ.', empty: 'לא מצאתי בקובץ הזמנה.',
  type: window.TRIP_READ?.local ? 'אפשר להעלות PDF, תמונה (JPG או PNG) או קובץ טקסט.' : 'אפשר להעלות רק PDF או תמונה (JPG או PNG).', denied: 'כדי לקרוא קבצים צריך לאשר לדף להשתמש ב-Claude. מרעננים את הדף ומאשרים כשהוא שואל.', limit: 'נגמרה כרגע מכסת השימוש ב-Claude בחשבון שלכם. אפשר לנסות שוב מאוחר יותר.', no_claude: 'Claude לא זמין כאן. צריך לפתוח את הדף בתוך claude.ai, כשמחוברים.', locked: 'הקובץ נעול בסיסמה. אפשר להעלות צילום מסך שלו.', upload: 'ההעלאה לא הצליחה.', not_member: 'המייל שלכם לא ברשימת המטיילים.', signed_out: 'צריך להתחבר מחדש.',
};
const scanBtn = big => canScan() ? `<button class="scanb${big ? ' big' : ''}" data-act="scan"><span class="mi air"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m-5 5 5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg></span><span><b>העלאת הזמנה</b><small>בוחרים PDF או צילום, והפרטים נכנסים לבד אחרי אישור</small></span></button>${waiting() ? `<button class="btn pri" data-act="scanOpen">${waiting() === 1 ? 'קובץ אחד מחכה' : waiting() + ' קבצים מחכים'} לאישור</button>` : ''}` : '';
const waiting = () => scans.filter(s => s.state !== 'saved').length;
const repaintScan = () => { if (sheet?.kind === 'scan') paint($('#sheetIn'), sheetFull()); };

function aim(j) { // a file that was added to a booking fills that booking
  const t = j.target && get('docs', j.target); if (!t) return;
  const it = j.items.find(x => nrm(t.code) && nrm(x.doc.code) === nrm(t.code)) || j.items.find(x => x.doc.kind === t.kind) || j.items[0]; it.target = t.id;
  if (j.items.length > 1) j.items.forEach(x => { if (x !== it) x.on = false; }); // the rest only if you tick them
}
const readAtt = {}, wantRead = d => local() && (readAtt[d.id] ?? !/דרכון/.test(d.kind || ''));
async function readInto(docId, files) { // files that are already stored in this booking
  const jobs = files.map(f => ({ key: newId(), name: f.name || 'קובץ', raw: f.raw || null, id: f.id, type: f.type, kept: f.name, target: docId, att: true, state: 'read', items: [] }));
  if (!jobs.length) return; scans = scans.filter(s => s.state !== 'saved').concat(jobs); openSheet('scan', '');
  for (const j of jobs) {
    if (j.gone) continue;
    try { if (!j.raw) { const b = await fileBlob(j.id); j.raw = new File([b], j.name, { type: j.type || b.type }); } } catch (e) { j.state = 'err'; j.err = 'unreadable'; repaintScan(); continue; }
    await runScan(j);
  }
}
async function startScan(files) {
  const jobs = files.map(f => ({ key: newId(), name: f.name, raw: f, state: 'up', items: [] }));
  scans = scans.filter(s => s.state !== 'saved').concat(jobs); openSheet('scan', '');
  const queue = [...jobs], work = async () => { while (queue.length) await runScan(queue.shift()); };
  await Promise.all([work(), work(), work()]);
}
async function runScan(j) {
  const bad = code => { j.state = 'err'; j.err = code; repaintScan(); render(); };
  try {
    if (!j.id) {
      j.state = 'up'; repaintScan();
      const ok = j.raw.type === 'application/pdf' || /^image\/(png|jpeg|gif|webp)$/.test(j.raw.type);
      if (!ok && !local()) return bad('type');
      const s = await storable(j.raw).catch(() => null);
      if (!s) j.keep = 'קובץ מהסוג הזה נקרא, אבל לא נשמר כקובץ.';
      else if (!assetsNs) j.keep = 'הקובץ עצמו לא יישמר, רק הפרטים.';
      else if (!j.keep) {
        try { const r = await assetsNs.upload(s.blob, { type: s.type }); j.id = r.id; j.type = s.type; j.kept = s.name; } catch (e) {
          if (!local()) return bad(e?.code === 'too_large' ? 'too_large' : 'upload');
          j.keep = `הקובץ עצמו לא נשמר, רק הפרטים.${e?.code === 'unsupported_type' && e.message ? ' ' + e.message : ''}`;
        }
      }
      if (j.gone) { if (j.id && !j.att) assetsNs.delete(j.id).catch(() => {}); return; }
    }
    j.state = 'read'; repaintScan();
    const items = await window.TRIP_READ(j.id, j.raw, { hint: j.hint, before: j.found, who: cfg().travelers, stops: stops().map(s => `${s.name}: ${s.from} to ${s.to}`).join('\n') }); if (j.gone) return;
    if (!items.length) return bad('empty');
    j.found = items; j.hint = ''; j.items = items.map(x => prepare(x)); aim(j); j.state = 'ok'; repaintScan(); render();
  } catch (e) { if (!j.gone) bad(SCAN_ERR[e?.code] ? e.code : 'busy'); }
}
const isoD = x => /^\d{4}-\d{2}-\d{2}$/.test(x || '') ? x : '', isoT = x => /^\d{2}:\d{2}$/.test(x || '') ? x : '';
/* A hotel belongs to the place it stands in, even when its dates start a day or two off the plan. */
function placeOf(d) {
  const near = stops().filter(s => s.from && s.to && d.from < s.to && addD(d.from, 3) > s.from), txt = nrm(`${d.name} ${d.addr || ''} ${d.note || ''}`);
  const far = s => Math.hypot(s.lat - d.lat, s.lng - d.lng);
  const by = typeof d.lat === 'number' && typeof d.lng === 'number' ? near.filter(s => placed(s) && far(s) < .9).sort((a, b) => far(a) - far(b)).filter((s, i, l) => far(s) < far(l[0]) + .1) : near.filter(s => { const n = nrm(shortName(s.name)); return n.length > 2 && txt.includes(n); });
  return by.find(s => d.from >= s.from && d.from < s.to) || by[0];
}
function prepare(x) { // what Claude read -> the fields of a document in this app
  const cur = String(x.currency || 'THB').toUpperCase(); let price = x.price ?? null, note = x.note || '';
  const unsure = [...(x.unsure || [])]; if (price != null && !CUR[cur]) { note = `${note ? note + '\n' : ''}מחיר מקורי: ${price} ${cur}`; unsure.push(`המחיר בקובץ הוא ${price} ${cur}. צריך לכתוב אותו בשקלים.`); price = null; }
  const geo = x.lat != null && x.lng != null && Math.abs(x.lat) <= 90 && Math.abs(x.lng) <= 180;
  const doc = { kind: x.kind, name: x.name || '', from: isoD(x.from), to: isoD(x.to), price, cur: CUR[cur] ? cur : 'ILS', code: x.code || '', cancelBy: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x.cancel_by || '') ? x.cancel_by.slice(0, 16) : '', addr: x.address || '', phone: x.phone || '', lat: geo ? x.lat : null, lng: geo ? x.lng : null, note };
  if (cfg().travelers.includes(x.payer)) doc.by = x.payer;
  if (x.paid === true) doc.paid = true;
  if (x.kind === 'קבלה') { doc.paid = true; if (cfg().costCats.includes(x.category)) doc.cat = x.category; }
  const abroad = (x.flights || []).some(f => !f.inside_thailand);
  doc.stopId = abroad || !doc.from ? '' : (isStay(doc) && placeOf(doc) || nightAt(doc.from))?.id || '';
  return { doc, on: true, off: {}, unsure, flights: (x.flights || []).map(f => ({ ...f, code: String(f.code || '').replace(/\s/g, '').toUpperCase(), date: isoD(f.date), dep: isoT(f.dep), arr: isoT(f.arr) })) };
}
const LABEL = { name: 'שם', kind: 'סוג', stopId: 'אזור', from: 'מתאריך', to: 'עד תאריך', price: 'מחיר', code: 'מספר הזמנה', cancelBy: 'ביטול חינם עד', addr: 'כתובת', phone: 'טלפון', lat: 'מיקום במפה', note: 'פרטים', dep: 'המראה', arr: 'נחיתה', terminal: 'טרמינל', seats: 'מושבים', how: 'פרטי המעבר' };
const showV = (k, v) => v == null || v === '' ? 'ריק' : k === 'from' || k === 'to' ? dm(v) : k === 'cancelBy' ? `${dm(v.slice(0, 10))} ${v.slice(11)}` : k === 'lat' ? 'לפי הקובץ' : String(v);
/* Every change one item would make. The review screen lists these and saving runs exactly these. */
function changesOf(it) {
  const d = it.doc, out = [], push = (id, col, target, field, from, to, extra) => out.push({ id, col, target, field, from, to, ...extra });
  const old = (it.target && get('docs', it.target)) || S.docs.find(x => nrm(d.code) && nrm(x.code) === nrm(d.code)) || S.docs.find(x => x.kind === d.kind && d.from && x.from === d.from && nrm(x.name) && nrm(x.name) === nrm(d.name));
  const slip = d.kind === 'קבלה' && old && old.kind !== 'קבלה'; // a receipt of a booking tells what was paid, not when the stay is
  if (old && !slip && it.target && !old.code && !old.from) { // a booking that was still empty
    if (!old.name && d.name) push('d.name', 'docs', old.id, 'name', '', d.name);
    if (d.kind && old.kind !== d.kind) push('d.kind', 'docs', old.id, 'kind', old.kind, d.kind);
    if (!old.stopId && d.stopId) push('d.stopId', 'docs', old.id, 'stopId', '', d.stopId, { now: shortName(get('stops', d.stopId)?.name) });
  }
  if (old && d.paid && !old.paid) push('d.paid', 'docs', old.id, 'paid', false, true, { title: 'תשלום', say: 'יסומן כשולם' });
  if (old) (slip ? ['price'] : ['from', 'to', 'price', 'code', 'cancelBy', 'addr', 'phone', 'lat', 'note']).forEach(f => {
    const a = old[f], b = d[f]; if (b == null || b === '') return;
    if (/addr|phone|lat|note|code/.test(f) ? (a != null && a !== '') : f === 'price' ? a != null && Math.abs(toIls(a, old.cur) - toIls(b, d.cur)) <= ((old.cur || 'THB') === d.cur ? .1 : toIls(b, d.cur) * .04) : a === b) return; // our own wording and pins stay
    if (f === 'price') return push('d.price', 'docs', old.id, f, a, b, { also: { cur: d.cur }, was: +a ? cash(a, old.cur) : '', now: cash(b, d.cur) });
    push('d.' + f, 'docs', old.id, f, a, b);
  });
  it.flights.forEach((f, i) => {
    if (!f.date || !f.code) return;
    if (!f.inside_thailand) {
      const ex = S.flights.find(x => x.date === f.date && (nrm(x.code) === nrm(f.code) || (nrm(x.from) === nrm(f.from) && nrm(x.to) === nrm(f.to))));
      if (!ex) return push('f' + i, 'flights', null, 'new', null, `${f.from} ← ${f.to}, ${dm(f.date)} ${f.dep}`, { data: { code: f.code, date: f.date, from: f.from, to: f.to, dep: f.dep, arr: f.arr, note: '', terminal: f.terminal || '', seats: f.seats || '' }, title: `טיסה חדשה ${f.code}` });
      ['code', 'dep', 'arr', 'terminal', 'seats'].forEach(k => { if (f[k] && nrm(ex[k]) !== nrm(f[k])) push(`f${i}.${k}`, 'flights', ex.id, k, ex[k], f[k], { title: `${f.code}, ${k === 'code' ? 'מספר טיסה' : LABEL[k]}` }); });
    } else {
      const st = stops().slice(1), named = st.filter(s => nrm(s.name).includes(nrm(f.to))), s = named.find(x => x.from === f.date) || st.find(x => x.from === f.date) || named.find(x => x.from && Math.abs(diffD(x.from, f.date)) <= 2);
      if (!s) return;
      const how = `${f.code}, ${f.from} ${f.dep} → ${f.to} ${f.arr}`, same = nrm(s.how).includes(nrm(f.code)) && (!f.dep || s.how.includes(f.dep)) && (!f.arr || s.how.includes(f.arr));
      if (!same) push(`s${i}.how`, 'stops', s.id, 'how', s.how, how, { also: { mode: 'טיסה' }, title: `איך מגיעים ל${shortName(s.name)}` });
      if (s.from !== f.date && !edgePlan(s.id, f.date, true).err) push(`s${i}.day`, 'stops', s.id, 'nights', null, null, { title: `המסלול: מגיעים ל${shortName(s.name)} ב-${dm(f.date)}`, say: `במקום ${dm(s.from)}. הלילות מתעדכנים לפי זה.`, run: () => applyEdge(s.id, f.date, true, true) });
      if (!s.booked) push(`s${i}.booked`, 'stops', s.id, 'booked', false, true, { title: `המעבר ל${shortName(s.name)}`, say: 'יסומן כהוזמן' });
    }
  });
  if (d.kind === 'מעבר' && d.from && !it.flights.length) { const s = stops().slice(1).find(x => x.from === d.from && !x.booked); if (s) push('m', 'stops', s.id, 'booked', false, true, { title: `המעבר ל${shortName(s.name)}`, say: 'יסומן כהוזמן' }); }
  const at = isStay(d) && d.from && d.to && get('stops', old?.stopId || d.stopId); // a stay that is longer than the plan
  if (at?.to && d.from >= at.from && d.from < at.to && d.to > at.to) { const x = diffD(at.to, d.to), p = planNights(at.id, x); if (!p.err) push('nights', 'stops', at.id, 'nights', null, null, { title: `המסלול: ${nWord(nightsOf(at) + x)} ב${shortName(at.name)}`, say: `במקום ${nWord(nightsOf(at))}. ${x === 1 ? 'הלילה יילקח' : 'הלילות יילקחו'} מ${shortName(p.with.name)}.`, run: () => applyNights(at.id, x, true) }); }
  if (at?.from && d.from < at.from && d.to > at.from && diffD(d.from, at.from) <= 2 && !edgePlan(at.id, d.from).err) push('early', 'stops', at.id, 'nights', null, null, { title: `המסלול: מגיעים ל${shortName(at.name)} ב-${dm(d.from)}`, say: `במקום ${dm(at.from)}, לפי ההזמנה.`, run: () => applyEdge(at.id, d.from, false, true) });
  return { old, list: out };
}
function warningsOf(it, old) {
  const d = it.doc, c = cfg(), w = [...it.unsure];
  if (it.target && old?.code && d.code && d.kind !== 'קבלה' && nrm(old.code) !== nrm(d.code)) w.push(`בקובץ מופיע מספר הזמנה אחר: ${d.code}. כדאי לוודא שהוא שייך להזמנה הזו.`);
  if (it.target && +d.price && !+old?.price && !d.paid && !old?.paid) w.push('מצאתי מחיר, אבל לא כתוב שכבר שולם. אם שילמתם, בחרו מי שילם.');
  if (isStay(d) && (!d.from || !d.to)) w.push('חסר תאריך, צריך להשלים.');
  if (d.from && d.to && d.to < d.from) w.push('תאריך הסיום לפני תאריך ההתחלה.');
  if (/מלון|טיסה|מעבר/.test(d.kind) && d.from && (d.from < c.start || d.from > c.end)) w.push(`התאריך ${dm(d.from)} מחוץ לטיול.`);
  if (isStay(d) && d.from && d.to) {
    S.docs.filter(x => isStay(x) && x.id !== old?.id && x.from && x.to && x.from < d.to && d.from < x.to).forEach(x => w.push(`חופף ל-${x.name} (${dm(x.from)} עד ${dm(x.to)}).`));
    const s = get('stops', d.stopId); if (s?.to && d.to > s.to && planNights(s.id, diffD(s.to, d.to)).err) w.push(`ההזמנה נמשכת עד ${dm(d.to)}, אבל במסלול עוזבים את ${shortName(s.name)} ב-${dm(s.to)}.`);
  }
  it.flights.filter(f => f.inside_thailand && f.date).forEach(f => { const s = stops().find(x => nrm(x.name).includes(nrm(f.to)) && x.from && x.from !== f.date && Math.abs(diffD(x.from, f.date)) <= 2); if (s && edgePlan(s.id, f.date, true).err && !stops().some(x => x.from === f.date && nrm(x.name).includes(nrm(f.to)))) w.push(`הטיסה ב-${dm(f.date)}, אבל במסלול מגיעים ל${shortName(s.name)} ב-${dm(s.from)}.`); });
  return w;
}
const askClaude = (j, ji) => `<form class="add ask" data-ask="${ji}"><input class="grow" dir="auto" name="t" data-k="ui|ask|${ji}" placeholder="משהו לא נכון? כותבים ל-Claude" aria-label="תיקון ל-Claude"><button class="btn">לתקן</button></form>`;
function scanHTML(close) {
  const card = (j, ji) => {
    const head = `<div class="jh"><b dir="auto">${esc(j.name)}</b>${j.state === 'saved' ? '<span class="tag ok">נשמר ✓</span>' : ''}</div>`;
    if (j.state === 'up' || j.state === 'read') return `<div class="gbox job">${head}<div class="bar"><i></i></div><p class="lead">${j.state === 'up' ? 'מעלה את הקובץ…' : 'Claude קורא את הקובץ. זה לוקח עד דקה.'}</p><div class="addrow"><button class="btn" data-sact="drop:${ji}">ביטול</button></div></div>`;
    if (j.state === 'err') return `<div class="gbox job">${head}<p>${esc(SCAN_ERR[j.err])}</p><div class="addrow">${local() && /empty|unreadable|busy/.test(j.err) ? askClaude(j, ji) : ''}${/type|empty|too_large|locked|no_claude/.test(j.err) ? '' : `<button class="btn pri" data-sact="retry:${ji}">לנסות שוב</button>`}${j.id && !j.att ? `<button class="btn" data-sact="plain:${ji}">שמירה בלי קריאה</button>` : ''}<button class="btn" data-sact="drop:${ji}">הסרה</button></div></div>`;
    if (j.state === 'saved') return `<div class="gbox job">${head}</div>`;
    return `<div class="gbox job">${head}${j.items.map((it, i) => {
      const d = it.doc, { old, list } = changesOf(it), w = warningsOf(it, old), k = f => `data-k="ui|scan|${ji}|${i}|${f}"`;
      const rows = list.map(c => `<label class="chg"><input type="checkbox" ${k('off.' + c.id)}${it.off[c.id] ? '' : ' checked'}><span><b>${esc(c.title || LABEL[c.field])}</b><br>${c.say ? esc(c.say) : c.now ? `${c.was ? `<s>${esc(c.was)}</s> ← ` : ''}${esc(c.now)}` : c.from != null && c.from !== '' ? `<s>${esc(showV(c.field, c.from))}</s> ← ${esc(showV(c.field, c.to))}` : esc(showV(c.field, c.to))}</span></label>`).join('');
      return `<div class="it">${j.items.length > 1 ? `<label class="chg"><input type="checkbox" ${k('on')}${it.on ? ' checked' : ''}><b>${esc(d.kind)}: ${esc(d.name)}</b></label>` : ''}${it.on ? `
      ${old ? `<p><span class="tag ok">כבר קיים</span> <b dir="auto">${esc(old.name)}</b></p><p class="lead">${rows ? 'אלה השינויים. מה שלא מסומן לא ישתנה.' : 'כל הפרטים כבר מעודכנים.'} ${j.id ? (j.att ? 'הקובץ כבר מצורף להזמנה.' : 'הקובץ יצורף להזמנה.') : ''}</p>${old.by ? '' : `<div class="f"><span>מי שילם, אם כבר שולם</span>${whoPicks(`sc-${ji}-${i}`, d.by, k('by'))}</div>`}` : `
      ${fld('שם', `<input dir="auto" ${k('name')} value="${esc(d.name)}">`)}
      <div class="two">${fld('סוג', `<select ${k('kind')}>${[...new Set([...cfg().docKinds, d.kind])].map(x => `<option${x === d.kind ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`)}${fld('אזור', `<select ${k('stopId')}><option value="">לכל הטיול</option>${stops().map(s => `<option value="${esc(s.id)}"${s.id === d.stopId ? ' selected' : ''}>${esc(shortName(s.name))} · ${dm(s.from)}</option>`).join('')}</select>`)}</div>
      <div class="two">${fld(isStay(d) ? "צ'ק אין" : 'מתאריך', `<input type="date" ${k('from')} value="${esc(d.from)}">`)}${fld(isStay(d) ? "צ'ק אאוט" : 'עד תאריך', `<input type="date" ${k('to')} value="${esc(d.to)}">`)}</div>
      <div class="two"><div class="f"><span>מחיר</span><div class="money"><input type="number" min="0" step="any" inputmode="decimal" ${k('price')} value="${esc(d.price ?? '')}" aria-label="מחיר">${curSel(`ui|scan|${ji}|${i}|cur`, d.cur)}</div></div>${fld('מספר הזמנה', `<input dir="ltr" ${k('code')} value="${esc(d.code)}">`)}</div>
      <div class="f"><span>מי שילם, אם כבר שולם</span>${whoPicks(`sc-${ji}-${i}`, d.by, k('by'))}</div>
      ${d.cancelBy ? fld('ביטול חינם עד', `<input type="datetime-local" ${k('cancelBy')} value="${esc(d.cancelBy)}">`) : ''}
      ${d.addr ? fld('כתובת', `<input dir="auto" ${k('addr')} value="${esc(d.addr)}">`) : ''}
      ${fld('פרטים', `<textarea rows="3" ${k('note')}>${esc(d.note)}</textarea>`)}`}
      ${w.length ? `<div class="warnl"><b>כדאי לבדוק</b>${li(w)}</div>` : ''}
      ${rows ? `<div class="sec">${old ? 'שינויים' : 'יתעדכן גם'}</div>${rows}` : ''}` : ''}</div>`;
    }).join('')}${j.keep ? `<p class="lead">${esc(j.keep)}</p>` : ''}${local() ? askClaude(j, ji) : ''}<div class="addrow"><button class="btn pri" data-sact="save:${ji}">אישור ושמירה</button><button class="btn" data-sact="drop:${ji}">בלי לשמור</button></div></div>`;
  };
  return `<div class="sh"><h3>העלאת הזמנות</h3>${close}</div>${scans.map(card).join('') || '<div class="empty">אין קבצים שמחכים.</div>'}
  ${local() ? `<form class="paste" data-paste><textarea name="t" rows="3" dir="auto" data-k="ui|paste" placeholder="אפשר גם להדביק כאן מייל או הודעה עם פרטי ההזמנה" aria-label="הדבקת טקסט"></textarea><button class="btn">לקרוא את הטקסט</button></form>` : ''}<div class="addrow"><button class="btn" data-act="scan">קובץ נוסף</button></div><p class="lead">הקבצים נשלחים ל-Claude כדי לקרוא אותם. דרכונים ומסמכים רגישים מצרפים ידנית: מסמכים, הוספה, מכבים את "Claude יקרא", ואז "הוספת צילום או PDF".</p>`;
}
function saveScan(j) {
  const f = j.id ? [{ id: j.id, type: j.type, name: j.kept || j.name }] : []; let first = null, made = 0;
  j.items.filter(it => it.on).forEach(it => {
    const { old, list } = changesOf(it), d = it.doc; let id = old?.id;
    if (old) { const add = f.filter(x => !(old.files || []).some(y => y.id === x.id)); if (add.length) setField('docs', old.id, 'files', [...(old.files || []), ...add]); if (d.by && !old.by) { setField('docs', old.id, 'by', d.by); setField('docs', old.id, 'paid', true); } }
    else { const data = { ...d, ...(d.by ? { paid: true } : {}), link: '', files: f, order: Math.max(0, ...S.docs.map(x => x.order ?? 0)) + 1 }; if (data.lat == null) { delete data.lat; delete data.lng; } id = create('docs', data); }
    list.filter(c => !it.off[c.id]).forEach(c => {
      if (c.field === 'new') { create('flights', c.data); return; }
      if (c.run) { c.run(); return; }
      setField(c.col, c.target, c.field, c.to); if (c.field === 'lat') setField('docs', c.target, 'lng', d.lng);
      for (const x in c.also || {}) setField(c.col, c.target, x, c.also[x]);
    });
    first = first || id; made++;
  });
  if (!made) { toast('לא סומן כלום לשמירה'); return; }
  j.state = 'saved'; j.raw = null; render(); toast('נשמר'); burst();
  if (!waiting() && made === 1 && first) openSheet('doc', first); else repaintScan();
}
function scanAct(a) {
  const [what, i] = a.split(':'), j = scans[+i]; if (!j) return;
  if (what === 'retry') runScan(j);
  if (what === 'save') saveScan(j);
  if (what === 'plain') { j.items = [prepare({ kind: cfg().docKinds.at(-1) || 'אחר', name: j.name.replace(/\.\w+$/, '') })]; saveScan(j); }
  if (what === 'drop') { j.gone = true; scans.splice(+i, 1); if (j.id && !j.att) assetsNs?.delete(j.id).catch(() => {}); render(); scans.length ? repaintScan() : j.target && get('docs', j.target) ? openSheet('doc', j.target) : closeSheet(); }
}
document.addEventListener('input', e => {
  const p = e.target.dataset?.k?.split('|'); if (!p || p[1] !== 'scan') return;
  const it = scans[+p[2]]?.items[+p[3]], f = p[4], el = e.target; if (!it) return;
  if (f === 'on') it.on = el.checked; else if (f.startsWith('off.')) it.off[f.slice(4)] = !el.checked;
  else it.doc[f] = el.type === 'number' ? (el.value === '' ? null : +el.value) : el.value;
});
document.addEventListener('change', e => { if (e.target.dataset?.k?.startsWith('ui|scan|') && e.target.matches('select,[type=checkbox],[type=date]')) setTimeout(repaintScan, 0); });
addEventListener('beforeunload', e => { if (waiting() && !local()) e.preventDefault(); });
document.addEventListener('submit', e => {
  const a = e.target.dataset?.ask, p = 'paste' in (e.target.dataset || {}); if (a == null && !p) return;
  e.preventDefault(); const t = e.target.elements.t.value.trim(); if (!t) return;
  if (p) { e.target.elements.t.value = ''; startScan([new File([t], 'טקסט שהודבק.txt', { type: 'text/plain' })]); return; }
  const j = scans[+a]; if (j) { j.hint = t; runScan(j); }
});
['dragover', 'drop'].forEach(t => addEventListener(t, e => { if (!canScan() || !e.dataTransfer?.types.includes('Files')) return; e.preventDefault(); if (t === 'drop' && e.dataTransfer.files.length) startScan([...e.dataTransfer.files]); }));

/* ---------- budget: bookings that have a price count by themselves, everything else is added here ---------- */
let costBy = 'cat', costCur = '', costWho = '', costCat = '';
const BOTH = 'שנינו', payers = () => [...cfg().travelers.filter(p => p !== BOTH), BOTH];
const whoPicks = (name, val, attr = '') => `<div class="picks who" role="radiogroup" aria-label="מי שילם">${payers().map(p => `<label data-key="w-${esc(name)}-${esc(p)}"><input type="radio" name="${esc(name)}" value="${esc(p)}"${p === val ? ' checked' : ''} ${attr}><span>${esc(p)}</span></label>`).join('')}</div>`;
const curNow = () => costCur || (todayLocal() < cfg().start ? 'ILS' : 'THB');
function money() {
  const cats = cfg().costCats, rest = cats[cats.length - 1] || 'אחר', known = c => cats.includes(c) ? c : rest;
  return [...S.docs.filter(d => +d.price).map(d => ({ open: 'doc:' + d.id, name: d.name || d.kind, ils: toIls(d.price, d.cur), txt: cash(d.price, d.cur), thb: d.cur !== 'ILS', cat: known(d.cat || (isStay(d) ? 'לינה' : /טיס/.test(d.kind || '') ? 'טיסות' : /מעבר/.test(d.kind || '') ? 'מעברים' : /כניסה/.test(d.kind || '') ? 'אטרקציות' : rest)), date: d.from || '', stopId: d.stopId, paid: !!d.paid, by: d.by || '', k: 'docs|' + d.id })),
    ...S.costs.filter(x => +x.amount).map(x => ({ open: 'cost:' + x.id, name: x.name || x.cat, ils: toIls(x.amount, x.cur), txt: cash(x.amount, x.cur), thb: x.cur !== 'ILS', cat: known(x.cat), date: x.date || '', stopId: x.date ? nightAt(x.date)?.id : '', paid: x.paid !== false, by: x.by || '', k: 'costs|' + x.id }))];
}
/* who owes whom: what one of us paid is split evenly, what both paid is already even */
function settle(l) {
  const ps = payers().slice(0, -1), bal = Object.fromEntries(ps.map(p => [p, 0])), put = { ...bal, [BOTH]: 0 }, paid = l.filter(x => x.paid), open = paid.filter(x => !(x.by in put)), backs = S.costs.filter(x => +x.back > 0 && x.by in bal && x.to in bal);
  paid.forEach(x => { if (!(x.by in put)) return; put[x.by] += x.ils; if (x.by !== BOTH) { bal[x.by] += x.ils; ps.forEach(p => bal[p] -= x.ils / ps.length); } });
  backs.forEach(x => { bal[x.by] += +x.back; bal[x.to] -= +x.back; });
  const moves = [];
  for (let i = 0; i < 20; i++) { const s = [...ps].sort((a, b) => bal[a] - bal[b]), from = s[0], to = s[s.length - 1], v = Math.min(-bal[from], bal[to]); if (!(v >= .5)) break; moves.push({ from, to, v: Math.round(v * 100) / 100 }); bal[from] += v; bal[to] -= v; }
  return { put, open, backs, moves, any: paid.length > open.length };
}
function oweHTML(l) {
  const { put, open, backs, moves, any } = settle(l); if (!any && !open.length && !backs.length) return '';
  return `<div class="gbox owe" data-key="owe"><h4>מי מחזיר למי</h4>
  ${moves.map(m => `<div class="om" data-key="om-${esc(m.from + m.to)}"><span><small>החזר מ${esc(m.from)} ל${esc(m.to)}</small><strong>${nis(m.v)}</strong></span><button class="btn pri" data-back="${esc(JSON.stringify(m))}">כבר הוחזר</button></div>`).join('') || (any || backs.length ? '<p class="even">אתם מאוזנים, אין מה להחזיר.</p>' : '')}
  ${any ? `<div class="tf">${Object.entries(put).map(([p, v]) => `<span><small>${p === BOTH ? 'שילמתם ביחד' : 'שולם על ידי ' + esc(p)}</small> <b>${nis(v)}</b></span>`).join('')}</div>` : ''}
  ${open.length ? `<p class="lead">${any ? 'עוד לא נכנס לחישוב, כי לא סימנתם מי שילם:' : 'סמנו מי שילם, והחישוב יופיע כאן:'}</p>${open.map(x => `<div class="oq" data-key="oq-${esc(x.k)}"><p><b dir="auto">${esc(x.name)}</b><b>${nis(x.ils)}</b></p>${whoPicks('oq-' + x.k, '', `data-k="${esc(x.k)}|by"`)}</div>`).join('')}` : ''}
  ${backs.length ? `<details class="done" data-key="backs"${openNotes.has('backs') ? ' open' : ''}><summary>החזרים שסימנתם (${backs.length})</summary>${backs.sort((a, b) => String(b.date).localeCompare(String(a.date))).map(x => `<div class="om sm" data-key="bk-${esc(x.id)}"><span>${dm(x.date)} · מ${esc(x.by)} ל${esc(x.to)} · <b>${nis(+x.back)}</b></span><button class="btn sm" data-del="costs:${esc(x.id)}">מחיקה</button></div>`).join('')}</details>` : ''}
  <p class="lead">מה שאחד מכם שילם מתחלק חצי חצי. "שנינו" אומר שכל אחד כבר שילם את חלקו.</p></div>`;
}
function spent() { const l = money(), all = l.reduce((a, x) => a + x.ils, 0), paid = l.reduce((a, x) => a + (x.paid ? x.ils : 0), 0); return { l, all, paid, due: all - paid }; }
const catIcon = c => CATI[c] || ({ 'לינה': MI.bed, 'טיסות': MI.air, 'מעברים': MI.bus })[c] || line('M4 7h16v11H4zM4 11h16');
function budgetHTML() {
  if (!ready()) return '<p class="lead">טוען תקציב…</p>';
  const c = cfg(), { l, all, paid, due } = spent(), goal = +c.budget || 0, left = goal - all, scale = Math.max(goal, all) || 1, t = todayLocal();
  const days = Math.max(1, diffD(t > c.start ? t : c.start, c.end) + 1), pc = x => (x / scale * 100).toFixed(1) + '%';
  let h = `<h2>תקציב</h2><div class="purse"><div class="p2"><span><small>שילמנו עד עכשיו</small><strong>${nis(paid)}</strong></span>${goal ? `<span class="left"><small>${left >= 0 ? 'נשאר מהתקציב' : 'חרגנו ב'}</small><b>${nis(Math.abs(left))}</b></span>` : ''}</div>
  <div class="pbar${left < 0 && goal ? ' over' : ''}" role="img" aria-label="שולם ${nis(paid)}, עוד לתשלום ${nis(due)}"><i style="width:${pc(paid)}"></i><i class="due" style="width:${pc(due)}"></i></div>
  <div class="pkey"><span><i></i>שולם <b>${nis(paid)}</b></span><span><i class="due"></i>הוזמן ועוד לא שולם <b>${nis(due)}</b></span><span>ביחד <b>${nis(all)}</b></span></div>
  <label class="goal"><span>התקציב לכל הטיול, לשניכם</span><span>₪<input type="number" min="0" step="100" inputmode="numeric" data-k="config|main|budget" value="${goal || ''}" placeholder="כמה?"></span></label>
  ${goal && left > 0 && t <= c.end ? `<p>זה ${nis(left / days)} ליום לשניכם, אחרי מה שכבר נסגר.</p>` : ''}</div>
  ${oweHTML(l)}
  <form class="spend" id="addCost"><div class="money"><input type="number" name="a" min="0" step="any" inputmode="decimal" required data-k="ui|addCost|a" placeholder="סכום" aria-label="סכום">${curSel('ui|addCost|cur', curNow())}</div><input name="t" data-k="ui|addCost|t" placeholder="על מה? למשל פאד תאי" aria-label="על מה"><div class="picks" role="radiogroup" aria-label="סוג">${c.costCats.map((x, i) => `<label data-key="pc-${esc(x)}"><input type="radio" name="cat" value="${esc(x)}"${costCat ? (x === costCat ? ' checked' : '') : x === 'אוכל' || (!c.costCats.includes('אוכל') && !i) ? ' checked' : ''}><span>${catIcon(x)}${esc(x)}</span></label>`).join('')}</div><div class="wq"><span>מי שילם?</span>${whoPicks('who', costWho)}</div><button class="btn pri wide">הוספת הוצאה</button></form>`;
  const miss = byOrder(S.docs).filter(d => /מלון|לינה|טיס|מעבר|ביטוח|קבלה/.test(d.kind || '') && !(+d.price));
  if (miss.length) h += `<div class="sec">חסר מחיר <small>לחיצה פותחת את ההזמנה</small></div><div class="chips">${miss.map(d => `<button class="chip" data-open="doc:${esc(d.id)}">${esc(d.name || d.kind)}</button>`).join('')}</div>`;
  if (l.length) {
    const groups = costBy === 'cat' ? c.costCats.map(x => [x, l.filter(y => y.cat === x), catIcon(x)]) : [...stops().map(s => [shortName(s.name) + ' · ' + dm(s.from), l.filter(y => y.stopId === s.id), line('M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11Z')]), ['לכל הטיול', l.filter(y => !get('stops', y.stopId)), line('M4 7h16v11H4zM4 11h16')]];
    const sum = a => a.reduce((x, y) => x + y.ils, 0), rows = groups.map(g => [...g, sum(g[1]), sum(g[1].filter(y => y.paid))]).filter(g => g[3]).sort((a, b) => b[3] - a[3]), top = Math.max(...rows.map(g => g[3]));
    h += `<div class="sec">לאן הולך הכסף</div><div class="seg" role="group" aria-label="חלוקה"><button data-costby="cat" aria-pressed="${costBy === 'cat'}">לפי סוג</button><button data-costby="stop" aria-pressed="${costBy === 'stop'}">לפי מקום</button></div><div class="cbars">${rows.map(([n, , ic, v, p]) => `<div class="cb" data-key="cb-${esc(n)}"><span class="ci">${ic}</span><div><p><span>${esc(n)}</span><b>${nis(v)}</b></p><div class="pbar"><i style="width:${(p / top * 100).toFixed(1)}%"></i><i class="due" style="width:${((v - p) / top * 100).toFixed(1)}%"></i></div></div></div>`).join('')}</div>`;
    h += `<div class="sec">כל ההוצאות <small>${l.length}</small></div><div class="plist">${[...l].sort((a, b) => b.date.localeCompare(a.date)).map(x => `<button class="drow" data-open="${esc(x.open)}"><span class="dic">${catIcon(x.cat).replace('<svg', x.cat in CATI ? '<svg' : '<svg data-f')}</span><span style="flex:1"><b>${esc(x.name)}</b><br><span class="s">${[esc(x.cat), x.date ? dm(x.date) : '', x.by ? 'מי שילם: ' + esc(x.by) : '', x.paid ? '' : 'עוד לא שולם'].filter(Boolean).join(' · ')}</span></span><span class="amt"><b>${nis(x.ils)}</b>${x.thb ? `<small>${x.txt}</small>` : ''}</span></button>`).join('')}</div>`;
  } else h += '<div class="empty">מחירים של מלונות וטיסות נכנסים לכאן לבד מההזמנות. את השאר מוסיפים למעלה.</div>';
  return h + `<p class="lead">לפי שער של ${esc(c.rate)} ₪ לבאט, ${esc(c.usd)} ₪ לדולר ו-${esc(c.eur)} ₪ לאירו. <a href="#prefs">שינוי בהגדרות</a></p>`;
}
function costSheet(x, close) {
  const c = cfg(), k = f => `costs|${esc(x.id)}|${f}`;
  return `<div class="sh"><input class="big" dir="auto" data-k="${k('name')}" value="${esc(x.name)}" placeholder="על מה" aria-label="על מה">${close}</div>
  <div class="f"><span>סכום${+x.amount && x.cur !== 'ILS' ? ` (כ-${nis(toIls(x.amount, x.cur))})` : ''}</span><div class="money"><input type="number" min="0" step="any" inputmode="decimal" data-k="${k('amount')}" value="${esc(x.amount ?? '')}" aria-label="סכום">${curSel(k('cur'), x.cur)}</div></div>
  <div class="two">${fld('סוג', `<select data-k="${k('cat')}">${[...new Set([...c.costCats, x.cat || ''])].filter(Boolean).map(y => `<option${y === x.cat ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select>`)}${fld('תאריך', `<input type="date" data-k="${k('date')}" value="${esc(x.date || '')}">`)}</div>
  <div class="f"><span>מי שילם</span>${whoPicks('by-' + x.id, x.by, `data-k="${k('by')}"`)}</div>
  <div class="two"><label class="f"><span>תשלום</span><span class="chip" style="min-height:44px"><input type="checkbox" data-k="${k('paid')}"${x.paid !== false ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--ok)"> כבר שולם</span></label></div>
  <div class="addrow"><button class="btn pri" data-act="close">סיום</button><button class="btn del" data-act="delCost">מחיקה</button></div>`;
}

/* ---------- settings ---------- */
function listEditor(field, label, items) {
  return `<div class="f"><span>${label}</span><div class="chips">${items.map((x, i) => `<span class="chip">${esc(x)}<button data-lrm="${field}:${i}" aria-label="להסיר את ${esc(x)}">${ICON.x}</button></span>`).join('')}</div><form class="add" data-ladd="${field}"><input class="grow" name="t" data-k="ui|${field}|t" placeholder="להוסיף" aria-label="${label}: להוסיף"><button class="btn">הוספה</button></form></div>`;
}
function settingsHTML() {
  const c = cfg(), k = f => `config|main|${f}`;
  return `<h2>הגדרות</h2><p class="lead">כל מה שכאן משפיע על כל הדפים, אצל שניכם.</p><button class="btn" data-open="look:">נגישות, בהיר או כהה וגודל טקסט</button>
  <div class="box"><p><b>${window.TRIP_TEXT?.shareTitle || ''}</b></p><p>${window.TRIP_TEXT?.share || 'בדף הזה ב-Claude, תחת Share, נכנסים עם חשבון Claude משלו, וכל שינוי של אחד מכם מופיע אצל השני תוך שניות. מי שמקבל רק את הקישור בלי הרשאה יכול רק לצפות.'}</p>${window.TRIP_LOGOUT ? '<button class="btn" data-act="logout">יציאה מהחשבון</button>' : ''}</div>
  <label class="f"><span>שם הטיול</span><input data-k="${k('title')}" value="${esc(c.title)}"></label>
  <div class="two"><label class="f"><span>יום ראשון בטיול</span><input type="date" data-k="${k('start')}" value="${esc(c.start)}"></label><label class="f"><span>יום אחרון</span><input type="date" data-k="${k('end')}" value="${esc(c.end)}"></label></div>
  <label class="f"><span>משקל מותר לטרולי (ק"ג לכל אחד)</span><input type="number" min="1" step="0.5" inputmode="decimal" data-k="${k('kg')}" value="${esc(c.kg)}"></label>
  <label class="f"><span>כמה שקלים שווה באט אחד</span><input type="number" min="0" step="0.0001" inputmode="decimal" data-k="${k('rate')}" value="${esc(c.rate)}"></label>
  <div class="two"><label class="f"><span>כמה שקלים שווה דולר</span><input type="number" min="0" step="0.01" inputmode="decimal" data-k="${k('usd')}" value="${esc(c.usd)}"></label><label class="f"><span>כמה שקלים שווה אירו</span><input type="number" min="0" step="0.01" inputmode="decimal" data-k="${k('eur')}" value="${esc(c.eur)}"></label></div>
  ${listEditor('travelers', 'מטיילים', c.travelers)}
  ${listEditor('taskOwners', 'אפשרויות נוספות ל"של מי" במשימות', c.taskOwners)}
  ${listEditor('costCats', 'סוגי הוצאות בתקציב', c.costCats)}
  ${listEditor('packCats', 'קטגוריות ציוד', c.packCats)}
  ${listEditor('pointKinds', 'סוגי נקודות במפה', c.pointKinds)}
  ${listEditor('modes', 'דרכי מעבר', c.modes)}
  ${listEditor('docKinds', 'סוגי מסמכים', c.docKinds)}
  <p class="lead">צילומים מ-Unsplash: Steven Watson, Johnny Africa, Nat Weerawong, Bharath Mohan, Peter Borter, Laura, Darren Lawrence, Mentozs Sys, Mos Sukjaroenkraisri, Alejandro Cartagena, Mauro Lima, Reiseuhu, Norbert Braun, Stefan Meier, Yoav Aziz, Deepavali Gaind, ulziibayar badamdorj, Jean Carlo Emer, Max Böttinger, Elizabeth Gottwald, Katarzyna Zygnerska, Philipp Potocnik.</p>`;
}

/* ---------- sheet ---------- */
let sheetT = 0;
function openSheet(kind, id) {
  const same = sheet && sheet.kind === kind && sheet.id === id, el = $('#sheet'); clearTimeout(sheetT); const back = kind === 'day' || kind === 'scan' || kind === 'look' ? '' : sheet?.kind === 'day' ? sheet.id : sheet?.back || ''; if (sheet?.kind === 'day' && !same) flush('days', sheet.id); sheet = { kind, id, back };
  el.classList.remove('bye'); $('#scrim').classList.remove('bye'); el.style.transform = ''; el.hidden = false; $('#scrim').hidden = false;
  if (!same) $('#sheetIn').replaceChildren(); paint($('#sheetIn'), sheetFull()); el.scrollTop = 0;
  if (el.contains(document.activeElement)) return;
  if (!behind.some(x => x.inert)) sheetFrom = document.activeElement;
  behind.forEach(x => x.inert = true); el.setAttribute('aria-label', $('#sheetIn h3')?.textContent || 'פרטים'); el.focus({ preventScroll: true }); // the keyboard and a screen reader stay in the open window
}
let sheetFrom = null; const behind = [...document.querySelectorAll('header,main,#tabs,.skip')];
let sheetFull = () => (sheet?.back ? `<button class="backd" data-day="${sheet.back}" data-key="back">חזרה ליום ${DOW[D(sheet.back).getUTCDay()]}, ${dm(sheet.back)}</button>` : '') + sheetHTML();
/* A flight or a booking that was opened and left empty is taken out again, so it does not show up in the calendar as a blank. */
const FILLED = { flight: ['flights', 'code from to dep arr note terminal gate seats'], doc: ['docs', 'name price code note addr phone link cancelBy files'] };
function tidy(x) {
  const [col, f] = FILLED[x?.kind] || [], it = col && get(col, x.id); if (!it || readOnly) return;
  if (f.split(' ').some(k => Array.isArray(it[k]) ? it[k].length : it[k]) || $('#upMsg')?.textContent || scans.some(j => j.target === x.id)) return;
  remove(col, x.id, 'הפריט הריק');
}
function closeSheet() {
  if (!sheet) return; const was = sheet;
  const k = { stop: 'stops', point: 'points', flight: 'flights', day: 'days', doc: 'docs', cost: 'costs' }[sheet.kind]; if (k) flush(k, sheet.id); sheet = null; tidy(was);
  const el = $('#sheet'), sc = $('#scrim'), end = () => { el.hidden = sc.hidden = true; el.classList.remove('bye'); sc.classList.remove('bye'); el.style.transform = ''; };
  behind.forEach(x => x.inert = false); if (sheetFrom?.isConnected) sheetFrom.focus({ preventScroll: true }); sheetFrom = null;
  clearTimeout(sheetT); if (calm()) return end();
  el.classList.add('bye'); sc.classList.add('bye'); sheetT = setTimeout(end, 230);
}
{ const g = $('#sheet .grab'), el = $('#sheet'); let y0 = null, dy = 0;
  g.onpointerdown = e => { y0 = e.clientY; dy = 0; g.setPointerCapture(e.pointerId); el.style.transition = 'none'; };
  g.onpointermove = e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); el.style.transform = `translateY(${dy}px)`; };
  g.onpointerup = g.onpointercancel = () => { if (y0 == null) return; y0 = null; el.style.transition = ''; if (dy > 90) closeSheet(); else el.style.transform = ''; }; }
const fld = (label, inner) => `<label class="f"><span>${label}</span>${inner}</label>`;
/* ---------- one day, in order: everything here is read from the flights, the route and the bookings, so it is always up to date ---------- */
const ROUTE = a => a.filter((x, i) => x && x !== a[i - 1]).map(esc).join(' <i>←</i> ');
const noteTime = (note, what) => new RegExp(`${what}[^\\d\\n]{0,8}(\\d{1,2}:\\d{2})`).exec(String(note || '').replace(/[׳’]/g, "'"))?.[1]?.padStart(5, '0') || '';
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean), para = a => a.length ? `<p class="tn">${a.map(esc).join('<br>')}</p>` : '';
const fileChips = fs => (fs || []).filter(inPage).map(f => `<button class="btn sm" data-view="${esc(f.id)}">${DOCI}${esc(/[a-zא-ת]/i.test(String(f.name || '').replace(/\.\w+$/, '')) ? f.name.replace(/\.\w+$/, '') : isImg(f) ? 'צילום' : 'קובץ')}</button>`).join('');
function dayItems(d) {
  const c = cfg(), out = [], st = stops(), si = st.findIndex(x => x.from && x.to && x.from <= d && d < x.to), here = st[si], add = (t, time, icon, cls, html, top) => out.push({ t, top, html: `<li class="t-${cls}" data-key="${esc(t + cls + out.length)}"><span class="tw"><span class="ti">${icon}</span><span class="tm">${esc(time)}</span></span><div class="tc">${html}</div></li>` });
  const chip = (k, v) => v ? `<span><small>${k}</small> <b dir="auto">${esc(v)}</b></span>` : '', facts = a => a.some(Boolean) ? `<div class="tf">${a.join('')}</div>` : '';
  const fl = flightsOn(d), out0 = d === c.start, last = [];
  /* waking up somewhere and leaving it */
  S.docs.filter(x => isStay(x) && x.to === d && x.from).forEach(x => { const t = noteTime(x.note, "צ'ק אאוט") || ''; add(t || '11:00', t && 'עד ' + t, MI.bed, 'out', `<h4>יציאה מהמלון</h4><p>${esc(x.name)}</p><div class="ta"><button class="btn sm" data-open="doc:${esc(x.id)}">פרטי המלון</button></div>`); });
  /* flights */
  const fly = (f, open, intl, more) => {
    const conn = fl.find(x => intl && x.to === f.from && x.arr && f.dep && x.arr < f.dep), be = f.dep && !conn ? hm(f.dep, intl ? -180 : -120) : '';
    if (conn) { const m = hm(f.dep, -(+conn.arr.slice(0, 2) * 60 + +conn.arr.slice(3))); add(conn.arr, conn.arr, MI.air, 'soft', `<p>קונקשן ב${esc(f.from)}, ${m.replace(/^0/, '')} שעות עד הטיסה הבאה</p>`); }
    else if (be && be < f.dep) add(be, be, line('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'), 'soft', `<p>להיות בשדה התעופה, ${intl ? '3 שעות' : 'שעתיים'} לפני הטיסה</p>`);
    add(f.dep || '12:00', f.dep || '', MI.air, 'fly', `<h4>${esc(f.from)} <i>←</i> ${esc(f.to)}</h4><p>${intl ? '' : 'טיסה פנימית. '}${f.arr ? `נחיתה ב-<b>${esc(f.arr)}</b>` : ''}</p>${facts([chip('טיסה', f.code), chip('חברה', GUIDE.airlines[String(f.code || '').slice(0, 2).toUpperCase()]?.[0]), chip('טרמינל', String(f.terminal || (intl ? GUIDE.airports[f.from]?.term : '') || '').replace(/^טרמינל\s+/, '')), chip('שער', f.gate), chip('מושבים', f.seats)])}${more || ''}<div class="ta"><button class="btn sm" data-open="${open}">שדה התעופה והגעה</button></div>`);
  };
  fl.forEach(f => { fly(f, 'flight:' + esc(f.id), true, para(lines(f.note))); flightDocs(f.code).forEach(x => { const o = last.find(y => y.x === x); if (o) o.codes.push(f.code); else last.push({ x, codes: [f.code], t: f.dep }); last.find(y => y.x === x).t = f.dep; }); });
  arrivalsOn(d).forEach(s => { const lf = legFlight(s, st[st.indexOf(s) - 1]); if (lf?.dep) flightDocs(lf.code).forEach(x => last.push({ x, codes: [lf.code], t: lf.dep })); });
  last.forEach(({ x, codes, t }) => { // what the ticket says about this day, without the lines on the other direction
    const all = S.flights.map(f => nrm(f.code)).filter(Boolean), mine = codes.map(nrm), back = x.to === d && x.from !== d;
    const n = lines(x.note).filter(l => { const q = nrm(l), has = all.filter(z => q.includes(z)); return has.length ? has.some(z => mine.includes(z)) : !(back ? /הלוך/ : /חזור/).test(l) || /הלוך ו?חזור/.test(l); });
    add(t + 'z', '', DOCI, 'doc', `<h4>${esc(x.name)}</h4>${facts([chip('מספר הזמנה', x.code), chip(x.paid ? 'שולם' : 'מחיר', +x.price ? cash(x.price, x.cur) : '')])}${para(n)}<div class="ta">${fileChips(x.files)}<button class="btn sm" data-open="doc:${esc(x.id)}">ההזמנה המלאה</button></div>`, 1);
  });
  /* moving between places */
  arrivalsOn(d).forEach(s => {
    const i = st.indexOf(s), lf = legFlight(s, st[i - 1]), tag = s.booked ? '<span class="tag ok">הוזמן</span>' : '<span class="tag warn">עוד לא הוזמן</span>', how = para(lines(lf && lf.dep ? String(s.how).split(/(?<=\.)\s+/).filter(q => !(q.includes(lf.code) && q.includes(lf.dep))).join('\n') : s.how)); // the code and hours are already shown
    if (lf && lf.dep) { const ds = flightDocs(lf.code); fly(lf, 'stop:' + esc(s.id), false, `${tag}${how}${s.booked && !ds.length ? '<p class="tn">האישור של הטיסה עוד לא הועלה.</p>' : ''}`); }
    else add('13:00', '', modeIcon(s.mode), 'fly', `<h4>${esc(shortName(st[i - 1]?.name))} <i>←</i> ${esc(shortName(s.name))}</h4><p>${esc(s.mode || 'מעבר')} ${tag}</p>${how}<div class="ta"><button class="btn sm" data-open="stop:${esc(s.id)}">פרטי המעבר</button></div>`);
  });
  /* the night */
  const x = stayOn(d), night = flightsOn(addD(d, 1)).find(f => f.dep && f.dep < '06:00' && f.date > c.start);
  if (night) { const be = hm(night.dep, -180), eve = be > night.dep; add(eve ? be : '23:59', eve ? be : '', MI.air, 'fly', `<h4>יוצאים לשדה התעופה</h4><p>הטיסה ל${esc(night.to)} ממריאה ב-<b>${esc(night.dep)}</b>, אחרי חצות${eve ? '. להיות בשדה עד ' + be : ''}.</p>${facts([chip('טיסה', night.code)])}<div class="ta"><button class="btn sm" data-open="flight:${esc(night.id)}">שדה התעופה והגעה</button></div>`); }
  if (x) {
    const nn = diffD(x.from, x.to), k = diffD(x.from, d) + 1, first = k === 1, g = GUIDE.hotels.find(h => h.re.test(x.name || '')), key = `d-${d}-${x.id}`;
    const landed = first && g && (fl.some(f => f.to === g.air) || arrivalsOn(d).some(s => shortName(s.name) === g.air));
    add('24:00', '', MI.bed, 'bed', `<h4>${first ? 'ישנים ב' : 'ממשיכים ב'}${/^[א-ת]/.test(x.name || '') ? '' : '-'}<bdi>${esc(x.name)}</bdi></h4><p>${nn > 1 ? `לילה ${k} מתוך ${nn}` : 'לילה אחד'}${here ? ' ב' + esc(shortName(here.name)) : ''}</p>${addrHTML(x.addr, '', x.lat, x.lng)}
    ${facts([chip('מספר הזמנה', x.code), chip(x.paid ? 'שולם' : 'לתשלום', +x.price ? cash(x.price, x.cur) : ''), chip('ביטול חינם עד', x.cancelBy && x.cancelBy.slice(0, 10) >= d ? cancelTxt(x.cancelBy) : '')])}${para(lines(x.note))}
    <div class="ta">${placed(x) || x.addr ? `<a class="btn sm pri" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placed(x) ? x.lat + ',' + x.lng : x.addr)}">ניווט</a>` : ''}${x.phone ? `<a class="btn sm" href="tel:${esc(String(x.phone).replace(/[^+\d]/g, ''))}"><span dir="ltr">${esc(x.phone)}</span></a>` : ''}${fileChips(x.files)}<button class="btn sm" data-open="doc:${esc(x.id)}">${g ? 'מפה ומה יש בסביבה' : 'כל הפרטים'}</button></div>
    ${landed ? `<button class="more" data-tog="${esc(key)}">איך מגיעים מהשדה למלון</button><div id="${esc(key)}"${openNotes.has(key) ? '' : ' hidden'}>${li(g.go)}</div>` : ''}`);
  } else if (!night && d < c.end) {
    const g = lodging().gaps.find(q => q.from <= d && d < q.to);
    add('24:00', '', MI.bed, 'none', `<h4>עוד אין לינה ללילה הזה</h4>${g ? `<p>${g.name ? esc(g.name) + ', ' : ''}${dm(g.from)} עד ${dm(g.to)}</p>` : ''}<div class="ta"><button class="btn sm pri" data-act="scan">העלאת הזמנה</button>${g ? `<button class="btn sm" data-gap="${esc(g.id)}|${g.from}|${g.to}">הוספה ידנית</button>` : ''}</div>`);
  }
  const list = f => out.map((o, i) => [o, i]).filter(o => f(o[0])).sort((a, b) => a[0].t.localeCompare(b[0].t) || a[1] - b[1]).map(o => o[0].html).join('');
  return { here, si, top: list(o => o.top), html: list(o => !o.top) }; // the ticket first, then the day in order
}
function dayRoute(d) { // the places of the day, in order
  const day = get('days', d); if (day?.place) return [day.place];
  const fl = flightsOn(d), arr = arrivalsOn(d), st = stops(), here = nightAt(d), a = [];
  fl.forEach(f => a.push(f.from, f.to)); arr.forEach(s => a.push(shortName(st[st.indexOf(s) - 1]?.name), shortName(s.name)));
  if (here && !arr.length && a[a.length - 1] !== shortName(here.name)) a.push(shortName(here.name));
  return a;
}
function daySheet(d, close) {
  const c = cfg(), day = get('days', d) || {}, k = f => `days|${d}|${f}`, prev = addD(d, -1) >= c.start, next = addD(d, 1) <= c.end, { here, si, top, html } = dayItems(d), ph = here ? (settled(d, here) ? dayPhoto(d, here, si) : photoOf(here, si)) : '';
  const pts = here ? S.points.filter(p => p.stopId === here.id) : [], n = diffD(c.start, d) + 1, t = todayLocal();
  return `<div class="dh"${bg(ph)}><div><small>יום ${DOW[D(d).getUTCDay()]}, ${dm(d)}${d === t ? ', היום' : ''} · יום ${n} בטיול</small><h3>${ROUTE(dayRoute(d)) || 'עוד לא נקבע'}</h3></div>${close}</div>
  <div class="dnav"><button class="btn sm" data-day="${addD(d, -1)}" ${prev ? '' : 'disabled'}>היום הקודם</button><button class="btn sm" data-day="${addD(d, 1)}" ${next ? '' : 'disabled'}>היום הבא</button></div>
  <ol class="tl">${top}${html}</ol>
  ${fld('ההערות שלנו ליום הזה', `<textarea data-k="${k('note')}" rows="4" placeholder="מה בא לנו לעשות, מה להזמין, קישורים">${esc(day.note || '')}</textarea>`)}
  ${here?.notes ? `<div class="sec">הערות על ${esc(shortName(here.name))}</div>${para(lines(here.notes))}` : ''}
  ${pts.length ? `<div class="sec">נקודות ששמרנו באזור</div><div class="chips">${pts.map(p => `<button class="chip" data-open="point:${esc(p.id)}">${p.done ? '✓ ' : ''}${esc(p.name || 'נקודה')}</button>`).join('')}</div>` : ''}
  ${fld('שינוי המקום שמופיע ליום הזה', `<input data-k="${k('place')}" value="${esc(day.place || '')}" placeholder="${esc(here ? shortName(here.name) + ' (מהמסלול)' : 'מקום')}">`)}`;
}
function lookHTML(close) {
  const v = LOOK.get(), one = (k, x, now, inner, name) => `<button data-lk="${k}:${x}" aria-pressed="${now}"${name ? ` aria-label="${name}"` : ''}>${inner}</button>`;
  const sw = (k, t, d) => `<button class="sw" role="switch" aria-checked="${v[k]}" data-lk="${k}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`;
  return `<div class="sh"><h3>נגישות ותצוגה</h3>${close}</div><p class="lead">נשמר רק במכשיר הזה. אצל השני לא משתנה כלום.</p>
  <h4 class="lh" id="lkT">צבעים</h4><div class="lk" role="group" aria-labelledby="lkT">${[['auto', 'לפי המכשיר'], ['light', 'בהיר'], ['dark', 'כהה']].map(([x, n]) => one('theme', x, v.theme === x, n)).join('')}</div>
  <h4 class="lh" id="lkS">גודל הטקסט</h4><div class="lk four" role="group" aria-labelledby="lkS">${LOOK.SIZES.map((x, i) => one('size', x, v.size === x, `<span style="font-size:${[17, 21, 25, 30][i]}px">א</span>`, ['רגיל', 'גדול', 'גדול יותר', 'הכי גדול'][i])).join('')}</div>
  <div class="sws">${sw('contrast', 'ניגודיות גבוהה', 'צבעים חזקים וקווים ברורים')}${sw('still', 'בלי אנימציות', LOOK.byDevice() ? 'דלוק כי המכשיר ביקש. אפשר לכבות כאן' : 'שום דבר לא זז לבד')}${sw('links', 'הדגשת קישורים וכפתורים', 'קו מתחת לכל מה שאפשר ללחוץ עליו')}${sw('plain', 'גופן פשוט ומרווח', 'אותיות ישרות ויותר רווח בין השורות')}</div>
  <div class="addrow"><button class="btn pri" data-act="close">סיום</button><button class="btn" data-act="lookReset">איפוס</button></div>`;
}
function sheetHTML() {
  if (!sheet) return '';
  const c = cfg(), close = `<button class="ib" data-act="close" aria-label="סגירה">${ICON.x}</button>`;
  if (sheet.kind === 'look') return lookHTML(close);
  if (sheet.kind === 'day') {
    return daySheet(sheet.id, close);
  }
  if (sheet.kind === 'stop') {
    const s = get('stops', sheet.id); if (!s) return `<div class="sh"><h3>העצירה נמחקה</h3>${close}</div>`;
    const st = stops(), i = st.findIndex(x => x.id === s.id), k = f => `stops|${esc(s.id)}|${f}`, n = s.from && s.to ? diffD(s.from, s.to) : null;
    const links = s.links || [], pts = S.points.filter(p => p.stopId === s.id);
    return `<div class="sh"><input class="big" data-k="${k('name')}" value="${esc(s.name)}" placeholder="שם העצירה" aria-label="שם העצירה">${close}</div>
    ${s.shifted ? `<div class="box warnbox"><p>הזזתי את התאריכים כאן כדי שיתאימו לטיסות החדשות. אם זה נראה לך נכון, אפשר לסמן כבדוק.</p><button class="btn" data-act="okShift">נראה לי נכון</button></div>` : ''}
    <div class="two">${fld('מגיעים', `<input type="date" data-k="${k('from')}" value="${esc(s.from || '')}">`)}${fld('עוזבים', `<input type="date" data-k="${k('to')}" value="${esc(s.to || '')}">`)}</div>
    ${n != null ? `<div class="nrow"><span>כמה זמן כאן</span>${stepper(s)}</div>` : ''}
    <div class="sec">${i === 0 ? 'איך מגיעים לכאן' : `איך מגיעים מ${esc(shortName(st[i - 1]?.name))}`}</div>
    <div class="two">${fld('דרך', `<select data-k="${k('mode')}"><option value="">לבחור</option>${[...new Set([...c.modes, s.mode || ''])].filter(Boolean).map(m => `<option${m === s.mode ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select>`)}<label class="f"><span>הזמנה</span><span class="chip" style="min-height:44px"><input type="checkbox" data-k="${k('booked')}"${s.booked ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--ok)"> כבר הוזמן</span></label></div>
    ${fld('פרטי המעבר', `<textarea data-k="${k('how')}" rows="3" placeholder="מספר טיסה, שעות, איפה קונים כרטיס, כמה זמן">${esc(s.how || '')}</textarea>`)}
    ${(lf => lf ? flightGuide(lf, k) : '')(legFlight(s, st[i - 1]))}
    ${fld('הערות על האזור', `<textarea data-k="${k('notes')}" rows="5" placeholder="המלצות, איפה ישנים, דברים לזכור">${esc(s.notes || '')}</textarea>`)}
    ${(a => a ? `<button class="more" data-tog="tips-${esc(s.id)}">מה לעשות כאן, ${GUIDE.areas[a].see.length} המלצות</button><div id="tips-${esc(s.id)}"${openNotes.has('tips-' + s.id) ? '' : ' hidden'}>${tipList(a)}</div>` : '')(areaOf(s))}
    <div class="sec">מסמכים והזמנות <small>${S.docs.filter(d => d.stopId === s.id).length}</small></div>
    <div class="plist">${byOrder(S.docs.filter(d => d.stopId === s.id)).map(docRow).join('')}</div>
    <button class="btn" data-newdoc="${esc(s.id)}">מסמך חדש ל${esc(shortName(s.name))}</button>
    <div class="sec">קישורים <small>${links.length}</small></div>
    ${links.map((l, j) => { const u = safeUrl(l.u); return `<div class="lk"><input data-k="${k('links.' + j + '.t')}" value="${esc(l.t)}" placeholder="שם" aria-label="שם הקישור"><input dir="ltr" inputmode="url" data-k="${k('links.' + j + '.u')}" value="${esc(l.u)}" placeholder="https://" aria-label="כתובת"> ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">פתיחה</a>` : ''}<button class="ib" data-lkdel="${j}" aria-label="מחיקת קישור">${ICON.trash}</button></div>`; }).join('')}
    <button class="btn" data-act="addLink">קישור חדש</button>
    <div class="sec">נקודות באזור <small>${pts.length}</small></div>
    <div class="chips">${pts.map(p => `<button class="chip" data-open="point:${esc(p.id)}">${p.done ? '✓ ' : ''}${esc(p.name || 'נקודה')} · ${esc(p.kind || '')}</button>`).join('')}</div>
    <div class="addrow"><button class="btn" data-act="pointHere">נקודה חדשה באזור</button></div>
    <div class="sec">מיקום במפה</div>
    <div class="addrow"><button class="btn" data-act="moveStop">${typeof s.lat === 'number' ? 'לשנות במפה' : 'לבחור במפה'}</button><select class="btn" data-preset aria-label="מקום מהרשימה"><option value="">או מקום מהרשימה</option>${PRESETS.map((p, j) => `<option value="${j}">${esc(p[0])}</option>`).join('')}</select></div>
    <div class="sec">סדר</div>
    <div class="addrow"><button class="btn" data-act="up" ${i <= 0 ? 'disabled' : ''}>מוקדם יותר</button><button class="btn" data-act="down" ${i >= st.length - 1 ? 'disabled' : ''}>מאוחר יותר</button><button class="btn" data-act="addAfter">עצירה חדשה אחרי זו</button><button class="btn del" data-act="delStop">מחיקת העצירה</button></div>`;
  }
  if (sheet.kind === 'point') {
    const p = get('points', sheet.id); if (!p) return `<div class="sh"><h3>הנקודה נמחקה</h3>${close}</div>`;
    const k = f => `points|${esc(p.id)}|${f}`, u = safeUrl(p.link);
    return `<div class="sh"><input class="big" data-k="${k('name')}" value="${esc(p.name)}" placeholder="שם הנקודה" aria-label="שם הנקודה">${close}</div>
    <div class="two">${fld('סוג', `<select data-k="${k('kind')}">${[...new Set([...c.pointKinds, p.kind || ''])].filter(Boolean).map(x => `<option${x === p.kind ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`)}${fld('אזור', `<select data-k="${k('stopId')}"><option value="">בלי אזור</option>${stops().map(s => `<option value="${esc(s.id)}"${s.id === p.stopId ? ' selected' : ''}>${esc(shortName(s.name))}</option>`).join('')}</select>`)}</div>
    ${addrHTML(p.addr, p.name, p.lat, p.lng, { full: true })}
    ${fld('כתובת, אם רוצים לדייק', `<input dir="auto" data-k="${k('addr')}" value="${esc(p.addr || '')}" placeholder="${esc(GUIDE.addr[p.name] || '')}">`)}
    ${fld('הערות', `<textarea data-k="${k('note')}" rows="4" placeholder="שעות, מחיר, למה בא לנו">${esc(p.note || '')}</textarea>`)}
    ${fld('קישור', `<input dir="ltr" inputmode="url" data-k="${k('link')}" value="${esc(p.link || '')}" placeholder="https://">`)}${u ? `<p><a href="${esc(u)}" target="_blank" rel="noopener">פתיחת הקישור</a></p>` : ''}
    <label class="chip" style="min-height:44px;margin:8px 0"><input type="checkbox" data-k="${k('done')}"${p.done ? ' checked' : ''} style="width:22px;height:22px;accent-color:var(--ok)"> עשינו את זה</label>
    <div class="addrow"><button class="btn" data-act="movePoint">להזיז במפה</button><button class="btn del" data-act="delPoint">מחיקה</button></div>`;
  }
  if (sheet.kind === 'scan') return scanHTML(close);
  if (sheet.kind === 'cost') { const x = get('costs', sheet.id); return x ? costSheet(x, close) : `<div class="sh"><h3>ההוצאה נמחקה</h3>${close}</div>`; }
  if (sheet.kind === 'doc') {
    const d = get('docs', sheet.id); if (!d) return `<div class="sh"><h3>המסמך נמחק</h3>${close}</div>`;
    return docSheet(d, close);
  }
  if (sheet.kind === 'flight') {
    const f = get('flights', sheet.id); if (!f) return `<div class="sh"><h3>הטיסה נמחקה</h3>${close}</div>`;
    const k = x => `flights|${esc(f.id)}|${x}`;
    return `<div class="sh"><h3>${esc(f.from || '')} ← ${esc(f.to || '')}</h3>${close}</div>
    ${flightGuide({ ...f, intl: true }, k)}
    <div class="sec">עריכת הטיסה</div>
    <div class="two">${fld('מספר טיסה', `<input dir="ltr" data-k="${k('code')}" value="${esc(f.code)}">`)}${fld('תאריך', `<input type="date" data-k="${k('date')}" value="${esc(f.date)}">`)}</div>
    <div class="two">${fld('מ', `<input data-k="${k('from')}" value="${esc(f.from)}">`)}${fld('ל', `<input data-k="${k('to')}" value="${esc(f.to)}">`)}</div>
    <div class="two">${fld('המראה', `<input dir="ltr" data-k="${k('dep')}" value="${esc(f.dep)}" placeholder="06:20">`)}${fld('נחיתה', `<input dir="ltr" data-k="${k('arr')}" value="${esc(f.arr)}" placeholder="11:15">`)}</div>
    ${fld('הערה', `<input data-k="${k('note')}" value="${esc(f.note || '')}">`)}
    <div class="addrow"><button class="btn del" data-act="delFlight">מחיקת הטיסה</button></div>`;
  }
  return '';
}

/* ---------- events ---------- */
document.addEventListener('input', e => {
  const el = e.target.closest('[data-k]'); if (!el) return;
  const [col, id, field] = el.dataset.k.split('|');
  if (col === 'ui') return;
  let v = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? null : +el.value) : el.value;
  const text = (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/checkbox|date|number/.test(el.type)));
  if (col === 'config') { if (text || el.type === 'number') { if (!get('config', 'main')) create('config', { ...cfg() }, 'main'); setField('config', 'main', field, v, 700); if (/^(rate|usd|eur)$/.test(field) && v) setField('config', 'main', 'ratesAt', todayLocal(), 700); } else setCfg(field, v); return; }
  if (col === 'stops' && /^(from|to)$/.test(field)) setField(col, id, 'shifted', false, 700);
  setField(col, id, field, v, text || el.type === 'number' ? 700 : 0);
  if (field === 'by' && v && /^(docs|costs)$/.test(col)) setField(col, id, 'paid', true, 700); // someone paid, so it is paid
});
document.addEventListener('toggle', e => { if (e.target.dataset?.key === 'backs') openNotes[e.target.open ? 'add' : 'delete']('backs'); }, true);
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset?.k?.startsWith('ui|att|')) readAtt[el.dataset.k.slice(7)] = el.checked;
  if (el.dataset?.k === 'ui|addCost|cur') costCur = el.value;
  if (el.form?.id === 'addCost') { if (el.name === 'cat') costCat = el.value; if (el.name === 'who') costWho = el.value; }
  if (el.checked && /\|(done|booked|packed)$/.test(el.dataset?.k || '')) burst(el);
  if (el.dataset && el.dataset.k && !el.dataset.k.startsWith('ui|')) { const [col, id] = el.dataset.k.split('|'); flush(col, id); render(); }
  if (el.matches('[data-preset]') && el.value !== '' && sheet?.kind === 'stop') {
    const p = PRESETS[+el.value], s = get('stops', sheet.id);
    setField('stops', s.id, 'lat', p[1]); setField('stops', s.id, 'lng', p[2]); if (!s.name) setField('stops', s.id, 'name', p[0]);
  }
});
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-open],[data-day],[data-tog],[data-ptab],[data-newdoc],[data-view]'); if (!t) return;
  if (t.dataset.fly) { const s = get('stops', t.dataset.fly); if (placed(s)) zoomStop(s); else openSheet('stop', t.dataset.fly); return; }
  if (t.dataset.gap) { const [sid, from, to] = t.dataset.gap.split('|'), o = Math.max(0, ...S.docs.map(d => d.order ?? 0)) + 1; const id = create('docs', { name: '', stopId: sid, kind: cfg().docKinds.find(k => isStay({ kind: k })) || 'מלון', from, to, note: '', link: '', files: [], order: o }); if (id) openSheet('doc', id); return; }
  if (t.dataset.open) { const [kind, id] = t.dataset.open.split(':'); openSheet(kind, id); return; }
  if (t.dataset.day) { const d = t.dataset.day, c = cfg(); if (d >= c.start && d <= c.end) { if (sheet?.kind === 'day') flush('days', sheet.id); openSheet('day', d); } return; }
  if (t.dataset.newdoc != null) { const o = Math.max(0, ...S.docs.map(d => d.order ?? 0)) + 1; const id = create('docs', { name: '', stopId: t.dataset.newdoc, kind: cfg().docKinds[0], note: '', link: '', files: [], order: o }); if (id) openSheet('doc', id); return; }
  if (t.dataset.sact) { scanAct(t.dataset.sact); return; }
  if (t.dataset.cdel) { remove('cards', t.dataset.cdel, 'הגלויה'); return; }
  if (t.dataset.act === 'cardAdd') { $('#cardIn').click(); return; }
  if (t.dataset.act === 'cardCam') { $('#camIn').click(); return; }
  if (t.dataset.tip) { tipSel = t.dataset.tip; render(); return; }
  if (t.dataset.copy) { copyText(t.dataset.copy); return; }
  if (t.dataset.street) { const [la, ln] = t.dataset.street.split(',').map(Number); closeSheet(); go('map'); setTimeout(() => window.TripMap?.close([ln, la]), 60); return; }
  if (t.id === 'spotX') { showSpot(null); return; }
  if (t.id === 'spotAdd') { addSpot(); return; }
  if (t.dataset.tipadd) { const [k, i] = t.dataset.tipadd.split('|'), x = GUIDE.areas[k].see[+i], s = (sheet?.kind === 'stop' && get('stops', sheet.id)) || stops().find(q => areaOf(q) === k); if (create('points', { name: x[0], kind: x[4], stopId: s?.id || '', lat: x[1], lng: x[2], note: x[3], link: '', done: false })) toast('נוסף למפה'); return; }
  if (t.dataset.near != null && sheet?.kind === 'doc') { const d = get('docs', sheet.id), x = GUIDE.hotels.find(h => h.re.test(d?.name || ''))?.see[+t.dataset.near]; if (x) { create('points', { name: x[0], kind: x[4], stopId: d.stopId, lat: x[1], lng: x[2], note: x[3], link: '', done: false }); toast('נוסף למפה'); } return; }
  if (t.dataset.view) { openFile(t.dataset.view); return; }
  if (t.dataset.frm != null && sheet?.kind === 'doc') {
    const d = get('docs', sheet.id), fl = [...(d.files || [])], [gone] = fl.splice(+t.dataset.frm, 1), did = d.id;
    setField('docs', did, 'files', fl);
    const kill = setTimeout(() => { if (!S.docs.some(x => (x.files || []).some(f => f.id === gone.id))) assetsNs?.delete(gone.id).catch(() => {}); }, 8000);
    toast('הקובץ הוסר', () => { clearTimeout(kill); const x = get('docs', did); if (x) setField('docs', did, 'files', [...(x.files || []), gone]); });
    return;
  }
  if (t.dataset.n) { const i = t.dataset.n.lastIndexOf('|'); applyNights(t.dataset.n.slice(0, i), +t.dataset.n.slice(i + 1)); return; }
  if (t.dataset.goto) { tlSel = t.dataset.goto; render(); return; }
  if (t.dataset.tmap != null) { const id = t.dataset.tmap; go('map'); if (!window.TripMap) return; if (!id) { window.TripMap.stop(); playTrip(); return; } const x = tourModel().items.find(x => x.key === 's:' + id); if (x) { noCard = false; seekTrip(x.u0 + (x.u1 - x.u0) * .5); } return; }
  if (t.dataset.back) { const m = JSON.parse(t.dataset.back), id = create('costs', { name: 'החזר', back: m.v, by: m.from, to: m.to, date: todayLocal() }); if (id) { burst(t); toast(`סומן החזר של ${nis(m.v)} מ${m.from} ל${m.to}`, () => remove('costs', id, 'ההחזר')); } return; }
  if (t.dataset.costby) { costBy = t.dataset.costby; render(); return; }
  if (t.dataset.ptab) { packTab = t.dataset.ptab; try { localStorage.setItem('thai-pack-tab', packTab); } catch (x) {} render(); return; }
  if (t.dataset.tog) { const n = document.getElementById(t.dataset.tog); if (n) { n.hidden = !n.hidden; n.hidden ? openNotes.delete(t.dataset.tog) : (openNotes.add(t.dataset.tog), n.querySelector('textarea')?.focus()); if (t.dataset.tog.startsWith('x-')) render(); } return; }
  if (t.dataset.del) { const [col, id] = t.dataset.del.split(':'); remove(col, id, col === 'tasks' ? 'המשימה' : 'הפריט'); return; }
  if (t.dataset.lrm) { const [f, i] = t.dataset.lrm.split(':'); const arr = [...cfg()[f]]; arr.splice(+i, 1); setCfg(f, arr); return; }
  if (t.dataset.lkdel != null && sheet) { const s = get('stops', sheet.id); const l = [...(s.links || [])]; l.splice(+t.dataset.lkdel, 1); setField('stops', s.id, 'links', l); return; }
  if (t.dataset.lk) { const [k, x] = t.dataset.lk.split(':'); LOOK.set({ [k]: k === 'theme' ? x : k === 'size' ? +x : !LOOK.get()[k] }); render(); return; }
  const act = t.dataset.act; if (!act) return;
  if (act === 'free') { lookAround(); return; }
  if (act === 'theme') { LOOK.set({ theme: LOOK.dark() ? 'light' : 'dark' }); render(); return; }
  if (act === 'lookReset') { LOOK.reset(); render(); return; }
  if (act === 'skip') { $('main').focus(); return; }
  const s = sheet && get(sheet.kind === 'stop' ? 'stops' : 'points', sheet.id);
  const st = stops();
  if (act === 'close') closeSheet();
  if (act === 'logout' && window.TRIP_LOGOUT) window.TRIP_LOGOUT();
  if (act === 'addStop' || act === 'addAfter') {
    if (readOnly) return;
    let order, from = '', lat, lng;
    if (act === 'addAfter' && s) { const i = st.findIndex(x => x.id === s.id); order = st[i + 1] ? ((s.order ?? i) + (st[i + 1].order ?? i + 1)) / 2 : (s.order ?? i) + 1; from = s.to || ''; }
    else { const last = st[st.length - 1]; order = last ? (last.order ?? st.length) + 1 : 1; from = last?.to || cfg().start; }
    const id = create('stops', { name: '', order, from, to: from ? addD(from, 2) : '', mode: '', how: '', booked: false, notes: '', links: [], shifted: false });
    if (id) openSheet('stop', id);
  }
  if (act === 'fxStop') { fxStop = !fxStop; render(); return; }
  if (act === 'fxNew') { fxNew(); return; }
  if (act === 'addFlight') { const id = create('flights', { code: '', date: cfg().start, from: '', to: '', dep: '', arr: '', note: '' }); if (id) openSheet('flight', id); }
  if (act === 'okShift' && s) setField('stops', s.id, 'shifted', false);
  if ((act === 'up' || act === 'down') && s) {
    const i = st.findIndex(x => x.id === s.id), j = act === 'up' ? i - 1 : i + 1; if (!st[j]) return;
    const oi = s.order ?? i, oj = st[j].order ?? j; setField('stops', s.id, 'order', oj === oi ? oj + (act === 'up' ? -.5 : .5) : oj); setField('stops', st[j].id, 'order', oi);
  }
  if (act === 'addLink' && s) { setField('stops', s.id, 'links', [...(s.links || []), { t: '', u: '' }]); }
  if (act === 'pointHere' && s) startPick({ type: 'newpoint', stopId: s.id }, `הקישו על המפה ליד ${shortName(s.name)} כדי להוסיף נקודה`);
  if (act === 'moveStop' && s) startPick({ type: 'stop', id: s.id }, 'הקישו על המפה במקום של העצירה');
  if (act === 'movePoint' && s) startPick({ type: 'point', id: s.id }, 'הקישו על המפה במקום החדש');
  if (act === 'placeDoc' && sheet) startPick({ type: 'doc', id: sheet.id }, 'הקישו על המפה במקום המדויק');
  if (act === 'delStop' && s) { closeSheet(); remove('stops', s.id, 'העצירה'); }
  if (act === 'delPoint' && s) { closeSheet(); remove('points', s.id, 'הנקודה'); }
  if (act === 'scan') { const fi = $('#scanIn'); fi.value = ''; fi.click(); }
  if (act === 'scanOpen') openSheet('scan', '');
  if (act === 'readFiles' && sheet?.kind === 'doc') { const d = get('docs', sheet.id); if (d) readInto(d.id, (d.files || []).map(f => ({ ...f }))); return; }
  if (act === 'upload' && sheet?.kind === 'doc') { const fi = $('#fileIn'); fi.value = ''; fi.click(); }
  if (act === 'delDoc' && sheet) { const id = sheet.id; closeSheet(); remove('docs', id, 'המסמך'); }
  if (act === 'delCost' && sheet) { const id = sheet.id; closeSheet(); remove('costs', id, 'ההוצאה'); }
  if (act === 'delFlight' && sheet) { const id = sheet.id; closeSheet(); remove('flights', id, 'הטיסה'); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, el = f.elements, v = (el.t?.value || '').trim();
  if (f.id === 'addCost') {
    const a = +el.a.value; if (!(a > 0)) return; const t = todayLocal(), c = cfg(), cur = f.querySelector('.cur').value, cat = el.cat.value, who = f.querySelector('[name=who]:checked')?.value;
    if (!who) { toast('חסר רק מי שילם'); const q = f.querySelector('.wq'); q.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); if (!calm()) q.animate?.([0, -7, 7, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 380); return; }
    if (create('costs', { name: v, amount: a, cur, cat, date: t, by: who, paid: true })) { costCat = ''; el.a.value = ''; el.t.value = ''; document.activeElement?.blur(); toast(`נוסף: ${cash(a, cur)} ל${cat}. מי שילם: ${who}`); }
    return;
  }
  if (!v) return;
  if (f.id === 'addDoc') { const o = Math.max(0, ...S.docs.map(d => d.order ?? 0)) + 1; const id = create('docs', { name: v, stopId: el.stop.value, kind: cfg().docKinds[0], note: '', link: '', files: [], order: o }); if (id) openSheet('doc', id); }
  if (f.id === 'addTask') { const o = Math.max(0, ...S.tasks.map(t => t.order ?? 0)) + 1; create('tasks', { text: v, done: false, owner: cfg().taskOwners[0] || '', due: '', note: '', order: o }); }
  if (f.id === 'addPack') { const o = Math.max(0, ...S.pack.map(t => t.order ?? 0)) + 1, who = f.dataset.who, buy = who === 'buy'; create('pack', { name: v, cat: buy ? '' : el.cat.value, owner: buy ? 'משותף' : who, where: buy ? 'buy' : 'bag', qty: 1, grams: null, packed: false, order: o }); }
  if (f.dataset.ladd) { const k = f.dataset.ladd, arr = [...cfg()[k]]; if (!arr.includes(v)) arr.push(v); setCfg(k, arr); }
  const key = el.t?.dataset.k; f.reset(); setTimeout(() => { const n = key && document.querySelector(`[data-k="${CSS.escape(key)}"]`); if (n) { n.value = ''; n.focus(); } }, 60);
});
document.addEventListener('toggle', e => { if (e.target.id === 'doneBox') openDone = e.target.open; }, true);
$('#scrim').onclick = closeSheet;
$('#fileIn').onchange = e => { const fs = [...e.target.files]; if (fs.length && sheet?.kind === 'doc' && assetsNs) uploadFiles(fs, sheet.id); };
$('#scanIn').onchange = e => { const fs = [...e.target.files]; if (fs.length && canScan()) startScan(fs); };
$('#cardIn').onchange = $('#camIn').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length && assetsNs) addCards(fs); };
$('#viewerX').onclick = closeFile; $('#viewerSave').onclick = saveFile;
$('#viewerIn').onclick = () => zoomTo(shown.zoom * 1.5); $('#viewerOut').onclick = () => zoomTo(shown.zoom / 1.5);
$('#viewerBody').ondblclick = () => zoomTo(shown.zoom > 1 ? 1 : 2.25);
addEventListener('resize', () => { if (shown?.pdf) $('#viewerBody').querySelectorAll('div.vpage').forEach(p => p.near && drawPage(shown, p)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#viewer').hidden) $('#viewerX').click(); else if (sheet) closeSheet(); else if (pick) endPick(); } });
$('#addPoint').onclick = () => startPick({ type: 'newpoint' }, 'הקישו על המפה כדי להוסיף נקודה');
$('#tlR').oninput = e => seekTrip(+e.target.value);
$('#tlR').onkeydown = e => { const d = { ArrowLeft: 1, ArrowUp: 1, PageUp: 1, ArrowRight: -1, ArrowDown: -1, PageDown: -1 }[e.key]; if (!d) return; e.preventDefault(); seekTrip((tour?.u ?? 0) + d); };
$('#fitMap').onclick = () => { document.querySelectorAll('.sc.on').forEach(x => x.classList.remove('on')); window.TripMap?.fit(); }; $('#freeMap').onclick = lookAround;
$('#playTrip').onclick = playTrip;
$('#baseMap').onclick = () => { const T = window.TripMap; if (!T) return; T.setBase(T.base === 'sat' ? 'streets' : 'sat'); };
$('#zIn').onclick = () => window.TripMap?.step(1); $('#zOut').onclick = () => window.TripMap?.step(-1);
$('#pickCancel').onclick = endPick;
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(pendVals).forEach(k => { const [c, i] = k.split('/'); flush(c, i); }); });

/* ---------- routing ---------- */
const VIEWS = ['home', 'map', 'calendar', 'budget', 'tasks', 'packing', 'docs', 'prefs', 'cards'];
function go(v) { if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); show(); }
function show() {
  const h = location.hash.slice(1), was = VIEWS.indexOf(view); view = VIEWS.includes(h) ? h : 'home'; document.body.style.setProperty('--dx', (VIEWS.indexOf(view) >= was ? -26 : 26) + 'px'); if (view !== 'map') window.TripMap?.stop();
  VIEWS.forEach(v => $('#v-' + v).hidden = v !== view);
  $('#tabs').style.setProperty('--t', [...document.querySelectorAll('#tabs a')].findIndex(a => a.dataset.v === view));
  document.querySelectorAll('#tabs a').forEach(a => a.dataset.v === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  doRender(); window.scrollTo(0, 0); if (view === 'budget') countUp($('.purse strong'));
}
addEventListener('hashchange', show);
addEventListener('load', () => setTimeout(() => scrollTo(0, 0), 0)); // the tab names are also element ids, so the browser jumps to them
addEventListener('trip-rerender', render);
if (window.TRIP_STANDALONE && navigator.geolocation) {
  const b = $('#locate'); if (b) { b.hidden = false;
    b.onclick = () => navigator.geolocation.getCurrentPosition(p => { const me = [p.coords.longitude, p.coords.latitude]; window.TripMap?.me(me); }, () => toast('לא הצלחתי לקבל את המיקום. צריך לאשר גישה למיקום בדפדפן.'), { enableHighAccuracy: true, timeout: 15000 }); }
}

/* ---------- data ---------- */
function startLocal() {
  mode = 'local';
  try { const d = JSON.parse(localStorage.getItem(LS) || 'null'); if (d) COLS.forEach(c => S[c] = Array.isArray(d[c]) ? d[c] : []); } catch (e) {}
  banner(window.TRIP_TEXT?.local || 'השינויים נשמרים כרגע רק במכשיר הזה. כדי לשתף, צריך לפתוח את הדף מתוך Claude כשאתם מחוברים.');
  render();
}
function startDb() {
  mode = 'db';
  const tm = setTimeout(() => { if (!ready()) banner('לא מצליח להגיע לנתונים כרגע. הם יופיעו כשהחיבור יחזור.'); }, 10000);
  COLS.forEach(c => db.collection(c).onSnapshot(snap => {
    S[c] = snap.docs.map(d => ({ ...d.data(), id: d.id }));
    for (const k in pendVals) { const [cc, id] = k.split('/'); if (cc !== c) continue; const it = get(c, id); if (it) Object.assign(it, pendVals[k]); }
    loaded[c] = true; if (!snap.metadata.fromCache) fresh[c] = true;
    if (COLS.every(x => fresh[x])) { clearTimeout(tm); if (!readOnly) banner(''); }
    render();
  }, err => { clearTimeout(tm); loaded[c] = true; if (err?.code === 'revoked') banner('החיבור לנתונים נותק. אפשר לרענן את הדף.'); render(); }));
  render();
}
/* ---------- the family site: the same app, to look at only ---------- */
readOnly = true;
VIEWS.splice(0, VIEWS.length, 'home', 'map', 'calendar', 'cards');
const FAM = window.TRIP_FAMILY, HOUR = 36e5, ZONE = { 'תל אביב': 2, 'אבו דאבי': 4 }, off = c => ZONE[c] ?? 7; // the trip is all in winter time
const utc = (d, t, c) => Date.parse(`${d}T${t.padStart(5, '0')}:00Z`) - off(c) * HOUR, clockAt = h => new Date(Date.now() + h * HOUR).toISOString().slice(11, 16);
const two = () => cfg().travelers.map(esc).join(' ו'), cards = () => [...S.cards].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0));
const face = s => s ? esc(shortName(s.name)) : '', dayName = d => `יום ${DOW[D(d).getUTCDay()]}, ${dm(d)}`;
function allFlights() {
  const l = flightsSorted().filter(f => f.dep && f.arr).map(f => ({ f })), st = stops();
  st.forEach((s, i) => { const f = i && legFlight(s, st[i - 1]); if (f?.dep && f.arr) l.push({ f }); });
  l.forEach(x => { x.a = utc(x.f.date, x.f.dep, x.f.from); x.b = utc(x.f.date, x.f.arr, x.f.to); while (x.b <= x.a) x.b += 24 * HOUR; });
  return l.sort((x, y) => x.a - y.a);
}
/* Where they are at this moment, by the plan. */
function whereNow() {
  const now = Date.now(), fl = allFlights(), st = stops(), first = fl[0], last = fl[fl.length - 1], ilTime = t => new Date(t + 2 * HOUR).toISOString().slice(11, 16);
  if (first && now < first.a) return { k: 'before', icon: MI.air, t: first.a - now < 20 * HOUR ? 'מתארגנים לטיסה!' : 'עוד בבית, סופרים ימים', b: `ממריאים ב${dayName(first.f.date)} ב-${first.f.dep}` };
  const up = fl.find(x => x.a <= now && now < x.b); if (up) return { k: 'fly', icon: MI.air, t: `באוויר, בדרך ל${esc(up.f.to)}`, b: `המריאו מ${esc(up.f.from)}. נחיתה ב-${ilTime(up.b)} שעון ישראל` };
  if (last && now >= last.b && last.f.to === 'תל אביב') return { k: 'home', icon: MI.bed, t: 'חזרו הביתה!', b: 'תודה שטיילתם איתנו מרחוק' };
  const i = fl.findIndex(x => x.a > now), nx = fl[i], pv = fl[i - 1]; if (nx && pv && pv.f.to === nx.f.from && nx.a - pv.b < 12 * HOUR && ZONE[nx.f.from]) return { k: 'conn', icon: MI.air, t: `בקונקשן ב${esc(nx.f.from)}`, b: `ממשיכים ל${esc(nx.f.to)} ב-${ilTime(nx.a)} שעון ישראל` };
  const td = new Date(now + 7 * HOUR).toISOString().slice(0, 10), hr = +clockAt(7).slice(0, 2); let j = st.findIndex(s => s.from <= td && td < s.to); if (j < 0) j = st.findIndex(s => s.to === td); if (j < 0) return null;
  let s = st[j], b = ''; const p = st[j - 1], lf = p && legFlight(s, p);
  if (p && s.from === td) { const leaves = lf?.dep ? now < utc(s.from, lf.dep, '') : hr < 14; if (leaves) { b = `היום ממשיכים ל${face(s)}${lf?.dep ? ', טיסה ב-' + lf.dep : ''}`; j--; s = p; } }
  if (!b) { const n = nightsOf(s), k = diffD(s.from, td) + 1; b = nx && nx.f.from === 'בנגקוק' && ZONE[nx.f.to] && nx.a - now < 24 * HOUR ? `הטיסה הביתה ממריאה ב-${ilTime(nx.a)} שעון ישראל` : n > 1 && k <= n ? `לילה ${k} מתוך ${n}` : ''; }
  return { k: 'here', icon: MI.pin || MI.bed, t: `עכשיו ב${face(s)}`, b, s };
}
/* The big picture on top: their own photos, one after the other. Without any, the islands. */
let heroN = 0;
const shots = () => cards().map(c => c.p).filter(Boolean).slice(0, 12);
function heroPics() {
  const l = shots(); if (!l.length) return '<i class="hbg"></i>';
  const cur = heroN % l.length, a = heroN % 2 ? (heroN + 1) % l.length : cur, b = heroN % 2 ? cur : (heroN + 1) % l.length, u = p => { const x = FAM.photo(p); return x ? ` style="background-image:url('${x}')"` : ''; };
  return `<i class="hbg"></i><i class="hbg own${heroN % 2 ? '' : ' on'}" data-key="ha"${u(l[a])}></i><i class="hbg own${heroN % 2 ? ' on' : ''}" data-key="hb"${u(l[b])}></i>`;
}
setInterval(() => { if (view === 'home' && !document.hidden && !calm() && shots().length > 1) { heroN++; render(); } }, 7000);
fxHTML = () => { // the strip on top: where they are, in place of the exchange rates
  const w = whereNow(); if (!w) return '';
  return `<button class="where w-${w.k}"${w.s ? ` data-tmap="${esc(w.s.id)}"` : ' data-tmap=""'}><span class="mi">${w.icon}</span><span class="wt"><small>איפה ${two()} עכשיו?</small><strong>${w.t}</strong>${w.b ? `<span>${w.b}</span>` : ''}</span><span class="wc"><span><b>${clockAt(w.k === 'here' || w.k === 'fly' || w.k === 'conn' ? 7 : 2)}</b>${w.k === 'here' || w.k === 'fly' || w.k === 'conn' ? 'בתאילנד' : 'בישראל'}</span></span></button>`;
};
const famHome = homeHTML;
homeHTML = () => {
  const old = famHome(), cut = old.indexOf('<div class="wrap">'); let h = old.slice(0, cut).replace('<i class="hbg"></i>', heroPics()) + '<div class="wrap fam">'; if (!ready()) return h + '</div>';
  const who = FAM.name(), c = cards()[0];
  h += `<div class="hello"><strong>${who ? 'שלום משפחת ' + esc(who) + '!' : 'שלום!'}</strong><span>כאן אפשר לראות איפה אנחנו, לאן ממשיכים, ואת הגלויות ששלחנו לכם.</span></div>`;
  h += `<div class="rhead"><h2>גלויות</h2>${S.cards.length > 1 ? '<a class="pill sea" href="#cards">לכל הגלויות</a>' : ''}</div>${c ? cardHTML(c) : noCards()}`;
  return h + routeHTML() + tipsHTML().replace('מה לעשות בכל אזור', 'מה יש בכל אזור').replace(/<p class="lead">מחירים[^<]*<\/p>/, '') + `<p class="lead upd">${FAM.at ? `המידע עודכן ב-${new Date(FAM.at).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}. ` : ''}המיקום מחושב לפי התוכנית שלנו, והיא יכולה להשתנות.</p></div>`;
};
const noCards = () => `<div class="empty">עוד אין גלויות. כשנעלה תמונות מהטיול הן יופיעו כאן.</div>`;
const PIN = line('M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5');
const cardHTML = c => { const u = FAM.photo(c.p); return `<article class="gcard" data-key="gc-${esc(c.id)}"><button data-card="${esc(c.id)}" aria-label="הגדלת התמונה" style="aspect-ratio:${(+c.w || 4)}/${(+c.h || 3)}">${u ? `<img src="${u}" alt="${esc(c.text || 'תמונה מהטיול')}">` : '<i class="wait"></i>'}</button>${c.text ? `<p>${lines(c.text).map(esc).join('<br>')}</p>` : ''}<small>${[`<b>${PIN}${esc(cardPlace(c))}</b>`, c.date && dayName(c.date)].filter(Boolean).join(' · ')}</small></article>`; };
const cardsHTML = () => `<h2>גלויות</h2><p class="lead">תמונות ומילים מהדרך, מהחדשה לישנה.</p>${S.cards.length ? `<div class="gcards">${cards().map(cardHTML).join('')}</div>` : noCards()}`;
routeHTML = () => {
  const st = stops(), fl = flightsSorted(), first = st[0]?.from || cfg().start, t = todayLocal(), fc = f => flightCard(f).replace(/data-open="[^"]*"/, `data-day="${esc(f.date)}"`);
  let h = `<div class="rhead"><h2>המסלול</h2></div>${trailHTML(st)}<div class="route">`; fl.filter(f => f.date <= first).forEach(f => h += fc(f));
  st.forEach((s, i) => {
    const lf = i && legFlight(s, st[i - 1]); if (i) h += `<button class="leg-row" data-day="${esc(s.from)}"><span class="mi ${modeClass(s.mode)}">${modeIcon(s.mode)}</span><span class="how"><b>${esc(s.mode || 'מעבר')} · ${dm(s.from)}</b>${lf?.dep ? ` המראה ב-${lf.dep}` : ''}</span></button>`;
    const stays = S.docs.filter(d => isStay(d) && d.stopId === s.id), n = nightsOf(s), k = S.cards.filter(c => c.stopId === s.id).length;
    h += `<article class="stop" data-key="s-${esc(s.id)}"><i class="ph"${bg(photoOf(s, i))}></i><button class="hit" data-open="stop:${esc(s.id)}" aria-label="${esc(s.name)}, פרטים"></button><span class="n">${i + 1}</span><span class="tx">${s.from <= t && t < s.to ? '<span class="tag ok">אנחנו כאן</span>' : ''}<h3>${esc(s.name)}</h3><span class="d">${dm(s.from)} עד ${dm(s.to)}</span>${stays.map(d => `<span class="stay">${MI.bed}<span><bdi>${esc(d.name)}</bdi></span></span>`).join('')}${k ? `<span class="x">${k === 1 ? 'גלויה אחת' : k + ' גלויות'}</span>` : ''}</span><span class="stepper lock"><b>${n}</b><small>${n === 1 ? 'לילה' : 'לילות'}</small></span></article>`;
  });
  fl.filter(f => f.date > first).forEach(f => h += fc(f)); return h + '</div>';
};
/* A day with everything the couple see in it: hours, ticket, prices, hotel. Only the buttons that change things or lead to their own pages are left out. */
function famDay(d, close) {
  const c = cfg(), { here, si, top, html } = dayItems(d), ph = here ? dayPhoto(d, here, si) : '';
  const clean = h => h.replace(/<button[^>]*>(?:שדה התעופה והגעה|פרטי המעבר)<\/button>/g, '').replace(/<p class="tn">האישור של הטיסה עוד לא הועלה\.<\/p>/g, '')
    .replace(/<h4>עוד אין לינה ללילה הזה<\/h4>.*?<div class="ta">.*?<\/div>/gs, `<h4>ישנים ב${face(here)}</h4><p>המלון עוד לא נסגר.</p>`).replace(/<div class="ta"><\/div>/g, '');
  const pics = S.cards.filter(x => x.date === d).map(x => `<li class="t-soft" data-key="tc-${esc(x.id)}"><span class="tw"><span class="ti">${line('M3 6h18v13H3zM3 16l5-5 4 4 3-3 6 5M16 9.5h.01')}</span><span class="tm"></span></span><div class="tc">${cardHTML(x)}</div></li>`).join('');
  const all = clean(top + html), bed = Math.max(all.lastIndexOf('<li class="t-bed"'), all.lastIndexOf('<li class="t-none"')), at = bed < 0 ? all.length : bed;
  return `<div class="dh"${bg(ph)}><div><small>${dayName(d)} · יום ${diffD(c.start, d) + 1} בטיול</small><h3>${ROUTE(dayRoute(d)) || 'בדרך'}</h3></div>${close}</div>
  <div class="dnav"><button class="btn sm" data-day="${addD(d, -1)}" ${d > c.start ? '' : 'disabled'}>היום הקודם</button><button class="btn sm" data-day="${addD(d, 1)}" ${d < c.end ? '' : 'disabled'}>היום הבא</button></div><ol class="tl">${all.slice(0, at) + pics + all.slice(at)}</ol>`;
}
function famDoc(d, close) {
  const chip = (k, v) => v ? `<span><small>${k}</small> <b dir="auto">${esc(v)}</b></span>` : '', to = placed(d) ? d.lat + ',' + d.lng : d.addr;
  return `<div class="sh"><h3><bdi>${esc(d.name)}</bdi></h3>${close}</div><p class="lead">${[isStay(d) && face(get('stops', d.stopId)), d.from === d.to ? dm(d.from) : `${dm(d.from)} עד ${dm(d.to)}`].filter(Boolean).join(' · ')}</p>
  <div class="tf">${chip('מספר הזמנה', d.code)}${chip(d.paid ? 'שולם' : isStay(d) ? 'לתשלום' : 'מחיר', +d.price ? cash(d.price, d.cur) : '')}${chip('ביטול חינם עד', d.cancelBy ? cancelTxt(d.cancelBy) : '')}</div>
  ${isStay(d) ? addrHTML(d.addr, d.name, d.lat, d.lng) : ''}${para(lines(d.note))}
  <div class="ta">${isStay(d) && to ? `<a class="btn sm pri" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(to)}">במפות גוגל</a>` : ''}${d.phone ? `<a class="btn sm" href="tel:${esc(String(d.phone).replace(/[^+\d]/g, ''))}"><span dir="ltr">${esc(d.phone)}</span></a>` : ''}${d.from ? `<button class="btn sm" data-day="${esc(d.from)}">ליום בלוח</button>` : ''}</div>`;
}
sheetFull = () => {
  if (!sheet) return ''; const close = `<button class="ib" data-act="close" aria-label="סגירה">${ICON.x}</button>`;
  if (sheet.kind === 'look') return lookHTML(close).replace(' אצל השני לא משתנה כלום.', '');
  if (sheet.kind === 'day') return famDay(sheet.id, close);
  if (sheet.kind === 'stop') { const s = get('stops', sheet.id), i = stops().indexOf(s); if (!s) return close; const a = areaOf(s), mine = cards().filter(c => c.stopId === s.id);
    return `<div class="dh"${bg(photoOf(s, i))}><div><small>${dm(s.from)} עד ${dm(s.to)} · ${nWord(nightsOf(s))}</small><h3>${face(s)}</h3></div>${close}</div><div class="addrow"><button class="btn pri" data-zoom="${esc(s.id)}">לראות במפה</button>${S.docs.filter(d => isStay(d) && d.stopId === s.id).map(d => `<button class="btn" data-open="doc:${esc(d.id)}">${MI.bed} <bdi>${esc(d.name)}</bdi></button>`).join('')}</div>${mine.map(cardHTML).join('')}${a ? `<div class="sec">מה יש באזור</div>${tipList(a)}` : ''}`; }
  if (sheet.kind === 'doc') { const d = get('docs', sheet.id); return d ? (sheet.back ? `<button class="backd" data-day="${sheet.back}" data-key="back">חזרה ליום ${DOW[D(sheet.back).getUTCDay()]}, ${dm(sheet.back)}</button>` : '') + famDoc(d, close) : close; }
  if (sheet.kind === 'card') { const c = get('cards', sheet.id); return c ? `<div class="sh"><h3>${c.date ? dayName(c.date) : 'גלויה'}</h3>${close}</div>${cardHTML(c)}` : close; }
  return close;
};
postcardsHTML = cardsHTML;
const famCal = calHTML; calHTML = () => famCal().replace(/<p class="lead">לחיצה[^<]*<\/p>/, '<p class="lead">לוחצים על יום ורואים הכול: טיסות, שעות, מלון ומחירים.</p>').replace(/<div class="legend">.*?<\/div>/, '');
setSync = () => {}; stepper = s => `<span class="stepper lock"><b>${nightsOf(s)}</b><small>${nightsOf(s) === 1 ? 'לילה' : 'לילות'}</small></span>`;
const famDock = drawDock; drawDock = () => { famDock(); const T = $('#dkTx'); if (T.dataset.open?.startsWith('flight:')) delete T.dataset.open; };
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]'), c = e.target.closest('[data-card]'); 
  if (z) { const s = get('stops', z.dataset.zoom); closeSheet(); go('map'); setTimeout(() => { window.TripMap?.stop(); zoomStop(s); }, 80); }
  if (c && sheet?.kind !== 'card') openSheet('card', c.dataset.card);
});
$('#locate').hidden = false; $('#locate').textContent = 'איפה הם עכשיו';
$('#locate').onclick = () => { const w = whereNow(); if (w?.s) { window.TripMap?.stop(); zoomStop(w.s); } else toast(w ? w.t.replace(/&#?\w+;/g, '') + '.' : 'עוד לא יצאו לדרך.'); };
setInterval(() => { if (!document.hidden) render(); }, 60000);
show();
if (window.claude?.use) {
  const t = window.TRIP_STANDALONE ? 0 : 0;
  window.claude.use('downloads').then(d => { downloadsNs = d || null; if (shown && d) $('#viewerSave').hidden = false; }, () => {});
  window.claude.use('assets').then(a => { assetsNs = a || null; render(); }, () => {});
  window.claude.use('db').then(d => { clearTimeout(t); if (d) { db = d; startDb(); } else if (mode === 'wait') startLocal(); }, () => { clearTimeout(t); if (mode === 'wait') startLocal(); });
} else startLocal();
}
