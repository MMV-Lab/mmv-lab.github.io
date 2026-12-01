// Stain builder: a three-slot antibody panel and a simulated image that shows what the panel would stain.
Primer.chrome('staining');
const { $, $$ } = Primer;

const targets = {
  cd3: { name: 'CD3', marks: 'T cells', where: 'membrane', inside: false },
  cd20: { name: 'CD20', marks: 'B cells', where: 'membrane', inside: false },
  cd68: { name: 'CD68', marks: 'macrophages', where: 'dots', inside: true },
  ki67: { name: 'Ki-67', marks: 'dividing cells', where: 'nucleus', inside: true },
  ck: { name: 'Pan-cytokeratin', marks: 'epithelial cells', where: 'cyto', inside: true }
};
const hosts = ['mouse', 'rabbit', 'rat', 'goat'];
const dyes = { af488: ['Alexa 488', '#35ff7a', 'green'], af555: ['Alexa 555', '#ff5148', 'red'], af647: ['Alexa 647', '#ff5cf4', 'magenta'] };
const clean = () => [
  { t: 'cd3', host: 'rabbit', mode: 'indirect', dye: 'af488' },
  { t: 'cd20', host: 'mouse', mode: 'indirect', dye: 'af555' },
  { t: 'ki67', host: 'rat', mode: 'indirect', dye: 'af647' }
];
let slots = clean();

// synthetic cells
const rnd = Primer.rng(21), W = 600, H = 400, cells = [];
for (let tries = 0; cells.length < 120 && tries < 6000; tries++) {
  const r = 11 + rnd() * 5, x = r + 4 + rnd() * (W - 2 * r - 8), y = r + 4 + rnd() * (H - 2 * r - 8);
  if (cells.some(c => Math.hypot(c.x - x, c.y - y) < c.r + r + 2)) continue;
  const u = rnd(), type = u < .32 ? 'T' : u < .68 ? 'B' : u < .8 ? 'M' : u < .95 ? 'E' : 'O';
  const has = { cd3: type === 'T', cd20: type === 'B', cd68: type === 'M', ck: type === 'E', ki67: (type === 'B' && rnd() < .3) || (type === 'E' && rnd() < .15) };
  cells.push({ x, y, r: type === 'M' || type === 'E' ? r + 3 : r, has, seed: Math.floor(rnd() * 1e6) });
}

// Which antigens end up carrying each dye?
function staining() {
  const perm = $('#perm').checked, byDye = {};
  slots.forEach(s => {
    const set = byDye[s.dye] = byDye[s.dye] || new Set();
    // An anti-host secondary binds every unconjugated primary from that host.
    const bound = s.mode === 'direct' ? [s] : slots.filter(o => o.mode === 'indirect' && o.host === s.host);
    bound.forEach(o => { if (perm || !targets[o.t].inside) set.add(o.t); });
  });
  return byDye;
}

const cv = $('#img'), ctx = Primer.canvas(cv, W, H);
function draw() {
  const byDye = staining();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  for (const c of cells) {
    const nr = c.r * .58;
    ctx.fillStyle = '#2b4fd8'; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(c.x, c.y, nr, 0, 7); ctx.fill();
    for (const [dye, set] of Object.entries(byDye)) {
      const col = dyes[dye][1];
      for (const t of set) {
        if (!c.has[t]) continue;
        const where = targets[t].where; ctx.globalAlpha = .85;
        if (where === 'membrane') { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.stroke(); }
        else if (where === 'nucleus') { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c.x, c.y, nr, 0, 7); ctx.fill(); }
        else if (where === 'cyto') { ctx.fillStyle = col; ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.arc(c.x, c.y, nr, 0, 7, true); ctx.fill(); }
        else { const q = Primer.rng(c.seed); ctx.fillStyle = col; for (let k = 0; k < 9; k++) { const a = q() * 6.283, d = nr + q() * (c.r - nr - 2); ctx.beginPath(); ctx.arc(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, 2.1, 0, 7); ctx.fill(); } }
      }
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  $('#legend').innerHTML = 'Blue: DAPI (all nuclei). ' + Object.entries(byDye).map(([d, set]) =>
    `<span style="color:${dyes[d][1]}">${dyes[d][2]}</span>: ${set.size ? [...set].map(t => targets[t].name).join(' + ') : 'nothing'}`).join('. ') + '.';
}

function check() {
  const perm = $('#perm').checked, out = [];
  const names = arr => arr.map(s => targets[s.t].name).join(' and ');
  const dupT = slots.filter((s, i) => slots.findIndex(o => o.t === s.t) !== i);
  if (dupT.length) out.push(`${targets[dupT[0].t].name} is in the panel twice. That wastes a channel.`);
  hosts.forEach(h => {
    const same = slots.filter(s => s.mode === 'indirect' && s.host === h);
    if (same.length > 1 && new Set(same.map(s => s.t)).size > 1)
      out.push(`<b>Species clash.</b> ${names(same)} both use ${h} primaries with secondary detection. An anti-${h} secondary cannot tell them apart, so each of their colours lands on both targets.`);
  });
  Object.keys(dyes).forEach(d => {
    const same = slots.filter(s => s.dye === d);
    if (same.length > 1 && new Set(same.map(s => s.t)).size > 1) out.push(`<b>Shared colour.</b> ${names(same)} are both on ${dyes[d][0]}. In that channel they are one signal.`);
  });
  const hidden = slots.filter(s => targets[s.t].inside && !perm);
  if (hidden.length) out.push(`<b>Target out of reach.</b> ${names(hidden)} ${hidden.length > 1 ? 'sit' : 'sits'} inside the cell. Without permeabilisation the antibody never gets there, and the channel stays empty. An empty channel looks exactly like "no such cells".`);
  $('#issues').innerHTML = out.length
    ? out.map(t => `<div class="note" style="border-color:var(--bad);background:#fbe5e1">${t}</div>`).join('')
    : `<div class="note" style="border-color:var(--good);background:#e0f2e7"><b>Clean panel.</b> Every colour maps to one target. Next step in a real lab: the controls in section 3.</div>`;
}

function render() {
  $('#slots').innerHTML = slots.map((s, i) => `<div class="ctrl" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px">
    <label>Slot ${i + 1} target<br><select data-i="${i}" data-k="t">${Object.entries(targets).map(([k, t]) => `<option value="${k}"${k === s.t ? ' selected' : ''}>${t.name} (${t.marks})</option>`).join('')}</select></label>
    <label>Primary made in<br><select data-i="${i}" data-k="host">${hosts.map(h => `<option${h === s.host ? ' selected' : ''}>${h}</option>`).join('')}</select></label>
    <label>Detection<br><select data-i="${i}" data-k="mode"><option value="indirect"${s.mode === 'indirect' ? ' selected' : ''}>anti-${s.host} secondary</option><option value="direct"${s.mode === 'direct' ? ' selected' : ''}>direct conjugate</option></select></label>
    <label>Fluorophore<br><select data-i="${i}" data-k="dye">${Object.entries(dyes).map(([k, d]) => `<option value="${k}"${k === s.dye ? ' selected' : ''}>${d[0]}</option>`).join('')}</select></label></div>`).join('');
  $$('#slots select').forEach(el => el.onchange = () => { slots[+el.dataset.i][el.dataset.k] = el.value; render(); });
  draw(); check();
}
$('#perm').onchange = render;
$('#break1').onclick = () => { slots = clean(); slots[0].host = 'mouse'; $('#perm').checked = true; render(); };
$('#break2').onclick = () => { slots = clean(); $('#perm').checked = false; render(); };
$('#fix').onclick = () => { slots = clean(); $('#perm').checked = true; render(); };
render();

Primer.quiz($('#quiz'), [
  { q: 'Your secondary-only control (no primary antibody) glows clearly in the green channel. What does that tell you?', correct: 1, options: [
    ['The target protein is very abundant', 'Without a primary antibody nothing is pointing at the target at all.'],
    ['Part of the green signal in your real sample is not specific', 'Right. The secondary sticks by itself, or the tissue is autofluorescent. Either way that background sits under your real signal.'],
    ['The microscope is misaligned', 'Alignment would affect sharpness, not create signal in a sample that should be dark.']] },
  { q: 'A network trained on CD3 stains from lab A performs poorly on lab B, which uses a different antibody clone and a different scanner. The best first step is…', correct: 2, options: [
    ['Train longer on lab A data', 'More of the same distribution will not cover a different one.'],
    ['Assume lab B stained badly', 'Possibly, but different is not the same as wrong. Both protocols can be valid.'],
    ['Treat it as domain shift: compare intensity distributions and controls, then validate per site', 'Right. Clone, dilution, fixation and optics all move the intensity distribution. Site-wise validation shows how much.']] },
  { q: 'Ki-67 is nuclear. On whole fixed cells, the Ki-67 channel is completely empty. The most likely explanation?', correct: 0, options: [
    ['The cells were not permeabilised', 'Right. The antibody could not cross the membrane. A known dividing cell line as positive control would reveal the problem.'],
    ['No cell in the sample divides', 'Possible in principle, but a technical failure is far more common than a tissue without any cycling cell.'],
    ['Ki-67 bleeds into the DAPI channel', 'Bleed-through adds signal elsewhere. It does not empty a channel.']] }
]);
