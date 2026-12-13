const TAU = Math.PI * 2;
const MAX_DPR = 2;

const randomBetween = (min, max) => min + Math.random() * (max - min);

/** Draws a crystalline six-arm snowflake into a cached sprite. */
function createSnowSprite(radius, blur, dpr) {
  const glow = radius * 1.8 + 5;
  const padding = glow + blur * 3 + 4;
  const logicalSize = Math.ceil((radius + padding) * 2);
  const sharp = document.createElement('canvas');
  sharp.width = Math.ceil(logicalSize * dpr);
  sharp.height = Math.ceil(logicalSize * dpr);

  const ctx = sharp.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.translate(logicalSize / 2, logicalSize / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawGeometry = () => {
    ctx.beginPath();
    for (let arm = 0; arm < 6; arm += 1) {
      const angle = (arm * TAU) / 6;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      ctx.moveTo(0, 0);
      ctx.lineTo(cos * radius, sin * radius);

      for (const [position, length] of [[0.52, 0.28], [0.78, 0.22]]) {
        const x = cos * radius * position;
        const y = sin * radius * position;
        for (const direction of [-1, 1]) {
          const branchAngle = angle + direction * (Math.PI / 3);
          ctx.moveTo(x, y);
          ctx.lineTo(
            x + Math.cos(branchAngle) * radius * length,
            y + Math.sin(branchAngle) * radius * length,
          );
        }
      }
    }

    // Small hexagonal heart, characteristic of the flakes in the reference.
    for (let point = 0; point <= 6; point += 1) {
      const angle = (point * TAU) / 6;
      const x = Math.cos(angle) * radius * 0.22;
      const y = Math.sin(angle) * radius * 0.22;
      if (point === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };

  const haloRadius = radius * 2.35 + 2;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius);
  halo.addColorStop(0, 'rgba(83, 181, 255, 0.24)');
  halo.addColorStop(0.42, 'rgba(83, 181, 255, 0.09)');
  halo.addColorStop(1, 'rgba(83, 181, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloRadius, 0, TAU);
  ctx.fill();

  ctx.shadowColor = 'rgba(79, 173, 255, 0.95)';
  ctx.shadowBlur = glow * dpr;
  ctx.strokeStyle = 'rgba(147, 213, 252, 0.9)';
  ctx.lineWidth = Math.max(0.75, radius * 0.16);
  drawGeometry();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(215, 241, 255, 0.76)';
  ctx.lineWidth = Math.max(0.38, radius * 0.065);
  drawGeometry();
  ctx.stroke();

  ctx.fillStyle = 'rgba(226, 246, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.55, radius * 0.1), 0, TAU);
  ctx.fill();

  if (blur <= 0) return { canvas: sharp, logicalSize };

  const softened = document.createElement('canvas');
  softened.width = sharp.width;
  softened.height = sharp.height;
  const softCtx = softened.getContext('2d');
  softCtx.filter = `blur(${blur * dpr}px)`;
  softCtx.drawImage(sharp, 0, 0);
  return { canvas: softened, logicalSize };
}

function makeFlake(width, height, initial = false) {
  const layer = Math.random();
  let radius;
  let alpha;
  let speed;
  let blur;

  if (layer < 0.2) {
    radius = randomBetween(2.2, 4.8);
    alpha = randomBetween(0.14, 0.3);
    speed = randomBetween(10, 18);
    blur = randomBetween(0.65, 1.5);
  } else if (layer < 0.68) {
    radius = randomBetween(3.6, 6.1);
    alpha = randomBetween(0.34, 0.64);
    speed = randomBetween(16, 27);
    blur = randomBetween(0, 0.35);
  } else {
    radius = randomBetween(5.8, 8.8);
    alpha = randomBetween(0.58, 0.88);
    speed = randomBetween(23, 36);
    blur = 0;
  }

  return {
    x: randomBetween(16, Math.max(17, width - 16)),
    y: initial ? randomBetween(-20, height + 10) : randomBetween(-75, -18),
    radius: Math.round(radius),
    alpha,
    speed,
    blur: Math.round(blur * 4) / 4,
    phase: randomBetween(0, TAU),
    sway: randomBetween(4, 17),
    swaySpeed: randomBetween(0.25, 0.65),
    drift: randomBetween(-2.2, 2.2),
    rotation: randomBetween(0, TAU),
    rotationSpeed: randomBetween(-0.075, 0.075),
  };
}

export function initSnow() {
  const canvas = document.querySelector('#snow-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = new Map();
  let flakes = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frameId = 0;
  let lastTime = 0;
  let resizeTimer;

  const getSprite = (radius, blur) => {
    const key = `${radius}:${blur}`;
    if (!sprites.has(key)) sprites.set(key, createSnowSprite(radius, blur, dpr));
    return sprites.get(key);
  };

  const drawFlake = (flake, time) => {
    const sprite = getSprite(flake.radius, flake.blur);
    const x = flake.x + Math.sin(time * flake.swaySpeed + flake.phase) * flake.sway;

    ctx.save();
    ctx.globalAlpha = flake.alpha;
    ctx.translate(x, flake.y);
    ctx.rotate(flake.rotation);
    ctx.drawImage(
      sprite.canvas,
      -sprite.logicalSize / 2,
      -sprite.logicalSize / 2,
      sprite.logicalSize,
      sprite.logicalSize,
    );
    ctx.restore();
  };

  const resize = () => {
    const oldWidth = width || window.innerWidth;
    const oldHeight = height || window.innerHeight;
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sprites.clear();

    const targetCount = Math.max(18, Math.min(42, Math.round((width * height) / 27000)));
    if (!flakes.length) {
      flakes = Array.from({ length: targetCount }, () => makeFlake(width, height, true));
    } else {
      for (const flake of flakes) {
        flake.x = (flake.x / oldWidth) * width;
        flake.y = (flake.y / oldHeight) * height;
      }
      while (flakes.length < targetCount) flakes.push(makeFlake(width, height, true));
      flakes.length = targetCount;
    }

    if (reduceMotion.matches) {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach((flake) => drawFlake(flake, 0));
    }
  };

  const tick = (now) => {
    if (document.hidden || reduceMotion.matches) {
      frameId = 0;
      return;
    }

    const delta = Math.min((now - lastTime) / 1000 || 0, 0.05);
    const time = now / 1000;
    lastTime = now;
    ctx.clearRect(0, 0, width, height);

    for (let index = 0; index < flakes.length; index += 1) {
      const flake = flakes[index];
      flake.y += flake.speed * delta;
      flake.x += flake.drift * delta;
      flake.rotation += flake.rotationSpeed * delta;

      if (flake.y > height + 30 || flake.x < -60 || flake.x > width + 60) {
        flakes[index] = makeFlake(width, height);
      }
      drawFlake(flakes[index], time);
    }

    frameId = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!frameId && !document.hidden && !reduceMotion.matches) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  };

  const handleMotionPreference = () => {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    resize();
    start();
  };

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  }, { passive: true });
  document.addEventListener('visibilitychange', start);
  reduceMotion.addEventListener('change', handleMotionPreference);

  resize();
  start();
}
