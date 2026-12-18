// Stonecrest HR Services — small progressive enhancements. The site works without this file.
(() => {
  const header = document.getElementById('site-header');
  const toggle = header.querySelector('.nav-toggle');
  const mobileCta = document.getElementById('mobile-cta');

  // Header turns solid once the page scrolls; sticky mobile CTA appears after the hero.
  const progress = document.createElement('span');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  header.appendChild(progress);
  const onScroll = () => {
    header.classList.toggle('is-solid', window.scrollY > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    if (mobileCta) {
      const nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 320;
      mobileCta.classList.toggle('is-shown', window.scrollY > 520 && !nearEnd);
    }
  };
  if (mobileCta) document.body.classList.add('has-mobile-cta');
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));

  // Reveal on scroll
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => {
      // Stagger items that sit side by side (cards in a grid) unless the page already set a delay.
      if (!el.style.getPropertyValue('--d') && el.parentElement) {
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
        if (sibs.length > 1) el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 0.08 + 's');
      }
      io.observe(el);
    });
  } else {
    els.forEach((el) => el.classList.add('is-in'));
  }

  // Services accordion: open the service named in the URL hash (e.g. services.html#fractional).
  const openFromHash = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'start' }); }
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
  window.addEventListener('load', openFromHash);

  // Pointer effects: desktop mouse only, and never when the visitor asks for reduced motion.
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !calm) {
    // Run a handler at most once per animation frame.
    const framed = (fn) => {
      let ev = null;
      return (e) => {
        if (!ev) requestAnimationFrame(() => { fn(ev); ev = null; });
        ev = e;
      };
    };

    // Smooth scrolling for mouse wheels: glide to the new position instead of jumping.
    // Trackpads (small deltas) already scroll smoothly, so they are left to the browser.
    let goal = window.scrollY, gliding = 0;
    const stopGlide = () => { cancelAnimationFrame(gliding); gliding = 0; };
    const glide = () => {
      const gap = goal - window.scrollY;
      // Browsers may round scroll positions to whole pixels, so never take a step smaller than one.
      if (Math.abs(gap) <= 1) { window.scrollTo({ top: goal, behavior: 'instant' }); gliding = 0; return; }
      const step = gap * 0.14;
      window.scrollTo({ top: window.scrollY + (Math.abs(step) < 1 ? Math.sign(gap) : step), behavior: 'instant' });
      gliding = requestAnimationFrame(glide);
    };
    const scrollsItself = (el) => {
      for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) return true;
      }
      return false;
    };
    window.addEventListener('wheel', (e) => {
      const px = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
          Math.abs(px) < 50 || header.classList.contains('is-open') || scrollsItself(e.target)) { stopGlide(); return; }
      e.preventDefault();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (!gliding) goal = window.scrollY;
      goal = Math.max(0, Math.min(max, goal + px));
      if (!gliding) gliding = requestAnimationFrame(glide);
    }, { passive: false });
    // Anything else that moves the page (keys, scrollbar, links, touch) takes over at once.
    ['keydown', 'pointerdown', 'touchstart', 'hashchange'].forEach((t) => window.addEventListener(t, stopGlide, { passive: true }));

    // Magnetic buttons: lean a few pixels toward the cursor.
    document.querySelectorAll('.btn').forEach((btn) => {
      if (btn.closest('.form, .mobile-cta')) return;
      btn.classList.add('magnetic');
      btn.addEventListener('pointermove', framed((e) => {
        const b = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - b.left - b.width / 2) * 0.22).toFixed(1) + 'px');
        btn.style.setProperty('--my', ((e.clientY - b.top - b.height / 2) * 0.3).toFixed(1) + 'px');
        if (!btn.matches(':hover')) { btn.style.removeProperty('--mx'); btn.style.removeProperty('--my'); }
      }));
      btn.addEventListener('pointerleave', () => {
        btn.style.removeProperty('--mx');
        btn.style.removeProperty('--my');
      });
    });

    // Cursor spotlight on the dark sections.
    document.querySelectorAll('.hero, .cta, .dark').forEach((sec) => {
      if (sec.closest('.site-footer')) return;
      const spot = document.createElement('span');
      spot.className = 'spotlight';
      spot.setAttribute('aria-hidden', 'true');
      sec.classList.add('has-spot');
      sec.appendChild(spot);
      sec.addEventListener('pointermove', framed((e) => {
        const b = sec.getBoundingClientRect();
        spot.style.setProperty('--sx', (e.clientX - b.left) + 'px');
        spot.style.setProperty('--sy', (e.clientY - b.top) + 'px');
        spot.classList.add('is-on');
      }));
      sec.addEventListener('pointerleave', () => spot.classList.remove('is-on'));
    });

    // Tilt cards, with a soft glow that follows the cursor.
    document.querySelectorAll('.card, .app').forEach((card) => {
      const glow = document.createElement('span');
      glow.className = 'card-glow';
      glow.setAttribute('aria-hidden', 'true');
      card.classList.add('tilt');
      card.appendChild(glow);
      card.addEventListener('pointermove', framed((e) => {
        if (!card.matches(':hover')) return;
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        card.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        card.classList.add('is-tilting');
      }));
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  // Contact form: posts to the configured endpoint, or opens the visitor's email app if none is set.
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const say = (msg, kind) => {
    status.hidden = false;
    status.textContent = msg;
    status.className = 'form-status ' + (kind || '');
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // honeypot
    delete data.website;
    const endpoint = form.dataset.endpoint;
    const to = form.dataset.email;

    if (!endpoint) {
      const lines = [
        'Name: ' + data.name, 'Company: ' + data.company, 'Email: ' + data.email,
        'Phone: ' + (data.phone || '—'), 'City: ' + (data.city || '—'),
        'Approx. employees: ' + (data.team || '—'), 'Interested in: ' + (data.help || '—'),
        '', data.message || '',
      ];
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Discovery call request — ' + data.company) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      say('Your email app should now be open with your note ready to send. If it didn’t open, email us at ' + to + '.', 'is-ok');
      return;
    }

    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: 'Website note from ' + data.name + ' — ' + data.company,
          _template: 'table',
          _captcha: 'false',
          Name: data.name, Company: data.company, email: data.email,
          Phone: data.phone || '—', City: data.city || '—',
          'Approx. employees': data.team || '—', 'Interested in': data.help || '—',
          Message: data.message || '—',
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || String(out.success) !== 'true') throw new Error(res.status);
      form.reset();
      // Tell Google Ads a lead came in (only if the visitor accepted ad measurement; no form contents are sent).
      if (typeof window.scTrackLead === 'function') window.scTrackLead();
      say('Thank you — your note is in. We’ll reply within one business day to set up your discovery call.', 'is-ok');
    } catch {
      say('Something went wrong sending your note. Please email us at ' + to + (form.dataset.phone ? ' or call ' + form.dataset.phone : '') + '.', 'is-err');
    } finally {
      btn.disabled = false;
    }
  });
})();
