// Split it right: grouped synthetic data, a 1-nearest-neighbour classifier, and three ways to estimate accuracy.
Primer.chrome('leakage');
const { $, $$ } = Primer;
const D = 12;

// Returns tiles as {x: Float32Array(D), y: 0|1, g: patient index}
function make(P, T, a, b, seed, offset = 0) {
  const r = Primer.rng(seed), out = [];
  for (let p = 0; p < P; p++) {
    const y = p % 2, sig = Array.from({ length: D }, () => r.normal() * a);
    for (let t = 0; t < T; t++) {
      const x = new Float32Array(D);
      for (let k = 0; k < D; k++) x[k] = sig[k] + r.normal();
      x[0] += y * b;
      out.push({ x, y, g: p + offset });
    }
  }
  return out;
}
function accuracy(train, test) {
  let ok = 0;
  for (const q of test) {
    let best = Infinity, lab = 0;
    for (const s of train) {
      let d = 0;
      for (let k = 0; k < D; k++) { const e = q.x[k] - s.x[k]; d += e * e; if (d >= best) break; }
      if (d < best) { best = d; lab = s.y; }
    }
    if (lab === q.y) ok++;
  }
  return ok / test.length;
}
function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function run() {
  const a = +$('#a').value, b = +$('#b').value, P = +$('#p').value, T = +$('#t').value;
  $('#a-o').textContent = a.toFixed(1) + ' σ'; $('#b-o').textContent = b.toFixed(1) + ' σ'; $('#p-o').textContent = P; $('#t-o').textContent = T;
  const data = make(P, T, a, b, 42), r = Primer.rng(99), REP = 6;
  let accTile = 0, accPat = 0;
  for (let i = 0; i < REP; i++) {
    // random split of tiles, 80 / 20
    const s = shuffle(data, r), cut = Math.round(s.length * .8);
    accTile += accuracy(s.slice(0, cut), s.slice(cut));
    // split by patient: hold out 20 % of the patients, half of them diseased
    const nHold = Math.max(2, Math.round(P * .2 / 2) * 2);
    const sick = shuffle([...Array(P).keys()].filter(g => g % 2 === 1), r).slice(0, nHold / 2);
    const well = shuffle([...Array(P).keys()].filter(g => g % 2 === 0), r).slice(0, nHold / 2);
    const held = new Set([...sick, ...well]);
    accPat += accuracy(data.filter(d => !held.has(d.g)), data.filter(d => held.has(d.g)));
  }
  accTile /= REP; accPat /= REP;
  const accNew = accuracy(data, make(40, 8, a, b, 4242, 1000));
  const pct = v => Math.round(v * 100) + ' %';
  $('#s-tile b').textContent = pct(accTile); $('#s-pat b').textContent = pct(accPat); $('#s-new b').textContent = pct(accNew);
  const gap = accTile - accNew;
  $('#s-tile').className = 'stat ' + (gap > .08 ? 'warn' : 'ok'); $('#s-pat').className = 'stat ok'; $('#s-new').className = 'stat';
  $('#verdict').innerHTML = gap > .08
    ? `<b>The random split overstates accuracy by ${Math.round(gap * 100)} points.</b> ${b === 0 ? 'There is no disease signal in these data at all. Everything above 50 % is patient recognition.' : 'The patient-level split lands close to the truth.'}`
    : `<b>Both estimates agree with reality.</b> ${a < .4 ? 'Without a patient signature, tiles from one patient are no more alike than tiles from different patients, so nothing can leak.' : 'Here the disease signal dominates the patient signature.'}`;
  scatter(data, P);
}

const W = 600, H = 400;
function scatter(data, P) {
  const ctx = Primer.canvas($('#scat'), W, H);
  ctx.clearRect(0, 0, W, H);
  let m = 1; for (const d of data) m = Math.max(m, Math.abs(d.x[0]), Math.abs(d.x[1]));
  const sx = v => W / 2 + v / m * (W / 2 - 14), sy = v => H / 2 - v / m * (H / 2 - 14);
  ctx.strokeStyle = '#e6e8ea'; ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
  for (const d of data) {
    const col = `hsl(${Math.round(d.g * 360 / P * 7) % 360} 65% 42%)`;
    ctx.beginPath(); ctx.arc(sx(d.x[0]), sy(d.x[1]), 3.4, 0, 7);
    if (d.y) { ctx.fillStyle = col; ctx.globalAlpha = .8; ctx.fill(); } else { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.globalAlpha = .9; ctx.stroke(); }
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#555b6b'; ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'right';
  ctx.fillText('disease axis →', W - 8, H / 2 - 6);
}

['a', 'b', 'p', 't'].forEach(id => $('#' + id).oninput = run);
$$('[data-preset]').forEach(btn => btn.onclick = () => { const [b, a] = btn.dataset.preset.split(','); $('#b').value = b; $('#a').value = a; run(); });
run();

Primer.quiz($('#quiz'), [
  { q: 'You have 200 whole-slide images from 50 patients, cut into 100 000 tiles. How should the test set be built?', correct: 2, options: [
    ['Pick 20 % of the tiles at random', 'Tiles from one slide share stain, scanner and tissue. Nearly every test tile would have siblings in training.'],
    ['Pick 20 % of the slides at random', 'Better, but one patient has four slides on average. Slides of a patient still share biology and often a staining batch.'],
    ['Pick 20 % of the patients and take all their tiles', 'Right. The claim will be about new patients, so the patient is the unit to hold out.']] },
  { q: 'A colleague standardises all features to zero mean and unit variance, then splits into train and test. Is that a problem?', correct: 0, options: [
    ['Yes. The test data influenced the preprocessing', 'Right. Usually the effect is small, but with feature selection or batch correction done the same way it can be large. Fit on the training part, apply to the test part.'],
    ['No. Standardisation does not use labels', 'It does not need labels to leak. The test distribution has still shaped the training input.'],
    ['Only if the classes are imbalanced', 'Class balance is a separate issue.']] },
  { q: 'Patient-level cross-validation gives 91 %. At a second hospital the model reaches 68 %. What does that tell you?', correct: 1, options: [
    ['The second hospital has bad data', 'Different is not bad. Their scanner, stain or patient mix differs from yours.'],
    ['The split tested new patients, not new sites', 'Right. Everything shared within your hospital was still on both sides of the split. Holding out whole sites measures that gap.'],
    ['Cross-validation is unreliable', 'It answered the question it was asked, which was about new patients from the same source.']] }
]);
