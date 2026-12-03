(() => {
  const initParisShowcase = () => {
    const section = document.querySelector('[data-scene-page="2"]');
    const showcase = section?.querySelector('.paris-showcase');
    const frame = section?.querySelector('.paris-video-frame');
    const video = document.getElementById('parisShowcaseVideo');
    const sourceElement = video?.querySelector('source');
    const prompt = section?.querySelector('[data-paris-preview-toggle]');
    const trackButtons = [...(section?.querySelectorAll('[data-paris-track]') ?? [])];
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
    let previewToken = 0;
    let playbackBlocked = false;
    let adminButton = null;
    let adminDialog = null;
    let adminFields = [];
    let fillAdminFields = () => {};
    let toastTimer = 0;
    let toastHideTimer = 0;

    const isParisActive = () => !section.hidden && section.classList.contains('is-active');
    const isParisAdmin = () => new URLSearchParams(window.location.search).get('admin') === 'true'
      && window.PortfolioArchiveAdmin?.isAdmin?.() === true;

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
      if (!isParisActive() || !pointerInside) return stopPreview();
      previewStarting = false;
      video.muted = false;
      video.volume = .82;
      video.currentTime = projects[activeProject]?.previewUrl ? 0 : video.currentTime;
      const finishPreviewStart = () => {
        if (token !== previewToken || section.hidden) return stopPreview();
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
        });
      });
    };
    const startPreview = () => {
      if (!isParisActive() || previewStarting || !video.paused || playbackBlocked) return;
      previewStarting = true;
      const token = ++previewToken;
      document.body.classList.add('paris-cinema-active');
      paintPrompt(false);
      beginVideoPlayback(token);
    };
    const stopPreview = () => {
      previewToken += 1;
      clearPreviewTimer();
      previewStarting = false;
      pointerInside = false;
      document.body.classList.remove('paris-cinema-active');
      if (!video.paused) video.pause();
      video.muted = true;
      paintPrompt(false);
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

    const openFullVersion = () => {
      const project = projects[activeProject];
      const youtube = window.PortfolioYouTube?.parse(project?.youtubeUrl);
      if (!youtube) {
        showToast('풀버전 영상 준비 중입니다');
        return;
      }
      stopPreview();
      window.siteBgm?.pauseForExternalLink?.();
      window.open(youtube.watchUrl, '_blank', 'noopener,noreferrer');
    };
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
    frame.addEventListener('click', openFullVersion);
    frame.addEventListener('keydown', (event) => {
      if (event.target !== frame || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      openFullVersion();
    });

    const selectProject = (index, force = false, immediate = false) => {
      const project = projects[index];
      if (!project || (index === activeProject && !force)) return;
      stopPreview();
      activeProject = index;
      window.clearTimeout(switchTimer);
      window.clearTimeout(switchEndTimer);
      const updatePresentation = () => {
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
      };
      if (immediate) {
        updatePresentation();
        showcase.classList.remove('is-switching');
        return;
      }
      showcase.classList.add('is-switching');
      switchTimer = window.setTimeout(() => {
        updatePresentation();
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
      selectProject(activeProject, true, document.documentElement.classList.contains('portfolio-data-loading'));
    };
    const mountAdminInterface = () => {
      if (!isParisAdmin() || adminButton || adminDialog) return;
      adminButton = document.createElement('button');
      adminButton.type = 'button';
      adminButton.className = 'paris-admin-config-button';
      adminButton.textContent = '[ 대표작 트랙 관리 ]';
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
      fillAdminFields = () => adminFields.forEach((fields, index) => {
        fields.title.value = projects[index].title;
        fields.subtitle.value = projects[index].subtitle;
        fields.description.value = projects[index].description;
        fields.previewFile.value = '';
        fields.previewStatus.textContent = projects[index].previewUrl ? '저장된 미리보기 영상이 있습니다.' : '미리보기 영상이 등록되지 않았습니다.';
        fields.youtubeUrl.value = projects[index].youtubeUrl || '';
      });
      adminButton.addEventListener('click', () => {
        if (!isParisAdmin()) return;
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
          if (!isParisAdmin() || !api?.isAdmin?.()) throw new Error('주소에 ?admin=true를 포함하고 Supabase 관리자 로그인을 완료해 주세요.');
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
    };
    const updateAdminButton = () => {
      if (isParisAdmin()) {
        mountAdminInterface();
      } else {
        adminDialog?.close();
        adminButton?.remove();
        adminDialog?.remove();
        adminButton = null;
        adminDialog = null;
        adminFields = [];
        fillAdminFields = () => {};
      }
    };
    window.addEventListener('portfolio:admin-state', updateAdminButton);
    window.addEventListener('portfolio:archive-ready', updateAdminButton);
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
