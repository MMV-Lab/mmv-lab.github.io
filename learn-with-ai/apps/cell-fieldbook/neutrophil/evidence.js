// The movie uses measured coordinates. All other drawn scenes and numeric examples are teaching models.
const movieSource = 'https://github.com/MMV-Lab/complex_eye_analysis/tree/8d5eed58a92fa0e4064ec8e7b680cc9e762e214d';
function trackMetrics(points) {
  const first = points[0], last = points[points.length - 1];
  const distance = (a,b) => Math.hypot(a[1]-b[1], a[2]-b[2]) / neutrophilTracks.pixelsPerMicron;
  let length = 0;
  for (let i=1;i<points.length;i++) length += distance(points[i-1], points[i]);
  const displacement = distance(first, last);
  const seconds = (last[0] - first[0]) * neutrophilTracks.secondsPerFrame;
  return { length, displacement, speed: seconds ? length * 60 / seconds : null, straightness: length ? displacement / length : null };
}
function openMovie(container) {
  container.innerHTML = `<div class="instrument-bar"><span class="cap">Live-cell microscopy</span><small>ComplexEye · human blood</small></div>
    <div class="film"><div class="field"><svg viewBox="0 0 250 190" aria-hidden="true"></svg></div></div>
    <div class="movie-controls"><button class="play">Play</button><label class="time">Frame <input type="range" min="0" max="10" step="1" value="10" aria-label="Movie frame"><output></output></label></div>
    <div class="movie-settings"><label>Track <select aria-label="Track">${neutrophilTracks.tracks.map(t=>`<option value="${t.id}" ${t.id === 1 ? 'selected' : ''}>Cell ${t.id}</option>`).join('')}</select></label>
    <label>Sample <select aria-label="Sampling interval"><option value="1">Every 8 s</option><option value="2">Every 16 s</option></select></label></div>
    <div class="metric-strip"></div><p class="film-note"></p>
    <div class="credit">Microscopy Machine Vision Group · <a href="${movieSource}">Original movie and tracks</a> · <a href="tracks.js">BSD 3-Clause</a></div>`;
  const field = container.querySelector('.field'), range = container.querySelector('input'), play = container.querySelector('.play');
  const [choose, sampling] = container.querySelectorAll('select');
  let timer = null;
  function paint() {
    const frame = Number(range.value), id = Number(choose.value), stride = Number(sampling.value);
    field.style.backgroundPosition = (frame * 10) + '% center';
    const marks = [];
    let metrics, end;
    for (const track of neutrophilTracks.tracks) {
      const visible = track.points.filter(p=>p[0]<=frame);
      const last = visible[visible.length - 1];
      // Keep both endpoints at either cadence so the time window stays identical.
      const points = visible.filter((p,i)=> i % stride === 0 || p === last);
      const active = track.id === id, color = active ? '#ffdb73' : '#78e1e0';
      marks.push(`<polyline points="${points.map(p=>p[1]+','+p[2]).join(' ')}" fill="none" stroke="${color}" stroke-width="${active ? 1.8 : .8}" opacity="${active ? 1 : .65}"/>`);
      if (last[0] === frame) marks.push(`<circle cx="${last[1]}" cy="${last[2]}" r="${active ? 6 : 3}" fill="none" stroke="${color}" stroke-width="${active ? 1.4 : .8}"/>`);
      if (active) {metrics = trackMetrics(points); end = last[0];}
    }
    marks.push('<path d="M8 177v3h31.2v-3" fill="none" stroke="white" stroke-width="1.3"/><text x="8" y="174" font-size="6" font-family="sans-serif" fill="white" stroke="#222" stroke-width=".9" paint-order="stroke">20 µm</text>');
    field.querySelector('svg').innerHTML = marks.join('');
    container.querySelector('output').textContent = frame*8 + ' s';
    container.querySelector('.metric-strip').innerHTML = [['Path',metrics.length,'µm'],['Net',metrics.displacement,'µm'],['Speed',metrics.speed,'µm/min'],['Straightness',metrics.straightness,'']].map(([label,value,unit])=>`<div><span>${label}</span><strong>${value === null ? '—' : value.toFixed(unit ? 1 : 2)}</strong> <small>${unit}</small></div>`).join('');
    container.querySelector('.film-note').textContent = `Gold marks cell ${id}. Measurements cover 0–${end*8} s.`+(end<frame?' The track ends before this frame.':'')+(stride===2?' Both endpoints are retained.':'');
  }
  function stop() { clearInterval(timer); timer=null; play.textContent='Play'; }
  play.onclick=()=>{
    if(timer){ stop(); return; }
    if(Number(range.value)===10) range.value=0;
    paint(); play.textContent='Pause';
    timer=setInterval(()=>{ range.value=Number(range.value)+1; paint(); if(Number(range.value)===10) stop(); },400);
  };
  range.oninput=()=>{stop();paint();};
  choose.onchange=sampling.onchange=paint;
  paint();
  return stop;
}

function chart(headers,rows) {
  return `<table class="readout"><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
}
function vessel(i) {
  const x=[95,204,265][i], y=[80,80,138][i];
  return `<svg class="diagram" viewBox="0 0 360 175" role="img" aria-label="Side view of vessel. ${['Cell at inner wall','Cell moved along inner wall','Cell entirely beyond wall'][i]}">
    <rect width="360" height="104" fill="#dfedf3"/><rect y="104" width="360" height="71" fill="#f2e8dc"/>
    <text x="15" y="26">Lumen</text><text x="15" y="157">Tissue</text>
    ${[0,90,180,270].map(x=>`<rect x="${x+2}" y="99" width="86" height="13" rx="6" fill="#879fa1"/>`).join('')}
    <text x="12" y="126" font-size="10">Vessel lining</text>
    <ellipse cx="${x}" cy="${y}" rx="23" ry="17" fill="#b9daca" stroke="#326952" stroke-width="2"/>
    ${[-8,0,8].map((offset,j)=>`<circle cx="${x+offset}" cy="${y+(j===1?3:-1)}" r="5.7" fill="#6e597d"/>`).join('')}</svg>`;
}
function polarity(i) {
  const front=i!==1, rear=i!==0;
  return `<svg class="diagram" viewBox="0 0 360 170" role="img" aria-label="Schematic. Cell moves right. ${['Actin enrichment on the right edge','Myosin enrichment at the left rear','Front and rear channels with the next cell outline'][i]}">
    <rect width="360" height="170" fill="#ecf1ee"/>
    ${i===2?'<ellipse cx="219" cy="84" rx="76" ry="45" fill="none" stroke="#64867e" stroke-dasharray="5 4" stroke-width="2"/>':''}
    <path d="M65 86 Q89 59 121 51 C158 35 208 37 230 59 Q250 80 227 107 C204 133 161 137 128 121 Q103 104 65 91Z" fill="#cee0d8" stroke="#41675d" stroke-width="2"/>
    <path d="M129 75 Q124 92 137 89T150 87T161 98" fill="none" stroke="#8a7694" stroke-width="13" stroke-linecap="round"/>
    ${front?'<path d="M209 51 Q260 75 215 115" stroke="#007d7e" stroke-width="8" fill="none"/><text x="232" y="39">F-actin</text>':''}
    ${rear?'<path d="M100 65 L80 85 L102 100" stroke="#ac5a2f" fill="none" stroke-width="7"/><text x="20" y="50">Myosin II</text>':''}
    <path d="M168 147h62l-8 -5m8 5l-8 5" fill="none" stroke="#293f39" stroke-width="2"/><text x="38" y="151">Later motion</text></svg>`;
}
const stations = [
  null,
  {label:'Granule development', provenance:'Human evidence · schematic summaries', tabs:['Blood smear','Marrow RNA','Stored protein'], show:i=>[
    ['Mature neutrophil', '<img class="smear-photo" src="../images/neutrophil.jpg" alt="Human neutrophil with a segmented nucleus and fine granular cytoplasm">', 'The stain resolves lobes and cytoplasm. It cannot identify individual granule cargo. <a href="../images/credits.html">Micrograph credit</a>'],
    ['Transcription comes in waves',chart(['Gene','Earlier precursors','Later maturation'],[['MPO','Early expression peak','Declines'],['LTF','Low early','Rises later']]),'Qualitative timing across human marrow populations. Populations overlap in developmental stage.'],
    ['Cargo persists in blood cells',chart(['Granule class','Example cargo'],[['Azurophilic','Myeloperoxidase'],['Specific','Lactoferrin']]),'Granules are membrane-bound stores. This schematic lists typical cargo. The smear and RNA summary come from separate specimens.']
  ][i]},
  {label:'Recruitment sequence', provenance:'Illustrated depth view · mouse venule model', tabs:['A · arrest','B · crawl','C · exit'], show:i=>[
    ['Contact in the lumen',vessel(0),'The cell has stopped against the luminal face of the endothelium.'],
    ['Motion along the lining',vessel(1),'The cell changes lateral position while remaining on the blood side.'],
    ['Arrival in tissue',vessel(2),'The entire cell is now outside the lining. Intermediate crossing frames are omitted.']
  ][i]},
  {label:'Polarity channels', provenance:'Schematic · differentiated HL-60 model', tabs:['Front channel','Rear channel','Overlay'], show:i=>[
    ['A protruding edge',polarity(0),'F-actin is enriched along the protrusion. The arrow denotes an independently observed later displacement.'],
    ['A retracting rear',polarity(1),'Myosin II is enriched toward the trailing end in this simplified example.'],
    ['Align signal with movement',polarity(2),'The dashed outline shows the later position. Rear retraction and front protrusion accompany the net shift.']
  ][i]},
  {label:'Surface-marker readout', provenance:'Illustrative values · one donor', tabs:['Positive fraction','Surface intensity','Mature-cell RNA'], show:i=>[
    ['Count both subsets',chart(['Cells','Resting','Activated'],[['Positive / total','40 / 100','40 / 100'],['Fraction positive','40%','40%']]),'A fixed, independently defined gate separates surface-positive and surface-negative events. These are group snapshots.'],
    ['Inspect cells inside the gate',chart(['Median signal (a.u.)','Resting','Activated'],[['Positive subset','60','95'],['Negative subset','3','3']]),'Surface CD177 intensity rises within the positive gate. The total number of positive events stays the same in this teaching example.'],
    ['Read a different molecular layer',chart(['Mature subset','Surface protein','CD177 RNA'],[['CD177-positive','Detected','Low'],['CD177-negative','Below gate','Low']]),'Qualitative summary of figure 3. The scarce mature-cell transcript gives little separation between protein-defined subsets.']
  ][i]},
  {label:'Paired cohort', provenance:'Synthetic tracks · two donors', tabs:['Pool tracks','Pair donors'], show:i=>[
    ['Cell-weighted mean speed',chart(['Visit','Pooled speed','Tracks'],[['Baseline','11 µm/min','100'],['Follow-up','19 µm/min','100']]),'Every track gets equal weight. Switch to the donor view to see which donor contributes most of the tracks at each visit.'],
    ['Same speeds, different sampling',chart(['Donor','Baseline','Follow-up'],[['A','10 µm/min · 90 tracks','10 µm/min · 10 tracks'],['B','20 µm/min · 10 tracks','20 µm/min · 90 tracks'],['Equal-donor mean','15 µm/min','15 µm/min']]),'Each donor contributes one paired change of zero. Two biological replicates are too few for a precise population estimate.']
  ][i]}
];
function openEvidence(container,index) {
  if(index===0) return openMovie(container);
  const station=stations[index];
  container.innerHTML=`<div class="instrument-bar"><span class="cap">${station.label}</span></div><div class="channel-buttons">${station.tabs.map((name,i)=>`<button data-view="${i}">${name}</button>`).join('')}</div><div class="exhibit" aria-live="polite"></div><div class="instrument-foot">${station.provenance}</div>`;
  function select(i) {
    const [title,figure,caption]=station.show(i);
    container.querySelector('.exhibit').innerHTML=`<h3>${title}</h3>${figure}<p>${caption}</p>`;
    container.querySelectorAll('[data-view]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  container.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>select(Number(b.dataset.view)));
  select(0);
  return null;
}
