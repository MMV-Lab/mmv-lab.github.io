// Metabolomics 101: an LC-MS feature map with related signals, and a drift and batch simulation.
Primer.chrome('metabolomics');
const { $, $$ } = Primer;
const H1 = 1.00728, NA = 22.98922, ISO = 1.00335, H2O = 18.01056;

// [name, neutral monoisotopic mass, retention time (min), intensity 0..1, extra signals]. Unnamed = unknown.
const compounds = [
  ['Creatine', 131.0695, 1.1, .7, 'i'], ['Carnitine', 161.1052, 1.5, .8, 'i'], ['Glutamine', 146.0691, 2.0, .75, 'in'],
  ['Arginine', 174.1117, 2.6, .6, 'i'], ['Glucose', 180.0634, 3.1, .9, 'nw'], ['Glutamate', 147.0532, 3.7, .65, 'iw'],
  ['Citrate', 192.0270, 4.4, .55, 'n'], ['Tyrosine', 181.0739, 5.2, .5, 'i'], ['Isoleucine', 131.0946, 6.0, .7, 'i'],
  ['Leucine', 131.0946, 6.5, .75, 'i'], ['Glutathione', 307.0838, 7.1, .6, 'in'], ['Adenosine', 267.0968, 7.8, .45, 'i'],
  ['Phenylalanine', 165.0790, 8.6, .7, 'i'], ['Kynurenine', 208.0848, 9.3, .3, ''], ['Tryptophan', 204.0899, 10.2, .55, 'iw'],
  [null, 243.1470, 2.3, .35, 'i'], [null, 318.2406, 5.7, .4, 'in'], [null, 412.2981, 9.8, .5, 'i'], [null, 286.1305, 8.1, .25, ''],
  [null, 356.2562, 11.0, .45, 'n'], [null, 225.0612, 4.0, .3, 'w']
];
const feats = [];
compounds.forEach(([name, m, rt, a, extra], c) => {
  feats.push({ c, mz: m + H1, rt, a, role: 'Main signal: molecule plus a proton' });
  if (extra.includes('i')) feats.push({ c, mz: m + H1 + ISO, rt, a: a * .28, role: 'Isotope: one carbon-13 atom, +1.003' });
  if (extra.includes('n')) feats.push({ c, mz: m + NA, rt, a: a * .4, role: 'Sodium version: Na⁺ instead of H⁺, +21.982' });
  if (extra.includes('w')) feats.push({ c, mz: m + H1 - H2O, rt, a: a * .33, role: 'Fragment: lost a water molecule, −18.011' });
});
let pick = null;
const W = 600, Hh = 420, PL = 44, PB = 30;
const fx = rt => PL + rt / 12 * (W - PL - 10), fy = mz => Hh - PB - (mz - 100) / 350 * (Hh - PB - 10);
function map() {
  const ctx = Primer.canvas($('#lc'), W, Hh), grp = $('#group').checked;
  ctx.clearRect(0, 0, W, Hh); ctx.font = '11px ui-monospace, monospace'; ctx.fillStyle = '#555b6b'; ctx.textAlign = 'center';
  for (let t = 0; t <= 12; t += 2) { ctx.fillStyle = '#eef0f2'; ctx.fillRect(fx(t), 10, 1, Hh - PB - 10); ctx.fillStyle = '#555b6b'; ctx.fillText(t === 12 ? '12' : t + ' min', fx(t), Hh - 10); }
  ctx.textAlign = 'right'; for (let m = 100; m <= 450; m += 50) { ctx.fillStyle = '#eef0f2'; ctx.fillRect(PL, fy(m), W - PL - 10, 1); ctx.fillStyle = '#555b6b'; ctx.fillText(m, PL - 6, fy(m) + 4); }
  for (const f of feats) {
    const named = compounds[f.c][0] !== null, mine = pick !== null && f.c === pick;
    ctx.beginPath(); ctx.arc(fx(f.rt), fy(f.mz), 3 + 7 * Math.sqrt(f.a), 0, 7);
    ctx.fillStyle = grp ? `hsl(${f.c * 47 % 360} 65% 45%)` : named ? '#3b48a8' : '#9aa0ad';
    ctx.globalAlpha = pick === null || mine ? .85 : .2; ctx.fill(); ctx.globalAlpha = 1;
    if (mine) { ctx.strokeStyle = '#e07318'; ctx.lineWidth = 2.5; ctx.stroke(); }
  }
  $('#f-n').textContent = feats.length; $('#f-m').textContent = compounds.length; $('#f-id').textContent = compounds.filter(c => c[0]).length;
}
function show(c) {
  pick = c; const [name, m, rt] = compounds[c];
  $('#sib-name').textContent = name ? `${name}, at ${rt.toFixed(1)} min` : `Unknown molecule, at ${rt.toFixed(1)} min`;
  const mine = feats.filter(f => f.c === c);
  $('#sib').innerHTML = '<tr><th>m/z</th><th>What this signal is</th></tr>' + mine.map(f => `<tr><td class="mono">${f.mz.toFixed(4)}</td><td>${f.role}</td></tr>`).join('');
  $('#sib-note').innerHTML = (name ? `<b>${mine.length} feature${mine.length > 1 ? 's' : ''}, one molecule.</b> ` : `<b>No database match.</b> The mass and retention time are all that is known. `) +
    (name === 'Leucine' || name === 'Isoleucine' ? 'Its twin with the identical mass leaves the column half a minute apart. Without the column they would be one signal.' : mine.length > 1 ? 'In the data table these are separate, strongly correlated columns.' : 'This one happens to give a single signal.');
  map();
}
$('#lc').onclick = e => {
  const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * Hh;
  let best = null, bd = 22;
  for (const f of feats) { const d = Math.hypot(fx(f.rt) - x, fy(f.mz) - y); if (d < bd) { bd = d; best = f; } }
  if (best) show(best.c);
};
$('#group').onchange = map;
map();

// ---------- drift and batches: 60 injections, 3 batches of 20, a QC sample every 6th injection
const NINJ = 60, TRUE_FC = 1.3, QC_LEVEL = 1.15, batchGain = [1.15, .92, .72];
let order = 'random';
function simulate() {
  const d = +$('#d').value, r = Primer.rng(8), slots = [];
  for (let i = 0; i < NINJ; i++) if (i % 6 !== 0) slots.push(i);
  let labels = slots.map((_, k) => k < slots.length / 2 ? 1 : 0);                     // 1 = patient
  if (order === 'random') for (let i = labels.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [labels[i], labels[j]] = [labels[j], labels[i]]; }
  const pts = []; let k = 0;
  for (let i = 0; i < NINJ; i++) {
    const b = Math.floor(i / 20), sens = batchGain[b] * (1 - d * (i % 20) / 20), qc = i % 6 === 0;
    const kind = qc ? 'qc' : labels[k++] ? 'case' : 'ctrl';
    const level = qc ? QC_LEVEL : (kind === 'case' ? TRUE_FC : 1) * Math.exp(.16 * r.normal());
    pts.push({ i, b, kind, y: level * sens * Math.exp(.03 * r.normal()) });
  }
  if ($('#fix').checked) for (let b = 0; b < 3; b++) {                                 // per batch: line through the QC injections
    const q = pts.filter(p => p.b === b && p.kind === 'qc'), n = q.length, mx = q.reduce((a, p) => a + p.i, 0) / n, my = q.reduce((a, p) => a + p.y, 0) / n;
    const slope = q.reduce((a, p) => a + (p.i - mx) * (p.y - my), 0) / q.reduce((a, p) => a + (p.i - mx) ** 2, 0);
    pts.filter(p => p.b === b).forEach(p => p.y = p.y / (my + slope * (p.i - mx)) * QC_LEVEL);
  }
  return pts;
}
function drift() {
  const pts = simulate(), DW = 600, DH = 340, ctx = Primer.canvas($('#drift'), DW, DH), top = 1.9;
  const x = i => 40 + i / (NINJ - 1) * (DW - 54), y = v => DH - 28 - Math.min(top, v) / top * (DH - 40);
  ctx.clearRect(0, 0, DW, DH); ctx.font = '11px ui-monospace, monospace';
  [.5, 1, 1.5].forEach(v => { ctx.fillStyle = '#eef0f2'; ctx.fillRect(40, y(v), DW - 54, 1); ctx.fillStyle = '#555b6b'; ctx.textAlign = 'right'; ctx.fillText(v.toFixed(1), 34, y(v) + 4); });
  [19.5, 39.5].forEach(v => { ctx.fillStyle = '#9aa0ad'; ctx.fillRect(x(v), 10, 1.5, DH - 38); });
  ctx.textAlign = 'center'; ctx.fillStyle = '#555b6b'; ['batch 1', 'batch 2', 'batch 3'].forEach((t, b) => ctx.fillText(t, x(b * 20 + 9.5), DH - 8));
  for (const p of pts) {
    if (p.kind === 'qc') { ctx.fillStyle = '#1d2230'; ctx.fillRect(x(p.i) - 4, y(p.y) - 4, 8, 8); }
    else { ctx.beginPath(); ctx.arc(x(p.i), y(p.y), 4.5, 0, 7); ctx.fillStyle = p.kind === 'case' ? '#d2433b' : '#2b6fd6'; ctx.globalAlpha = .8; ctx.fill(); ctx.globalAlpha = 1; }
  }
  const mean = k => { const v = pts.filter(p => p.kind === k).map(p => p.y); return v.reduce((a, b) => a + b, 0) / v.length; };
  const qv = pts.filter(p => p.kind === 'qc').map(p => p.y), qm = mean('qc'), cv = Math.sqrt(qv.reduce((a, v) => a + (v - qm) ** 2, 0) / (qv.length - 1)) / qm;
  const fc = mean('case') / mean('ctrl'), off = Math.abs(fc - TRUE_FC), fixed = $('#fix').checked;
  $('#d-o').textContent = Math.round(+$('#d').value * 100) + ' % per batch';
  $('#m-fc').textContent = fc.toFixed(2); $('#m-fc-box').className = 'stat ' + (off < .08 ? 'ok' : off > .2 ? 'warn' : '');
  $('#m-cv').textContent = Math.round(cv * 100) + ' %'; $('#m-cv-box').className = 'stat ' + (cv < .1 ? 'ok' : cv > .2 ? 'warn' : '');
  $('#m-note').innerHTML = fixed ? '<b>Corrected.</b> The quality-control sample is identical every time, so any change in it is the instrument. Dividing it out flattens drift and batch jumps, and the true difference reappears.'
    : order === 'blocked' ? `<b>Run order is confounded with the groups.</b> Patients were measured on a fresh instrument, controls on a tired one. The measured ratio of ${fc.toFixed(2)} mixes biology with drift, and no statistical test can separate them afterwards. A classifier would happily learn it.`
    : 'With a randomised order the drift hits both groups alike. The ratio is roughly right, but the drift adds scatter that hides weaker effects. A common quality rule discards any feature whose quality-control spread exceeds 20 to 30 %.';
}
$('#d').oninput = drift; $('#fix').onchange = drift;
$$('#order .chip').forEach(b => b.onclick = () => { order = b.dataset.o; $$('#order .chip').forEach(o => o.setAttribute('aria-pressed', o === b)); drift(); });
drift();

Primer.quiz($('#quiz'), [
  { q: 'Your model ranks three features as top predictors. They have the same retention time, and their m/z values are 205.097, 206.101 and 227.079. What are you looking at?', correct: 1, options: [
    ['Three metabolites of one pathway', 'Pathway neighbours are different molecules and leave the column at different times.'],
    ['One molecule seen three times', 'Right. Same retention time, +1.003 (isotope) and +21.982 (sodium instead of a proton). It is tryptophan, counted three times.'],
    ['Three contaminants', 'Nothing suggests contamination. The mass differences are the textbook signature of one compound.']] },
  { q: '30 % of the values of a feature are missing, all of them in the control group. What is the most sensible reading?', correct: 0, options: [
    ['The level in controls is below the detection limit', 'Right. The missingness is the signal. Replacing those values with the feature mean would erase a real difference.'],
    ['The control samples were lost', 'Then every feature would be missing for them, not just one.'],
    ['Random instrument failure', 'Random failures would not line up with one group.']] },
  { q: 'A study measured all patients in March and all controls in June and reports 200 "significant" metabolites. What is the main concern?', correct: 2, options: [
    ['The sample size', 'Size matters, but there is a more basic flaw.'],
    ['Too many features for the number of samples', 'True of almost every omics study, and not the main issue here.'],
    ['Group and batch cannot be told apart', 'Right. Instrument state, storage time and season differ between the groups. No correction can rescue a design in which group and batch coincide.']] }
]);
