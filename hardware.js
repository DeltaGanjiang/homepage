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
  const photo = document.querySelector('.hw-deploy-lead img');
  const chineseAlt = photo.alt;
  const labels = Array.from(document.querySelectorAll('[data-en]'), element => ({
    element,
    chinese: element.textContent,
    english: element.dataset.en
  }));

  const loop = document.getElementById('animated-loop');
  const motion = document.getElementById('loop-motion');
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;

  function updateMotion() {
    loop.dataset.playing = String(playing && visible);
    motion.textContent = root.lang === 'en'
      ? (playing ? 'Pause animation' : 'Play animation')
      : (playing ? '暂停动画' : '播放动画');
  }
  const film = document.getElementById('loop-film');
  if (!playing) {
    film.autoplay = false;
    film.pause();
  }
  motion.hidden = false;
  motion.addEventListener('click', () => {
    playing = !playing;
    updateMotion();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateMotion();
  }).observe(loop);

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
    photo.alt = english ? photo.dataset.enAlt : chineseAlt;
    document.title = english ? 'XRD instrument control · GanJiang and GJ-Opt' : 'XRD 软硬件协同 · 干将与 GJ-Opt';
    document.querySelector('meta[property="og:title"]').content = document.title;
    const description = document.querySelector('.hw-lead').textContent;
    document.querySelectorAll('meta[name="description"], meta[property="og:description"]').forEach(meta => {
      meta.content = description;
    });
    updateMotion();
    showScan();
  }

  slots.hidden = false;
  slots.addEventListener('change', showScan);
  window.addEventListener('pageshow', showScan);
  new MutationObserver(translate).observe(root, { attributes: true, attributeFilter: ['lang'] });
  translate();
})();
