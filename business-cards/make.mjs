// Builds the business card HTML. Edit the details below, then run: node business-cards/make.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));

const card = {
  name: 'Angela Mortezaee',
  credentials: 'MBA, SHRM-SCP',
  title: 'Founder & Principal HR Consultant',
  phone: '320-420-0432',                               // leave '' to hide
  email: 'Angela@StonecrestHR.com',
  web: 'StonecrestHR.com',
  location: 'Central Minnesota · Serving businesses statewide',
  focus: [], // e.g. ['Fractional HR', 'Interim HR Leadership'] — [] to hide
  tagline: 'Strengthening the Foundation of Every Business',
};

// Bleed on each side, in inches. GotPrint: 0.05 (3.6 x 2.1 in file). Many other printers: 0.125 (3.75 x 2.25 in file).
const B = Number(process.argv[2] ?? 0.05);
const inch = n => +n.toFixed(4) + 'in';

const esc = s => s.replace(/&/g, '&amp;');
const crest = (fill, cut) => `<path fill="${fill}" d="M312 431 C342 416 368 408 394 395 L452 352 L466 361 L512 313 L542 343 L551 343 L583 377 L598 370 L623 390 C648 406 679 417 712 431 C652 414 582 406 512 406 C441 406 371 414 312 431Z"/><path fill="${cut}" d="M394 395 L452 352 L466 361 L512 313 L492 367 L512 389 L475 374 L452 365Z"/><path fill="${cut}" d="M520 333 L542 354 L550 354 L581 387 L550 367Z"/>`;
const mark = `<svg class="mark" viewBox="300 300 424 144" xmlns="http://www.w3.org/2000/svg">${crest('#102D4D', '#FFFFFF')}</svg>`;
const logoReversed = `<svg class="logo" viewBox="180 290 664 370" xmlns="http://www.w3.org/2000/svg">${crest('#FFFFFF', '#102D4D')}
  <g text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" fill="#FFFFFF"><text x="512" y="559" font-size="116" letter-spacing="-3">Stonecrest</text><text x="512" y="636" font-size="49" letter-spacing="1">HR Services</text></g>
  <g stroke="#FFFFFF" stroke-width="2"><line x1="211" y1="619" x2="341" y2="619"/><line x1="683" y1="619" x2="813" y2="619"/></g></svg>`;

// Contour lines, as on the website's dark sections.
let topo = '';
for (let r = 0; r < 9; r++) {
  const R = 40 + r * 34; let d = '';
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const k = R * (1 + 0.13 * Math.sin(3 * a + r * 0.5) + 0.07 * Math.cos(5 * a - r * 0.3));
    d += (i ? 'L' : 'M') + (300 + k * Math.cos(a) * 1.5).toFixed(1) + ' ' + (40 + k * Math.sin(a)).toFixed(1);
  }
  topo += `<path d="${d}Z"/>`;
}
const topoSvg = `<svg class="topo" viewBox="0 0 375 225" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#FFFFFF" stroke-opacity=".14" stroke-width=".8">${topo}</g></svg>`;

const contact = [card.phone, card.email, card.web].filter(Boolean);
const page = (preview) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Stonecrest HR Services — business card</title>
<style>
  /* 3.5 x 2 in card plus bleed on every side */
  @page { size: ${inch(3.5 + 2 * B)} ${inch(2 + 2 * B)}; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e2630; }
  .side { position: relative; width: ${inch(3.5 + 2 * B)}; height: ${inch(2 + 2 * B)}; overflow: hidden; page-break-after: always; break-after: page; }
  .side:last-child { page-break-after: auto; break-after: auto; }
  .safe { position: absolute; inset: ${inch(B + 0.1875)}; } /* bleed + 0.1875 in margin inside the trim */

  .front { background: #fff; }
  .front .band { position: absolute; left: 0; top: 0; bottom: 0; width: ${inch(B + 0.12)}; background: #102d4d; }
  .front .safe { left: ${inch(B + 0.395)}; display: flex; flex-direction: column; justify-content: space-between; }
  .front .mark { position: absolute; right: 0; top: 0.01in; width: 0.78in; }
  .name { font: 400 15.5pt/1.1 Georgia, 'Times New Roman', serif; color: #102d4d; letter-spacing: -.1pt; }
  .creds { margin-top: 4pt; font: 600 6.3pt/1 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: 1.1pt; text-transform: uppercase; color: #8c7034; }
  .title { margin-top: 5pt; font-size: 7.6pt; line-height: 1.3; color: #5b6472; }
  .focus { font-size: 7.2pt; line-height: 1.3; color: #102d4d; white-space: nowrap; }
  .focus i { font-style: normal; color: #8c7034; padding: 0 3.5pt; }
  .rule { width: 0.3in; height: .6pt; background: #8c7034; margin-bottom: 6.5pt; }
  .contact { font-size: 7.8pt; line-height: 1.6; color: #1e2630; }
  .contact b { font-weight: 600; color: #102d4d; }
  .loc { margin-top: 3.5pt; font-size: 6.3pt; color: #5b6472; }

  .back { background: #102d4d; color: #fff; }
  .back .topo { position: absolute; inset: 0; width: 100%; height: 100%; }
  .back .safe { display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .back .logo { width: 1.72in; }
  .tagline { margin-top: 9pt; font: 600 5.6pt/1 'Helvetica Neue', Helvetica, Arial, sans-serif; letter-spacing: 1.3pt; text-transform: uppercase; color: #c9ae74; white-space: nowrap; }
  .back .web { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-size: 6.6pt; letter-spacing: .5pt; color: #c5d1df; }
${preview ? `
  /* On-screen proof: shows the cards trimmed to 3.5 x 2 in */
  body { background: #e9e5dc; padding: 0.35in; display: flex; flex-direction: column; gap: 0.3in; width: 4.2in; }
  .trim { width: 3.5in; height: 2in; overflow: hidden; box-shadow: 0 6px 22px rgba(16,45,77,.22); }
  .trim .side { margin: -${inch(B)}; }` : ''}
</style></head><body>
${preview ? '<div class="trim">' : ''}<section class="side front">
  <div class="band"></div>
  <div class="safe">
    ${mark}
    <div>
      <p class="name">${esc(card.name)}</p>
      <p class="creds">${esc(card.credentials)}</p>
      <p class="title">${esc(card.title)}</p>
    </div>
    ${card.focus.length ? `<p class="focus">${card.focus.map(esc).join('<i>&middot;</i>')}</p>` : ''}
    <div>
      <div class="rule"></div>
      <p class="contact">${contact.map((c, i) => i === contact.length - 1 ? `<b>${esc(c)}</b>` : esc(c)).join('<br>')}</p>
      <p class="loc">${esc(card.location)}</p>
    </div>
  </div>
</section>${preview ? '</div><div class="trim">' : ''}
<section class="side back">
  ${topoSvg}
  <div class="safe">
    ${logoReversed}
    <p class="tagline">${esc(card.tagline)}</p>
  </div>
</section>${preview ? '</div>' : ''}
</body></html>`;

fs.writeFileSync(path.join(dir, 'card-print.html'), page(false));
fs.writeFileSync(path.join(dir, 'card-proof.html'), page(true));
// One side per file, for printers that take the front and back as separate uploads.
const full = page(false);
console.log('wrote card-print.html and card-proof.html');

const cut = (html, side) => { const a = html.indexOf('<section class="side ' + side + '">'); const b = html.indexOf('</section>', a) + 10; return html.slice(0, a) + html.slice(b); };
fs.writeFileSync(path.join(dir, 'card-front.html'), cut(full, 'back'));
fs.writeFileSync(path.join(dir, 'card-back.html'), cut(full, 'front'));
