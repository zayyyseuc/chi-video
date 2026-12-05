// Builds phone mockups and 16:9 video scenes from the screenshots in ../screens.
// Run: node build.mjs   (needs puppeteer-core and Google Chrome)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..');
const SCR = (f) => 'file://' + path.join(ROOT, 'screens', f + '.png');
const FONT = (f) => 'file://' + path.join(DIR, f);

const css = `
@font-face{font-family:Geist;src:url(${FONT('Geist-Variable.woff2')})}
@font-face{font-family:GeistMono;src:url(${FONT('GeistMono-Variable.woff2')})}
*{box-sizing:border-box;margin:0}
body{font-family:Geist,system-ui,sans-serif;color:#000;-webkit-font-smoothing:antialiased}
.phone{--h:820px;height:var(--h);aspect-ratio:418/872;border-radius:calc(var(--h)*.075);background:#0b0b0b;padding:calc(var(--h)*.016);
  box-shadow:0 0 0 2px #2a2a2a inset,0 40px 80px -30px rgba(0,0,0,.45),0 12px 24px -12px rgba(0,0,0,.25);position:relative;flex:none}
.phone .screen{width:100%;height:100%;border-radius:calc(var(--h)*.06);overflow:hidden;position:relative;background:#fff;display:flex;flex-direction:column}
.phone .sb{flex:none;height:calc(var(--h)*.062);display:flex;align-items:center;justify-content:space-between;padding:calc(var(--h)*.012) calc(var(--h)*.05) 0;font-weight:600;font-size:calc(var(--h)*.019);color:#000}
.phone .sb i{display:inline-block;width:calc(var(--h)*.03);height:calc(var(--h)*.014);border:1.5px solid #000;border-radius:3px;position:relative}
.phone .sb i:after{content:'';position:absolute;inset:1.5px;right:25%;background:#000;border-radius:1px}
.phone .screen img{width:100%;flex:1;min-height:0;object-fit:cover;object-position:top;display:block}
.phone .island{position:absolute;top:calc(var(--h)*.03);left:50%;transform:translateX(-50%);width:28%;height:calc(var(--h)*.034);background:#0b0b0b;border-radius:99px;z-index:2}
.scene{width:1920px;height:1080px;position:relative;overflow:hidden;background:#fff;display:flex}
.kicker{font-family:GeistMono,monospace;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#6b6b6b}
h1{font-size:84px;line-height:1.02;font-weight:600;letter-spacing:-.03em}
h2{font-size:64px;line-height:1.05;font-weight:600;letter-spacing:-.025em}
p.lead{font-size:30px;line-height:1.4;color:#333;max-width:620px}
.lime{background:#D8FE5C;padding:0 .12em}
.tag{display:inline-block;font-family:GeistMono,monospace;font-size:20px;letter-spacing:.06em;border:2px solid #000;padding:8px 14px;margin:0 10px 10px 0}
.tag.on{background:#000;color:#fff}
.cap{font-family:GeistMono,monospace;font-size:20px;letter-spacing:.08em;text-transform:uppercase;text-align:center;margin-top:22px;color:#000}
.col{display:flex;flex-direction:column;align-items:center}
.row{display:flex;align-items:flex-end;gap:48px}
.left{width:700px;padding:0 0 0 120px;display:flex;flex-direction:column;justify-content:center;gap:28px}
.right{flex:1;display:flex;align-items:center;justify-content:center}
.foot{position:absolute;left:120px;bottom:56px;font-family:GeistMono,monospace;font-size:20px;color:#6b6b6b;letter-spacing:.06em}
.arrow{font-size:72px;align-self:center;margin-bottom:120px}
.dark{background:#000;color:#fff}.dark p.lead{color:#cfcfcf}.dark .kicker{color:#9a9a9a}.dark .tag{border-color:#fff}.dark .cap{color:#fff}
.dark .phone{background:#1c1c1c;box-shadow:0 0 0 2px #3a3a3a inset,0 40px 80px -30px rgba(0,0,0,.8)}
`;

const phone = (shot, h = 820, cap = '') =>
  `<div class="col"><div class="phone" style="--h:${h}px"><div class="island"></div><div class="screen"><div class="sb"><span>9:41</span><i></i></div><img src="${SCR(shot)}"></div></div>${cap ? `<div class="cap">${cap}</div>` : ''}</div>`;

const URL_LINE = 'huanggedv.github.io/CHI-Website-optimization-Accessibility-Award/chi_v2';

// Scenes, in video order. Each maps to the judging criterion it serves.
const scenes = {
  '01-hero': `<div class="scene">
    <div class="left" style="width:760px"><div class="kicker">CHI 2027 · Digital Experience Competition</div>
      <h1>CHI for All</h1><p class="lead">A conference companion where your <span class="lime">access needs</span> shape every page — schedule, map, people and answers.</p>
      <div><span class="tag">16 languages</span><span class="tag">Step-free routes</span><span class="tag">No account</span></div></div>
    <div class="right" style="padding-right:60px"><div class="row" style="gap:28px;align-items:center">${phone('02-program', 680)}${phone('06b-map-route-scrolled', 800)}${phone('14-ask-answer', 680)}</div></div>
    <div class="foot">Team Allways</div></div>`,

  '02-tell-it-once': `<div class="scene">
    <div class="left"><div class="kicker">Inclusion · UX</div><h2>Tell it once.<br>Every page listens.</h2>
      <p class="lead">Four onboarding steps. Access needs become a signal the whole app uses — not a settings page you have to find.</p></div>
    <div class="right"><div class="row">${phone('01-welcome-needs', 800, '1 · Set your needs')}<div class="arrow">→</div>${phone('03b-session-needs-scrolled', 800, '2 · Sessions flag conflicts')}</div></div></div>`,

  '03-step-free': `<div class="scene">
    <div class="left"><div class="kicker">Inclusion · Relevance</div><h2>Step-free<br>by default.</h2>
      <p class="lead">Routes go via elevators, with a backup if one is busy. Quiet rooms, accessible restrooms, nursing and prayer rooms — icons <span class="lime">and</span> labels, never colour alone.</p></div>
    <div class="right"><div class="row">${phone('07-map-floor', 800, 'Quiet room on M2')}${phone('06b-map-route-scrolled', 800, 'Room 116 → 211 via elevator')}</div></div></div>`,

  '04-read-your-way': `<div class="scene" style="flex-direction:column;align-items:center;justify-content:center;gap:44px">
    <div style="text-align:center"><div class="kicker">Inclusion · UX</div><h2 style="margin-top:12px">Read it your way — one tap.</h2></div>
    <div class="row" style="gap:40px">${phone('08-display-panel', 700, 'Display panel')}${phone('02-program', 700, 'Default')}${phone('09-easy-reading', 700, 'Larger · Dyslexia font · Wide')}${phone('10-high-contrast', 700, 'High contrast')}</div></div>`,

  '05-languages': `<div class="scene dark">
    <div class="left"><div class="kicker">Inclusion</div><h2>16 languages.<br>Right-to-left too.</h2>
      <p class="lead">The whole interface follows your language, with local dates and 24-hour times. Arabic flips the layout.</p></div>
    <div class="right"><div class="row">${phone('02-program', 760, 'English')}${phone('12-chinese', 760, '简体中文')}${phone('11-arabic-rtl', 760, 'العربية')}</div></div></div>`,

  '06-ask-chi': `<div class="scene">
    <div class="left"><div class="kicker">Novelty</div><h2>Ask CHI —<br>answers with sources.</h2>
      <p class="lead">Ask across schedule, rooms and people. Every answer links back to the page it used. The live site runs a labelled Demo mode.</p></div>
    <div class="right"><div class="row">${phone('14-ask-answer', 820, 'Step-free + quiet, with source cards')}${phone('05-recommended', 820, 'Picked from your interests')}</div></div></div>`,

  '07-private': `<div class="scene dark">
    <div class="left"><div class="kicker">Technical · Data protection</div><h2>Private<br>by design.</h2>
      <p class="lead">No account, no server. Profile, plan and settings stay in your browser. Fonts and photos ship with the app — zero third-party requests. Open source.</p>
      <div><span class="tag">localStorage only</span><span class="tag">React + TypeScript</span><span class="tag">Open source</span></div></div>
    <div class="right">${phone('15-my-plan', 840, 'My plan')}</div></div>`,

  '08-end': `<div class="scene" style="flex-direction:column;align-items:center;justify-content:center;gap:28px;text-align:center">
    <div class="kicker">Try it now — no sign-in</div><h1>CHI for All</h1>
    <p class="lead" style="max-width:none;font-family:GeistMono,monospace;font-size:26px">${URL_LINE}</p>
    <div class="foot" style="left:0;right:0;text-align:center">Team Allways · CHI 2027 Digital Experience Competition</div></div>`,
};

const html = (body, bg = '#fff') => `<!doctype html><html><head><meta charset="utf-8"><style>${css} html,body{background:${bg}}</style></head><body>${body}</body></html>`;

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();

async function render(markup, out, w, h, transparent = false) {
  const tmp = path.join(DIR, '_tmp.html');
  fs.writeFileSync(tmp, html(markup, transparent ? 'transparent' : '#fff'));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, omitBackground: transparent });
  fs.unlinkSync(tmp);
  console.log('wrote', path.relative(ROOT, out));
}

// 16:9 scenes at 3840×2160
for (const [name, body] of Object.entries(scenes)) await render(body, path.join(ROOT, 'scenes', name + '.png'), 1920, 1080);

// One transparent phone per screenshot, for animating in an editor
for (const f of fs.readdirSync(path.join(ROOT, 'screens')).filter((f) => f.endsWith('.png'))) {
  const name = f.replace('.png', '');
  await render(`<div style="padding:60px 40px 80px">${phone(name, 872)}</div>`, path.join(ROOT, 'phones', name + '.png'), 498, 1012, true);
}
await browser.close();
