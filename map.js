/* The map: satellite globe with 3D terrain, photo pins, and "play the trip". app.js talks to it through window.TripMap. */
import { addProtocol, AttributionControl, Map as GLMap, Marker, LngLatBounds, setWorkerUrl } from './vendor/maplibre-gl.js';
setWorkerUrl(new URL('./vendor/maplibre-gl-worker.js', import.meta.url).href);

const OWN = window.TRIP_TILES; // the Claude version carries its own tiles, since that page may load nothing from outside
if (OWN) addProtocol('trip', ({ url }) => OWN(url));
const ST = window.TRIP_STREETS; // the drawn street map, also carried by the page
if (ST) addProtocol('streets', ({ url }) => ST.tile(url));
const SAT = OWN ? 'trip://sat/{z}/{x}/{y}' : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const DEM = OWN ? 'trip://dem/{z}/{x}/{y}' : 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const DEMZ = OWN ? { minzoom: 5, maxzoom: 9, bounds: [97.1, 5.7, 105.4, 20.6] } : { maxzoom: 12 };
const STREETS = 'https://tiles.openfreemap.org/styles/liberty';
const calm = () => LOOK.still();
const ring = r => { const p = r.map(([la, ln]) => [ln, la]); const a = p[0], b = p[p.length - 1]; if (a[0] !== b[0] || a[1] !== b[1]) p.push(a); return p; };
const poly = rs => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: (rs || []).map(r => [ring(r)]) } });
const fc = features => ({ type: 'FeatureCollection', features });
const line = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'LineString', coordinates } });

/* ---------- geometry ---------- */
const R = Math.PI / 180;
function km(a, b) { const s = Math.sin((b[1] - a[1]) * R / 2) ** 2 + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.sin((b[0] - a[0]) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); }
function great(a, b, n = 96) {
  const v = p => [Math.cos(p[1] * R) * Math.cos(p[0] * R), Math.cos(p[1] * R) * Math.sin(p[0] * R), Math.sin(p[1] * R)], A = v(a), B = v(b);
  const w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])); if (w < 1e-6) return [a, b];
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w), x = p * A[0] + q * B[0], y = p * A[1] + q * B[1], z = p * A[2] + q * B[2]; return [Math.atan2(y, x) / R, Math.atan2(z, Math.hypot(x, y)) / R]; });
}
function bow(a, b, k, n = 64) {
  const dx = b[0] - a[0], dy = b[1] - a[1], cx = (a[0] + b[0]) / 2 - dy * k, cy = (a[1] + b[1]) / 2 + dx * k;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; });
}
const path = (a, b, kind) => kind === 'intl' ? great(a, b) : bow(a, b, kind === 'air' ? .16 : .06);
const at = (p, t) => { const x = Math.max(0, Math.min(1, t)) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), f = x - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; };
const heading = (a, b) => Math.atan2((b[0] - a[0]) * Math.cos(a[1] * R), b[1] - a[1]) / R;

/* ---------- map ---------- */
let opts_ = {}, map = null, box = null, data = null, base = 'sat', pins = [], labels = [], onPick = null, fitted = false, me = null, styled = false;
const satStyle = () => ({
  version: 8, projection: { type: 'globe' },
  sources: {
    nb: { type: 'geojson', data: poly(window.GEO?.nb) }, th: { type: 'geojson', data: poly(window.GEO?.th) },
    sat: { type: 'raster', tiles: [SAT], tileSize: 256, maxzoom: OWN ? 14 : 18, attribution: OWN ? OWN.credit : 'Imagery © Esri, Maxar, Earthstar Geographics' },
    dem: { type: 'raster-dem', tiles: [DEM], tileSize: 256, ...DEMZ, encoding: 'terrarium', attribution: 'Terrain: Mapzen, SRTM' },
    shade: { type: 'raster-dem', tiles: [DEM], tileSize: 256, ...DEMZ, encoding: 'terrarium' }
  },
  /* The drawn land stays underneath, so there is still a map when the satellite tiles cannot load. */
  layers: [
    { id: 'sea', type: 'background', paint: { 'background-color': '#0b3a55' } },
    { id: 'nb', type: 'fill', source: 'nb', paint: { 'fill-color': '#31533f' } },
    { id: 'th', type: 'fill', source: 'th', paint: { 'fill-color': '#4d7a4e' } },
    { id: 'shade', type: 'hillshade', source: 'shade', paint: { 'hillshade-exaggeration': .45, 'hillshade-shadow-color': '#0a1f1a' } },
    { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': .15, 'raster-brightness-min': .07, 'raster-fade-duration': 200 } },
    { id: 'thline', type: 'line', source: 'th', paint: { 'line-color': '#fff', 'line-opacity': .35, 'line-width': 1 } }
  ],
  sky: { 'sky-color': '#7fc4ee', 'horizon-color': '#ffd9b8', 'fog-color': '#e8f1f5', 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 6, .8, 9, 0] },
  terrain: { source: 'dem', exaggeration: 1.3 }
});
const COLOR = ['match', ['get', 'kind'], 'intl', '#ffd166', 'air', '#ffd166', 'water', '#5fd4ff', '#ff9f6b'];
function overlays() {
  styled = true;
  if (map.getSource('route')) return;
  map.addSource('route', { type: 'geojson', data: fc([]) });
  map.addSource('trail', { type: 'geojson', data: fc([]) });
  const L = { 'line-cap': 'round', 'line-join': 'round' };
  map.addLayer({ id: 'r-glow', type: 'line', source: 'route', layout: L, paint: { 'line-color': COLOR, 'line-width': 10, 'line-blur': 9, 'line-opacity': .5 } });
  map.addLayer({ id: 'r-ok', type: 'line', source: 'route', layout: L, filter: ['get', 'booked'], paint: { 'line-color': COLOR, 'line-width': 3.2 } });
  map.addLayer({ id: 'r-todo', type: 'line', source: 'route', filter: ['!', ['get', 'booked']], paint: { 'line-color': COLOR, 'line-width': 2.6, 'line-dasharray': [1.6, 1.6] } });
  map.addLayer({ id: 't-glow', type: 'line', source: 'trail', layout: L, paint: { 'line-color': '#fff', 'line-width': 12, 'line-blur': 10, 'line-opacity': .6 } });
  map.addLayer({ id: 't', type: 'line', source: 'trail', layout: L, paint: { 'line-color': COLOR, 'line-width': 4.5 } });
  if (data) draw(data);
  if (run) { fade(true); run.seen = -1; show(); }
  else if (base !== 'sat') ['r-glow', 'r-ok', 'r-todo'].forEach(l => map.setLayerZoomRange(l, 0, 11)); // up close the straight lines would only cross the streets
  setTimeout(() => box.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'), 4000);
}
function init(el, opts) {
  if (map) return true;
  box = el; onPick = opts.onPick; opts_ = opts;
  try {
    map = new GLMap({ container: el, style: satStyle(), center: [100.6, 13.4], zoom: 4.6, minZoom: 1.2, maxZoom: OWN ? 15.5 : 18, maxPitch: 70, attributionControl: false, dragRotate: true });
  } catch (e) { console.error(e); map = null; el.classList.add('nogl'); return false; }
  map.addControl(new AttributionControl({ compact: true }), 'top-left');
  map.once('load', () => setTimeout(() => el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'), 4000));
  map.on('style.load', () => { if (base !== 'sat') ST?.icons(map); overlays(); });
  map.on('error', () => {}); // missing tiles are expected offline
  /* a finger or the mouse on the running film takes the map over */
  let from = null; const cv = map.getCanvasContainer();
  cv.addEventListener('pointerdown', e => { from = run && !run.free ? [e.clientX, e.clientY] : null; }, true);
  cv.addEventListener('pointermove', e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) { from = null; free(); } }, true);
  cv.addEventListener('wheel', () => free(), { capture: true, passive: true });
  map.on('click', e => {
    if (onPick?.({ lat: e.lngLat.lat, lng: e.lngLat.lng }) || !ST || base === 'sat' || !opts.onPlace) return;
    const { x, y } = e.point, f = map.queryRenderedFeatures([[x - 8, y - 8], [x + 8, y + 8]], { layers: ST.hits.filter(l => map.getLayer(l)) })[0];
    if (!f) { opts.onPlace(null); return; }
    const [ln, la] = f.geometry.coordinates, p = f.properties; opts.onPlace({ name: p.n, th: p.t || '', cat: p.c, what: p.l || '', lat: la, lng: ln, road: near(ln, la) });
  });
  const zc = () => { const z = map.getZoom() + 1; el.classList.toggle('zfar', z < 4.6); el.classList.toggle('zlo', z < 6.8); el.classList.toggle('zmid', z >= 6.8 && z < 8.2); el.classList.toggle('zhi', z >= 8.2); el.classList.toggle('zst', z >= 13); };
  map.on('zoom', zc); zc();
  map.on('dragstart', pause);
  new ResizeObserver(() => map.resize()).observe(el);
  return true;
}
/* The street a place stands on: the closest named road within about 120 metres. */
function near(ln, la) {
  let best = 120, name = ''; const kx = 111320 * Math.cos(la * R), ky = 110574;
  for (const f of map.querySourceFeatures('st', { sourceLayer: 'transportation_name', filter: ['has', 'n'] })) for (const l of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : []) for (let i = 1; i < l.length; i++) {
    const ax = (l[i - 1][0] - ln) * kx, ay = (l[i - 1][1] - la) * ky, dx = (l[i][0] - l[i - 1][0]) * kx, dy = (l[i][1] - l[i - 1][1]) * ky, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) { best = d; name = f.properties.n; }
  }
  return name;
}
const mark = (html, cls, ll, click, anchor = 'center') => {
  const el = document.createElement(click ? 'button' : 'div'); el.className = cls; el.dir = 'rtl'; el.innerHTML = html;
  if (click) { el.type = 'button'; el.addEventListener('click', e => { e.stopPropagation(); click(); }); }
  return new Marker({ element: el, anchor }).setLngLat(ll).addTo(map);
};
/* d: {legs:[{a,b,kind,booked,icon,title,open}], pins:[{ll,html,open}], hotels, points, labels} */
function draw(d) {
  data = d; if (!map) return;
  pins.forEach(m => m.remove()); labels.forEach(m => m.remove()); pins = []; labels = [];
  d.labels.forEach(l => labels.push(mark(`<span>${l.html}</span>`, 'lbl ' + l.cls, l.ll)));
  d.legs.forEach(l => { if (l.kind !== 'intl') pins.push(mark(l.icon, `mode ${l.kind}${l.booked ? '' : ' todo'}`, at(path(l.a, l.b, l.kind), .5), l.open)); });
  d.points.forEach(p => pins.push(mark(`<i style="background:${p.color}"></i><span>${p.html}</span>`, 'poi' + (p.done ? ' done' : ''), p.ll, p.open)));
  d.hotels.forEach(p => pins.push(mark(p.html, 'hotel', p.ll, p.open, 'bottom')));
  d.pins.forEach(p => pins.push(mark(p.html, 'pin', p.ll, p.open, 'bottom')));
  if (styled && map.getSource('route')) map.getSource('route').setData(fc(d.legs.map(l => line(path(l.a, l.b, l.kind), { kind: l.kind, booked: !!l.booked }))));
  if (!fitted && d.pins.length) { fitted = true; fit(false); }
}
function fit(anim = true) {
  if (!map || !data?.pins.length) return; stop();
  const b = new LngLatBounds(); data.pins.forEach(p => b.extend(p.ll));
  const h = box.clientHeight;
  map.fitBounds(b, { padding: { top: 120, bottom: Math.min(285, h * .42), left: 56, right: 56 }, maxZoom: 9, pitch: 0, bearing: 0, essential: true, duration: anim && !calm() ? 1400 : 0 });
}
/* A whole area from close by: b is [[west, south], [east, north]]. Asked again for the same place, it goes closer to the spot itself. */
let seen = '';
function area(b, ll) {
  if (!map) return; stop(); fitted = true; const sat = base === 'sat', k = b + base, c = map.project(ll), again = seen === k && map.getZoom() > 7.5 && c.x > 0 && c.y > 0 && c.x < box.clientWidth && c.y < box.clientHeight; seen = again ? '' : k;
  if (again) { map.easeTo({ center: ll, zoom: Math.min(map.getZoom() + 2.5, map.getMaxZoom()), essential: true, duration: calm() ? 0 : 1100 }); return; }
  map.fitBounds(b, { padding: { top: 110, bottom: sat ? Math.min(265, box.clientHeight * .4) : 150, left: 24, right: 24 }, maxZoom: 13, pitch: sat ? 30 : 0, bearing: 0, essential: true, duration: calm() ? 0 : 1900 });
}
function fly(ll, zoom = 10.5) { if (!map) return; stop(); if (base !== 'sat') { close(ll, Math.max(zoom, 13)); return; } map.flyTo({ center: ll, zoom, pitch: 55, bearing: -18, essential: true, duration: calm() ? 0 : 2200, offset: [0, -Math.min(110, box.clientHeight * .14)] }); }
function setBase(b) {
  if (!map || b === base) return; stop(); base = b; styled = false;
  map.setMaxZoom(b === 'sat' ? OWN ? 15.5 : 18 : 20);
  if (b !== 'sat') map.jumpTo({ pitch: 0, bearing: 0 });
  map.setStyle(b === 'sat' ? satStyle() : ST ? ST.style() : STREETS, { diff: false }); box.classList.toggle('streets', b !== 'sat'); opts_.onBase?.(b);
}
/* A spot up close on the drawn map. */
function close(ll, zoom = 16.3) { if (!map) return; setBase('streets'); stop(); fitted = true; const far = km([map.getCenter().lng, map.getCenter().lat], ll) > 60; map[far || calm() ? 'jumpTo' : 'flyTo']({ center: ll, zoom, pitch: 0, bearing: 0, essential: true, duration: 1200 }); }
const step = d => map?.easeTo({ zoom: map.getZoom() + d, duration: calm() ? 0 : 260 });

/* ---------- the trip as a timeline ----------
   items: {key,u0,u1,type:'leg',a,b,kind,icon,zoom} or {key,u0,u1,type:'stay',ll}. u is the place on the time axis, in days.
   Every frame is worked out from u alone, so playing, pausing and dragging the bar all show the same thing and nothing waits. */
const mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let run = null, slow = 0, lite = false;
function prep(items) {
  let z = 3.4, p = 0, b = 0, n = 0;
  return items.map(x => {
    const s = { ...x, z0: z, p0: p, b0: b };
    if (s.type === 'leg') {
      const d = km(s.a, s.b); s.path = path(s.a, s.b, s.kind); s.z1 = s.zoom; s.p1 = 50; s.b1 = (n++ % 2 ? 1 : -1) * 14;
      s.mid = d > 3000 ? 2.5 : d > 1000 ? 3.7 : d > 450 ? 5.1 : d > 180 ? 6.2 : 7.9; s.ms = Math.max(2600, Math.min(6500, 1800 + d * .9));
    } else { s.z1 = 9.4; s.p1 = 50; s.b1 = b + 12; s.ms = 3000; }
    z = s.z1; p = s.p1; b = s.b1; return s;
  });
}
const spot = (items, u) => { let i = 0; while (i < items.length - 1 && items[i + 1].u0 <= u) i++; return i; };
function fade(on) { [['r-glow', on ? .12 : .5], ['r-ok', on ? .3 : 1], ['r-todo', on ? .3 : 1]].forEach(([l, o]) => map.getLayer(l) && map.setPaintProperty(l, 'line-opacity', o)); }
function begin(items, on) {
  setBase('sat'); // the flight is seen from above
  run = { items: prep(items), on, u: 0, playing: false, seen: -1 }; box.classList.add('playing'); map.stop(); fade(true);
}
function setItems(items) { // the plan changed while the tour is open: stay at the same place in it
  const r = run, s = r.items[spot(r.items, r.u)], t = (r.u - s.u0) / (s.u1 - s.u0), next = prep(items), n = next.find(x => x.key === s.key);
  r.items = next; r.seen = -1; r.u = n ? n.u0 + t * (n.u1 - n.u0) : Math.min(r.u, next[next.length - 1].u1); show();
}
const line2 = s => line(s.path, { kind: s.kind });
function show(now = 0) {
  const r = run, i = spot(r.items, r.u), s = r.items[i], t = Math.max(0, Math.min(1, (r.u - s.u0) / (s.u1 - s.u0))), leg = s.type === 'leg', e = ease(t), fresh = r.seen !== i;
  if (fresh) {
    r.seen = i; r.past = r.items.slice(0, i).filter(x => x.type === 'leg').map(line2); r.drawn = 0;
    window.TRIP_TILES_READY?.(r.items.slice(i, i + 3).flatMap(x => x.type === 'leg' ? [0, .5, 1].map(k => at(x.path, k)) : [x.ll]))?.catch?.(() => {}); // the next pictures load while this part plays
    if (!r.veh) { const el = document.createElement('div'); el.className = 'veh'; r.veh = new Marker({ element: el, rotationAlignment: 'map', pitchAlignment: 'viewport' }).setLngLat(leg ? s.a : s.ll).addTo(map); }
    r.veh.getElement().innerHTML = leg ? `<div class="${s.kind}">${s.icon}</div>` : '<i class="here"></i>';
  }
  const pos = leg ? at(s.path, e) : s.ll;
  r.veh.setLngLat(pos);
  if (leg) { const fly = /air|intl/.test(s.kind); r.veh.setRotationAlignment(fly ? 'map' : 'viewport').setRotation(fly ? heading(at(s.path, e - .01), at(s.path, e + .01)) : 0); }
  if (r.free) { /* the map stays where the hand left it */ } else if (calm()) { // a steady map, and only the vehicle moves
    if (fresh) { const b = new LngLatBounds(); (s.kind === 'intl' ? [s.a, s.b] : data.pins.map(p => p.ll)).forEach(p => b.extend(p)); const c = map.cameraForBounds(b, { padding: { top: 90, bottom: 180, left: 50, right: 50 }, maxZoom: 9 }); if (c) map.jumpTo({ ...c, pitch: 0, bearing: 0 }); }
  } else {
    const arc = leg ? Math.sin(Math.PI * t) ** .6 : 0, k = leg ? e : t;
    map.jumpTo({ center: pos, zoom: leg ? mix(mix(s.z0, s.z1, e), Math.min(s.mid, s.z0 + .5), arc) : mix(s.z0, s.z1, ease(Math.min(1, t * 2))), pitch: leg ? mix(mix(s.p0, s.p1, e), 30, arc) : mix(s.p0, s.p1, ease(Math.min(1, t * 2))), bearing: mix(s.b0, s.b1, k) });
  }
  if (!r.playing || now - r.drawn > 40 || t === 1) { r.drawn = now; map.getSource('trail')?.setData(fc(leg ? [...r.past, line([...s.path.slice(0, Math.floor(e * (s.path.length - 1)) + 1), pos], { kind: s.kind })] : r.past)); }
  r.on({ key: s.key, u: r.u, playing: r.playing, free: r.free });
}
function tick(now) {
  const r = run; if (!r?.playing) return;
  const gone = r.last ? now - r.last : 16; r.last = now;
  slow = slow * .9 + Math.min(gone, 400) * .1; if (slow > 70 && !lite) { lite = true; map.setTerrain(null); map.setPixelRatio(1); } // a phone that cannot keep up gets a lighter map
  const s = r.items[spot(r.items, r.u)], end = r.items[r.items.length - 1].u1;
  r.u = Math.min(s.u1, r.u + Math.min(gone, 120) / s.ms * (s.u1 - s.u0));
  if (r.u >= end) { stop(); fit(); return; }
  show(now); if (run === r && r.playing) r.raf = requestAnimationFrame(tick);
}
function play(items, on) { if (!map || !items.length) return; if (!run) begin(items, on); const r = run; held(r); if (r.u >= r.items[r.items.length - 1].u1 - .01) r.u = 0; cancelAnimationFrame(r.raf); r.playing = true; r.last = 0; slow = 16; show(); r.raf = requestAnimationFrame(tick); }
function pause() { const r = run; if (!r?.playing) return; r.playing = false; cancelAnimationFrame(r.raf); r.on({ key: r.items[spot(r.items, r.u)].key, u: r.u, playing: false }); }
function seek(items, u, on) { if (!map || !items.length) return; if (!run) begin(items, on); held(run); run.playing = false; cancelAnimationFrame(run.raf); run.u = Math.max(0, Math.min(run.items[run.items.length - 1].u1, u)); show(); }
/* The film stops where it is and the map is free to move by hand. Playing goes on from the same place. */
function free() {
  const r = run; if (!r || r.free) return; r.free = true; r.playing = false; cancelAnimationFrame(r.raf); box.classList.remove('playing'); fade(false);
  r.on({ key: r.items[spot(r.items, r.u)].key, u: r.u, playing: false, free: true });
}
const held = r => { if (r.free) { r.free = false; r.seen = -1; box.classList.add('playing'); fade(true); } };
function stop() {
  const r = run; if (!r) return; run = null; cancelAnimationFrame(r.raf); r.veh?.remove(); box.classList.remove('playing');
  if (lite) { lite = false; map.setPixelRatio(devicePixelRatio); if (base === 'sat' && styled) map.setTerrain({ source: 'dem', exaggeration: 1.3 }); }
  map.getSource('trail')?.setData(fc([])); fade(false); r.on(null);
}
window.TripMap = {
  init, draw, fit, area, free, fly, close, step, setBase, play, pause, seek, stop, setItems, get open() { return !!run; }, get playing() { return !!run?.playing; }, get base() { return base; },
  me(ll) { if (!map) return; if (me) me.setLngLat(ll); else me = mark('<span></span>', 'me', ll); fly(ll, 13); }, cursor(c) { if (map) map.getCanvas().style.cursor = c; }, _map: () => map
};
dispatchEvent(new Event('trip-rerender'));
