import { initProjects } from './components/projects.js?v=inline-catalog';
import { initMotion } from './components/motion.js';
import { initContact } from './components/contact.js';
import { initScrollTop } from './components/scroll-top.js';
import { initSmoothScroll } from './components/smooth-scroll.js';

initProjects();
initMotion();
initContact();
initScrollTop();
initSmoothScroll();

const copyrightYear = document.querySelector('[data-current-year]');
if (copyrightYear) copyrightYear.textContent = String(new Date().getFullYear());
