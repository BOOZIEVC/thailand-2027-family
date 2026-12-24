/* The drawn street map: OpenStreetMap data packed in streets/*.json (made by tools/streets.mjs), its look, its icons and the address of any spot.
   Place icons: Material Design Icons, Apache 2.0. */
{
/* The map draws each letter on a loose canvas. On a right to left page that canvas turns brackets around, so letters are drawn left to right. */
for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) if (C) { const get = C.prototype.getContext; C.prototype.getContext = function (kind, opt) { const g = get.call(this, kind, opt); if (g && kind === '2d' && opt?.willReadFrequently && !this.isConnected) g.direction = 'ltr'; return g; }; }

/* ---------- data ---------- */
const files = new Map(), json = name => { let p = files.get(name); if (!p) { p = fetch(`streets/${name}.json`).then(r => { if (!r.ok) throw new Error('no streets'); return r.json(); }); p.catch(() => files.delete(name)); files.set(name, p); if (files.size > 14) files.delete([...files.keys()].find(k => k !== 'index' && k !== 'areas')); } return p; };
let where = null; const find = async id => (where ??= new Map(Object.entries(await json('index')).flatMap(([f, ids]) => ids.map(i => [i, f])))).get(id);
const enc = new TextEncoder();
class Out { // just enough of the vector tile format to hand a tile to the map
  constructor() { this.b = new Uint8Array(4096); this.n = 0; }
  room(k) { if (this.n + k > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); b.set(this.b); this.b = b; } }
  int(v) { this.room(6); while (v > 127) { this.b[this.n++] = v & 127 | 128; v >>>= 7; } this.b[this.n++] = v; return this; }
  bytes(tag, a) { this.int(tag << 3 | 2).int(a.length); this.room(a.length); this.b.set(a, this.n); this.n += a.length; return this; }
  text(tag, s) { return this.bytes(tag, enc.encode(s)); }
  pack(tag, a) { const o = new Out(); for (const v of a) o.int(v >>> 0); return this.bytes(tag, o.done()); }
  done() { return this.b.subarray(0, this.n); }
}
const layer = (name, rows, K, V) => { // rows: [type, [key,value,...], geometry]
  const o = new Out().text(1, name), kk = new Map(), vv = new Map(), at = (m, x) => { let i = m.get(x); if (i == null) m.set(x, i = m.size); return i; };
  for (const [type, tags, geo] of rows) o.bytes(2, new Out().pack(2, tags.map((t, i) => at(i % 2 ? vv : kk, t))).int(24).int(type).pack(4, geo).done());
  for (const k of kk.keys()) o.text(3, K[k]);
  for (const v of vv.keys()) { const x = V[v], u = new Out(); if (typeof x === 'number') { if (Number.isInteger(x) && x >= 0) u.int(5 << 3).int(x); else { u.room(9); u.b[u.n++] = 25; new DataView(u.b.buffer).setFloat64(u.n, x, true); u.n += 8; } } else u.text(1, String(x)); o.bytes(4, u.done()); }
  return o.int(40).int(4096).int(15 << 3).int(2).done();
};
const LAND = [[3, [], [9, 0, 0, 26, 8192, 0, 0, 8192, 8191, 0, 15]]];
async function tile(url) {
  const id = /(\d+)\/(\d+)\/(\d+)$/.exec(url).slice(1).join('-'), f = await find(id); if (!f) throw new Error('no tile'); // the map then enlarges the wider tile around it
  const j = await json(f), t = j.t[id], o = new Out().bytes(3, layer('land', LAND, [], []));
  for (const n in t) o.bytes(3, layer(n, t[n], j.k, j.v));
  return { data: o.done().slice().buffer };
}

/* ---------- look ---------- */
const ICON = {"hotel":"M19,7H11V14H3V5H1V20H3V17H21V20H23V11A4,4 0 0,0 19,7M7,13A3,3 0 0,0 10,10A3,3 0 0,0 7,7A3,3 0 0,0 4,10A3,3 0 0,0 7,13Z","food":"M11,9H9V2H7V9H5V2H3V9C3,11.12 4.66,12.84 6.75,12.97V22H9.25V12.97C11.34,12.84 13,11.12 13,9V2H11V9M16,6V14H18.5V22H21V2C18.24,2 16,4.24 16,6Z","cafe":"M2,21H20V19H2M20,8H18V5H20M20,3H4V13A4,4 0 0,0 8,17H14A4,4 0 0,0 18,13V10H20A2,2 0 0,0 22,8V5C22,3.89 21.1,3 20,3Z","bar":"M7.5,7L5.5,5H18.5L16.5,7M11,13V19H6V21H18V19H13V13L21,5V3H3V5L11,13Z","shop":"M12,13A5,5 0 0,1 7,8H9A3,3 0 0,0 12,11A3,3 0 0,0 15,8H17A5,5 0 0,1 12,13M12,3A3,3 0 0,1 15,6H9A3,3 0 0,1 12,3M19,6H17A5,5 0 0,0 12,1A5,5 0 0,0 7,6H5C3.89,6 3,6.89 3,8V20A2,2 0 0,0 5,22H19A2,2 0 0,0 21,20V8C21,6.89 20.1,6 19,6Z","see":"M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z","temple":"M21 9C21 10.1 20.1 11 19 11H5C3.9 11 3 10.1 3 9H1C1 10.9 2.3 12.4 4 12.8V22H10V19C10 17.9 10.9 17 12 17S14 17.9 14 19V22H20V12.9C20.5 12.8 23 11.9 23 9H21M6 8.9V10H18V8.9C18.5 8.8 21 7.9 21 5H19C19 6.1 18.1 7 17 7H7C5.9 7 5 6.1 5 5H3C3 6.9 4.3 8.4 6 8.9M12 1L8.2 6H15.7L12 1Z","med":"M18 14H14V18H10V14H6V10H10V6H14V10H18","drug":"M4.22,11.29L11.29,4.22C13.64,1.88 17.43,1.88 19.78,4.22C22.12,6.56 22.12,10.36 19.78,12.71L12.71,19.78C10.36,22.12 6.56,22.12 4.22,19.78C1.88,17.43 1.88,13.64 4.22,11.29M5.64,12.71C4.59,13.75 4.24,15.24 4.6,16.57L10.59,10.59L14.83,14.83L18.36,11.29C19.93,9.73 19.93,7.2 18.36,5.64C16.8,4.07 14.27,4.07 12.71,5.64L5.64,12.71Z","bank":"M3,6H21V18H3V6M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M7,8A2,2 0 0,1 5,10V14A2,2 0 0,1 7,16H17A2,2 0 0,1 19,14V10A2,2 0 0,1 17,8H7Z","bus":"M18,11H6V6H18M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M4,16C4,16.88 4.39,17.67 5,18.22V20A1,1 0 0,0 6,21H7A1,1 0 0,0 8,20V19H16V20A1,1 0 0,0 17,21H18A1,1 0 0,0 19,20V18.22C19.61,17.67 20,16.88 20,16V6C20,2.5 16.42,2 12,2C7.58,2 4,2.5 4,6V16Z","rail":"M12,2C8,2 4,2.5 4,6V15.5A3.5,3.5 0 0,0 7.5,19L6,20.5V21H8.23L10.23,19H14L16,21H18V20.5L16.5,19A3.5,3.5 0 0,0 20,15.5V6C20,2.5 16.42,2 12,2M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M11,10H6V6H11V10M13,10V6H18V10H13M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17Z","boat":"M6,6H18V9.96L12,8L6,9.96M3.94,19H4C5.6,19 7,18.12 8,17C9,18.12 10.4,19 12,19C13.6,19 15,18.12 16,17C17,18.12 18.4,19 20,19H20.05L21.95,12.31C22.03,12.06 22,11.78 21.89,11.54C21.76,11.3 21.55,11.12 21.29,11.04L20,10.62V6C20,4.89 19.1,4 18,4H15V1H9V4H6A2,2 0 0,0 4,6V10.62L2.71,11.04C2.45,11.12 2.24,11.3 2.11,11.54C2,11.78 1.97,12.06 2.05,12.31M20,21C18.61,21 17.22,20.53 16,19.67C13.56,21.38 10.44,21.38 8,19.67C6.78,20.53 5.39,21 4,21H2V23H4C5.37,23 6.74,22.65 8,22C10.5,23.3 13.5,23.3 16,22C17.26,22.65 18.62,23 20,23H22V21H20Z","fuel":"M18,10A1,1 0 0,1 17,9A1,1 0 0,1 18,8A1,1 0 0,1 19,9A1,1 0 0,1 18,10M12,10H6V5H12M19.77,7.23L19.78,7.22L16.06,3.5L15,4.56L17.11,6.67C16.17,7 15.5,7.93 15.5,9A2.5,2.5 0 0,0 18,11.5C18.36,11.5 18.69,11.42 19,11.29V18.5A1,1 0 0,1 18,19.5A1,1 0 0,1 17,18.5V14C17,12.89 16.1,12 15,12H14V5C14,3.89 13.1,3 12,3H6C4.89,3 4,3.89 4,5V21H14V13.5H15.5V18.5A2.5,2.5 0 0,0 18,21A2.5,2.5 0 0,0 20.5,18.5V9C20.5,8.31 20.22,7.68 19.77,7.23Z","spa":"M15.5,9.63C15.31,6.84 14.18,4.12 12.06,2C9.92,4.14 8.74,6.86 8.5,9.63C9.79,10.31 10.97,11.19 12,12.26C13.03,11.2 14.21,10.32 15.5,9.63M12,15.45C9.85,12.17 6.18,10 2,10C2,20 11.32,21.89 12,22C12.68,21.88 22,20 22,10C17.82,10 14.15,12.17 12,15.45Z","green":"M11,21V16.74C10.53,16.91 10.03,17 9.5,17C7,17 5,15 5,12.5C5,11.23 5.5,10.09 6.36,9.27C6.13,8.73 6,8.13 6,7.5C6,5 8,3 10.5,3C12.06,3 13.44,3.8 14.25,5C14.33,5 14.41,5 14.5,5A5.5,5.5 0 0,1 20,10.5A5.5,5.5 0 0,1 14.5,16C14,16 13.5,15.93 13,15.79V21H11Z","other":"M12,8A4,4 0 0,0 8,12A4,4 0 0,0 12,16A4,4 0 0,0 16,12A4,4 0 0,0 12,8Z","air":"M20.56 3.91C21.15 4.5 21.15 5.45 20.56 6.03L16.67 9.92L18.79 19.11L17.38 20.53L13.5 13.1L9.6 17L9.96 19.47L8.89 20.53L7.13 17.35L3.94 15.58L5 14.5L7.5 14.87L11.37 11L3.94 7.09L5.36 5.68L14.55 7.8L18.44 3.91C19 3.33 20 3.33 20.56 3.91Z","peak":"M1,21H23L12,2"};
const TINT = { hotel: '#e83fb8', food: '#f57c00', cafe: '#f57c00', bar: '#f57c00', shop: '#1a86f0', see: '#9254f3', temple: '#6c7f8c', med: '#e8434f', drug: '#e8434f', bank: '#6c7f8c', bus: '#4a6478', rail: '#4a6478', boat: '#4a6478', fuel: '#6c7f8c', spa: '#13969a', green: '#2f9e5b', other: '#7b909c' };
const INK = { hotel: '#c2188f', food: '#c25700', cafe: '#c25700', bar: '#c25700', shop: '#1467c4', see: '#7438d6', temple: '#4f626e', med: '#c62f3b', drug: '#c62f3b', spa: '#0c7477', green: '#1f7a43' };
const F = ['Assistant SemiBold'], FB = ['Assistant Bold'], zoom = (...a) => ['interpolate', ['exponential', 1.5], ['zoom'], ...a], lin = (...a) => ['interpolate', ['linear'], ['zoom'], ...a];
const is = (k, ...v) => ['match', ['get', k], v, true, false], R = { 'line-cap': 'round', 'line-join': 'round' };
const HI = ['motorway', 'trunk'], MID = ['primary', 'secondary'], LOW = ['tertiary', 'minor', 'busway'], road = (id, f, width, color, min, x = {}) => ({ id, type: 'line', source: 'st', 'source-layer': 'transportation', minzoom: min, filter: ['all', f, ['!=', ['get', 'b'], 'tunnel']], layout: R, paint: { 'line-color': color, 'line-width': width, ...x } });
const W = { hi: zoom(5, .8, 9, 2.2, 13, 5.5, 16, 17, 20, 110), mid: zoom(8, .7, 11, 1.8, 14, 6, 16, 15, 20, 100), low: zoom(12, .6, 14, 2.6, 16, 10, 20, 82), svc: zoom(14, .8, 16, 4.5, 20, 44) };
const wider = w => w.map((v, i) => i > 3 && i % 2 === 0 ? v * 1.06 + 1.4 : v);
const label = (id, src, text, size, color, x = {}) => ({ id, type: 'symbol', source: 'st', 'source-layer': src, ...(x.min ? { minzoom: x.min } : {}), ...(x.max ? { maxzoom: x.max } : {}), ...(x.filter ? { filter: x.filter } : {}), layout: { 'text-field': text, 'text-font': x.font || F, 'text-size': size, 'text-max-width': 9, ...x.layout }, paint: { 'text-color': color, 'text-halo-color': x.halo || '#ffffffe6', 'text-halo-width': 1.6, ...x.paint } });
const rank = ['step', ['zoom'], ['<=', ['get', 'k'], 4], 14.3, ['<=', ['get', 'k'], 12], 15, ['<=', ['get', 'k'], 30], 15.7, ['<=', ['get', 'k'], 80], 16.3, true];
const stops_ = is('c', 'bus', 'rail', 'boat');
const poi = (id, filter, min) => ({ id, type: 'symbol', source: 'st', 'source-layer': 'poi', minzoom: min, filter,
  layout: { 'icon-image': ['concat', 'p-', ['get', 'c']], 'icon-size': lin(13, .72, 16, .9, 18, 1.05), 'icon-anchor': 'bottom', 'icon-padding': 3, 'text-optional': true, 'symbol-sort-key': ['+', ['get', 'k'], ['match', ['get', 'c'], ['see', 'med', 'rail'], -30, ['temple', 'hotel', 'boat', 'green'], -12, ['bank', 'other', 'fuel', 'bus'], 40, 0]],
    'text-field': ['case', ['has', 'l'], ['format', ['get', 'n'], {}, '\n', {}, ['get', 'l'], { 'font-scale': .84 }], ['get', 'n']], 'text-font': F, 'text-size': lin(14, 12.5, 18, 15), 'text-max-width': 9, 'text-variable-anchor': ['left', 'right'], 'text-radial-offset': 1.15, 'text-justify': 'auto', 'text-padding': 4 },
  paint: { 'text-color': ['match', ['get', 'c'], ...Object.entries(INK).flat(), '#51646f'], 'text-halo-color': '#fffffff2', 'text-halo-width': 1.7 } });
const style = () => ({
  version: 8, projection: { type: 'mercator' }, sources: { st: { type: 'vector', tiles: ['streets://{z}/{x}/{y}'], minzoom: 0, maxzoom: 14, attribution: '© OpenStreetMap contributors, OpenMapTiles, OpenFreeMap' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#90daee' } },
    { id: 'land', type: 'fill', source: 'st', 'source-layer': 'land', paint: { 'fill-color': '#f5f4f2', 'fill-antialias': false } },
    { id: 'lc', type: 'fill', source: 'st', 'source-layer': 'landcover', filter: is('c', 'wood', 'grass', 'wetland'), paint: { 'fill-color': ['match', ['get', 'c'], 'grass', '#cdeed2', '#d3efd6'], 'fill-opacity': lin(5, .5, 11, .8) } },
    { id: 'sand', type: 'fill', source: 'st', 'source-layer': 'landcover', filter: is('c', 'sand'), paint: { 'fill-color': '#f8eccb' } },
    { id: 'lu', type: 'fill', source: 'st', 'source-layer': 'landuse', filter: is('c', 'commercial', 'retail', 'hospital', 'school', 'university', 'college', 'stadium', 'pitch', 'playground', 'cemetery', 'zoo', 'theme_park'), paint: { 'fill-color': ['match', ['get', 'c'], ['commercial', 'retail'], '#fdf2d8', 'hospital', '#fde4e4', ['school', 'university', 'college'], '#ebeef2', '#c9ecd0'] } },
    { id: 'aero', type: 'fill', source: 'st', 'source-layer': 'aeroway', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#e2e7ee' } },
    { id: 'water', type: 'fill', source: 'st', 'source-layer': 'water', paint: { 'fill-color': '#90daee' } },
    { id: 'ww', type: 'line', source: 'st', 'source-layer': 'waterway', minzoom: 11, paint: { 'line-color': '#90daee', 'line-width': zoom(11, .6, 14, 1.6, 18, 9) } },
    { id: 'runway', type: 'line', source: 'st', 'source-layer': 'aeroway', filter: ['==', ['geometry-type'], 'LineString'], minzoom: 11, paint: { 'line-color': '#c6d0de', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 11, ['match', ['get', 'c'], 'runway', 2.5, .5], 16, ['match', ['get', 'c'], 'runway', 34, 10]] } },
    { id: 'bld', type: 'fill', source: 'st', 'source-layer': 'building', minzoom: 14.6, paint: { 'fill-color': '#e7e9ec', 'fill-outline-color': '#cfd4e2', 'fill-opacity': lin(14.6, 0, 15.4, 1) } },
    { id: 'border', type: 'line', source: 'st', 'source-layer': 'boundary', filter: ['==', ['get', 'a'], 2], paint: { 'line-color': '#8d97a3', 'line-width': lin(3, .7, 10, 1.8) } },
    { id: 'prov', type: 'line', source: 'st', 'source-layer': 'boundary', minzoom: 7, filter: ['==', ['get', 'a'], 4], paint: { 'line-color': '#b8bfc8', 'line-width': 1, 'line-dasharray': [4, 3] } },
    { id: 'tunnel', type: 'line', source: 'st', 'source-layer': 'transportation', minzoom: 13, filter: ['all', ['==', ['get', 'b'], 'tunnel'], is('k', ...HI, ...MID, ...LOW)], paint: { 'line-color': '#dfe4ea', 'line-width': W.low, 'line-dasharray': [1.5, 1] } },
    { id: 'ferry', type: 'line', source: 'st', 'source-layer': 'transportation', minzoom: 8, filter: is('k', 'ferry'), paint: { 'line-color': '#4b9fc4', 'line-width': 1.2, 'line-dasharray': [5, 4] } },
    road('path', is('k', 'path', 'track'), zoom(14, .8, 18, 3), '#a9d6b7', 14.5, { 'line-dasharray': [3, 1.6] }),
    road('svc', is('k', 'service', 'pier'), W.svc, '#d3dbe4', 14),
    road('low-c', is('k', ...LOW), wider(W.low), '#bcc8d4', 14), road('mid-c', is('k', ...MID), wider(W.mid), '#aebccb', 11), road('hi-c', is('k', ...HI), wider(W.hi), '#6f8bab', 6),
    road('low', is('k', ...LOW), W.low, lin(13, '#d4dce5', 17, '#b9c6d4'), 11.5), road('mid', is('k', ...MID), W.mid, lin(9, '#c3cfdb', 17, '#b0c0d0'), 8), road('hi', is('k', ...HI), W.hi, lin(6, '#9fb3ca', 17, '#8fa6c2'), 5),
    { id: 'rail', type: 'line', source: 'st', 'source-layer': 'transportation', minzoom: 9, filter: is('c', 'rail', 'narrow_gauge'), paint: { 'line-color': '#9aa3ad', 'line-width': lin(9, .8, 16, 2.4) } },
    { id: 'metro', type: 'line', source: 'st', 'source-layer': 'transportation', minzoom: 11, filter: is('c', 'subway', 'light_rail', 'monorail', 'transit'), layout: R, paint: { 'line-color': '#2453e6', 'line-width': lin(11, 1.4, 16, 4) } },
    { id: 'oneway', type: 'symbol', source: 'st', 'source-layer': 'transportation', minzoom: 16, filter: ['all', ['has', 'o'], is('k', ...HI, ...MID, ...LOW)], layout: { 'symbol-placement': 'line', 'symbol-spacing': 190, 'icon-image': 'arrow', 'icon-rotate': ['match', ['get', 'o'], 1, 0, 180], 'icon-rotation-alignment': 'map' }, paint: { 'icon-opacity': .75 } },
    label('hn', 'housenumber', ['get', 'n'], lin(17, 10.5, 20, 14), '#7a838c', { min: 17, layout: { 'text-padding': 3 } }),
    label('wn', 'water_name', ['get', 'n'], 13, '#1f7d9c', { min: 9, halo: '#c9eefa', filter: ['==', ['geometry-type'], 'Point'], layout: { 'text-max-width': 7 } }),
    label('rn2', 'transportation_name', ['get', 'n'], lin(15, 11.5, 19, 16), '#5b6670', { min: 15, filter: ['all', ['has', 'n'], is('c', 'minor', 'service', 'track', 'path', 'tertiary')], layout: { 'symbol-placement': 'line', 'symbol-spacing': 260, 'text-max-angle': 40 } }),
    { id: 'shield', type: 'symbol', source: 'st', 'source-layer': 'transportation_name', minzoom: 8, filter: ['all', ['has', 'r'], is('c', ...HI, ...MID)], layout: { 'symbol-placement': 'line', 'symbol-spacing': 420, 'text-field': ['get', 'r'], 'text-font': FB, 'text-size': 11, 'text-rotation-alignment': 'viewport', 'icon-rotation-alignment': 'viewport', 'icon-image': 'shield', 'icon-text-fit': 'both', 'icon-text-fit-padding': [2, 5, 2, 5] }, paint: { 'text-color': '#fff' } },
    label('peak', 'mountain_peak', ['get', 'n'], 12, '#5f7a55', { min: 12, layout: { 'icon-image': 'peak', 'text-anchor': 'top', 'text-offset': [0, .6], 'text-optional': true } }),
    poi('poi-b', ['all', stops_, is('c', 'bus')], 16), poi('poi', ['all', ['!', is('c', 'bus')], rank], 13.5),
    label('rn1', 'transportation_name', ['get', 'n'], lin(12, 11.5, 19, 18), '#37424d', { min: 12.5, filter: ['all', ['has', 'n'], is('c', ...HI, ...MID, 'tertiary')], layout: { 'symbol-placement': 'line', 'symbol-spacing': 230, 'text-max-angle': 40 } }),
    label('air', 'aerodrome_label', ['format', ['get', 'n'], {}, ['case', ['==', ['get', 'i'], ''], '', ['concat', ' (', ['get', 'i'], ')']], {}], 13, '#3d5a80', { min: 9, max: 15, layout: { 'icon-image': 'p-air', 'icon-anchor': 'bottom', 'text-anchor': 'top', 'text-offset': [0, .3] } }),
    label('hood2', 'place', ['get', 'n'], 12, '#7d8790', { min: 14.3, max: 16.5, filter: is('c', 'quarter', 'neighbourhood', 'hamlet', 'isolated_dwelling'), layout: { 'symbol-sort-key': ['get', 'k'], 'text-padding': 12 } }),
    label('hood', 'place', ['get', 'n'], lin(11, 11.5, 16, 15), '#5c6770', { min: 11, max: 16, font: FB, filter: is('c', 'suburb', 'village'), layout: { 'symbol-sort-key': ['get', 'k'] } }),
    label('isle', 'place', ['get', 'n'], lin(8, 12, 13, 17), '#2d6a55', { min: 8, max: 15, filter: is('c', 'island', 'islet'), layout: { 'symbol-sort-key': ['get', 'k'] } }),
    label('town', 'place', ['coalesce', ['get', 'h'], ['get', 'n']], lin(6, 11.5, 14, 19), '#3a434c', { min: 7, max: 15.5, font: FB, filter: is('c', 'town'), layout: { 'symbol-sort-key': ['get', 'k'] } }),
    label('city', 'place', ['coalesce', ['get', 'h'], ['get', 'n']], lin(4, 12.5, 12, 25), '#232b33', { min: 4, max: 15, font: FB, filter: is('c', 'city'), layout: { 'symbol-sort-key': ['get', 'k'] } }),
    label('country', 'place', ['coalesce', ['get', 'h'], ['get', 'n']], lin(1, 12, 6, 19), '#4a545e', { max: 7, font: FB, filter: is('c', 'country'), layout: { 'symbol-sort-key': ['get', 'k'] } }),
  ],
});
function icons(map) {
  const q = 3, draw = (id, w, h, f, o = {}) => { if (map.hasImage(id)) return; const c = document.createElement('canvas'); c.width = w * q; c.height = h * q; const g = c.getContext('2d'); g.scale(q, q); f(g); map.addImage(id, g.getImageData(0, 0, c.width, c.height), { pixelRatio: q, ...o }); };
  for (const k in ICON) {
    if (k === 'peak') { draw('peak', 12, 12, g => { g.fillStyle = '#6f8f63'; g.scale(.5, .5); g.fill(new Path2D(ICON.peak)); }); continue; }
    draw('p-' + k, 30, 35, g => { g.shadowColor = '#0005'; g.shadowBlur = 3; g.shadowOffsetY = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(15, 15, 12.5, Math.PI * .68, Math.PI * .32); g.lineTo(15, 32); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = TINT[k] || '#3d5a80'; g.beginPath(); g.arc(15, 15, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.translate(8.1, 8.1); g.scale(.575, .575); g.fill(new Path2D(ICON[k]), 'evenodd'); });
  }
  draw('arrow', 16, 10, g => { g.strokeStyle = '#5f7286'; g.lineWidth = 1.6; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D('M2 5h11M9.5 2 13 5 9.5 8')); });
  draw('shield', 20, 16, g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, 20, 16, 4); g.fill(); g.fillStyle = '#3878c7'; g.beginPath(); g.roundRect(1.3, 1.3, 17.4, 13.4, 3); g.fill(); }, { stretchX: [[8 * q, 12 * q]], stretchY: [[6 * q, 10 * q]], content: [3 * q, 2 * q, 17 * q, 14 * q] });
}

/* ---------- addresses ---------- */
/* Google's open "Plus Code": a short code for a spot of about 14 by 14 metres that Google Maps finds by itself. */
function plus(lat, lng) {
  const A = '23456789CFGHJMPQRVWX'; let a = Math.floor((lat + 90) * 8000 + 1e-6), b = Math.floor((lng + 180) * 8000 + 1e-6), s = '';
  for (let i = 0; i < 5; i++) { s = A[a % 20] + A[b % 20] + s; a = Math.floor(a / 20); b = Math.floor(b / 20); } return s.slice(0, 8) + '+' + s.slice(8);
}
const inside = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
/* Resolves {en, th, plus} for a spot: subdistrict, district, province and postcode. Just off the coast it takes the nearest one. */
async function place(lat, lng) {
  let hit = null, best = .03; const code = plus(lat, lng);
  for (const part of ['areas', 'areas-rest']) { if (hit) break; for (const [n, b, rings] of await json(part)) { // first where the trip goes, then the rest of the country
    if (lat < b[0] - .03 || lat > b[2] + .03 || lng < b[1] - .03 || lng > b[3] + .03) continue;
    if (rings.some(r => inside(r, lng, lat))) { hit = n; break; }
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { const d = Math.hypot(r[i] - lng, r[i + 1] - lat); if (d < best) { best = d; hit = n; } }
  } }
  return { plus: code, en: hit ? `${hit[0]}, ${hit[1]}, ${hit[2].replace('Prakarn', 'Prakan')} ${hit[3]}` : '', th: hit ? `${hit[6] === 'กรุงเทพมหานคร' ? `แขวง${hit[4]} เขต${hit[5]} ${hit[6]}` : `ต.${hit[4]} อ.${hit[5]} จ.${hit[6]}`} ${hit[3]}` : '' };
}
window.TRIP_STREETS = { style, tile, icons, place, hits: ['poi', 'poi-b'] };
}
