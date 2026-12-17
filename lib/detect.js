/* Finds PERY signature spots from a page's text items.
   items: [{s, x, xr, by}] where by = distance from page top to the text baseline (pt), x/xr = left/right edge.
   Returns {spots:[{t:'sig'|'mail'|'v', r:[x0,y0,x1,y1]}], flags:{...}} with rects measured from the top-left. */
(function (root) {
  const T = s => s.trim();
  const low = list => list.reduce((a, b) => (!a || b.by > a.by ? b : a), null);
  function detect(kind, items) {
    const spots = [], flags = {};
    const has = q => items.filter(i => i.s.includes(q));
    if (kind === 'a') {
      const lab = low(has('חתימת הלקוח'));
      if (lab) { spots.push({ t: 'sig', r: [lab.x - 56, lab.by - 23.7, lab.x + 6, lab.by + 1.3] }); flags.bottom = true; }
      const e19 = items.find(i => i.s.includes('כתובת דואר אלקטרוני') && i.s.includes('__'));
      if (e19) {
        spots.push({ t: 'mail', r: [e19.xr - 225.8, e19.by - 12, e19.xr - 109.8, e19.by + 3] });
        flags.mail19 = true;
        const cl = low(items.filter(i => T(i.s) === 'הלקוח'));
        if (cl) { spots.push({ t: 'sig', r: [cl.x - 77.7, cl.by - 52.5, cl.x + 22.3, cl.by - 13.5] }); flags.sig19 = true; }
      }
      const only = items.find(i => i.s.includes('בדואר אלקטרוני בלבד'));
      const to = items.find(i => T(i.s) === 'לכתובת');
      if (only && to) {
        spots.push({ t: 'v', r: [502, only.by - 9.6, 517, only.by + 5.4] });
        spots.push({ t: 'mail', r: [to.x - 228.9, to.by - 10.7, to.x - 15.9, to.by + 6.3] });
        flags.invoices = true;
      }
    } else if (kind === 'b') {
      const top = items.find(i => i.s.includes('על החתום'));
      if (top) {
        const cl = items.filter(i => T(i.s) === 'הלקוח' && i.by > top.by).reduce((a, b) => (!a || b.by < a.by ? b : a), null);
        if (cl) { spots.push({ t: 'sig', r: [cl.x - 82, cl.by - 53.1, cl.x + 33, cl.by - 14.1] }); flags.signed = true; }
      }
    } else if (kind === 'c') {
      const l = items.find(i => i.s.includes('חתימת לקוח'));
      if (l) { spots.push({ t: 'sig', r: [l.xr - 127.3, l.by - 33.8, l.xr - 54.3, l.by + 1.2] }); flags.signed = true; }
    }
    return { spots, flags };
  }
  root.detectSpots = detect;
  if (typeof module !== 'undefined') module.exports = detect;
})(typeof window !== 'undefined' ? window : globalThis);
