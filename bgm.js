(() => {
  const audio = document.getElementById('siteBgm');
  if (!audio) return;

  const soundButton = document.getElementById('soundToggle');
  const volumeButton = document.getElementById('volumeToggle');
  const volumeRange = document.getElementById('volumeRange');
  const playlistButton = document.getElementById('playlistToggle');
  const playlistPanel = document.getElementById('playlistPanel');
  const trackButtons = [...document.querySelectorAll('.playlist-track')];
  const tracks = [
    { src: './Still Here With This Glass.mp4', label: 'Still Here With This Glass' },
    { src: './Walking Through The Exhibit.mp3', label: 'Walking Through The Exhibit' },
    { src: './assets/chet-baker-everything-happens-to-me.m4a', label: 'Chet Baker — Everything Happens to Me' },
    { src: './assets/sia-snowman.m4a', label: 'Sia — Snowman' },
    { src: './assets/It Keeps Getting Softer.m4a', label: 'It Keeps Getting Softer' },
    { src: './assets/Let the Stew Go Long.m4a', label: 'Let the Stew Go Long' },
    { src: './assets/We Are Not Going Out.m4a', label: 'We Are Not Going Out' }
  ];

  const readStorage = (key, fallback) => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  };
  const writeStorage = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* Storage may be disabled. */ }
  };

  const playPreferenceKey = 'sdj-bgm-cosmos-autoplay-v3';
  // Start each visit at a random track, then continue forward through the playlist and wrap.
  let trackIndex = Math.floor(Math.random() * tracks.length);
  let lastVolume = Number(readStorage('sdj-mp4-volume', '.42'));
  if (!Number.isFinite(lastVolume)) lastVolume = .42;
  lastVolume = Math.max(0, Math.min(1, lastVolume));
  let wantsPlay = readStorage(playPreferenceKey, 'on') === 'on';
  let mediaHolds = 0;
  let shouldResumeAfterMedia = false;
  let userChangedDuringMedia = false;
  let cosmosPlaybackRequested = false;
  let playRequested = false;
  let mutedPrimeStarted = false;
  let autoplayBlocked = false;
  let audioUnavailable = false;
  let failedTrackAttempts = 0;
  let detachAutoplayUnlock = () => {};

  const paint = () => {
    const playing = !audio.paused && !audio.ended && !audio.muted && audio.volume > 0;
    const muted = audio.muted || audio.volume === 0;
    if (soundButton) {
      soundButton.textContent = playing
        ? 'SOUND ON'
        : (mediaHolds || audio.dataset.portfolioPaused === 'true') && wantsPlay
          ? 'SOUND PAUSED'
          : !cosmosPlaybackRequested
            ? (wantsPlay ? 'SOUND READY' : 'SOUND OFF')
            : audioUnavailable
              ? 'AUDIO UNAVAILABLE'
              : autoplayBlocked && wantsPlay
                ? 'TAP TO PLAY'
                : (wantsPlay ? 'SOUND READY' : 'SOUND OFF');
      soundButton.classList.toggle('is-playing', playing);
      soundButton.setAttribute('aria-pressed', String(playing));
    }
    playlistButton?.classList.toggle('is-playing', playing);
    if (volumeButton) {
      volumeButton.classList.toggle('is-muted', muted);
      volumeButton.setAttribute('aria-label', volumeRange?.hidden ? '볼륨 조절 열기' : '볼륨 조절 닫기');
    }
    trackButtons.forEach((button, index) => {
      const current = index === trackIndex;
      button.classList.toggle('is-current', current);
      const state = button.querySelector('b');
      if (state) state.textContent = current && playing ? 'Ⅱ' : '▶';
    });
    if (volumeRange) {
      volumeRange.value = String(audio.volume);
      volumeRange.style.setProperty('--volume-fill', `${Math.round(audio.volume * 100)}%`);
    }
  };

  const loadTrack = (index, { preserveFailures = false } = {}) => {
    trackIndex = (index + tracks.length) % tracks.length;
    if (!preserveFailures) failedTrackAttempts = 0;
    autoplayBlocked = false;
    audioUnavailable = false;
    audio.src = tracks[trackIndex].src;
    audio.loop = false;
    audio.load();
    writeStorage('sdj-playlist-track', String(trackIndex));
    paint();
  };

  const play = async () => {
    playRequested = true;
    try {
      await audio.play();
      autoplayBlocked = false;
      audioUnavailable = false;
      wantsPlay = true;
      writeStorage(playPreferenceKey, 'on');
      detachAutoplayUnlock();
      paint();
      return true;
    } catch (error) {
      console.warn('[BGM] Playback request was rejected:', error?.name || 'UnknownError', error?.message || '');
      autoplayBlocked = error?.name === 'NotAllowedError';
      audioUnavailable = !autoplayBlocked && error?.name !== 'AbortError';
      if (autoplayBlocked && cosmosPlaybackRequested && wantsPlay) attachAutoplayUnlock();
      paint();
      return false;
    }
  };

  const attachAutoplayUnlock = () => {
    const unlockAutoplay = (event) => {
      if (!cosmosPlaybackRequested || !wantsPlay) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('#soundToggle')) return;
      detachAutoplayUnlock();
      if (audio.paused || audio.ended) play();
    };
    document.addEventListener('pointerdown', unlockAutoplay, true);
    document.addEventListener('keydown', unlockAutoplay, true);
    detachAutoplayUnlock = () => {
      document.removeEventListener('pointerdown', unlockAutoplay, true);
      document.removeEventListener('keydown', unlockAutoplay, true);
    };
  };

  const startWithCosmos = async () => {
    cosmosPlaybackRequested = true;
    if (!wantsPlay) {
      audio.pause();
      audio.muted = false;
      paint();
      return false;
    }
    if (mutedPrimeStarted && !audio.paused && !audio.ended) {
      try { audio.currentTime = 0; } catch { /* Wait for metadata if the browser is still loading. */ }
      audio.muted = false;
      return play();
    }
    audio.muted = false;
    if (!audio.paused && !audio.ended) {
      paint();
      return true;
    }
    return play();
  };

  const pauseForMedia = () => {
    mediaHolds += 1;
    if (mediaHolds !== 1) return;
    shouldResumeAfterMedia = !audio.paused && !audio.ended;
    userChangedDuringMedia = false;
    if (shouldResumeAfterMedia) audio.pause();
    paint();
  };

  const resumeFromMedia = () => {
    mediaHolds = Math.max(0, mediaHolds - 1);
    if (mediaHolds !== 0) return;
    const shouldResume = shouldResumeAfterMedia && !userChangedDuringMedia && wantsPlay;
    shouldResumeAfterMedia = false;
    userChangedDuringMedia = false;
    if (shouldResume) play();
    else paint();
  };

  window.siteBgm = { pauseForMedia, resumeFromMedia, startWithCosmos };
  audio.volume = lastVolume;
  loadTrack(trackIndex);

  // Warm the track silently while HELLO is on screen. Muted autoplay is
  // normally allowed by browsers; unmute and restart it at the cosmos cue.
  if (wantsPlay) {
    audio.muted = true;
    playRequested = true;
    audio.play().then(() => {
      mutedPrimeStarted = true;
      paint();
    }).catch((error) => {
      console.warn('[BGM] Silent autoplay preparation failed:', error?.name || 'UnknownError', error?.message || '');
      if (cosmosPlaybackRequested) {
        audio.muted = false;
        playRequested = false;
      }
      paint();
    });
  }

  soundButton?.addEventListener('click', async () => {
    userChangedDuringMedia = mediaHolds > 0;
    if (audio.paused && audio.dataset.portfolioPaused === 'true' && wantsPlay) {
      wantsPlay = false;
      playRequested = false;
      writeStorage(playPreferenceKey, 'off');
      paint();
      return;
    }
    if (audio.paused || audio.ended) {
      wantsPlay = true;
      writeStorage(playPreferenceKey, 'on');
      await play();
    } else {
      wantsPlay = false;
      playRequested = false;
      writeStorage(playPreferenceKey, 'off');
      audio.pause();
      paint();
    }
  });

  volumeButton?.addEventListener('click', () => {
    if (!volumeRange) return;
    const opening = volumeRange.hidden;
    volumeRange.hidden = !opening;
    volumeButton.setAttribute('aria-expanded', String(opening));
    volumeButton.setAttribute('aria-label', opening ? '볼륨 조절 닫기' : '볼륨 조절 열기');
    if (opening) volumeRange.focus();
  });

  volumeRange?.addEventListener('input', () => {
    audio.volume = Number(volumeRange.value);
    if (cosmosPlaybackRequested) audio.muted = false;
    lastVolume = audio.volume;
    writeStorage('sdj-mp4-volume', String(lastVolume));
    paint();
  });

  playlistButton?.addEventListener('click', () => {
    const opening = playlistPanel?.hidden ?? false;
    if (playlistPanel) playlistPanel.hidden = !opening;
    playlistButton.setAttribute('aria-expanded', String(opening));
  });

  trackButtons.forEach((button) => button.addEventListener('click', async () => {
    const wasPlaying = !audio.paused && !audio.ended;
    userChangedDuringMedia = mediaHolds > 0;
    loadTrack(Number(button.dataset.track) || 0);
    if (wasPlaying || mediaHolds) {
      wantsPlay = true;
      writeStorage(playPreferenceKey, 'on');
      await play();
    }
  }));

  audio.addEventListener('ended', () => {
    if (!wantsPlay) { paint(); return; }
    loadTrack(trackIndex + 1);
    if (playRequested) play();
  });
  audio.addEventListener('error', () => {
    if (failedTrackAttempts < tracks.length - 1) {
      failedTrackAttempts += 1;
      loadTrack(trackIndex + 1, { preserveFailures: true });
      if (wantsPlay && playRequested) play();
    } else {
      autoplayBlocked = false;
      audioUnavailable = true;
      console.error('[BGM] The selected audio track could not be loaded.', audio.error?.code || 'Unknown media error');
      paint();
    }
  });
  audio.addEventListener('play', paint);
  audio.addEventListener('pause', paint);
  audio.addEventListener('volumechange', paint);

  document.addEventListener('play', (event) => {
    if (event.target instanceof HTMLVideoElement
      && event.target.dataset.bgmHoldEnabled === 'true'
      && event.target.dataset.bgmHoldActive !== 'true') {
      event.target.dataset.bgmHoldActive = 'true';
      pauseForMedia();
    }
  }, true);
  document.addEventListener('pause', (event) => {
    if (event.target instanceof HTMLVideoElement && event.target.dataset.bgmHoldActive === 'true') {
      delete event.target.dataset.bgmHoldActive;
      resumeFromMedia();
    }
  }, true);

  document.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.audio-dock')) return;
    if (volumeRange && !volumeRange.hidden) {
      volumeRange.hidden = true;
      volumeButton?.setAttribute('aria-expanded', 'false');
      volumeButton?.setAttribute('aria-label', '볼륨 조절 열기');
    }
    if (playlistPanel && !playlistPanel.hidden) {
      playlistPanel.hidden = true;
      playlistButton?.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (volumeRange) volumeRange.hidden = true;
      if (playlistPanel) playlistPanel.hidden = true;
      volumeButton?.setAttribute('aria-expanded', 'false');
      volumeButton?.setAttribute('aria-label', '볼륨 조절 열기');
      playlistButton?.setAttribute('aria-expanded', 'false');
    }
  });
  paint();
})();
