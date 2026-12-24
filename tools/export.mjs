/* Builds the locked data of the family site from the couple's app.
   node export.mjs <input folder> <site folder>
   Input folder: stops.jsonl flights.jsonl docs.jsonl config.jsonl cards.jsonl, as db_list saves them, and photos/<asset id>.<ext>
   Writes <site>/data/trip.json and <site>/data/p/*.bin. Only the fields named here leave the app: flights and places to sleep in full, but no files, budget, tasks, day notes or other papers. */
import { webcrypto as C, createHash } from 'node:crypto';
import fs from 'node:fs'; import path from 'node:path';
const [IN, SITE] = process.argv.slice(2); if (!IN || !SITE) throw new Error('usage: export.mjs <input> <site>');
const rows = n => { const f = path.join(IN, n + '.jsonl'); if (!fs.existsSync(f)) throw new Error('missing ' + n); return fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim().startsWith('{')).map(l => JSON.parse(l)).filter(o => o.id && o.data).map(o => ({ ...o.data, id: o.id })); };
const main = rows('config').find(x => x.id === 'main') || {}, fam = main.family; if (!fam?.k || !fam.homes?.length) throw new Error('no family link and codes in the settings');
const pick = (o, ks) => Object.fromEntries(ks.filter(k => o[k] != null && o[k] !== '').map(k => [k, o[k]]));
const day = s => /^\d{4}-\d\d-\d\d$/.test(s || ''), stops = rows('stops').filter(s => s.name && day(s.from) && day(s.to));
if (!stops.length) throw new Error('no stops: refusing to publish an empty trip');
const trip = {
  config: [{ id: 'main', ...pick(main, ['title', 'start', 'end', 'travelers', 'rate']) }],
  stops: stops.map(s => ({ ...pick(s, ['id', 'name', 'from', 'to', 'lat', 'lng', 'mode', 'order']), booked: !!s.booked, how: s.how || '' })),
  flights: rows('flights').filter(f => day(f.date)).map(f => pick(f, ['id', 'date', 'from', 'to', 'dep', 'arr', 'code', 'terminal', 'gate', 'seats', 'note'])),
  docs: rows('docs').filter(d => /מלון|לינה|טיסה/.test(d.kind || '') && d.name && day(d.from) && day(d.to)).map(d => pick(d, ['id', 'kind', 'name', 'from', 'to', 'lat', 'lng', 'stopId', 'order', 'code', 'price', 'cur', 'paid', 'cancelBy', 'addr', 'phone', 'note'])),
  cards: rows('cards').filter(c => c.photo).map(c => ({ ...pick(c, ['id', 'text', 'date', 'w', 'h', 'created']), stopId: c.stopId || stops.find(s => s.from <= c.date && c.date < s.to)?.id || '', p: createHash('sha256').update('p' + fam.k + c.photo).digest('hex').slice(0, 24), src: c.photo }))
};
const dir = path.join(SITE, 'data'), pd = path.join(dir, 'p'), file = path.join(dir, 'trip.json'); fs.mkdirSync(pd, { recursive: true });
const te = new TextEncoder(), td = new TextDecoder(), b64 = u => Buffer.from(u).toString('base64'), un = s => new Uint8Array(Buffer.from(s, 'base64')), rnd = n => C.getRandomValues(new Uint8Array(n));
const aes = raw => C.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const seal = async (k, u) => { const iv = rnd(12); return { iv: b64(iv), ct: b64(new Uint8Array(await C.subtle.encrypt({ name: 'AES-GCM', iv }, k, u))) }; };
const open = async (k, x) => new Uint8Array(await C.subtle.decrypt({ name: 'AES-GCM', iv: un(x.iv) }, k, un(x.ct)));
const kek = async (code, salt, iter) => { const m = await C.subtle.importKey('raw', te.encode(fam.k + ':' + code), 'PBKDF2', false, ['deriveKey']); return C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); };

/* Keep the same inner key while the link and the codes stay the same, so phones that are already in stay in. Any change locks everything anew. */
let old = null, raw = null, before = null; try { old = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
if (old && old.keys.length === fam.homes.length) try {
  const got = []; for (const [i, h] of fam.homes.entries()) { const p = await open(await kek(h.code, un(old.salt), old.iter), old.keys[i]); if (td.decode(p.slice(32)) !== h.name) throw 0; got.push(b64(p.slice(0, 32))); }
  if (new Set(got).size === 1) { raw = un(got[0]); before = JSON.parse(td.decode(await open(await aes(raw), old))); }
} catch (e) { raw = null; before = null; }
const fresh = !raw; if (fresh) { raw = rnd(32); for (const f of fs.readdirSync(pd)) fs.unlinkSync(path.join(pd, f)); }
const key = await aes(raw), photos = path.join(IN, 'photos'), have = fs.existsSync(photos) ? fs.readdirSync(photos) : [], missing = [];
const cards = []; for (const { src, ...c } of trip.cards) {
  const out = path.join(pd, c.p + '.bin');
  if (!fs.existsSync(out)) { const f = have.find(x => x.split('.')[0] === src); if (!f) { missing.push(src); continue; } const iv = rnd(12); fs.writeFileSync(out, Buffer.concat([iv, Buffer.from(await C.subtle.encrypt({ name: 'AES-GCM', iv }, key, fs.readFileSync(path.join(photos, f))))])); }
  cards.push(c);
}
trip.cards = cards; const keep = new Set(cards.map(c => c.p + '.bin')); let gone = 0; for (const f of fs.readdirSync(pd)) if (!keep.has(f)) { fs.unlinkSync(path.join(pd, f)); gone++; }
const same = before && JSON.stringify({ ...before, at: 0 }) === JSON.stringify({ at: 0, ...trip });
if (!same) {
  const salt = fresh ? rnd(16) : un(old.salt), iter = fresh ? 600000 : old.iter, keys = fresh ? [] : old.keys;
  if (fresh) for (const h of fam.homes) keys.push(await seal(await kek(h.code, salt, iter), Buffer.concat([raw, te.encode(h.name)])));
  fs.writeFileSync(file, JSON.stringify({ v: 1, salt: b64(salt), iter, keys, ...await seal(key, te.encode(JSON.stringify({ at: Date.now(), ...trip }))) }));
}
console.log(JSON.stringify({ changed: !same || gone > 0, stops: trip.stops.length, cards: cards.length, needPhotos: missing }));
