(() => {
  const root = document.documentElement;
  const slots = document.querySelector('.hw-slot');
  const plot = document.getElementById('scan-plot');
  const parameter = document.getElementById('scan-slot');
  const plane = document.getElementById('scan-plane');
  const ratio = document.getElementById('scan-ratio');
  const selectedTrace = document.getElementById('selected-trace');
  const comparisonTrace = document.getElementById('comparison-trace');
  const download = document.getElementById('scan-download');
  const photos = Array.from(document.querySelectorAll('img[data-en-alt]'), element => ({
    element,
    chinese: element.alt,
    english: element.dataset.enAlt
  }));
  const labels = Array.from(document.querySelectorAll('[data-en]'), element => ({
    element,
    chinese: element.textContent,
    english: element.dataset.en
  }));

  const loop = document.getElementById('animated-loop');
  const motion = document.getElementById('loop-motion');
  const optics = document.getElementById('aeris-optics');
  const angle = document.getElementById('geometry-angle');
  const readout = document.getElementById('geometry-readout');
  const peaks = loop.querySelectorAll('[data-reflection]');
  const mediaTime = value => (value - 25) / 2.5;
  let animation;
  let requestedAngle = Number(angle.value);
  let started = false;

  function setAngle(value) {
    angle.value = value;
    const current = Number(angle.value);
    const degrees = current.toFixed(2) + '°';
    angle.setAttribute('aria-valuetext', degrees);
    readout.value = degrees;
    loop.style.setProperty('--cursor', (current - 25) * 4 + '%');
    loop.dataset.scan = current < 40 ? 'first' : 'second';
    for (const peak of peaks) {
      peak.setAttribute('aria-pressed', String(current === Number(peak.dataset.reflection)));
    }
  }

  function seek(value) {
    optics.pause();
    started = true;
    requestedAngle = value;
    setAngle(value);
    if (optics.readyState > 0) optics.currentTime = mediaTime(value);
    else {
      optics.preload = 'auto';
      if (optics.networkState !== optics.NETWORK_LOADING) optics.load();
    }
  }

  function followScan() {
    if (optics.paused) return;
    setAngle(Math.min(50, 25 + optics.currentTime * 2.5));
    animation = requestAnimationFrame(followScan);
  }

  function updateMotion() {
    const playing = !optics.paused;
    const english = root.lang === 'en';
    loop.dataset.playing = String(playing);
    motion.textContent = playing ? (english ? 'Pause' : '暂停扫描')
      : (Number(angle.value) >= 50 ? (english ? 'Replay' : '重新播放') : (english ? 'Play scan' : '播放扫描'));
  }

  optics.addEventListener('loadedmetadata', () => {
    if (optics.paused) optics.currentTime = mediaTime(requestedAngle);
  });
  optics.addEventListener('playing', () => {
    cancelAnimationFrame(animation);
    followScan();
    updateMotion();
  });
  optics.addEventListener('pause', () => {
    cancelAnimationFrame(animation);
    if (optics.ended) setAngle(50);
    updateMotion();
  });
  optics.addEventListener('error', () => {
    motion.hidden = true;
    angle.disabled = true;
    peaks.forEach(peak => peak.disabled = true);
    setAngle(31.8);
  });
  angle.disabled = motion.hidden = false;
  for (const peak of peaks) {
    peak.disabled = false;
    peak.addEventListener('click', () => {
      seek(Number(peak.dataset.reflection));
      updateMotion();
    });
  }
  angle.addEventListener('input', () => {
    seek(Number(angle.value));
    updateMotion();
  });
  motion.addEventListener('click', () => {
    if (!optics.paused) return optics.pause();
    if (!started || Number(angle.value) >= 50) seek(25);
    optics.play().catch(updateMotion);
  });
  setAngle(requestedAngle);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      optics.pause();
    } else if (!navigator.connection?.saveData && optics.preload === 'none') {
      optics.preload = 'auto';
    }
  }).observe(optics);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) optics.pause();
  });
  document.querySelector('.field-player').addEventListener('play', () => optics.pause(), true);

  const scans = {
    1: { plane: '(100)', ratio: '2.18', comparison: 2 },
    2: { plane: '(110)', ratio: '1.34', comparison: 1 }
  };

  function showScan() {
    const slot = slots.querySelector('input:checked').value;
    const scan = scans[slot];
    const english = root.lang === 'en';
    const slotLabel = id => english ? `Slot ${id}` : `${id} 号仓`;
    const path = `assets/hardware/orientation-slot-${slot}`;
    parameter.textContent = slot;
    plane.textContent = scan.plane;
    ratio.textContent = scan.ratio;
    selectedTrace.textContent = slotLabel(slot);
    comparisonTrace.textContent = slotLabel(scan.comparison);
    plot.src = `${path}.svg`;
    plot.alt = english
      ? `NaCl diffraction patterns on a common scale. Slot ${slot} is solid and slot ${scan.comparison} is dashed.`
      : `NaCl 衍射图谱叠加。实线为 ${slot} 号仓，虚线为 ${scan.comparison} 号仓。`;
    download.href = `${path}.csv`;
    download.textContent = english ? `Download slot ${slot} (CSV)` : `下载 ${slot} 号仓数据（CSV）`;
  }

  function translate() {
    const english = root.lang === 'en';
    for (const label of labels) {
      label.element.textContent = english ? label.english : label.chinese;
    }
    for (const photo of photos) {
      photo.element.alt = english ? photo.english : photo.chinese;
    }
    document.title = english ? 'Aeris benchtop X-ray diffractometer · GanJiang' : 'Aeris 台式 X 射线衍射仪 · 干将硬件联控';
    document.querySelector('meta[property="og:title"]').content = document.title;
    const description = english
      ? 'See how GanJiang and GJ-Opt control an Aeris diffractometer, with support from HKUST(GZ) MCPF and the Guangzhou Municipal Key Laboratory of Materials Informatics.'
      : '在港科大（广州）MCPF 与广州市材料信息学重点实验室的合作支持下，干将与 GJ-Opt 已接入 Aeris 衍射仪。查看实验现场与闭环采样流程。';
    document.querySelectorAll('meta[name="description"], meta[property="og:description"]').forEach(meta => {
      meta.content = description;
    });
    updateMotion();
    showScan();
  }

  const model = document.getElementById('simulator');
  function openLinkedModel() {
    if (location.hash === '#simulator') model.open = true;
  }
  window.addEventListener('hashchange', openLinkedModel);
  openLinkedModel();
  slots.hidden = false;
  slots.addEventListener('change', showScan);
  window.addEventListener('pageshow', showScan);
  new MutationObserver(translate).observe(root, { attributes: true, attributeFilter: ['lang'] });
  translate();
})();
