(function () {
  'use strict';
  const photos = window.EVENT_PHOTOS || [];
  const image = document.getElementById('eventPhoto');
  const dots = document.getElementById('eventDots');
  const pause = document.getElementById('pausePhotos');
  const stage = document.getElementById('eventStage');
  const slideIntervalMs = 3000;
  const homeOrder = [
    'tpm-001', 'events-004', 'tpm-004', 'tpm-002', 'events-001',
    'tpm-011', 'tpm-141', 'tpm-131', 'tpm-199', 'tpm-059',
    'events-099', 'tpm-195', 'tpm-138', 'tpm-071', 'tpm-036',
    'tpm-133', 'tpm-082', 'tpm-154', 'tpm-060', 'tpm-081'
  ];
  const bySource = new Map(photos.map(photo => [photo.src, photo]));
  // Keep the presenters above the title in these portrait shots.
  const presenterFocus = new Map([
    ['assets/events/tpm-141.jpg', .41],
    ['assets/events/tpm-138.jpg', .40],
    ['assets/events/tpm-154.jpg', .33]
  ]);
  const homePhotos = homeOrder.map(id => bySource.get('assets/events/' + id + '.jpg')).filter(Boolean);
  let selected = homePhotos, position = 0, homePosition = 0, timer;
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function schedule() {
    clearInterval(timer);
    pause.textContent = playing ? 'Pause' : 'Play';
    pause.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    const backgroundPause = document.getElementById('homeBackgroundPause');
    if (backgroundPause) {
      backgroundPause.textContent = playing ? 'Pause' : 'Play';
      backgroundPause.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    }
    if (playing && !document.hidden && selected.length > 1) timer = setInterval(() => show(position + 1), slideIntervalMs);
  }
  function show(next) {
    if (!selected.length) return;
    position = (next + selected.length) % selected.length;
    const photo = selected[position];
    const background = document.getElementById('homeBackgroundPhoto');
    if (background) {
      background.src = photo.src;
      const slideshow = document.querySelector('.home-background-slideshow');
      const focusY = selected === homePhotos ? presenterFocus.get(photo.src) : undefined;
      slideshow.classList.toggle('show-presenters', focusY !== undefined);
      background.style.objectPosition = `${(photo.focusX || .5) * 100}% ${(focusY ?? photo.focusY ?? .5) * 100}%`;
      slideshow.style.setProperty('--slideshow-bg', `url("${photo.src}")`);
      slideshow.style.backgroundImage = `url("${photo.src}")`;
      background.alt = photo.collection + ' — event photo ' + (position + 1) + ' of ' + selected.length;
      document.getElementById('homeBackgroundPosition').textContent = (position + 1) + ' / ' + selected.length;
    }
    document.getElementById('photoError').hidden = true;
    image.alt = photo.collection + ' — event photo ' + (position + 1) + ' of ' + selected.length;
    image.src = photo.src;
    document.getElementById('eventCollection').textContent = photo.collection;
    document.getElementById('eventPosition').textContent = (position + 1) + ' / ' + selected.length;
    Array.from(dots.children).forEach((dot, i) => dot.setAttribute('aria-current', String(i === position)));
    const preload = new Image();
    preload.src = selected[(position + 1) % selected.length].src;
  }
  function loadPhotos() {
    dots.replaceChildren();
    selected.forEach((photo, i) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
      dot.onclick = () => { show(i); schedule(); };
      dots.appendChild(dot);
    });
    document.getElementById('photoCount').textContent = selected.length + ' photos';
    show(0); schedule();
  }
  image.onerror = () => { document.getElementById('photoError').hidden = false; };
  document.getElementById('previousPhoto').onclick = () => { show(position - 1); schedule(); };
  document.getElementById('nextPhoto').onclick = () => { show(position + 1); schedule(); };
  document.getElementById('shufflePhotos').onclick = loadPhotos;
  pause.onclick = () => { playing = !playing; schedule(); };
  const backgroundPause = document.getElementById('homeBackgroundPause');
  if (backgroundPause) backgroundPause.onclick = () => { playing = !playing; schedule(); backgroundPause.textContent = playing ? 'Pause' : 'Play'; backgroundPause.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow'); };
  const backgroundPrevious = document.getElementById('homeBackgroundPrevious');
  if (backgroundPrevious) backgroundPrevious.onclick = () => { show(position - 1); schedule(); };
  const backgroundNext = document.getElementById('homeBackgroundNext');
  if (backgroundNext) backgroundNext.onclick = () => { show(position + 1); schedule(); };
  const backgroundFullscreen = document.getElementById('homeBackgroundFullscreen');
  const slideshow = document.querySelector('.home-background-slideshow');
  if (backgroundFullscreen) backgroundFullscreen.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (slideshow.requestFullscreen) slideshow.requestFullscreen();
  };
  if (backgroundFullscreen) slideshow.addEventListener('fullscreenchange', () => {
    const fullscreen = document.fullscreenElement === slideshow;
    if (fullscreen) homePosition = position;
    selected = fullscreen ? photos : homePhotos;
    backgroundFullscreen.textContent = fullscreen ? 'Exit full screen' : 'Full screen';
    show(fullscreen ? 0 : homePosition);
    schedule();
  });
  stage.onkeydown = event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(position + (event.key === 'ArrowLeft' ? -1 : 1)); schedule();
    }
  };
  document.addEventListener('visibilitychange', schedule);
  loadPhotos();
})();
