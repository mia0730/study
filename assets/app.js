// Shared behaviour for every lesson page: step-by-step reveal, progress, checks,
// flip cards, sorting games, walkthroughs, tabs and number practice.
window.LESSONS = [
  {id:'1', file:'unit1.html', title:'Chemistry in context', part:'A'},
  {id:'2', file:'unit2.html', title:'Measurements', part:'A'},
  {id:'3', file:'unit3.html', title:'Atoms, molecules & ions', part:'A'},
  {id:'4', file:'unit4.html', title:'Ionic bonding', part:'B'},
  {id:'5', file:'unit5.html', title:'Covalent bonding', part:'B'},
  {id:'6', file:'unit6.html', title:'Lewis structures & shapes', part:'B'},
  {id:'8', file:'unit8.html', title:'Acids & bases', part:'C'},
  {id:'9', file:'unit9.html', title:'Cement & concrete', part:'C'},
  {id:'10', file:'unit10.html', title:'Metals', part:'C'},
  {id:'11', file:'unit11.html', title:'Polymers', part:'C'},
  {id:'12', file:'unit12.html', title:'Wood', part:'C'},
  {id:'final', file:'final.html', title:'Final exam practice', part:'F'}
];
window.store = {
  get(k){ try { return JSON.parse(localStorage.getItem('chem1000-'+k)); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem('chem1000-'+k, JSON.stringify(v)); } catch(e){} }
};
{
  const lesson = document.body.dataset.lesson;
  const steps = [...document.querySelectorAll('.step')];
  const bar = document.querySelector('.progress i');
  const lab = document.querySelector('.progress-label');
  const finish = document.querySelector('.finish');

  if (steps.length) {
    steps.forEach((s, i) => {
      const no = document.createElement('span');
      no.className = 'stepno';
      no.textContent = `Step ${i+1} of ${steps.length}`;
      s.prepend(no);
      if (i < steps.length - 1) {
        const w = document.createElement('div');
        w.className = 'next-wrap';
        w.innerHTML = `<button type="button" class="primary next">Got it! Next step →</button>`;
        s.append(w);
      }
    });
    const saved = store.get('l'+lesson);
    let shown = Math.min(steps.length, Math.max(1, (saved && saved.shown) || 1));
    const update = () => {
      steps.forEach((s, i) => {
        s.hidden = i >= shown;
        const nb = s.querySelector('.next-wrap');
        if (nb) nb.hidden = i !== shown - 1;
      });
      if (bar) bar.style.width = (shown / steps.length * 100) + '%';
      if (lab) lab.textContent = `${shown}/${steps.length}`;
      if (finish) finish.hidden = shown < steps.length;
      store.set('l'+lesson, {shown, total: steps.length});
    };
    document.addEventListener('click', e => {
      if (e.target.closest('.next')) {
        shown = Math.min(steps.length, shown + 1);
        update();
        steps[shown-1].scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
    const showAll = document.getElementById('showall');
    if (showAll) showAll.addEventListener('click', () => { shown = steps.length; update(); });
    const restart = document.getElementById('restart');
    if (restart) restart.addEventListener('click', () => { shown = 1; update(); window.scrollTo({top:0}); });
    update();
  }

  // lesson navigation footer
  const nav = document.querySelector('.lessonnav');
  if (nav && lesson && LESSONS.some(l => l.id === lesson)) {
    const i = LESSONS.findIndex(l => l.id === lesson);
    const prev = LESSONS[i-1], next = LESSONS[i+1];
    nav.innerHTML = (prev ? `<a class="btn" href="${prev.file}">← Topic ${prev.id}: ${prev.title}</a>` : `<a class="btn" href="index.html">← All topics</a>`) +
      (next ? `<a class="btn primary" href="${next.file}">${next.id==='final'?'Final exam practice':'Topic '+next.id+': '+next.title} →</a>` : `<a class="btn primary" href="index.html">Back to all topics</a>`);
  }

  // "Check yourself" questions: .check[data-a] (index of right option) [data-why]
  document.querySelectorAll('.check').forEach(c => {
    const opts = [...c.querySelectorAll('.opts button')];
    const fb = document.createElement('p'); fb.className = 'fb'; fb.setAttribute('aria-live','polite');
    c.append(fb);
    opts.forEach((b, j) => b.addEventListener('click', () => {
      if (c.dataset.done) return;
      if (j === +c.dataset.a) {
        b.classList.add('right'); c.dataset.done = 1;
        fb.innerHTML = `<span class="re">Yes!</span> ${c.dataset.why || ''}`;
      } else {
        b.classList.add('wrong');
        fb.innerHTML = `<span class="ox">Not quite. Try another one.</span> ${c.dataset.hint ? 'Hint: '+c.dataset.hint : ''}`;
      }
    }));
  });

  // flip cards
  document.addEventListener('click', e => {
    const f = e.target.closest('.flip');
    if (!f) return;
    f.classList.toggle('open');
    f.setAttribute('aria-expanded', f.classList.contains('open'));
  });

  // sorting games: .sort .item[data-k][data-why], buttons [data-pick]
  document.querySelectorAll('.sort .item').forEach(it => {
    const res = document.createElement('div'); res.className = 'res'; it.append(res);
    it.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
      it.querySelectorAll('[data-pick]').forEach(x => x.classList.remove('on'));
      if (b.dataset.pick === it.dataset.k) {
        b.classList.add('on');
        it.classList.add('ok', it.dataset.k === 'o' ? 'ok-o' : it.dataset.k === 'r' ? 'ok-r' : 'ok-x');
        res.innerHTML = `✔ ${it.dataset.why || ''}`;
      } else {
        it.classList.remove('ok','ok-o','ok-r','ok-x');
        res.innerHTML = `✘ Not quite. ${it.closest('.sort').dataset.hint || 'Look again.'}`;
      }
    }));
  });

  // walkthroughs: .walk with .walk-step children. Fires a "walk" event with detail = index.
  document.querySelectorAll('.walk').forEach(w => {
    const parts = [...w.querySelectorAll('.walk-step')];
    const text = w.querySelector('.wtext'), count = w.querySelector('.wcount');
    let k = 0;
    const show = () => {
      text.innerHTML = parts[k].innerHTML;
      count.textContent = `Part ${k+1} of ${parts.length}`;
      w.querySelector('.wprev').disabled = k === 0;
      w.querySelector('.wnext').disabled = k === parts.length - 1;
      w.dispatchEvent(new CustomEvent('walk', {detail:k}));
    };
    w.querySelector('.wprev').addEventListener('click', () => { if (k > 0) { k--; show(); } });
    w.querySelector('.wnext').addEventListener('click', () => { if (k < parts.length-1) { k++; show(); } });
    w.walkTo = i => { k = i; show(); };
    show();
  });

  // tabs
  document.querySelectorAll('.tabs').forEach(t => {
    const btns = t.querySelectorAll('[data-tab]'), panels = t.querySelectorAll('[data-panel]');
    const pick = id => {
      btns.forEach(b => b.classList.toggle('on', b.dataset.tab === id));
      panels.forEach(p => p.classList.toggle('show', p.dataset.panel === id));
    };
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.tab)));
    if (btns[0]) pick(btns[0].dataset.tab);
  });

  // number practice: .numq[data-a] contains input + button
  const norm = s => String(s).replace(/\s/g,'').replace('−','-').replace(/^\+/, '').toLowerCase();
  document.querySelectorAll('.numq').forEach(q => {
    const inp = q.querySelector('input'), btn = q.querySelector('button'), out = q.querySelector('.res');
    const go = () => {
      const ok = q.dataset.a.split('|').some(a => norm(a) === norm(inp.value));
      out.innerHTML = ok ? `<span class="re">✔ Correct.</span> ${q.dataset.why||''}` : `<span class="ox">✘ Not yet.</span> ${q.dataset.hint||'Try again.'}`;
    };
    btn.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
}
// label table cells so wide tables can stack on phones
document.querySelectorAll('table.stack').forEach(t => {
  const heads = [...t.rows[0].cells].map(c => c.textContent);
  [...t.tBodies[0].rows].forEach(r => [...r.cells].forEach((c, i) => c.dataset.l = heads[i] || ''));
});
// label table cells so wide tables can stack on phones
document.querySelectorAll('table.stack').forEach(t => {
  const heads = [...t.rows[0].cells].map(c => c.textContent);
  [...t.tBodies[0].rows].forEach(r => [...r.cells].forEach((c, i) => c.dataset.l = heads[i] || ''));
});
