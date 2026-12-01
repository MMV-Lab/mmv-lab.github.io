// Mass spec 101: isotope envelopes for a given mass, charge and resolving power, plus a toy ion image.
Primer.chrome('mass-spec');
const { $, $$ } = Primer;
const PROTON = 1.00728, ISO = 1.00335;

function envelope(M, z) { // [[m/z, relative intensity], ...]
  const lam = 0.00058 * M, out = [];
  let p = Math.exp(-lam), max = 0;
  for (let k = 0; k < 12; k++) { out.push([(M + k * ISO + z * PROTON) / z, p]); max = Math.max(max, p); p *= lam / (k + 1); }
  return out.map(([m, v]) => [m, v / max]);
}
function drawSpec(cv, M, z, R) {
  const W = 600, H = 280, ctx = Primer.canvas(cv, W, H), env = envelope(M, z);
  const x0 = env[0][0] - 1, x1 = x0 + 6.2, B = 30;
  const px = x => (x - x0) / (x1 - x0) * W, sig = env[0][0] / R / 2.355;
  ctx.clearRect(0, 0, W, H);
  ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'center';
  for (let t = Math.ceil(x0); t < x1; t++) { ctx.fillStyle = '#e6e8ea'; ctx.fillRect(px(t), 8, 1, H - B - 8); ctx.fillStyle = '#555b6b'; if (px(t) < W - 44) ctx.fillText(t, px(t), H - 10); }
  ctx.textAlign = 'right'; ctx.fillText('m/z', W - 6, H - 10);
  // profile: sum of Gaussians, normalised to the tallest point
  const ys = []; let top = 0;
  for (let i = 0; i <= W; i++) { const x = x0 + (x1 - x0) * i / W; let y = 0; for (const [m, v] of env) y += v * Math.exp(-0.5 * ((x - m) / sig) ** 2); ys.push(y); top = Math.max(top, y); }
  ctx.beginPath(); ctx.moveTo(0, H - B);
  ys.forEach((y, i) => ctx.lineTo(i, H - B - y / top * (H - B - 22)));
  ctx.lineTo(W, H - B); ctx.closePath();
  ctx.fillStyle = 'rgba(59,72,168,.18)'; ctx.fill(); ctx.strokeStyle = '#3b48a8'; ctx.lineWidth = 2; ctx.stroke();
  return { first: env[0][0], sig };
}
function explore() {
  const M = +$('#mass').value, z = +$('#z').value, R = Math.round(10 ** +$('#res').value / 100) * 100;
  const { first, sig } = drawSpec($('#spec'), M, z, R);
  $('#mass-o').textContent = M + ' Da'; $('#z-o').textContent = z + '+'; $('#res-o').textContent = R.toLocaleString('en-US');
  $('#r-mz').textContent = first.toFixed(3); $('#r-sp').textContent = (ISO / z).toFixed(3); $('#r-fw').textContent = (sig * 2.355).toFixed(3);
}
['mass', 'z', 'res'].forEach(id => $('#' + id).oninput = explore);
explore();

// mystery ion
let secret, tried = 0, right = 0, open = false;
function mystery() {
  secret = { z: 1 + Math.floor(Math.random() * 4), M: 600 + Math.round(Math.random() * 2600) };
  drawSpec($('#myst'), secret.M, secret.z, 60000);
  $('#myst-fb').textContent = ''; $('#myst-fb').className = 'fb'; open = true;
  $$('#guess .chip').forEach(b => b.setAttribute('aria-pressed', false));
}
$$('#guess .chip').forEach(b => b.onclick = () => {
  if (!open) return;
  const g = +b.dataset.z, fb = $('#myst-fb'); tried++;
  b.setAttribute('aria-pressed', true);
  if (g === secret.z) {
    right++; open = false;
    fb.className = 'fb good';
    fb.textContent = `Right. Peaks are ${(ISO / secret.z).toFixed(2)} apart, so z = ${secret.z}. Mass = (m/z − 1.00728) × z = ${secret.M.toFixed(0)} Da.`;
  } else { fb.className = 'fb bad'; fb.textContent = `Not ${g}+. Measure the gap between two neighbouring peaks: the charge is 1 divided by that gap.`; }
  $('#myst-score').textContent = `${right} identified in ${tried} attempt${tried === 1 ? '' : 's'}`;
});
$('#again').onclick = mystery;
mystery();

// toy mass spectrometry image
const GW = 48, GH = 32, SC = 12, rnd = Primer.rng(5);
const ions = [
  { mz: '734.57', label: 'enriched in the core', col: [255, 120, 80] },
  { mz: '760.59', label: 'throughout the tissue', col: [120, 220, 140] },
  { mz: '788.62', label: 'enriched at the rim', col: [110, 170, 255] }
];
const cube = [];
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
  const d = Math.hypot((x - 23.5) / 20, (y - 15.5) / 13) + .06 * Math.sin(x * .7) * Math.cos(y * .9);
  const tissue = d < 1, n = () => .85 + .3 * rnd();
  cube.push(tissue ? [Math.max(0, 1 - d * 1.9) * n() + .04 * rnd(), .75 * n(), Math.max(0, (d - .45) * 1.8) * n() + .04 * rnd()] : [.02 * rnd(), .02 * rnd(), .02 * rnd()]);
}
let ion = 0, pixel = [24, 16];
const mctx = Primer.canvas($('#msi'), GW * SC, GH * SC);
function drawMsi() {
  const c = ions[ion].col;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const v = Math.min(1, cube[y * GW + x][ion]);
    mctx.fillStyle = `rgb(${c.map(k => Math.round(8 + k * v * .97)).join(',')})`;
    mctx.fillRect(x * SC, y * SC, SC, SC);
  }
  mctx.strokeStyle = '#fff'; mctx.lineWidth = 2; mctx.strokeRect(pixel[0] * SC + 1, pixel[1] * SC + 1, SC - 2, SC - 2);
  $('#msi-cap').textContent = `Ion image at m/z ${ions[ion].mz}: ${ions[ion].label}. White square: selected pixel.`;
  $$('#ions .chip').forEach((b, i) => b.setAttribute('aria-pressed', i === ion));
  // spectrum of the selected pixel
  const W = 420, H = 150, ctx = Primer.canvas($('#pix'), W, H), s = cube[pixel[1] * GW + pixel[0]];
  ctx.clearRect(0, 0, W, H); ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'center';
  ctx.fillStyle = '#555b6b'; ctx.fillText(`pixel (${pixel[0]}, ${pixel[1]})`, W / 2, 14);
  ions.forEach((it, i) => {
    const x = 80 + i * 130, h = Math.min(1, s[i]) * 100;
    ctx.fillStyle = i === ion ? '#3b48a8' : '#9aa0ad'; ctx.fillRect(x - 3, H - 26 - h, 6, h + 1);
    ctx.fillStyle = '#555b6b'; ctx.fillText(it.mz, x, H - 8);
  });
  ctx.fillStyle = '#d5d8dc'; ctx.fillRect(20, H - 25, W - 40, 1);
}
$('#ions').innerHTML = ions.map((it, i) => `<button class="chip" data-i="${i}">m/z ${it.mz}</button>`).join('');
$$('#ions .chip').forEach(b => b.onclick = () => { ion = +b.dataset.i; drawMsi(); });
$('#msi').onclick = e => {
  const r = e.target.getBoundingClientRect();
  pixel = [Math.min(GW - 1, Math.floor((e.clientX - r.left) / r.width * GW)), Math.min(GH - 1, Math.floor((e.clientY - r.top) / r.height * GH))];
  drawMsi();
};
drawMsi();

Primer.quiz($('#quiz'), [
  { q: 'Isotope peaks of an ion sit at m/z 785.42, 785.92 and 786.42. What is its charge?', correct: 1, options: [
    ['1+', 'With one charge the peaks would be a full unit apart.'],
    ['2+', 'Right. A gap of 0.5 means z = 2. The neutral mass is (785.42 − 1.00728) × 2 ≈ 1568.8 Da.'],
    ['4+', 'Four charges would squeeze the peaks to 0.25 apart.']] },
  { q: 'A peak is measured at m/z 1000.005. The candidate molecule should appear at 1000.000. The mass error is…', correct: 0, options: [
    ['5 ppm', 'Right. 0.005 / 1000 = 5 × 10⁻⁶. On a modern high-resolution instrument that is a plausible match.'],
    ['0.005 ppm', 'ppm is relative: divide the difference by the mass, then multiply by one million.'],
    ['500 ppm', 'That would be a difference of 0.5 at m/z 1000.']] },
  { q: 'In one spectrum, lipid A has ten times the intensity of lipid B. Can you conclude there is ten times more of A?', correct: 2, options: [
    ['Yes, intensity counts ions', 'It counts ions that reached the detector. How many molecules became ions differs widely between molecules.'],
    ['Yes, if the instrument is calibrated', 'Mass calibration fixes the m/z axis. It does not equalise ionisation.'],
    ['No. Ionisation efficiency differs between molecules', 'Right. Compare the same molecule across samples or pixels, ideally against an internal standard.']] }
]);
