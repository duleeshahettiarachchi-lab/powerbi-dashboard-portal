(function () {
  'use strict';
  const photos = window.EVENT_PHOTOS || [];
  const image = document.getElementById('eventPhoto');
  const dots = document.getElementById('eventDots');
  const pause = document.getElementById('pausePhotos');
  const stage = document.getElementById('eventStage');
  const slideIntervalMs = 3000;
  const photoLimit = 20;
  let selected = [], position = 0, timer;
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
      background.style.objectPosition = `${(photo.focusX || .5) * 100}% ${(photo.focusY || .5) * 100}%`;
      const slideshow = document.querySelector('.home-background-slideshow');
      slideshow.style.setProperty('--slideshow-bg', `url("${photo.src}")`);
      slideshow.style.backgroundImage = `url("${photo.src}")`;
      background.alt = 'TPM training program event photo ' + (position + 1) + ' of ' + selected.length;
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
  function shufflePhotos() {
    selected = photos.slice();
    for (let i = selected.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [selected[i], selected[j]] = [selected[j], selected[i]];
    }
    selected = selected.slice(0, photoLimit);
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
  document.getElementById('shufflePhotos').onclick = shufflePhotos;
  pause.onclick = () => { playing = !playing; schedule(); };
  const backgroundPause = document.getElementById('homeBackgroundPause');
  if (backgroundPause) backgroundPause.onclick = () => { playing = !playing; schedule(); backgroundPause.textContent = playing ? 'Pause' : 'Play'; backgroundPause.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow'); };
  const backgroundPrevious = document.getElementById('homeBackgroundPrevious');
  if (backgroundPrevious) backgroundPrevious.onclick = () => { show(position - 1); schedule(); };
  const backgroundNext = document.getElementById('homeBackgroundNext');
  if (backgroundNext) backgroundNext.onclick = () => { show(position + 1); schedule(); };
  const backgroundFullscreen = document.getElementById('homeBackgroundFullscreen');
  if (backgroundFullscreen) backgroundFullscreen.onclick = () => {
    const slideshow = document.querySelector('.home-background-slideshow');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (slideshow.requestFullscreen) slideshow.requestFullscreen();
  };
  stage.onkeydown = event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); show(position + (event.key === 'ArrowLeft' ? -1 : 1)); schedule();
    }
  };
  document.addEventListener('visibilitychange', schedule);
  shufflePhotos();
})();
