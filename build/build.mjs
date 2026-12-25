// Stonecrest HR Services — tiny static site builder.
// Usage:  node build/build.mjs
// Reads build/pages/*.html, wraps each in the shared header/footer, writes to site/.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pagesDir = join(here, 'pages');
const outDir = join(here, '..', 'site');

/* ------------------------------------------------------------------
   SITE SETTINGS — edit these, then run the build again.
------------------------------------------------------------------- */
const site = {
  url: 'https://stonecresthr.com',
  email: 'angela@stonecresthr.com', // public contact address shown on the site
  phone: '(320) 228-1680',                        // e.g. '(320) 555-0100' — leave '' to hide
  bookingUrl: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3m4bbnh0763oDSscpXM_g9rS9sLyFERBO6ZMB0n0iFg-ttb9CLrxYOP7N2Q9sFBRn_mjPgRWjA',                   // Calendly / Cal.com link for the 20-minute call — leave '' to use the form only
  formEndpoint: 'https://formsubmit.co/ajax/angela@stonecresthr.com',                 // e.g. a Formspree endpoint — leave '' to open the visitor's email app instead
  linkedin: 'https://www.linkedin.com/in/angela-mortezaee',
};

const nav = [
  ['index.html', 'Home'],
  ['services.html', 'Services'],
  ['minnesota-hr-compliance.html', 'MN Compliance'],
  ['ai-in-hr.html', 'AI in HR'],
  ['training-tools.html', 'Training Tools'],
  ['how-we-work.html', 'How We Work'],
  ['about.html', 'About'],
];

// Link the home page as ./ (the site root) rather than index.html, so search engines see one address for it.
const link = (h) => (h === 'index.html' ? './' : h);

const icons = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.800-1-8-4.500-8-9V6l8-3z"/><path d="M9 12l2.200 2.200L15.500 10"/>',
  users: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6"/><path d="M16 5.200a3.200 3.200 0 010 5.600M17.500 14.300c2.100.800 3.500 2.900 3.500 5.700"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9.500h8M8 12.500h5"/>',
  doc: '<path d="M6 3h8l4 4v14H6V3z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5 5-2z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500L18 18M18 6l-2.500 2.500M8.500 15.500L6 18"/>',
  mail: '<path d="M3 6h18v12H3V6z"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2C10.300 21 3 13.700 3 6a2 2 0 012-2z"/>',
  pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 005 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<path d="M4 6h16v14H4V6zM4 10h16M8 3v5M16 3v5"/>',
  linkedin: '<path d="M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4zM10 9h4v1.600c.600-1.100 1.900-1.900 3.500-1.900 3 0 3.500 2 3.500 4.600V20h-4v-5.500c0-1.300-.500-2.200-1.700-2.200-1.300 0-1.800 1-1.800 2.200V20h-4V9z"/>',
  link: '<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>',
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n].replace(/(\d)\.(\d)00/g, '$1.$2')}</svg>`;

// Mountain-crest mark from assets/Logos, with the highlights cut out so it works on any ground.
const mark = `<svg viewBox="300 300 424 144" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M312 431 C342 416 368 408 394 395 L452 352 L466 361 L512 313 L542 343 L551 343 L583 377 L598 370 L623 390 C648 406 679 417 712 431 C652 414 582 406 512 406 C441 406 371 414 312 431Z M394 395 L452 352 L466 361 L512 313 L492 367 L512 389 L475 374 L452 365Z M520 333 L542 354 L550 354 L581 387 L550 367Z"/></svg>`;
const logo = `<a class="logo" href="./" aria-label="Stonecrest HR Services — home">${mark}<span class="logo-text"><span class="logo-name">Stonecrest</span><span class="logo-sub">HR SERVICES</span></span></a>`;

// Topographic contour lines — the ridge line, drawn the way a survey map would.
function topo() {
  let paths = '';
  for (let r = 0; r < 11; r++) {
    const R = 70 + r * 62;
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const wob = 1 + 0.13 * Math.sin(a * 3 + r * 0.55) + 0.07 * Math.sin(a * 5 - r * 0.9) + 0.04 * Math.sin(a * 9 + r);
      const x = 880 + Math.cos(a) * R * wob * 1.35;
      const y = 300 + Math.sin(a) * R * wob * 0.8;
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths += `<path d="${d}Z"/>`;
  }
  return `<svg class="topo" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">${paths}</svg>`;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
// Strip tags and decode the few entities the pages use, for structured data.
const entities = { amp: '&', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', nbsp: ' ', quot: '"' };
const plain = (h) => h.replace(/<[^>]+>/g, '').replace(/&(\w+);/g, (m, e) => entities[e] ?? m).replace(/\s+/g, ' ').trim();
const testimonials = `
    <section class="section testimonials">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">In their words</p>
          <h2>What it&rsquo;s like to work with Angela</h2>
        </div>
        <div class="quotes reveal">
          <figure class="quote"><blockquote>&ldquo;Angie has wide ranging skills in business and a high emotional IQ that blends her business acumen with the interpersonal skills of someone whose experience far exceeds her chronological age.&rdquo;</blockquote><figcaption><b>Robert D.</b></figcaption></figure>
          <figure class="quote"><blockquote>&ldquo;She demonstrated a strong business acumen and understands the balance between managing a company&rsquo;s culture and effectively running a business.&rdquo;</blockquote><figcaption><b>Paul G.</b></figcaption></figure>
          <figure class="quote"><blockquote>&ldquo;Angie excels in the world of HR by being an advocate for both the company and the people that work there.&rdquo;</blockquote><figcaption><b>Jessica G.</b></figcaption></figure>
          <figure class="quote"><blockquote>&ldquo;Her leadership skills and dedication to fostering a positive company culture were exemplary.&rdquo;</blockquote><figcaption><b>Claudio V.</b></figcaption></figure>
        </div>
      </div>
    </section>
`;
const telHref = site.phone.replace(/[^\d+]/g, '');

function layout(file, meta, body) {
  const canonical = `${site.url}/${file === 'index.html' ? '' : file}`;
  const links = nav
    .map(([href, label]) => `<a href="${link(href)}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n        ');
  const schemas = [];
  if (file === 'index.html') schemas.push({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Stonecrest HR Services',
    legalName: 'Midwest Solutions LLC',
    url: site.url,
    email: site.email,
    ...(site.phone ? { telephone: site.phone } : {}),
    description: meta.description,
    areaServed: ['Minnesota'],
    slogan: 'Strengthening the Foundation of Every Business',
    founder: { '@type': 'Person', name: 'Angela Mortezaee', jobTitle: 'Founder & Principal HR Consultant' },
    knowsAbout: ['Fractional HR', 'Employee handbooks', 'Minnesota Earned Sick and Safe Time', 'Minnesota Paid Leave', 'Minnesota pay transparency', 'Manufacturing HR', 'AI in HR'],
    ...(site.linkedin ? { sameAs: [site.linkedin] } : {}),
  });
  if (meta.service) schemas.push({
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: meta.service,
    name: `${meta.service} services in ${meta.areaLabel || 'Minnesota'}`,
    description: meta.description,
    url: canonical,
    areaServed: meta.areas ? meta.areas.map((name) => ({ '@type': 'City', name })) : { '@type': 'State', name: 'Minnesota' },
    provider: { '@type': 'ProfessionalService', name: 'Stonecrest HR Services', url: site.url, ...(site.phone ? { telephone: site.phone } : {}) },
  });
  // FAQ rich results: every <details><summary>…</summary><p>…</p></details> inside a .faq block.
  const faqs = [];
  for (const block of body.match(/<div class="faq[^"]*">[\s\S]*?<\/div>/g) || []) {
    for (const [, q, a] of block.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)) {
      faqs.push({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } });
    }
  }
  if (faqs.length) schemas.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs });
  const jsonld = schemas
    .map((o) => `\n  <script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${meta.title}</title>
  <meta name="description" content="${esc(meta.description)}">
  <link rel="canonical" href="${canonical}">${meta.noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta name="theme-color" content="#0a1f38">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Stonecrest HR Services">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site.url}/assets/img/hero-ridge.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="assets/logo/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="image" href="assets/img/hero-ridge.jpg">
  <link rel="stylesheet" href="assets/css/site.css">
  <script>document.documentElement.classList.add('js')</script>${jsonld}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header" id="site-header">
    <div class="wrap">
      ${logo}
      <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Menu"><span></span><span></span><span></span></button>
      <nav class="nav" id="site-nav" aria-label="Primary">
        ${links}
        <a class="btn btn--primary btn--sm" href="contact.html">Book a Discovery Call</a>
      </nav>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          ${logo}
          <p class="mission">Strengthening the Foundation of Every Business</p>
        </div>
        <div>
          <h2>Quick links</h2>
          <ul>
            ${nav.map(([h, l]) => `<li><a href="${link(h)}">${l}</a></li>`).join('\n            ')}
            <li><a href="contact.html">Contact</a></li>
          </ul>
        </div>
        <div>
          <h2>Service area</h2>
          <p>Based in Central Minnesota. Serving <a href="fractional-hr-st-cloud.html">St. Cloud &amp; Central Minnesota</a>, the <a href="fractional-hr-twin-cities.html">Twin Cities</a>, and businesses statewide.</p>
          <ul style="margin-top:18px">
            <li><a href="mailto:${site.email}">${site.email}</a></li>
            ${site.phone ? `<li><a href="tel:${telHref}">${site.phone}</a></li>` : ''}
            ${site.linkedin ? `<li><a href="${site.linkedin}" target="_blank" rel="noopener">Angela Mortezaee on LinkedIn</a></li>` : ''}
          </ul>
        </div>
      </div>
      <div class="legal">
        <p>&copy; 2026 Stonecrest HR Services, a DBA of Midwest Solutions LLC. All Rights Reserved. &nbsp;|&nbsp; <a href="privacy.html">Privacy Policy</a></p>
        <p>We provide human resources consulting and operational support, not formal legal counsel.</p>
      </div>
    </div>
  </footer>
${file === 'contact.html' ? '' : `
  <div class="mobile-cta" id="mobile-cta"><a class="btn btn--primary" href="contact.html">Book a Free Discovery Call ${icon('arrow')}</a></div>`}
  <script src="assets/js/consent.js" defer></script>
  <script src="assets/js/site.js" defer></script>
  <script async src="https://stonecrest-crm.pages.dev/track.js"></script>
</body>
</html>
`;
}

const bookingBlock = site.bookingUrl
  ? `<a class="btn btn--light" href="#book">Pick a time ${icon('arrow')}</a>`
  : `<a class="btn btn--light" href="#request">Request a call time ${icon('arrow')}</a>`;

// Full-width scheduler shown on the contact page when bookingUrl is set.
const bookingSection = site.bookingUrl ? `
    <section class="section" id="book">
      <div class="wrap">
        <div class="section-head reveal">
          <p class="eyebrow">Schedule online</p>
          <h2>Pick a time for your 20-minute call</h2>
          <p class="lede">Choose a time that works for you. You&rsquo;ll get a confirmation email with a Google Meet link, and you can cancel from that email if something comes up.</p>
        </div>
        <div class="booking-embed reveal"><iframe src="${site.bookingUrl}?gv=true" title="Book a 20-minute Stonecrest HR discovery call" loading="lazy"></iframe></div>
        <p class="muted reveal" style="margin-top:18px;font-size:15px">Scheduler not loading? <a href="${site.bookingUrl}" target="_blank" rel="noopener">Open the booking page in a new tab</a>.</p>
      </div>
    </section>
` : '';

// Founder portrait: uses site/assets/img/angela-mortezaee.jpg when that file exists, otherwise a monogram.
const hasPhoto = existsSync(join(outDir, 'assets', 'img', 'angela-mortezaee.jpg'));
const portrait = `<div class="portrait reveal">
          ${hasPhoto
            ? '<img src="assets/img/angela-mortezaee.jpg" alt="Angela Mortezaee, founder of Stonecrest HR Services" loading="lazy">'
            : topo() + '<span class="monogram" aria-hidden="true">AM</span>'}
          <div class="plate"><b>Angela Mortezaee, MBA, SHRM-SCP</b><span>Founder &amp; Principal HR Consultant</span></div>
        </div>`;

function render(src) {
  return src
    .replace(/{{portrait}}/g, portrait)
    .replace(/\{\{i:(\w+)\}\}/g, (_, n) => icon(n))
    .replace(/\{\{topo\}\}/g, topo())
    .replace(/\{\{booking\}\}/g, bookingBlock)
    .replace(/\{\{bookingSection\}\}/g, bookingSection)
    .replace(/\{\{testimonials\}\}/g, testimonials)
    .replace(/\{\{callNote\}\}/g, site.phone ? `<p class="hero-note">${icon('phone')} Or call <a href="tel:${telHref}">${site.phone}</a></p>` : '')
    .replace(/\{\{phoneLink\}\}/g, site.phone ? `<a href="tel:${telHref}">${icon('phone')} ${site.phone}</a>` : '')
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in site ? site[k] : m));
}

const files = readdirSync(pagesDir).filter((f) => f.endsWith('.html'));
for (const file of files) {
  const raw = readFileSync(join(pagesDir, file), 'utf8');
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`${file}: missing <!--{"title":…,"description":…}--> on the first line`);
  writeFileSync(join(outDir, file), layout(file, JSON.parse(m[1]), render(raw.slice(m[0].length))));
  console.log('built', file);
}

// Ad landing pages: one template (build/landing.html), one page per ad group. Kept out of the menu,
// the sitemap and Google's index, because they exist for visitors arriving from an ad.
const check = (t, d) => `            <li><span class="tick">${icon('check')}</span><div><h3>${t}</h3><p>${d}</p></div></li>`;
const qa = (q, a) => `          <details><summary>${q}</summary><p>${a}</p></details>`;
const sharedFaq = [
  qa('What does it cost?', 'It depends on what you need, so we quote after the free discovery call. Ongoing plans are a set monthly amount, projects are a fixed price quoted up front, and one-off help is billed hourly. You agree to the price before any work begins.'),
  qa('Do you work on site or remotely?', 'Both. We are based in Central Minnesota and work with businesses statewide, on site when it helps and by phone or video the rest of the time.'),
  qa('Is this legal advice?', 'No. We provide human resources consulting and operational support, not formal legal counsel. When something needs an employment attorney, we will say so.'),
];
const landings = [
  { file: 'fractional-hr.html', help: 'Fractional HR (ad)',
    title: 'Fractional HR for Minnesota Employers | Stonecrest HR Services',
    description: 'Senior HR leadership for your business without the cost of a full-time HR Director. Book a free 20-minute discovery call.',
    eyebrow: 'Fractional HR for Minnesota employers',
    h1: 'Senior HR leadership, without the full-time hire',
    lede: 'Get an experienced HR leader on your team for the hours you actually need. Practical, ongoing HR support, customized to your business.',
    whatEyebrow: 'What fractional HR covers', whatTitle: 'Your HR department, part-time',
    whatLede: 'A set monthly plan built around your business. Typical work includes:',
    checks: [
      check('Day-to-day manager support', 'A person to call about attendance, performance, and tough employee conversations before they become bigger problems.'),
      check('Minnesota compliance kept current', 'Earned Sick and Safe Time, Minnesota Paid Leave, handbooks, I-9s, and personnel files reviewed and kept up to date.'),
      check('Hiring and onboarding', 'Job postings, offers, and an onboarding process that helps new hires stay.'),
      check('Leave and benefits administration', 'Leave of absence monitoring, benefits enrollment, and pay structure questions handled.'),
    ],
    faq: [qa('How many hours is a fractional plan?', 'There is no fixed package. Some clients need a few hours a month, others a day or more a week. We set the scope together after your discovery call and adjust it as your needs change.'), ...sharedFaq] },
  { file: 'interim-hr.html', help: 'Interim HR (ad)',
    title: 'Interim HR Leadership in Minnesota | Stonecrest HR Services',
    description: 'Experienced interim HR coverage when your HR leader leaves or is on leave. Book a free 20-minute discovery call.',
    eyebrow: 'Interim HR leadership',
    h1: 'HR coverage when your HR seat is empty',
    lede: 'When your HR leader resigns, goes on leave, or you are between hires, we step in so payroll changes, employee issues, and compliance keep moving.',
    whatEyebrow: 'What interim coverage looks like', whatTitle: 'Steady hands while you fill the role',
    whatLede: 'Coverage for a few weeks or several months, on site or remote:',
    checks: [
      check('Fast start', 'We learn your people, policies, and open issues quickly, so nothing sits waiting for the next hire.'),
      check('Employee relations handled', 'Investigations, performance issues, and terminations handled fairly and documented properly.'),
      check('Compliance does not slip', 'Leave requests, Minnesota Paid Leave, ESST, and required notices stay on track.'),
      check('Help hiring the replacement', 'We can define the role, screen candidates, and hand off cleanly to your new HR leader.'),
    ],
    faq: [qa('How quickly can you start?', 'Usually within days of the discovery call, depending on current client load. We will tell you on the call exactly when we can begin.'), ...sharedFaq] },
  { file: 'hr-consulting.html', help: 'HR consulting (ad)',
    title: 'HR Consulting for Minnesota Small Businesses | Stonecrest HR Services',
    description: 'Outsourced HR help for Minnesota businesses: handbooks, compliance, employee issues, and hiring. Book a free 20-minute discovery call.',
    eyebrow: 'HR consulting for Minnesota businesses',
    h1: 'HR help for businesses without an HR department',
    lede: 'Hand off the handbook, the compliance questions, and the difficult employee situations to an experienced HR consultant, on a project or ongoing basis.',
    whatEyebrow: 'Where we help most', whatTitle: 'Practical HR support, sized to your business',
    whatLede: 'Use us for a single project, as-needed questions, or an ongoing plan:',
    checks: [
      check('Handbooks and policies', 'An employee handbook written for your business and current with Minnesota law.'),
      check('Compliance audits', 'FLSA classification, I-9s, and personnel files checked, with a plain list of what to fix first.'),
      check('Employee issues', 'Guidance on attendance, performance, complaints, and terminations when you need it.'),
      check('Hiring support', 'Hourly recruiting support, offers, and onboarding so good people start well.'),
    ],
    faq: [qa('Can I hire you for one project?', 'Yes. A handbook, an HR audit, or help with one situation can each be a stand-alone project with a fixed price or an hourly rate. An ongoing plan is optional.'), ...sharedFaq] },
];
const landingTpl = readFileSync(join(pagesDir, '..', 'landing.html'), 'utf8');
for (const lp of landings) {
  const src = landingTpl.replace(/\{\{lp:(\w+)\}\}/g, (_, k) => (Array.isArray(lp[k]) ? lp[k].join('\n') : lp[k]));
  writeFileSync(join(outDir, lp.file), layout(lp.file, { title: lp.title, description: lp.description, noindex: true }, render(src)));
  console.log('built', lp.file, '(ad landing page)');
}

writeFileSync(join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files
    .map((f) => `  <url><loc>${site.url}/${f === 'index.html' ? '' : f}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(join(outDir, 'assets', 'logo', 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#102d4d"/><g transform="translate(6 17) scale(.1226) translate(-300 -300)" color="#fff">${mark.replace(/<\/?svg[^>]*>/g, '')}</g></svg>\n`);
console.log('done');
