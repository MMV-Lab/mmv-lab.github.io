// Edges show selected relationships in a simplified human blood-cell lineage.
const cells = {
  stem: {
    name: 'Blood stem cell', children: ['myeloid', 'lymphoid'],
    job: 'A blood-forming stem cell can renew itself and give rise to every cell family on this map.',
    image: 'In marrow, many immature cells look round with a large nucleus. Shape alone cannot establish stem-cell identity.',
    rna: 'CD34 can help find immature cells, but many progenitors share it.'
  },
  myeloid: {
    name: 'Myeloid progenitor', children: ['blast', 'mono', 'mast', 'mega', 'rbc'],
    job: 'A progenitor is a developing cell with fewer possible futures. This branch includes several immune cells as well as red cells and platelets.',
    image: 'A still image cannot show which descendants an individual progenitor will produce.',
    rna: 'As cells specialize, their RNA profiles gradually acquire the patterns of their future family.'
  },
  lymphoid: {
    name: 'Lymphoid progenitor', children: ['t', 'b', 'nk'],
    job: 'This branch groups the developing relatives of T cells, B cells and natural killer cells.',
    image: 'A small round lymphocyte on a blood smear can belong to more than one family.',
    rna: 'Receptor genes can help distinguish branches that overlap in appearance.'
  },
  blast: {
    name: 'Myeloblast', children: ['neut', 'eos', 'baso'],
    job: 'An immature marrow cell on the way to becoming a granulocyte, a white blood cell with packets of stored proteins. Intermediate stages are folded into these branches.',
    image: 'A large nucleus occupies much of the young cell. The distinctive granules of mature cells emerge later.',
    rna: 'Developing myeloid cells can express MPO, the gene for a granule enzyme.'
  },
  neut: {
    name: 'Neutrophil', job: 'An early responder that moves into inflamed tissue and engulfs microbes.',
    image: 'Look for one nucleus folded into connected lobes. A segmentation model can accidentally count those lobes as separate cells.',
    rna: 'FCGR3B is a useful clue for mature human neutrophils.'
  },
  eos: {
    name: 'Eosinophil', job: 'Releases granule contents during some parasite responses and allergic inflammation.',
    image: 'Coarse orange-pink granules fill the cell. The nucleus often has two lobes.',
    rna: 'EPX encodes eosinophil peroxidase, a protein stored in the granules.'
  },
  baso: {
    name: 'Basophil', job: 'A rare circulating immune cell that releases histamine during allergic responses.',
    image: 'Dense blue-purple granules can hide much of the nucleus in a stained smear.',
    rna: 'Basophils and mast cells both express genes for the high-affinity IgE receptor. A single shared marker leaves their identity open.'
  },
  mono: {
    name: 'Monocyte', children: ['mac'], job: 'Circulates in blood and can enter tissue and mature into a macrophage.',
    image: 'Look for a folded or indented nucleus with a broad skirt of gray-blue cytoplasm.',
    rna: 'CD14 and LYZ together support a classical monocyte label in human blood.'
  },
  mac: {
    name: 'Macrophage', job: 'Engulfs debris and microbes in tissues. Some arise from monocytes. Many resident populations are established before birth.',
    image: 'Tissue macrophages can spread out and contain visible pockets of ingested material.',
    rna: 'C1QA and C1QB often appear together in tissue macrophage profiles. Their surroundings influence expression.'
  },
  mast: {
    name: 'Mast cell', job: 'Lives in tissues and releases stored signals, including histamine, during allergic responses.',
    image: 'Packed granules can give this cell a speckled appearance. Tissue location helps distinguish it from a circulating basophil.',
    rna: 'TPSAB1 encodes a granule protein called tryptase. Its expression alongside KIT supports a mast-cell label.'
  },
  mega: {
    name: 'Megakaryocyte', children: ['plt'], job: 'A large marrow cell that sheds pieces of its cytoplasm as platelets.',
    image: 'Its size and enormous, multilobed nucleus stand out among nearby marrow cells.',
    rna: 'PF4 and PPBP are abundant transcripts of the megakaryocyte and platelet family.'
  },
  plt: {
    name: 'Platelet', job: 'A small cell fragment that helps seal a break in a blood vessel.',
    image: 'Look for a tiny purple granular fragment between much larger red cells. Human platelets have no nucleus.',
    rna: 'Platelets inherit RNA from the megakaryocyte. Platelet RNA can turn up in a blood sample even though platelets lack nuclei.'
  },
  rbc: {
    name: 'Red blood cell', job: 'Also called an erythrocyte. It carries oxygen using hemoglobin.',
    image: 'Mature human red cells are pink discs, often with a paler middle. They lose their nucleus during maturation.',
    rna: 'Developing red cells make abundant hemoglobin RNA. Mature red cells contain little RNA.'
  },
  t: {
    name: 'T cell', job: 'T cells recognize specific targets. Some coordinate other immune cells and some kill affected cells.',
    image: 'Many resting T cells have a round nucleus and narrow cytoplasm, much like resting B cells.',
    rna: 'CD3D and CD3E encode parts of the T-cell receptor complex and support a T-cell label.'
  },
  b: {
    name: 'B cell', children: ['plasma'], job: 'Recognizes targets through its B-cell receptor. After activation, some B cells become plasma cells.',
    image: 'A resting B cell can resemble a resting T cell on a routine smear. A round nucleus is too little evidence for either subtype.',
    rna: 'MS4A1 and CD79A together support a mature B-cell identity.'
  },
  plasma: {
    name: 'Plasma cell', job: 'An antibody-secreting descendant of an activated B cell.',
    image: 'The nucleus sits off to one side. A pale zone often lies next to it where secreted proteins are processed.',
    rna: 'Antibody transcripts can dominate the RNA profile of this busy secretory cell.'
  },
  nk: {
    name: 'Natural killer cell', job: 'Recognizes and removes some stressed or abnormal cells. Its short name is NK cell.',
    image: 'Some NK cells look like large lymphocytes with granules. Cytotoxic T cells can look similar.',
    rna: 'NKG7 and GNLY can be strong signals. Cytotoxic T cells can share this pattern, so check for T-cell receptor genes too.'
  }
};

const routes = [
  { target: 'plasma', clue: 'Trace the route to an antibody factory.', hint: 'An activated B cell can become an antibody-secreting plasma cell.' },
  { target: 'neut', clue: 'Trace the route to a first responder with a segmented nucleus.', hint: 'Neutrophils belong to the myeloid granulocyte family.' },
  { target: 'mac', clue: 'Trace a path from the marrow to a debris-clearing cell in tissue.', hint: 'A myeloid cell can travel through the blood as a monocyte before becoming a macrophage.' },
  { target: 'plt', clue: 'Trace the origin of a tiny, nucleus-free clotting fragment.', hint: 'Megakaryocytes on the myeloid branch shed platelets.' }
];
const parent = {};
for (const [id, cell] of Object.entries(cells)) {
  for (const child of cell.children || []) parent[child] = id;
}
function ancestry(id) {
  const path = [id];
  while (parent[path[0]]) path.unshift(parent[path[0]]);
  return path;
}
function treeBranch(id) {
  const cell = cells[id];
  const descendants = cell.children ? '<ul>' + cell.children.map(treeBranch).join('') + '</ul>' : '';
  return `<li><button data-jump="${id}">${cell.name}</button>${descendants}</li>`;
}
const overview = `<details class="overview"><summary>Open the full cell tree</summary><p>Select a cell to open its field notes.</p><ul class="family-tree">${treeBranch('stem')}</ul></details>`;
const treeNotes = Fieldbook.sourceNotes(`<p>This teaching map compresses several intermediate stages. Its lines connect selected relatives. Human blood development also includes gradual transitions and alternative routes. Cell symbols are schematic and sizes are illustrative.</p>
<p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5496982/">Velten et al. · Human blood stem-cell differentiation</a> · <a href="https://www.proteinatlas.org/humanproteome/single+cell/single+cell+type/blood+and+immune+cells">Human Protein Atlas · Blood and immune cells</a> · <a href="../images/credits.html">Catalog image credits</a></p>`);
const root = document.querySelector('#activity');
const requestedCell = new URLSearchParams(location.search).get('cell');
let focusCell = Object.hasOwn(cells, requestedCell) ? requestedCell : 'stem';
let mode = 'explore';
let round = 0;
function draw(moveFocus = false) {
  const cell = cells[focusCell];
  const ancestors = ancestry(focusCell).slice(0, -1);
  const challenge = mode === 'trace';
  const route = routes[round];
  const reached = challenge && focusCell === route.target;
  function node(id) {
    return `<button class="node" data-child="${id}">${Fieldbook.cellIcon(id)}${cells[id].name}</button>`;
  }
  root.innerHTML = `<div class="activity-head"><div><b>Human blood cell map</b></div><div class="segmented">
    <button data-mode="explore" aria-pressed="${!challenge}">Explore</button><button data-mode="trace" aria-pressed="${challenge}">Trace a route</button></div></div>
    <div class="bench"><section class="instrument" aria-label="Lineage diagram">
    <div class="instrument-bar"><span class="cap">Lineage map</span><small>Selected descendants</small></div>
    <div class="branchboard"><div class="branch-parent" tabindex="-1" role="group" aria-label="Current cell: ${cell.name}">${Fieldbook.cellIcon(focusCell)}${cell.name}</div>
    ${cell.children ? '<div class="twig"></div><div class="children">' + cell.children.map(node).join('') + '</div>' : ''}</div>
    <div class="instrument-foot"><div class="path">${ancestors.map(id => challenge ? '<span>'+cells[id].name+'</span>' : '<button data-back="'+id+'">'+cells[id].name+'</button>').join(' / ')}${ancestors.length ? ' / ' + cell.name : ''}</div>
    ${challenge ? (reached ? 'Destination reached.' : 'Choose the next branch on the map.') : (cell.children ? 'Select a descendant to follow its branch.' : 'Select an ancestor above to follow another branch.')}</div></section>
    <section class="worksheet"><p class="kicker">${challenge ? 'Route ' + (round + 1) + ' of ' + routes.length : 'Cell field notes'}</p>
    <h2 tabindex="-1">${challenge && !reached ? route.clue : cell.name}</h2>
    ${!challenge || reached ? `<dl class="dossier"><div><dt>What it does</dt><dd>${cell.job}</dd></div><div><dt>Under the microscope</dt><dd>${cell.image}</dd></div><div><dt>RNA clue</dt><dd>${cell.rna}</dd></div></dl>` :
    `<p class="guidance">You are at <strong>${cell.name.toLowerCase()}</strong>. Which descendant brings you closer?</p><details class="fact"><summary>Need a clue?</summary><p>${route.hint}</p></details>`}
    <div role="status" class="response"></div>
    ${reached ? '<div class="actions"><button class="primary" data-next>'+ (round === routes.length - 1 ? 'Finish routes' : 'Next route') +'</button></div>' : ''}
    </section></div>${challenge ? '' : overview}${treeNotes}`;
  root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    if (mode === b.dataset.mode) return;
    mode = b.dataset.mode; focusCell = 'stem'; round = 0; draw(true);
  });
  root.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { focusCell = b.dataset.jump; draw(true); });
  root.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { focusCell = b.dataset.back; draw(true); });
  root.querySelectorAll('[data-child]').forEach(b => b.onclick = () => {
    const child = b.dataset.child;
    if (challenge && !ancestry(route.target).includes(child)) {
      const status = root.querySelector('.response');
      status.className = 'response retry';
      status.textContent = cells[child].name + ' leads elsewhere. ' + route.hint;
      return;
    }
    focusCell = child; draw(true);
  });
  const next = root.querySelector('[data-next]');
  if (next) next.onclick = () => {
    if (round < routes.length - 1) { round++; focusCell = 'stem'; draw(true); }
    else {
      root.innerHTML = `<section class="finish"><p class="kicker">Session complete</p><h2 tabindex="-1">Four routes traced.</h2><p>You followed an antibody-secreting cell, a granulocyte, a tissue scavenger and a clotting fragment back to the same blood-forming ancestor.</p><div class="actions"><a class="primary" href="../smear/index.html">Try Smear detective</a><button class="secondary">Explore the map</button></div></section>${treeNotes}`;
      root.querySelector('h2').focus();
      root.querySelector('button').onclick = () => { mode = 'explore'; focusCell = 'stem'; round = 0; draw(true); };
    }
  };
  if (moveFocus) root.querySelector(reached ? 'h2' : '.branch-parent').focus();
}
draw();
