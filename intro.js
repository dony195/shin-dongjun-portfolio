(() => {
  const helloOutput = document.getElementById('typedHello');
  const helloHeading = document.querySelector('.hello');
  const portfolioHeading = document.getElementById('portfolioWordmark');
  const firstLine = document.getElementById('portfolioLineOne');
  const secondLine = document.getElementById('portfolioLineTwo');
  const fogCanvas = document.getElementById('inkFog');
  const fogContext = fogCanvas?.getContext('2d', { alpha: true });
  if (!helloOutput || !helloHeading || !portfolioHeading || !firstLine || !secondLine) return;
  const scenePages = [...document.querySelectorAll('[data-scene-page]')];
  const sceneNavButtons = [...document.querySelectorAll('[data-page-jump]')];
  const backToTopButton = document.getElementById('backToTopButton');
  const backgroundToggle = document.getElementById('backgroundToggle');
  const sceneNav = document.getElementById('sceneNav');
  const cityBackdropLayers = [
    document.getElementById('cityBackdropCurrent'),
    document.getElementById('cityBackdropNext')
  ];
  const cloudPartingBackLeft = document.getElementById('cloudPartingBackLeft');
  const cloudPartingBackRight = document.getElementById('cloudPartingBackRight');
  const cloudPartingFrontLeft = document.getElementById('cloudPartingFrontLeft');
  const cloudPartingFrontRight = document.getElementById('cloudPartingFrontRight');
  const cloudParting = document.querySelector('.cloud-parting');
  const sceneLeaveTimers = new WeakMap();

  const hello = 'HELLO!';
  const portfolio = 'PORTFOLIO';
  const fogDuration = 3900;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const snowfall = document.querySelector('.snowfall');
  const createSnowfall = () => {
    if (!snowfall) return;
    const count = window.matchMedia('(max-width: 640px)').matches ? 52 : 84;
    for (let index = 0; index < count; index += 1) {
      const flake = document.createElement('i');
      const size = 1.8 + Math.random() * 5.2;
      const duration = 12 + Math.random() * 10;
      const drift = (Math.random() * 12 - 6).toFixed(2);
      flake.style.setProperty('--snow-x', `${(Math.random() * 100).toFixed(2)}%`);
      flake.style.setProperty('--snow-rest-y', `${(Math.random() * 96 + 2).toFixed(2)}vh`);
      flake.style.setProperty('--snow-size', `${size.toFixed(2)}px`);
      flake.style.setProperty('--snow-opacity', (0.48 + Math.random() * 0.45).toFixed(2));
      flake.style.setProperty('--snow-blur', `${(Math.random() * 0.75).toFixed(2)}px`);
      flake.style.setProperty('--snow-duration', `${duration.toFixed(2)}s`);
      flake.style.setProperty('--snow-delay', `${(-Math.random() * duration).toFixed(2)}s`);
      flake.style.setProperty('--snow-drift', `${drift}vw`);
      flake.style.setProperty('--snow-drift-mid', `${(Number(drift) * 0.46 + (Math.random() * 4 - 2)).toFixed(2)}vw`);
      if (size > 3.4 && Math.random() < 0.32) flake.classList.add('snow-crystal');
      snowfall.append(flake);
    }
  };
  createSnowfall();
  const streetSprites = [...document.querySelectorAll('.street-life img[data-src]')];
  let streetSpritesRequested = false;
  const requestStreetSprites = () => {
    if (streetSpritesRequested) return;
    streetSpritesRequested = true;
    streetSprites.forEach((image) => {
      image.decoding = 'async';
      image.src = image.dataset.src;
      image.removeAttribute('data-src');
    });
  };
  let cameraReady = false;
  let cameraTarget = 0;
  let cameraProgress = 0;
  let cameraMotionDirection = 1;
  let cameraFrame = 0;
  let cameraTransitionFrom = 0;
  let cameraTransitionStartedAt = 0;
  let cameraTransitionDuration = 0;
  let currentPopupCity = -1;
  let terraceTimer = 0;
  let cleanViewPinned = false;
  let cleanViewPointerInside = false;
  let cleanViewFocusActive = false;
  let cleanViewHoverSuppressed = false;
  let seoulPauseArmed = false;
  let seoulExitQueued = false;
  let seoulPauseTimer = 0;
  let pendingCameraDirection = 0;
  let wheelGestureTimer = 0;
  let wheelGestureDelta = 0;
  let finalCityVisited = false;
  let returnMessageVisible = false;
  const cameraProgressMax = 7;
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const smoothstep = (start, end, value) => {
    const t = clamp01((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  };
  const cubicBezierProgress = (time, x1 = .22, y1 = 1, x2 = .36, y2 = 1) => {
    const bezier = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
    let low = 0;
    let high = 1;
    let parameter = time;
    for (let index = 0; index < 12; index += 1) {
      const x = bezier(parameter, x1, x2);
      if (Math.abs(x - time) < .00001) break;
      if (x < time) low = parameter;
      else high = parameter;
      parameter = (low + high) / 2;
    }
    return bezier(parameter, y1, y2);
  };
  const cityScenes = ['nyc', 'osaka', 'paris', 'zermatt', 'taipei', 'seoul'];
  const cityBackdropImages = [
    './assets/winter-new-york-skyline.png',
    './assets/winter-osaka-panorama.png',
    './assets/winter-paris-panorama.png',
    './assets/winter-zermatt-panorama.png',
    './assets/winter-taipei-panorama.png',
    './assets/winter-seoul-panorama.png'
  ];
  const cityBackdropIndices = [-1, -1];
  const works = [
    {
      title: 'FORM / FEEL',
      art: 'FORM\nFEEL',
      key: 'form',
      kicker: 'IMAGE / OBJECT',
      meta: 'POSTER — PHOTOSHOP',
      category: 'POSTER',
      description: '형태와 질감의 대비를 중심으로 구성한 이미지 포스터 작업.'
    },
    {
      title: 'TYPE STUDY',
      art: 'TYPE\nSTUDY',
      key: 'type',
      kicker: 'LETTER / RHYTHM',
      meta: 'GRAPHIC — ILLUSTRATOR',
      category: 'GRAPHIC',
      description: '글자의 크기와 리듬을 활용해 시선을 구성한 타이포그래피 작업.'
    },
    {
      title: 'OBJECT / 03',
      art: 'OBJECT\n03',
      key: 'object',
      kicker: 'FORM / PLACE',
      meta: 'IMAGE — 2D GRAPHIC',
      category: 'IMAGE',
      description: '도시의 형태와 장면을 그래픽 오브제로 재구성한 2D 작업.'
    }
  ];
  const setActiveScenePage = (activeIndex) => {
    const immersiveArtPage = activeIndex === 2 || activeIndex === 3;
    document.body.classList.toggle('immersive-art-pages', immersiveArtPage);
    document.body.classList.toggle('new-york-title-mode', activeIndex === 0);
    document.body.classList.remove('featured-work-open', 'archive-work-open');
    document.getElementById('featuredWorkReveal').hidden = true;
    document.getElementById('archiveWorkReveal').hidden = true;
    document.querySelector('.archive-object-field')?.classList.remove('has-selection');
    document.querySelectorAll('[data-work-open]').forEach((button) => {
      button.classList.remove('is-selected', 'is-expanding');
      button.setAttribute('aria-expanded', 'false');
    });
    scenePages.forEach((page, index) => {
      const active = index === activeIndex;
      const wasActive = page.classList.contains('is-active');
      if (active) {
        const leaveTimer = sceneLeaveTimers.get(page);
        if (leaveTimer) window.clearTimeout(leaveTimer);
        sceneLeaveTimers.delete(page);
        page.hidden = false;
        page.classList.remove('is-leaving');
        page.classList.add('is-active');
      } else if (wasActive) {
        page.classList.remove('is-active');
        page.classList.add('is-leaving');
        page.setAttribute('aria-hidden', 'true');
        const leaveTimer = window.setTimeout(() => {
          if (!page.classList.contains('is-active')) {
            page.hidden = true;
            page.classList.remove('is-leaving');
          }
          sceneLeaveTimers.delete(page);
        }, 620);
        sceneLeaveTimers.set(page, leaveTimer);
      } else if (!page.classList.contains('is-leaving')) {
        page.hidden = true;
      }
      page.setAttribute('aria-hidden', String(!active));
    });
    sceneNavButtons.forEach((button, index) => {
      const active = index === activeIndex;
      button.classList.toggle('is-current', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
  };
  const workOpenButtons = [...document.querySelectorAll('[data-work-open]')];
  const archiveObjectField = document.querySelector('.archive-object-field');
  const featuredWorkReveal = document.getElementById('featuredWorkReveal');
  const archiveWorkReveal = document.getElementById('archiveWorkReveal');
  const closeInlineWorkDetail = (kind) => {
    const reveal = kind === 'featured' ? featuredWorkReveal : archiveWorkReveal;
    const pageClass = kind === 'featured' ? 'featured-work-open' : 'archive-work-open';
    const buttons = workOpenButtons.filter((button) => button.closest(kind === 'featured' ? '.featured-object-environment' : '.archive-object-field'));
    document.body.classList.remove(pageClass);
    reveal.hidden = true;
    buttons.forEach((button) => {
      button.classList.remove('is-selected', 'is-expanding');
      button.setAttribute('aria-expanded', 'false');
    });
    if (kind === 'archive') archiveObjectField?.classList.remove('has-selection');
  };
  const openInlineWorkDetail = (button) => {
    const index = Number(button.dataset.workOpen);
    const work = works[index];
    if (!work) return;
    if (button.closest('.featured-object-environment')) {
      if (button.classList.contains('is-selected')) {
        closeInlineWorkDetail('featured');
        return;
      }
      button.classList.add('is-selected');
      button.setAttribute('aria-expanded', 'true');
      featuredWorkReveal.hidden = false;
      requestAnimationFrame(() => document.body.classList.add('featured-work-open'));
      return;
    }
    const wasSelected = button.classList.contains('is-selected');
    if (wasSelected) {
      closeInlineWorkDetail('archive');
      return;
    }
    workOpenButtons.filter((item) => item.closest('.archive-object-field')).forEach((item) => {
      const selected = item === button;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-expanded', String(selected));
    });
    archiveObjectField?.classList.add('has-selection');
    const revealObject = archiveWorkReveal.querySelector('.archive-reveal-object');
    revealObject.dataset.artworkVisual = work.key;
    revealObject.querySelector('[data-inline-mark]').textContent = work.art.split('\n')[0];
    archiveWorkReveal.querySelector('[data-inline-meta]').textContent = work.meta;
    archiveWorkReveal.querySelector('[data-inline-title]').textContent = work.title;
    archiveWorkReveal.querySelector('[data-inline-description]').textContent = work.description;
    archiveWorkReveal.hidden = false;
    requestAnimationFrame(() => document.body.classList.add('archive-work-open'));
  };
  workOpenButtons.forEach((button) => button.addEventListener('click', () => openInlineWorkDetail(button)));
  document.querySelectorAll('[data-work-close]').forEach((button) => {
    button.addEventListener('click', () => closeInlineWorkDetail(button.dataset.workClose));
  });
  const brandPhaseButtons = [...document.querySelectorAll('[data-brand-phase]')];
  brandPhaseButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const phase = Number(button.dataset.brandPhase);
      if (!Number.isInteger(phase) || !brandPhaseButtons.includes(button)) return;
      brandPhaseButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      document.querySelector('.hachi-specimen')?.setAttribute('data-active-phase', String(phase));
    });
  });
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const fields = new FormData(contactForm);
    const recipient = contactForm.dataset.recipient;
    const subject = `Portfolio inquiry — ${fields.get('name')}`;
    const body = `Name: ${fields.get('name')}\nReply email: ${fields.get('email')}\n\n${fields.get('message')}`;
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const status = document.getElementById('contactFormStatus');
    if (status) status.textContent = 'Review and send the message in your email app.';
    window.location.href = mailto;
  });
  const cityPositionAt = (progress) => {
    return Math.max(0, Math.min(cityScenes.length - 1, progress - 1));
  };
  const updateCleanViewPreview = () => {
    const showPreview = (cleanViewPointerInside || cleanViewFocusActive) && !cleanViewPinned && !cleanViewHoverSuppressed;
    document.body.classList.toggle('clean-view-preview', showPreview);
  };
  const setTerraceView = (showOutside) => {
    cleanViewPinned = showOutside;
    if (!showOutside && (cleanViewPointerInside || cleanViewFocusActive)) cleanViewHoverSuppressed = true;
    if (showOutside) cleanViewHoverSuppressed = false;
    updateCleanViewPreview();
    if (backgroundToggle) {
      backgroundToggle.textContent = showOutside ? '화면으로 돌아오기' : '창 밖을 바라보기';
      backgroundToggle.setAttribute('aria-label', showOutside ? '화면으로 돌아오기' : '창 밖을 바라보기');
      backgroundToggle.setAttribute('aria-pressed', String(showOutside));
    }
    if (document.body.classList.contains('terrace-view') === showOutside) return;
    document.body.classList.toggle('terrace-view', showOutside);
    document.body.classList.add('terrace-transitioning');
    if (terraceTimer) window.clearTimeout(terraceTimer);
    terraceTimer = window.setTimeout(() => {
      document.body.classList.remove('terrace-transitioning');
      terraceTimer = 0;
    }, 1250);
  };
  backgroundToggle?.addEventListener('pointerenter', () => {
    cleanViewPointerInside = true;
    updateCleanViewPreview();
  });
  backgroundToggle?.addEventListener('pointerleave', () => {
    cleanViewPointerInside = false;
    if (!cleanViewFocusActive) cleanViewHoverSuppressed = false;
    updateCleanViewPreview();
  });
  backgroundToggle?.addEventListener('focus', () => {
    cleanViewFocusActive = true;
    updateCleanViewPreview();
  });
  backgroundToggle?.addEventListener('blur', () => {
    cleanViewFocusActive = false;
    if (!cleanViewPointerInside) cleanViewHoverSuppressed = false;
    updateCleanViewPreview();
  });
  backgroundToggle?.addEventListener('click', () => {
    setTerraceView(!cleanViewPinned);
  });
  const exitCleanView = () => {
    if (cleanViewPinned || document.body.classList.contains('terrace-view')) {
      setTerraceView(false);
      return;
    }
    cleanViewHoverSuppressed = cleanViewPointerInside || cleanViewFocusActive;
    updateCleanViewPreview();
  };
  document.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaY) > 0 && (cleanViewPinned || document.body.classList.contains('terrace-view') || document.body.classList.contains('clean-view-preview'))) exitCleanView();
  }, { capture: true, passive: true });
  sceneNavButtons.forEach((button) => button.addEventListener('click', exitCleanView));
  window.addEventListener('keydown', (event) => { if (event.key === 'Escape') exitCleanView(); });
  window.addEventListener('popstate', exitCleanView);
  window.addEventListener('hashchange', exitCleanView);
  const updateCityBackdrop = (cityPosition, opacity, cameraProgress = 1) => {
    if (cityBackdropLayers.some((layer) => !layer)) return;
    const currentIndex = Math.floor(cityPosition + 1e-7);
    const nextIndex = Math.min(cityScenes.length - 1, currentIndex + 1);
    const blend = smoothstep(0, 1, cityPosition - currentIndex);

    [currentIndex, nextIndex].forEach((cityIndex, layerIndex) => {
      const layer = cityBackdropLayers[layerIndex];
      if (cityBackdropIndices[layerIndex] !== cityIndex) {
        layer.style.backgroundImage = `url("${cityBackdropImages[cityIndex]}")`;
        layer.style.backgroundSize = '';
        layer.style.filter = '';
        cityBackdropIndices[layerIndex] = cityIndex;
        layer.classList.remove('is-ken-burns');
        layer.dataset.kenBurnsCity = '';
      }
      const layerBlend = layerIndex === 0 ? 1 - blend : blend;
      const layerOpacity = opacity * layerBlend;
      layer.style.opacity = layerOpacity.toFixed(3);
      const motionCity = String(cityIndex);
      const cloudRevealStillActive = cityIndex === 0 && cameraProgress < 1;
      if (cloudRevealStillActive && layer.classList.contains('is-ken-burns')) {
        layer.classList.remove('is-ken-burns');
        layer.dataset.kenBurnsCity = '';
      }
      if (layerOpacity >= .52 && layer.dataset.kenBurnsCity !== motionCity && !cloudRevealStillActive) {
        layer.classList.remove('is-ken-burns');
        void layer.offsetWidth;
        layer.dataset.kenBurnsCity = motionCity;
        layer.classList.add('is-ken-burns');
      } else if (layerOpacity < .04 && layer.classList.contains('is-ken-burns')) {
        layer.classList.remove('is-ken-burns');
        layer.dataset.kenBurnsCity = '';
      }
    });
  };
  const setCameraVar = (name, value, unit = '') => {
    document.body.style.setProperty(name, `${Number(value).toFixed(3)}${unit}`);
  };
  const applyCameraProgress = (progress) => {
    const descent = smoothstep(0, 1, progress);
    const ascent = smoothstep(6, 7, progress);
    const cameraJourney = descent * (1 - ascent);
    const cityVisibility = smoothstep(.76, .99, progress) * (1 - ascent);
    const cloudOpen = smoothstep(.76, 1, progress);
    const cloudOpacity = smoothstep(.55, .7, progress) * (1 - smoothstep(1, 1.12, progress));
    cloudParting?.classList.toggle('is-open', cloudOpen >= .999);
    const space = Math.max(1 - smoothstep(.02, .92, progress), smoothstep(6.08, 7, progress));
    const snow = smoothstep(.035, .3, progress) * (1 - smoothstep(6.05, 6.92, progress)) * .96;
    const cityPosition = cityPositionAt(progress);
    setCameraVar('--timeline-progress', progress / cameraProgressMax);
    // Keep each page paired with the city occupying most of the full-screen dissolve.
    let activeCity = Math.max(0, currentPopupCity);
    if (currentPopupCity < 0) activeCity = 0;
    else if (cameraMotionDirection > 0) {
      while (activeCity < cityScenes.length - 1 && cityPosition >= activeCity + .55) activeCity += 1;
    } else if (cameraMotionDirection < 0) {
      while (activeCity > 0 && cityPosition <= activeCity - .55) activeCity -= 1;
    }
    const labelBlend = 1;
    const sceneOpacity = smoothstep(0, .72, progress) * (1 - smoothstep(6.72, 7, progress));
    const streetVisibility = 1 - smoothstep(.12, .92, cityPosition);
    const newYorkTitleVisible = cityVisibility > .12 && cityPosition < .5;
    document.body.classList.toggle('new-york-title-sequence', newYorkTitleVisible);

    if (cameraReady && progress >= 5.85 && progress <= 6.25) finalCityVisited = true;
    if (progress < .08 && cameraTarget < .5) finalCityVisited = false;
    const showReturnMessage = finalCityVisited && cameraMotionDirection > 0 && progress >= 6.12;
    if (showReturnMessage !== returnMessageVisible) {
      returnMessageVisible = showReturnMessage;
      portfolioHeading.classList.toggle('return-message', showReturnMessage);
      document.body.classList.toggle('return-message-visible', showReturnMessage);
      portfolioHeading.setAttribute('aria-label', showReturnMessage ? '“SEE YOU AGAIN”' : 'PORTFOLIO');
      firstLine.textContent = showReturnMessage ? '“SEE YOU AGAIN”' : 'PORT';
      secondLine.textContent = showReturnMessage ? '' : 'FOLIO';
    }

    if (activeCity !== currentPopupCity) {
      currentPopupCity = activeCity;
      setActiveScenePage(activeCity);
      if (document.body.classList.contains('terrace-view')) setTerraceView(false);
    }

    setCameraVar('--scene-opacity', sceneOpacity);
    setCameraVar('--camera-angle', 40 * (1 - cameraJourney), 'deg');
    setCameraVar('--camera-offset', 24 * (1 - cameraJourney), 'vh');
    setCameraVar('--camera-depth', -180 * (1 - cameraJourney), 'px');
    setCameraVar('--camera-scale', 1 + .3 * (1 - cameraJourney));
    // The transitional sky belongs only to the space-to-NYC descent. Fully fade it
    // before the city panorama starts rotating, so it cannot leave a second skyline
    // or a horizontal edge over Osaka and the other city faces.
    setCameraVar('--sky-opacity', smoothstep(0, .4, progress) * (1 - smoothstep(.68, .98, progress)));
    setCameraVar('--panorama-yaw', 60 * cityPosition, 'deg');
    setCameraVar('--street-opacity', cityVisibility * .92 * streetVisibility);
    if (cityVisibility > .1) requestStreetSprites();
    setCameraVar('--city-offset', 4 * (1 - cityVisibility), 'vh');
    updateCityBackdrop(cityPosition, cityVisibility, progress);
    setCameraVar('--cloud-open', cloudOpen);
    setCameraVar('--cloud-opacity', cloudOpacity);
    if (cloudPartingBackLeft) cloudPartingBackLeft.style.transform = `translate3d(${-112 * cloudOpen}%, ${-3 * cloudOpen}vh, 0) scale(${1 + .18 * cloudOpen})`;
    if (cloudPartingBackRight) cloudPartingBackRight.style.transform = `translate3d(${112 * cloudOpen}%, ${-3 * cloudOpen}vh, 0) scale(${1 + .18 * cloudOpen})`;
    if (cloudPartingFrontLeft) cloudPartingFrontLeft.style.transform = `translate3d(${-138 * cloudOpen}%, ${7 * cloudOpen}vh, 0) scale(${1 + .62 * cloudOpen}) rotate(${-4 * cloudOpen}deg)`;
    if (cloudPartingFrontRight) cloudPartingFrontRight.style.transform = `translate3d(${138 * cloudOpen}%, ${7 * cloudOpen}vh, 0) scale(${1 + .62 * cloudOpen}) rotate(${4 * cloudOpen}deg)`;
    const newYorkBackdrop = cityBackdropLayers.find((layer, index) => layer && cityBackdropIndices[index] === 0);
    if (newYorkBackdrop) {
      const revealScale = 1.22 - .22 * cloudOpen;
      newYorkBackdrop.style.backgroundSize = `${(revealScale * 100).toFixed(2)}% ${(revealScale * 100).toFixed(2)}%`;
      newYorkBackdrop.style.filter = `blur(${(10 * (1 - cloudOpen)).toFixed(2)}px)`;
    }
    setCameraVar('--space-opacity', space);
    setCameraVar('--space-blur', 10 * (1 - space), 'px');
    setCameraVar('--space-scale', 1 + .12 * (1 - space));
    setCameraVar('--space-offset', -9 * (1 - space), 'vh');
    setCameraVar('--snowfall-opacity', snow);
    setCameraVar('--title-opacity', Math.max(1 - smoothstep(.22, .55, progress), smoothstep(6.35, 6.98, progress)));
    setCameraVar('--title-shift', -5 * descent * (1 - ascent), 'vh');
    setCameraVar('--popup-opacity', cityVisibility);
    setCameraVar('--popup-label-opacity', labelBlend);
    setCameraVar('--popup-lift', 56 * (1 - cityVisibility), 'px');
    setCameraVar('--popup-depth', 90 * (1 - cityVisibility), 'px');
    setCameraVar('--popup-angle', -9 * (1 - cityVisibility), 'deg');
    setCameraVar('--popup-scale', .94 + .06 * cityVisibility);
    setCameraVar('--view-button-opacity', cityVisibility);
    setCameraVar('--scene-nav-opacity', cityVisibility);
    if (sceneNav) {
      const navigationAvailable = cityVisibility > .58;
      sceneNav.style.pointerEvents = navigationAvailable ? 'auto' : 'none';
      sceneNav.inert = !navigationAvailable;
      sceneNav.setAttribute('aria-hidden', String(!navigationAvailable));
    }
    if (backgroundToggle) backgroundToggle.style.pointerEvents = cityVisibility > .78 ? 'auto' : 'none';

    document.body.classList.toggle('winter-camera-active', progress > .0005);
  };
  const advanceCamera = (timestamp) => {
    const duration = Math.max(1, cameraTransitionDuration);
    const fraction = clamp01((timestamp - cameraTransitionStartedAt) / duration);
    const openingDive = cameraMotionDirection > 0 && cameraTransitionFrom < 1 && cameraTarget <= 1;
    const eased = openingDive ? cubicBezierProgress(fraction) : fraction * fraction * (3 - 2 * fraction);
    cameraProgress = cameraTransitionFrom + (cameraTarget - cameraTransitionFrom) * eased;
    applyCameraProgress(cameraProgress);
    if (fraction < 1) {
      cameraFrame = window.requestAnimationFrame(advanceCamera);
      return;
    }
    cameraProgress = cameraTarget;
    cameraTransitionStartedAt = 0;
    cameraFrame = 0;
    applyCameraProgress(cameraProgress);
  };
  const setCameraTarget = (target, options = {}) => {
    const nextTarget = Math.max(0, Math.min(cameraProgressMax, target));
    if (nextTarget === cameraTarget && !cameraFrame) return;
    cameraMotionDirection = Math.sign(nextTarget - cameraProgress);
    if (!cameraMotionDirection) return;
    cameraTransitionFrom = cameraProgress;
    cameraTarget = nextTarget;
    cameraTransitionStartedAt = performance.now();
    const gradualSkyTravel = cameraMotionDirection > 0
      && ((cameraTransitionFrom < 1 && nextTarget <= 1) || (cameraTransitionFrom >= 6 && nextTarget > 6));
    const jumpDistance = Math.abs(nextTarget - cameraTransitionFrom);
    const navigationDuration = cameraMotionDirection > 0 && cameraTransitionFrom < 1
      ? 1300 + Math.max(0, jumpDistance - 1) * 170
      : 560 + Math.max(0, jumpDistance - 1) * 160;
    cameraTransitionDuration = reducedMotion.matches ? 1 : options.direct
      ? Math.min(1800, navigationDuration)
      : gradualSkyTravel ? 1300 : cameraMotionDirection > 0 ? 560 : 420;
    if (!cameraFrame && cameraProgress !== cameraTarget) {
      cameraFrame = window.requestAnimationFrame(advanceCamera);
    }
  };
  const leaveSeoulAfterPause = () => {
    seoulPauseTimer = 0;
    if (!seoulPauseArmed || !seoulExitQueued || cameraTarget < 6 || cameraProgress < 5.999) return;
    seoulPauseArmed = false;
    seoulExitQueued = false;
    setCameraTarget(7);
  };
  const queueSeoulExit = () => {
    seoulExitQueued = true;
    if (cameraTarget >= 6 && cameraProgress >= 5.999 && !seoulPauseTimer) {
      seoulPauseTimer = window.setTimeout(leaveSeoulAfterPause, 180);
    }
  };
  const clearSeoulPause = () => {
    seoulPauseArmed = false;
    seoulExitQueued = false;
    if (seoulPauseTimer) window.clearTimeout(seoulPauseTimer);
    seoulPauseTimer = 0;
  };
  backToTopButton?.addEventListener('click', () => {
    clearSeoulPause();
    if (document.body.classList.contains('terrace-view')) setTerraceView(false);
    setCameraTarget(0, { direct: true });
  });
  const requestCameraProgress = (delta) => {
    if (!cameraReady || !delta) return;
    const direction = Math.sign(delta);
    if (cameraFrame) {
      if (direction === cameraMotionDirection) return;
      if (cameraTarget === 6 && direction < 0) clearSeoulPause();
      setCameraTarget(cameraTarget - cameraMotionDirection);
      return;
    }
    if (direction > 0 && cameraTarget === 6 && seoulPauseArmed) {
      queueSeoulExit();
      return;
    }
    if (direction < 0 && cameraTarget === 6) clearSeoulPause();
    const nextTarget = Math.max(0, Math.min(cameraProgressMax, cameraTarget + direction));
    if (nextTarget === cameraTarget) return;
    if (nextTarget === 6) {
      seoulPauseArmed = true;
      seoulExitQueued = false;
      if (seoulPauseTimer) window.clearTimeout(seoulPauseTimer);
      seoulPauseTimer = 0;
    }
    setCameraTarget(nextTarget);
  };
  const stepCamera = (direction) => {
    if (!cameraReady || !direction) return;
    requestCameraProgress(Math.sign(direction));
  };
  sceneNavButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (!cameraReady) return;
      const pageIndex = Number(button.dataset.pageJump);
      if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= cityScenes.length) return;
      clearSeoulPause();
      if (document.body.classList.contains('terrace-view')) setTerraceView(false);
      setCameraTarget(pageIndex + 1, { direct: true });
    });
  });
  window.addEventListener('wheel', (event) => {
    if (!cameraReady) return;
    if (performance.now() < (Number(window.swissCarouselWheelLockUntil) || 0)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const multiplier = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1;
    const delta = event.deltaY * multiplier;
    if (!delta) return;
    event.preventDefault();
    wheelGestureDelta += delta;
    if (wheelGestureTimer) window.clearTimeout(wheelGestureTimer);
    wheelGestureTimer = window.setTimeout(() => {
      const gestureDelta = wheelGestureDelta;
      wheelGestureDelta = 0;
      wheelGestureTimer = 0;
      if (performance.now() < (Number(window.swissCarouselWheelLockUntil) || 0)) return;
      if (Math.abs(gestureDelta) >= 18) requestCameraProgress(Math.sign(gestureDelta));
    }, 72);
  }, { passive: false });
  let lastTouchY = null;
  let touchGestureActive = false;
  window.addEventListener('touchstart', (event) => {
    lastTouchY = event.touches[0]?.clientY ?? null;
    touchGestureActive = false;
  }, { passive: true });
  window.addEventListener('touchmove', (event) => {
    if (!cameraReady || lastTouchY === null || !event.touches[0]) return;
    const nextY = event.touches[0].clientY;
    const delta = lastTouchY - nextY;
    lastTouchY = nextY;
    if (!delta) return;
    event.preventDefault();
    if (!touchGestureActive) {
      touchGestureActive = true;
      stepCamera(delta);
    }
  }, { passive: false });
  window.addEventListener('touchend', () => {
    lastTouchY = null;
    touchGestureActive = false;
  }, { passive: true });
  window.addEventListener('touchcancel', () => {
    lastTouchY = null;
    touchGestureActive = false;
  }, { passive: true });
  window.addEventListener('keydown', (event) => {
    if (!cameraReady || event.repeat) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('button, input, textarea, select, [contenteditable="true"]')) return;
    const deltas = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
    const delta = event.key === ' ' ? (event.shiftKey ? -1 : 1) : deltas[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    stepCamera(delta);
  });
  const startWinterScene = (skipCamera = false) => {
    if (skipCamera) {
      cameraReady = false;
      cameraTarget = cameraProgressMax;
      cameraProgress = cameraProgressMax;
      cameraTransitionFrom = cameraProgressMax;
      cameraTransitionStartedAt = 0;
      cameraTransitionDuration = 0;
      cameraFrame = 0;
      document.body.classList.add('winter-camera-ready', 'winter-camera-active');
      applyCameraProgress(cameraProgressMax);
      return;
    }
    cameraTarget = 0;
    cameraProgress = 0;
    cameraTransitionFrom = 0;
    cameraTransitionStartedAt = 0;
    cameraFrame = 0;
    cameraReady = true;
    applyCameraProgress(0);
    document.body.classList.add('winter-camera-ready');
  };
  let fogStartedAt = 0;
  let fogWidth = 0;
  let fogHeight = 0;
  let fogScale = 1;
  const fogClouds = [
    { x: .16, y: .27, r: .48, phase: .3 },
    { x: .79, y: .24, r: .43, phase: 1.8 },
    { x: .69, y: .79, r: .5, phase: 3.1 },
    { x: .23, y: .77, r: .4, phase: 4.6 },
    { x: .5, y: .1, r: .38, phase: 5.4 }
  ];
  const inkBlots = [
    { x: .14, y: .29, delay: .02, radius: .24, phase: .4 },
    { x: .43, y: .22, delay: .14, radius: .28, phase: 1.8 },
    { x: .78, y: .34, delay: .25, radius: .26, phase: 3.2 },
    { x: .25, y: .69, delay: .34, radius: .27, phase: 4.7 },
    { x: .61, y: .67, delay: .18, radius: .3, phase: 5.9 },
    { x: .91, y: .77, delay: .46, radius: .23, phase: 7.1 }
  ];

  const resizeFog = () => {
    if (!fogCanvas || !fogContext) return;
    const bounds = fogCanvas.getBoundingClientRect();
    fogWidth = Math.max(1, bounds.width);
    fogHeight = Math.max(1, bounds.height);
    fogScale = Math.min(window.devicePixelRatio || 1, 1.35);
    fogCanvas.width = Math.round(fogWidth * fogScale);
    fogCanvas.height = Math.round(fogHeight * fogScale);
    fogContext.setTransform(fogScale, 0, 0, fogScale, 0, 0);
  };

  const drawInkFog = (now) => {
    if (!fogContext) return;
    const elapsed = now - fogStartedAt;
    const progress = Math.min(1, elapsed / fogDuration);
    const seconds = elapsed / 1000;
    const ctx = fogContext;
    const { width, height } = { width: fogWidth, height: fogHeight };

    ctx.setTransform(fogScale, 0, 0, fogScale, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    const inkOpacity = .76 - progress * .12;
    ctx.fillStyle = `rgba(2, 2, 8, ${inkOpacity})`;
    ctx.fillRect(0, 0, width, height);

    for (const cloud of fogClouds) {
      const radius = Math.max(width, height) * cloud.r;
      const x = width * cloud.x + Math.sin(seconds * .19 + cloud.phase) * width * .035;
      const y = height * cloud.y + Math.cos(seconds * .16 + cloud.phase) * height * .035;
      const mist = ctx.createRadialGradient(x, y, radius * .04, x, y, radius);
      mist.addColorStop(0, 'rgba(26, 28, 39, .2)');
      mist.addColorStop(.44, 'rgba(13, 14, 22, .13)');
      mist.addColorStop(1, 'rgba(3, 3, 8, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    for (const blot of inkBlots) {
      const localProgress = Math.max(0, Math.min(1, (progress - blot.delay) / (1 - blot.delay)));
      if (localProgress <= 0) continue;
      const spread = Math.pow(localProgress, 1.55);
      const centerX = width * blot.x;
      const centerY = height * blot.y;
      const radius = Math.min(width, height) * blot.radius * spread;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = .94;
      ctx.shadowColor = 'rgba(0, 0, 0, .8)';
      ctx.shadowBlur = Math.max(8, Math.min(24, radius * .08));

      const drawBlot = (x, y, blotRadius, phase) => {
        if (blotRadius < 1) return;
        ctx.beginPath();
        const points = 180;
        for (let i = 0; i <= points; i += 1) {
          const angle = i / points * Math.PI * 2;
          const edge = 1
            + Math.sin(angle * 3 + phase) * .075
            + Math.cos(angle * 5 - phase * 1.4) * .048
            + Math.sin(angle * 9 + phase * .7) * .026
            + Math.cos(angle * 15 - phase) * .012;
          const px = x + Math.cos(angle) * blotRadius * edge;
          const py = y + Math.sin(angle) * blotRadius * edge;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#000';
        ctx.fill();
      };

      drawBlot(centerX, centerY, radius, blot.phase);
      const satelliteDistance = radius * .67;
      const satelliteAngle = blot.phase * .9;
      drawBlot(centerX + Math.cos(satelliteAngle) * satelliteDistance, centerY + Math.sin(satelliteAngle) * satelliteDistance, radius * .22, blot.phase + 2);
      drawBlot(centerX + Math.cos(satelliteAngle + 2.45) * satelliteDistance * .78, centerY + Math.sin(satelliteAngle + 2.45) * satelliteDistance * .78, radius * .15, blot.phase + 4);
      ctx.restore();
    }

    if (progress < 1) {
      window.requestAnimationFrame(drawInkFog);
      return;
    }

    ctx.clearRect(0, 0, width, height);
    window.removeEventListener('resize', resizeFog);
    document.body.classList.add('cosmos-revealed');
    window.setTimeout(revealPortfolio, 500);
  };

  const startCosmosReveal = () => {
    document.body.classList.add('cosmos-entering');
    window.siteBgm?.startWithCosmos?.();
    if (!fogCanvas || !fogContext) {
      document.body.classList.add('cosmos-revealed');
      window.setTimeout(revealPortfolio, fogDuration);
      return;
    }
    resizeFog();
    fogStartedAt = performance.now();
    window.requestAnimationFrame(drawInkFog);
  };
  window.addEventListener('resize', resizeFog, { passive: true });

  const showPortfolio = () => {
    document.body.classList.add('cosmos-entering', 'cosmos-revealed');
    window.siteBgm?.startWithCosmos?.();
    helloOutput.textContent = '';
    helloHeading.classList.add('is-cleared');
    firstLine.textContent = 'PORT';
    secondLine.textContent = 'FOLIO';
    portfolioHeading.classList.add('is-complete');
    document.body.classList.add('portfolio-entering', 'intro-complete');
    startWinterScene(true);
  };

  if (reducedMotion.matches) {
    showPortfolio();
    return;
  }

  let helloIndex = 0;
  const typeHello = () => {
    helloIndex += 1;
    helloOutput.textContent = hello.slice(0, helloIndex);
    if (helloIndex === hello.length) {
      helloHeading.classList.add('is-complete');
      window.setTimeout(eraseHello, 1200);
      return;
    }
    window.setTimeout(typeHello, 125);
  };

  const eraseHello = () => {
    helloHeading.classList.add('is-erasing');
    let remaining = hello.length;

    const eraseNext = () => {
      remaining -= 1;
      helloOutput.textContent = hello.slice(0, remaining);
      if (remaining === 0) {
        window.setTimeout(() => {
          helloHeading.classList.add('is-cleared');
          startCosmosReveal();
        }, 120);
        return;
      }
      window.setTimeout(eraseNext, 62);
    };

    eraseNext();
  };

  const revealPortfolio = () => {
    firstLine.textContent = '';
    secondLine.textContent = '';
    document.body.classList.add('portfolio-entering');

    let index = 0;
    const typeNext = () => {
      if (index < 4) firstLine.textContent = portfolio.slice(0, index + 1);
      else secondLine.textContent = portfolio.slice(4, index + 1);
      index += 1;
      if (index < portfolio.length) {
        window.setTimeout(typeNext, 88);
      } else {
        portfolioHeading.classList.add('is-complete');
        window.setTimeout(() => {
          document.body.classList.add('intro-complete');
          window.setTimeout(() => startWinterScene(), 1050);
        }, 280);
      }
    };

    window.setTimeout(typeNext, 140);
  };

  window.setTimeout(typeHello, 320);
})();
