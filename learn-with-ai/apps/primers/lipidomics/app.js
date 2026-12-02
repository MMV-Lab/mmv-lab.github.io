// Lipidomics 101: a lipid builder with exact masses, same-mass pairs, response factors, and a species grid.
Primer.chrome('lipidomics');
const { $, $$ } = Primer;
const M = { C: 12, H: 1.00782503, N: 14.0030740, O: 15.9949146, P: 30.9737620 }, PROTON = 1.00727646, NA = 22.9892207, NH4 = 18.0338256;
const mass = f => Object.entries(f).reduce((a, [el, n]) => a + M[el] * n, 0);
const hill = f => ['C', 'H', 'N', 'O', 'P'].filter(e => f[e]).map(e => e + (f[e] > 1 ? String(f[e]).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '')).join('');
// formula for total carbons A and total double bonds B in the tails
const classes = {
  PC: { full: 'Phosphatidylcholine', n: 2, head: 'choline', f: (A, B) => ({ C: A + 8, H: 2 * A - 2 * B + 16, N: 1, O: 8, P: 1 }), ion: ['[M+H]⁺', PROTON] },
  PE: { full: 'Phosphatidylethanolamine', n: 2, head: 'ethanolamine', f: (A, B) => ({ C: A + 5, H: 2 * A - 2 * B + 10, N: 1, O: 8, P: 1 }), ion: ['[M+H]⁺', PROTON] },
  TG: { full: 'Triglyceride', n: 3, head: null, f: (A, B) => ({ C: A + 3, H: 2 * A - 2 * B + 2, O: 6 }), ion: ['[M+NH₄]⁺', NH4] }
};
const FA = ['14:0', '15:0', '16:0', '16:1', '17:0', '18:0', '18:1', '18:2', '18:3', '20:3', '20:4', '20:5', '22:5', '22:6'].map(s => s.split(':').map(Number));
const faName = { '16:0': 'palmitic', '18:0': 'stearic', '18:1': 'oleic', '18:2': 'linoleic', '20:4': 'arachidonic', '22:6': 'DHA, an omega-3', '20:5': 'EPA, an omega-3', '18:3': 'linolenic', '14:0': 'myristic', '16:1': 'palmitoleic', '15:0': 'odd chain, rare', '17:0': 'odd chain, rare', '20:3': '', '22:5': '' };
let cls = 'PC', tails = [2, 6, 7];   // indices into FA

function combos(n, A, B) {            // unordered tail sets from FA with the same totals
  let c = 0;
  const rec = (start, left, a, b) => { if (!left) { if (a === A && b === B) c++; return; } for (let i = start; i < FA.length; i++) if (a + FA[i][0] <= A && b + FA[i][1] <= B) rec(i, left - 1, a + FA[i][0], b + FA[i][1]); };
  rec(0, n, 0, 0); return c;
}
function sketch(chains) {
  const P = ['<rect width="520" height="250" fill="#10141f"/>'], n = chains.length, c = classes[cls];
  P.push(`<rect x="24" y="${125 - n * 30}" width="16" height="${n * 60}" rx="6" fill="#8fa0e8"/><text x="32" y="${125 + n * 30 + 16}" fill="#c9d1f5" font-size="11" text-anchor="middle">glycerol</text>`);
  if (c.head) P.push(`<circle cx="32" cy="34" r="20" fill="#f0b95a"/><text x="60" y="30" fill="#f6dba6" font-size="12">phosphate +</text><text x="60" y="44" fill="#f6dba6" font-size="12">${c.head}</text><line x1="32" y1="54" x2="32" y2="${125 - n * 30}" stroke="#f0b95a" stroke-width="4"/>`);
  chains.forEach(([len, db], k) => {
    const y0 = 125 + (k - (n - 1) / 2) * 60, step = 20;
    const kinks = new Set(Array.from({ length: db }, (_, j) => Math.round((j + 1) * len / (db + 1.6)) + 1));
    let x = 40, y = y0, dir = 1, d = `M${x} ${y}`, extra = '';
    for (let i = 1; i < len; i++) {
      const nx = x + step * .86, ny = kinks.has(i) ? y : y + dir * 9;
      if (kinks.has(i)) extra += `<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="#ff9d3c" stroke-width="6" stroke-linecap="round"/>`; else dir = -dir;
      d += ` L${nx.toFixed(1)} ${ny}`; x = nx; y = ny;
    }
    P.push(`<path d="${d}" fill="none" stroke="#e9ecf8" stroke-width="2.5" stroke-linejoin="round"/>${extra}<text x="${Math.min(470, x + 8)}" y="${y0 - 14}" fill="#c9d1f5" font-size="12" text-anchor="end">${len}:${db}</text>`);
  });
  $('#mol').innerHTML = P.join('');
}
function build() {
  const c = classes[cls], chains = tails.slice(0, c.n).map(i => FA[i]), A = chains.reduce((a, x) => a + x[0], 0), B = chains.reduce((a, x) => a + x[1], 0), f = c.f(A, B), m = mass(f), k = combos(c.n, A, B);
  $$('#cls .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === cls));
  $('#tails').innerHTML = chains.map((_, j) => `<label>Tail ${j + 1}<select data-j="${j}">${FA.map(([l, d], i) => `<option value="${i}"${i === tails[j] ? ' selected' : ''}>${l}:${d}${faName[l + ':' + d] ? ' · ' + faName[l + ':' + d] : ''}</option>`).join('')}</select></label>`).join('');
  $$('#tails select').forEach(s => s.onchange = () => { tails[+s.dataset.j] = +s.value; build(); });
  sketch(chains);
  const sorted = chains.map(x => x.join(':')).sort();
  $('#name').textContent = `${cls} ${A}:${B}`;
  $('#l-formula').textContent = hill(f); $('#l-mass').textContent = m.toFixed(4);
  $('#l-mz').textContent = (m + c.ion[1]).toFixed(4); $('#l-mz-lab').textContent = 'measured m/z, as ' + c.ion[0];
  $('#l-iso').textContent = k;
  $('#l-note').innerHTML = `<b>${cls} ${A}:${B}</b> means: class ${c.full.toLowerCase()}, ${A} tail carbons and ${B} double bond${B === 1 ? '' : 's'} in total. ` +
    (k > 1 ? `Your molecule is one of ${k} tail combinations that all carry this name and have exactly the same mass. The instrument cannot say which one it saw, and usually it saw a mixture.` : 'With the common fatty acids offered here, only your combination fits this name. That is the exception.');
  $('#levels').innerHTML = '<tr><th>Level</th><th>Name</th><th>What is known</th><th>Needs</th></tr>' + [
    ['1', `${cls} ${A}:${B}`, 'Class, total carbons, total double bonds', 'An accurate mass'],
    ['2', `${cls} ${sorted.join('_')}`, 'Which tails', 'Fragmentation (MS/MS)'],
    ['3', `${cls} ${chains.map(x => x.join(':')).join('/')}`, 'Which tail sits at which position', 'Special fragmentation methods'],
    ['4', `${cls} ${chains.map(x => x.join(':') + (x[1] ? '(Δ…)' : '')).join('/')}`, 'Where each double bond is, and its geometry', 'Dedicated chemistry, rarely done']
  ].map(r => `<tr><td>${r[0]}</td><td class="mono"><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
}
$('#cls').innerHTML = Object.entries(classes).map(([k, c]) => `<button class="chip" data-c="${k}">${k} · ${c.full}</button>`).join('');
$$('#cls .chip').forEach(b => b.onclick = () => { cls = b.dataset.c; build(); });
build();

// ---------- same-mass pairs, computed
const mz = (c, A, B, add) => mass(classes[c].f(A, B)) + add;
const pairs = [
  ['PC 34:1', mz('PC', 34, 1, PROTON), 'PE 37:1', mz('PE', 37, 1, PROTON), 'Identical formula. A PC and a PE with three more tail carbons contain exactly the same atoms. No mass resolution can separate them.'],
  ['PC 36:2, with sodium', mz('PC', 36, 2, NA), 'PC 38:5, with a proton', mz('PC', 38, 5, PROTON), 'Two more carbons and three more double bonds almost exactly cancel the difference between sodium and a proton.'],
  ['PC 34:1, isotope peak', mz('PC', 34, 1, PROTON) + 2 * 1.0033548, 'PC 34:0', mz('PC', 34, 0, PROTON), 'A lipid with two carbon-13 atoms sits almost on top of the lipid with one double bond fewer. Abundant lipids contaminate their saturated neighbours.'],
  ['PC 16:0_18:1', mz('PC', 34, 1, PROTON), 'PC 16:1_18:0', mz('PC', 34, 1, PROTON), 'Same class and same totals with different tails. Only fragmentation tells them apart.']
];
$('#twins').innerHTML = '<tr><th>Lipid A</th><th class="mono">m/z</th><th>Lipid B</th><th class="mono">m/z</th><th>Difference</th><th>Why</th></tr>' +
  pairs.map(p => `<tr><td><b>${p[0]}</b></td><td class="mono">${p[1].toFixed(4)}</td><td><b>${p[2]}</b></td><td class="mono">${p[3].toFixed(4)}</td><td class="mono">${Math.abs(p[1] - p[3]) < 5e-5 ? 'none' : Math.abs(p[1] - p[3]).toFixed(4)}</td><td>${p[4]}</td></tr>`).join('');

// ---------- response factors (illustrative): true amount in µmol/L and signal per unit amount
const amt = [['Phosphatidylcholine', 2000, 1], ['Sphingomyelin', 450, .8], ['Cholesteryl ester', 3500, .06], ['Triglyceride', 1100, .25], ['Phosphatidylethanolamine', 40, .35], ['Ceramide', 10, .5]];
let view = 'raw';
function amounts() {
  const vals = amt.map(a => view === 'raw' ? a[1] * a[2] : a[1]), mx = Math.max(...vals);
  $('#amounts').innerHTML = amt.map((a, i) => `<div class="amt"><span>${a[0]}</span><span class="track"><i style="width:${(vals[i] / mx * 100).toFixed(1)}%"></i></span><span>${view === 'raw' ? Math.round(vals[i] / mx * 100) + ' %' : vals[i].toLocaleString('en-US')}</span></div>`).join('') +
    `<p class="small">${view === 'raw' ? 'Signal intensity, relative to the largest.' : 'Concentration in micromoles per litre.'}</p>`;
  $('#amt-note').innerHTML = view === 'raw' ? '<b>Raw signal:</b> phosphatidylcholine towers over everything, and cholesteryl esters look like a minor class. A model fed these numbers will learn the detector, not the sample.'
    : view === 'std' ? '<b>After correction:</b> each class is divided by the signal of its own internal standard and multiplied by the known amount of that standard. Cholesteryl esters turn out to be the largest class. They simply ionise badly.'
    : '<b>True amounts,</b> which the corrected values reproduce. Without internal standards you can still compare one lipid across samples, but not two classes with each other.';
  $$('#view .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
}
$$('#view .chip').forEach(b => b.onclick = () => { view = b.dataset.v; amounts(); });
amounts();

// ---------- triglyceride species grid: carbons 46..58 (even), double bonds 0..8
const Cs = [46, 48, 50, 52, 54, 56, 58], Ds = [0, 1, 2, 3, 4, 5, 6, 7, 8], r = Primer.rng(6);
const base = Cs.map(c => Ds.map(d => Math.exp(-((c - 52) ** 2) / 18 - ((d - 2.6 - (c - 52) * .25) ** 2) / 5) * (.85 + .3 * r())));
const shift = Cs.map(c => Ds.map(d => Math.exp(-.085 * (c - 52) - .16 * (d - 2.6))));            // more short and saturated species
let grp = 'a';
function grid() {
  const W = 600, H = 330, L = 60, T = 14, cw = (W - L - 10) / Ds.length, ch = (H - T - 44) / Cs.length, ctx = Primer.canvas($('#grid'), W, H);
  ctx.clearRect(0, 0, W, H); ctx.font = '11px ui-monospace, monospace';
  Cs.forEach((c, i) => Ds.forEach((d, j) => {
    const a = base[i][j], b = a * shift[i][j];
    if (d > (c - 40) / 2) return;                                                               // implausible corner left empty
    if (grp === 'd') { const l = Math.max(-1, Math.min(1, Math.log2(b / a) / 1.1)); ctx.fillStyle = l > 0 ? `rgba(200,60,50,${l.toFixed(2)})` : `rgba(45,95,200,${(-l).toFixed(2)})`; }
    else ctx.fillStyle = `rgba(59,72,168,${Math.min(1, (grp === 'a' ? a : b) * 1.05).toFixed(2)})`;
    ctx.fillRect(L + j * cw + 1, T + i * ch + 1, cw - 2, ch - 2); ctx.strokeStyle = '#d5d8dc'; ctx.strokeRect(L + j * cw + 1, T + i * ch + 1, cw - 2, ch - 2);
  }));
  ctx.fillStyle = '#555b6b'; ctx.textAlign = 'right'; Cs.forEach((c, i) => ctx.fillText('TG ' + c, L - 6, T + i * ch + ch / 2 + 4));
  ctx.textAlign = 'center'; Ds.forEach((d, j) => ctx.fillText(':' + d, L + j * cw + cw / 2, H - 28)); ctx.fillText('total double bonds →', L + (W - L) / 2, H - 8);
  $('#grid-note').innerHTML = grp === 'd' ? '<b>Difference.</b> Red: higher in the insulin-resistant group. Blue: lower. The change is a smooth gradient towards shorter, more saturated triglycerides. No single square carries the finding, the direction does.'
    : `<b>${grp === 'a' ? 'Controls' : 'Insulin-resistant group'}.</b> Darker means more abundant. The two groups look almost the same until you take the difference.`;
  $$('#grp .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === grp));
}
$$('#grp .chip').forEach(b => b.onclick = () => { grp = b.dataset.g; grid(); });
grid();

Primer.quiz($('#quiz'), [
  { q: 'A table lists "TG 52:2". What do you know about the molecule?', correct: 1, options: [
    ['It has tails of 16, 18 and 18 carbons', 'That is one possibility among several. The name gives only the totals.'],
    ['A triglyceride whose three tails add up to 52 carbons and 2 double bonds', 'Right. It is a sum over all tail combinations with those totals, and usually a mixture of them.'],
    ['It has 52 carbon atoms in total', 'The count covers the tails only. The glycerol backbone adds three more.']] },
  { q: 'In raw data, PC signals are 20 times larger than cholesteryl ester signals. Is there 20 times more PC in the sample?', correct: 2, options: [
    ['Yes, signal is proportional to amount', 'Proportional within one lipid, with a different factor for each class.'],
    ['Yes, after log-transformation', 'A transform changes the scale, not the response factor.'],
    ['Cannot be said without internal standards', 'Right. PC ionises very easily and cholesteryl esters poorly. In plasma there is typically more cholesteryl ester than PC.']] },
  { q: 'Dataset A names a feature "PC 16:0_18:1", dataset B has "PC 34:1". How do you merge them?', correct: 0, options: [
    ['Sum all PC species in A that total 34:1, and match the sum to B', 'Right. Go to the coarsest level both share. B\'s value already includes PC 16:1_18:0 and other combinations.'],
    ['Treat them as the same feature directly', 'B is a sum of several species, A is one of them. They are not the same quantity.'],
    ['Drop both, they cannot be compared', 'They can, at the sum-composition level.']] }
]);
