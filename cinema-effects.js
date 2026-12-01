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
  const label = document.createElement('span');
  label.className = 'cinematic-cursor__label';
  cursor.append(label);
  document.body.append(cursor);

  let targetX = -24;
  let targetY = -24;
  let currentX = targetX;
  let currentY = targetY;
  let frame = 0;
  let visible = false;
  const render = () => {
    frame = 0;
    currentX += (targetX - currentX) * .28;
    currentY += (targetY - currentY) * .28;
    cursor.style.transform = `translate3d(${currentX + 13}px, ${currentY + 13}px, 0) translate(-50%, -50%)`;
    if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > .2) frame = requestAnimationFrame(render);
  };
  const move = (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) { visible = true; cursor.classList.add('is-visible'); }
    const target = event.target instanceof Element ? event.target : null;
    const parisFrame = target?.closest('.scene-page--featured.is-active .paris-video-frame');
    const swissMedia = target?.closest('.scene-page--archive.is-active .swiss-project.is-active .swiss-project__media');
    const context = parisFrame ? 'PLAY ▶' : swissMedia ? 'VIEW ↗' : '';
    label.textContent = context;
    cursor.classList.toggle('is-context', Boolean(context));
    cursor.classList.toggle('is-paris', Boolean(parisFrame));
    cursor.classList.toggle('is-swiss', Boolean(swissMedia));
    if (!frame) frame = requestAnimationFrame(render);
  };
  const hide = () => { visible = false; cursor.classList.remove('is-visible', 'is-context', 'is-paris', 'is-swiss'); };
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  finePointer.addEventListener?.('change', (event) => { if (!event.matches) cursor.remove(); });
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
