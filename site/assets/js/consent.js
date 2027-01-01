// Stonecrest HR Services — Google Ads lead measurement for visitors who arrive from one of our ads.
// Visitors can turn it off on the privacy page. No contact form contents are ever sent.
(() => {
  const AW = 'AW-18553119649';
  const FORM_LEAD = AW + '/y-gUCOXz9s4dEKHH6I5F';   // "Stonecrest HR | Contact form | Confirmed"
  const CALL_LEAD = AW + '/cQw_COLz9s4dEKHH6I5F';   // "Stonecrest HR | Website call | 60 seconds"
  const BOOKING = AW + '/kCODCLjsrdodEKHH6I5F';     // "Stonecrest HR | Booking calendar | Started" (observe only)
  const PHONE = '(320) 228-1680';
  const CHOICE = 'sc_ads_consent', CLICK = 'sc_ad_click', BOOKED = 'sc_booking_started';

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
    // Keep the ad click id on the address so it is counted.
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
    watchBooking();
  };

  // The booking calendar is Google's own page inside ours, so we can't see a finished booking.
  // We count, once per visit, that someone clicked into the calendar or opened it in a new tab.
  const startedBooking = () => {
    if (state() === 'denied' || get(sessionStorage, BOOKED)) return;
    set(sessionStorage, BOOKED, '1');
    window.gtag('event', 'conversion', { send_to: BOOKING });
  };
  const watchBooking = () => {
    // Clicking inside an embedded page moves focus to it, which this page sees as losing focus.
    window.addEventListener('blur', () => setTimeout(() => {
      const el = document.activeElement;
      if (el && el.tagName === 'IFRAME' && el.closest('.booking-embed')) startedBooking();
    }));
    document.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('a[href*="calendar.google.com/calendar/appointments"]')) startedBooking();
    });
  };

  // Measurement runs for visitors who came from one of our Google ads, unless they turned it off
  // on the privacy page. Visitors who never clicked an ad are not measured at all.
  const state = () => get(localStorage, CHOICE);
  if (fromAd && state() !== 'denied') set(localStorage, CHOICE, 'granted');
  if (state() === 'granted') load();

  const show = () => {
    const off = state() === 'denied';
    document.querySelectorAll('[data-consent-state]').forEach((el) => {
      el.textContent = off ? 'Ad measurement is turned off on this device.' : 'Ad measurement is allowed on this device.';
    });
    document.querySelectorAll('[data-consent-toggle]').forEach((el) => { el.textContent = off ? 'Turn it back on' : 'Turn it off'; });
  };
  const toggle = () => {
    const off = state() === 'denied';
    set(localStorage, CHOICE, off ? 'allowed' : 'denied');
    if (!off && loaded) {
      window.gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied' });
      window.scTrackLead = null;
    }
    show();
  };
  const ready = () => {
    document.querySelectorAll('[data-consent-toggle]').forEach((b) => b.addEventListener('click', toggle));
    show();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
