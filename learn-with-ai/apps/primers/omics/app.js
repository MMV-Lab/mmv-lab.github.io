// Omics stack: one panel per molecular layer, with a sketch of its data matrix at two resolutions.
Primer.chrome('omics');
const { $, $$ } = Primer;

// mat: [columns shown, fraction filled, style]. Styles: 'binary', 'count', 'mnar' (low-abundance columns go missing).
const layers = [
  { id: 'genome', name: 'Genomics', mol: 'DNA', q: 'What could happen?', time: 'fixed for life',
    what: 'The DNA sequence: about 3.1 billion base pairs and roughly 20 000 protein-coding genes. Nearly every cell of a person carries the same copy.',
    tech: 'Whole-genome or exome sequencing, SNP arrays', feat: '4 to 5 million variants per person compared with the reference',
    change: 'Inherited and stable. Tumours are the exception: they collect new (somatic) mutations.',
    ml: 'Features are discrete and mostly identical between people. Ancestry is a strong confounder, and rare variants mean most columns are almost empty.',
    bulk: [70, .06, 'binary', 'One row per person, one column per variant, values 0, 1 or 2 copies. Very wide and very sparse.'],
    single: [70, .03, 'binary', 'Single-cell DNA sequencing tracks which mutations sit in which tumour cell. Coverage per cell is thin, so many entries are unknown.'] },
  { id: 'epi', name: 'Epigenomics', mol: 'Marks on DNA and its packaging', q: 'What is allowed to happen?', time: 'days to years',
    what: 'Chemical marks on DNA (methylation) and on the histone proteins it is wound around, plus which stretches of DNA are open and readable. This is how cells with identical DNA become different cell types.',
    tech: 'Bisulfite sequencing and methylation arrays, ATAC-seq for open chromatin, ChIP-seq and CUT&Tag for histone marks', feat: 'Hundreds of thousands of sites or regions',
    change: 'Set during development, fairly stable afterwards, shifted by ageing, environment and disease.',
    ml: 'Strongly cell-type specific, so bulk profiles mostly reflect tissue composition. Single-cell accessibility data are close to binary and extremely sparse.',
    bulk: [70, .6, 'count', 'One row per sample, one column per site or region. Methylation values are fractions between 0 and 1.'],
    single: [70, .03, 'binary', 'One row per cell, one column per region: open or not seen. Only a few percent of entries are non-zero.'] },
  { id: 'rna', name: 'Transcriptomics', mol: 'RNA', q: 'What is the cell trying to do?', time: 'minutes to hours',
    what: 'Which genes are being copied into RNA right now, and how much. The most widely used layer, because sequencing makes it cheap, deep and well standardised.',
    tech: 'RNA sequencing (bulk, single-cell, spatial), RNA FISH for imaging', feat: 'About 20 000 genes, more with isoforms and non-coding RNA',
    change: 'Responds quickly to signals, stress and handling. The time between surgery and freezing leaves a trace.',
    ml: 'Data are counts with variance that grows with the mean. Use count models or variance-stabilising transforms before treating the values as Gaussian.',
    bulk: [70, .85, 'count', 'One row per sample, about 20 000 gene columns, most of them filled. Dynamic range spans several orders of magnitude.'],
    single: [70, .1, 'count', 'One row per cell. A typical cell shows 1 000 to 5 000 of its genes, and the rest read zero whether or not they are expressed.'] },
  { id: 'prot', name: 'Proteomics', mol: 'Proteins', q: 'What is the cell equipped to do?', time: 'hours to days',
    what: 'The proteins themselves, including their chemical modifications such as phosphorylation, which switch activity on and off. Proteins do the work, and drugs mostly target them.',
    tech: 'Mass spectrometry of digested proteins (LC-MS/MS). Antibody panels: flow and mass cytometry, multiplexed imaging', feat: '5 000 to 10 000 proteins in a deep tissue run, tens with antibody panels',
    change: 'Slower than RNA. Protein amount correlates only moderately with RNA amount, because translation and degradation are regulated separately.',
    ml: 'Proteins cannot be amplified the way DNA can, so low-abundance proteins fall below the detection limit. Missing values are not missing at random. Do not impute them as if they were.',
    bulk: [50, .78, 'mnar', 'One row per sample, one column per protein. Whole columns thin out towards low-abundance proteins.'],
    single: [26, .95, 'count', 'With antibodies: one row per cell and a few dozen chosen proteins, nearly complete. You only see what you decided to look for.'] },
  { id: 'met', name: 'Metabolomics', mol: 'Small molecules', q: 'What is actually happening?', time: 'seconds to minutes',
    what: 'Sugars, amino acids, lipids and other small molecules: the substrates and products of the cell\'s chemistry. The layer closest to the observable phenotype.',
    tech: 'Mass spectrometry (LC-MS, GC-MS), NMR, and mass spectrometry imaging for spatial maps', feat: 'Hundreds to a few thousand signals, many of them not yet identified',
    change: 'Very fast. Levels shift with meals, time of day, oxygen supply and sample handling.',
    ml: 'There is no genome to look molecules up in, so many features are just a mass and a retention time. Intensities are not comparable between molecules, only within one.',
    bulk: [34, .92, 'count', 'One row per sample, fewer columns than the other layers, mostly filled.'],
    single: [34, .7, 'mnar', 'Mass spectrometry imaging: one row per pixel of a tissue section, one column per mass. A full spectrum behind every pixel.'] }
];
let li = 2, mode = 'bulk';
const W = 420, H = 150, cv = $('#mat'), ctx = Primer.canvas(cv, W, H);

function matrix(spec, seed) {
  const [cols, fill, style] = spec, rows = 22, r = Primer.rng(seed);
  const cw = W / cols, ch = H / rows;
  ctx.fillStyle = '#f2f3f6'; ctx.fillRect(0, 0, W, H);
  const colLevel = Array.from({ length: cols }, () => r());
  for (let j = 0; j < cols; j++) for (let i = 0; i < rows; i++) {
    const p = style === 'mnar' ? Math.min(1, fill * 1.9 * (1 - j / cols) + .08) : fill;
    if (r() > p) continue;
    const v = style === 'binary' ? 1 : Math.min(1, .2 + .8 * colLevel[j] * (.5 + r()));
    ctx.fillStyle = `rgba(59,72,168,${v.toFixed(2)})`;
    ctx.fillRect(j * cw + .5, i * ch + .5, cw - 1, ch - 1);
  }
}
function show() {
  const l = layers[li], spec = l[mode];
  $$('#stack .layer').forEach((b, i) => b.setAttribute('aria-pressed', i === li));
  $$('#modes .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  $('#l-name').textContent = `${l.name}: ${l.q}`;
  $('#l-what').textContent = l.what;
  $('#l-facts').innerHTML = [['Measured with', l.tech], ['Features', l.feat], ['Changes', l.change]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('#l-ml').textContent = l.ml;
  $('#l-mat').textContent = spec[3] + ' (Sketch, not real data.)';
  matrix(spec, 11 + li * 7 + (mode === 'bulk' ? 0 : 3));
}
$('#stack').innerHTML = layers.map((l, i) => `${i ? '<div class="arrow" aria-hidden="true">▼</div>' : ''}<button class="layer" data-i="${i}"><b>${l.name}</b><em>${l.time}</em><span>${l.mol} · ${l.q}</span></button>`).join('');
$$('#stack .layer').forEach(b => b.onclick = () => { li = +b.dataset.i; show(); });
$('#modes').innerHTML = '<button class="chip" data-m="bulk">Bulk samples</button><button class="chip" data-m="single">Single-cell or spatial</button>';
$$('#modes .chip').forEach(b => b.onclick = () => { mode = b.dataset.m; show(); });
show();

const L = ['Genomics', 'Epigenomics', 'Transcriptomics', 'Proteomics', 'Metabolomics'];
const pick = (right, why, wrongs) => ({ correct: right, options: L.map((n, i) => [n, i === right ? why : (wrongs[i] || 'Not the most direct layer for this question. Think about which molecule the question is about.')]) });
Primer.quiz($('#quiz'), [
  { q: 'Does this patient carry an inherited variant that raises the risk of breast cancer?', ...pick(0, 'Right. Inherited risk is written in the DNA sequence and does not change.', { 2: 'RNA shows activity, not the inherited sequence itself.' }) },
  { q: 'A skin cell and a neuron of the same person have the same DNA. Why do they use different genes?', ...pick(1, 'Right. Different regions are open or shut, and different marks sit on the DNA and histones.', { 0: 'The sequence is the same in both cells. The difference lies in which parts are accessible.', 2: 'The transcriptome shows that they differ. The epigenome is a large part of why.' }) },
  { q: 'Which genes does an immune cell switch on in the first two hours after it detects an infection?', ...pick(2, 'Right. RNA levels respond within minutes to hours and can be read genome-wide.', { 3: 'Protein levels follow more slowly, and you asked about genes being switched on.' }) },
  { q: 'A signalling protein is switched on when a phosphate group is attached to it (phosphorylation). Has that happened in the treated cells?', ...pick(3, 'Right. Phosphorylation is a modification of the protein. No amount of RNA sequencing can see it.', { 2: 'RNA tells you how much of the protein may be made, not whether it is activated.' }) },
  { q: 'Lactate is a small molecule that cells produce when oxygen runs short. Is it piling up in the core of a tumour section?', ...pick(4, 'Right. Lactate is a small molecule. Mass spectrometry imaging can map it across the section.', { 3: 'Enzyme levels hint at it, but the question is about the metabolite itself.' }) }
]);
