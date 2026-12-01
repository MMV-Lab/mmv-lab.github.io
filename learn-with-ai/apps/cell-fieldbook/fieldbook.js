// Shared presentation for the two case-based activities. All lesson content is local.
const Fieldbook = (() => {
  function cellIcon(kind) {
    return `<span class="cell-icon ${kind}" aria-hidden="true"><i></i></span>`;
  }

  function sourceNotes(inner) {
    return `<details class="sources"><summary>Sources &amp; teaching notes</summary><div>${inner}</div></details>`;
  }

  function cases({ lessons, noun, task, renderEvidence, afterRender, nextApp, summary, notes }) {
    const root = document.querySelector('#activity');
    let current = 0;
    const solved = new Set();

    function select(index, moveFocus = true) {
      current = index;
      const l = lessons[current];
      const done = solved.has(current);
      const tabs = lessons.map((_, i) => {
        const state = i === current ? ' aria-current="step"' : '';
        const completed = solved.has(i) ? ' completed' : '';
        return `<button class="step${completed}"${state} aria-label="${noun} ${i + 1}${completed ? ', solved' : ''}" data-case="${i}">${i + 1}</button>`;
      }).join('');
      root.innerHTML = `<div class="activity-head" tabindex="-1" role="group" aria-label="${noun} ${current + 1} of ${lessons.length}"><div><b>${task}</b><span class="sep">/</span><span>${noun} ${current + 1} of ${lessons.length}</span></div><div class="steps" aria-label="Choose a case">${tabs}</div></div>
        <div class="bench"><section class="instrument" aria-label="Evidence">${renderEvidence(l, current)}</section>
        <section class="worksheet"><p class="kicker">Field question</p>
          <h2 tabindex="-1">${l.question}</h2><p class="guidance">${l.guide}</p>
          <div class="choices">${l.options.map(([answer], i) => `<button class="choice" data-answer="${i}"><span class="letter">${String.fromCharCode(65 + i)}</span>${answer}</button>`).join('')}</div>
          <div class="response" role="status"></div><div class="advance"></div></section></div>${sourceNotes(notes)}`;
      const feedback = root.querySelector('.response');
      const choices = Array.from(root.querySelectorAll('[data-answer]'));
      function success() {
        choices.forEach((b, i) => {
          b.setAttribute('aria-disabled', 'true');
          if (i === l.correct) b.classList.add('right');
        });
        feedback.className = 'response success';
        feedback.innerHTML = `<b>${l.result}</b><p>${l.why}</p>`;
        const next = document.createElement('button');
        next.className = 'primary';
        next.textContent = solved.size === lessons.length ? 'Finish session' : 'Next ' + noun.toLowerCase();
        next.onclick = () => {
          if (solved.size === lessons.length) finish();
          else {
            let i = (current + 1) % lessons.length;
            while (solved.has(i)) i = (i + 1) % lessons.length;
            select(i);
          }
        };
        const actions = root.querySelector('.advance');
        actions.append(next);
        if (l.family) {
          const link = document.createElement('a');
          link.href = '../lineage/index.html?cell=' + l.family;
          link.textContent = 'See this branch in the tree';
          actions.append(link);
        }
      }
      choices.forEach((button, i) => button.onclick = () => {
        if (solved.has(current)) return;
        if (i === l.correct) {
          solved.add(current);
          root.querySelector('[aria-current="step"]').classList.add('completed');
          root.querySelector('[aria-current="step"]').setAttribute('aria-label', `${noun} ${current + 1}, solved`);
          success();
        } else {
          feedback.className = 'response retry';
          feedback.textContent = l.options[i][1];
        }
      });
      if (done) success();
      root.querySelectorAll('[data-case]').forEach(b => b.onclick = () => select(Number(b.dataset.case)));
      if (afterRender) afterRender(root, l);
      if (moveFocus) root.querySelector('.activity-head').focus();
    }

    function finish() {
      root.innerHTML = `<section class="finish"><p class="kicker">Session complete</p><h2 tabindex="-1">${lessons.length} of ${lessons.length} solved.</h2><p>${summary}</p><div class="actions"><a class="primary" href="${nextApp[0]}">${nextApp[1]}</a><button class="secondary">Play again</button></div></section>${sourceNotes(notes)}`;
      root.querySelector('h2').focus();
      root.querySelector('button').onclick = () => { solved.clear(); select(0); };
    }
    select(0, false);
  }
  return { cases, cellIcon, sourceNotes };
})();
