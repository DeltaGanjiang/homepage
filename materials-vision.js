/* A single film morphs between four theoretical views of cuprate superconductivity. */
(() => {
  const section = document.getElementById('vision');
  if (!section) return;

  const map = section.querySelector('.vision-map');
  const buttons = [...map.querySelectorAll('[data-vision-select]')];
  const stageNames = buttons.map(button => button.dataset.visionSelect);
  const film = map.querySelector('[data-vision-film]');
  const still = map.querySelector('[data-vision-still]');
  const play = map.querySelector('[data-vision-play]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let playing = !motion.matches;
  let visible = false;
  let pendingSeek = null;
  let failed = false;
  let destination = null;
  let frame = 0;
  let attempt = 0;

  const copy = {
    zh: {
      title: '从理解物质<br><em>到创造下一代材料</em>',
      intro: '曹斌博士正在搭建物演 AI，让表征、预测、设计与实验相互反馈。干将承担其中的表征任务。',
      projectLink: '了解表征智能体干将', projectKicker: '物演 AI 的表征智能体 · GanJiang',
      heroCaption: '从理解结构，走向下一次科学发现。',
      visionLink: '探索物演AI理念', leadRole: '项目负责人', leadName: '曹斌', leadOrg: '诺亚方舟伦敦研究院', leadProfile: '个人主页',
      mapPrefix: '材料发现的', mapSubject: '科学智能闭环',
      characterize: '表征 · 干将', predict: '预测', design: '设计', experiment: '实验',
      frontierTitle: '面向更远的科学前沿', frontierModels: '多模态科学模型',
      frontierPhysics: '物理约束与不确定性', frontierDesign: '主动学习与逆向设计',
      frontierLabs: '自主实验室网络', collaborate: '共同探索材料发现的未来',
      pause: '暂停演示', resume: '播放闭环',
      mapIntro: "从铜氧面出发，哪些关于超导的判断可以用实验检验？",
      characterizeNote: "辨认轨道取向",
      predictNote: "推演能隙节点",
      designNote: "选择两组掺杂条件",
      experimentNote: "对照电阻与磁化率",
      explanations: [
        ["表征铜氧面的轨道取向", "干将承担表征环节。图中四个瓣沿铜氧键展开，青色与铜色表示轨道波函数相反的相位。这种对称性为后续的配对模型提供结构参照。"],
        ["预测能隙在哪些方向消失", "以 d 波配对为假设，能隙沿费米轮廓改变符号。青色和铜色曲面与零能隙平面的四个交点，是模型预言的节点。"],
        ["在相图上选出 A、B 两组", "横轴 p 是空穴掺杂量，纵轴 T 是温度。A 位于欠掺杂一侧，B 接近拱顶。这个简化相图预期 B 的超导转变温度更高。"],
        ["用两种信号检验预测", "上图是电阻 R，下图是磁化率 χ。从右向左降温，B 先出现电阻下降和抗磁响应，再轮到 A。真实测量可用来检验这一排序。"]
      ],
      captions: ["铜 3d 轨道 · 角分布示意", "d 波能隙 · 动量空间示意", "温度–掺杂相图 · 理论示意", "电阻与磁化率 · 预期响应"]
    },
    en: {
      title: 'Understand matter<br><em>Create the next generation of materials</em>',
      intro: 'Dr. Bin Cao is building PhyEvo AI to connect characterization, prediction, design and experiment. GanJiang handles materials characterization within this framework.',
      projectLink: 'Meet the GanJiang characterization agent', projectKicker: 'PhyEvo AI characterization · GanJiang',
      heroCaption: 'From structural insight to the next scientific discovery.',
      visionLink: 'The PhyEvo AI vision', leadRole: 'Project lead', leadName: 'Bin Cao', leadOrg: 'Noah’s Ark Lab, London', leadProfile: 'Personal website',
      mapPrefix: 'Materials discovery', mapSubject: 'in a closed loop',
      characterize: 'Characterize', predict: 'Predict', design: 'Design', experiment: 'Experiment',
      frontierTitle: 'Research frontiers', frontierModels: 'Multimodal scientific models',
      frontierPhysics: 'Physics and uncertainty', frontierDesign: 'Active learning and inverse design',
      frontierLabs: 'Networks of autonomous labs', collaborate: 'Explore materials discovery with us',
      pause: 'Pause animation', resume: 'Play the loop',
      mapIntro: "Which predictions about superconductivity can be tested, starting from the copper–oxygen plane?",
      characterizeNote: "Identify orbital orientation",
      predictNote: "Predict gap nodes",
      designNote: "Select two doping levels",
      experimentNote: "Compare resistance and susceptibility",
      explanations: [
        ["Resolve the orbital orientation", "GanJiang handles characterization. The four lobes follow the Cu–O bonds. Teal and copper indicate opposite phases of the orbital wavefunction. Its symmetry gives the pairing model a structural reference."],
        ["Predict where the gap vanishes", "Assume a d-wave pairing state. The gap changes sign around the Fermi contour. The four points where the teal and copper surfaces meet the zero-gap plane are the predicted nodes."],
        ["Select two doping levels", "The axes are hole concentration p and temperature T. A lies on the underdoped side. B is near the dome maximum. This schematic predicts a higher transition temperature for B."],
        ["Test with two independent signals", "Resistance R is plotted above magnetic susceptibility χ. Cool from right to left. B shows a resistive drop and a diamagnetic response before A. Measurements can test this ordering."]
      ],
      captions: ["Copper 3d orbital · Angular structure", "d-wave gap · Momentum space", "Temperature–doping phase diagram", "Resistance and susceptibility · Expected response"]
    }
  };

  function render() {
    const text = copy[document.documentElement.lang === 'en' ? 'en' : 'zh'];
    const [stageHeading, stageBody] = text.explanations[selected];
    const values = { ...text, stageHeading, stageBody, artCaption: text.captions[selected] };
    for (const node of document.querySelectorAll('[data-vision-copy]')) {
      const key = node.dataset.visionCopy;
      if (key === 'title') {
        if (node.innerHTML !== values.title) node.innerHTML = values.title;
      } else if (node.textContent !== values[key]) {
        node.textContent = values[key];
      }
    }
    map.dataset.visionStage = stageNames[selected];
    buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selected)));
    const label = playing ? text.pause : text.resume;
    play.setAttribute('aria-label', label);
    play.title = label;
    play.dataset.playing = String(playing);
    play.hidden = failed;
    map.querySelector('.vision-live').setAttribute('aria-live', playing ? 'off' : 'polite');
  }

  function showStill() {
    map.classList.remove('has-film');
    still.src = 'assets/images/vision/loop-' + stageNames[selected] + '.webp';
  }

  function updateFrame() {
    if (!Number.isFinite(film.duration) || film.seeking || pendingSeek !== null || film.readyState < 2) return;
    const now = film.currentTime;
    if (destination) {
      const advanced = (now - destination.last + film.duration) % film.duration;
      destination.remaining -= advanced;
      destination.last = now;
      if (destination.remaining <= .025) {
        destination = null;
        film.playbackRate = 1;
        playing = false;
        film.pause();
        render();
      }
    }
    const phase = now / film.duration * stageNames.length;
    const index = Math.min(Math.floor(phase), stageNames.length - 1);
    if (index !== selected) {
      selected = index;
      render();
    }
    setProgress(phase);
    map.classList.add('has-film');
  }

  function setProgress(phase) {
    map.style.setProperty('--loop-progress', String(phase / stageNames.length));
  }

  function tick() {
    updateFrame();
    if (!film.paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function seekToSelection() {
    if (pendingSeek === null || !Number.isFinite(film.duration)) return;
    film.currentTime = (pendingSeek + .48) * film.duration / stageNames.length;
    pendingSeek = null;
  }

  function stopAtStill(index) {
    selected = index;
    destination = null;
    playing = false;
    film.playbackRate = 1;
    film.pause();
    pendingSeek = index;
    showStill();
    setProgress(index + .48);
    render();
  }

  function syncPlayback() {
    const currentAttempt = ++attempt;
    if (!playing || !visible || document.hidden || failed) {
      film.pause();
      return;
    }
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    seekToSelection();
    film.play().catch(() => {
      if (currentAttempt !== attempt || failed) return;
      stopAtStill(destination?.index ?? selected);
    });
  }

  film.addEventListener('loadedmetadata', seekToSelection);
  film.addEventListener('playing', () => { cancelAnimationFrame(frame); tick(); });
  film.addEventListener('pause', () => cancelAnimationFrame(frame));
  film.addEventListener('error', () => {
    failed = true;
    stopAtStill(destination?.index ?? selected);
  });
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    ++attempt;
    if (motion.matches || failed || !visible || !Number.isFinite(film.duration) || !map.classList.contains('has-film')) {
      stopAtStill(index);
      return;
    }
    if (index === selected) {
      destination = null;
      film.playbackRate = 1;
      playing = false;
      syncPlayback();
      render();
      return;
    }
    // Travel through the same encoded transitions when a viewer chooses a chapter.
    const target = (index + .34) * film.duration / stageNames.length;
    const remaining = (target - film.currentTime + film.duration) % film.duration;
    destination = { index, remaining, last: film.currentTime };
    film.playbackRate = Math.min(6, Math.max(1, remaining / 2.4));
    playing = true;
    render();
    syncPlayback();
  }));
  play.addEventListener('click', () => {
    destination = null;
    film.playbackRate = 1;
    playing = !playing;
    render();
    syncPlayback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(map);
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', () => {
    if (motion.matches && destination) stopAtStill(destination.index);
    playing = !motion.matches;
    syncPlayback();
    render();
  });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
