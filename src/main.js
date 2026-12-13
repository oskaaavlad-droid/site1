import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/600.css';
import '@fontsource/roboto/700.css';
import './styles.css';
import { initSnow } from './snow.js';
import { initChat } from './chat.js';
import { initBrandRotator } from './brand-rotator.js';

function initReveals() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      element.classList.add('is-visible');
      observer.unobserve(element);
      const finishReveal = (event) => {
        if (event.propertyName !== 'opacity') return;
        element.classList.remove('reveal', 'is-visible');
        element.removeEventListener('transitionend', finishReveal);
      };
      element.addEventListener('transitionend', finishReveal);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -24px' });

  elements.forEach((element) => observer.observe(element));
}

initSnow();
initChat();
initBrandRotator();
initReveals();
