/* How the page looks for the person holding this device: colours, text size and accessibility. Kept in this browser only. */
{
  const KEY = 'thai-look', DEF = { theme: 'auto', size: 1, contrast: false, still: null, links: false, plain: false }, SIZES = [1, 1.15, 1.3, 1.5];
  const root = document.documentElement, night = matchMedia('(prefers-color-scheme:dark)'), motion = matchMedia('(prefers-reduced-motion:reduce)');
  let v = { ...DEF };
  const clean = o => ({ theme: ['light', 'dark'].includes(o.theme) ? o.theme : 'auto', size: SIZES.includes(o.size) ? o.size : 1, still: typeof o.still === 'boolean' ? o.still : null, ...Object.fromEntries(['contrast', 'links', 'plain'].map(k => [k, o[k] === true])) });
  const still = () => v.still ?? motion.matches; // follows the device until it is chosen here
  const load = s => { try { v = clean(JSON.parse(s) || {}); } catch (e) { v = { ...DEF }; } };
  try { load(localStorage.getItem(KEY)); } catch (e) {}
  const dark = () => v.theme !== 'auto' ? v.theme === 'dark' : root.dataset.theme ? root.dataset.theme === 'dark' : night.matches;
  const apply = () => {
    v.theme === 'auto' ? delete root.dataset.look : root.dataset.look = v.theme;
    root.style.setProperty('--fz', v.size); root.style.setProperty('--fzc', Math.min(v.size, 1.15));
    for (const k of ['contrast', 'links', 'plain']) root.toggleAttribute('data-' + k, v[k]); root.toggleAttribute('data-still', still());
    root.toggleAttribute('data-night', dark()); // only picks the sun or the moon on the button
  };
  const set = o => { v = clean({ ...v, ...o }); apply(); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  window.LOOK = { SIZES, get: () => ({ ...v, still: still() }), set, reset: () => set(DEF), dark, still, byDevice: () => v.still == null && motion.matches };
  apply();
  night.addEventListener('change', apply); motion.addEventListener('change', apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('storage', e => { if (e.key === KEY) { load(e.newValue); apply(); } }); // another tab of the same page
}
