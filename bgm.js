(() => {
  const audio = document.getElementById('siteBgm');
  if (!audio) return;

  const soundButton = document.getElementById('soundToggle');
  const bgPlayButton = document.getElementById('bgPlayToggle');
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

  const playPreferenceKey = 'sdj-bgm-cosmos-autoplay-v4';
  const userMuteKey = 'sdj-bgm-user-muted-v2';
  // Start each visit at a random track, then continue forward through the playlist and wrap.
  let trackIndex = Math.floor(Math.random() * tracks.length);
  let lastVolume = Number(readStorage('sdj-mp4-volume', '.42'));
  if (!Number.isFinite(lastVolume)) lastVolume = .42;
  lastVolume = Math.max(0, Math.min(1, lastVolume));
  let lastAudibleVolume = Number(readStorage('sdj-mp4-audible-volume', String(lastVolume > 0 ? lastVolume : .42)));
  if (!Number.isFinite(lastAudibleVolume) || lastAudibleVolume <= 0) lastAudibleVolume = .42;
  lastAudibleVolume = Math.max(.01, Math.min(1, lastAudibleVolume));
  // The explicit mute preference is authoritative; stale playback flags must not
  // silently turn off the default-on experience for visitors.
  let userMuted = readStorage(userMuteKey, 'off') === 'on';
  let wantsPlay = !userMuted;
  writeStorage(playPreferenceKey, wantsPlay ? 'on' : 'off');
  let cosmosPlaybackRequested = false;
  let playRequested = false;
  let autoplayBlocked = false;
  let audioUnavailable = false;
  let wasPlayingBeforeHide = false;
  let bgPlayEnabled = true;
  let pausedByExternalLink = false;
  let externalFadeFrame = 0;
  let failedTrackAttempts = 0;
  let detachAutoplayUnlock = () => {};

  const paint = () => {
    const playing = !audio.paused && !audio.ended && !audio.muted && audio.volume > 0;
    const muted = userMuted;
    if (soundButton) {
      soundButton.textContent = playing
        ? 'SOUND ON'
        : !cosmosPlaybackRequested
            ? (wantsPlay ? 'SOUND READY' : 'SOUND OFF')
            : audioUnavailable
              ? 'AUDIO UNAVAILABLE'
              : (wantsPlay ? 'SOUND READY' : 'SOUND OFF');
      soundButton.classList.toggle('is-playing', playing);
      soundButton.setAttribute('aria-pressed', String(playing));
    }
    if (bgPlayButton) {
      const label = bgPlayButton.querySelector('span');
      if (label) label.textContent = `BG PLAY ${bgPlayEnabled ? 'ON' : 'OFF'}`;
      bgPlayButton.classList.toggle('is-on', bgPlayEnabled);
      bgPlayButton.setAttribute('aria-pressed', String(bgPlayEnabled));
      bgPlayButton.setAttribute('aria-label', bgPlayEnabled ? '백그라운드 재생 끄기' : '백그라운드 재생 켜기');
    }
    playlistButton?.classList.toggle('is-playing', playing);
    if (volumeButton) {
      volumeButton.classList.toggle('is-muted', muted);
      volumeButton.setAttribute('aria-label', muted ? '배경음악 음소거 해제' : '배경음악 음소거');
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
    if (userMuted || !wantsPlay) {
      paint();
      return false;
    }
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
      if (autoplayBlocked && wantsPlay && !userMuted) attachAutoplayUnlock();
      paint();
      return false;
    }
  };

  const attachAutoplayUnlock = () => {
    const unlockAutoplay = (event) => {
      if (!wantsPlay || userMuted) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('.audio-dock, a[target="_blank"]') || (event.type === 'keydown' && event.repeat)) return;
      detachAutoplayUnlock();
      cosmosPlaybackRequested = true;
      audio.muted = false;
      if (audio.paused || audio.ended || audio.muted) play();
    };
    document.addEventListener('click', unlockAutoplay, true);
    document.addEventListener('keydown', unlockAutoplay, true);
    detachAutoplayUnlock = () => {
      document.removeEventListener('click', unlockAutoplay, true);
      document.removeEventListener('keydown', unlockAutoplay, true);
    };
  };
  const setUserMuted = (muted) => {
    userMuted = Boolean(muted);
    writeStorage(userMuteKey, userMuted ? 'on' : 'off');
    if (userMuted) {
      pausedByExternalLink = false;
      wasPlayingBeforeHide = false;
      if (externalFadeFrame) {
        window.cancelAnimationFrame(externalFadeFrame);
        externalFadeFrame = 0;
        audio.volume = lastVolume;
      }
      wantsPlay = false;
      playRequested = false;
      writeStorage(playPreferenceKey, 'off');
      detachAutoplayUnlock();
      audio.muted = true;
      audio.pause();
    } else {
      wantsPlay = true;
      writeStorage(playPreferenceKey, 'on');
      if (audio.volume === 0) {
        audio.volume = lastAudibleVolume;
        lastVolume = lastAudibleVolume;
        writeStorage('sdj-mp4-volume', String(lastVolume));
      }
      audio.muted = false;
      if (audio.paused || audio.ended || cosmosPlaybackRequested) {
        cosmosPlaybackRequested = true;
        play();
      }
    }
    paint();
  };

  const startWithCosmos = async () => {
    cosmosPlaybackRequested = true;
    if (!wantsPlay || userMuted) {
      paint();
      return false;
    }
    audio.muted = false;
    if (!audio.paused && !audio.ended) {
      paint();
      return true;
    }
    return play();
  };

  const isAudiblyPlaying = () => !audio.paused && !audio.ended && !audio.muted && audio.volume > 0;
  const resumeIfAllowed = () => {
    if (userMuted || !wantsPlay) return;
    cosmosPlaybackRequested = true;
    play();
  };
  const pauseForExternalLink = () => {
    if (userMuted || !wantsPlay || !isAudiblyPlaying() || pausedByExternalLink) return;
    pausedByExternalLink = true;
    const startVolume = audio.volume;
    const startedAt = performance.now();
    const fadeDuration = 150;
    const fadeOut = (now) => {
      if (!pausedByExternalLink || userMuted) {
        audio.volume = lastVolume;
        externalFadeFrame = 0;
        return;
      }
      const progress = Math.min(1, (now - startedAt) / fadeDuration);
      audio.volume = startVolume * (1 - progress);
      if (progress < 1) {
        externalFadeFrame = window.requestAnimationFrame(fadeOut);
        return;
      }
      externalFadeFrame = 0;
      audio.pause();
      audio.volume = startVolume;
      paint();
    };
    externalFadeFrame = window.requestAnimationFrame(fadeOut);
  };
  const resumeAfterExternalLink = () => {
    if (document.hidden || !pausedByExternalLink) return;
    pausedByExternalLink = false;
    wasPlayingBeforeHide = false;
    resumeIfAllowed();
  };

  window.siteBgm = { startWithCosmos, pauseForExternalLink };
  audio.volume = lastVolume;
  loadTrack(trackIndex);

  soundButton?.addEventListener('click', () => {
    const isPlaying = !audio.paused && !audio.ended && !audio.muted && audio.volume > 0;
    setUserMuted(isPlaying && !userMuted);
  });

  bgPlayButton?.addEventListener('click', () => {
    bgPlayEnabled = !bgPlayEnabled;
    if (!bgPlayEnabled && document.hidden && isAudiblyPlaying()) {
      wasPlayingBeforeHide = true;
      audio.pause();
    } else if (bgPlayEnabled && !document.hidden && wasPlayingBeforeHide) {
      wasPlayingBeforeHide = false;
      resumeIfAllowed();
    }
    paint();
  });

  volumeButton?.addEventListener('click', () => {
    if (!volumeRange) return;
    const opening = volumeRange.hidden;
    volumeRange.hidden = !opening;
    volumeButton.setAttribute('aria-expanded', String(opening));
    setUserMuted(!userMuted);
    if (opening) volumeRange.focus();
  });

  volumeRange?.addEventListener('input', () => {
    audio.volume = Number(volumeRange.value);
    lastVolume = audio.volume;
    writeStorage('sdj-mp4-volume', String(lastVolume));
    if (lastVolume > 0) {
      lastAudibleVolume = lastVolume;
      writeStorage('sdj-mp4-audible-volume', String(lastAudibleVolume));
    }
    paint();
  });

  playlistButton?.addEventListener('click', () => {
    const opening = playlistPanel?.hidden ?? false;
    if (playlistPanel) playlistPanel.hidden = !opening;
    playlistButton.setAttribute('aria-expanded', String(opening));
  });

  trackButtons.forEach((button) => button.addEventListener('click', async () => {
    const wasPlaying = !audio.paused && !audio.ended;
    loadTrack(Number(button.dataset.track) || 0);
    if (wasPlaying || (wantsPlay && !userMuted)) {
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

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest('a[target]');
    if (!link || link.getAttribute('target')?.toLowerCase() !== '_blank' || !/^https?:/i.test(link.href)) return;
    pauseForExternalLink();
  }, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (pausedByExternalLink) {
        if (externalFadeFrame) {
          window.cancelAnimationFrame(externalFadeFrame);
          externalFadeFrame = 0;
          audio.pause();
          audio.volume = lastVolume;
        }
        return;
      }
      if (bgPlayEnabled) return;
      if (!wasPlayingBeforeHide && !userMuted && isAudiblyPlaying()) wasPlayingBeforeHide = true;
      if (wasPlayingBeforeHide && !audio.paused) audio.pause();
      return;
    }

    if (pausedByExternalLink) {
      resumeAfterExternalLink();
      return;
    }
    const shouldResume = wasPlayingBeforeHide;
    wasPlayingBeforeHide = false;
    if (!shouldResume || userMuted || !wantsPlay) return;
    resumeIfAllowed();
  });

  window.addEventListener('focus', resumeAfterExternalLink);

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
  audio.muted = userMuted;
  if (!userMuted) {
    cosmosPlaybackRequested = true;
    paint();
    play();
  }
})();
