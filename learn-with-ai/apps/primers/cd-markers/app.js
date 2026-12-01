// CD decoder: boolean gating over a small marker table for human blood cells.
Primer.chrome('cd-markers');
const { $, $$ } = Primer;

const markers = ['CD45', 'CD3', 'CD4', 'CD8', 'CD19', 'CD56', 'CD14', 'CD16', 'CD66b', 'CD34', 'CD25', 'CD127'];
// 1 = positive, 0 = negative, .5 = dim or variable. Order follows `markers`.
const cells = [
  { id: 'th', job: 'directs other immune cells', name: 'Helper T cell', v: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, .5, 1] },
  { id: 'treg', job: 'the brake on the immune response', name: 'Regulatory T cell', v: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0] },
  { id: 'tc', job: 'kills infected and cancer cells', name: 'Cytotoxic T cell', v: [1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1] },
  { id: 'b', job: 'makes antibodies', name: 'B cell', v: [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'nk', job: 'kills abnormal cells on sight', name: 'Natural killer cell', v: [1, 0, 0, .5, 0, 1, 0, 1, 0, 0, 0, 0] },
  { id: 'cm', job: 'becomes a macrophage in tissue', name: 'Classical monocyte', v: [1, 0, .5, 0, 0, 0, 1, 0, 0, 0, 0, 0] },
  { id: 'ncm', job: 'patrols blood-vessel walls', name: 'Non-classical monocyte', v: [1, 0, .5, 0, 0, 0, .5, 1, 0, 0, 0, 0] },
  { id: 'neu', job: 'first responder, eats microbes', name: 'Neutrophil', v: [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0] },
  { id: 'eos', job: 'parasites and allergy', name: 'Eosinophil', v: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
  { id: 'hspc', job: 'immature, gives rise to all others', name: 'Blood stem / progenitor cell', v: [.5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0] },
  { id: 'rbc', job: 'carries oxygen, not an immune cell', name: 'Red blood cell', v: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }
];
const missions = [
  { name: 'All T cells', hint: 'Look at the three outlined cards. Which single marker do all three carry, and no other card?', goal: 'all T cells', want: ['th', 'treg', 'tc'], par: 1, done: 'CD3 is part of the T-cell receptor complex, so one gate is enough.' },
  { name: 'Cytotoxic T cells', hint: 'Start with the marker that is special to this cell. Then check which other card turned amber, and find a marker that card lacks.', goal: 'cytotoxic T cells', want: ['tc'], par: 2, done: 'CD8 alone is not enough: some natural killer cells carry it dimly. CD3 removes them.' },
  { name: 'Neutrophils', hint: 'One marker is shared only with the eosinophil. A second marker separates those two.', goal: 'neutrophils', want: ['neu'], par: 2, done: 'CD66b finds the granulocytes, CD16 separates neutrophils from eosinophils. CD16 alone would also catch natural killer cells and some monocytes.' },
  { name: 'Classical monocytes', hint: 'Require the monocyte marker first. The remaining lookalike differs in CD16, so exclude it with two clicks.', goal: 'classical monocytes', want: ['cm'], par: 2, done: 'Monocytes are split by the balance of CD14 and CD16. Two gates on a 2D plot, exactly as in the lab.' },
  { name: 'Regulatory T cells', hint: 'Find the marker that is fully positive only on this cell. One other card stays amber. Which marker does that card have and this one lack?', goal: 'regulatory T cells', want: ['treg'], par: 2, done: 'CD25 is high on regulatory T cells but also rises on activated helper T cells. Low CD127 tells them apart.' },
  { name: 'All mature white blood cells', hint: 'One marker is on every white blood cell. The immature cells carry it only dimly, so remove them with their own marker.', goal: 'all mature white blood cells', want: ['th', 'treg', 'tc', 'b', 'nk', 'cm', 'ncm', 'neu', 'eos'], par: 2, done: 'CD45 is the pan-leukocyte marker, but progenitors carry it dimly. A CD34 gate removes them.' }
];
const decoder = [
  ['CD45', 'PTPRC', 'A phosphatase on all white blood cells', 'Separates leukocytes from everything else'],
  ['CD3', 'CD3D, CD3E, CD3G', 'Signalling part of the T-cell receptor', 'All T cells'],
  ['CD4', 'CD4', 'Co-receptor for MHC class II', 'Helper and regulatory T cells, dim on monocytes'],
  ['CD8', 'CD8A, CD8B', 'Co-receptor for MHC class I', 'Cytotoxic T cells'],
  ['CD19', 'CD19', 'B-cell co-receptor', 'B cells. Target of CAR-T therapies'],
  ['CD20', 'MS4A1', 'B-cell membrane protein', 'B cells. Target of rituximab'],
  ['CD56', 'NCAM1', 'Adhesion molecule', 'Natural killer cells'],
  ['CD14', 'CD14', 'Co-receptor for bacterial lipopolysaccharide', 'Monocytes'],
  ['CD16', 'FCGR3A, FCGR3B', 'Receptor for antibody tails (Fc)', 'Natural killer cells, neutrophils, some monocytes'],
  ['CD66b', 'CEACAM8', 'Adhesion molecule in granules and on the surface', 'Granulocytes'],
  ['CD177', 'CD177', 'Surface glycoprotein on a subset of neutrophils', 'Splits neutrophils into two populations'],
  ['CD11b', 'ITGAM', 'Integrin subunit for adhesion and migration', 'Myeloid cells in general'],
  ['CD34', 'CD34', 'Sialomucin', 'Blood stem and progenitor cells, also blood-vessel lining'],
  ['CD31', 'PECAM1', 'Adhesion molecule at cell junctions', 'Blood-vessel lining (endothelium)'],
  ['CD68', 'CD68', 'Lysosomal protein', 'Macrophages in tissue sections'],
  ['CD25', 'IL2RA', 'Alpha chain of the interleukin-2 receptor', 'Regulatory and activated T cells'],
  ['CD127', 'IL7R', 'Alpha chain of the interleukin-7 receptor', 'Low on regulatory T cells'],
  ['CD279', 'PDCD1', 'PD-1, an inhibitory receptor', 'Exhausted or activated T cells. Checkpoint therapy target'],
  ['CD274', 'CD274', 'PD-L1, the ligand of PD-1', 'Tumour and immune cells. Scored in pathology']
];

let gates = markers.map(() => 0), mi = 0;
const code = c => markers.map((m, i) => c.v[i] === 1 ? m + '+' : c.v[i] === .5 ? m + ' dim' : null).filter(Boolean).join(' ') || 'none of these';
function status(c) { // 'in' | 'maybe' | 'out'
  let maybe = false;
  for (let i = 0; i < markers.length; i++) {
    if (!gates[i]) continue;
    if (c.v[i] === .5) maybe = true;
    else if ((gates[i] === 1) !== (c.v[i] === 1)) return 'out';
  }
  return maybe ? 'maybe' : 'in';
}
function render() {
  const m = missions[mi], n = gates.filter(Boolean).length;
  $$('#missions .chip').forEach((b, i) => b.setAttribute('aria-pressed', i === mi));
  $('#goal').textContent = `Mission: isolate ${m.goal} and nothing else.`;
  $$('#gates .gate').forEach((b, i) => { b.dataset.v = gates[i]; b.textContent = markers[i] + (gates[i] === 1 ? ' +' : gates[i] === -1 ? ' −' : ''); b.setAttribute('aria-label', markers[i] + (gates[i] === 1 ? ' must be positive' : gates[i] === -1 ? ' must be negative' : ' not gated')); });
  const st = cells.map(status);
  $('#cells').innerHTML = cells.map((c, i) => `<div class="cell ${st[i]}${m.want.includes(c.id) ? ' target' : ''}"><b>${c.name}</b><span class="job">${c.job}</span><span class="code">${code(c)}</span></div>`).join('');
  const ok = cells.every((c, i) => m.want.includes(c.id) ? st[i] === 'in' : st[i] === 'out');
  const extra = cells.filter((c, i) => !m.want.includes(c.id) && st[i] !== 'out').map(c => c.name.toLowerCase());
  const lost = cells.filter((c, i) => m.want.includes(c.id) && st[i] !== 'in').map(c => c.name.toLowerCase());
  $('#status').innerHTML = ok
    ? `<div class="note" style="border-color:var(--good);background:#e0f2e7"><b>Isolated with ${n} gate${n === 1 ? '' : 's'}${n <= m.par ? '.' : `. It can be done with ${m.par}.`}</b> ${m.done}</div>`
    : n === 0 ? '' : `<div class="note">${lost.length ? `Lost or uncertain: ${lost.join(', ')}. ` : ''}${extra.length ? `Still in the gate: ${extra.join(', ')}.` : ''}</div>`;
}
$('#missions').innerHTML = missions.map((m, i) => `<button class="chip" data-i="${i}">${m.name}</button>`).join('');
$$('#missions .chip').forEach(b => b.onclick = () => { mi = +b.dataset.i; gates = markers.map(() => 0); $('#hint-text').textContent = ''; render(); });
$('#hint').onclick = () => { $('#hint-text').textContent = missions[mi].hint; };
$('#gates').innerHTML = markers.map((m, i) => `<button class="chip gate" data-i="${i}"></button>`).join('');
$$('#gates .gate').forEach(b => b.onclick = () => { const i = +b.dataset.i; gates[i] = gates[i] === 0 ? 1 : gates[i] === 1 ? -1 : 0; render(); });
$('#decoder').innerHTML = '<tr><th>Protein</th><th>Gene</th><th>What it is</th><th>Used to find</th></tr>' +
  decoder.map(r => `<tr><td><b>${r[0]}</b></td><td class="mono">${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
render();

Primer.quiz($('#quiz'), [
  { q: 'A paper reports "CD16+ cells increased after treatment". Which cells increased?', correct: 2, options: [
    ['Neutrophils', 'Possibly, but natural killer cells and non-classical monocytes are CD16+ as well.'],
    ['Natural killer cells', 'Possibly, but neutrophils vastly outnumber them in blood and are CD16+ too.'],
    ['Cannot be told from one marker', 'Right. CD16 sits on several unrelated cell types. Without further gates the statement is ambiguous.']] },
  { q: 'In a single-cell RNA dataset you search for T cells with the gene "CD3". Nothing matches. Why?', correct: 1, options: [
    ['The sample has no T cells', 'Check the gene names first.'],
    ['CD3 is a protein complex. Its genes are CD3D, CD3E and CD3G', 'Right. Protein names and gene symbols often differ: CD45 is PTPRC, CD20 is MS4A1, CD56 is NCAM1.'],
    ['RNA data cannot detect T cells', 'It can, and very well, once you use the right gene symbols.']] },
  { q: 'Two labs label "CD4+ T cells" on the same donor and get 38 % and 44 %. The most likely cause?', correct: 0, options: [
    ['The gates were drawn at different thresholds', 'Right. Expression is continuous and the gate is a human decision. Treat such labels as noisy, with lab-specific bias.'],
    ['One lab used the wrong donor', 'Possible, but far less common than everyday gating differences.'],
    ['CD4 is not a T-cell marker', 'It is, although monocytes carry it dimly, which is one more reason gates differ.']] }
]);
