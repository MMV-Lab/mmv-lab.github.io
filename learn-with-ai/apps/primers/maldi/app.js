// MALDI imaging: a synthetic tissue, a raster at four pixel sizes, and ion images with three built-in artefacts.
Primer.chrome('maldi');
const { $, $$ } = Primer;

// ---------- 1. pixel size. Fine map at 10 µm per cell: 200 x 150 = 2.0 mm x 1.5 mm
const FW = 200, FH = 150, rnd = Primer.rng(11), fine = new Float32Array(FW * FH);
const dots = Array.from({ length: 16 }, () => [15 + rnd() * 80, 15 + rnd() * 120, 2 + rnd() * 2.5]);
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
  let v = .12;
  if (x > 108) v = (Math.floor((x + y * .35) / 4) % 2 === 0) ? .85 : .15;          // stripes 40 µm wide
  for (const [cx, cy, r] of dots) if (Math.hypot(x - cx, y - cy) < r) v = 1;       // round structures 40 to 90 µm
  fine[y * FW + x] = v;
}
const sizes = [10, 20, 50, 100];
let size = 20;
function raster() {
  const k = size / 10, W = 600, H = 450, ctx = Primer.canvas($('#ras'), W, H), r = Primer.rng(100 + size), sc = W / FW;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (let by = 0; by < FH; by += k) for (let bx = 0; bx < FW; bx += k) {
    let s = 0, n = 0;
    for (let y = by; y < Math.min(FH, by + k); y++) for (let x = bx; x < Math.min(FW, bx + k); x++) { s += fine[y * FW + x]; n++; }
    const v = Math.max(0, Math.min(1, s / n + r.normal() * .42 / k));               // fewer ions in a small pixel: more noise
    ctx.fillStyle = `rgb(${Math.round(30 + 225 * v)},${Math.round(20 + 190 * v * v)},${Math.round(60 + 60 * (1 - v))})`;
    ctx.fillRect(bx * sc, by * sc, k * sc + .5, k * sc + .5);
  }
  ctx.fillStyle = '#fff'; ctx.fillRect(W - 18 - 500 / 10 * sc, H - 16, 500 / 10 * sc, 3);
  ctx.font = '12px ui-monospace, monospace'; ctx.textAlign = 'right'; ctx.fillText('0.5 mm', W - 18, H - 24);
  const n = (10000 / size) ** 2, sec = n / 20;
  $('#ras-cap').textContent = `${size} µm pixels: ${FW / k} × ${FH / k} pixels for this 2.0 × 1.5 mm field.` + (size >= 50 ? ' The stripes (40 µm) and most round structures are gone.' : size === 10 ? ' Everything is resolved, and everything is noisy.' : ' Structures are resolved with moderate noise.');
  $('#p-n').textContent = n.toLocaleString('en-US');
  $('#p-t').textContent = sec < 3600 ? Math.round(sec / 60) + ' min' : (sec / 3600).toFixed(sec < 36000 ? 1 : 0) + ' h';
  const gb = n * 20000 * 4 / 1e9; $('#p-gb').textContent = gb < 1 ? Math.round(gb * 1000) + ' MB' : Math.round(gb) + ' GB';
  $('#p-s').textContent = size === 100 ? '1' : '1/' + (100 / size) ** 2;
  $$('#px .chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === size));
}
$('#px').innerHTML = sizes.map(s => `<button class="chip" data-s="${s}">${s} µm</button>`).join('');
$$('#px .chip').forEach(b => b.onclick = () => { size = +b.dataset.s; raster(); });
raster();

// ---------- 2. ion images on a 100 x 75 grid
const GW = 100, GH = 75, q = Primer.rng(4);
const region = new Uint8Array(GW * GH), eff = new Float32Array(GW * GH);   // 0 glass, 1 stroma, 2 tumour, 3 necrotic core
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
  const i = y * GW + x, t = Math.hypot((x - 50) / 44, (y - 37) / 31) + .05 * Math.sin(x * .3) * Math.cos(y * .25);
  const tu = Math.hypot((x - 62) / 20, (y - 40) / 17), ne = Math.hypot((x - 64) / 7, (y - 41) / 6);
  region[i] = t >= 1 ? 0 : ne < 1 ? 3 : tu < 1 ? 2 : 1;
  eff[i] = (.55 + .8 * x / GW) * (y > 20 && y < 24 ? .55 : 1);             // uneven matrix: a gradient and one streak
}
// level of each ion in [glass, stroma, tumour, necrosis]
const ions = [
  { mz: 401.1, lv: [1, .25, .25, .2], kind: 'matrix', tip: '<b>Trap: a matrix peak.</b> It is brightest on the bare glass and weaker on the tissue. It tells you about the coating, not the biology. Such peaks are usually removed before analysis.' },
  { mz: 703.6, lv: [0, .8, .8, .5], tip: 'Present in all tissue. Good for checking the tissue outline, useless for telling regions apart.' },
  { mz: 734.6, lv: [0, .12, .9, .25], tip: 'Enriched in the tumour. This is the kind of image people hope for.' },
  { mz: 735.6, lv: [0, .05, .4, .11], kind: 'iso', tip: '<b>Trap: an isotope peak.</b> Exactly one mass unit above 734.6, with the same image at lower intensity. It is the same molecule containing one carbon-13 atom. Counted as a separate feature, it adds redundancy and nothing else.' },
  { mz: 760.6, lv: [0, .85, .15, .1], tip: 'Enriched in the stroma, the supporting tissue around the tumour.' },
  { mz: 772.5, lv: [0, .05, .1, 1], tip: 'Confined to the necrotic core, the dead centre of the tumour. Turn normalisation on and look at the other ions there: because this one dominates the total, they are pushed down.' },
  { mz: 798.54, lv: [0, .1, .8, .2], pair: 7, kind: 'pair', tip: '<b>Trap: two molecules, 0.06 apart.</b> With a narrow window this one sits in the tumour. Switch to the wide window and it merges with its neighbour.' },
  { mz: 798.60, lv: [0, .8, .1, .1], pair: 6, kind: 'pair', tip: '<b>Trap: two molecules, 0.06 apart.</b> With a narrow window this one sits in the stroma. Switch to the wide window and it merges with its neighbour.' }
];
const noise = ions.map(() => Float32Array.from({ length: GW * GH }, () => .85 + .3 * q()));
let sel = 2;
const raw = (k, i) => ions[k].lv[region[i]] * noise[k][i] * (ions[k].kind === 'matrix' ? 1 : eff[i]) + .015 * noise[k][(i * 7) % (GW * GH)];
function value(k, i) {
  const wide = $('#wide').checked;
  let v = raw(k, i) + (wide && ions[k].pair != null ? raw(ions[k].pair, i) : 0);
  if ($('#norm').checked) { let tic = 0; for (let j = 0; j < ions.length; j++) tic += raw(j, i); v = v / tic * 2.2; }
  return v;
}
function ionImage() {
  const SC = 6, ctx = Primer.canvas($('#ion'), GW * SC, GH * SC), wide = $('#wide').checked, ion = ions[sel];
  let mx = 0; const vals = new Float32Array(GW * GH);
  for (let i = 0; i < GW * GH; i++) { vals[i] = value(sel, i); if (vals[i] > mx) mx = vals[i]; }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const v = Math.min(1, vals[y * GW + x] / (mx * .85));
    ctx.fillStyle = `rgb(${Math.round(255 * Math.min(1, v * 1.6))},${Math.round(255 * v * v)},${Math.round(90 * (1 - v) + 40 * v)})`;
    ctx.fillRect(x * SC, y * SC, SC, SC);
  }
  if ($('#outline').checked) {
    ctx.fillStyle = '#fff';
    for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) { const a = region[y * GW + x] > 0; if (a && (!region[y * GW + x - 1] || !region[y * GW + x + 1] || !region[(y - 1) * GW + x] || !region[(y + 1) * GW + x])) ctx.fillRect(x * SC + 2, y * SC + 2, 2, 2); }
  }
  $('#ion-cap').textContent = `Ion image at m/z ${ion.mz.toFixed(ion.mz % 1 ? (ion.kind === 'pair' ? 2 : 1) : 1)}${wide && ion.pair != null ? ' ± 0.1 (both molecules)' : ''}. ${$('#norm').checked ? 'Normalised.' : 'Raw intensity: note the left-to-right gradient and the dark streak.'}`;
  $('#ion-note').innerHTML = ion.tip + ($('#norm').checked ? '' : ' <span class="small">The matrix layer is thinner on the left and along one streak, which dims every tissue ion there. Normalisation corrects most of it.</span>');
  $$('#peaks .chip').forEach((b, i) => b.setAttribute('aria-pressed', i === sel));
  // mean spectrum
  const W = 440, H = 170, c2 = Primer.canvas($('#spec'), W, H), lo = 380, hi = 820, px = m => 14 + (m - lo) / (hi - lo) * (W - 28);
  c2.clearRect(0, 0, W, H); c2.fillStyle = '#d5d8dc'; c2.fillRect(10, H - 26, W - 20, 1);
  c2.font = '10px ui-monospace, monospace'; c2.textAlign = 'center';
  ions.forEach((it, k) => {
    let m = 0; for (let i = 0; i < GW * GH; i += 3) m += raw(k, i); m /= GW * GH / 3;
    const x = px(it.mz) + (it.kind === 'pair' && !wide ? (k === 6 ? -3 : 3) : 0), h = Math.min(120, m * 230);
    c2.fillStyle = k === sel || (wide && ions[sel].pair === k) ? '#3b48a8' : '#9aa0ad'; c2.fillRect(x - 2, H - 26 - h, wide && it.kind === 'pair' ? 8 : 4, h);
    
  });
  c2.fillStyle = '#555b6b'; [400, 500, 600, 700, 800].forEach(m => { c2.fillRect(px(m), H - 26, 1, 4); c2.fillText(m, px(m), H - 10); });
  c2.textAlign = 'left'; c2.fillText('average spectrum, m/z →', 12, 14);
}
$('#peaks').innerHTML = ions.map((it, i) => `<button class="chip" data-i="${i}">${it.mz.toFixed(it.kind === 'pair' ? 2 : 1)}</button>`).join('');
$$('#peaks .chip').forEach(b => b.onclick = () => { sel = +b.dataset.i; ionImage(); });
['norm', 'wide', 'outline'].forEach(id => $('#' + id).onchange = ionImage);
ionImage();

Primer.quiz($('#quiz'), [
  { q: 'An ion is very bright outside the tissue and dim inside it. What is it most likely?', correct: 0, options: [
    ['A matrix signal', 'Right. The matrix covers the whole slide, and tissue suppresses its signal. Exclude such peaks before clustering, or the first cluster you find will be "glass".'],
    ['A lipid that leaked out', 'Molecules can smear a little during coating, but a signal strongest on bare glass comes from the coating itself.'],
    ['A highly abundant tissue metabolite', 'It would be bright on the tissue, not off it.']] },
  { q: 'You go from 50 µm to 10 µm pixels on the same section. What happens to the amount of tissue sampled per pixel?', correct: 2, options: [
    ['It stays the same', 'The laser spot is smaller, so it removes less material.'],
    ['It falls to one fifth', 'Area goes with the square of the side.'],
    ['It falls to one twenty-fifth', 'Right. Twenty-five times fewer molecules per pixel, so weak ions drop into the noise, and the scan takes twenty-five times longer.']] },
  { q: 'You train a tumour classifier on single-pixel spectra from 6 sections and get 99 % accuracy with a random 80/20 split of pixels. How much should you trust it?', correct: 1, options: [
    ['Fully, there are hundreds of thousands of pixels', 'They come from 6 sections. Neighbouring pixels are near-duplicates.'],
    ['Very little, until whole sections or patients are held out', 'Right. A pixel split tests whether the model recognises a slide it has already seen, including its matrix pattern.'],
    ['Not at all, spectra cannot classify tissue', 'They can, and well. The question is how you measured it.']] }
]);
