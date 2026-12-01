// What is a token? A token sketcher, a budget explorer, a chat simulation and two calculators.
Primer.chrome('tokens');
const { $, $$ } = Primer;

// API list prices in US dollars per million tokens, platform.claude.com, 1 December 2026.
// hit: price of a cache read. Haiku 5.5 has a second price level for prompts over 100 000 tokens.
const models = [
  { id: 'fable', name: 'Claude Fable 5.2', inp: 8, out: 40, hit: 0.20 },
  { id: 'opus', name: 'Claude Opus 5.5', inp: 4, out: 20, hit: 0.20 },
  { id: 'sonnet', name: 'Claude Sonnet 5.5', inp: 2, out: 10, hit: 0.10 },
  { id: 'haiku', name: 'Claude Haiku 5.5', inp: 0.10, out: 0.50, hit: 0.01, long: { inp: 0.50, out: 2.50, hit: 0.05 } }
];
const price = (m, promptTokens) => (m.long && promptTokens > 100000) ? m.long : m;
const usd = v => v >= 100 ? '$' + Math.round(v).toLocaleString('en-US') : v >= 1 ? '$' + v.toFixed(2) : v >= 0.01 ? '$' + v.toFixed(2) : v > 0 ? 'under 1 cent' : '$0';
const big = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + ' million' : Math.round(n).toLocaleString('en-US');

// ---------- 1. token sketcher (illustrative rules, not Claude's tokenizer)
const common = new Set(('the of and to in a is that for it as was with be by on not he this are or his from at which but have an had they you were their one all we can her has there been if more when will would who so no out up into than them only some could time these two may then do first any my now such like our over man me even most made after also did many before must through years where much your way well down should because each just those people how too little state good very make world still own see men work long get here between both life being under never day same another know while last might us great old year off come since against go came right used take three').split(' '));
const chop = (w, n) => { const out = []; for (let i = 0; i < w.length; i += n) out.push(w.slice(i, i + n)); return out; };
function sketch(text) {
  const pieces = [], re = /(\n)|([ \t]+)|([A-Za-zÀ-ɏ]+)|(\d+)|([぀-ヿ㐀-鿿가-힯])|([^\s])/gu;
  let lead = '', m;
  const push = p => { pieces.push(lead + p); lead = ''; };
  while ((m = re.exec(text))) {
    if (m[1]) { pieces.push(lead + '\n'); lead = ''; }
    else if (m[2]) lead += m[2].length > 1 ? ' ' : m[2];   // the space travels with the next piece
    else if (m[3]) {
      const w = m[3];
      if (common.has(w.toLowerCase()) || w.length <= 3) push(w);
      else if (w.length >= 8 && w === w.toUpperCase()) chop(w, 2).forEach(push);        // sequences, acronyms
      else if (/[^\x00-\x7f]/.test(w)) chop(w, 2).forEach(push);                         // accented words
      else chop(w, w.length <= 4 ? 4 : 3).forEach(push);
    }
    else if (m[4]) chop(m[4], 3).forEach(push);
    else push(m[5] || m[6]);
  }
  return pieces;
}
const presets = [
  ['English sentence', 'The cells were fixed for fifteen minutes at room temperature and then washed three times.'],
  ['Methods jargon', 'Cells were permeabilised with 0.1% Triton X-100, blocked in 5% BSA and incubated overnight at 4 °C with anti-CD3 (clone UCHT1, 1:200).'],
  ['DNA sequence', 'ATGGTGAGCAAGGGCGAGGAGCTGTTCACCGGGGTGGTGCCCATCCTGGTCGAGCTGGACGGCGACGTAAACGGCCACAAGTTCAGCGTGTCCGGCGAG'],
  ['Protein sequence', 'MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTTGKLPVPWPTLVTTF'],
  ['Table row', 'ENSG00000141510\tTP53\tchr17\t7661779\t7687550\t-1.8342\t0.00012'],
  ['German', 'Die Zellen wurden fünfzehn Minuten bei Raumtemperatur fixiert und anschließend dreimal gewaschen.'],
  ['Chinese', '细胞在室温下固定十五分钟，然后清洗三次。']
];
function cut() {
  const text = $('#text').value, pieces = sketch(text), chars = [...text].length;
  $('#pieces').innerHTML = pieces.map(p => `<span>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '↵\n')}</span>`).join('');
  $('#t-chars').textContent = chars.toLocaleString('en-US');
  $('#t-tok').textContent = pieces.length.toLocaleString('en-US');
  $('#t-ratio').textContent = pieces.length ? (chars / pieces.length).toFixed(1) : '0';
  $('#t-fit').textContent = pieces.length ? big(Math.round(chars / pieces.length * 1000) * 100) : '0';
}
$('#presets').innerHTML = presets.map((p, i) => `<button class="chip" data-i="${i}">${p[0]}</button>`).join('');
$$('#presets .chip').forEach(b => b.onclick = () => { $('#text').value = presets[+b.dataset.i][1]; $$('#presets .chip').forEach(o => o.setAttribute('aria-pressed', o === b)); cut(); });
$('#text').oninput = () => { $$('#presets .chip').forEach(o => o.setAttribute('aria-pressed', false)); cut(); };
$('#presets .chip').click();

// ---------- 2. budget explorer
function budget() {
  const n = Math.round(10 ** +$('#amt').value / 1000) * 1000, words = n * 2.7 / 6;
  $('#amt-o').textContent = n.toLocaleString('en-US');
  $('#e-words').textContent = big(Math.round(words / 1000) * 1000);
  $('#e-pages').textContent = Math.max(1, Math.round(words / 500)).toLocaleString('en-US');
  $('#e-papers').textContent = words / 7500 < 10 ? (words / 7500).toFixed(1) : Math.round(words / 7500);
  $('#e-img').textContent = Math.floor(n / 4784) + ' to ' + Math.floor(n / 1568);
  $('#cost').innerHTML = `<tr><th>Model</th><th class="r">if Claude reads them</th><th class="r">if Claude writes them</th></tr>` + models.map(m => {
    const p = price(m, n);
    return `<tr><td>${m.name}</td><td class="r">${usd(n * p.inp / 1e6)}</td><td class="r">${n > 128000 ? 'over the limit for one reply' : usd(n * m.out / 1e6)}</td></tr>`;
  }).join('');
}
$('#amt').oninput = budget; budget();

// ---------- 3. chat simulation
const opts = models.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
$('#c-model').innerHTML = opts; $('#c-model').value = 'opus';
$('#j-model').innerHTML = opts; $('#j-model').value = 'sonnet';
const val = id => Math.max(0, +$(id).value || 0);
function chat() {
  const m = models.find(x => x.id === $('#c-model').value), doc = val('#c-doc'), q = val('#c-q'), a = val('#c-a'), N = +$('#c-n').value, cache = $('#c-cache').checked;
  $('#c-n-o').textContent = N;
  const turns = []; let tin = 0, cost = 0, prevIn = 0;
  for (let t = 0; t < N; t++) {
    const old = t === 0 ? 0 : prevIn + a, fresh = t === 0 ? doc + q : q, input = old + fresh, p = price(m, input);
    // with caching: earlier material is a cache read, the new part is written to the cache at 1.25 times the input price
    cost += cache ? (old - (t ? a : 0)) * p.hit / 1e6 + (fresh + (t ? a : 0)) * p.inp * 1.25 / 1e6 : input * p.inp / 1e6;
    cost += a * p.out / 1e6;
    turns.push([old, fresh]); tin += input; prevIn = input;
  }
  $('#c-typed').textContent = big(N * q); $('#c-in').textContent = big(tin); $('#c-out').textContent = big(N * a); $('#c-cost').textContent = usd(cost);
  $('#c-note').textContent = `You typed ${big(N * q)} tokens, and Claude was billed for reading ${big(tin)}: ${Math.round(tin / Math.max(1, N * q))} times as many. The last message alone carried ${big(turns[N - 1][0] + turns[N - 1][1])} input tokens.` + (cache ? ' Caching does not reduce the token count, only the price of the repeated part, and only while you keep the conversation going.' : '');
  const W = 600, H = 300, ctx = Primer.canvas($('#chat'), W, H), max = Math.max(...turns.map(t => t[0] + t[1])), bw = (W - 50) / N;
  ctx.clearRect(0, 0, W, H); ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = '#555b6b'; ctx.textAlign = 'left'; ctx.fillText(big(max) + ' tokens', 4, 14); ctx.fillText('message 1', 44, H - 6); ctx.textAlign = 'right'; ctx.fillText('message ' + N, W - 4, H - 6);
  turns.forEach(([old, fresh], i) => {
    const x = 44 + i * bw, h1 = old / max * (H - 48), h2 = Math.max(2, fresh / max * (H - 48));
    ctx.fillStyle = '#8a5200'; ctx.fillRect(x, H - 22 - h1, Math.max(2, bw - 3), h1);
    ctx.fillStyle = '#f0c36a'; ctx.fillRect(x, H - 22 - h1 - h2, Math.max(2, bw - 3), h2);
  });
}
['c-model', 'c-doc', 'c-q', 'c-a', 'c-n', 'c-cache'].forEach(id => $('#' + id).oninput = chat); chat();

// ---------- 4. image tokens: one token per 28 x 28 patch, after fitting the model's limits
function image() {
  const w = Math.max(28, val('#i-w')), h = Math.max(28, val('#i-h')), [edge, cap] = $('#i-tier').value.split(',').map(Number);
  const tok = s => Math.ceil(w * s / 28) * Math.ceil(h * s / 28);
  let s = Math.min(1, edge / Math.max(w, h));
  while (tok(s) > cap) s *= 0.995;
  $('#i-tok').textContent = tok(s).toLocaleString('en-US');
  $('#i-seen').textContent = `${s < 1 ? 'about ' : ''}${Math.round(w * s)} × ${Math.round(h * s)}`;
  $('#i-seen-box').className = 'stat ' + (s < 1 ? 'warn' : 'ok');
  $('#i-note').textContent = s < 1
    ? `Too large for this model, so it is shrunk to ${Math.round(s * 100)} % before Claude sees it. A feature 10 pixels wide in your file becomes ${(10 * s).toFixed(1)} pixels. Cropping to the region of interest keeps the detail and costs the same or less.`
    : 'Small enough to be seen at full resolution. A smaller crop would cost proportionally fewer tokens.';
}
['i-w', 'i-h', 'i-tier'].forEach(id => $('#' + id).oninput = image); image();

// ---------- 6. job planner
const jobs = [
  ['Summarise one paper (12-page PDF)', 'opus', 30000, 800, 1, false, 'About 12 000 tokens of text plus up to 1 568 tokens for the image of each page.'],
  ['Tag 10 000 abstracts', 'haiku', 900, 150, 10000, true, 'A short instruction plus one abstract per call, and a few gene names or labels back.'],
  ['Review 200 methods sections', 'sonnet', 4000, 1200, 200, true, 'A checklist plus one methods section per call, and a structured report back.'],
  ['An afternoon with a coding agent', 'opus', 3000000, 80000, 1, false, 'An agent re-reads its growing context dozens of times, which is why the input side is so large. In practice most of it is cached.']
];
function job() {
  const m = models.find(x => x.id === $('#j-model').value), i = val('#j-in'), o = val('#j-out'), n = Math.max(1, val('#j-n')), p = price(m, i), k = $('#j-batch').checked ? .5 : 1;
  $('#j-tin').textContent = big(i * n); $('#j-tout').textContent = big(o * n);
  $('#j-cost').textContent = usd((i * p.inp + o * p.out) * n * k / 1e6);
  const share = i * p.inp + o * p.out > 0 ? Math.round(100 * o * p.out / (i * p.inp + o * p.out)) : 0;
  $('#j-note').textContent = `${$('#j-note').dataset.about || ''} Output is ${share} % of this bill.` + (m.long && i > 100000 ? ' Prompts over 100 000 tokens are billed at a higher price on this model.' : '');
}
$('#jobs').innerHTML = jobs.map((j, i) => `<button class="chip" data-i="${i}">${j[0]}</button>`).join('');
$$('#jobs .chip').forEach(b => b.onclick = () => {
  const j = jobs[+b.dataset.i];
  $('#j-model').value = j[1]; $('#j-in').value = j[2]; $('#j-out').value = j[3]; $('#j-n').value = j[4]; $('#j-batch').checked = j[5]; $('#j-note').dataset.about = j[6];
  $$('#jobs .chip').forEach(o => o.setAttribute('aria-pressed', o === b)); job();
});
['j-model', 'j-in', 'j-out', 'j-n', 'j-batch'].forEach(id => $('#' + id).oninput = job);
$$('#jobs .chip')[1].click();

Primer.quiz($('#quiz'), [
  { q: 'You paste a 3 000-letter DNA sequence and a 3 000-letter paragraph of English. Which uses more tokens?', correct: 0, options: [
    ['The DNA sequence, by a wide margin', 'Right. English words are in the dictionary as whole pieces. A sequence is an unusual string and falls into many short fragments.'],
    ['The paragraph', 'English is what the tokenizer is tuned for, so it packs many characters into each token.'],
    ['The same, both are 3 000 characters', 'Tokens are not characters. The same length can cost very different numbers of tokens.']] },
  { q: 'Message 30 of a chat costs far more than message 1, although both questions are one line long. Why?', correct: 1, options: [
    ['Claude gets slower over time', 'Speed is not what is billed.'],
    ['The whole conversation is sent again with every message', 'Right. Claude keeps nothing between messages, so message 30 carries the 29 exchanges before it, and any attached file.'],
    ['Later questions are harder', 'Difficulty can lengthen the answer, but the main effect is the re-read history.']] },
  { q: 'A budget of 100 000 tokens on the API. Which use is the most expensive?', correct: 2, options: [
    ['A small model reads 100 000 tokens', 'That is the cheapest case, about one cent at current list prices.'],
    ['A large model reads 100 000 tokens', 'Expensive for input, but output on the same model costs five times as much.'],
    ['A large model writes 100 000 tokens', 'Right. Output tokens cost five times the input price, and the largest model costs 80 times the smallest.']] },
  { q: 'You send a 4 000 × 4 000 pixel micrograph to ask about small structures. What happens?', correct: 0, options: [
    ['It is shrunk to fit the model\'s limit before Claude sees it', 'Right. You pay the maximum for one image and lose the fine detail. Crop the region of interest instead.'],
    ['Claude sees every pixel and you pay for 16 million pixels', 'Images are capped. Anything above the cap is downscaled first.'],
    ['Images are free, only text is counted', 'Images are counted as input tokens, by size.']] }
]);
