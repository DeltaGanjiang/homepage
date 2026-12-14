/* A lightweight, bilingual introduction to the measured Egyptian case. */
(() => {
  const root = document.querySelector('#egypt-story');
  if (!root) return;
  const copy = {
    zh: {
      plates: [
        ['Kohl', '古埃及眼妆 · 约三千年前 · 艺术示意', '金色面像的青金石色眉弓下，黑色眼线延展至眼尾。'],
        ['Minerals', '古埃及化妆粉 · 矿石为艺术示意', '化妆粉中五种矿物的质量分数'],
        ['Diffraction', '样品实测衍射曲线 · 衍射环为示意', '同心衍射环下方是化妆粉样品在 2θ 为 5° 至 75° 范围内的实测曲线。']
      ],
      fraction: '样品质量分数', unavailable: '样品数据暂未加载',
      eyebrow: '古老的眼妆，今天的科学问题',
      title: '一抹眼妆，<br />跨越三千年的<br /><em>材料科学。</em>',
      lead: '古埃及人留下了化妆粉，也留下了关于材料的谜题：用了什么矿物？如何配比？天然研磨，还是化学合成？',
      chapter0: '一抹眼妆', chapter1: '五种矿物', chapter2: '现代科学',
      cta: '让干将读出这份配方', valueHeading: '从理解古代工艺，到分析今天的材料',
      value1Title: '让配方成为证据',
      value1Body: '识别矿物、定量配比，把古老粉末转化为可核查的组成信息，为文物材料研究提供依据。',
      value2Title: '追溯化学工艺',
      value2Body: '研究者在古埃及化妆粉中发现含氯铅化合物，为古人掌握湿化学合成提供了证据。',
      value3Title: '回应现代材料难题',
      value3Body: '多相共存、衍射峰重叠、定量验证，也是现代材料表征的问题。这个案例呈现了干将从复杂信号提取可审阅结论的分析流程。',
      sources: '历史研究参考', sourceNote: '本页五相结果来自干将案例报告。',
      pause: '暂停动效', play: '播放动效',
      captions: [
        '从眼线的色泽与质感，追问一份古老粉末的矿物组成。',
        '石膏、碳氯铅矿、白铅矿、方铅矿、氯羟铅矿：五种矿物，在同一张图谱中留下线索。',
        '从物相识别到定量验证，让三千年前的材料成为今天可以检验的科学问题。'
      ]
    },
    en: {
      plates: [
        ['Kohl', 'Ancient Egypt · Artist’s impression', 'Black kohl sweeps past the corner of an inlaid eye beneath a deep blue brow on a gilded face.'],
        ['Minerals', 'Kohl sample · Illustrated specimen', 'Mass fractions of the five minerals in the powder'],
        ['Diffraction', 'Measured XRD · Illustrative rings', 'An illustration of concentric rings above the measured diffraction pattern from 5° to 75° in 2θ.']
      ],
      fraction: 'Mass fraction', unavailable: 'Sample data unavailable',
      eyebrow: 'Ancient make-up. A present-day scientific question.',
      title: 'Ancient beauty.<br />3,000 years of<br /><em>materials science.</em>',
      lead: 'Ancient Egyptian cosmetics left us a materials puzzle. Which minerals? In what proportions? Ground from natural ores, or made through chemical synthesis?',
      chapter0: 'Eye make-up', chapter1: 'Five minerals', chapter2: 'Science today',
      cta: 'Decode the recipe with GanJiang', valueHeading: 'From ancient craft to materials research today',
      value1Title: 'Turn a recipe into evidence',
      value1Body: 'Identify minerals and quantify their proportions, turning an ancient powder into verifiable composition data for cultural heritage research.',
      value2Title: 'Trace chemical craftsmanship',
      value2Body: 'Researchers found lead chloride compounds in ancient Egyptian cosmetics, providing evidence for the use of wet chemical synthesis.',
      value3Title: 'Address modern materials questions',
      value3Body: 'Coexisting phases, overlapping peaks and quantitative validation also challenge modern materials analysis. This case shows how GanJiang turns complex signals into reviewable conclusions.',
      sources: 'Historical research', sourceNote: 'Five-phase results on this page come from the GanJiang case report.',
      pause: 'Pause motion', play: 'Play motion',
      captions: [
        'From the colour and texture of eye make-up to the minerals hidden in an ancient powder.',
        'Gypsum, phosgenite, cerussite, galena and laurionite: five minerals leave their signatures in one pattern.',
        'Phase identification and quantitative validation turn an ancient material into a testable scientific question.'
      ]
    }
  };

  const scene = root.querySelector('#egypt-scene');
  const list = scene.querySelector('.egypt-composition ul');
  const play = root.querySelector('#egypt-motion');
  const chapters = root.querySelector('.egypt-chapters');
  const buttons = [...chapters.querySelectorAll('button')];
  const caption = root.querySelector('#egypt-stage-caption');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'zh';
  const duration = 7200;
  let reduced = motion.matches;
  let stage = 0, elapsed = 0, visible = false;
  // A chapter selection plays once and stays on that plate. Pause is sticky.
  let playback = reduced ? 'paused' : 'loop';
  const isPlaying = () => playback !== 'paused' && elapsed < duration;
  let frame, previousTime, peakIntensity;

  // Both plates and the light paths use the original 1254 × 1254 coordinates.
  const size = 1254, center = size / 2;
  const light = scene.querySelector('#egypt-light');
  const shade = scene.querySelector('.egypt-shade');
  const ctx = light.getContext('2d');
  const plotX = t => 75 + t * 1104;
  const baseline = 905;
  const plotY = relative => baseline - relative * 340;
  const ringRadius = t => 68 + t * 640;
  const ringY = 351;
  const tau = 2 * Math.PI;

  function glow(c, x, y, radius, color) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    c.fillStyle = gradient;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  // The rings are an illustration. The linear plot uses every observed sample.
  function drawPattern(rows) {
    const c = scene.querySelector('#egypt-pattern').getContext('2d');
    peakIntensity = Math.max(...rows.map(row => row[1]));
    const radii = new Float32Array(ringRadius(1) + 1);
    const trace = new Path2D();
    for (const [angle, intensity, , background] of rows) {
      const t = (angle - 5) / 70;
      const r = Math.round(ringRadius(t));
      radii[r] = Math.max(radii[r], (intensity - background) / peakIntensity);
      trace.lineTo(plotX(t), plotY(intensity / peakIntensity));
    }
    c.fillStyle = '#030710';
    c.fillRect(0, 0, size, size);
    glow(c, center, ringY, 600, '#112d4a');
    const sheen = c.createLinearGradient(240, 60, 880, 520);
    sheen.addColorStop(0, '#577baf');
    sheen.addColorStop(.31, '#ffda91');
    sheen.addColorStop(.54, '#ffad56');
    sheen.addColorStop(.72, '#6394c3');
    sheen.addColorStop(1, '#6bbefb');
    c.strokeStyle = sheen;
    c.fillStyle = sheen;
    c.globalCompositeOperation = 'lighter';
    radii.forEach((value, r) => {
      if (!value) return;
      const strength = value ** .57;
      c.beginPath();
      c.arc(center, ringY, r, 0, tau);
      c.globalAlpha = strength * .72;
      c.lineWidth = .8 + strength;
      c.stroke();
      c.globalAlpha = strength * .065;
      c.lineWidth = 8;
      c.stroke();
      // Concentrate small glints on the brightest rings.
      c.globalAlpha = Math.min(1, .44 + strength);
      for (let i = 0; i < strength * 225; i++) {
        const angle = Math.random() * tau;
        const d = r + (Math.random() - .5) * 5;
        const grain = .5 + Math.random() * 1.9;
        c.fillRect(center + d * Math.cos(angle), ringY + d * Math.sin(angle), grain, grain);
      }
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    glow(c, center, ringY, 95, '#ff8f344d');
    glow(c, center, ringY, 24, '#ffd699');
    glow(c, center, ringY, 8, '#fffaf0');
    const shade = c.createLinearGradient(0, 405, 0, 710);
    shade.addColorStop(0, '#03071000');
    shade.addColorStop(1, '#030710');
    c.fillStyle = shade;
    c.fillRect(0, 405, size, size);
    c.fillStyle = '#87a4ba66';
    c.fillRect(75, baseline + 2, 1104, 2);
    for (let i = 0; i <= 14; i++) c.fillRect(plotX(i / 14), baseline + 3, 2, i % 2 ? 5 : 11);
    c.strokeStyle = '#ffdda0';
    c.lineWidth = 2;
    c.lineJoin = 'round';
    c.stroke(trace);
  }

  function populatePhases() {
    if (!window.egyptData) return;
    const elements = window.egyptData.phases.map((phase, i) => {
      const item = document.createElement('li');
      const value = document.createElement('b');
      const formula = document.createElement('small');
      item.style.setProperty('--order', i);
      value.textContent = phase.fraction.toFixed(2) + '%';
      formula.textContent = phase.formula;
      item.append(phase[language()], value, formula);
      return item;
    });
    list.replaceChildren(...elements);
  }

  function renderStage() {
    const c = copy[language()];
    const playing = isPlaying();
    const [title, note, description] = c.plates[stage];
    const data = window.egyptData;
    if (stage === 2 && data && !peakIntensity) drawPattern(data.rows);
    root.dataset.stage = String(stage);
    const missing = stage !== 0 && !data;
    scene.classList.toggle('is-missing', missing);
    const fractions = stage === 1 && data
      ? data.phases.map(p => p[language()] + ' ' + p.fraction.toFixed(2) + '%').join(', ')
      : '';
    scene.setAttribute('aria-label', missing ? c.unavailable : [description, fractions].join(' ').trim());
    root.querySelector('.egypt-plate-title').textContent = title;
    root.querySelector('.egypt-plate-note').textContent = missing ? c.unavailable : note;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === stage)));
    caption.setAttribute('aria-live', playback === 'loop' ? 'off' : 'polite');
    caption.textContent = c.captions[stage];
    play.title = playing ? c.pause : c.play;
    play.setAttribute('aria-label', play.title);
    play.dataset.playing = String(playing);
    buttons[stage].style.setProperty('--egypt-progress', !playing && !elapsed ? 1 : elapsed / duration);
  }

  function translate() {
    const c = copy[language()];
    root.querySelectorAll('[data-egypt-copy]').forEach(element => {
      const key = element.dataset.egyptCopy;
      if (key === 'title') element.innerHTML = c[key];
      else element.textContent = c[key];
    });
    populatePhases();
    renderStage();
  }

  // Follow the two actual edges of the kohl, from the tear duct to the wing.
  const upper = 'M65 697 C210 533 277 455 464 443 S790 534 935 542 Q1120 552 1237 463';
  const lower = 'M72 698 C207 671 339 724 481 711 C679 694 731 649 843 609 Q877 598 905 594';
  const outlines = [new Path2D(upper), new Path2D(lower)];
  const rim = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  rim.setAttribute('d', upper);
  const length = rim.getTotalLength();
  const grains = Array.from({length:360}, () => {
    const origin = Math.random();
    const point = rim.getPointAtLength(length * origin);
    return {
      x:point.x, y:point.y, origin, speed:Math.random(), phase:Math.random(),
      depth:Math.random(), drift:Math.random() - .35
    };
  });

  function lightEye(t) {
    const {x, y} = rim.getPointAtLength(length * Math.min(1, t * 1.18));
    const shine = ctx.createLinearGradient(x - 400, 0, x + 95, 0);
    shine.addColorStop(0, '#ffb54800');
    shine.addColorStop(.68, '#ffbd59ac');
    shine.addColorStop(.81, '#ffffe5');
    shine.addColorStop(1, '#ffbf5b00');
    ctx.strokeStyle = shine;
    ctx.lineWidth = 3;
    ctx.stroke(outlines[0]);
    ctx.save();
    ctx.globalAlpha *= .65;
    ctx.stroke(outlines[1]);
    ctx.restore();
    glow(ctx, x, y, 135, '#ffb85d85');
    glow(ctx, x, y, 28, '#ffedb9de');
    const reflection = Math.exp(-(((x - 393) / 125) ** 2));
    glow(ctx, 382, 542, 95, `rgba(255,231,190,${reflection * .6})`);
  }

  // Particles lift from the moving light; larger, nearer grains drift faster.
  function dust(t, eye) {
    const opacity = ctx.globalAlpha;
    for (const g of grains) {
      const age = eye ? (t - g.origin / 1.18) * 2.55 : (t + g.phase) % 1;
      if (age <= 0 || age >= 1) continue;
      const z = .45 + g.depth * .85;
      const x = (eye ? g.x : g.x * .47) + g.drift * age * 230 * z;
      const y = (eye ? g.y : g.y + 40) - (age * (120 + 460 * g.speed) - age * age * 95) * z;
      const weight = Math.sin(age * Math.PI);
      const twinkle = .68 + .32 * Math.cos(t * 21 + g.phase * tau);
      const radius = (1.1 + g.depth ** 4 * 2.8) * (.6 + .4 * twinkle);
      ctx.globalAlpha = opacity * weight * twinkle;
      if (radius > 2.2) glow(ctx, x, y, radius * 4.5, '#fda34e75');
      ctx.fillStyle = '#ffe0a4';
      ctx.beginPath();
      ctx.ellipse(x, y, radius * .64, radius, g.phase * tau + t * 9, 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = opacity;
  }

  function scan(t) {
    const position = t * (.32 + .68 * t);
    const radius = ringRadius(position);
    const x = plotX(position);
    ctx.beginPath();
    ctx.arc(center, ringY, radius, 0, tau);
    const edge = ctx.createLinearGradient(0, 400, 0, 645);
    edge.addColorStop(0, '#fff3caab');
    edge.addColorStop(1, '#ffbb6f00');
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const beam = ctx.createLinearGradient(0, baseline - 370, 0, baseline);
    beam.addColorStop(0, '#ffdc8f00');
    beam.addColorStop(1, '#fff0be');
    ctx.fillStyle = beam;
    ctx.fillRect(x, baseline - 370, 2, 370);
    const { rows } = window.egyptData;
    const row = rows[Math.round(position * (rows.length - 1))];
    const y = plotY(row[1] / peakIntensity);
    glow(ctx, x, y, 31, '#ffb55a');
    glow(ctx, x, y, 10, '#fffcee');
  }

  function illuminate(t) {
    ctx.clearRect(0, 0, size, size);
    if (reduced || !t || t >= 1 || (stage === 2 && !peakIntensity)) {
      shade.style.opacity = 0;
      return;
    }
    ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 7);
    shade.style.opacity = stage === 2 ? 0 : ctx.globalAlpha * (stage === 0 ? 1 : .55);
    if (stage === 2) {
      scan(t);
    } else {
      const x = stage === 0 ? 1.18 * t : .48 * t;
      shade.style.transform = `translateX(${(x - .5) * 100 / 3}%)`;
      if (stage === 0) lightEye(t);
      else glow(ctx, 55 + t * 490, 450 - t * 120, 175, '#fcd19159');
      dust(t, stage === 0);
    }
  }

  function tick(now) {
    if (previousTime != null) elapsed += now - previousTime;
    previousTime = now;
    if (elapsed >= duration) {
      if (playback === 'once') {
        elapsed = duration;
        illuminate(1);
        renderStage();
        return;
      }
      stage = (stage + 1) % buttons.length;
      elapsed %= duration;
      renderStage();
    }
    buttons[stage].style.setProperty('--egypt-progress', elapsed / duration);
    if (!reduced) illuminate(elapsed / duration);
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    previousTime = null;
    if (isPlaying() && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    stage = i;
    elapsed = 0;
    playback = reduced || playback === 'paused' ? 'paused' : 'once';
    renderStage();
    illuminate(0);
    schedule();
  }));
  play.addEventListener('click', () => {
    playback = isPlaying() ? 'paused' : 'loop';
    if (elapsed === duration) elapsed = 0;
    renderStage();
    schedule();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .3;
    schedule();
  }, { threshold: .3 }).observe(scene);
  new ResizeObserver(([entry]) => {
    const width = Math.min(size, Math.round(entry.contentRect.width * devicePixelRatio));
    if (!width || light.width === width) return;
    light.width = light.height = width;
    ctx.setTransform(width / size, 0, 0, width / size, 0, 0);
    illuminate(elapsed / duration);
  }).observe(scene);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => {
    reduced = event.matches;
    if (reduced) {
      playback = 'paused';
      illuminate(0);
      renderStage();
      schedule();
    }
  });
  window.addEventListener('egyptdataready', () => {
    populatePhases();
    renderStage();
  }, { once:true });
  new MutationObserver(translate).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  chapters.hidden = false;
  play.hidden = false;
  translate();
})();
