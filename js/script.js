/**
 * Aura Music Player
 * Vanilla JS music player with playlist, shuffle, repeat, and persistence.
 */

// ---- Playlist Data ----
const PLAYLIST = [
  {
    id: 1,
    title: 'Midnight Dreams',
    artist: 'Luna Eclipse',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://picsum.photos/seed/midnight/400/400',
    duration: null,
  },
  {
    id: 2,
    title: 'Neon Horizon',
    artist: 'Synthwave Collective',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://picsum.photos/seed/neon/400/400',
    duration: null,
  },
  {
    id: 3,
    title: 'Golden Hour',
    artist: 'Amber Rivers',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://picsum.photos/seed/golden/400/400',
    duration: null,
  },
  {
    id: 4,
    title: 'Electric Pulse',
    artist: 'Voltage',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    cover: 'https://picsum.photos/seed/pulse/400/400',
    duration: null,
  },
  {
    id: 5,
    title: 'Starlight Serenade',
    artist: 'Celeste Nova',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    cover: 'https://picsum.photos/seed/starlight/400/400',
    duration: null,
  },
  {
    id: 6,
    title: 'Ocean Breeze',
    artist: 'Coastal Waves',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    cover: 'https://picsum.photos/seed/ocean/400/400',
    duration: null,
  },
];

// ---- Storage Keys ----
const STORAGE_KEYS = {
  lastSong: 'aura_lastSongIndex',
  volume: 'aura_volume',
  autoplay: 'aura_autoplay',
};

// ---- Repeat Modes ----
const REPEAT = {
  NONE: 'none',
  ALL: 'all',
  ONE: 'one',
};

// ---- DOM Elements ----
const audio = document.getElementById('audio');
const albumCover = document.getElementById('albumCover');
const songTitle = document.getElementById('songTitle');
const artistName = document.getElementById('artistName');
const currentTimeEl = document.getElementById('currentTime');
const totalDurationEl = document.getElementById('totalDuration');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const repeatOneBadge = document.getElementById('repeatOneBadge');
const volumeSlider = document.getElementById('volumeSlider');
const muteBtn = document.getElementById('muteBtn');
const volumeHighIcon = document.getElementById('volumeHighIcon');
const volumeMuteIcon = document.getElementById('volumeMuteIcon');
const autoplayToggle = document.getElementById('autoplayToggle');
const playlistEl = document.getElementById('playlist');
const playlistCount = document.getElementById('playlistCount');
const trackInfo = document.querySelector('.track-info');

// ---- State ----
let currentIndex = 0;
let isPlaying = false;
let isShuffleOn = false;
let repeatMode = REPEAT.NONE;
let autoplayEnabled = true;
let previousVolume = 0.8;

/**
 * Initialize the player on page load.
 */
function init() {
  restoreSettings();
  renderPlaylist();
  loadSong(currentIndex, false);
  bindEvents();
  updatePlaylistCount();
}

/**
 * Restore user preferences from localStorage.
 */
function restoreSettings() {
  const savedIndex = localStorage.getItem(STORAGE_KEYS.lastSong);
  if (savedIndex !== null) {
    const index = parseInt(savedIndex, 10);
    if (index >= 0 && index < PLAYLIST.length) {
      currentIndex = index;
    }
  }

  const savedVolume = localStorage.getItem(STORAGE_KEYS.volume);
  if (savedVolume !== null) {
    const volume = parseFloat(savedVolume);
    if (!Number.isNaN(volume) && volume >= 0 && volume <= 1) {
      audio.volume = volume;
      volumeSlider.value = Math.round(volume * 100);
      previousVolume = volume;
    }
  } else {
    audio.volume = 0.8;
    volumeSlider.value = 80;
  }

  const savedAutoplay = localStorage.getItem(STORAGE_KEYS.autoplay);
  if (savedAutoplay !== null) {
    autoplayEnabled = savedAutoplay === 'true';
    autoplayToggle.checked = autoplayEnabled;
  }
}

/**
 * Bind all event listeners.
 */
function bindEvents() {
  playPauseBtn.addEventListener('click', togglePlayPause);
  prevBtn.addEventListener('click', playPrevious);
  nextBtn.addEventListener('click', playNext);
  shuffleBtn.addEventListener('click', toggleShuffle);
  repeatBtn.addEventListener('click', toggleRepeat);

  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', onMetadataLoaded);
  audio.addEventListener('ended', onSongEnded);
  audio.addEventListener('play', onPlay);
  audio.addEventListener('pause', onPause);

  progressBar.addEventListener('click', seek);
  progressBar.addEventListener('keydown', handleProgressKeydown);

  volumeSlider.addEventListener('input', handleVolumeChange);
  muteBtn.addEventListener('click', toggleMute);

  autoplayToggle.addEventListener('change', (e) => {
    autoplayEnabled = e.target.checked;
    localStorage.setItem(STORAGE_KEYS.autoplay, String(autoplayEnabled));
  });

  document.addEventListener('keydown', handleKeyboard);
}

/**
 * Render the playlist in the sidebar.
 */
function renderPlaylist() {
  playlistEl.innerHTML = '';

  PLAYLIST.forEach((song, index) => {
    const li = document.createElement('li');
    li.className = 'playlist__item';
    li.dataset.index = index;
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    li.setAttribute('aria-label', `Play ${song.title} by ${song.artist}`);

    li.innerHTML = `
      <img class="playlist__item-cover" src="${song.cover}" alt="" width="48" height="48" loading="lazy">
      <div class="playlist__item-info">
        <p class="playlist__item-title">${escapeHtml(song.title)}</p>
        <p class="playlist__item-artist">${escapeHtml(song.artist)}</p>
      </div>
      <span class="playlist__item-duration" data-duration-index="${index}">—:——</span>
      <span class="playlist__item-indicator" aria-hidden="true"></span>
    `;

    li.addEventListener('click', () => playSongAtIndex(index));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playSongAtIndex(index);
      }
    });

    playlistEl.appendChild(li);
  });
}

/**
 * Update playlist song count label.
 */
function updatePlaylistCount() {
  playlistCount.textContent = `${PLAYLIST.length} songs`;
}

/**
 * Load a song by index with optional animation.
 */
function loadSong(index, animate = true) {
  const song = PLAYLIST[index];
  if (!song) return;

  if (animate) {
    albumCover.classList.add('is-changing');
    trackInfo.classList.add('is-changing');
  }

  const applySong = () => {
    audio.src = song.src;
    albumCover.src = song.cover;
    albumCover.alt = `Album cover for ${song.title}`;
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;

    albumCover.classList.remove('is-changing');
    trackInfo.classList.remove('is-changing');

    updateActivePlaylistItem();
    localStorage.setItem(STORAGE_KEYS.lastSong, String(index));
    resetProgress();
  };

  if (animate) {
    setTimeout(applySong, 250);
  } else {
    applySong();
  }
}

/**
 * Play a specific song by index.
 */
function playSongAtIndex(index) {
  if (index === currentIndex && audio.src) {
    togglePlayPause();
    return;
  }

  currentIndex = index;
  loadSong(index);
  audio.addEventListener('canplay', function onCanPlay() {
    audio.removeEventListener('canplay', onCanPlay);
    play();
  });
}

/**
 * Start playback.
 */
function play() {
  const promise = audio.play();
  if (promise !== undefined) {
    promise.catch(() => {
      // Autoplay may be blocked by browser policy
      isPlaying = false;
      updatePlayPauseUI();
    });
  }
}

/**
 * Pause playback.
 */
function pause() {
  audio.pause();
}

/**
 * Toggle between play and pause.
 */
function togglePlayPause() {
  if (!audio.src) {
    loadSong(currentIndex, false);
    audio.addEventListener('canplay', function onCanPlay() {
      audio.removeEventListener('canplay', onCanPlay);
      play();
    });
    return;
  }

  if (isPlaying) {
    pause();
  } else {
    play();
  }
}

/**
 * Play the next song in the playlist.
 */
function playNext() {
  const nextIndex = getNextIndex();
  if (nextIndex === null) return;

  currentIndex = nextIndex;
  loadSong(currentIndex);
  audio.addEventListener('canplay', function onCanPlay() {
    audio.removeEventListener('canplay', onCanPlay);
    if (isPlaying || autoplayEnabled) play();
  });
}

/**
 * Play the previous song or restart current if > 3s in.
 */
function playPrevious() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  const prevIndex = getPreviousIndex();
  currentIndex = prevIndex;
  loadSong(currentIndex);
  audio.addEventListener('canplay', function onCanPlay() {
    audio.removeEventListener('canplay', onCanPlay);
    if (isPlaying) play();
  });
}

/**
 * Get next track index respecting shuffle and repeat.
 */
function getNextIndex() {
  if (repeatMode === REPEAT.ONE) {
    return currentIndex;
  }

  if (isShuffleOn) {
    if (PLAYLIST.length === 1) return 0;
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * PLAYLIST.length);
    } while (randomIndex === currentIndex);
    return randomIndex;
  }

  const next = currentIndex + 1;
  if (next < PLAYLIST.length) return next;

  if (repeatMode === REPEAT.ALL) return 0;
  return null;
}

/**
 * Get previous track index respecting shuffle.
 */
function getPreviousIndex() {
  if (isShuffleOn) {
    return Math.floor(Math.random() * PLAYLIST.length);
  }

  const prev = currentIndex - 1;
  return prev >= 0 ? prev : PLAYLIST.length - 1;
}

/**
 * Handle song end — autoplay or stop.
 */
function onSongEnded() {
  if (repeatMode === REPEAT.ONE) {
    audio.currentTime = 0;
    play();
    return;
  }

  if (autoplayEnabled || repeatMode === REPEAT.ALL) {
    const nextIndex = getNextIndex();
    if (nextIndex !== null) {
      currentIndex = nextIndex;
      loadSong(currentIndex);
      audio.addEventListener('canplay', function onCanPlay() {
        audio.removeEventListener('canplay', onCanPlay);
        play();
      });
      return;
    }
  }

  isPlaying = false;
  updatePlayPauseUI();
  albumCover.classList.remove('is-playing');
}

/**
 * Toggle shuffle mode.
 */
function toggleShuffle() {
  isShuffleOn = !isShuffleOn;
  shuffleBtn.classList.toggle('is-active', isShuffleOn);
  shuffleBtn.setAttribute('aria-pressed', String(isShuffleOn));
}

/**
 * Cycle repeat mode: none → all → one → none.
 */
function toggleRepeat() {
  const modes = [REPEAT.NONE, REPEAT.ALL, REPEAT.ONE];
  const currentIdx = modes.indexOf(repeatMode);
  repeatMode = modes[(currentIdx + 1) % modes.length];

  repeatBtn.classList.toggle('is-active', repeatMode !== REPEAT.NONE);
  repeatOneBadge.classList.toggle('hidden', repeatMode !== REPEAT.ONE);
  repeatBtn.setAttribute('aria-pressed', String(repeatMode !== REPEAT.NONE));
}

/**
 * Update progress bar and time display.
 */
function updateProgress() {
  if (!audio.duration) return;

  const percent = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = `${percent}%`;
  progressThumb.style.left = `${percent}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);

  progressBar.setAttribute('aria-valuenow', Math.round(percent));
}

/**
 * Seek to a position on the progress bar.
 */
function seek(e) {
  if (!audio.duration) return;

  const rect = progressBar.getBoundingClientRect();
  const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = percent * audio.duration;
  updateProgress();
}

/**
 * Handle keyboard navigation on progress bar.
 */
function handleProgressKeydown(e) {
  if (!audio.duration) return;

  const step = audio.duration * 0.05;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    audio.currentTime = Math.max(0, audio.currentTime - step);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    audio.currentTime = Math.min(audio.duration, audio.currentTime + step);
  }
}

/**
 * Reset progress UI to zero.
 */
function resetProgress() {
  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
  currentTimeEl.textContent = '0:00';
  totalDurationEl.textContent = '0:00';
  progressBar.setAttribute('aria-valuenow', '0');
}

/**
 * Handle metadata loaded — update duration displays.
 */
function onMetadataLoaded() {
  const duration = audio.duration;
  totalDurationEl.textContent = formatTime(duration);

  const song = PLAYLIST[currentIndex];
  if (song) {
    song.duration = duration;
    const durationEl = playlistEl.querySelector(`[data-duration-index="${currentIndex}"]`);
    if (durationEl) {
      durationEl.textContent = formatTime(duration);
    }
  }
}

/**
 * Audio play event handler.
 */
function onPlay() {
  isPlaying = true;
  updatePlayPauseUI();
  albumCover.classList.add('is-playing');
}

/**
 * Audio pause event handler.
 */
function onPause() {
  isPlaying = false;
  updatePlayPauseUI();
  albumCover.classList.remove('is-playing');
}

/**
 * Update play/pause button visuals.
 */
function updatePlayPauseUI() {
  playIcon.classList.toggle('hidden', isPlaying);
  pauseIcon.classList.toggle('hidden', !isPlaying);
  playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
}

/**
 * Update active state on playlist items.
 */
function updateActivePlaylistItem() {
  const items = playlistEl.querySelectorAll('.playlist__item');
  items.forEach((item, i) => {
    item.classList.toggle('is-active', i === currentIndex);
  });
}

/**
 * Handle volume slider changes.
 */
function handleVolumeChange() {
  const volume = volumeSlider.value / 100;
  audio.volume = volume;
  audio.muted = false;
  previousVolume = volume;
  localStorage.setItem(STORAGE_KEYS.volume, String(volume));
  updateVolumeIcons(volume);
}

/**
 * Toggle mute state.
 */
function toggleMute() {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = previousVolume || 0.8;
    volumeSlider.value = Math.round(audio.volume * 100);
  } else {
    previousVolume = audio.volume;
    audio.muted = true;
    volumeSlider.value = 0;
  }
  localStorage.setItem(STORAGE_KEYS.volume, String(audio.volume));
  updateVolumeIcons(audio.muted ? 0 : audio.volume);
}

/**
 * Update volume icon based on level.
 */
function updateVolumeIcons(volume) {
  const isMuted = volume === 0 || audio.muted;
  volumeHighIcon.classList.toggle('hidden', isMuted);
  volumeMuteIcon.classList.toggle('hidden', !isMuted);
  muteBtn.setAttribute('aria-label', isMuted ? 'Unmute' : 'Mute');
}

/**
 * Global keyboard shortcuts.
 */
function handleKeyboard(e) {
  const tag = e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  switch (e.code) {
    case 'Space':
      e.preventDefault();
      togglePlayPause();
      break;
    case 'ArrowLeft':
      e.preventDefault();
      playPrevious();
      break;
    case 'ArrowRight':
      e.preventDefault();
      playNext();
      break;
    case 'ArrowUp':
      e.preventDefault();
      adjustVolume(0.05);
      break;
    case 'ArrowDown':
      e.preventDefault();
      adjustVolume(-0.05);
      break;
    default:
      break;
  }
}

/**
 * Adjust volume by a delta amount.
 */
function adjustVolume(delta) {
  const newVolume = Math.max(0, Math.min(1, audio.volume + delta));
  audio.volume = newVolume;
  audio.muted = false;
  volumeSlider.value = Math.round(newVolume * 100);
  previousVolume = newVolume;
  localStorage.setItem(STORAGE_KEYS.volume, String(newVolume));
  updateVolumeIcons(newVolume);
}

/**
 * Format seconds as m:ss.
 */
function formatTime(seconds) {
  if (!seconds || Number.isNaN(seconds) || !Number.isFinite(seconds)) {
    return '0:00';
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Escape HTML to prevent injection in playlist rendering.
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ---- Boot ----
init();
