/* FuStack. The exploded view is a component selector, not a network map. */
(() => {
  'use strict';
  const section = document.getElementById('projects');
  const explorer = section.querySelector('.fus-explorer');
  const svg = explorer.querySelector('.fus-cutaway');
  const trace = section.querySelector('.fus-trace');
  const units = [...explorer.querySelectorAll('button[data-unit]')];
  const reading = document.getElementById('fus-reading');
  const panels = [...reading.querySelectorAll('article')];

  // Oblique projection in a fixed 800 × 560 view box. All facets share the
  // same origin, including the symbols and the pins on the callout lines.
  const cy = 268, scale = .785;
  const rad = a => a * Math.PI / 180;
  const n = x => +x.toFixed(2);
  const seq = (count, fn) => Array.from({length:count}, (_, i) => fn(i)).join('');
  function xy(r, a, depth=0) {
    return [n(r * Math.cos(rad(a))), n(scale * r * Math.sin(rad(a)) + depth)];
  }
  const arc = (r, a, b, z=0) => `M${xy(r,a,z)}A${r} ${n(r*scale)} 0 0 ${b>a?1:0} ${xy(r,b,z)}`;
  function sector(inner, outer, a, b, depth=0) {
    return arc(outer,a,b,depth) + arc(inner,b,a,depth).replace('M','L') + 'Z';
  }
  const line = (d, stroke, width=1, props='') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${props}/>`;
  const cut = (d, color, stroke='none', width=1) => `<path d="${d}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`;
  const disc = (r, z, fill, edge='none', w=1) => `<ellipse cy="${z}" rx="${r}" ry="${n(r*scale)}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
  const dot = (r,a,z,size,fill,edge='none',w=1) => {
    const [x,y] = xy(r,a,z);
    return `<circle cx="${x}" cy="${y}" r="${size}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
  };
  const grad = (name, stops, x2='100%', y2='0%') => `<linearGradient id="fs-${name}" x2="${x2}" y2="${y2}">${stops.map(([at,c])=>`<stop offset="${at}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const paint = id => 'url(#fs-'+id+')';
  const shapes = {
    fusim: '<path d="M-6-15H6M-4-15v10l-10 16Q-16 15-11 15H11Q16 15 14 11L4-5v-10M-8 2q4-3 8 0t8 0"/><circle r="1" cy="8" cx="4"/><path d="M-4 10h.1"/>',
    furelay: '<circle cy="-11" r="4"/><circle cx="-12" cy="9" r="4"/><circle cx="12" cy="9" r="4"/><path d="M-2-7-9 5M-8 9H1M6 9h2M10 5 4-5M-6-11h-4M-8-14l-3 3 3 3M-1 6l3 3-3 3"/>',
    funexus: '<path d="M-16-2v4M-10-7V7M-4-14V14M2-6V6M8-10V10M14-3v6"/>',
    fupilot: '<circle r="15"/><path d="m8-8-5 11-11 5 5-11Z" fill="currentColor" fill-opacity=".1"/><path d="M-3-3 3 3"/>',
    fudispatch: '<path d="M-16-7h30M7-14l7 7-7 7M16 7h-30M-7 0l-7 7 7 7"/>',
    fuauth: '<path d="M-13-10 0-15l13 5V0Q13 10 0 16-13 10-13 0Z"/><circle cy="-2" r="3"/><path d="M0 2v4"/>',
    fuhistory: '<ellipse ry="5" rx="14" cy="-10"/><path d="M-14-10v20a14 5 0 0 0 28 0v-20M-14 0a14 5 0 0 0 28 0"/>',
    entangled: '<rect x="-16" y="-12" width="32" height="24" rx="4"/><path d="m-10-5 5 5-5 5M0 5h9"/>'
  };
  // Clockwise around the assembly. These positions are visual groupings.
  const angles = {fusim:-112.5, furelay:-157.5, funexus:157.5, fupilot:112.5, fudispatch:-67.5, fuauth:-22.5, fuhistory:22.5, entangled:67.5};
  const defs = `<defs>
    ${grad('edge',[[0,'#102b83'],[8,'#496feb'],[18,'#1b43d2'],[30,'#628fff'],[44,'#1b4bdf'],[68,'#0d2a91'],[83,'#3468f4'],[100,'#071c66']])}
    ${grad('metal',[[0,'#567ccb'],[12,'#b5cdfd'],[19,'#f5fcff'],[35,'#a5c3f9'],[56,'#527cce'],[72,'#9abefa'],[94,'#658ad6'],[100,'#2450b8']])}
    ${grad('key',[[0,'#f9fcff'],[40,'#eef5ff'],[80,'#d6e6ff'],[100,'#bfd7ff']],'35%','100%')}
    ${grad('hot',[[0,'#528dff'],[50,'#2455eb'],[100,'#1039c5']],'30%','100%')}
    ${grad('face',[[0,'#2451a9'],[32,'#142f63'],[66,'#091d44'],[100,'#051127']],'66%','100%')}
    ${grad('ring',[[0,'#2280fc'],[14,'#fafcff'],[25,'#518fff'],[44,'#0039e9'],[64,'#b7e9ff'],[83,'#2169ff'],[100,'#07185c']],'90%','45%')}
    <radialGradient id="fs-shade"><stop stop-color="#082078" stop-opacity=".46"/><stop offset=".74" stop-color="#153dc3" stop-opacity=".16"/><stop offset="1" stop-color="#1645d1" stop-opacity="0"/></radialGradient>
    <pattern id="fs-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="var(--dot)"/></pattern>
    <radialGradient id="fs-fade"><stop offset=".58" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="fs-field"><ellipse rx="400" ry="278" fill="url(#fs-fade)"/></mask>
  </defs>`;
  function drawing() {
    const guides = `<g opacity=".88"><rect mask="url(#fs-field)" x="-400" y="-280" width="800" height="560" fill="url(#fs-dots)"/>
      ${disc(263,10,'none','var(--dot)')}
      ${disc(277,10,'none','var(--dot)',.7)}
      ${line('M-312 10H312M0-232V256','var(--dot)',1,'stroke-dasharray="10 5 2 5"')}
      ${seq(120, i=>line(`M${xy(263,i*3,10)}L${xy(i%5?267:274,i*3,10)}`,'var(--fus-tick)',i%5?.7:1.3))}
      ${seq(8,i=>{const [x,y]=xy(290,i*45,10);return line(`M${x-5} ${y}h10M${x} ${y-5}v10`,'var(--fus-tick)',1.3)})}</g>`;
    const base = disc(265,61,paint('shade')) + disc(199,60,'#0e286d') + disc(200,57,paint('metal'),'#3671ed') +
      disc(201,50,paint('edge'),'#1343ce',1.6) + disc(201,44,'#0f2474','#6c9aff',2) +
      disc(209,39,paint('edge'),'#1035bb') +
      seq(98,i=>line(`M${xy(208.8,i*1.8+2,27)}v11`,i%4?'#91b5ff':'#fff',i%4?1:2)) +
      disc(209,27,paint('metal'),'#a7caff',1.2) + disc(207,25,'#1e53e2','#1540a8',1.5) +
      disc(188,23,'#092473','#78b9ff',1.4) + disc(154,21,paint('hot'),'#709eff',2) +
      seq(24,i=>cut(sector(136,206,i*15-3,i*15+3,20),i%3?'#5193ff':'#c4dcff')) +
      seq(32,i=>line(`M${xy(131,i*11.25,18)}L${xy(197,i*11.25,18)}`,'#b7e8ff',1.6)) +
      disc(135,18,'#102a77','#a8ccff') + disc(125,16,paint('edge'),'#03174a',1.2);
    return guides + base;
  }
  function blade([name,a]) {
    const sectorPath = (outer,z,inset=0)=>sector(126+inset,outer,a-20+inset*.2,a+20-inset*.2,z);
    const [dx,dy]=xy(11,a);
    const [sx,sy]=xy(169,a);
    const [liftX,liftY]=xy(9,a);
    const front=a>0;
    const wall = cut(sectorPath(216,17),'#0b278d','#072797',1.3) +
      cut(sectorPath(216,14),paint('edge'),'#4579fa')+
      cut(sectorPath(216,9),paint('metal'),'#325be0') +
      (front?seq(23,i=>line(`M${xy(216,a-17.6+i*1.6,3)}v5`,'#244fc9',1.8)):'') +
      cut(sectorPath(216,3),'#86a9ff','#1248d4');
    const detail = line(arc(209,a-17,a+17),'currentColor',.8) +
      seq(3,i=>cut(sector(200,204,a-6+4.3*i,a-3+4.3*i),'currentColor')) +
      seq(2,i=>{
        const dir=i?1:-1;
        return line(arc(135,a+dir*4,a+dir*15),'currentColor',1.15) +
          dot(135,a+dir*4,0,1.9,'currentColor')+
          dot(198,a+dir*15,0,3.3,'none','currentColor',1.15) +
          line(`M${xy(196,a+dir*14.5)}L${xy(200,a+dir*15.5)}`,'currentColor',1.1)+
          line(`M${xy(149,a+dir*18)}L${xy(169,a+dir*18)}L${xy(177,a+dir*15.2)}L${xy(187,a+dir*15.2)}`,'currentColor',1) +
          dot(187,a+dir*15.2,0,1.7,'currentColor');
      });
    return `<g transform="translate(${dx} ${dy})" data-part="${name}" class="fus-part">
      <g class="fus-lift" style="--dx:${liftX}px;--dy:${liftY-4}px">
        ${wall}
        <path class="fus-plate" d="${sectorPath(216,0)}" stroke="#2456db" stroke-width="1.7"/>
        ${cut(sectorPath(214,-.6,2),'none','#fafcff',1)}
        <g opacity=".68">${detail}</g>
        <g transform="translate(${sx} ${sy-1}) scale(1.12 1.02)" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">${shapes[name]}</g>
      </g>
    </g>`;
  }
  function hub() {
    return `<g data-part="fubot" class="fus-hub">
      ${disc(135,8,paint('shade'))}
      ${disc(122,13,'#0c2168','#102e83',1.5)}
      ${disc(122,7,paint('edge'),'#3271fd')}
      ${disc(122,0,'#306bff','#87bfff',2)}
      ${disc(120,-3,'#112d82','#132c7d')}
      ${disc(120,-6,paint('metal'),'#8cb2ff')}
      ${seq(54,i=>line(`M${xy(119.8,3.25*i+3,-20)}v13`,'#1649c4',2.8))}
      ${disc(121,-19,paint('edge'),'#0f3ecb',1.8)}
      ${disc(121,-24,paint('ring'),'#2363ee',1.5)}
      ${disc(117,-24,'#0c2c79','#d6f6ff',1.5)}
      ${disc(111,-24,paint('hot'),'#659fff',1)}
      ${seq(72,i=>line(`M${xy(110,i*5,-24)}L${xy(i%3?113:115,i*5,-24)}`,i%3?'#8dbdff':'#fff',i%3?1:1.8))}
      ${disc(105,-24,paint('face'),'#061a58',2)}
      ${disc(100,-24,'none','#3968a9',1.3)}
      ${seq(4,i=>line(arc(97,i*90+27,i*90+63,-24),'#609eff',1.25))}
      ${line(arc(97,80,100,-24),'#ff6421',3)}
      ${line(arc(97,260,280,-24),'#ff6421',3)}
    </g>`;
  }
  function callout([name,a]) {
    const outer=Math.abs(Math.sin(rad(a)))>.8;
    const right=Math.sign(Math.cos(rad(a))), below=Math.sign(a);
    const [x,y]=xy(225,a);
    const endY=(outer?224:91)*below + 12;
    const bend=x+right*Math.abs(endY-y);
    return `<g class="fus-wire" data-wire="${name}" style="--mobile-length:${n(Math.SQRT2*Math.abs(endY-y)+Math.max(0,165-Math.abs(bend)))}">
      <path d="M${x} ${y}L${n(bend)} ${endY}H${right*246}"/>
      ${dot(225,a,0,5,'currentColor','var(--bg)',2)}
    </g>`;
  }
  const entries=Object.entries(angles);
  svg.innerHTML=defs+`<g transform="translate(400 ${cy})">${drawing()}${entries.map(blade).join('')}${hub()}${entries.map(callout).join('')}</g>`;
  const parts = [...svg.querySelectorAll('[data-part]')];
  const wires = [...svg.querySelectorAll('[data-wire]')];
  const path = ['furelay','fubot','funexus'];
  function lightUp(id) {
    const show = name => id === 'fus-signal' ? path.includes(name) : id === name;
    parts.forEach(p => p.classList.toggle('is-on',show(p.dataset.part)));
    wires.forEach(w => w.classList.toggle('is-on',show(w.dataset.wire)));
    units.forEach(b => {
      b.classList.toggle('is-on',show(b.dataset.unit));
      b.setAttribute('aria-pressed',b.dataset.unit===id);
    });
  }

  let active;
  function choose(id) {
    const signal = id === 'fus-signal';
    active=id;
    section.classList.toggle('is-tracing',signal);
    trace.setAttribute('aria-pressed',signal);
    trace.querySelector('span').textContent=signal?'Back to FuBot':'Trace a signal';
    panels.forEach(p => { p.hidden = p.id !== id; });
    lightUp(id);
  }
  function selectUnit(id) {
    if (!id) return;
    choose(id);
    // A selection is addressable without adding a history entry for each button.
    history.replaceState(history.state, '', '#' + id);
    keepVisible(document.activeElement);
  }
  function keepVisible(control) {
    if (control === trace || units.includes(control)) {
      control.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
  }
  section.addEventListener('focusin', event => keepVisible(event.target));
  function fromHash() {
    const key = location.hash.slice(1);
    const id = key === 'mockstepx' ? 'fusim' : key;
    if (id === 'projects') { choose('fubot'); return; }
    if (!panels.some(p => p.id === id)) return;
    choose(id);
    section.scrollIntoView({block:'start'});
  }
  units.forEach((button,i) => {
    button.addEventListener('click',()=>selectUnit(button.dataset.unit));
    button.addEventListener('keydown',event=>{
      const step = {ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
      if (!step) return;
      event.preventDefault();
      const next=units[(i+step+units.length)%units.length];
      next.focus({preventScroll:true});
      selectUnit(next.dataset.unit);
    });
  });
  svg.addEventListener('click',event => {
    const name = event.target.closest('[data-part]')?.dataset.part;
    if (!name) return;
    units.find(b => b.dataset.unit===name).focus({preventScroll:true});
    selectUnit(name);
  });
  // Hover previews the physical piece only. The text stays put until selection.
  const hover = matchMedia('(hover:hover)');
  function preview(name) {
    parts.forEach(p=>p.classList.toggle('is-hover',p.dataset.part===name));
    units.forEach(u=>u.classList.toggle('is-hover',u.dataset.unit===name));
    wires.forEach(w=>w.classList.toggle('is-hover',w.dataset.wire===name));
  }
  explorer.addEventListener('pointerover',e=>{
    if (!hover.matches) return;
    const item = e.target.closest('[data-unit],[data-part]');
    preview(item?.dataset.unit || item?.dataset.part);
  });
  explorer.addEventListener('pointerleave',()=>preview(null));
  trace.addEventListener('click',()=>selectUnit(active==='fus-signal'?'fubot':'fus-signal'));
  window.addEventListener('hashchange',fromHash);
  document.querySelectorAll('.assembly .layer').forEach(link=>link.addEventListener('click',event=>{
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash!==link.hash) history.pushState(null,'',link.hash);
    fromHash();
    units.find(b=>b.dataset.unit===active)?.focus({preventScroll:true});
  }));
  choose('fubot');
  section.classList.add('is-ready');
  explorer.hidden=trace.hidden=false;
  fromHash();
  if (location.hash) window.addEventListener('load',fromHash,{once:true});
})();
