// Records the live CHI for All site as phone-sized clips for Remotion.
//
//   npm install            (once, in this folder)
//   npm run record         records every clip
//   node record.mjs playful route   records only the named clips
//
// Each clip is written to ../footage/<name>.mp4 (1170×2532, 30 fps, H.264, no cursor)
// plus ../footage/<name>.json with an event log in seconds from the start of the clip:
//   { t, type:'tap', x, y, w, h, label }   x/y = tap point in 390×844 CSS px
//   { t, type:'type', text, t1 }           typing from t to t1
//   { t, type:'scroll', from, to, t1 }     smooth scroll from t to t1
//   { t, type:'key', key }                 keyboard press (Tab, Enter…)
//   { t, type:'mark', label }              a named moment (e.g. 'toast')
// Remotion draws the hand pointer, ripples, circles and zooms from these events,
// so nothing is burnt into the footage.
//
// Frames come from the Chrome DevTools screencast (every repaint, at the device pixel ratio),
// then are resampled to a constant 30 fps with ffmpeg.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const BASE = 'https://huanggedv.github.io/CHI-Website-optimization-Accessibility-Award/chi_v2/';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../footage');
const FPS = 30;
const DEVICES = { mobile: { W: 390, H: 844, DPR: 3, isMobile: true, hasTouch: true }, desktop: { W: 1440, H: 900, DPR: 2, isMobile: false, hasTouch: false } };
const NEEDS = ['stepfree', 'sensory', 'captions'];
const PLAN = ['access-beyond-compliance', 'robots-in-public', 'learning-together', 'healthcare-handoffs'];

// Pacing (ms). Remotion's hand pointer arrives ~0.6 s before each tap, so leave the screen still.
const LEAD = 700, AFTER = 900;

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME });

function profile({ needs = NEEDS, lang = 'en', plan = PLAN, display = null, fresh = false } = {}) {
  return { needs, lang, plan, display, fresh };
}

async function recordClip(name, setup, actions) {
  const device = setup.device || 'mobile';
  const { W, H, DPR, isMobile, hasTouch } = DEVICES[device];
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile, hasTouch, reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(10000);

  // Set localStorage once, before the clip starts (not on every navigation).
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  await p.evaluate((s) => {
    localStorage.clear();
    if (s.fresh) return;
    localStorage.setItem('chi-profile', JSON.stringify({ name: 'Lin', email: '', role: 'phd', lang: s.lang, firstTime: true, presenting: false, needs: s.needs }));
    localStorage.setItem('chi-welcome', '"done"');
    localStorage.setItem('chi-tour', '"done"');
    localStorage.setItem('chi-lang', JSON.stringify(s.lang));
    localStorage.setItem('chi-plan', JSON.stringify(s.plan));
    if (s.display) localStorage.setItem('chi-display', JSON.stringify(s.display));
  }, setup.profile);
  await p.goto(BASE + setup.url, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);
  if (setup.scroll) { await p.evaluate((y) => window.scrollTo(0, y), setup.scroll); await p.waitForTimeout(300); }
  await p.evaluate(() => document.activeElement?.blur?.());

  // Start the screencast.
  const frameDir = fs.mkdtempSync(path.join(OUT, `.${name}-`));
  const frames = [];
  const cdp = await ctx.newCDPSession(p);
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(frameDir, String(frames.length).padStart(6, '0') + '.jpg');
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, ts: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1 });
  // Force a first frame.
  await p.evaluate(() => { document.body.style.outline = '0 solid transparent'; });
  await p.waitForTimeout(150);
  const T0 = Date.now() / 1000;
  const now = () => +(Date.now() / 1000 - T0).toFixed(3);

  const events = [];
  const hold = (ms) => p.waitForTimeout(ms);
  const box = async (loc) => { await loc.scrollIntoViewIfNeeded(); const b = await loc.boundingBox(); if (!b) throw new Error('no box'); return b; };
  const api = {
    p, hold,
    async tap(loc, label, { lead = LEAD, after = AFTER } = {}) {
      const b = await box(loc);
      await hold(lead);
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      events.push({ t: now(), type: isMobile ? 'tap' : 'click', x: Math.round(x), y: Math.round(y), w: Math.round(b.width), h: Math.round(b.height), label });
      if (isMobile) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
      await hold(after);
    },
    async type(text, { delay = 85 } = {}) {
      const t = now(); await p.keyboard.type(text, { delay });
      events.push({ t, type: 'type', text, t1: now() });
    },
    async key(key, after = 600) { events.push({ t: now(), type: 'key', key }); await p.keyboard.press(key); await hold(after); },
    async scrollTo(target, ms = 1800) {
      const from = await p.evaluate(() => window.scrollY);
      const to = typeof target === 'number' ? target : await target.evaluate((e, off) => e.getBoundingClientRect().top + window.scrollY - off, 90);
      const t = now();
      await p.evaluate(([from, to, ms]) => new Promise((res) => {
        const s = performance.now(), ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        const step = (n) => { const k = Math.min(1, (n - s) / ms); window.scrollTo(0, from + (to - from) * ease(k)); k < 1 ? requestAnimationFrame(step) : res(); };
        requestAnimationFrame(step);
      }), [from, to, ms]);
      events.push({ t, type: 'scroll', from: Math.round(from), to: Math.round(await p.evaluate(() => window.scrollY)), t1: now() });
    },
    // A named moment. Pass locators to also log their boxes (rects), for spotlights and circles.
    async mark(label, locs = []) {
      const e = { t: now(), type: 'mark', label }; events.push(e);
      if (locs.length) {
        await hold(250);
        e.rects = (await Promise.all(locs.map((l) => l.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }).catch(() => null)))).filter(Boolean);
      }
    },
    vis: (sel, opts) => p.locator(sel, opts).filter({ visible: true }).first(),
  };

  let error = null;
  try { await actions(api); } catch (e) { error = e.message.split('\n')[0]; }
  await hold(400);
  const T1 = Date.now() / 1000;
  await cdp.send('Page.stopScreencast');
  await hold(200);
  await ctx.close();

  if (!frames.length) { console.log('✗', name, 'no frames'); return; }
  // Constant-fps resample: each output frame shows the latest screencast frame at that time.
  const dur = T1 - T0, list = [];
  const rel = frames.map((f) => ({ ...f, r: Math.max(0, f.ts - T0) }));
  for (let i = 0; i < rel.length; i++) {
    const d = (i + 1 < rel.length ? rel[i + 1].r : dur) - (i === 0 ? 0 : rel[i].r);
    if (d <= 0) continue;
    list.push(`file '${rel[i].file}'`, `duration ${d.toFixed(4)}`);
  }
  list.push(`file '${rel[rel.length - 1].file}'`);
  const listFile = path.join(frameDir, 'list.txt');
  fs.writeFileSync(listFile, list.join('\n'));
  const mp4 = path.join(OUT, name + '.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
    '-vf', `fps=${FPS},scale=${W * DPR}:${H * DPR}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-movflags', '+faststart', mp4]);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({
    clip: name, device, fps: FPS, width: W * DPR, height: H * DPR, css: { width: W, height: H },
    duration: +dur.toFixed(3), duration_frames: Math.round(dur * FPS), start_url: setup.url, events, error,
  }, null, 1));
  console.log(error ? '⚠' : '✓', name, dur.toFixed(1) + 's', events.length, 'events', error ? '— ' + error : '');
}

// ---------------------------------------------------------------------------
// Clips. Shot ids refer to ../timeline.json.
const clips = {
  // S05 + S06: onboarding, typed live.
  async welcome() {
    await recordClip('welcome', { url: 'welcome/', profile: profile({ fresh: true }) }, async (a) => {
      await a.hold(800);
      await a.tap(a.vis('input:not([type=email]):not([type=hidden])'), 'nameInput', { after: 200 });
      await a.type('Lin'); await a.hold(700);
      await a.tap(a.vis('button', { hasText: /^Continue/ }), 'continue');
      await a.tap(a.vis('label', { hasText: /^PhD/ }), 'rolePhd');
      await a.tap(a.vis('button', { hasText: /^Continue/ }), 'continue');
      await a.tap(a.vis('button', { hasText: /^Human-AI Interaction$/ }), 'interestHai', { after: 400 });
      await a.tap(a.vis('button', { hasText: /^Accessibility$/ }), 'interestAccess');
      await a.tap(a.vis('button', { hasText: /^Continue/ }), 'continue');
      await a.mark('needsStep'); await a.hold(800);
      await a.tap(a.vis('label', { hasText: /^Step-free routes/ }), 'stepFree');
      await a.tap(a.vis('label', { hasText: /^Low sensory/ }), 'lowSensory');
      await a.tap(a.vis('label', { hasText: /^Live captions/ }), 'captions');
      await a.mark('optionalLine'); await a.hold(2500);
      await a.tap(a.vis('button', { hasText: /^Finish/ }), 'finish', { after: 1500 });
    });
  },
  // S07
  async program() {
    await recordClip('program', { url: 'program/', profile: profile() }, async (a) => {
      await a.hold(1200); await a.scrollTo(280, 2600); await a.hold(2500);
    });
  },
  // S08 (key shot)
  async playful() {
    await recordClip('playful', { url: 'program/?session=playful-bodies', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.scrollTo(a.vis('li,div,span,p', { hasText: /^Likely crowded/ }), 1400);
      await a.mark('flags', [/^Likely crowded/, /^Not sensory-friendly/, /^Loud sound/, /^Flashing lights/].map((re) => a.p.getByText(re).filter({ visible: true }).first()));
      await a.hold(3500);
      await a.tap(a.p.getByRole('button', { name: /add to my plan/i }).filter({ visible: true }).first(), 'addButton', { after: 0 });
      await a.p.getByText(/Heads-up/).first().waitFor({ timeout: 3000 }).then(() => a.mark('toast', [a.p.getByText(/Heads-up/).first()])).catch(() => a.mark('toast-missing'));
      await a.hold(3500);
    });
  },
  // S09
  async recommended() {
    await recordClip('recommended', { url: 'program/', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.tap(a.vis('a,button', { hasText: /^\s*Recommended\s*$/ }), 'navRecommended', { after: 1200 });
      await a.scrollTo(240, 3000); await a.hold(2000);
    });
  },
  // S10: same screen with and without access needs.
  async myMoveNone() { await myMove('myMoveNone', []); },
  async myMoveLin() { await myMove('myMoveLin', NEEDS, true); },
  // S12 (key shot)
  async route() {
    await recordClip('route', { url: 'map/?from=' + encodeURIComponent('P1 - Room 123') + '&room=' + encodeURIComponent('P2 - Room 211'), profile: profile() }, async (a) => {
      await a.hold(1500);
      await a.scrollTo(a.vis('*', { hasText: /^Directions$/ }), 1500); await a.hold(1500);
      await a.mark('elevatorB', [a.p.locator('text=/^Via Elevator B/').filter({ visible: true }).first()]); await a.hold(1200);
      await a.tap(a.vis('*', { hasText: /^Via Elevator A/ }), 'elevatorA', { after: 2000 });
      await a.tap(a.vis('*', { hasText: /^Via Elevator B/ }), 'elevatorB', { after: 1200 });
      await a.scrollTo(a.vis('*', { hasText: /^Your trip$/ }), 2200); await a.hold(4000);
    });
  },
  // S13
  async handoffs() {
    await recordClip('handoffs', { url: 'program/?session=healthcare-handoffs', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.scrollTo(a.vis('li,div,span,p', { hasText: /^No step-free access/ }), 1600);
      await a.mark('noStepFree', [a.p.getByText(/^No step-free access/).filter({ visible: true }).first()]); await a.hold(4500);
    });
  },
  // S14
  async mapM2() {
    await recordClip('mapM2', { url: 'map/?level=M2', profile: profile() }, async (a) => {
      await a.hold(1200); await a.mark('m219', [a.p.locator('text=/M219/').filter({ visible: true }).first()]); await a.hold(4500);
    });
  },
  // S16 (key shot): live preset switching.
  async display() {
    await recordClip('display', { url: 'program/', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.tap(a.p.getByRole('button', { name: 'Menu' }), 'menu', { after: 700 });
      await a.tap(a.p.getByRole('button', { name: 'Display settings' }).filter({ visible: true }).first(), 'displayButton', { after: 1000 });
      for (const [re, label] of [[/Larger text$/, 'presetLarger'], [/High contrast$/, 'presetContrast'], [/Easy reading$/, 'presetReading'], [/Calm$/, 'presetCalm']]) {
        await a.tap(a.vis('button,label,[role=radio]', { hasText: re }), label, { after: 1800 });
      }
      const custom = a.vis('button,summary', { hasText: /Customi[sz]e/ });
      if (await custom.count()) {
        await a.tap(custom, 'customize', { after: 900 });
        const dys = a.vis('button,label,option,[role=radio]', { hasText: /OpenDyslexic/ });
        if (await dys.count()) await a.tap(dys, 'fontOpenDyslexic', { after: 2200 });
      }
      // Close the panel and the menu so the whole page shows the result.
      await a.tap(a.p.getByRole('button', { name: /^Close/ }).filter({ visible: true }).first(), 'closePanel', { after: 2500 }).catch(() => {});
    });
  },
  // S17: three short clips, one per language.
  async langEn() { await lang('langEn', 'en'); },
  async langZh() { await lang('langZh', 'zh-Hans'); },
  async langAr() { await lang('langAr', 'ar'); },
  // S18: real keyboard navigation with visible focus.
  async keyboard() {
    await recordClip('keyboard', { url: 'my/', profile: profile() }, async (a) => {
      await a.hold(1000);
      for (let i = 0; i < 8; i++) await a.key('Tab', 700);
      await a.hold(1500);
    });
  },
  // S19
  async faq() {
    await recordClip('faq', { url: 'accessibility/', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.scrollTo(a.vis('h2', { hasText: /FAQ by Need/i }), 1800); await a.hold(3500);
    });
  },
  // S20
  async ask() {
    await recordClip('ask', { url: 'program/', profile: profile() }, async (a) => {
      await a.hold(800);
      await a.tap(a.vis('.chat-launcher'), 'askLauncher', { after: 1000 });
      await a.tap(a.vis('#ask-chi-panel textarea, #ask-chi-panel input'), 'askInput', { after: 200 });
      await a.type('Which AI session today is step-free and quiet?', { delay: 55 });
      await a.key('Enter', 0);
      await a.p.getByText(/^For a quiet break/).first().waitFor({ timeout: 12000 }).then(() => a.mark('answer')).catch(() => a.mark('answer-missing'));
      await a.hold(3500);
      await a.tap(a.p.locator('#ask-chi-panel a, #ask-chi-panel button').filter({ hasText: /^ROOM/i }).first(), 'sourceCard', { after: 2500 });
    });
  },
  // ---------- Desktop (1440×900 @2x). Shown in a hand-drawn browser window. ----------
  // S04: the same app on a laptop, next to the phone.
  async dProgram() {
    await recordClip('dProgram', { device: 'desktop', url: 'program/', profile: profile() }, async (a) => {
      await a.hold(1500); await a.scrollTo(420, 3000); await a.hold(1500);
    });
  },
  // S10: planning the day at the laptop. Two takes for a before/after wipe.
  async dMyNone() { await dMy('dMyNone', []); },
  async dMyLin() { await dMy('dMyLin', NEEDS, true); },
  // S16: display presets change the whole page.
  async dDisplay() {
    await recordClip('dDisplay', { device: 'desktop', url: 'program/', profile: profile() }, async (a) => {
      await a.hold(1000);
      await a.tap(a.p.getByRole('button', { name: 'Display settings' }).filter({ visible: true }).first(), 'displayButton', { after: 1000 });
      for (const [re, label] of [[/Larger text$/, 'presetLarger'], [/High contrast$/, 'presetContrast'], [/Easy reading$/, 'presetReading'], [/Calm$/, 'presetCalm']]) {
        await a.tap(a.vis('button,label,[role=radio]', { hasText: re }), label, { after: 1800 });
      }
      await a.tap(a.vis('button,summary', { hasText: /Customi[sz]e/ }), 'customize', { after: 900 });
      await a.tap(a.vis('button,label,option,[role=radio]', { hasText: /OpenDyslexic/ }), 'fontOpenDyslexic', { after: 1500 });
      await a.key('Escape', 2500);
    });
  },
  // S17: live language switch English → 简体中文 → العربية.
  async dLang() {
    await recordClip('dLang', { device: 'desktop', url: 'program/', profile: profile() }, async (a) => {
      await a.hold(1200);
      const btn = a.p.getByRole('button', { name: /Change language/ }).first();
      const b = await btn.boundingBox();
      await a.tap(btn, 'languageButton', { after: 700 });
      await a.tap(a.vis('[role=option]', { hasText: /简体中文/ }), 'langZh', { after: 2800 });
      // The button keeps its place in a left-to-right layout; reopen it at the same point.
      await a.hold(700); await a.mark('languageButton2');
      if (b) { await a.p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
      await a.hold(800);
      await a.tap(a.vis('[role=option]', { hasText: /العربية/ }), 'langAr', { after: 3500 });
    });
  },
  // S18: keyboard only, visible focus ring.
  async dKeyboard() {
    await recordClip('dKeyboard', { device: 'desktop', url: 'my/', profile: profile() }, async (a) => {
      await a.hold(1000);
      for (let i = 0; i < 10; i++) await a.key('Tab', 650);
      await a.key('Enter', 2000);
    });
  },

  // S21
  async myPlan() {
    await recordClip('myPlan', { url: 'my/', profile: profile() }, async (a) => {
      await a.hold(2000); await a.scrollTo(400, 2600); await a.hold(2000);
    });
  },
};

async function myMove(name, needs, directions = false) {
  await recordClip(name, { url: 'my/', profile: profile({ needs }) }, async (a) => {
    await a.hold(800);
    await a.scrollTo(a.vis('li.move'), 1600);
    await a.mark('moveText', [a.vis('li.move')]); await a.hold(3500);
    if (directions) await a.tap(a.vis('a', { hasText: /^Directions$/ }), 'directions', { after: 2000 });
  });
}
async function dMy(name, needs, directions = false) {
  await recordClip(name, { device: 'desktop', url: 'my/', profile: profile({ needs }) }, async (a) => {
    await a.hold(1200);
    await a.mark('moveText', [a.vis('li.move')]); await a.hold(3500);
    if (directions) await a.tap(a.vis('a', { hasText: /^Directions$/ }), 'directions', { after: 2500 });
  });
}
async function lang(name, code) {
  await recordClip(name, { url: 'program/', profile: profile({ lang: code }) }, async (a) => {
    await a.hold(1500); await a.scrollTo(300, 2400); await a.hold(1500);
  });
}

const only = process.argv.slice(2);
for (const [k, fn] of Object.entries(clips)) if (!only.length || only.includes(k)) await fn();
await browser.close();

// Index of all recorded clips.
const index = fs.readdirSync(OUT).filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')))
  .map(({ clip, device, duration, duration_frames, error }) => ({ clip, device, file: clip + '.mp4', duration, duration_frames, error }));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
