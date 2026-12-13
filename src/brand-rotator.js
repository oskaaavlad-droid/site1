const BRANDS = [
  'Ubilart Production',
  'Ubilart Technology',
  'Ubilart Media Production',
];

const ROTATION_INTERVAL_MS = 4000;
const EXIT_DURATION_MS = 280;

export function initBrandRotator() {
  const text = document.querySelector('[data-brand-text]');
  if (!text) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentIndex = 0;
  let rotationTimer;
  let exitTimer;

  const clearTimers = () => {
    clearTimeout(rotationTimer);
    clearTimeout(exitTimer);
  };

  const scheduleRotation = () => {
    clearTimeout(rotationTimer);
    if (document.hidden || reducedMotion.matches) return;
    rotationTimer = setTimeout(rotateBrand, ROTATION_INTERVAL_MS);
  };

  const rotateBrand = () => {
    text.classList.add('is-leaving');
    exitTimer = setTimeout(() => {
      currentIndex = (currentIndex + 1) % BRANDS.length;
      text.textContent = BRANDS[currentIndex];
      text.classList.remove('is-leaving');
      text.classList.add('is-entering');

      // Flush the entrance position before restoring the transition.
      void text.offsetWidth;
      text.classList.remove('is-entering');
      scheduleRotation();
    }, EXIT_DURATION_MS);
  };

  const settleAndSchedule = () => {
    clearTimers();
    text.classList.remove('is-leaving', 'is-entering');
    scheduleRotation();
  };

  const handleMotionPreference = () => {
    if (reducedMotion.matches) {
      currentIndex = 0;
      text.textContent = BRANDS[currentIndex];
    }
    settleAndSchedule();
  };

  document.addEventListener('visibilitychange', settleAndSchedule);
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', handleMotionPreference);
  } else {
    reducedMotion.addListener(handleMotionPreference);
  }

  scheduleRotation();
}
