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
