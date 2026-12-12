// Stonecrest HR Services — small progressive enhancements. The site works without this file.
(() => {
  const header = document.getElementById('site-header');
  const toggle = header.querySelector('.nav-toggle');
  const mobileCta = document.getElementById('mobile-cta');

  // Header turns solid once the page scrolls; sticky mobile CTA appears after the hero.
  const onScroll = () => {
    header.classList.toggle('is-solid', window.scrollY > 24);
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
    els.forEach((el) => io.observe(el));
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
      say('Thank you — your note is in. We’ll reply within one business day to set up your discovery call.', 'is-ok');
    } catch {
      say('Something went wrong sending your note. Please email us at ' + to + (form.dataset.phone ? ' or call ' + form.dataset.phone : '') + '.', 'is-err');
    } finally {
      btn.disabled = false;
    }
  });
})();
