// Fluorescence 101: stylised spectra, four channels, and the resulting mixing matrix.
Primer.chrome('fluorescence');
const { $, $$ } = Primer;

// ex/em peaks in nm; s = [ex sigma blue side, ex sigma red side, em sigma blue side, em sigma red side]
const fluors = [
  { id: 'dapi', name: 'DAPI', ex: 358, em: 461, col: '#3b6fe0', on: true, s: [30, 28, 26, 46] },
  { id: 'af488', name: 'Alexa 488', ex: 495, em: 519, col: '#1a9a52', on: true, s: [28, 11, 13, 30] },
  { id: 'cy3', name: 'Cy3', ex: 550, em: 570, col: '#d98a00', on: true, s: [28, 11, 13, 30] },
  { id: 'mch', name: 'mCherry', ex: 587, em: 610, col: '#d2433b', on: false, s: [30, 13, 15, 34] },
  { id: 'af647', name: 'Alexa 647', ex: 650, em: 668, col: '#8b2fb3', on: true, s: [30, 11, 12, 30] }
];
const chans = [
  { name: 'Ch 1', laser: 405, ctr: 450, wid: 50 },
  { name: 'Ch 2', laser: 488, ctr: 525, wid: 50 },
  { name: 'Ch 3', laser: 561, ctr: 595, wid: 50 },
  { name: 'Ch 4', laser: 640, ctr: 690, wid: 50 }
];
let sel = 1;

const asym = (x, mu, sl, sr) => Math.exp(-0.5 * ((x - mu) / (x < mu ? sl : sr)) ** 2);
const exAt = (f, x) => asym(x, f.ex, f.s[0], f.s[1]);
const emAt = (f, x) => asym(x, f.em, f.s[2], f.s[3]);
function collected(f, c) { // fraction of the emission that falls inside the filter band
  let inBand = 0, all = 0;
  for (let x = 380; x <= 800; x += 1) { const v = emAt(f, x); all += v; if (Math.abs(x - c.ctr) <= c.wid / 2) inBand += v; }
  return inBand / all;
}
function signal(f, c) {
  const simul = $('#simul').checked;
  const exc = simul ? Math.min(1, chans.reduce((a, k) => a + exAt(f, k.laser), 0)) : exAt(f, c.laser);
  return exc * collected(f, c);
}

const W = 620, H = 300, X0 = 380, X1 = 780, PADB = 26;
const cv = $('#plot'), ctx = Primer.canvas(cv, W, H);
const px = x => (x - X0) / (X1 - X0) * W, py = v => H - PADB - v * (H - PADB - 14);
function plot() {
  ctx.clearRect(0, 0, W, H);
  // axis
  ctx.fillStyle = '#555b6b'; ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'center';
  for (let x = 400; x <= 750; x += 50) { ctx.fillText(x + ' nm', px(x), H - 8); ctx.fillStyle = '#e6e8ea'; ctx.fillRect(px(x), 10, 1, H - PADB - 10); ctx.fillStyle = '#555b6b'; }
  // filter bands
  chans.forEach((c, i) => {
    ctx.fillStyle = i === sel ? 'rgba(11,110,117,.20)' : 'rgba(0,0,0,.05)';
    ctx.fillRect(px(c.ctr - c.wid / 2), 10, px(c.ctr + c.wid / 2) - px(c.ctr - c.wid / 2), H - PADB - 10);
    if (i === sel) { ctx.strokeStyle = '#0b6e75'; ctx.lineWidth = 1.5; ctx.strokeRect(px(c.ctr - c.wid / 2), 10, px(c.ctr + c.wid / 2) - px(c.ctr - c.wid / 2), H - PADB - 10); }
  });
  // spectra
  fluors.filter(f => f.on).forEach(f => {
    ctx.beginPath(); ctx.moveTo(px(X0), py(0));
    for (let x = X0; x <= X1; x += 2) ctx.lineTo(px(x), py(emAt(f, x)));
    ctx.lineTo(px(X1), py(0)); ctx.closePath();
    ctx.globalAlpha = .22; ctx.fillStyle = f.col; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = f.col; ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.beginPath(); for (let x = X0; x <= X1; x += 2) ctx[x === X0 ? 'moveTo' : 'lineTo'](px(x), py(emAt(f, x))); ctx.stroke();
    ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); for (let x = X0; x <= X1; x += 2) ctx[x === X0 ? 'moveTo' : 'lineTo'](px(x), py(exAt(f, x))); ctx.stroke();
    ctx.setLineDash([]);
  });
  // lasers
  const simul = $('#simul').checked;
  chans.forEach((c, i) => {
    const active = simul || i === sel;
    ctx.strokeStyle = active ? '#1d2230' : '#b9bdc4'; ctx.lineWidth = active ? 2.5 : 1;
    ctx.beginPath(); ctx.moveTo(px(c.laser), 10); ctx.lineTo(px(c.laser), H - PADB); ctx.stroke();
    ctx.fillStyle = active ? '#1d2230' : '#8a8f99'; ctx.textAlign = 'left'; ctx.fillText(c.laser, px(c.laser) + 3, 20);
  });
}

function table() {
  const on = fluors.filter(f => f.on);
  let h = `<tr><th>Channel</th>${on.map(f => `<th style="color:${f.col}">${f.name}</th>`).join('')}<th>Purity</th></tr>`;
  chans.forEach((c, i) => {
    const v = on.map(f => signal(f, c)), sum = v.reduce((a, b) => a + b, 0), mx = Math.max(0, ...v);
    const pur = sum > 0.005 ? Math.round(100 * mx / sum) : null;
    h += `<tr${i === sel ? ' style="background:var(--tint)"' : ''}><td><b>${c.name}</b><br><span class="small">${c.laser} → ${c.ctr}/${c.wid}</span></td>${v.map(x =>
      `<td style="background:rgba(11,110,117,${(x * .75).toFixed(2)});${x > .45 ? 'color:#fff;' : ''}${x === mx && x > .01 ? 'font-weight:700' : ''}">${x < .005 ? '·' : Math.round(x * 100)}</td>`).join('')}<td><b style="color:${pur === null ? 'inherit' : pur >= 90 ? 'var(--good)' : pur >= 70 ? '#8a5200' : 'var(--bad)'}">${pur === null ? 'empty' : pur + ' %'}</b></td></tr>`;
  });
  $('#mix').innerHTML = h;
}

function sync() {
  const c = chans[sel];
  $('#ctr').value = c.ctr; $('#wid').value = c.wid;
  $('#ctr-o').textContent = c.ctr + ' nm'; $('#wid-o').textContent = c.wid + ' nm';
  $$('#chans .chip').forEach((b, i) => b.setAttribute('aria-pressed', i === sel));
  $$('#fluors .chip').forEach((b, i) => b.setAttribute('aria-pressed', fluors[i].on));
  plot(); table();
}
$('#fluors').innerHTML = fluors.map((f, i) => `<button class="chip" data-i="${i}">${f.name}</button>`).join('');
$$('#fluors .chip').forEach(b => b.onclick = () => { const f = fluors[+b.dataset.i]; f.on = !f.on; sync(); });
$('#chans').innerHTML = chans.map((c, i) => `<button class="chip" data-i="${i}">${c.name} · ${c.laser} nm laser</button>`).join('');
$$('#chans .chip').forEach(b => b.onclick = () => { sel = +b.dataset.i; sync(); });
$('#ctr').oninput = e => { chans[sel].ctr = +e.target.value; sync(); };
$('#wid').oninput = e => { chans[sel].wid = +e.target.value; sync(); };
$('#simul').onchange = sync;
sync();

Primer.quiz($('#quiz'), [
  { q: 'A 488 nm laser hits a sample stained only with Alexa 647. What do you expect?', correct: 2, options: [
    ['A strong far-red signal', '488 nm is far outside the excitation range of Alexa 647, so almost nothing is absorbed.'],
    ['A strong green signal', 'The dye cannot emit at a shorter wavelength than it absorbs, and it barely absorbs here anyway.'],
    ['Almost no signal', 'Right. No absorption, no emission. The laser line has to overlap the excitation curve.']] },
  { q: 'Two markers appear perfectly co-localised in the Cy3 and mCherry channels. What is the first thing to rule out?', correct: 0, options: [
    ['Bleed-through between the two channels', 'Right. Their spectra overlap heavily, so one dye can light up both channels. Single-stained controls settle it.'],
    ['A segmentation error', 'Possible later on, but the raw channels already overlap before any segmentation.'],
    ['Photobleaching', 'Bleaching dims a signal over time. It does not copy it into another channel.']] },
  { q: 'Why does a dim channel look noisier than a bright one, even on the same camera?', correct: 1, options: [
    ['Dim dyes emit noisier photons', 'Photons are photons. The noise comes from counting statistics.'],
    ['Photon counting noise is Poisson: relative noise is 1 / √N', 'Right. 100 photons give 10 % noise, 10 000 photons give 1 %. Rescaling the display does not change that.'],
    ['The filter adds noise', 'A filter only removes photons. Fewer photons means relatively more shot noise.']] }
]);
