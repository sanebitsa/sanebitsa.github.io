'use strict';

const select = (query) => document.querySelector(query);
const root = document.documentElement;
const theme = select('#theme');
const menu = select('#menu');
const nav = select('#nav');

theme.hidden = menu.hidden = false;
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  theme.setAttribute('aria-pressed', next === 'dark');
  try { localStorage.setItem('ah-color', next) } catch { /* Private browsing */ }
});

function toggleNav(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleNav(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) toggleNav(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});

function player(id, title) {
  const video = document.createElement('video');
  video.controls = video.playsInline = true;
  video.setAttribute('aria-label', title + (id === '03' ? ' TopstepX Practice excerpts and recorded offline tests. Silent with on-screen captions.' : ' TopstepX Practice. Silent with on-screen captions.'));
  video.preload = 'none';
  video.poster = 'assets/media/' + id + '-poster.png';
  video.src = 'assets/media/' + id + '.mp4';
  const track = document.createElement('track');
  // The films already have open captions. Keep the extra text track opt-in.
  track.kind = 'captions';
  track.label = 'English';
  track.srclang = 'en';
  track.src = 'assets/media/' + id + '.vtt';
  video.append(track);
  return video;
}

// The three approved silent films share a caption band and transport layout.
function enhanceFilm(video, id) {
  if (!['01', '02', '03'].includes(id) || typeof captions === 'undefined' || !captions[id]) return;
  const deck = video.parentElement;
  const stage = document.createElement('div');
  stage.className = 'film-stage';
  const picture = document.createElement('div');
  picture.className = 'picture';
  const strip = document.createElement('p');
  strip.className = 'mobile-caption';
  const bar = document.createElement('div');
  bar.className = 'transport';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Film controls');
  bar.innerHTML = `
    <button type="button" class="toggle" aria-label="Play">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path class="start" d="M6 4.5q0-2 2-1l12 7.4q1.8 1 0 2.2L8 20.5q-2 1-2-1Z"/>
        <path class="pause" d="M5 4h5v16H5zm9 0h5v16h-5z"/>
      </svg>
    </button>
    <span class="elapsed" aria-hidden="true"></span>
    <input type="range" min="0" max="60" value="0" step="0.1" aria-label="Seek in film">
    <span class="duration" aria-hidden="true"></span>
    <select aria-label="Playback speed" title="Playback speed">
      <option value="0.5">0.5×</option><option value="1" selected>1×</option>
      <option value="1.5">1.5×</option><option value="2">2×</option>
    </select>
    <button type="button" class="expand" aria-label="Enter full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
        <path class="open" d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>
        <path class="exit" d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>
      </svg>
    </button>`;
  const toggle = bar.querySelector('.toggle');
  const range = bar.querySelector('input');
  const elapsed = bar.querySelector('.elapsed');
  const duration = bar.querySelector('.duration');
  const speed = bar.querySelector('select');
  const expand = bar.querySelector('.expand');
  const script = captions[id];
  const end = script[script.length - 1][1];
  const timestamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function update() {
    const time = video.currentTime;
    const length = Number.isFinite(video.duration) ? video.duration : end;
    range.max = length;
    range.value = time;
    range.setAttribute('aria-valuetext', timestamp(time) + ' of ' + timestamp(length));
    elapsed.textContent = timestamp(time);
    duration.textContent = timestamp(length);
    const cue = script.find(([start, until]) => time >= start && time < until);
    const words = cue ? cue[2] : (video.ended ? script[script.length - 1][2] : '');
    if (words !== strip.textContent) strip.textContent = words;
    toggle.classList.toggle('playing', !video.paused);
    toggle.title = video.ended ? 'Replay' : (video.paused ? 'Play' : 'Pause');
    toggle.setAttribute('aria-label', toggle.title);
  }
  function playPause() {
    if (video.paused) video.play().catch(() => update());
    else video.pause();
  }
  toggle.addEventListener('click', playPause);
  video.addEventListener('click', () => { if (!video.controls) playPause() });
  range.addEventListener('input', () => {
    video.currentTime = Number(range.value);
    update();
  });
  speed.addEventListener('change', () => { video.playbackRate = Number(speed.value) });
  bar.addEventListener('keydown', event => {
    if (event.target === speed || event.metaKey || event.ctrlKey || event.altKey) return;
    if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const delta = (event.shiftKey ? 1 : 5) * (event.key === 'ArrowLeft' ? -1 : 1);
      video.currentTime = Math.max(0, Math.min(Number(range.max), video.currentTime + delta));
      update();
    } else if (event.code === 'Space' && event.target === range) {
      event.preventDefault();
      playPause();
    }
  });
  if (document.fullscreenEnabled && deck.requestFullscreen) {
    expand.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === deck) await document.exitFullscreen();
        else await deck.requestFullscreen();
      } catch { expand.hidden = true }
    });
    deck.onfullscreenchange = () => {
      const full = document.fullscreenElement === deck;
      expand.title = full ? 'Exit full screen' : 'Enter full screen';
      expand.setAttribute('aria-label', expand.title);
    };
    expand.title = 'Enter full screen';
  } else expand.hidden = true;

  for (const type of ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended', 'seeked']) {
    video.addEventListener(type, update);
  }
  // Let the browser render selected tracks and expose its caption preferences.
  const native = document.createElement('button');
  native.type = 'button';
  native.className = 'native-switch';
  native.textContent = 'CC';
  native.title = 'Browser controls and captions';
  native.setAttribute('aria-label', native.title);
  function setNative(enabled) {
    video.controls = enabled;
    deck.classList.toggle('native-mode', enabled);
    native.setAttribute('aria-pressed', String(enabled));
  }
  native.addEventListener('click', () => {
    const enable = !video.controls;
    setNative(enable);
    const english = video.textTracks[0];
    if (english) english.mode = enable ? 'showing' : 'disabled';
  });
  function followPreference() {
    const showing = Array.from(video.textTracks).find(track => track.mode === 'showing');
    if (showing) setNative(true);
    deck.classList.toggle('has-cues', Boolean(showing?.cues?.length));
  }
  video.textTracks.addEventListener('change', followPreference);
  video.querySelector('track')?.addEventListener('load', followPreference);
  bar.insertBefore(native, expand);
  video.addEventListener('error', () => {
    const msg = document.createElement('p');
    msg.className = 'unavailable';
    msg.textContent = 'The video couldn’t load. The case study and transcript are still available.';
    bar.replaceWith(msg);
  }, {once:true});
  stage.append(picture, strip);
  deck.append(stage, bar);
  picture.append(video);
  deck.classList.add('enhanced');
  setNative(false);
  followPreference();
  update();
}

const viewer = select('#viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const screen = select('#screen');
  document.querySelectorAll('[data-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = link.dataset.film;
      const title = select(`.study .cover[data-film="${id}"]`).closest('.study').querySelector('h3').innerText;
      const number = document.createElement('span');
      number.className = 'case-index';
      number.textContent = 'Case ' + id;
      select('#viewer-title').replaceChildren(number, id === '01' ? 'When is a position really closed?' : title);
      select('#read').href = id === '03' ? '#replay' : link.href.split('#')[0];
      select('.viewer-foot span').textContent = id === '03' ? 'TopstepX Practice and offline tests · Captioned' : 'TopstepX Practice · Captioned';
      const video = player(id, title);
      screen.replaceChildren(video);
      enhanceFilm(video, id);
      select('#film video')?.pause();
      viewer.showModal();
      video.play().catch(() => { /* Playback can be started with the play button. */ });
    });
  });
  select('#read').addEventListener('click', () => viewer.close());
  select('#dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    screen.querySelector('video')?.pause();
    screen.replaceChildren();
    screen.classList.remove('enhanced', 'native-mode', 'has-cues');
    screen.onfullscreenchange = null;
  });
  window.addEventListener('pagehide', () => { if (viewer.open) viewer.close() });
}

const film = select('#film video');
if (film) {
  enhanceFilm(film, film.getAttribute('src').split('/').pop().split('.')[0]);
  const chapters = Array.from(document.querySelectorAll('.chapters [data-time]'));
  function showTime() {
    const current = chapters.filter(link => Number(link.dataset.time) <= film.currentTime).pop();
    chapters.forEach(link => {
      if (link === current) link.setAttribute('aria-current', 'time');
      else link.removeAttribute('aria-current');
    });
  }
  film.addEventListener('timeupdate', showTime);
  showTime();
  document.querySelectorAll('[data-time]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      film.currentTime = Number(link.dataset.time);
      showTime();
      film.play().catch(() => {});
      if (link.closest('details') || matchMedia('(max-width: 760px)').matches) {
        const container = film.closest('.player');
        (film.controls ? film : container.querySelector('.toggle') || film).focus({preventScroll:true});
        container.scrollIntoView({block:'center'});
      }
    });
  });
}
