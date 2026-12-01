const root = document.querySelector('#activity');
const storageKey = 'mmv-fieldbook-neutrophil-v1';
const capstone = modules.length;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Storage can be unavailable for local files. */ }
let current = Number.isInteger(saved.current) && saved.current >= 0 && saved.current <= capstone ? saved.current : 0;
const solved = new Set((Array.isArray(saved.solved) ? saved.solved : []).filter(i => Number.isInteger(i) && i >= 0 && i < capstone));
const selections = designItems.map((item,i) => {
  const value = saved.selections?.[i];
  return Number.isInteger(value) && value >= 0 && value < item.options.length ? value : -1;
});
let reviewed = saved.reviewed === true && designItems.every((item,i)=>selections[i]===item.correct);
let note = typeof saved.note === 'string' ? saved.note : '';
let cleanup = null;
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify({current,solved:[...solved],selections,reviewed,note})); }
  catch { /* The current session and notebook download still work. */ }
}
function sourceLinks(ids) {
  return ids.map(id=>`<a href="${readings[id][1]}">${readings[id][0]}</a>`).join('');
}
function notebook() {
  const content = ['# Neutrophil lab research notebook', '', 'MMV Lab · Cell Fieldbook', '', `Cases completed: ${solved.size} of ${modules.length}. Study design: ${reviewed ? 'reviewed' : 'draft'}.`, ''];
  for (const [i,l] of modules.entries()) {
    content.push('## '+l.name,solved.has(i)?'Interpretation checked':'Open case','',l.claim,'','Biology: '+l.biology,'','Measurement: '+l.measurement,'','Paper exercise: '+l.test,'',...l.refs.map(id=>readings[id].join(' — ')),'');
  }
  content.push('Original ComplexEye movie and coordinates: '+movieSource,'','## Proposed study','Question: Can a label-free movie predict same-cell CD177 surface status in previously unseen donors?','');
  designItems.forEach((item,i)=>content.push(item.label+': '+(item.options[selections[i]] || 'Undecided'),reviewed?item.why:'',''));
  content.push('Competing explanation and control:',note || '(open)', '', 'The movie is an example field. Molecular readouts are separate from it. The course includes illustrative and synthetic comparisons.');
  const url=URL.createObjectURL(new Blob([content.join('\n')],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url; a.download='neutrophil-lab-notebook.md'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function go(index,focus=true) {
  if(cleanup) cleanup();
  cleanup=null; current=index; persist();
  const names=[...modules.map(l=>l.name),'Design the study'];
  root.innerHTML=`<div class="labbar"><div><span class="cap">Research notebook</span><b>${solved.size + Number(reviewed)} / ${names.length} complete</b></div><button class="save-note">Download notes</button></div>
    <nav class="stations" aria-label="Research stations">${names.map((name,i)=>`<button data-station="${i}" ${current===i?'aria-current="step"':''}><span class="station-no">${solved.has(i) || (i===capstone && reviewed) ? '✓' : String(i+1).padStart(2,'0')}</span>${name}</button>`).join('')}</nav>
    <section id="work" tabindex="-1" aria-label="${names[current]}"></section>`;
  root.querySelector('.save-note').onclick=notebook;
  root.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>go(Number(b.dataset.station)));
  if(current<capstone) openCase(); else openDesign();
  if(focus) root.querySelector('#work').focus();
}
function updateProgress() {
  root.querySelector('.labbar b').textContent=(solved.size+Number(reviewed))+' / 7 complete';
  root.querySelector('[aria-current="step"] .station-no').textContent='✓';
  persist();
}
function openCase() {
  const l=modules[current];
  const work=root.querySelector('#work');
  work.innerHTML=`<div class="bench"><section class="instrument" aria-label="Interactive evidence"></section>
    <section class="worksheet"><p class="kicker">${l.context}</p><h2>${l.title}</h2><p class="guidance">${l.task}</p>
    <div class="choices">${l.answers.map((a,i)=>`<button class="choice" data-answer="${i}"><span class="letter">${String.fromCharCode(65+i)}</span>${a}</button>`).join('')}</div>
    <div role="status" class="response"></div><div class="advance"></div></section></div>
    <section class="reading"><div><h3>Research notes</h3><p>Take this case into a paper or a lab meeting.</p></div><div class="reading-tabs">${['Mechanism','Measurement','Paper exercise'].map((s,i)=>`<button data-reading="${i}">${s}</button>`).join('')}</div>
    <p class="reading-text" aria-live="polite"></p><div class="reading-sources">${sourceLinks(l.refs)}</div></section>`;
  cleanup=openEvidence(work.querySelector('.instrument'),current);
  const response=work.querySelector('.response');
  function showResult() {
    work.querySelectorAll('[data-answer]').forEach((b,i)=>{b.setAttribute('aria-disabled','true');b.classList.toggle('right',i===l.correct);});
    response.className='response success'; response.textContent=l.claim;
    work.querySelector('.advance').innerHTML=`<button class="primary">Next · ${current===capstone-1 ? 'Design the study' : modules[current+1].name}</button>`;
    work.querySelector('.advance button').onclick=()=>go(current+1);
  }
  work.querySelectorAll('[data-answer]').forEach((b,i)=>b.onclick=()=>{
    if(solved.has(current)) return;
    if(i!==l.correct){ response.className='response retry'; response.textContent=l.retry[i]; return; }
    solved.add(current); updateProgress(); showResult();
  });
  if(solved.has(current)) showResult();
  const tabs=work.querySelectorAll('[data-reading]');
  function read(i) {
    work.querySelector('.reading-text').textContent=[l.biology,l.measurement,l.test][i];
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  tabs.forEach((b,i)=>b.onclick=()=>read(i));
  read(0);
}
function openDesign() {
  const work=root.querySelector('#work');
  work.innerHTML=`<section class="design"><div class="design-brief"><p class="kicker">Study design</p><h2>Can movement predict CD177 status in a new donor?</h2>
    <p>The movie contains positions and times. The CD177 study contains surface measurements. They describe different cells. Design the paired dataset you would need to test the hypothesis.</p>
    <div class="design-source">${sourceLinks(['complex','cd177'])}</div></div>
    <form><div class="protocol">${designItems.map((item,i)=>`<fieldset><legend>${item.label}</legend><p>${item.question}</p>${item.options.map((opt,j)=>`<label><input type="radio" name="design-${i}" value="${j}" ${selections[i]===j?'checked':''}>${opt}</label>`).join('')}<p class="item-feedback"></p></fieldset>`).join('')}</div>
    <label class="reflection" for="research-note">What else could explain a successful prediction?</label>
    <p class="guidance">Record a competing explanation and one control that would distinguish it. Include the reasoning in your notebook.</p>
    <textarea id="research-note" rows="3" placeholder="For example, if acquisition day tracks donor identity…"></textarea>
    <div class="actions"><button type="submit" class="primary">Review study design</button><button class="secondary" type="button" data-export>Download notebook</button></div>
    <div role="status" class="response"></div></form></section>`;
  const form=work.querySelector('form'),status=form.querySelector('[role=status]'),area=form.querySelector('textarea');
  area.value=note;
  area.oninput=()=>{note=area.value; persist();};
  form.querySelector('[data-export]').onclick=notebook;
  const fields=Array.from(form.querySelectorAll('fieldset'));
  function feedback() {
    let all=true;
    fields.forEach((field,i)=>{
      const item=designItems[i],selected=selections[i],correct=selected===item.correct;
      if(!correct) all=false;
      field.classList.toggle('check-needed',!correct);
      field.querySelector('.item-feedback').textContent=correct ? item.why : selected===-1 ? 'Choose a design decision.' : ['Ask which assay directly measures the target on each tracked cell.','Would this information be available in a label-free movie before the reference readout?','Can two samples from the same person appear on both sides of your split?'][i];
    });
    reviewed=all; persist();
    if(all) updateProgress();
    status.className='response '+(all?'success':'retry');
    status.textContent=all ? (solved.size===capstone?'Practicum complete. ':'Study design reviewed. ')+ 'Your design tests a prediction. Even if the model succeeds, a causal role for CD177 in movement would remain an open question.' : 'Revise the highlighted decisions, then review again.';
  }
  fields.forEach((field,i)=>field.onchange=e=>{
    selections[i]=Number(e.target.value); reviewed=false; persist();
    root.querySelector('.labbar b').textContent=solved.size+' / 7 complete';
    root.querySelector('[aria-current="step"] .station-no').textContent='07';
    field.classList.remove('check-needed');field.querySelector('.item-feedback').textContent='';status.textContent='';
  });
  form.onsubmit=e=>{e.preventDefault();feedback();};
  if(reviewed) feedback();
}
go(current,false);
