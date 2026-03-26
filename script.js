/* ═══════════════════════════════════════════════════════
   JAZLINE EXPORTERS — MAIN SCRIPT
   CRO-Optimised interactions
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── STICKY NAV SHADOW ── */
(function initNav() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
})();

/* ── MOBILE MENU ── */
(function initMobileMenu() {
  const btn   = document.getElementById('mobileMenuBtn');
  const links = document.getElementById('navLinks');
  if (!btn || !links) return;

  btn.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ── SCROLL-TRIGGERED FADE UPS ── */
(function initFadeUp() {
  const els = document.querySelectorAll(
    '.pain-card, .guarantee-card, .audience-card, .case-card, .testimonial-card, .cert-badge, .cepa-stat-card, .number-item, .hero-copy, .hero-card'
  );

  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  els.forEach(el => el.classList.add('fade-up'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ── WORKING CEPA CALCULATOR ── */
(function initCEPACalculator() {
  const form      = document.getElementById('cepaCalcForm');
  const resultBox = document.getElementById('calcResult');
  const mfnRateEl = document.getElementById('mfnRate');
  const cepaRateEl= document.getElementById('cepaRate');
  const resMFN    = document.getElementById('resMFN');
  const resCEPA   = document.getElementById('resCEPA');
  const resSaving = document.getElementById('resSaving');
  const productEl = document.getElementById('calcProduct');
  const cifEl     = document.getElementById('calcCIF');

  if (!form) return;

  // Update rate display when product changes
  function updateRateDisplay() {
    const opt  = productEl.options[productEl.selectedIndex];
    const mfn  = parseFloat(opt.dataset.mfn  || 5);
    const cepa = parseFloat(opt.dataset.cepa || 0);
    if (mfnRateEl)  mfnRateEl.textContent  = mfn  + '%';
    if (cepaRateEl) cepaRateEl.textContent = cepa + '%';
  }
  productEl.addEventListener('change', updateRateDisplay);
  updateRateDisplay();

  function formatAED(val) {
    return 'AED ' + val.toLocaleString('en-AE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const cif  = parseFloat(cifEl.value);
    if (!cif || cif <= 0) {
      cifEl.focus();
      cifEl.style.borderColor = '#C0392B';
      setTimeout(() => cifEl.style.borderColor = '', 2000);
      return;
    }

    const opt      = productEl.options[productEl.selectedIndex];
    const mfnRate  = parseFloat(opt.dataset.mfn  || 5)  / 100;
    const cepaRate = parseFloat(opt.dataset.cepa || 0)  / 100;

    const mfnDuty  = cif * mfnRate;
    const cepaDuty = cif * cepaRate;
    const saving   = mfnDuty - cepaDuty;

    if (resMFN)    resMFN.textContent    = formatAED(mfnDuty);
    if (resCEPA)   resCEPA.textContent   = cepaDuty === 0 ? 'AED 0 (CEPA)' : formatAED(cepaDuty);
    if (resSaving) resSaving.textContent = formatAED(saving);

    resultBox.style.display = 'block';
    resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Track with Clarity
    if (window.clarity) {
      window.clarity('event', 'cepa_calculator_used', { cif, saving });
    }
  });
})();

/* ── CONTACT FORM ── */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('contactSubmitBtn');
  const successMsg = document.getElementById('formSuccess');
  const errorMsg   = document.getElementById('formError');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const name  = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const type  = form.querySelector('[name="type"]').value;

    if (!name || !email || !phone || !type) {
      errorMsg.style.display  = 'block';
      successMsg.style.display= 'none';
      setTimeout(() => errorMsg.style.display = 'none', 4000);
      return;
    }

    // Disable button + show loading state
    submitBtn.disabled     = true;
    submitBtn.textContent  = 'Sending…';

    // Build WhatsApp fallback URL
    const msg = encodeURIComponent(
      `Hi Jazline,\n\nName: ${name}\nPhone: ${phone}\nProduct: ${type}\nEmail: ${email}\n\nShipment details: ${form.querySelector('[name="message"]').value || 'N/A'}`
    );
    const waURL = `https://wa.me/971505050505?text=${msg}`;

    // Simulate form submission (replace with your backend endpoint)
    setTimeout(() => {
      submitBtn.disabled     = false;
      submitBtn.textContent  = 'Get Free Rate Quote — 4-Hour Response';
      errorMsg.style.display = 'none';
      successMsg.style.display= 'block';
      form.reset();

      // Track with Clarity
      if (window.clarity) {
        window.clarity('event', 'quote_form_submitted');
      }

      // Auto-redirect to WhatsApp after 2s as backup
      setTimeout(() => { window.open(waURL, '_blank'); }, 2000);
    }, 900);
  });
})();

/* ── STICKY CTA BAR (hide when contact section visible) ── */
(function initStickyCTA() {
  const bar     = document.getElementById('stickyCTA');
  const contact = document.getElementById('contact');
  if (!bar || !contact) return;

  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => { bar.style.display = entries[0].isIntersecting ? 'none' : ''; },
    { threshold: 0.1 }
  );
  observer.observe(contact);
})();

/* ── SMOOTH SCROLL FOR ANCHOR LINKS ── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = document.querySelector('.announcement-bar')
        ? document.querySelector('.announcement-bar').offsetHeight + document.getElementById('mainNav').offsetHeight
        : 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    });
  });
})();

/* ── CLARITY: TRACK KEY INTERACTIONS ── */
(function initClarityTracking() {
  if (!window.clarity) return;

  // Track CTA clicks
  document.querySelectorAll('.btn-gold, .btn-whatsapp, .btn-wa-outline').forEach(btn => {
    btn.addEventListener('click', () => {
      window.clarity('event', 'cta_clicked', { text: btn.textContent.trim().slice(0, 50) });
    });
  });

  // Track section visibility (scroll depth proxy)
  const sections = ['problems', 'guarantees', 'solutions', 'cepa', 'results', 'compare', 'cepa-calculator', 'contact'];
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        window.clarity('event', 'section_viewed', { section: id });
        obs.disconnect();
      }
    }, { threshold: 0.2 });
    obs.observe(el);
  });
})();

/* ── COUNT-UP ANIMATION FOR NUMBERS ── */
(function initCountUp() {
  const targets = document.querySelectorAll('.number-val, .cepa-stat-num, .hero-stat-num');
  if (!('IntersectionObserver' in window)) return;

  function countUp(el) {
    const text    = el.textContent.trim();
    const numMatch= text.match(/[\d,]+/);
    if (!numMatch) return;

    const rawNum  = parseInt(numMatch[0].replace(/,/g, ''), 10);
    if (isNaN(rawNum) || rawNum === 0) return;

    const prefix  = text.slice(0, text.indexOf(numMatch[0]));
    const suffix  = text.slice(text.indexOf(numMatch[0]) + numMatch[0].length);
    const duration= 1200;
    const steps   = 40;
    const stepTime= duration / steps;
    let current   = 0;
    let step      = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.round(rawNum * (step / steps));
      el.textContent = prefix + current.toLocaleString('en') + suffix;
      if (step >= steps) {
        clearInterval(timer);
        el.textContent = text; // restore original
      }
    }, stepTime);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  targets.forEach(el => observer.observe(el));
})();
