// Bench Primers: shared helpers. Everything runs locally in the browser.
const Primer = (() => {
  const apps = [
    ['scopes', 'Which microscope?'], ['fluorescence', 'Fluorescence 101'],
    ['staining', 'Stain builder'], ['cd-markers', 'CD decoder'],
    ['omics', 'Omics stack'], ['mass-spec', 'Mass spec 101'],
    ['leakage', 'Split it right'], ['seg-metrics', 'Metric bench'], ['tokens', 'What is a token?'],
    ['flow', 'Flow lab'], ['maldi', 'MALDI imaging'], ['metabolomics', 'Metabolomics 101'], ['lipidomics', 'Lipidomics 101']
  ];
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Page chrome: masthead with series navigation, and the footer.
  function chrome(current) {
    const nav = apps.map(([id, name]) =>
      `<a href="../${id}/"${id === current ? ' aria-current="page"' : ''}>${name}</a>`).join('');
    document.body.insertAdjacentHTML('afterbegin',
      `<header class="top"><div class="wrap masthead"><a class="brand" href="../../../">MMV Lab · Learn with AI</a><span class="series">Bench Primers</span><nav aria-label="Bench Primers apps">${nav}</nav></div></header>`);
    document.body.insertAdjacentHTML('beforeend',
      `<footer class="wrap end"><a href="../../../">All Learn with AI apps</a><span>Simplified teaching models, created with AI. Check primary sources before you design an experiment. · Microscopy Machine Vision Lab · ISAS</span></footer>`);
  }

  // Multiple-choice quiz. items: [{q, options: [[text, feedback], ...], correct}]
  function quiz(root, items) {
    let solved = 0;
    root.classList.add('quiz');
    root.innerHTML = items.map((it, i) =>
      `<div class="q" data-q="${i}"><p class="stem">${i + 1}. ${it.q}</p><div class="opts">${it.options.map(([t], j) =>
        `<button class="opt" data-o="${j}">${t}</button>`).join('')}</div><p class="fb" role="status"></p></div>`).join('') +
      `<p class="score" role="status">0 of ${items.length} solved</p>`;
    $$('.q', root).forEach((qel, i) => {
      const it = items[i];
      $$('.opt', qel).forEach((b, j) => b.onclick = () => {
        if (qel.dataset.done) return;
        const fb = $('.fb', qel);
        if (j === it.correct) {
          qel.dataset.done = '1'; solved++;
          b.classList.add('right');
          fb.className = 'fb good'; fb.innerHTML = it.options[j][1];
          $('.score', root).textContent = `${solved} of ${items.length} solved`;
        } else {
          b.classList.add('wrong');
          fb.className = 'fb bad'; fb.innerHTML = it.options[j][1];
        }
      });
    });
  }

  // Seeded random numbers so every visit shows the same synthetic data.
  function rng(seed) {
    let s = seed >>> 0;
    const u = () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    u.normal = () => { let a = 0; while (a === 0) a = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); };
    return u;
  }

  // Crisp canvas for high-density screens; returns the 2D context in CSS pixels.
  function canvas(el, w, h) {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    el.width = w * r; el.height = h * r;
    const ctx = el.getContext('2d');
    ctx.setTransform(r, 0, 0, r, 0, 0);
    return ctx;
  }
  return { $, $$, chrome, quiz, rng, canvas };
})();
