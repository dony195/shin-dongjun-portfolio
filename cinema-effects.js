(() => {
  const progressSource = document.body;
  const timecodeOutput = document.getElementById('timelineTimecode');
  if (!progressSource || !timecodeOutput) return;

  const frameRate = 24;
  const sequenceDurationSeconds = 60;
  const sequenceFrames = frameRate * sequenceDurationSeconds;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let displayedFrames = 0;
  let previousTime = performance.now();

  const pad = (value) => String(value).padStart(2, '0');
  const formatTimecode = (frameCount) => {
    const frame = Math.max(0, Math.min(sequenceFrames, Math.round(frameCount)));
    const totalSeconds = Math.floor(frame / frameRate);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;
    const frameNumber = frame % frameRate;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frameNumber)}`;
  };

  const updateTimecode = (now) => {
    const elapsed = Math.min(80, Math.max(0, now - previousTime));
    previousTime = now;
    const progress = Number.parseFloat(progressSource.style.getPropertyValue('--timeline-progress')) || 0;
    const targetFrames = Math.max(0, Math.min(1, progress)) * sequenceFrames;

    if (reduceMotion.matches) displayedFrames = targetFrames;
    else {
      const easing = 1 - Math.exp(-elapsed / 150);
      displayedFrames += (targetFrames - displayedFrames) * easing;
      if (Math.abs(targetFrames - displayedFrames) < .18) displayedFrames = targetFrames;
    }

    const nextValue = formatTimecode(displayedFrames);
    if (timecodeOutput.textContent !== nextValue) timecodeOutput.textContent = nextValue;
    window.requestAnimationFrame(updateTimecode);
  };

  window.requestAnimationFrame(updateTimecode);
})();

(() => {
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
  if (!finePointer.matches) return;
  const cursor = document.createElement('span');
  cursor.className = 'cinematic-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  const dot = document.createElement('span');
  dot.className = 'cinematic-cursor__dot';
  const ringTrack = document.createElement('span');
  ringTrack.className = 'cinematic-cursor__ring-track';
  const ring = document.createElement('span');
  ring.className = 'cinematic-cursor__ring';
  const label = document.createElement('span');
  label.className = 'cinematic-cursor__label';
  ring.append(label);
  ringTrack.append(ring);
  cursor.append(ringTrack, dot);
  document.body.append(cursor);
  document.documentElement.classList.add('has-cinematic-cursor');

  let targetX = -24;
  let targetY = -24;
  let ringX = targetX;
  let ringY = targetY;
  let frame = 0;
  let visible = false;
  const render = () => {
    frame = 0;
    ringX += (targetX - ringX) * .32;
    ringY += (targetY - ringY) * .32;
    ringTrack.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    if (Math.abs(targetX - ringX) + Math.abs(targetY - ringY) > .2) frame = requestAnimationFrame(render);
  };
  const move = (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
    if (!visible) {
      visible = true;
      cursor.classList.add('is-visible');
      ringX = targetX;
      ringY = targetY;
      ringTrack.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    }
    const target = event.target instanceof Element ? event.target : null;
    const parisFrame = target?.closest('.scene-page--featured.is-active .paris-video-frame');
    const swissProject = target?.closest('.scene-page--archive.is-active .swiss-project');
    const swissActive = swissProject?.classList.contains('is-active');
    const context = parisFrame ? 'WATCH FULL ▶' : swissProject ? (swissActive ? 'VIEW ↗' : 'SLIDE ↔') : '';
    const interactive = target?.closest('a, button, input, textarea, select, [role="button"]');
    label.textContent = context;
    cursor.classList.toggle('is-context', Boolean(context));
    cursor.classList.toggle('is-play', Boolean(parisFrame));
    cursor.classList.toggle('is-view', Boolean(swissProject && swissActive));
    cursor.classList.toggle('is-slide', Boolean(swissProject && !swissActive));
    cursor.classList.toggle('is-interactive', Boolean(interactive && !context));
    if (!frame) frame = requestAnimationFrame(render);
  };
  const hide = () => { visible = false; cursor.classList.remove('is-visible', 'is-context', 'is-play', 'is-view', 'is-slide'); };
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  finePointer.addEventListener?.('change', (event) => {
    if (!event.matches) {
      cursor.remove();
      document.documentElement.classList.remove('has-cinematic-cursor');
    }
  });
})();

(() => {
  const emailLink = document.querySelector('[data-copy-email]');
  const toast = document.getElementById('emailCopyToast');
  if (!emailLink || !toast) return;
  let toastTimer = 0;
  const copyText = async (value) => {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const input = document.createElement('textarea');
    input.value = value;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (!copied) throw new Error('Clipboard unavailable');
  };
  emailLink.addEventListener('click', async (event) => {
    event.preventDefault();
    try {
      await copyText(emailLink.dataset.copyEmail || emailLink.textContent.trim());
      toast.hidden = false;
      toast.classList.add('is-visible');
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        window.setTimeout(() => { toast.hidden = true; }, 220);
      }, 2000);
    } catch (error) {
      console.warn('[Portfolio] Could not copy the email address.', error);
    }
  });
})();
