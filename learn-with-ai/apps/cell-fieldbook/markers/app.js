// Relative RNA levels in teaching examples, not measurements from the pictured cells.
const lessons = [
  {
    title: 'A round-cell lookalike', observation: 'A compact nucleus and a slim rim of cytoplasm fit several resting lymphocytes.',
    refs: ['B cell', 'T cell', 'NK cell'],
    rows: [
      ['MS4A1', 'High', 'High', 'Low', 'Low'],
      ['CD79A', 'High', 'High', 'Low', 'Low'],
      ['CD3D', 'Low', 'Low', 'High', 'Low']
    ],
    key: 'MS4A1 and CD79A often travel together in mature B-cell profiles. CD3D is part of the T-cell receptor complex.',
    question: 'Which family fits the mystery cluster?', guide: 'RNA gives a readout of which genes a cell uses. Here, each column summarizes a group of similar cells. Compare one gene at a time.',
    options: [['T cells', 'The T-cell reference has high CD3D. Check which reference shares both high signals in the mystery column.'], ['B cells'], ['NK cells', 'The NK reference is low for both MS4A1 and CD79A. Find the column with two highs.']],
    correct: 1, result: 'Best match: B cells.', why: 'MS4A1 and CD79A agree on a B-cell identity. A routine smear would rarely let you make that call from shape alone.'
  },
  {
    title: 'A cell with more cytoplasm', observation: 'A folded nucleus and abundant gray-blue cytoplasm suggest a monocyte on a blood smear.',
    refs: ['B cell', 'Monocyte', 'T cell'],
    rows: [
      ['LYZ', 'High', 'Low', 'High', 'Low'],
      ['CD14', 'High', 'Low', 'High', 'Low'],
      ['CD3D', 'Low', 'Low', 'Low', 'High']
    ],
    key: 'LYZ encodes lysozyme, an enzyme found in several myeloid cell types. CD14 is prominent on classical monocytes.',
    question: 'Does the RNA support a monocyte label?', guide: 'Check whether the two strongest clues agree. One gene can appear in several cell types.',
    options: [['Yes, both high signals fit'], ['No, the T-cell pattern fits better', 'T cells in this panel have high CD3D. The mystery cluster has low CD3D.'], ['No, the B-cell pattern fits better', 'Compare CD14 and LYZ in the B-cell column with the mystery column.']],
    correct: 0, result: 'Two clues support a classical monocyte.', why: 'CD14 and LYZ together fit a classical blood monocyte among these references. The folded nucleus gives a compatible visual clue.'
  },
  {
    title: 'A shared killing program', observation: 'Cytotoxic T cells and natural killer cells can both contain visible granules.',
    refs: ['B cell', 'Killer T', 'NK cell'],
    rows: [
      ['NKG7', 'High', 'Low', 'High', 'High'],
      ['GNLY', 'High', 'Low', 'High', 'High']
    ],
    key: 'NKG7 and GNLY can both occur in cells equipped to kill other cells. A shared biological function can create a shared RNA pattern.',
    question: 'How specific can your label be?', guide: 'Killer T is short for cytotoxic T cell. Count how many reference columns match every displayed gene.',
    options: [['Definitely an NK cell', 'The killer T reference also matches both genes. Would either label exclude a matching reference?'], ['Definitely a killer T cell', 'The NK reference also matches both genes. Look for an answer that keeps both possibilities open.'], ['Either NK or killer T fits']],
    correct: 2, result: 'Keep both candidates.', why: 'These genes suggest a shared function. T-cell receptor genes could help decide between the two families.'
  },
  {
    title: 'One more measurement', observation: 'The same illustrative cytotoxic cluster now has two additional genes available.',
    refs: ['B cell', 'Killer T', 'NK cell'],
    rows: [
      ['NKG7', 'High', 'Low', 'High', 'High'],
      ['GNLY', 'High', 'Low', 'High', 'High'],
      ['CD3D', 'High', 'Low', 'High', 'Low'],
      ['CD3E', 'High', 'Low', 'High', 'Low']
    ],
    key: 'CD3D and CD3E encode two components of the T-cell receptor complex. They add information about lineage to the shared cytotoxic signals.',
    question: 'Which new evidence breaks the tie?', guide: 'The first two rows still fit NK and killer T cells. Compare their receptor genes in the last two rows.',
    options: [['High NKG7 identifies NK', 'NKG7 is high in both cytotoxic references. Compare CD3D and CD3E.'], ['High CD3D and CD3E support T cells'], ['High GNLY identifies killer T', 'GNLY is shared across both cytotoxic references here. Check the two receptor genes.']],
    correct: 1, result: 'The receptor genes favor cytotoxic T cells.', why: 'The added genes identify a lineage within a shared functional program. A low RNA signal can also reflect incomplete sampling, especially in a single cell.'
  }
];

Fieldbook.cases({
  lessons, noun: 'Panel', task: 'RNA reading room',
  renderEvidence(l, i) {
    return `<div class="instrument-bar"><span class="cap">Expression matrix</span><small>Human blood</small></div>
      <div class="matrixboard"><table><caption>${l.title}</caption><thead><tr><th scope="col">Gene</th>
      <th scope="col">Mystery</th>${l.refs.map(ref => '<th scope="col">' + ref + '</th>').join('')}</tr></thead>
      <tbody>${l.rows.map(([gene, ...values]) => '<tr><th scope="row">' + gene + '</th>' + values.map((v, j) =>
        `<td class="val-${v.toLowerCase()}${j === 0 ? ' sample' : ''}">${v}</td>`).join('') + '</tr>').join('')}</tbody></table>
      <p class="matrix-note">Illustrative values. High means this group has more RNA from that gene than the low groups do.</p>
      <details class="marker-key"><summary>What do these genes tell me?</summary><p>${l.key}</p></details></div>
      <div class="imaging-note"><span class="cap">${i === 3 ? 'Follow-up' : 'Microscopy clue'}</span><p>${l.observation}</p></div>`;
  },
  nextApp: ['../lineage/index.html', 'Explore the cell family tree'],
  summary: 'You matched cell families, spotted a shared program, and identified the extra measurement that could resolve an ambiguous label.',
  notes: `<p>The tables use invented high and low values to illustrate typical patterns across groups of human blood cells. They are independent of the photographs in Smear detective. Expression varies with cell state, donor and assay.</p>
    <p><a href="https://satijalab.org/seurat/articles/pbmc3k_tutorial">Satija Lab · Annotating human blood clusters with Seurat</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/31118283/">Pizzolato et al. · Shared cytotoxic programs in human lymphocytes</a></p>`
});
