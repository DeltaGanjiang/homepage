(() => {
  const dialog = document.querySelector('.field-player');
  const preview = document.querySelector('.field-preview');
  if (typeof dialog?.showModal !== 'function' || !preview) return;

  const video = dialog.querySelector('video');
  const captions = dialog.querySelector('.field-captions select');
  const cue = dialog.querySelector('.field-cue');
  const toggle = document.querySelector('.field-preview-toggle');
  const voice = document.querySelector('.field-preview-voice');
  const map = document.querySelector('.field-map');
  const mapToggle = document.querySelector('.field-map-toggle');
  const mapHint = document.querySelector('.field-map-guide');
  const previewLabel = document.getElementById('field-preview-title');
  const enlarge = document.querySelector('.field-enlarge');
  const chapters = Array.from(dialog.querySelectorAll('[data-start]'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let resume = !motion.matches && !navigator.connection?.saveData;

  function updateControls() {
    const english = document.documentElement.lang === 'en';
    const replay = english ? 'Replay' : '重新播放';
    const play = english ? 'Play' : '播放预览';
    const pause = english ? 'Pause' : '暂停预览';
    toggle.textContent = preview.ended ? replay : preview.paused ? play : pause;
    mapToggle.querySelector('span').textContent = map.hidden
      ? (english ? 'Explore Aeris' : '仪器导览')
      : (english ? 'Back to film' : '返回短片');
    toggle.dataset.playing = String(!preview.paused);
    voice.querySelector('span').textContent = preview.muted || preview.ended
      ? (english ? 'Hear narration' : '开启解说')
      : (english ? 'Mute' : '静音');
    voice.dataset.muted = String(preview.muted || preview.ended);
  }

  function showMap(open) {
    if (open) {
      resume = false;
      preview.pause();
    }
    map.hidden = mapHint.hidden = !open;
    previewLabel.hidden = voice.hidden = enlarge.hidden = open;
    mapToggle.setAttribute('aria-expanded', String(open));
    updateControls();
  }

  function startPreview() {
    if (!map.hidden) showMap(false);
    if (preview.ended) preview.currentTime = 0;
    preview.play().catch(updateControls);
  }

  preview.controls = false;
  mapToggle.hidden = voice.hidden = toggle.hidden = false;
  mapToggle.addEventListener('click', () => {
    const opening = map.hidden;
    showMap(opening);
    if (opening && mapToggle.matches(':focus-visible')) map.querySelector('button').focus({preventScroll: true});
    if (!opening && preview.ended) preview.currentTime = 0;
  });
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      showMap(false);
      mapToggle.focus({preventScroll: true});
    }
  });
  preview.addEventListener('ended', () => showMap(true));
  toggle.addEventListener('click', () => {
    resume = false;
    if (preview.paused) startPreview();
    else preview.pause();
  });
  voice.addEventListener('click', () => {
    resume = false;
    preview.muted = preview.ended ? false : !preview.muted;
    if (!preview.muted) {
      if (preview.currentTime > 1) preview.currentTime = 0;
      startPreview();
    }
  });
  for (const event of ['play', 'pause', 'ended', 'volumechange']) {
    preview.addEventListener(event, updateControls);
  }
  new MutationObserver(updateControls).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  updateControls();

  function syncPreview() {
    if (!visible || document.hidden || dialog.open || !map.hidden) {
      if (!preview.paused) {
        // Never restart spoken audio on a scroll or after dismissing the full film.
        resume = preview.muted && !motion.matches && !navigator.connection?.saveData;
        preview.pause();
      }
    } else if (resume && !preview.ended) {
      resume = false;
      startPreview();
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45;
    syncPreview();
  }, {threshold: [0, .45]}).observe(preview);
  document.addEventListener('visibilitychange', syncPreview);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      resume = false;
      if (preview.muted) preview.pause();
    }
  });

  function showChapter() {
    const active = chapters.filter(button => Number(button.dataset.start) <= video.currentTime).pop();
    for (const button of chapters) {
      if (button === active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  }

  function playFrom(seconds) {
    video.currentTime = seconds;
    video.play().catch(() => {
      // The native play button stays available when the browser needs a second gesture.
    });
    showChapter();
  }

  for (const opener of document.querySelectorAll('[data-field-open]')) {
    opener.hidden = false;
    opener.addEventListener('click', event => {
      if (opener.tagName === 'A' && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event.preventDefault();
      dialog.showModal();
      syncPreview();
      playFrom(Number(opener.dataset.offset || 0));
    });
  }
  // Place inline subtitles below the frame so the detector labels stay visible.
  // Native fullscreen and picture-in-picture still need the original video track.
  const tracks = Array.from(video.textTracks);
  function updateCue() {
    const track = tracks.find(t => t.mode === 'hidden');
    cue.textContent = track?.activeCues?.[0]?.text || '';
  }
  function applyCaptions() {
    const native = document.fullscreenElement === video || video.webkitDisplayingFullscreen ||
      document.pictureInPictureElement === video || video.webkitPresentationMode === 'picture-in-picture';
    for (const track of tracks) {
      const mode = track.language !== captions.value ? 'disabled' : native ? 'showing' : 'hidden';
      if (track.mode !== mode) track.mode = mode;
    }
    cue.hidden = !!native || captions.value === 'off';
    cue.lang = captions.value === 'zh' ? 'zh-CN' : captions.value;
    dialog.toggleAttribute('data-captions', !cue.hidden);
    updateCue();
  }
  for (const track of tracks) track.addEventListener('cuechange', updateCue);
  captions.addEventListener('change', applyCaptions);
  video.textTracks.addEventListener('change', () => {
    const active = tracks.find(t => t.mode === 'showing') || tracks.find(t => t.mode === 'hidden');
    if (captions.value !== (active?.language || 'off') || active?.mode === 'showing') {
      captions.value = active?.language || 'off';
      applyCaptions();
    }
  });
  document.addEventListener('fullscreenchange', applyCaptions);
  for (const event of ['webkitbeginfullscreen', 'webkitendfullscreen', 'enterpictureinpicture', 'leavepictureinpicture']) {
    video.addEventListener(event, applyCaptions);
  }
  for (const button of chapters) {
    button.addEventListener('click', () => playFrom(Number(button.dataset.start)));
  }
  video.addEventListener('timeupdate', showChapter);
  dialog.addEventListener('close', () => {
    video.pause();
    syncPreview();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
