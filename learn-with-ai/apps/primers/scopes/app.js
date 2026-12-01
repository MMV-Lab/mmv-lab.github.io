// Which microscope? A cartoon of illumination geometry, a resolution calculator and a matching quiz.
Primer.chrome('scopes');
const { $, $$ } = Primer;

// r: [optical sectioning, speed, gentleness, depth, resolution], each 1 to 5
const modes = [
  { id: 'bright', name: 'Brightfield', geo: 'trans', r: [1, 5, 5, 1, 3],
    how: 'White light passes straight through the sample. Contrast comes from absorption, so the sample is usually stained, for example with haematoxylin and eosin (H&E).',
    ml: 'Images are RGB and the colours drift between labs, scanners and staining batches. Stain normalisation and site-wise validation matter more than architecture.',
    use: 'Typical use: histology slides, blood smears, whole-slide scanners in pathology.' },
  { id: 'phase', name: 'Phase contrast and DIC', geo: 'trans', r: [1, 5, 5, 1, 3],
    how: 'Unstained cells are nearly transparent. These optics turn small differences in optical path length into brightness, so living cells become visible without any label.',
    ml: 'Bright halos (phase) and a shadow-cast look (DIC) are optical artifacts, not structures. Intensity is not proportional to how much material is there.',
    use: 'Typical use: long live-cell movies, cell migration, routine checks of cultures.' },
  { id: 'wide', name: 'Widefield fluorescence', geo: 'wide', r: [1, 5, 4, 1, 3],
    how: 'The whole field is flooded with excitation light and a camera records all the fluorescence that comes back, in focus or not.',
    ml: 'Out-of-focus light adds a smooth haze that lowers contrast. Thin samples look great. Thick ones need deconvolution or a sectioning microscope.',
    use: 'Typical use: cultured cells on glass, high-content screening, fast time-lapse.' },
  { id: 'conf', name: 'Point-scanning confocal', geo: 'spot', r: [4, 2, 2, 3, 3],
    how: 'A focused laser spot scans the sample point by point. A pinhole in front of the detector blocks light from above and below the focus, which gives a clean optical section.',
    ml: 'The image is built pixel by pixel, so moving cells get sheared, and the noise is photon-counting (Poisson) noise. Everything in the light cone is still bleached.',
    use: 'Typical use: fixed tissue sections, 3D stacks up to roughly a hundred micrometres deep.' },
  { id: 'spin', name: 'Spinning-disk confocal', geo: 'multi', r: [3, 4, 3, 2, 3],
    how: 'A disk with thousands of pinholes scans many spots at once and a camera records them. It is much faster and gentler than a single scanning spot.',
    ml: 'In thick samples, light leaks through neighbouring pinholes and the background rises with depth. Expect camera noise rather than detector noise.',
    use: 'Typical use: fast live imaging of cells and thin tissue.' },
  { id: 'two', name: 'Two-photon', geo: 'twop', r: [4, 2, 3, 5, 3],
    how: 'A pulsed near-infrared laser excites fluorophores only where two photons arrive at once, which happens only at the focus. Infrared light also scatters less, so it reaches deep.',
    ml: 'Signal and resolution fade with depth, so a stack is not statistically uniform from top to bottom. Intravital movies also contain breathing and heartbeat motion.',
    use: 'Typical use: imaging hundreds of micrometres into living tissue, such as brain or lymph node.' },
  { id: 'sheet', name: 'Light-sheet', geo: 'sheet', r: [4, 5, 5, 4, 2],
    how: 'A thin sheet of light enters from the side and lights only the plane in focus. A camera looks at that plane from a right angle and captures it in one shot.',
    ml: 'Datasets reach terabytes. Absorbing structures cast stripes along the light path, and sharpness varies across the field as the sheet thickens.',
    use: 'Typical use: developing embryos, organoids, whole cleared organs.' },
  { id: 'tirf', name: 'TIRF', geo: 'tirf', r: [5, 5, 4, 1, 3],
    how: 'The laser is totally reflected at the glass. Only a thin evanescent field leaks into the sample and excites fluorophores within about 100 to 200 nm of the coverslip.',
    ml: 'You see a single thin layer with very little background. Anything deeper in the cell is simply absent, which is easy to mistake for a biological finding.',
    use: 'Typical use: events at the cell membrane, single-molecule imaging.' },
  { id: 'sr', name: 'Super-resolution', geo: 'spot', r: [3, 1, 1, 1, 5],
    how: 'A family of methods that beat the diffraction limit: SIM roughly doubles resolution, STED reaches tens of nanometres, and localisation methods (PALM, STORM) pinpoint single molecules.',
    ml: 'Many of these images are computed, not recorded. Reconstruction can invent or erase structure, and localisation data are point clouds rather than pixel grids.',
    use: 'Typical use: protein complexes, cytoskeleton and organelles in fixed or slowly moving cells.' }
];
const axes = ['Optical sectioning', 'Speed', 'Gentle on sample', 'Imaging depth', 'Resolution'];

// fluorophores in the cartoon sample
const rnd = Primer.rng(7);
const dots = [];
while (dots.length < 46) {
  const x = 80 + rnd() * 240, y = 68 + rnd() * 124;
  if (((x - 200) / 125) ** 2 + ((y - 130) / 64) ** 2 < 1) dots.push([x, y]);
}
[[150, 130], [200, 131], [250, 129], [120, 130], [280, 131], [200, 196], [170, 195], [235, 197]].forEach(d => dots.push(d));

const FOCUS = 130, GLASS = 200;
const inCone = (x, y, cx) => Math.abs(x - cx) <= 6 + 46 * Math.abs(y - FOCUS) / 70;
function state(geo, x, y) {
  const inFocus = Math.abs(y - FOCUS) < 7;
  if (geo === 'trans') return 'stain';
  if (geo === 'wide') return Math.abs(x - 200) < 118 ? (inFocus ? 'sharp' : 'haze') : 'dark';
  if (geo === 'spot') return inCone(x, y, 200) ? (inFocus && Math.abs(x - 200) < 9 ? 'sharp' : 'lost') : 'dark';
  if (geo === 'multi') return [150, 200, 250].some(c => inCone(x, y, c) && inFocus && Math.abs(x - c) < 9) ? 'sharp'
    : [150, 200, 250].some(c => inCone(x, y, c)) ? 'lost' : 'dark';
  if (geo === 'twop') return inFocus && Math.abs(x - 200) < 9 ? 'sharp' : 'dark';
  if (geo === 'sheet') return inFocus ? 'sharp' : 'dark';
  if (geo === 'tirf') return y > GLASS - 9 ? 'sharp' : 'dark';
  return 'dark';
}

function draw(m) {
  const g = m.geo, P = [];
  const cone = (cx, col, op) => `<polygon points="${cx - 52},60 ${cx + 52},60 ${cx + 6},${FOCUS} ${cx + 52},${GLASS} ${cx - 52},${GLASS} ${cx - 6},${FOCUS}" fill="${col}" opacity="${op}"/>`;
  P.push('<rect width="400" height="270" fill="#10191c"/>');
  // illumination
  if (g === 'trans') P.push('<rect x="110" y="18" width="180" height="182" fill="#ffe9a8" opacity=".33"/><text x="200" y="14" fill="#ffe9a8" font-size="11" text-anchor="middle">lamp above the sample</text>');
  if (g === 'wide') P.push('<rect x="82" y="60" width="236" height="140" fill="#49a8ff" opacity=".3"/>');
  if (g === 'spot') P.push(cone(200, '#49a8ff', .42));
  if (g === 'multi') [150, 200, 250].forEach(c => P.push(cone(c, '#49a8ff', .3)));
  if (g === 'twop') P.push(cone(200, '#ff5a4d', .2), `<circle cx="200" cy="${FOCUS}" r="9" fill="#7dffa1" opacity=".5"/>`);
  if (g === 'sheet') P.push(`<polygon points="20,${FOCUS - 9} 200,${FOCUS - 3} 380,${FOCUS - 9} 380,${FOCUS + 9} 200,${FOCUS + 3} 20,${FOCUS + 9}" fill="#49a8ff" opacity=".6"/><text x="22" y="${FOCUS - 14}" fill="#9fd0ff" font-size="11">sheet enters from the side</text>`);
  if (g === 'tirf') P.push(`<rect x="60" y="${GLASS - 9}" width="280" height="9" fill="#49a8ff" opacity=".7"/><path d="M96 262 L200 ${GLASS} L304 262" stroke="#49a8ff" stroke-width="3" fill="none"/>`);
  // sample outline, coverslip, objective
  P.push('<ellipse cx="200" cy="130" rx="128" ry="67" fill="none" stroke="#6c8186" stroke-dasharray="4 4"/>');
  P.push(`<rect x="40" y="${GLASS}" width="320" height="5" fill="#cfe3e6"/><text x="364" y="${GLASS + 5}" fill="#9fb4b8" font-size="10">glass</text>`);
  P.push('<polygon points="160,212 240,212 262,262 138,262" fill="#31454a" stroke="#6c8186"/><text x="200" y="244" fill="#cfe3e6" font-size="11" text-anchor="middle">objective</text>');
  P.push(`<line x1="66" x2="334" y1="${FOCUS}" y2="${FOCUS}" stroke="#ffffff" stroke-opacity=".35" stroke-dasharray="2 5"/><text x="336" y="${FOCUS - 4}" fill="#ffffff" fill-opacity=".6" font-size="10">focal plane</text>`);
  // fluorophores
  for (const [x, y] of dots) {
    const s = state(g, x, y);
    if (s === 'sharp') P.push(`<circle cx="${x}" cy="${y}" r="7" fill="#7dffa1" opacity=".3"/><circle cx="${x}" cy="${y}" r="3.4" fill="#7dffa1"/>`);
    else if (s === 'haze') P.push(`<circle cx="${x}" cy="${y}" r="9" fill="#7dffa1" opacity=".2"/><circle cx="${x}" cy="${y}" r="2.6" fill="#7dffa1" opacity=".55"/>`);
    else if (s === 'lost') P.push(`<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#ffa94d" stroke-width="1.6"/>`);
    else if (s === 'stain') P.push(`<circle cx="${x}" cy="${y}" r="3.6" fill="${m.id === 'phase' ? '#e8eef0' : '#7b3fa0'}" opacity=".85"/>`);
    else P.push(`<circle cx="${x}" cy="${y}" r="2.6" fill="#5b6b6f"/>`);
  }
  $('#scheme').innerHTML = P.join('');
}

let cur = 0;
function show(i) {
  cur = i; const m = modes[i];
  $$('#modes .chip').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  draw(m);
  $('#m-name').textContent = m.name;
  $('#m-how').textContent = m.how;
  $('#m-ml').textContent = m.ml;
  $('#m-use').textContent = m.use;
  $('#m-bars').innerHTML = axes.map((a, k) => `<div class="bar"><span>${a}</span><span class="track"><i style="width:${m.r[k] * 20}%"></i></span></div>`).join('');
}
$('#modes').innerHTML = modes.map((m, i) => `<button class="chip" data-i="${i}">${m.name}</button>`).join('');
$$('#modes .chip').forEach(b => b.onclick = () => show(+b.dataset.i));
show(2);

// resolution calculator
function calc() {
  const lam = +$('#lam').value, n = +$('#imm').value;
  let na = +$('#na').value;
  const cap = Math.round((n - 0.05) * 100) / 100;
  $('#na-warn').textContent = na > cap ? `NA cannot exceed the refractive index of the immersion medium, so it is capped at ${cap.toFixed(2)} here.` : '';
  na = Math.min(na, cap);
  const lat = 0.61 * lam / na, ax = 2 * lam * n / (na * na);
  $('#lam-o').textContent = lam + ' nm'; $('#na-o').textContent = na.toFixed(2);
  const fmt = v => v >= 1000 ? (v / 1000).toFixed(1) + ' µm' : Math.round(v) + ' nm';
  $('#r-lat').textContent = fmt(lat); $('#r-ax').textContent = fmt(ax); $('#r-px').textContent = fmt(lat / 2.3);
}
['lam', 'na', 'imm'].forEach(id => $('#' + id).oninput = calc);
calc();

Primer.quiz($('#quiz'), [
  { q: 'A pathology lab wants to digitise thousands of H&E-stained tissue slides.', correct: 0, options: [
    ['Brightfield slide scanner', 'Right. H&E is an absorbing stain, so transmitted white light is all you need, and it is fast.'],
    ['Point-scanning confocal', 'There is no fluorescence to section here, and scanning a whole slide point by point would take far too long.'],
    ['Two-photon', 'Depth is not the problem. The slide is a section only a few micrometres thick.']] },
  { q: 'You want the complete blood-vessel network of a mouse brain, in 3D, in a few hours. The brain has been cleared, which means chemically treated until it is transparent.', correct: 1, options: [
    ['Widefield fluorescence', 'A centimetre-thick sample would be a wall of out-of-focus haze.'],
    ['Light-sheet', 'Right. It lights one plane at a time, a camera grabs each plane in one shot, and clearing lets the sheet pass through the whole organ.'],
    ['TIRF', 'TIRF only sees the first 100 to 200 nm above the glass.']] },
  { q: 'Immune cells must be followed 300 µm (a third of a millimetre) deep inside an organ of a living mouse.', correct: 2, options: [
    ['Spinning-disk confocal', 'Visible light scatters too strongly at that depth and the pinholes start to leak.'],
    ['Super-resolution', 'These methods need thin, still samples and a lot of light.'],
    ['Two-photon', 'Right. Infrared excitation scatters less, and because excitation happens only at the focus, no pinhole is needed.']] },
  { q: 'Thousands of unlabelled neutrophils (fast-moving white blood cells) crawl on glass and should be tracked for an hour without disturbing them.', correct: 0, options: [
    ['Phase contrast at low magnification', 'Right. No label, very little light, and a large field of view. The halos even help detection.'],
    ['Point-scanning confocal', 'It needs a fluorescent label and delivers a high light dose to fast, sensitive cells.'],
    ['Light-sheet', 'A flat layer of cells on glass does not need optical sectioning.']] },
  { q: 'A cell releases its cargo in tiny packets (vesicles) that merge with its outer membrane. You want to count these events on a cell sitting on a glass coverslip.', correct: 1, options: [
    ['Brightfield', 'Vesicles are far too small and transparent to see without fluorescence.'],
    ['TIRF', 'Right. Only the membrane touching the glass is lit, so each fusion event flashes against a dark background.'],
    ['Two-photon', 'It would work poorly here: slower, and with thicker sections than the event you want to isolate.']] }
]);
