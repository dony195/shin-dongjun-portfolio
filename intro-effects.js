(() => {
  const canvas = document.querySelector('.intro-title-canvas');
  const stroke = document.querySelector('.intro-title-svg__stroke');
  const title = document.querySelector('.scene-page--intro .intro-page-title');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const context = canvas?.getContext('2d', { alpha: true });
  if (!canvas || !stroke || !title || !context || reduceMotion.matches) return;

  const colors = ['#FF4D00', '#FFD54F', '#FFF2CC'];
  const particles = [];
  let frame = 0;
  let active = false;
  let startedAt = 0;
  let previousAt = 0;
  let pixelRatio = 1;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const resizeCanvas = () => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };

  const emitSparks = (x, y, count) => {
    for (let index = 0; index < count && particles.length < 640; index += 1) {
      const life = .22 + Math.random() * .46;
      particles.push({
        x: x + (Math.random() - .5) * 7,
        y: y + (Math.random() - .5) * 16,
        vx: -105 + Math.random() * 300,
        vy: -190 + Math.random() * 250,
        gravity: 190 + Math.random() * 240,
        drag: .965 + Math.random() * .025,
        age: 0,
        life,
        size: .7 + Math.random() * 1.8,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  };

  const drawParticles = (deltaSeconds) => {
    const bounds = canvas.getBoundingClientRect();
    context.clearRect(0, 0, bounds.width, bounds.height);
    context.globalCompositeOperation = 'lighter';

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.age += deltaSeconds;
      if (particle.age >= particle.life) {
        particles.splice(index, 1);
        continue;
      }

      const drag = particle.drag ** (deltaSeconds * 60);
      particle.vx *= drag;
      particle.vy = particle.vy * drag + particle.gravity * deltaSeconds;
      const oldX = particle.x;
      const oldY = particle.y;
      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;

      const fade = 1 - particle.age / particle.life;
      context.globalAlpha = fade;
      context.strokeStyle = particle.color;
      context.fillStyle = particle.color;
      context.lineWidth = particle.size;
      context.shadowColor = particle.color;
      context.shadowBlur = 8 * fade;
      context.beginPath();
      context.moveTo(oldX, oldY);
      context.lineTo(particle.x, particle.y);
      context.stroke();
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * .65, 0, Math.PI * 2);
      context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;
    context.globalCompositeOperation = 'source-over';
  };

  const animate = (now) => {
    if (!active) return;
    if (!previousAt) previousAt = now;
    const deltaSeconds = Math.min((now - previousAt) / 1000, .04);
    previousAt = now;
    const elapsed = now - startedAt;

    if (elapsed <= 1300) {
      const rawOffset = Number.parseFloat(getComputedStyle(stroke).strokeDashoffset);
      const reveal = clamp(1 - (Number.isFinite(rawOffset) ? rawOffset : 5200) / 5200, 0, 1);
      const svg = stroke.ownerSVGElement;
      const svgBounds = svg.getBoundingClientRect();
      const pathBounds = stroke.getBBox();
      const canvasBounds = canvas.getBoundingClientRect();
      const endpointX = svgBounds.left + (pathBounds.x + pathBounds.width * reveal) * (svgBounds.width / 1000);
      const penWave = Math.sin(reveal * Math.PI * 7) * pathBounds.height * .19
        + Math.sin(reveal * Math.PI * 3.2) * pathBounds.height * .08;
      const endpointY = svgBounds.top + (pathBounds.y + pathBounds.height * .56 + penWave) * (svgBounds.height / 180);
      emitSparks(endpointX - canvasBounds.left, endpointY - canvasBounds.top, reveal > 0 ? 12 : 7);
    }

    drawParticles(deltaSeconds);
    if (elapsed < 2000 || particles.length) frame = window.requestAnimationFrame(animate);
    else {
      context.clearRect(0, 0, canvas.width, canvas.height);
      frame = 0;
    }
  };

  const start = () => {
    if (active) return;
    active = true;
    startedAt = performance.now();
    previousAt = 0;
    particles.length = 0;
    resizeCanvas();
    frame = window.requestAnimationFrame(animate);
  };

  const stop = () => {
    active = false;
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    particles.length = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };

  const syncSequence = () => {
    if (document.body.classList.contains('new-york-title-sequence')) start();
    else stop();
  };

  const observer = new MutationObserver(syncSequence);
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', resizeCanvas, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(resizeCanvas).observe(title);
  syncSequence();
})();
