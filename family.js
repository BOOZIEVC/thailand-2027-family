/* The family site: asks for the code once, opens the locked trip, and hands it to the app as if it were its database. */
{
/* tiles/<kind><n>.webp is a sheet of map tiles, 6 across and up to 6 down. index.json lists the tiles ("zoom-x-y") in sheet order. */
const index = fetch('tiles/index.json').then(r => r.json()).then(j => Object.fromEntries(Object.entries(j).map(([k, v]) => [k, new Map(v.map((t, i) => [t, i]))])));
const OPT = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
const blobs = new Map(), sheets = new Map(); // compressed sheets stay in memory; only the last ones used stay decoded
const load = name => { let b = blobs.get(name); if (!b) { b = fetch(`tiles/${name}.webp`).then(r => { if (!r.ok) throw new Error('no sheet'); return r.blob(); }); b.catch(() => blobs.delete(name)); blobs.set(name, b); } return b; };
function sheet(name) {
  let s = sheets.get(name); if (s) { sheets.delete(name); sheets.set(name, s); return s; }
  s = load(name).then(b => createImageBitmap(b, OPT));
  s.catch(() => sheets.delete(name)); sheets.set(name, s);
  if (sheets.size > 10) sheets.delete(sheets.keys().next().value); // not closed by hand: a tile may still be cut from it
  return s;
}
/* Fetch what the animated route flies over, so the picture is there when the camera arrives. */
window.TRIP_TILES_READY = async pts => {
  const has = (await index).sat, want = new Set();
  for (const [ln, la] of pts) for (let z = 2; z <= 11; z++) {
    const n = 2 ** z, x = Math.floor((ln + 180) / 360 * n), y = Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * n);
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { const i = has.get(`${z}-${x + dx}-${y + dy}`); if (i != null) want.add('sat' + Math.floor(i / 36)); }
  }
  const q = [...want], work = async () => { while (q.length) await load(q.shift()).catch(() => {}); };
  await Promise.all([1, 2, 3, 4, 5, 6].map(work)); return want.size;
};
window.TRIP_TILES = async url => {
  const [, kind, a, b, c] = /^trip:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/.exec(url), has = (await index)[kind]; let z = +a, x = +b, y = +c, up = 0;
  const at = () => has.get(`${z}-${x}-${y}`);
  if (kind === 'sat') while (z > 0 && at() == null) { z--; x >>= 1; y >>= 1; up++; } // no close-up here: enlarge the nearest one
  const i = at(); if (i == null || up > 7) throw new Error('no tile');
  const s = await sheet(kind + Math.floor(i / 36)), w = 256 >> up, n = 1 << up, k = i % 36;
  return { data: await createImageBitmap(s, k % 6 * 256 + (+b % n) * w, Math.floor(k / 6) * 256 + (+c % n) * w, w, w, up ? { resizeWidth: 256, resizeHeight: 256, resizeQuality: 'medium' } : OPT) };
};
window.TRIP_TILES.credit = '<a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2020), CC BY-NC-SA 4.0';


const $ = s => document.querySelector(s), te = new TextEncoder(), td = new TextDecoder(), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), b64 = u => btoa(String.fromCharCode(...u));
const STORE = 'thai-family', link = new URLSearchParams(location.search).get('k') || '';
const mem = { get() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} } };
const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
const open = async (k, iv, ct) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, ct));
let key = null, name = '', data = null, sig = ''; const subs = {}, urls = new Map();
const fetchTrip = async () => { const r = await fetch('data/trip.json?t=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }); if (!r.ok) throw new Error('net'); return r.json(); };
const read = async (box, k) => JSON.parse(td.decode(await open(k, un(box.iv), un(box.ct))));
async function unlock(box, code) {
  const m = await crypto.subtle.importKey('raw', te.encode(link + ':' + code), 'PBKDF2', false, ['deriveKey']);
  const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(box.salt), iterations: box.iter }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  for (const x of box.keys) try { const p = await open(kek, un(x.iv), un(x.ct)); return { raw: p.slice(0, 32), name: td.decode(p.slice(32)) }; } catch (e) {}
  return null;
}
const rows = c => ({ docs: (data?.[c] || []).map(x => ({ id: x.id, exists: true, data: () => x })), metadata: { fromCache: false } });
const db = { collection: c => ({ onSnapshot(f) { (subs[c] = subs[c] || []).push(f); f(rows(c)); return () => {}; }, doc: () => ({ id: 'x' }) }), doc: () => ({ set: async () => {}, update: async () => {}, delete: async () => {} }) };
let go; const inside = new Promise(r => go = r);
window.claude = { use: n => n === 'db' ? inside.then(() => db) : inside.then(() => null) };
function take(d) { data = d; const s = JSON.stringify(d); if (s === sig) return; sig = s; FAMILY.at = d.at; for (const c in subs) subs[c].forEach(f => f(rows(c))); }
const FAMILY = window.TRIP_FAMILY = {
  at: 0, name: () => name,
  async refresh() { const box = await fetchTrip(); take(await read(box, key)); },
  photo(p) { // '' until the picture is open, then its address; the page draws itself again when it is
    if (urls.has(p)) return urls.get(p); urls.set(p, '');
    fetch('data/p/' + p + '.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(async b => { const u = new Uint8Array(b); urls.set(p, URL.createObjectURL(new Blob([await open(key, u.slice(0, 12), u.slice(12))], { type: 'image/jpeg' }))); dispatchEvent(new Event('trip-rerender')); }).catch(() => setTimeout(() => urls.delete(p), 15000));
    return '';
  }
};
const say = t => { $('#gateMsg').textContent = t; };
async function enter(box, raw, who) { key = await aes(raw); const d = await read(box, key); name = who; take(d); $('#gate').hidden = true; document.body.classList.remove('locked'); go(); }
async function start() {
  const m = mem.get(); if (!link && !m.raw) { $('#gateForm').hidden = true; $('#gateLead').textContent = 'כדי להיכנס צריך לפתוח את הקישור המלא ששלחו לכם בהודעה.'; $('#gate').hidden = false; return; }
  if (m.raw) try { await enter(await fetchTrip(), un(m.raw), m.name || ''); return; } catch (e) { if (e.message === 'net' || e instanceof TypeError) { $('#gate').hidden = false; $('#gateForm').hidden = true; $('#gateLead').textContent = 'אין חיבור לאינטרנט כרגע. צריך לנסות שוב בעוד רגע.'; return; } mem.set({}); }
  if (!link) return start();
  $('#gate').hidden = false; $('#gateIn').focus({ preventScroll: true });
}
addEventListener('DOMContentLoaded', () => {
  $('#gateForm').onsubmit = async e => {
    e.preventDefault(); const code = $('#gateIn').value.replace(/\D/g, ''); if (!code) { say('צריך להקליד את הקוד.'); return; }
    const b = $('#gateGo'); b.disabled = true; say('רגע, פותחים…');
    try { const box = await fetchTrip(), k = await unlock(box, code); if (!k) { say('הקוד לא נכון. אפשר לנסות שוב.'); $('#gateIn').select(); return; } mem.set({ raw: b64(k.raw), name: k.name }); await enter(box, k.raw, k.name); }
    catch (x) { say('לא הצלחנו להתחבר. צריך לבדוק את האינטרנט ולנסות שוב.'); } finally { b.disabled = false; }
  };
  start();
});
const again = () => { if (key && !document.hidden) FAMILY.refresh().catch(() => {}); };
setInterval(again, 6e5); document.addEventListener('visibilitychange', again);
}
