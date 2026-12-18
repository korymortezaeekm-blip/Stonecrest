// Stonecrest HR Services — Google Ads lead measurement, loaded only with the visitor's consent.
// Nothing here runs Google's tag until the visitor accepts. No contact form contents are ever sent.
(() => {
  const AW = 'AW-18553119649';
  const FORM_LEAD = AW + '/y-gUCOXz9s4dEKHH6I5F';   // "Stonecrest HR | Contact form | Confirmed"
  const CALL_LEAD = AW + '/cQw_COLz9s4dEKHH6I5F';   // "Stonecrest HR | Website call | 60 seconds"
  const PHONE = '(320) 228-1680';
  const CHOICE = 'sc_ads_consent', CLICK = 'sc_ad_click';

  const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const set = (s, k, v) => { try { s.setItem(k, v); } catch { /* storage blocked */ } };

  // Remember (for this browser tab only) that the visit started from a Google ad.
  const CLICK_IDS = ['gclid', 'gbraid', 'wbraid'];
  const here = new URLSearchParams(location.search);
  const ids = CLICK_IDS.filter((k) => here.get(k)).map((k) => [k, here.get(k)]);
  if (ids.length) set(sessionStorage, CLICK, JSON.stringify(ids));
  const fromAd = !!get(sessionStorage, CLICK);

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    // If the visitor moved to another page before answering, put the ad click id back so it is counted.
    try {
      const saved = JSON.parse(get(sessionStorage, CLICK) || '[]');
      const url = new URL(location.href);
      if (saved.length && !CLICK_IDS.some((k) => url.searchParams.get(k))) {
        saved.forEach(([k, v]) => url.searchParams.set(k, v));
        history.replaceState(history.state, '', url);
      }
    } catch { /* ignore */ }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', AW);
    window.gtag('config', CALL_LEAD, { phone_conversion_number: PHONE });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AW;
    document.head.appendChild(s);
    // Called by site.js only after the contact form has been delivered successfully.
    window.scTrackLead = () => window.gtag('event', 'conversion', { send_to: FORM_LEAD });
  };

  let bar = null;
  const close = () => { if (bar) { bar.remove(); bar = null; } };
  const choose = (yes) => {
    set(localStorage, CHOICE, yes ? 'granted' : 'denied');
    close();
    if (yes) load();
    else if (loaded) {
      window.gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied' });
      window.scTrackLead = null;
    }
    document.querySelectorAll('[data-consent-state]').forEach(show);
  };
  const open = () => {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Advertising measurement');
    bar.innerHTML =
      '<p><b>Okay to measure our ads?</b> If you accept, Google Ads will record whether an ad led to a call or a contact form being sent. ' +
      'What you write in the form is never shared. <a href="privacy.html#advertising">Privacy policy</a></p>' +
      '<div class="consent-actions"><button type="button" class="btn btn--ghost btn--sm" data-no>Decline</button>' +
      '<button type="button" class="btn btn--primary btn--sm" data-yes>Accept</button></div>';
    bar.querySelector('[data-yes]').addEventListener('click', () => choose(true));
    bar.querySelector('[data-no]').addEventListener('click', () => choose(false));
    document.body.appendChild(bar);
  };
  const show = (el) => {
    const c = get(localStorage, CHOICE);
    el.textContent = c === 'granted' ? 'You have accepted ad measurement on this device.'
      : c === 'denied' ? 'You have declined ad measurement on this device.'
      : 'You have not made a choice on this device, so ad measurement is off.';
  };

  const choice = get(localStorage, CHOICE);
  if (choice === 'granted') load();
  const ready = () => {
    if (!choice && fromAd) open();
    document.querySelectorAll('[data-consent-open]').forEach((b) => b.addEventListener('click', open));
    document.querySelectorAll('[data-consent-state]').forEach(show);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
