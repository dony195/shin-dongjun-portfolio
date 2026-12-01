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
    const bgmSilenceFloor = 0.001;
    if (!section || !showcase || !frame || !video || !sourceElement || !prompt) return;

    const previewSource = './assets/Still Here With This Glass.mp4';
    const projects = [
      { number: '01', trackLabel: 'PERSONAL BEST', title: 'FORM / FEEL', subtitle: 'Personal Direction / Visual Design', description: '개인 기획과 편집을 중심으로 구성한 가장 자신 있는 대표 작업입니다.', segment: 3, youtubeUrl: '', previewUrl: '', previewStoragePath: '' },
      { number: '02', trackLabel: 'TEAM BEST', title: 'TEAM BEST', subtitle: 'Team Collaboration / Motion Graphics', description: '협업 프로젝트의 하이라이트와 팀의 시각적 방향을 담았습니다.', segment: 6, youtubeUrl: '', previewUrl: '', previewStoragePath: '' },
      { number: '03', trackLabel: 'MAIN SHOWREEL', title: 'MAIN SHOWREEL', subtitle: 'SHOWREEL ARCHIVE / COMING SOON', description: '메인 쇼릴은 추후 업데이트 예정입니다.', segment: 0, youtubeUrl: '', previewUrl: '', previewStoragePath: '' }
    ];
    const numberOutput = document.getElementById('parisProjectNumber');
    const titleOutput = document.getElementById('pageFeaturedTitle');
    const roleOutput = document.getElementById('parisProjectRole');
    const descriptionOutput = document.getElementById('parisProjectDescription');
    const categoryOutput = document.getElementById('parisProjectCategory');
    let activeProject = 0;
    let switchTimer = 0;
    let switchEndTimer = 0;
    let previewTimeout = 0;
    let pointerInside = false;
    let previewStarting = false;
    let bgmWasPlaying = false;
    let bgmReturnVolume = 0;
    let bgmFadeFrame = 0;
    let bgmFadeToken = 0;
    let previewToken = 0;
    let playbackBlocked = false;
    let adminDialog = null;
    let adminFields = [];
    let cinemaDialog = null;
    let cinemaPlayer = null;
    let cinemaOpen = false;
    let cinemaShouldResumeBgm = false;
    let cinemaReturnVolume = 0;
    let toastTimer = 0;
    let toastHideTimer = 0;
    let lastFrameFocus = null;

    const isParisActive = () => !section.hidden && section.classList.contains('is-active');

    const getPreferredBgmVolume = () => {
      const sliderVolume = Number(volumeRange?.value);
      return Number.isFinite(sliderVolume) ? Math.max(0, Math.min(1, sliderVolume)) : (bgm?.volume ?? 0);
    };
    const bgmIsWanted = () => {
      try { return window.localStorage.getItem(playPreferenceKey) !== 'off'; }
      catch { return true; }
    };
    const bgmIsPlaying = () => Boolean(bgm && !bgm.paused && !bgm.ended && !bgm.muted && bgm.volume > 0);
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
    const resumeBgm = (volume, duration = 520) => {
      if (!bgm || !bgmIsWanted()) {
        if (bgm) bgm.volume = volume;
        return;
      }
      if (volume <= 0) {
        bgm.volume = 0;
        return;
      }
      bgm.volume = bgmSilenceFloor;
      bgm.play().then(() => fadeBgmVolume(volume, duration)).catch(() => { bgm.volume = volume; });
    };
    const paintPrompt = (playing) => {
      showcase.classList.toggle('is-previewing', playing);
      prompt.setAttribute('aria-pressed', String(playing));
      prompt.setAttribute('aria-label', playing ? '5초 미리보기 재생 중. 클릭하여 풀버전 열기' : '미리보기. 클릭하여 풀버전 열기');
      const label = prompt.querySelector('.paris-preview-prompt__label');
      prompt.classList.toggle('is-fallback', !playing && playbackBlocked);
      if (label) label.textContent = playbackBlocked ? 'CLICK TO PREVIEW' : 'HOVER TO PREVIEW';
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
    const showProjectMedia = (project) => {
      const source = project.previewUrl || previewSource;
      if (sourceElement.getAttribute('src') !== source) {
        sourceElement.setAttribute('src', source);
        video.load();
      }
      video.loop = true;
      video.muted = true;
      if (project.previewUrl) {
        if (video.readyState >= 1) video.currentTime = 0;
        else video.addEventListener('loadedmetadata', () => { video.currentTime = 0; }, { once: true });
      } else seekToSegment(project.segment);
    };
    const clearPreviewTimer = () => {
      if (previewTimeout) window.clearTimeout(previewTimeout);
      previewTimeout = 0;
    };
    const beginVideoPlayback = (token) => {
      if (token !== previewToken) return;
      if (!isParisActive() || !pointerInside || cinemaOpen) return stopPreview();
      previewStarting = false;
      if (bgmWasPlaying && bgm) {
        bgm.dataset.portfolioPaused = 'true';
        bgm.pause();
      }
      video.muted = false;
      video.volume = .82;
      video.currentTime = projects[activeProject]?.previewUrl ? 0 : video.currentTime;
      const finishPreviewStart = () => {
        if (token !== previewToken || section.hidden || cinemaOpen) return stopPreview();
        paintPrompt(true);
        clearPreviewTimer();
        previewTimeout = window.setTimeout(() => stopPreview(), 5000);
      };
      video.play().then(finishPreviewStart).catch(() => {
        if (token !== previewToken) return;
        video.muted = true;
        video.play().then(finishPreviewStart).catch(() => {
          if (token !== previewToken) return;
          playbackBlocked = true;
          paintPrompt(false);
          document.body.classList.remove('paris-cinema-active');
          previewStarting = false;
          if (bgm) delete bgm.dataset.portfolioPaused;
          if (bgmWasPlaying && bgmIsWanted()) resumeBgm(bgmReturnVolume, 420);
          else if (bgm) bgm.volume = bgmReturnVolume;
          bgmWasPlaying = false;
        });
      });
    };
    const startPreview = () => {
      if (!isParisActive() || cinemaOpen || previewStarting || !video.paused || playbackBlocked) return;
      previewStarting = true;
      const token = ++previewToken;
      document.body.classList.add('paris-cinema-active');
      paintPrompt(false);
      bgmWasPlaying = bgmIsPlaying() && bgmIsWanted();
      bgmReturnVolume = getPreferredBgmVolume();
      if (bgmWasPlaying) fadeBgmVolume(bgmSilenceFloor, 360, () => beginVideoPlayback(token));
      else beginVideoPlayback(token);
    };
    const stopPreview = ({ preserveCinemaAudio = false } = {}) => {
      const hadPreview = !video.paused || previewStarting;
      const hadBgmTransition = bgmFadeFrame !== 0;
      previewToken += 1;
      clearPreviewTimer();
      previewStarting = false;
      pointerInside = false;
      document.body.classList.remove('paris-cinema-active');
      if (!video.paused) video.pause();
      video.muted = true;
      paintPrompt(false);
      if (preserveCinemaAudio || cinemaOpen) {
        bgmWasPlaying = false;
        if (bgm) delete bgm.dataset.portfolioPaused;
        return;
      }
      const shouldRestore = bgmWasPlaying && bgmIsWanted();
      const returnVolume = bgmReturnVolume;
      bgmWasPlaying = false;
      if (bgm) delete bgm.dataset.portfolioPaused;
      if (shouldRestore) resumeBgm(returnVolume, hadPreview ? 520 : 360);
      else if (bgm) {
        if (hadBgmTransition) cancelBgmFade();
        bgm.volume = returnVolume;
      }
    };

    const toast = document.createElement('div');
    toast.className = 'paris-preview-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.hidden = true;
    document.body.append(toast);
    const showToast = (message) => {
      toast.textContent = message;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      window.clearTimeout(toastHideTimer);
      requestAnimationFrame(() => toast.classList.add('is-visible'));
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        toastHideTimer = window.setTimeout(() => { toast.hidden = true; }, 260);
      }, 2300);
    };

    cinemaDialog = document.createElement('dialog');
    cinemaDialog.className = 'paris-cinema-modal';
    cinemaDialog.setAttribute('aria-label', '대표작 풀버전 영상');
    cinemaDialog.innerHTML = '<button class="paris-cinema-modal__scrim" type="button" data-paris-theater-dismiss aria-label="극장 영상 닫기"></button><button class="paris-cinema-modal__close" type="button" data-paris-theater-dismiss aria-label="닫기">×</button><div class="paris-cinema-modal__player" data-paris-theater-player></div><a class="paris-cinema-modal__fallback" data-paris-theater-fallback target="_blank" rel="noopener noreferrer">유튜브에서 직접 재생이 안 될 경우 새 창으로 보기 ↗</a>';
    document.body.append(cinemaDialog);
    cinemaPlayer = cinemaDialog.querySelector('[data-paris-theater-player]');
    const cinemaFallback = cinemaDialog.querySelector('[data-paris-theater-fallback]');
    const closeCinema = () => cinemaDialog.close();
    const openCinema = () => {
      const project = projects[activeProject];
      const youtube = window.PortfolioYouTube?.parse(project?.youtubeUrl);
      if (!youtube) {
        showToast('풀버전 영상 준비 중입니다');
        return;
      }
      lastFrameFocus = document.activeElement;
      cinemaShouldResumeBgm = bgmIsWanted() && (bgmWasPlaying || bgmIsPlaying());
      cinemaReturnVolume = bgmWasPlaying ? bgmReturnVolume : getPreferredBgmVolume();
      cinemaOpen = true;
      stopPreview({ preserveCinemaAudio: true });
      const showPlayer = () => {
        if (bgm) {
          bgm.dataset.portfolioPaused = 'true';
          bgm.pause();
        }
        const iframe = document.createElement('iframe');
        const playerUrl = new URL(youtube.embedUrl);
        playerUrl.searchParams.set('autoplay', '1');
        playerUrl.searchParams.set('playsinline', '1');
        iframe.className = 'paris-cinema-modal__iframe';
        iframe.src = playerUrl.toString();
        iframe.title = `${project.title} 풀버전 영상`;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        cinemaPlayer.classList.toggle('is-vertical', youtube.isShort);
        cinemaPlayer.replaceChildren(iframe);
        cinemaFallback.href = project.youtubeUrl;
        document.body.classList.add('paris-theater-open');
        cinemaDialog.showModal();
        cinemaDialog.querySelector('.paris-cinema-modal__close').focus();
      };
      if (bgm && !bgm.paused && bgm.volume > 0) fadeBgmVolume(bgmSilenceFloor, 240, () => { bgm.pause(); showPlayer(); });
      else {
        cancelBgmFade();
        if (bgm) bgm.pause();
        showPlayer();
      }
    };
    cinemaDialog.querySelectorAll('[data-paris-theater-dismiss]').forEach((button) => button.addEventListener('click', closeCinema));
    cinemaDialog.addEventListener('click', (event) => { if (event.target === cinemaDialog) closeCinema(); });
    cinemaDialog.addEventListener('close', () => {
      cinemaOpen = false;
      cinemaPlayer.replaceChildren();
      cinemaPlayer.classList.remove('is-vertical');
      cinemaFallback.removeAttribute('href');
      document.body.classList.remove('paris-theater-open');
      if (bgm) delete bgm.dataset.portfolioPaused;
      if (cinemaShouldResumeBgm && bgmIsWanted()) resumeBgm(cinemaReturnVolume, 560);
      else if (bgm) {
        cancelBgmFade();
        bgm.volume = cinemaReturnVolume;
      }
      cinemaShouldResumeBgm = false;
      lastFrameFocus?.focus?.();
      lastFrameFocus = null;
    });

    video.muted = true;
    video.volume = .82;
    video.loop = true;
    video.addEventListener('play', () => paintPrompt(true));
    video.addEventListener('pause', () => { if (!previewStarting) paintPrompt(false); });
    frame.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      if (!isParisActive()) return;
      pointerInside = true;
      startPreview();
    });
    frame.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      stopPreview();
    });
    frame.addEventListener('click', openCinema);
    frame.addEventListener('keydown', (event) => {
      if (event.target !== frame || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      openCinema();
    });
    volumeRange?.addEventListener('input', () => {
      if (bgmWasPlaying) bgmReturnVolume = Number(volumeRange.value) || 0;
      if (cinemaOpen && cinemaShouldResumeBgm) cinemaReturnVolume = Number(volumeRange.value) || 0;
    });

    const selectProject = (index, force = false) => {
      const project = projects[index];
      if (!project || (index === activeProject && !force)) return;
      stopPreview();
      activeProject = index;
      window.clearTimeout(switchTimer);
      window.clearTimeout(switchEndTimer);
      showcase.classList.add('is-switching');
      switchTimer = window.setTimeout(() => {
        numberOutput.innerHTML = `${project.number} <span>/ 03</span>`;
        titleOutput.textContent = project.title;
        roleOutput.textContent = project.subtitle;
        descriptionOutput.textContent = project.description;
        categoryOutput.textContent = project.trackLabel;
        trackButtons.forEach((button, buttonIndex) => {
          const selected = buttonIndex === index;
          button.classList.toggle('is-active', selected);
          button.setAttribute('aria-pressed', String(selected));
          const trackName = button.querySelector('.paris-track__name');
          if (trackName) trackName.textContent = projects[buttonIndex].trackLabel;
        });
        frame.setAttribute('aria-label', `${project.trackLabel} ${project.title} 풀버전 영상 열기`);
        showProjectMedia(project);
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

    const adminButton = document.createElement('button');
    adminButton.type = 'button';
    adminButton.className = 'paris-admin-config-button';
    adminButton.textContent = '[ 대표작 트랙 관리 ]';
    adminButton.hidden = true;
    section.append(adminButton);
    adminDialog = document.createElement('dialog');
    adminDialog.className = 'paris-admin-dialog';
    adminDialog.innerHTML = '<form class="paris-admin-form" data-paris-admin-form><header><p>PARIS SHOWCASE ADMIN</p><h2>대표작 트랙 관리</h2></header><div class="paris-admin-track-list" data-paris-admin-tracks></div><p class="paris-admin-error" data-paris-admin-error role="status" aria-live="polite"></p><footer><button type="button" data-paris-admin-cancel>취소</button><button type="submit">저장</button></footer></form>';
    document.body.append(adminDialog);
    const adminForm = adminDialog.querySelector('[data-paris-admin-form]');
    const adminError = adminDialog.querySelector('[data-paris-admin-error]');
    const adminTrackList = adminDialog.querySelector('[data-paris-admin-tracks]');
    adminFields = projects.map((project, index) => {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = `${project.number} · ${project.trackLabel}`;
      const makeField = (labelText, tagName, key) => {
        const label = document.createElement('label');
        label.textContent = labelText;
        const input = document.createElement(tagName);
        input.name = `${key}-${index}`;
        if (tagName === 'input') {
          input.type = key === 'youtubeUrl' ? 'url' : key === 'previewFile' ? 'file' : 'text';
          if (key === 'youtubeUrl') input.placeholder = 'https://youtu.be/…';
          if (key === 'previewFile') input.accept = '.mp4,video/mp4';
        }
        if (key === 'youtubeUrl') input.inputMode = 'url';
        label.append(input);
        return input;
      };
      const title = makeField('트랙 제목', 'input', 'title');
      title.required = true;
      const subtitle = makeField('카테고리 / 서브 라벨', 'input', 'subtitle');
      const description = makeField('설명 문구', 'textarea', 'description');
      description.rows = 2;
      const previewFile = makeField('5초 미리보기 영상 (.mp4)', 'input', 'previewFile');
      const previewStatus = document.createElement('small');
      previewStatus.className = 'paris-admin-preview-status';
      const youtubeUrl = makeField('풀버전 YouTube URL', 'input', 'youtubeUrl');
      group.append(legend, title.parentElement, subtitle.parentElement, description.parentElement, previewFile.parentElement, previewStatus, youtubeUrl.parentElement);
      adminTrackList.append(group);
      previewFile.addEventListener('change', () => {
        const file = previewFile.files?.[0];
        previewStatus.textContent = file ? `${file.name} · 저장 시 클라우드에 업로드` : (projects[index].previewUrl ? '저장된 미리보기 영상이 있습니다.' : '미리보기 영상이 등록되지 않았습니다.');
      });
      return { title, subtitle, description, previewFile, previewStatus, youtubeUrl };
    });
    const fillAdminFields = () => adminFields.forEach((fields, index) => {
      fields.title.value = projects[index].title;
      fields.subtitle.value = projects[index].subtitle;
      fields.description.value = projects[index].description;
      fields.previewFile.value = '';
      fields.previewStatus.textContent = projects[index].previewUrl ? '저장된 미리보기 영상이 있습니다.' : '미리보기 영상이 등록되지 않았습니다.';
      fields.youtubeUrl.value = projects[index].youtubeUrl || '';
    });
    const applyTrackConfig = (configs) => {
      if (!Array.isArray(configs) || !configs.length) return;
      let changed = false;
      configs.forEach((config) => {
        const suppliedIndex = config.index ?? (Number(config.trackNo ?? config.track_no) - 1);
        const index = Number(suppliedIndex);
        const current = projects[index];
        if (!current) return;
        const next = {
          ...current,
          title: String(config.title ?? current.title),
          subtitle: String(config.subtitle ?? config.role ?? current.subtitle),
          description: String(config.description ?? current.description),
          youtubeUrl: String(config.youtubeUrl ?? config.youtube_url ?? current.youtubeUrl ?? ''),
          previewUrl: String(config.previewUrl ?? config.preview_url ?? current.previewUrl ?? ''),
          previewStoragePath: String(config.previewStoragePath ?? config.preview_storage_path ?? current.previewStoragePath ?? '')
        };
        if (next.title !== current.title || next.subtitle !== current.subtitle || next.description !== current.description || next.youtubeUrl !== current.youtubeUrl || next.previewUrl !== current.previewUrl || next.previewStoragePath !== current.previewStoragePath) changed = true;
        projects[index] = next;
      });
      if (!changed) return;
      fillAdminFields();
      selectProject(activeProject, true);
    };
    const updateAdminButton = () => {
      adminButton.hidden = !window.PortfolioArchiveAdmin?.isAdmin?.();
    };
    adminButton.addEventListener('click', () => {
      fillAdminFields();
      adminError.textContent = '';
      adminDialog.showModal();
    });
    adminDialog.querySelector('[data-paris-admin-cancel]').addEventListener('click', () => adminDialog.close());
    adminDialog.addEventListener('click', (event) => { if (event.target === adminDialog) adminDialog.close(); });
    adminForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      adminError.textContent = '';
      const save = adminForm.querySelector('[type="submit"]');
      save.disabled = true;
      try {
        const api = window.PortfolioArchiveAdmin;
        if (!api?.isAdmin?.()) throw new Error('Supabase 관리자 로그인이 필요합니다.');
        const updated = projects.map((project, index) => ({
          ...project,
          title: adminFields[index].title.value.trim(),
          subtitle: adminFields[index].subtitle.value.trim(),
          description: adminFields[index].description.value.trim(),
          youtubeUrl: adminFields[index].youtubeUrl.value.trim()
        }));
        for (const project of updated) {
          if (!project.title) throw new Error('각 트랙의 제목을 입력해 주세요.');
          if (project.youtubeUrl && !window.PortfolioYouTube?.parse(project.youtubeUrl)) throw new Error('YouTube 링크 형식을 확인해 주세요.');
        }
        for (let index = 0; index < updated.length; index += 1) {
          const file = adminFields[index].previewFile.files?.[0];
          if (!file) continue;
          if (!/\.mp4$/i.test(file.name) || (file.type && file.type !== 'video/mp4')) throw new Error('미리보기 영상은 MP4 파일로 선택해 주세요.');
          adminError.textContent = `${updated[index].number} 트랙 미리보기 영상을 업로드하고 있습니다…`;
          const asset = await api.uploadParisPreview(file, index);
          updated[index].previewUrl = asset.previewUrl;
          updated[index].previewStoragePath = asset.previewStoragePath;
        }
        adminError.textContent = '트랙 정보를 저장하고 있습니다…';
        await api.saveParisTracks(updated);
        adminDialog.close();
      } catch (error) {
        adminError.textContent = error.message || '저장하지 못했습니다.';
      } finally { save.disabled = false; }
    });
    window.addEventListener('portfolio:admin-state', updateAdminButton);
    window.addEventListener('portfolio:archive-ready', () => {
      updateAdminButton();
      window.PortfolioArchiveAdmin?.loadParisTracks?.().then(applyTrackConfig).catch((error) => console.warn('[Paris] Could not load saved track settings.', error));
    });
    window.addEventListener('portfolio:paris-tracks-loaded', (event) => applyTrackConfig(event.detail));
    if (window.PortfolioArchiveAdmin) updateAdminButton();

    numberOutput.innerHTML = `${projects[0].number} <span>/ 03</span>`;
    titleOutput.textContent = projects[0].title;
    roleOutput.textContent = projects[0].subtitle;
    descriptionOutput.textContent = projects[0].description;
    categoryOutput.textContent = projects[0].trackLabel;
    trackButtons.forEach((button, index) => {
      const selected = index === 0;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
      const trackName = button.querySelector('.paris-track__name');
      if (trackName) trackName.textContent = projects[index].trackLabel;
    });
    showProjectMedia(projects[0]);
    frame.setAttribute('aria-label', `${projects[0].trackLabel} ${projects[0].title} 풀버전 영상 열기`);
    paintPrompt(false);
    const sceneObserver = new MutationObserver(() => {
      if (!isParisActive()) stopPreview();
    });
    sceneObserver.observe(section, { attributes: true, attributeFilter: ['hidden', 'class'] });
  };

  initParisShowcase();
})();
