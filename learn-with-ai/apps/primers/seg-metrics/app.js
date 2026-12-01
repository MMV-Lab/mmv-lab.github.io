// Metric bench: synthetic cells, controllable segmentation errors, and four metrics computed live.
Primer.chrome('seg-metrics');
const { $, $$ } = Primer;
const GW = 240, GH = 160, SC = 2.5;

// ground truth: circles, some of them touching a neighbour
const rnd = Primer.rng(3), cells = [];
for (let tries = 0; cells.length < 9 && tries < 4000; tries++) {
  const r = 9 + rnd() * 9, x = r + 6 + rnd() * (GW - 2 * r - 12), y = r + 6 + rnd() * (GH - 2 * r - 12);
  if (cells.every(c => Math.hypot(c.x - x, c.y - y) > c.r + r + 16)) cells.push({ x, y, r });
}
for (let k = 0, added = 0; k < 60 && added < 8; k++) { // touching partners
  const c = cells[k % 9], r = 7 + rnd() * 8, a = rnd() * 6.283, x = c.x + Math.cos(a) * (c.r + r - 1.5), y = c.y + Math.sin(a) * (c.r + r - 1.5);
  if (x < r + 3 || y < r + 3 || x > GW - r - 3 || y > GH - r - 3) continue;
  if (cells.every(o => o === c || Math.hypot(o.x - x, o.y - y) > o.r + r + 5)) { cells.push({ x, y, r }); added++; }
}
const bySize = cells.map((c, i) => i).sort((a, b) => cells[a].r - cells[b].r);

// label map: each pixel goes to the circle it lies deepest inside (0 = background)
function labels(list, groupOf, splitSet) {
  const L = new Int16Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    let best = 1, lab = 0;
    for (const c of list) {
      if (c.r <= 0) continue;
      const d = Math.hypot(x - c.x, y - c.y) / c.r;
      if (d < best) { best = d; lab = groupOf(c) * 2 + 1 + (splitSet && splitSet.has(c.i) && x > c.x + c.r * .3 ? 1 : 0); }
    }
    L[y * GW + x] = lab;
  }
  return L;
}
const gt = labels(cells.map((c, i) => ({ ...c, i })), c => c.i);
const gtEdge = new Uint8Array(GW * GH);
for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
  const v = gt[y * GW + x];
  if (v && (gt[y * GW + x - 1] !== v || gt[y * GW + x + 1] !== v || gt[(y - 1) * GW + x] !== v || gt[(y + 1) * GW + x] !== v)) gtEdge[y * GW + x] = 1;
}

function predict(o) {
  let list = cells.map((c, i) => ({ x: c.x + o.shift, y: c.y, r: c.r + o.grow, i }));
  if (o.miss) { const gone = new Set(bySize.slice(0, 3)); list = list.filter(c => !gone.has(c.i)); }
  const parent = cells.map((_, i) => i), find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
  if (o.merge) for (const a of list) for (const b of list)
    if (a.i < b.i && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + 2) parent[find(a.i)] = find(b.i);
  return labels(list, c => find(c.i), o.split ? new Set(bySize.slice(-3)) : null);
}

function metrics(pr) {
  const aG = new Map(), aP = new Map(), inter = new Map();
  let fgG = 0, fgP = 0, both = 0;
  for (let k = 0; k < gt.length; k++) {
    const g = gt[k], p = pr[k];
    if (g) { fgG++; aG.set(g, (aG.get(g) || 0) + 1); }
    if (p) { fgP++; aP.set(p, (aP.get(p) || 0) + 1); }
    if (g && p) { both++; const key = g * 1000 + p; inter.set(key, (inter.get(key) || 0) + 1); }
  }
  let tp = 0, sumIoU = 0;
  for (const [key, n] of inter) {
    const g = Math.floor(key / 1000), p = key % 1000, iou = n / (aG.get(g) + aP.get(p) - n);
    if (iou > .5) { tp++; sumIoU += iou; }
  }
  const fp = aP.size - tp, fn = aG.size - tp;
  return { dice: 2 * both / (fgG + fgP), f1: 2 * tp / (2 * tp + fp + fn), pq: sumIoU / (tp + .5 * fp + .5 * fn), nP: aP.size, nG: aG.size };
}

const cv = $('#view'), ctx = Primer.canvas(cv, GW * SC, GH * SC);
const off = document.createElement('canvas'); off.width = GW; off.height = GH;
const octx = off.getContext('2d');
const hue = lab => (lab * 67) % 360;
function hsl(h) { // h in degrees, fixed saturation and lightness
  const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (.55 - .38 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
function update() {
  const o = { grow: +$('#grow').value, shift: +$('#shift').value, merge: $('#merge').checked, miss: $('#miss').checked, split: $('#split').checked };
  $('#grow-o').textContent = (o.grow > 0 ? '+' : '') + o.grow + ' px'; $('#shift-o').textContent = o.shift + ' px';
  const pr = predict(o), img = octx.createImageData(GW, GH);
  for (let k = 0; k < pr.length; k++) {
    const c = gtEdge[k] ? [255, 255, 255] : pr[k] ? hsl(hue(pr[k])) : [12, 16, 22];
    img.data.set([c[0], c[1], c[2], 255], k * 4);
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, GW * SC, GH * SC);
  const m = metrics(pr), f = v => v.toFixed(2);
  const set = (id, txt, v) => { $(id + ' b').textContent = txt; $(id).className = 'stat ' + (v >= .9 ? 'ok' : v < .7 ? 'warn' : ''); };
  set('#m-dice', f(m.dice), m.dice); set('#m-f1', f(m.f1), m.f1); set('#m-pq', f(m.pq), m.pq);
  set('#m-n', `${m.nP} / ${m.nG}`, m.nP === m.nG ? 1 : .5);
  const msg = [];
  if (o.merge) msg.push('<b>Merging</b> leaves every foreground pixel in place, so Dice does not move. A merged pair usually turns two hits into one false alarm and two misses.');
  if (o.split) msg.push('<b>Splitting</b> is also invisible to Dice. The larger fragment may still match its true cell, with a worse outline. The smaller fragment is an extra object: a false alarm.');
  if (o.miss) msg.push('<b>Small cells</b> hold few pixels. Missing three of them barely dents Dice but removes three cells from every count.');
  if (o.merge && o.split) msg.push('Look at the count: merges and splits cancel, and the total can look right for the wrong reasons.');
  if (o.grow) msg.push(`<b>A boundary error of ${Math.abs(o.grow)} px</b> hits small cells hardest: their area changes by a larger fraction, and they are the first to fall below the IoU threshold.`);
  if (o.shift) msg.push('<b>A shift</b> lowers everything smoothly at first, then hits drop out one by one as each cell falls below an IoU of 0.5.');
  $('#verdict').innerHTML = msg.join(' ') || 'A perfect prediction: every metric reads 1.00. Now break something.';
}
['grow', 'shift', 'merge', 'miss', 'split'].forEach(id => $('#' + id).oninput = update);
$('#reset').onclick = () => { $('#grow').value = 0; $('#shift').value = 0; ['merge', 'miss', 'split'].forEach(id => $('#' + id).checked = false); update(); };
update();

Primer.quiz($('#quiz'), [
  { q: 'Model A has Dice 0.94, model B has Dice 0.91. The biologist wants cell counts in dense tissue. Which model is better?', correct: 2, options: [
    ['Model A, by three points', 'Dice does not see merged cells, and merges are exactly what goes wrong in dense tissue.'],
    ['Model B, lower Dice often means sharper boundaries', 'There is no such rule. You need a metric that looks at objects.'],
    ['Cannot be told from Dice', 'Right. Compare instance-level detection scores, or the counts themselves, on dense regions.']] },
  { q: 'Why is an IoU threshold of 0.5 a popular choice for matching?', correct: 0, options: [
    ['Above 0.5, a predicted object can match at most one true object', 'Right. Two disjoint true objects cannot both cover more than half of the union with the same prediction, so matching becomes unambiguous.'],
    ['Because 0.5 is the midpoint of the scale', 'The reason is geometric, not cosmetic.'],
    ['It is the human agreement level', 'Annotator agreement varies by task and is usually reported separately.']] },
  { q: 'A model shrinks every cell outline by one pixel. Cells have a radius of about 5 pixels. Roughly how much area is lost?', correct: 1, options: [
    ['About 5 %', 'Area goes with the square of the radius: (4 / 5)² = 0.64.'],
    ['About 36 %', 'Right. One pixel is a fifth of the radius, and the area falls to 64 %. Any size measurement downstream inherits that bias.'],
    ['About 80 %', 'That would need the radius to shrink to less than half.']] }
]);
