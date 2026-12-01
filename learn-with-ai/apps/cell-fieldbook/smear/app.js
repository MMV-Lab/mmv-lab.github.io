const slides = [
  {
    id: 'neutrophil', family: 'neut', alts: ['At center, purple lobes linked by thin bridges share one pale, granular cell.', 'Dark lobes with narrow connections sit inside one pale granular cell.'],
    question: 'How many nuclei are in the central cell?', guide: 'Look for thin bridges between the purple lobes. The pale pink discs around the cell are red blood cells.',
    options: [['One folded, connected nucleus'], ['One nucleus per purple lobe', 'Follow the narrow purple bridges. Each joins two lobes of the same structure.'], ['No visible nucleus', 'The stain makes nuclear material dark purple. Trace the connected dark shapes.']],
    correct: 0, result: 'One nucleus, several lobes. Meet the neutrophil.', why: 'Neutrophils are early responders to inflammation. If an image model counts each lobe as a cell, it overestimates how many responders arrived.'
  },
  {
    id: 'eosinophil', family: 'eos', alts: ['A central cell with two dark nuclear lobes and coarse pink-orange dots between them.', 'Two dark lobes sit across from one another in a cell filled with warm pink granules.'],
    question: 'Which feature would you annotate outside the nucleus?', guide: 'Cytoplasm is the material inside the cell that surrounds its nucleus. Inspect its texture.',
    options: [['The pale centers of nearby red cells', 'Stay inside the central white cell. The pale centers belong to neighboring red cells.'], ['Coarse pink-orange granules'], ['Several dark nuclear lobes', 'The lobes are inside the nucleus. Look at the smaller colored dots between them.']],
    correct: 1, result: 'The granules help identify an eosinophil.', why: 'These packets store proteins that eosinophils release in responses such as allergic inflammation. EPX is the gene for one of those proteins.'
  },
  {
    id: 'basophil', family: 'baso', alts: ['A round cell with many deep-purple grains obscuring parts of the underlying nucleus.', 'Very dark purple granules crowd a round cell and obscure the nuclear edge.'],
    question: 'Could you trace a reliable nuclear boundary?', guide: 'Imagine drawing the outline for a segmentation dataset. Look closely where the darkest grains overlap.',
    options: [['Yes, the boundary is clear everywhere', 'Several dark grains cover the edge. A smooth outline there would be a guess.'], ['There is no nucleus in this cell', 'An obscured edge does not establish that the nucleus is absent.'], ['Only partly. Dark granules obscure it.']],
    correct: 2, result: 'This basophil hides part of its nucleus.', why: 'Basophils are rare blood cells involved in allergic responses. Their dark granules can make a precise nuclear mask uncertain even when the cell type is recognizable.'
  },
  {
    id: 'monocyte', family: 'mono', alts: ['A broad, irregular pale cell surrounds a deeply indented purple nucleus. Clear pockets appear near its edge.', 'A single folded nucleus leaves room for abundant pale, patchy cytoplasm.'],
    question: 'Which outline best describes this nucleus?', guide: 'Trace the purple region. Notice the indentation and how much light cytoplasm surrounds it.',
    options: [['A single folded shape'], ['A smooth round disc', 'Follow the deep indentation along one side. A disc would have a much smoother outline.'], ['Several thinly linked lobes', 'The dark region has a broad fold. Compare it with the thin bridges in the first slide.']],
    correct: 0, result: 'A folded nucleus points toward a monocyte.', why: 'Monocytes circulate in blood and can develop into macrophages in tissue. In RNA data, CD14 and LYZ together support a classical monocyte label.'
  },
  {
    id: 'lymphocyte', family: 'lymphoid', alts: ['A dark, almost round nucleus fills most of a small white cell with a slim blue rim.', 'A compact dark nucleus nearly fills the round cell. Only a narrow rim is visible.'],
    question: 'How specific should your image label be?', guide: 'Resting B and T cells can both have a compact nucleus and a narrow rim of cytoplasm.',
    options: [['Definitely a B cell', 'Resting T cells can look just like this. Is a broader label supported?'], ['Lymphocyte, subtype unresolved'], ['Definitely a T cell', 'Resting B cells can look just like this. Which label acknowledges both possibilities?']],
    correct: 1, result: 'Keep the broader lymphocyte label.', why: 'A routine stain gives too little evidence for a B or T call here. Receptor proteins or an RNA profile can supply the missing information.'
  }
];

Fieldbook.cases({
  lessons: slides, noun: 'Slide', task: 'Blood smear bench',
  renderEvidence(l, i) {
    return `<div class="instrument-bar"><span class="cap">Peripheral blood</span><button class="scope-button zoom" aria-pressed="false">Enlarge</button></div>
      <figure class="plate"><img src="../images/${l.id}.jpg" alt="${l.alts[0]}"></figure>
      <div class="instrument-foot"><span class="mini">Slide ${String(i + 1).padStart(2,'0')}</span><div class="segmented" aria-label="Choose a specimen">
      <button data-photo="0" aria-pressed="true">Specimen A</button><button data-photo="1" aria-pressed="false">Specimen B</button></div></div>
      <div class="photo-credit">May–Grünwald–Giemsa stain · Acevedo et al. · <a href="../images/credits.html">Image credits</a></div>`;
  },
  afterRender(root, l) {
    const plate = root.querySelector('.plate');
    const zoom = root.querySelector('.zoom');
    zoom.onclick = () => {
      const active = plate.classList.toggle('close');
      zoom.setAttribute('aria-pressed', String(active));
    };
    root.querySelectorAll('[data-photo]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.photo);
      const img = plate.querySelector('img');
      img.src = '../images/' + l.id + (i ? '-2' : '') + '.jpg';
      img.alt = l.alts[i];
      root.querySelectorAll('[data-photo]').forEach(other => other.setAttribute('aria-pressed', String(other === b)));
    });
  },
  nextApp: ['../markers/index.html', 'Try Marker match'],
  summary: 'You used nuclear shape, granule texture and the amount of cytoplasm to interpret five white blood cell types. Now see what a molecular measurement can add.',
  notes: `<p>Each slide has two expert-labelled human blood-smear photographs from the Barcelona peripheral blood cell dataset. Enlargement changes the display size. Stain colors and cell shapes vary across samples.</p>
    <p><a href="../images/credits.html">Photograph credits and original specimens</a> · <a href="https://histologyguide.com/slideview/MH-033hr-summary/07-slide-1.html">Histology Guide · Blood cell morphology</a> · <a href="https://histology.leeds.ac.uk/home/lymphoid/b_t_lymphocytes/">University of Leeds · B and T lymphocytes</a></p>
    <p>Explore how the MMV Lab and collaborators image moving immune cells in <a href="https://www.nature.com/articles/s41467-023-43765-3">the ComplexEye study</a>.</p>`
});
