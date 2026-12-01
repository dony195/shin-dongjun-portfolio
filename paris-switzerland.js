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
      { number: '01', title: 'MAIN SHOWREEL', role: 'Motion Graphics / Video Editing', description: '편집과 모션 그래픽으로 구성한 메인 쇼릴입니다.', category: 'MAIN SHOWREEL', segment: 0, youtubeUrl: '' },
      { number: '02', title: 'PERSONAL BEST', role: 'Personal Direction / Visual Design', description: '개인 기획과 디자인 작업 중 가장 자신 있는 프로젝트입니다.', category: 'PERSONAL PROJECT', segment: 3, youtubeUrl: '' },
      { number: '03', title: 'TEAM BEST', role: 'Team Project / Motion Graphics', description: '협업 프로젝트의 핵심 장면과 팀 작업의 결과를 담았습니다.', category: 'TEAM PROJECT', segment: 6, youtubeUrl: '' }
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
    let adminDialog = null;
    let adminFields = [];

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
    const showProjectMedia = (project) => {
      frame.querySelector('[data-paris-youtube]')?.remove();
      const youtube = window.PortfolioYouTube?.parse(project.youtubeUrl);
      frame.classList.toggle('has-youtube', Boolean(youtube));
      if (youtube) {
        video.pause();
        video.muted = true;
        paintPrompt(false);
        const iframe = document.createElement('iframe');
        iframe.className = 'paris-youtube-player';
        iframe.dataset.parisYoutube = '';
        iframe.src = youtube.embedUrl;
        iframe.title = `${project.title} YouTube 플레이어`;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.append(iframe);
        return;
      }
      if (sourceElement.getAttribute('src') !== previewSource) {
        sourceElement.setAttribute('src', previewSource);
        video.load();
      }
      seekToSegment(project.segment);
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
      if (section.hidden || projects[activeProject]?.youtubeUrl && window.PortfolioYouTube?.parse(projects[activeProject].youtubeUrl) || previewStarting || !video.paused || playbackBlocked) return;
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
      if (window.PortfolioYouTube?.parse(projects[activeProject]?.youtubeUrl)) return;
      pointerInside = true;
      startPreview();
    });
    frame.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      if (window.PortfolioYouTube?.parse(projects[activeProject]?.youtubeUrl)) return;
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
        roleOutput.textContent = project.role;
        descriptionOutput.textContent = project.description;
        categoryOutput.textContent = project.category;
        trackButtons.forEach((button, buttonIndex) => {
          const selected = buttonIndex === index;
          button.classList.toggle('is-active', selected);
          button.setAttribute('aria-pressed', String(selected));
          const trackName = button.querySelector('.paris-track__name');
          if (trackName) trackName.textContent = projects[buttonIndex].title;
        });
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
    adminButton.textContent = '[ 대표작 유튜브 링크 설정 ]';
    adminButton.hidden = true;
    section.append(adminButton);
    adminDialog = document.createElement('dialog');
    adminDialog.className = 'paris-admin-dialog';
    adminDialog.innerHTML = '<form class="paris-admin-form" data-paris-admin-form><header><p>PARIS SHOWCASE ADMIN</p><h2>대표작 설정</h2></header><div class="paris-admin-track-list" data-paris-admin-tracks></div><p class="paris-admin-error" data-paris-admin-error role="alert"></p><footer><button type="button" data-paris-admin-cancel>취소</button><button type="submit">저장</button></footer></form>';
    document.body.append(adminDialog);
    const adminForm = adminDialog.querySelector('[data-paris-admin-form]');
    const adminError = adminDialog.querySelector('[data-paris-admin-error]');
    const adminTrackList = adminDialog.querySelector('[data-paris-admin-tracks]');
    adminFields = projects.map((project, index) => {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend'); legend.textContent = `${project.number} / 03`;
      const makeField = (labelText, tagName, key) => {
        const label = document.createElement('label'); label.textContent = labelText;
        const input = document.createElement(tagName);
        input.name = `${key}-${index}`;
        if (tagName === 'input') { input.type = key === 'youtubeUrl' ? 'url' : 'text'; input.placeholder = key === 'youtubeUrl' ? 'https://youtu.be/…' : ''; }
        if (key === 'youtubeUrl') input.inputMode = 'url';
        label.append(input);
        return input;
      };
      const titleInput = makeField('제목', 'input', 'title'); titleInput.required = true;
      const descriptionInput = makeField('설명', 'textarea', 'description'); descriptionInput.rows = 2;
      const youtubeInput = makeField('YouTube URL', 'input', 'youtubeUrl');
      group.append(legend, titleInput.parentElement, descriptionInput.parentElement, youtubeInput.parentElement);
      adminTrackList.append(group);
      return { title: titleInput, description: descriptionInput, youtubeUrl: youtubeInput };
    });
    const fillAdminFields = () => adminFields.forEach((fields, index) => {
      fields.title.value = projects[index].title;
      fields.description.value = projects[index].description;
      fields.youtubeUrl.value = projects[index].youtubeUrl || '';
    });
    const applyTrackConfig = (configs) => {
      if (!Array.isArray(configs) || !configs.length) return;
      let changed = false;
      configs.forEach((config) => {
        const index = Number(config.index);
        const current = projects[index];
        if (!current) return;
        const next = {
          ...current,
          title: String(config.title ?? current.title),
          description: String(config.description ?? current.description),
          youtubeUrl: String(config.youtubeUrl ?? current.youtubeUrl ?? ''),
          role: String(config.role ?? current.role)
        };
        if (next.title !== current.title || next.description !== current.description || next.youtubeUrl !== current.youtubeUrl || next.role !== current.role) changed = true;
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
        const updated = projects.map((project, index) => ({
          ...project,
          title: adminFields[index].title.value.trim(),
          description: adminFields[index].description.value.trim(),
          youtubeUrl: adminFields[index].youtubeUrl.value.trim()
        }));
        for (const project of updated) {
          if (project.youtubeUrl && !window.PortfolioYouTube?.parse(project.youtubeUrl)) throw new Error('YouTube 링크 형식을 확인해 주세요.');
        }
        const api = window.PortfolioArchiveAdmin;
        if (!api?.isAdmin?.()) throw new Error('Supabase 관리자 로그인이 필요합니다.');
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
