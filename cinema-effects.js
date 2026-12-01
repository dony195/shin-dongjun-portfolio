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
