// Flow lab: simulated blood sample, a draggable scatter gate, a two-marker plot, and six events with hidden images.
Primer.chrome('flow');
const { $, $$ } = Primer;
const rnd = Primer.rng(17), N = 2500, SPILL = 0.12;
const types = { debris: '#9aa0ad', T: '#2b6fd6', B: '#d6412b', NK: '#1a9a52', mono: '#b06ad6', neut: '#d98a00' };
const lymph = t => t === 'T' || t === 'B' || t === 'NK';

// events: forward scatter, side scatter, true CD3 and CD19 brightness
const ev = [];
const logn = (mu, sd) => 10 ** (mu + sd * rnd.normal());
for (let i = 0; i < N; i++) {
  const u = rnd(); let t, f, s;
  if (u < .12) { t = 'debris'; f = Math.abs(22 + 13 * rnd.normal()); s = Math.abs(18 + 12 * rnd.normal()); }
  else if (u < .42) { const v = rnd(); t = v < .65 ? 'T' : v < .8 ? 'B' : 'NK'; f = 88 + 9 * rnd.normal(); s = 36 + 8 * rnd.normal(); }
  else if (u < .5) { t = 'mono'; f = 128 + 12 * rnd.normal(); s = 84 + 12 * rnd.normal(); }
  else { t = 'neut'; f = 132 + 15 * rnd.normal(); s = 172 + 22 * rnd.normal(); }
  const auto = t === 'mono' || t === 'neut' ? 1.8 : 1.5;
  ev.push({ t, f, s, cd3: t === 'T' ? logn(3.6, .2) : logn(auto, .25), cd19: t === 'B' ? logn(3.4, .2) : logn(auto, .25) });
}

let gate = null, drag = null, truth = false, comp = true, logScale = true;
const W = 440, H = 400, PAD = 34;
const sx = v => PAD + v / 250 * (W - PAD - 8), sy = v => H - PAD - v / 250 * (H - PAD - 8);
const ix = px => (px - PAD) / (W - PAD - 8) * 250, iy = py => (H - PAD - py) / (H - PAD - 8) * 250;
const inGate = e => !gate || (e.f >= gate.x0 && e.f <= gate.x1 && e.s >= gate.y0 && e.s <= gate.y1);
const THR = 10 ** 2.5;

function axes(ctx, xl, yl) {
  ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#555b6b'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(PAD, 8); ctx.lineTo(PAD, H - PAD); ctx.lineTo(W - 8, H - PAD); ctx.stroke();
  ctx.fillStyle = '#555b6b'; ctx.font = '12px ui-monospace, monospace'; ctx.textAlign = 'center';
  ctx.fillText(xl, (W + PAD) / 2, H - 10);
  ctx.save(); ctx.translate(13, (H - PAD) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yl, 0, 0); ctx.restore();
}
function draw() {
  // scatter plot
  let ctx = Primer.canvas($('#scat'), W, H);
  axes(ctx, 'forward scatter (size) →', 'side scatter (granularity) →');
  for (const e of ev) {
    ctx.fillStyle = truth ? types[e.t] : (inGate(e) ? '#33151f' : '#b9bdc4'); ctx.globalAlpha = .55;
    ctx.fillRect(sx(Math.min(249, Math.max(0, e.f))) - 1.5, sy(Math.min(249, Math.max(0, e.s))) - 1.5, 3, 3);
  }
  ctx.globalAlpha = 1;
  const g = drag || gate;
  if (g) { ctx.strokeStyle = '#a2304f'; ctx.lineWidth = 2.5; ctx.strokeRect(sx(g.x0), sy(g.y1), sx(g.x1) - sx(g.x0), sy(g.y0) - sy(g.y1)); }
  if (truth) { ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'left'; [['debris', 40, 12], ['lymphocytes', 100, 22], ['monocytes', 150, 84], ['neutrophils', 160, 215]].forEach(([n, x, y]) => { ctx.fillStyle = '#1d2230'; ctx.fillText(n, sx(x), sy(y)); }); }

  // fluorescence plot of gated events
  ctx = Primer.canvas($('#fluo'), W, H);
  axes(ctx, 'CD3 (T-cell marker) →', 'CD19 (B-cell marker) →');
  const pos = v => logScale ? (Math.log10(Math.max(10, v)) - 1) / 4 : Math.min(1, Math.max(0, v) / 12000);
  const fx = v => PAD + pos(v) * (W - PAD - 8), fy = v => H - PAD - pos(v) * (H - PAD - 8);
  const sel = ev.filter(inGate);
  let nT = 0, nB = 0, nDP = 0;
  for (const e of sel) {
    const c19 = e.cd19 + (comp ? 0 : SPILL * e.cd3);
    const a = e.cd3 > THR, b = c19 > THR; if (a && b) nDP++; else if (a) nT++; else if (b) nB++;
    ctx.fillStyle = truth ? types[e.t] : '#33151f'; ctx.globalAlpha = .55; ctx.fillRect(fx(e.cd3) - 1.5, fy(c19) - 1.5, 3, 3);
  }
  ctx.globalAlpha = 1; ctx.strokeStyle = '#a2304f'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(fx(THR), 8); ctx.lineTo(fx(THR), H - PAD); ctx.moveTo(PAD, fy(THR)); ctx.lineTo(W - 8, fy(THR)); ctx.stroke(); ctx.setLineDash([]);
  if (logScale) { ctx.fillStyle = '#8a8f99'; ctx.font = '10px ui-monospace, monospace'; ctx.textAlign = 'center'; [2, 3, 4].forEach(k => { ctx.fillText('10' + '²³⁴'[k - 2], fx(10 ** k), H - PAD + 12); }); }

  // readouts
  const n = sel.length, nL = sel.filter(e => lymph(e.t)).length, allL = ev.filter(e => lymph(e.t)).length, pct = (a, b) => b ? Math.round(100 * a / b) + ' %' : '–';
  $('#r-n').textContent = n.toLocaleString('en-US'); $('#r-pur').textContent = pct(nL, n); $('#r-rec').textContent = pct(nL, allL);
  $('#r-t').textContent = pct(nT, n); $('#r-b').textContent = pct(nB, n); $('#r-dp').textContent = pct(nDP, n);
  $('#r-pur-box').className = 'stat ' + (gate ? (nL / n > .93 ? 'ok' : nL / n < .8 ? 'warn' : '') : '');
  $('#r-rec-box').className = 'stat ' + (gate ? (nL / allL > .93 ? 'ok' : nL / allL < .8 ? 'warn' : '') : '');
  $('#r-dp-box').className = 'stat ' + (n && nDP / n > .03 ? 'warn' : '');
  $('#fluo-cap').textContent = gate ? `The ${n} cells inside your gate. Dashed lines: the positive/negative thresholds.` : 'No gate yet, so this shows every event, debris and neutrophils included.';
  $('#g-note').innerHTML = !gate ? 'No gate: the "T-cell percentage" is a share of everything in the tube, including debris. The number is meaningless until you say which cells you are counting among.'
    : !comp ? `<b>Compensation is off.</b> ${pct(nDP, n)} of the gated cells now look positive for both markers. They are ordinary T cells whose CD3 dye is leaking into the CD19 detector.`
    : nL / n > .93 && nL / allL > .93 ? '<b>A good lymphocyte gate.</b> About two thirds are T cells, some are B cells, and the cells with neither marker are mostly natural killer cells.'
    : nL / n <= .93 ? 'The gate contains cells that are not lymphocytes. Look at where it overlaps the debris or the monocyte cluster.' : 'The gate is clean but it cuts off part of the lymphocyte cluster. If one cell type sits at the edge, you have just biased your sample.';
}

// drag a rectangle (mouse or touch)
const cv = $('#scat');
const at = e => { const r = cv.getBoundingClientRect(); return [ix((e.clientX - r.left) / r.width * W), iy((e.clientY - r.top) / r.height * H)]; };
let start = null;
cv.onpointerdown = e => { start = at(e); cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (!start) return; const [x, y] = at(e); drag = { x0: Math.max(0, Math.min(start[0], x)), x1: Math.min(250, Math.max(start[0], x)), y0: Math.max(0, Math.min(start[1], y)), y1: Math.min(250, Math.max(start[1], y)) }; draw(); };
cv.onpointerup = () => { if (drag && drag.x1 - drag.x0 > 4 && drag.y1 - drag.y0 > 4) gate = drag; drag = null; start = null; draw(); };
$('#g-demo').onclick = () => { gate = { x0: 66, x1: 110, y0: 14, y1: 58 }; draw(); };
$('#g-clear').onclick = () => { gate = null; draw(); };
const toggle = (id, fn, on, off) => $(id).onclick = () => { const v = fn(); $(id).setAttribute('aria-pressed', v); if (on) $(id).textContent = v ? on : off; draw(); };
toggle('#g-truth', () => truth = !truth);
toggle('#g-comp', () => comp = !comp, 'Compensation on', 'Compensation off');
toggle('#g-log', () => logScale = !logScale, 'Log scale', 'Linear scale');
draw();

// six events: numbers first, images on request. cells: [dx, colour of ring] per cell in the picture
const six = [
  { a: 90, h: 88, cd3: 'high', cd19: 'low', guess: 'T cell', real: 'One T cell', cells: [[0, '#35ff7a']] },
  { a: 86, h: 85, cd3: 'low', cd19: 'high', guess: 'B cell', real: 'One B cell', cells: [[0, '#ff5148']] },
  { a: 174, h: 94, cd3: 'high', cd19: 'high', guess: 'A cell with both markers?', real: 'A T cell and a B cell stuck together', cells: [[-11, '#35ff7a'], [11, '#ff5148']] },
  { a: 21, h: 20, cd3: 'low', cd19: 'low', guess: 'Something small', real: 'Debris, a cell fragment', cells: [[0, null]] },
  { a: 181, h: 92, cd3: 'very high', cd19: 'low', guess: 'An extra-bright T cell?', real: 'Two T cells stuck together', cells: [[-11, '#35ff7a'], [11, '#35ff7a']] },
  { a: 92, h: 90, cd3: 'low', cd19: 'low', guess: 'A lymphocyte with neither marker', real: 'One natural killer cell', cells: [[0, '#666']] }
];
$('#events').innerHTML = '<tr><th>Event</th><th>Pulse area</th><th>Pulse height</th><th>CD3</th><th>CD19</th><th>The numbers suggest</th><th>Image</th><th>What it is</th></tr>' +
  six.map((e, i) => `<tr><td>${i + 1}</td><td>${e.a}</td><td>${e.h}</td><td>${e.cd3}</td><td>${e.cd19}</td><td>${e.guess}</td><td><canvas class="hid" data-i="${i}"></canvas></td><td class="hid"><b>${e.real}</b></td></tr>`).join('');
$$('#events canvas').forEach(c => {
  const e = six[+c.dataset.i], ctx = Primer.canvas(c, 56, 56), small = e.a < 40;
  ctx.fillStyle = '#111'; ctx.fillRect(0, 0, 56, 56);
  for (const [dx, col] of e.cells) {
    const r = small ? 5 : 11;
    ctx.fillStyle = '#3a3f4a'; ctx.beginPath(); ctx.arc(28 + dx, 28, r, 0, 7); ctx.fill();
    if (!small) { ctx.fillStyle = '#2b4fd8'; ctx.beginPath(); ctx.arc(28 + dx, 28, r * .6, 0, 7); ctx.fill(); }
    if (col) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(28 + dx, 28, r, 0, 7); ctx.stroke(); }
  }
});
$('#reveal').onclick = () => { $$('#events .hid').forEach(el => el.classList.remove('hid')); $('#reveal-note').hidden = false; $('#reveal').disabled = true; $('#reveal').textContent = 'Green ring: CD3. Red ring: CD19. Blue: nucleus.'; };

Primer.quiz($('#quiz'), [
  { q: 'A dataset labels 2 % of cells as "CD3+ CD19+ double-positive lymphocytes", a population the textbook does not list. What do you check first?', correct: 1, options: [
    ['Whether the classifier can learn them', 'It probably can, which is the problem. Check what they are before you model them.'],
    ['Compensation and doublets', 'Right. Dye spillover and two cells measured as one are the two classic sources of fake double-positive events.'],
    ['Whether more markers would split them further', 'More markers will not help if the events are artefacts.']] },
  { q: 'You have 2 million cells from 8 patients and want to train a classifier on single cells. How do you build the test set?', correct: 2, options: [
    ['Hold out 20 % of the cells at random', 'Cells from one patient share staining, instrument settings and biology. A random split leaks all of that.'],
    ['Hold out the last 20 % of events of each file', 'Still the same patients on both sides.'],
    ['Hold out whole patients', 'Right. With 8 patients that leaves very few test units, which is the honest size of the dataset.']] },
  { q: 'Why are fluorescence values usually passed through an arcsinh or logicle transform before analysis?', correct: 0, options: [
    ['They span orders of magnitude, and compensation creates values around and below zero', 'Right. A plain logarithm fails at zero and below. These transforms are linear near zero and logarithmic for large values.'],
    ['To make the files smaller', 'File size is unaffected.'],
    ['To remove doublets', 'Doublets are removed by gating on pulse shape, or by looking at images.']] }
]);
