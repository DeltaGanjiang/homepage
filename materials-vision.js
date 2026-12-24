(() => {
  const section = document.getElementById('vision');
  if (!section) return;
  const map = section.querySelector('.vision-map');
  const hero = section.querySelector('.vision-crystal video');
  const motion = section.querySelector('[data-crystal-play]');
  const buttons = Array.from(map.querySelectorAll('[data-vision-select]'));
  const play = map.querySelector('[data-vision-play]');
  const details = map.querySelector('.vision-live');
  const slider = map.querySelector('#vision-slider');
  const parameter = map.querySelector('.vision-parameter');
  const action = map.querySelector('[data-vision-action]');
  const canvas = map.querySelector('canvas');
  const still = map.querySelector('.vision-still');
  const readout = map.querySelector('[data-vision-readout]');
  const output = parameter.querySelector('output');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const automatic = () => !reduced.matches && !navigator.connection?.saveData;
  const english = () => document.documentElement.lang === 'en';

  const copy = {
    zh: {
      titleFirst: '从原子结构', titleLast: '到材料性能',
      intro: '干将从衍射图谱中识别晶体结构。物演 AI 以此预测材料性能，设计下一组样品，再用实验检验预测。',
      projectLink: '认识干将', enterProject: '探索物演 AI', projectKicker: '物演 AI 的表征智能体 · GanJiang',
      explore: '探索超导模型', crystal: '铜氧平面示意', playCrystal: '播放晶格动画', pauseCrystal: '暂停晶格动画',
      heroCaption: '从理解结构，走向下一次科学发现。', visionLink: '探索物演 AI',
      leadRole: '项目负责人', leadName: '曹斌博士', leadOrg: '诺亚方舟伦敦研究院', leadProfile: '个人主页',
      caseTitle: '铜氧化物超导体', caseType: '理论示例',
      characterize: '表征', predict: '预测', design: '设计', experiment: '实验',
      frontierTitle: '研究方向', frontierModels: '多模态科学模型', frontierPhysics: '物理约束与不确定性',
      frontierDesign: '主动学习与逆向设计', frontierLabs: '自主实验室网络', collaborate: '探索科研合作',
      pause: '暂停演示', play: '播放演示', together: '同时转变', first: ' 先进入超导态', node: '节点',
      stages: [
        ['干将 · 结构表征', '铜氧键与轨道取向', '干将从衍射图谱中辨认晶体结构。在铜氧平面上，铜的 3d 轨道有四个沿铜氧键展开的瓣。蓝色和琥珀色代表相反的相位。',
         '铜 3d 轨道的角分布', '观察角度', '拖动晶格旋转视角', '复位视角'],
        ['d 波配对模型', '能隙消失的四个方向', '沿费米轮廓转动，观察能隙怎样改变符号。在这个简化模型中，能隙在 45° 处降到零。此后每转 90°，就会遇到下一个节点。',
         '动量空间 · d 波能隙', '方位角 φ', '沿轮廓寻找零点', '下一个节点'],
        ['样品设计', '掺杂怎样影响转变温度', '固定样品 A 的空穴浓度为 0.10，调节 B 的浓度。相图上的点越高，模型预测的超导转变温度就越高。下一步将用这两组参数比较降温曲线。',
         '温度与掺杂量 · 经验模型', '样品 B 的空穴浓度 p', '每个平面铜原子的空穴数', '选取峰顶'],
        ['实验检验', '降温时的两种信号', '让两组样品一起降温。模型预期，在各自的转变温度附近，电阻下降，抗磁响应出现。实测这两种信号，就能检验预测的先后顺序。',
         '电阻与磁化率 · 预期响应', '相对温度 T / Tc,max', '向左拖动降温', '比较转变']
      ]
    },
    en: {
      titleFirst: 'From atoms', titleLast: 'to properties',
      intro: 'GanJiang identifies crystal structures from diffraction patterns. PhyEvo AI uses those structures to predict properties, design samples and test predictions in the lab.',
      projectLink: 'Meet GanJiang', enterProject: 'Explore PhyEvo AI', projectKicker: 'PhyEvo AI characterization · GanJiang',
      explore: 'Explore the model', crystal: 'Cu–O plane · Illustration', playCrystal: 'Play lattice animation', pauseCrystal: 'Pause lattice animation',
      heroCaption: 'From structural insight to the next scientific discovery.', visionLink: 'Explore PhyEvo AI',
      leadRole: 'Project lead', leadName: 'Dr. Bin Cao', leadOrg: 'Noah’s Ark Lab, London', leadProfile: 'Personal website',
      caseTitle: 'Cuprate superconductors', caseType: 'Theoretical example',
      characterize: 'Characterize', predict: 'Predict', design: 'Design', experiment: 'Experiment',
      frontierTitle: 'Research areas', frontierModels: 'Multimodal scientific models', frontierPhysics: 'Physics and uncertainty',
      frontierDesign: 'Active learning and inverse design', frontierLabs: 'Autonomous laboratory networks', collaborate: 'Research partnerships',
      pause: 'Pause demonstration', play: 'Play demonstration', together: 'Same transition temperature', first: ' transitions first', node: 'Node',
      stages: [
        ['GanJiang · Characterization', 'The copper–oxygen plane', 'GanJiang identifies crystal structures from diffraction patterns. Here the four lobes of a copper 3d orbital point along the Cu–O bonds. Blue and amber represent opposite phases.',
         'Copper 3d orbital', 'Viewing angle', 'Drag the lattice to rotate', 'Reset view'],
        ['d-wave pairing', 'Four gap nodes', 'Follow the gap around the Fermi contour. In this model it changes sign at 45°, where the gap is zero. Turn another 90° to reach the next node.',
         'd-wave gap in momentum space', 'Azimuth φ', 'Trace the zero crossings', 'Next node'],
        ['Sample design', 'Tuning the transition', 'Hold A at 0.10 holes per copper site and adjust B. Higher points on the dome predict higher transition temperatures. Both settings carry over to the cooling curves.',
         'Doping and temperature · Model', 'Hole concentration p in B', 'Holes per planar Cu site', 'Select peak'],
        ['Experimental test', 'Two signals on cooling', 'As each sample cools through its transition, the model predicts a drop in resistance and the onset of diamagnetism. Measuring both signals tests the predicted order.',
         'Expected R and χ', 'Relative temperature T / Tc,max', 'Drag left to cool', 'Compare transitions']
      ]
    }
  };
  const words = () => english() ? copy.en : copy.zh;
  function setMotion(button, active, label) {
    button.dataset.playing = String(active);
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  // The opening is an independently rendered 30 fps loop. A poster stays in place
  // until this section is visible, including on the site's separate welcome screen.
  let heroOn = automatic();
  let heroVisible = false;
  function heroButton() {
    setMotion(motion, !hero.paused, hero.paused ? words().playCrystal : words().pauseCrystal);
  }
  function syncHero() {
    if (heroVisible && heroOn && !document.hidden) hero.play().catch(heroButton);
    else hero.pause();
  }
  hero.muted = true;
  motion.hidden = false;
  motion.addEventListener('click', () => { heroOn = hero.paused; syncHero(); });
  for (const name of ['play', 'pause']) hero.addEventListener(name, heroButton);
  hero.addEventListener('error', () => { motion.hidden = true; });
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting && entry.intersectionRatio >= .15;
    syncHero();
  }, { threshold: [0, .15] }).observe(hero);
  document.addEventListener('visibilitychange', syncHero);

  // Load the film only on reaching GanJiang. Respect pauses made with the native controls.
  const film = document.querySelector('.hero-frontier video');
  if (film) {
    let inView = false;
    let resume = automatic();
    function syncFilm() {
      if (!inView || document.hidden) {
        if (!film.paused) {
          resume = film.muted && automatic();
          film.pause();
        }
      } else if (resume) {
        resume = false;
        film.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
      }
    }
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .15;
      syncFilm();
    }, { threshold: .15 }).observe(film);
    document.addEventListener('visibilitychange', syncFilm);
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        resume = false;
        if (film.muted) film.pause();
      }
    });
  }

  const context = canvas.getContext('2d');
  const diagram = context && typeof CuprateFigure === 'function' ? new CuprateFigure(context) : null;
  const values = [32, 45, .16, .85];
  const ranges = [[-180, 180, 1], [0, 360, 1], [.12, .25, .001], [.20, 1.15, .01]];
  const duration = 10800;
  let stage = 0;
  let elapsed = 0;
  let playing = automatic() && !!diagram;
  let visible = false;
  let lastFrame = 0;
  let animation = 0;
  let dragging;
  let manual = false;
  let previousArt;
  const ease = x => x * x * (3 - 2 * x);
  const clamp = x => Math.min(1, Math.max(0, x));

  function paint() {
    if (!diagram) return;
    const v = values[stage];
    const [min, max] = ranges[stage];
    const displayed = stage < 2 ? Math.round(v) + '°' : v.toFixed(stage === 2 ? 3 : 2);
    const progress = (v - min) / (max - min);
    const signal = Math.cos(v * Math.PI / 90);
    const delta = Math.abs(signal) < .0001 ? '0' : (signal > 0 ? '+' : '−') + Math.abs(signal).toFixed(2);
    const difference = diagram.tc(values[2]) - diagram.tc(.1);
    const report = [
      'Cu 3d (x² − y²)',
      (delta === '0' ? words().node + '  ·  ' : '') + 'Δ / Δ₀ = ' + delta,
      'B  ·  ' + (diagram.tc(values[2]) * 100).toFixed(1) + '% Tc,max',
      Math.abs(difference) < .0001 ? words().together : (difference > 0 ? 'B' : 'A') + words().first
    ][stage];
    if (readout.textContent !== report) readout.textContent = report;
    if (output.textContent !== displayed) {
      output.textContent = displayed;
      slider.value = String(v);
      slider.setAttribute('aria-valuetext', displayed + ', ' + report);
      slider.style.setProperty('--progress', (100 * progress) + '%');
    }
    map.style.setProperty('--stage-progress', String(playing ? Math.max(.02, elapsed / duration) : 1));
    diagram.draw(stage, values, english());
  }

  function transport() {
    setMotion(play, playing, playing ? words().pause : words().play);
    details.setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function displayStage() {
    const [name, heading, body, caption, label, hint, command] = words().stages[stage];
    const [min, max, step] = ranges[stage];
    map.dataset.visionStage = buttons[stage].dataset.visionSelect;
    map.querySelector('[data-vision-number]').textContent = '0' + (stage + 1);
    map.querySelector('[data-vision-stage-name]').textContent = name;
    map.querySelector('[data-vision-heading]').textContent = heading;
    map.querySelector('[data-vision-body]').textContent = body;
    map.querySelector('[data-vision-caption]').textContent = caption;
    parameter.querySelector('label').textContent = label;
    map.querySelector('[data-vision-hint]').textContent = hint;
    action.textContent = command;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === stage)));
    Object.assign(slider, {min, max, step});
    output.textContent = '';
    if (!diagram) still.src = 'assets/images/vision/loop-' + map.dataset.visionStage + '.webp';
    transport();
    paint();
  }
  function translate() {
    const strings = words();
    for (const el of document.querySelectorAll('[data-vision-copy]')) {
      el.textContent = strings[el.dataset.visionCopy];
    }
    heroButton();
    displayStage();
  }

  function changeStage(next) {
    const transition = stage !== next && !reduced.matches && visible && diagram;
    if (transition) {
      previousArt?.remove();
      previousArt = canvas.cloneNode(false);
      previousArt.className = 'vision-outgoing';
      previousArt.style.pointerEvents = 'none';
      previousArt.getContext('2d').drawImage(canvas, 0, 0);
      canvas.after(previousArt);
      const old = previousArt;
      old.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(-10px)'}], {duration: 330, easing: 'ease-out'}).onfinish = () => old.remove();
    }
    stage = next;
    elapsed = 0;
    if (playing) guide();
    displayStage();
    if (transition) {
      canvas.animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: 480, easing: 'ease-out'});
      details.animate([{opacity: .08, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], {duration: 400, easing: 'ease-out'});
    }
  }

  // A and B are shared by the design and cooling figures. No measurements are
  // synthesized. All temperatures are ratios to the maximum model transition.
  function guide() {
    const t = elapsed / duration;
    const mix = (a, b, start, end) => a + (b - a) * ease(clamp((t - start) / (end - start)));
    if (stage === 0) values[0] = 32 + 62 * ease(clamp(t / .93));
    if (stage === 1) {
      const quarter = Math.min(3, Math.floor(t * 4));
      const phi = quarter * 90 + 45 * ease(clamp((t * 4 - quarter) * 2.6));
      values[1] = phi + 45 * ease(clamp(((t * 4 - quarter) - .61) * 2.6));
    }
    if (stage === 2 && !manual) {
      values[2] = Math.round((mix(.132,.242,0,.49) + mix(0,-.082,.55,.9)) * 1000) / 1000;
    }
    if (stage === 3) values[3] = mix(1.15,.2,.04,.94);
  }
  function tick(now) {
    if (!lastFrame) lastFrame = now;
    const delta = now - lastFrame;
    if (delta >= 1000 / 30 - .5) {
      elapsed += Math.min(120, delta);
      lastFrame = now;
      if (elapsed >= duration) changeStage((stage + 1) % buttons.length);
      else { guide(); paint(); }
    }
    animation = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(animation);
    lastFrame = 0;
    if (visible && playing && !document.hidden) animation = requestAnimationFrame(tick);
    transport();
  }
  function stop() {
    playing = false;
    sync();
  }
  function choose(value) {
    if (playing) stop();
    if (stage === 2) manual = true;
    const [min,max,step] = ranges[stage];
    const snapped = Math.round(value / step) * step;
    values[stage] = Math.max(min, Math.min(max, snapped));
    paint();
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => { stop(); changeStage(i); });
    button.addEventListener('keydown', e => {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4;
      buttons[j].focus({preventScroll: true});
      buttons[j].click();
    });
  });
  play.addEventListener('click', () => { playing = !playing; sync(); paint(); });
  slider.addEventListener('input', () => choose(Number(slider.value)));
  action.addEventListener('click', () => {
    if (stage === 0) choose(32);
    if (stage === 1) choose([45,135,225,315].find(x => x > values[1] + .01) ?? 45);
    if (stage === 2) choose(.16);
    if (stage === 3) choose((diagram.tc(.10) + diagram.tc(values[2])) / 2);
  });

  function move(event) {
    const b = canvas.getBoundingClientRect();
    const x = (event.clientX - b.left) / b.width;
    const y = (event.clientY - b.top) / b.height;
    if (stage === 0) {
      const a = dragging.angle + (x - dragging.x) * 260;
      choose(((a + 540) % 360) - 180);
    } else choose(diagram.pick(stage, x, y));
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    const b = canvas.getBoundingClientRect();
    dragging = {id: event.pointerId, x: (event.clientX - b.left) / b.width, angle: values[0]};
    canvas.setPointerCapture(event.pointerId);
    move(event);
  });
  canvas.addEventListener('pointermove', event => { if (dragging?.id === event.pointerId) move(event); });
  canvas.addEventListener('lostpointercapture', () => { dragging = null; });
  reduced.addEventListener('change', () => {
    if (reduced.matches) { heroOn = false; syncHero(); stop(); paint(); }
  });
  new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  if (diagram) {
    canvas.hidden = parameter.hidden = play.hidden = false;
    still.hidden = true;
    new ResizeObserver(() => {
      if (canvas.clientWidth) { diagram.resize(); paint(); }
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .5;
      sync();
    }, {threshold: [0, .5]}).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    // Give the reader time to adjust the parameter with keyboard controls.
    slider.addEventListener('focus', () => { stop(); paint(); });
  }
  translate();
})();
