// Chemistry helpers: element lookup, shell (Bohr) diagrams, Lewis symbols, periodic table.
// Needs elements-data.js loaded first.
{
  const E = window.ELEMENTS;
  const bySym = {}; E.forEach(e => bySym[e.sym.toLowerCase()] = e);
  const el = k => typeof k === 'number' ? E[k-1] : (bySym[String(k).toLowerCase()] || E[+k-1]);
  const CAT = {
    am:{name:'Alkali metal', kind:'metal', color:'#f4b183'},
    ae:{name:'Alkaline earth metal', kind:'metal', color:'#f7d08a'},
    tm:{name:'Transition metal', kind:'metal', color:'#e9c3d2'},
    pt:{name:'Post-transition metal', kind:'metal', color:'#c7d9ea'},
    ml:{name:'Metalloid', kind:'metalloid', color:'#c9e3a5'},
    nm:{name:'Nonmetal', kind:'nonmetal', color:'#9fdcc9'},
    hg:{name:'Halogen', kind:'nonmetal', color:'#a7e0e8'},
    ng:{name:'Noble gas', kind:'noble', color:'#cdbff0'},
    ln:{name:'Lanthanide', kind:'metal', color:'#f2c9b4'},
    ac:{name:'Actinide', kind:'metal', color:'#e8c0c0'}
  };
  // Rounded Pauling electronegativities (the values most intro courses use)
  const EN = {H:2.1,Li:1.0,Be:1.5,B:2.0,C:2.5,N:3.0,O:3.5,F:4.0,Na:0.9,Mg:1.2,Al:1.5,Si:1.8,P:2.1,S:2.5,Cl:3.0,K:0.8,Ca:1.0,Fe:1.8,Cu:1.9,Zn:1.6,Br:2.8,I:2.5,Cs:0.7,Ba:0.9,Ag:1.9,Sr:1.0,Ti:1.5};
  const mainGroup = e => [1,2,13,14,15,16,17,18].includes(e.group);
  const valence = e => e.z === 2 ? 2 : mainGroup(e) ? (e.group <= 2 ? e.group : e.group - 10) : e.shells[e.shells.length-1];
  // Lewis dots: main group = valence; groups 3-7 = group number (the method used in class, e.g. Ti 4, V 5)
  const lewisDots = e => mainGroup(e) ? valence(e) : (e.group >= 3 && e.group <= 7 ? e.group : null);
  const sup = n => String(n).replace(/[0-9+\-]/g, c => ({'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻'})[c]);
  const ionText = (sym, ch) => sym + (ch === 0 ? '' : sup((Math.abs(ch) === 1 ? '' : Math.abs(ch)) + (ch > 0 ? '+' : '-')));
  const TM_IONS = {Fe:'Fe²⁺ or Fe³⁺',Cu:'Cu²⁺ (sometimes Cu⁺)',Zn:'Zn²⁺',Mn:'Mn²⁺',Cr:'Cr³⁺',Ag:'Ag⁺',Ni:'Ni²⁺',Co:'Co²⁺',Ti:'Ti⁴⁺',Cd:'Cd²⁺',Pb:'Pb²⁺',Sn:'Sn²⁺'};
  // How the atom becomes an ion, following the rules used in class
  const ion = e => {
    const k = CAT[e.cat].kind;
    if (k === 'noble') return {type:'none', text:'No ion: full outer shell, so it does not react.'};
    if (e.sym === 'H') return {type:'cation', charge:1, text:'H⁺: gives away its 1 electron (in metal hydrides like LiH it gains one instead: H⁻).'};
    if (!mainGroup(e)) return {type:'cation', text:(TM_IONS[e.sym] ? TM_IONS[e.sym] : 'Varies') + '. Transition metals can form more than one ion.'};
    const v = valence(e);
    if (k === 'metal' || k === 'metalloid') return {type:'cation', charge:v, text:`${ionText(e.sym, v)}: a ${k} donates its ${v} valence electron${v>1?'s':''}.` + (k === 'metalloid' ? ' (Class rule: metalloids donate.)' : '')};
    if (e.sym === 'C' || e.sym === 'Si') return {type:'share', text:'Usually shares electrons (covalent bonds) instead of forming an ion.'};
    const g = 8 - v;
    return {type:'anion', charge:-g, text:`${ionText(e.sym, -g)}: a nonmetal accepts ${g} electron${g>1?'s':''} to reach 8.`};
  };

  // Shell diagram in the style of the classic Bohr pictures (title, config, pink nucleus, grey electrons on rings)
  const bohr = (k, opt = {}) => {
    const e = el(k); if (!e) return '';
    const shells = opt.shells || e.shells, n = shells.length;
    const W = 600, H = 640, cx = 300, cy = 370, rn = 58;
    const maxR = 270, gap = Math.min(72, (maxR - rn - 20) / n);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Shell diagram for ${e.name}: ${shells.join(', ')}">`;
    if (opt.title !== false) { const len = (e.z + ': ' + e.name).length + shells.join(',').length + 3; const fs = Math.min(40, Math.floor(1050 / len)); s += `<text x="24" y="48" font-size="${fs}" font-weight="600" fill="var(--ink)" font-family="Source Sans 3,sans-serif">${e.z}: ${e.name}</text><text x="${W-24}" y="48" text-anchor="end" font-size="${fs}" font-weight="600" fill="var(--ink)" font-family="Source Sans 3,sans-serif">${shells.join(',')}</text>`; }
    shells.forEach((cnt, i) => {
      const r = rn + 22 + gap * (i + 1) - gap * 0.35;
      const last = i === n - 1 && opt.hl !== false;
      s += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${last ? 'var(--ox)' : '#4a4a4a'}" stroke-width="${last ? 3 : 2}" opacity="${last ? .9 : .75}"/>`;
      const er = Math.max(6, Math.min(15, Math.PI * r / Math.max(cnt, 1) * 0.42));
      for (let j = 0; j < cnt; j++) {
        const a = -Math.PI / 2 + j * 2 * Math.PI / cnt;
        s += `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${er.toFixed(1)}" fill="${last ? 'var(--ox)' : '#7a888c'}"/>`;
      }
    });
    s += `<circle cx="${cx}" cy="${cy}" r="${rn}" fill="#ffc0c0" stroke="#111" stroke-width="3"/><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="${e.sym.length > 1 ? 50 : 56}" fill="#111" font-family="Source Sans 3,sans-serif">${e.sym}</text>`;
    return s + '</svg>';
  };

  // Lewis symbol: dots placed one per side first (top, right, bottom, left), then paired.
  const lewis = (sym, dots, opt = {}) => {
    const W = 220, H = 200, cx = 110, cy = 100;
    const fs = sym.length > 1 ? 64 : 72;
    const sideOrder = ['t','r','b','l'];
    const counts = {t:0,r:0,b:0,l:0};
    for (let i = 0; i < dots; i++) counts[sideOrder[i % 4]]++;
    const half = sym.length > 1 ? 52 : 34;
    const pos = {t:[cx, cy - 52, 1, 0], b:[cx, cy + 50, 1, 0], l:[cx - half - 14, cy - 4, 0, 1], r:[cx + half + 14, cy - 4, 0, 1]};
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lewis symbol ${sym} with ${dots} dots">`;
    if (opt.bracket) s += `<text x="${cx - half - 40}" y="${cy + 30}" font-size="110" fill="var(--ink)" font-family="Source Sans 3,sans-serif">[</text><text x="${cx + half + 14}" y="${cy + 30}" font-size="110" fill="var(--ink)" font-family="Source Sans 3,sans-serif">]</text>`;
    s += `<text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="var(--ink)" font-family="Source Sans 3,sans-serif">${sym}</text>`;
    Object.entries(counts).forEach(([k, c]) => {
      const [x, y, dx, dy] = pos[k];
      for (let i = 0; i < c; i++) {
        const off = c === 2 ? (i ? 11 : -11) : 0;
        s += `<circle cx="${x + dx * off}" cy="${y + dy * off}" r="7.5" fill="${opt.color || 'var(--ox)'}"/>`;
      }
    });
    if (opt.charge) s += `<text x="${W - 6}" y="44" text-anchor="end" font-size="34" font-weight="800" fill="var(--ink)" font-family="Source Sans 3,sans-serif">${opt.charge}</text>`;
    return s + '</svg>';
  };

  // Periodic table grid. onPick(e) is called when a tile is clicked; colorFn(e) returns a background.
  const ptable = (host, onPick, colorFn) => {
    const pos = e => {
      if (e.cat === 'ln' && e.z !== 57) return [9, e.z - 58 + 4];
      if (e.cat === 'ac' && e.z !== 89) return [10, e.z - 90 + 4];
      return [e.period, e.group];
    };
    let cells = [];
    E.forEach(e => { const [r, c] = pos(e); cells.push({r, c, e}); });
    let h = '';
    cells.forEach(({r, c, e}) => {
      h += `<button type="button" data-z="${e.z}" style="grid-row:${r};grid-column:${c};background:${colorFn ? colorFn(e) : CAT[e.cat].color}" title="${e.name}"><small>${e.z}</small><b>${e.sym}</b></button>`;
    });
    h += `<div style="grid-row:8;grid-column:1/19;height:10px"></div>`;
    host.innerHTML = `<div class="pwrap"><div class="ptable">${h}</div></div>`;
    host.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-z]'); if (!b) return;
      host.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
      onPick && onPick(el(+b.dataset.z));
    });
  };

  // Molar mass from a formula like Mg(OH)2 or CaSO4·2H2O
  const molarMass = f => {
    f = f.replace(/\s/g, '').replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d));
    const parts = f.split(/[·.*]/);
    let total = 0, counts = {};
    for (let p of parts) {
      let mult = 1; const m = p.match(/^(\d+)(.*)$/); if (m) { mult = +m[1]; p = m[2]; }
      const stack = [{}]; let i = 0;
      while (i < p.length) {
        const ch = p[i];
        if (ch === '(') { stack.push({}); i++; continue; }
        if (ch === ')') { i++; let num = ''; while (/\d/.test(p[i] || '')) num += p[i++]; const g = stack.pop(); const k = +(num || 1); for (const s in g) stack[stack.length-1][s] = (stack[stack.length-1][s] || 0) + g[s] * k; continue; }
        const mm = p.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
        if (!mm) throw new Error('Could not read "' + p.slice(i) + '"');
        if (!bySym[mm[1].toLowerCase()] || bySym[mm[1].toLowerCase()].sym !== mm[1]) throw new Error('Unknown element "' + mm[1] + '"');
        stack[stack.length-1][mm[1]] = (stack[stack.length-1][mm[1]] || 0) + +(mm[2] || 1);
        i += mm[0].length;
      }
      if (stack.length !== 1) throw new Error('Brackets don\'t match');
      for (const s in stack[0]) counts[s] = (counts[s] || 0) + stack[0][s] * mult;
    }
    const rows = Object.entries(counts).map(([s, n]) => { const m = bySym[s.toLowerCase()].mass; total += n * m; return {sym:s, n, mass:m, sub:n * m}; });
    return {rows, total};
  };

  window.CHEM = {el, E, CAT, EN, valence, lewisDots, ion, ionText, bohr, lewis, ptable, molarMass, mainGroup};

  // Auto-render: <div class="bohr" data-el="Cl"></div>, <div class="lewis" data-sym="O" data-dots="6"></div>
  document.querySelectorAll('.bohr[data-el]').forEach(d => d.innerHTML = bohr(d.dataset.el));
  document.querySelectorAll('.lewis[data-sym]').forEach(d => d.innerHTML = lewis(d.dataset.sym, +d.dataset.dots, {bracket: d.dataset.bracket != null, charge: d.dataset.charge, color: d.dataset.color}));
}
