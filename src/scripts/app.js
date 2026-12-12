import Alpine from 'alpinejs';
import { siteNav } from './areas/site-nav.js';
import { projectFilters } from './areas/project-filters.js';
import { cvCheckout } from './areas/cv-checkout.js';
import { copyEmail } from './areas/copy-email.js';
import { cardTilt } from './areas/card-tilt.js';
import { toc } from './areas/toc.js';

Alpine.data('siteNav', siteNav);
Alpine.data('projectFilters', projectFilters);
Alpine.data('cvCheckout', cvCheckout);
Alpine.data('copyEmail', copyEmail);
Alpine.data('cardTilt', cardTilt);
Alpine.data('toc', toc);
window.Alpine = Alpine;
Alpine.start();

// The timeline starts after the document is parsed, on any page that renders it.
if (document.getElementById('interactive-timeline') && window.TimelineComponent) {
  window.timelineInstance = new window.TimelineComponent('interactive-timeline');
}
