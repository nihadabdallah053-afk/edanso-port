/**
 * DR. EMMANUEL ASANTE — PORTFOLIO SCRIPT
 * Pure Vanilla JavaScript — No frameworks
 */

'use strict';

/* =============================================
   UTILITIES
   ============================================= */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* =============================================
   1. NAVBAR — STICKY + SCROLL HIGHLIGHT
   ============================================= */
(function initNavbar() {
  const navbar      = qs('#navbar');
  const hamburger   = qs('#hamburger');
  const navLinks    = qs('#nav-links');
  const allNavLinks = qsa('.nav-link');
  const sections    = qsa('section[id], main[id]');

  /* Scrolled state */
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    highlightActiveLink();
    toggleBackToTop();
  };

  /* Active nav highlight */
  const highlightActiveLink = () => {
    const scrollY = window.scrollY + 100;
    let current = '';
    sections.forEach(section => {
      if (section.offsetTop <= scrollY) current = section.id;
    });
    allNavLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  };

  /* Hamburger toggle */
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  /* Close menu on link click */
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* Close on outside click */
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* =============================================
   2. BACK TO TOP
   ============================================= */
function toggleBackToTop() {
  const btn = qs('#back-to-top');
  if (!btn) return;
  if (window.scrollY > 600) {
    btn.removeAttribute('hidden');
  } else {
    btn.setAttribute('hidden', '');
  }
}

(function initBackToTop() {
  const btn = qs('#back-to-top');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* =============================================
   3. SCROLL REVEAL ANIMATIONS
   ============================================= */
(function initScrollReveal() {
  const revealEls = qsa('.reveal-up, .reveal-left, .reveal-right');
  if (!revealEls.length) return;

  // Respect reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealEls.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));
})();

/* =============================================
   4. ANIMATED STATISTICS COUNTERS
   ============================================= */
(function initCounters() {
  const counters = qsa('.stat-number[data-target]');
  if (!counters.length) return;

  const easeOutQuad = t => t * (2 - t);
  const DURATION = 1800; // ms

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const start  = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      const value    = Math.floor(easeOutQuad(progress) * target);
      el.textContent = value >= 1000
        ? value.toLocaleString()
        : String(value);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target >= 1000 ? target.toLocaleString() : String(target);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
})();

/* =============================================
   5. TESTIMONIAL SLIDER / CAROUSEL
   ============================================= */
(function initTestimonials() {
  const slides  = qsa('.testimonial-slide');
  const dots    = qsa('.dot');
  const prevBtn = qs('#prevBtn');
  const nextBtn = qs('#nextBtn');
  if (!slides.length) return;

  let current   = 0;
  let autoTimer = null;
  const INTERVAL = 6000;

  const showSlide = (index) => {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
  };

  const startAuto = () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => showSlide(current + 1), INTERVAL);
  };

  prevBtn.addEventListener('click', () => { showSlide(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { showSlide(current + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { showSlide(i); startAuto(); });
  });

  /* Keyboard navigation */
  qs('.testimonial-wrapper').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { showSlide(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { showSlide(current + 1); startAuto(); }
  });

  /* Touch/swipe support */
  let touchStartX = 0;
  const track = qs('#testimonial-track');
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      showSlide(diff > 0 ? current + 1 : current - 1);
      startAuto();
    }
  }, { passive: true });

  startAuto();
  showSlide(0); // init first
})();

/* =============================================
   6. GALLERY LIGHTBOX
   ============================================= */
(function initLightbox() {
  const lightbox  = qs('#lightbox');
  const backdrop  = qs('#lightbox-backdrop');
  const closeBtn  = qs('#lightbox-close');
  const imgEl     = qs('#lightbox-image');
  const captionEl = qs('#lightbox-caption');
  const items     = qsa('.gallery-item');
  if (!lightbox) return;

  /* Colour maps for the CSS-generated gallery */
  const bgMap = {
    clinic:   'linear-gradient(135deg,#1a6e4e 0%,#2E8B57 100%)',
    assembly: 'linear-gradient(135deg,#0a3560 0%,#0F4C81 100%)',
    lab:      'linear-gradient(135deg,#2d4a6e 0%,#3a6491 100%)',
    ebola:    'linear-gradient(135deg,#4a2020 0%,#7a3535 100%)',
    faith:    'linear-gradient(135deg,#3d2a0e 0%,#D4A017 100%)',
    teaching: 'linear-gradient(135deg,#1e3a5f 0%,#2a5080 100%)',
  };

  const openLightbox = (item) => {
    const caption = item.dataset.caption || '';
    const thumb   = qs('.gallery-thumb', item);
    const bgKey   = thumb.dataset.bg;
    imgEl.style.background = bgMap[bgKey] || 'var(--primary)';
    imgEl.style.minHeight  = '360px';
    captionEl.textContent  = caption;
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
  };

  items.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  backdrop.addEventListener('click', closeLightbox);
  closeBtn.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightbox.hasAttribute('hidden')) closeLightbox();
  });
})();

/* =============================================
   7. CONTACT FORM VALIDATION
   ============================================= */
(function initContactForm() {
  const form      = qs('#contact-form');
  const submitBtn = qs('#submit-btn');
  const success   = qs('#form-success');
  if (!form) return;

  const rules = {
    name:    { required: true, minLength: 2, label: 'Full name' },
    email:   { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'Email address' },
    purpose: { required: true, label: 'Purpose of contact' },
    message: { required: true, minLength: 20, label: 'Message' },
    consent: { required: true, checkbox: true, label: 'Consent' },
  };

  const getError = (field, rule) => {
    const val = field.type === 'checkbox' ? field.checked : field.value.trim();
    if (rule.required && (rule.checkbox ? !val : !val)) return `${rule.label} is required.`;
    if (rule.minLength && val.length < rule.minLength) return `${rule.label} must be at least ${rule.minLength} characters.`;
    if (rule.pattern && !rule.pattern.test(val)) return `Please enter a valid ${rule.label.toLowerCase()}.`;
    return '';
  };

  const showError = (fieldId, msg) => {
    const field = qs(`#${fieldId}`);
    const errEl = qs(`#${fieldId}-error`);
    if (!field || !errEl) return;
    if (msg) {
      field.classList.add('error');
      errEl.textContent = msg;
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.classList.remove('error');
      errEl.textContent = '';
      field.removeAttribute('aria-invalid');
    }
  };

  /* Live validation on blur */
  Object.keys(rules).forEach(id => {
    const field = qs(`#${id}`);
    if (!field) return;
    const validate = () => showError(id, getError(field, rules[id]));
    field.addEventListener('blur', validate);
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validate();
    });
  });

  /* Submit */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    let firstError = null;

    Object.keys(rules).forEach(id => {
      const field = qs(`#${id}`);
      if (!field) return;
      const msg = getError(field, rules[id]);
      showError(id, msg);
      if (msg) {
        valid = false;
        if (!firstError) firstError = field;
      }
    });

    if (!valid) {
      firstError?.focus();
      return;
    }

    /* Simulate async submission */
    submitBtn.disabled = true;
    const btnText = qs('.btn-text', submitBtn);
    btnText.textContent = 'Sending…';

    await new Promise(r => setTimeout(r, 1600));

    form.style.display = 'none';
    success.removeAttribute('hidden');
  });
})();

/* =============================================
   8. FOOTER YEAR
   ============================================= */
(function setFooterYear() {
  const el = qs('#footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* =============================================
   9. SMOOTH SCROLL POLYFILL FOR OLDER BROWSERS
   ============================================= */
(function smoothScrollLinks() {
  qsa('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = qs(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* =============================================
   10. KEYBOARD ACCESSIBILITY — FOCUS TRAP LIGHTBOX
   ============================================= */
(function lightboxFocusTrap() {
  const lightbox = qs('#lightbox');
  if (!lightbox) return;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || lightbox.hasAttribute('hidden')) return;
    const focusable = qsa('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', lightbox);
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();