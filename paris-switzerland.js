(() => {
  const initParisShowcase = () => {
    const section = document.querySelector('[data-scene-page="2"]');
    const showcase = section?.querySelector('.paris-showcase');
    const frame = section?.querySelector('.paris-video-frame');
    const video = document.getElementById('parisShowcaseVideo');
    const sourceElement = video?.querySelector('source');
    const prompt = section?.querySelector('[data-paris-preview-toggle]');
    const trackButtons = [...(section?.querySelectorAll('[data-paris-track]') ?? [])];
    const bgm = document.getElementById('siteBgm');
    const volumeRange = document.getElementById('volumeRange');
    const playPreferenceKey = 'sdj-bgm-cosmos-autoplay-v3';
    if (!section || !showcase || !frame || !video || !sourceElement || !prompt) return;

    const previewSource = './assets/Still Here With This Glass.mp4';
    const projects = [
      { number: '01', title: 'FORM / FEEL', role: 'Motion Graphics / Video Editing', description: '형태와 리듬을 이미지와 움직임으로 연결한 대표 작업입니다.', category: 'POSTER · MOTION', segment: 0 },
      { number: '02', title: 'MOTION REEL', role: 'Motion Graphics / Art Direction', description: '그래픽, 타이포그래피, 리듬을 연결해 장면의 흐름을 구성합니다.', category: 'MOTION GRAPHICS', segment: 3 },
      { number: '03', title: 'VISUAL FILM', role: 'Video Editing / Visual Design', description: '색과 편집 리듬을 중심으로 감각적인 시퀀스를 설계합니다.', category: 'VIDEO · EDIT', segment: 6 }
    ];
    const numberOutput = document.getElementById('parisProjectNumber');
    const titleOutput = document.getElementById('pageFeaturedTitle');
    const roleOutput = document.getElementById('parisProjectRole');
    const descriptionOutput = document.getElementById('parisProjectDescription');
    const categoryOutput = document.getElementById('parisProjectCategory');
    let activeProject = 0;
    let switchTimer = 0;
    let switchEndTimer = 0;
    let pointerInside = false;
    let previewStarting = false;
    let bgmWasPlaying = false;
    let bgmReturnVolume = 0;
    let bgmFadeFrame = 0;
    let bgmFadeToken = 0;
    let previewToken = 0;
    let playbackBlocked = false;

    const getPreferredBgmVolume = () => {
      const sliderVolume = Number(volumeRange?.value);
      return Number.isFinite(sliderVolume) ? Math.max(0, Math.min(1, sliderVolume)) : (bgm?.volume ?? 0);
    };
    const bgmIsWanted = () => {
      try { return window.localStorage.getItem(playPreferenceKey) !== 'off'; }
      catch { return true; }
    };
    const cancelBgmFade = () => {
      bgmFadeToken += 1;
      if (bgmFadeFrame) window.cancelAnimationFrame(bgmFadeFrame);
      bgmFadeFrame = 0;
    };
    const fadeBgmVolume = (target, duration, onComplete) => {
      if (!bgm) { onComplete?.(); return; }
      cancelBgmFade();
      const token = bgmFadeToken;
      const startVolume = bgm.volume;
      const startedAt = performance.now();
      const tick = (now) => {
        if (token !== bgmFadeToken) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        bgm.volume = startVolume + (target - startVolume) * eased;
        if (progress < 1) bgmFadeFrame = window.requestAnimationFrame(tick);
        else {
          bgmFadeFrame = 0;
          bgm.volume = target;
          onComplete?.();
        }
      };
      bgmFadeFrame = window.requestAnimationFrame(tick);
    };
    const paintPrompt = (playing) => {
      showcase.classList.toggle('is-previewing', playing);
      prompt.setAttribute('aria-pressed', String(playing));
      prompt.setAttribute('aria-label', playing ? '영상 미리보기 일시정지' : '영상 미리보기 재생');
      const label = prompt.querySelector('.paris-preview-prompt__label');
      prompt.classList.toggle('is-fallback', !playing && playbackBlocked);
      if (label) label.textContent = playing ? 'NOW PLAYING' : playbackBlocked ? 'CLICK TO WATCH' : 'HOVER TO WATCH';
    };
    const seekToSegment = (seconds) => {
      if (video.readyState < 1) {
        video.addEventListener('loadedmetadata', () => seekToSegment(seconds), { once: true });
        return;
      }
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const start = Math.min(seconds, video.duration * .72);
      video.currentTime = Math.min(start, Math.max(0, video.duration - .25));
    };
    const beginVideoPlayback = (token) => {
      if (playbackBlocked) return;
      if (token !== previewToken || section.hidden || (!pointerInside && !previewStarting)) return;
      previewStarting = false;
      video.muted = false;
      video.volume = .82;
      video.play().then(() => {
        if (token !== previewToken || section.hidden) return stopPreview();
        paintPrompt(true);
      }).catch(() => {
        if (token !== previewToken) return;
        playbackBlocked = true;
        paintPrompt(false);
        document.body.classList.remove('paris-cinema-active');
        previewStarting = false;
        if (bgmWasPlaying && bgmIsWanted()) fadeBgmVolume(bgmReturnVolume, 420);
      });
    };
    const startPreview = () => {
      if (section.hidden || previewStarting || !video.paused || playbackBlocked) return;
      previewStarting = true;
      const token = ++previewToken;
      document.body.classList.add('paris-cinema-active');
      paintPrompt(false);
      bgmWasPlaying = Boolean(bgm && !bgm.paused && !bgm.ended && !bgm.muted && bgm.volume > 0 && bgmIsWanted());
      bgmReturnVolume = getPreferredBgmVolume();
      if (bgmWasPlaying) fadeBgmVolume(0, 360, () => beginVideoPlayback(token));
      else beginVideoPlayback(token);
    };
    const stopPreview = () => {
      const hadPreview = !video.paused || previewStarting;
      const hadBgmTransition = bgmWasPlaying || bgmFadeFrame !== 0;
      previewToken += 1;
      previewStarting = false;
      pointerInside = false;
      document.body.classList.remove('paris-cinema-active');
      if (!video.paused) video.pause();
      video.muted = true;
      paintPrompt(false);
      const shouldRestore = bgmWasPlaying && bgmIsWanted();
      bgmWasPlaying = false;
      if (shouldRestore) fadeBgmVolume(bgmReturnVolume, hadPreview ? 520 : 360);
      else if (bgm && hadBgmTransition) fadeBgmVolume(bgmReturnVolume, 180);
    };
    const togglePreview = () => {
      if (previewStarting) return;
      if (video.paused) {
        pointerInside = true;
        if (playbackBlocked) {
          playbackBlocked = false;
          previewStarting = true;
          const token = ++previewToken;
          document.body.classList.add('paris-cinema-active');
          video.muted = false;
          video.play().then(() => {
            if (token !== previewToken || section.hidden) return stopPreview();
            previewStarting = false;
            paintPrompt(true);
          }).catch(() => {
            if (token !== previewToken) return;
            playbackBlocked = true;
            previewStarting = false;
            document.body.classList.remove('paris-cinema-active');
            paintPrompt(false);
          });
          return;
        }
        startPreview();
      } else stopPreview();
    };

    video.muted = true;
    video.volume = .82;
    video.addEventListener('play', () => paintPrompt(true));
    video.addEventListener('pause', () => {
      if (!previewStarting) paintPrompt(false);
    });
    frame.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      pointerInside = true;
      startPreview();
    });
    frame.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      stopPreview();
    });
    prompt.addEventListener('click', (event) => {
      event.stopPropagation();
      togglePreview();
    });
    frame.addEventListener('focusout', (event) => {
      if (event.relatedTarget && frame.contains(event.relatedTarget)) return;
      if (!frame.matches(':hover')) stopPreview();
    });
    volumeRange?.addEventListener('input', () => {
      if (bgmWasPlaying) bgmReturnVolume = Number(volumeRange.value) || 0;
    });

    const selectProject = (index) => {
      const project = projects[index];
      if (!project || index === activeProject) return;
      stopPreview();
      activeProject = index;
      window.clearTimeout(switchTimer);
      window.clearTimeout(switchEndTimer);
      showcase.classList.add('is-switching');
      switchTimer = window.setTimeout(() => {
        numberOutput.innerHTML = `${project.number} <span>/ 03</span>`;
        titleOutput.textContent = project.title;
        roleOutput.textContent = project.role;
        descriptionOutput.textContent = project.description;
        categoryOutput.textContent = project.category;
        trackButtons.forEach((button, buttonIndex) => {
          const selected = buttonIndex === index;
          button.classList.toggle('is-active', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        if (sourceElement.getAttribute('src') !== previewSource) {
          sourceElement.setAttribute('src', previewSource);
          video.load();
        }
        seekToSegment(project.segment);
        switchEndTimer = window.setTimeout(() => showcase.classList.remove('is-switching'), 100);
      }, 170);
    };
    trackButtons.forEach((button) => {
      button.addEventListener('click', () => selectProject(Number(button.dataset.parisTrack)));
      button.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const next = (Number(button.dataset.parisTrack) + (event.key === 'ArrowRight' ? 1 : -1) + projects.length) % projects.length;
        trackButtons[next].focus();
        selectProject(next);
      });
    });
    video.addEventListener('timeupdate', () => {
      const segment = projects[activeProject]?.segment ?? 0;
      if (segment > 0 && video.currentTime < segment * .72 - .35) seekToSegment(segment);
    });

    const sceneObserver = new MutationObserver(() => {
      if (section.hidden) stopPreview();
    });
    sceneObserver.observe(section, { attributes: true, attributeFilter: ['hidden'] });
    paintPrompt(false);
  };

  initParisShowcase();
})();
