// Each case pairs an observable with a biological interpretation and a limit on inference.
const readings = {
  complex: ['Cibir et al. · ComplexEye and human neutrophil tracking', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10713721/'],
  clinical: ['Turki, Gunzer and colleagues · Migration in acute myeloid leukemia', 'https://doi.org/10.1093/jleuko/qiae250'],
  marrow: ['Cowland & Borregaard · Granule transcripts across human marrow maturation', 'https://pubmed.ncbi.nlm.nih.gov/10614782/'],
  early: ['Human neutrophil progenitors · Granule programs in figure 5', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11868371/'],
  vessel: ['Phillipson et al. · Intravital imaging of adhesion and crawling, figure 2 and video 1', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2118150/'],
  polarity: ['Xu et al. · Front and rear signaling in a neutrophil-like cell model', 'https://doi.org/10.1016/S0092-8674(03)00555-5'],
  cd177: ['Jung et al. · CD177 in human neutrophils, figures 1–3', 'https://doi.org/10.1002/advs.76236'],
  donors: ['Squair et al. · Biological replication in single-cell analyses', 'https://doi.org/10.1038/s41467-021-25960-2']
};

const modules = [
  {
    name: 'Measure motion', context: 'Live human cells', title: 'What does a straight track establish?',
    task: 'Scrub the movie. Compare path length with end-to-end displacement, then change the sampling interval.',
    answers: ['The cell sensed a chemical gradient.', 'The cell kept a similar heading over this window.', 'The cell belongs to a distinct molecular subtype.'], correct: 1,
    retry: ['A direction of travel is visible. Where is the independent measurement of the gradient?', '', 'The example contains positions and times. A subtype would require a linked molecular measurement.'],
    claim: 'A straight trajectory supports directional persistence over the observed interval. Calling it chemotaxis also requires a known gradient direction and a population-level bias toward it.',
    biology: 'Motility has separable components. Speed describes how fast the cell covers ground. Persistence describes how well it maintains a heading over time. Chemotaxis describes a bias relative to an external chemical cue. A cell can move rapidly along a curved path, or persist along a straight path in an arbitrary direction.',
    measurement: 'For each track, sum the distances between successive positions to get path length L. Divide L by elapsed time for mean speed. Straightness is end-to-end displacement divided by L. Coarser sampling joins distant observations by straight segments and can miss turns. At short intervals, localization jitter can instead inflate L.',
    test: 'The lab’s clinical study reported slower ex vivo motion at acute myeloid leukemia diagnosis than in healthy controls. Read the donor counts and follow-up design in the abstract. Seven tracks from one example field cannot reproduce that cohort comparison.',
    refs: ['complex','clinical']
  },
  {
    name: 'Read granule history', context: 'Marrow to blood', title: 'Why can a protein-rich cell have little RNA for that protein?',
    task: 'Compare the marrow transcript, mature-cell protein, and stained blood views. Ask when each signal was produced.',
    answers: ['Earlier precursors made and packaged the protein.', 'Every visible granule is actively transcribing RNA.', 'Low RNA establishes that the protein was released.'], correct: 0,
    retry: ['', 'Transcription occurs in the nucleus. Granules are storage compartments.', 'Release changes where protein is found. An RNA measurement alone cannot locate it.'],
    claim: 'Maturation separates the time of transcription from the time a granule protein is observed. Stored cargo can persist after the corresponding RNA has declined.',
    biology: 'Granulopoiesis means production of granulocytes in marrow. Successive precursors load granules with different cargo. Myeloperoxidase (MPO) is associated with early azurophilic granules. Lactoferrin (LTF) is characteristic of specific granules formed later. The nucleus also changes shape as the cell matures. These developmental processes leave different records in a mature blood cell.',
    measurement: 'A conventional smear reports morphology. RNA sequencing samples transcripts present at collection. Intracellular protein staining measures an epitope on retained cargo. A routine smear cannot identify the protein in a particular dot. To study release, define separate measurements of intracellular and extracellular protein.',
    test: 'In the human progenitor paper, find MPO in figure 5 and identify the stages where its RNA peaks and declines. If an image-to-RNA model performs poorly on mature neutrophils, ask whether the target ever tracked the visible feature at that stage.',
    refs: ['marrow','early']
  },
  {
    name: 'Locate vessel exit', context: 'Vascular recruitment', title: 'In which interval can you first label a completed exit?',
    task: 'Inspect the three time points. Use the cell’s position relative to the marked vessel lining in the depth view.',
    answers: ['A, when contact with the wall begins.', 'B, when the cell moves along the wall.', 'C, when the whole cell is on the tissue side.'], correct: 2,
    retry: ['Contact establishes neither passage through the wall nor arrival in tissue.', 'Crawling changes position along the wall. Which frame shows that the entire cell crossed it?', ''],
    claim: 'An exit label needs a resolved boundary, time ordering, and a cell that completes the crossing. A projected cell overlapping the vessel can still be inside.',
    biology: 'Neutrophils can roll on activated endothelium, arrest, crawl along the inner vessel surface, then pass through the lining. In inflamed mouse venules, Phillipson and colleagues found distinct contributions from the integrins LFA-1 to firm adhesion and Mac-1 to subsequent crawling. The stages have different biological meanings even when both appear as slowly moving cells.',
    measurement: 'A two-dimensional projection collapses depth. A cell above the wall and one beneath it may occupy the same image coordinates. Label arrest, crawling and completed passage separately. A track that fades as it reaches the wall has an unresolved outcome.',
    test: 'Specify a denominator before comparing groups. Exits per adherent cell asks about passage after adhesion. Exits per vessel length per minute also depends on cell delivery and arrest. The two quantities can move in different directions.',
    refs: ['vessel']
  },
  {
    name: 'Read cell polarity', context: 'Front and rear', title: 'Which observation links a molecular pattern to movement?',
    task: 'Switch signal channels. Compare their locations to the displacement of the same cell in the next frame.',
    answers: ['Total fluorescence is high in this field.', 'The actin-rich edge faces subsequent movement and the rear retracts.', 'The nucleus looks lobulated in one frame.'], correct: 1,
    retry: ['Total intensity loses the spatial arrangement of the signal.', '', 'Nuclear lobes can help recognize a neutrophil, but they do not identify a persistent leading edge.'],
    claim: 'Spatially resolved signals and a later displacement support a front–rear interpretation. Establishing a causal role for a pathway needs independent functional evidence.',
    biology: 'A migrating cell breaks symmetry. Local actin assembly helps extend a protrusion at the front, while contractile actomyosin helps retract the rear. Xu and colleagues dissected front-associated Rac signaling and rear-associated Rho signaling in differentiated HL-60 cells, a human neutrophil-like cell line. Polarization can occur even in a spatially uniform stimulus.',
    measurement: 'Use the centroid only to define translation. To quantify polarity, register the cell boundary and estimate where signal is enriched around its perimeter. Score alignment against a later displacement vector. Mask very small displacements because their angles are unstable.',
    test: 'A reporter in an HL-60 model and a label-free movie of primary human cells measure different things. A shape predictor trained on the first needs paired validation in the second before its output can be interpreted as pathway activity.',
    refs: ['polarity','complex']
  },
  {
    name: 'Resolve CD177', context: 'Surface phenotype', title: 'Did the negative cells acquire a new subtype label?',
    task: 'Compare the positive fraction with fluorescence within positive cells. Then inspect the RNA readout.',
    answers: ['The brighter positive group proves all cells converted.', 'Low mature-cell RNA puts every cell in the negative group.', 'The positive group brightened while its fraction held steady here.'], correct: 2,
    retry: ['Mean brightness and fraction positive summarize different properties. Compare both columns.', 'The mature cells can retain surface protein after the transcript has become scarce.', ''],
    claim: 'Surface abundance within a positive subset and the fraction of positive cells answer different questions. Mature-cell RNA can also be a poor surrogate for a surface-protein label.',
    biology: 'CD177 is a surface protein with donor-dependent expression in human neutrophils. In the cited study, repeat sampling of 11 healthy donors extended to 160 days. The proportion of CD177-positive cells was relatively stable within donors. Under the tested conditions, already-positive cells could increase surface signal while negative cells remained negative.',
    measurement: 'An activation state can change the brightness of a marker without changing subset membership. The paper also measured CD62L, a surface protein that can be shed during activation. This independent readout helped evaluate whether the negative population had responded. A gate or threshold defines which events count as positive.',
    test: 'Read figures 2 and 3 side by side. One follows surface phenotype under activation, the other compares RNA across developmental stages. For an imaging classifier of surface status, use measured surface protein as the reference and document thresholds, acquisition batch and donor.',
    refs: ['cd177']
  },
  {
    name: 'Audit the donors', context: 'Cohort inference', title: 'What explains the apparent improvement after pooling cells?',
    task: 'Compare all tracks pooled with each donor weighted equally. The recorded speed within each donor is unchanged.',
    answers: ['The follow-up sample contains more tracks from the faster donor.', 'Each donor’s neutrophils gained speed.', 'A larger cell count creates more independent donors.'], correct: 0,
    retry: ['', 'Read the paired speeds in each donor row before interpreting the pooled mean.', 'Tracks from the same donor share biological history. More tracks improve that donor’s estimate.'],
    claim: 'The pooled average changes because donor representation changes. Pairing the time points within each donor removes this particular compositional effect.',
    biology: 'Differences between people can be large even for cells collected from the same tissue. A changing blood-cell population can also reflect recruitment, marrow release, or differential survival. A different mean in a new sample cannot by itself identify which process changed.',
    measurement: 'For paired visits, estimate the contrast within each donor. Then summarize the donor contrasts or fit a hierarchical model that accounts for repeated measurements. In RNA analyses, one approach sums counts within donor and cell type before testing. For tracking, summarize the relevant track metric before comparing donors.',
    test: 'Define the population your model should generalize to. If the intended user brings a new donor, keep all fields, wells and time points from that donor together in the evaluation split. Compare model performance against a baseline and report uncertainty across donors.',
    refs: ['donors','cd177']
  }
];

const designItems = [
  {label:'Biological target', question:'Which reference label would test a claim about CD177 on an individual tracked cell?', options:['Bulk RNA from the whole donor sample','Surface CD177 measured on that same indexed cell','A speed cutoff selected from the movie'], correct:1, why:'Register the tracked cell to its surface-protein measurement. Check registration errors, ambiguous gates and whether labeling affects movement.'},
  {label:'Prediction time', question:'Which inputs should the model receive when making a label-free prediction?', options:['The motility movie acquired before the reference readout','The movie with the CD177 stain included','The donor’s measured fraction positive as the cell’s answer'], correct:0, why:'Keep the reference channel out of the predictors. Retain donor, well and acquisition metadata for auditing shortcuts.'},
  {label:'Generalization', question:'How would you test the claim for a new donor?', options:['Randomize frames across train and test','Randomize tracks from every donor across both sets','Reserve whole donors and compare with a prespecified baseline'], correct:2, why:'Separate donors before feature selection, threshold tuning and model fitting. Report per-donor discrimination and calibration where estimable, alongside prevalence and uncertainty.'}
];
