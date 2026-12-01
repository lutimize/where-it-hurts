// Headless end-to-end check + screenshots.
//   node scripts/check.mjs [out-dir] [chrome-executable]
// Walks the whole flow (Arabic patient, English clinician), asserts what the clinician sees,
// checks keyboard use, accessible names, 375px overflow, offline reload and the print layout.
import { mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const outDir = process.argv[2] || 'shots';
const executablePath = process.argv[3] || process.env.CHROME ||
  join(homedir(), 'AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe');
await mkdir(outDir, { recursive: true });

const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ headless: true, executablePath });
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); };

async function newPage(viewport, scale = 1.5) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  page.on('pageerror', (e) => page.errors.push(String(e)));
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}
const shot = (page, name) => page.screenshot({ path: `${outDir}/${name}.png` });
const click = (page, sel) => page.locator(sel).first().click();
const go = (page, to) => click(page, `#bar [data-action="go"][data-value="${to}"], main [data-action="go"][data-value="${to}"], #steps [data-action="go"][data-value="${to}"]`);

async function overflowX(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}
async function unnamedButtons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button, [role="button"]')]
    .filter((b) => !(b.getAttribute('aria-label') || b.textContent).trim()).length);
}

// ---------- desktop walk-through ----------
{
  const { ctx, page } = await newPage({ width: 1440, height: 900 });
  await page.goto(base);
  await page.waitForSelector('.welcome');
  await shot(page, '01_welcome_en');
  await click(page, '[data-action="lang"][data-role="patientLang"][data-value="ar"]');
  await click(page, '[data-action="lang"][data-role="clinicianLang"][data-value="en"]');
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Arabic patient turns the UI right-to-left');
  await shot(page, '02_welcome_ar');
  await click(page, 'main [data-action="go"][data-value="where"]');

  // keyboard: Enter on a body region toggles it
  await page.locator('path[data-value="head"]').focus();
  await page.keyboard.press('Enter');
  let st = await page.evaluate(() => window.__wih.getState());
  check(st.regions.includes('head'), 'Enter on a focused body region selects it');
  await page.locator('path[data-value="head"]').focus();
  await page.keyboard.press(' ');
  st = await page.evaluate(() => window.__wih.getState());
  check(!st.regions.includes('head'), 'Space on it again removes it');

  await click(page, 'path[data-value="abd_lr"]');
  await click(page, '[data-action="view"][data-value="back"]');
  await click(page, 'path[data-value="back_lower_r"]');
  await shot(page, '03_where_back_ar');
  await click(page, '[data-action="view"][data-value="front"]');
  await shot(page, '03b_where_front_ar');
  check((await page.locator('.chips .chip').count()) === 2, 'two selected regions listed as chips');

  await go(page, 'feel');
  await click(page, '[data-group="feels"][data-value="cramping"]');
  await click(page, '[data-group="feels"][data-value="sharp"]');
  await click(page, '[data-action="speak"]');
  check(await page.locator('[data-voice-note]').first().isVisible(), 'no voice on device -> visible "please read" note instead of silence');
  await shot(page, '04_feel_ar');

  await go(page, 'bad');
  await click(page, '[data-action="sev"][data-value="7"]');
  const anchorX = await page.$$eval('.anchors span', (s) => s.map((e) => e.getBoundingClientRect().x));
  const zeroX = (await page.locator('[data-action="sev"][data-value="0"]').boundingBox()).x;
  const tenX = (await page.locator('[data-action="sev"][data-value="10"]').boundingBox()).x;
  check(zeroX < tenX && anchorX[0] < anchorX[4], 'RTL: "no pain" label sits under 0, "worst" under 10');
  await shot(page, '05_severity_ar');

  await go(page, 'since');
  await click(page, '[data-group="since"][data-value="days"]');
  await click(page, '[data-group="pattern"][data-value="comes"]');
  await shot(page, '06_since_ar');

  await go(page, 'other');
  for (const [g, v] of [['symptoms', 'fever'], ['symptoms', 'vomit'], ['facts', 'allergy']]) await click(page, `[data-group="${g}"][data-value="${v}"]`);
  await shot(page, '07_other_ar');
  check(await unnamedButtons(page) === 0, 'every button on the symptom screen has an accessible name');

  await go(page, 'summary');
  const clin = await page.locator('.for-clinician').innerText();
  for (const line of ['Lower belly, right side', 'Lower back, right side', 'Sharp or stabbing', 'Cramping', '7 out of 10 (Severe)',
    '1–2 days ago', 'It comes and goes', 'Fever', 'Vomiting', 'Allergic to a medicine', 'العربية']) {
    check(clin.includes(line), `clinician card shows "${line}"`);
  }
  check(await page.locator('.for-patient').getAttribute('dir') === 'rtl', 'patient check card is right-to-left');
  check(await page.locator('.for-clinician').getAttribute('dir') === 'ltr', 'clinician card is left-to-right');
  await shot(page, '08_summary');

  await click(page, 'main [data-action="go"][data-value="ask"]');
  check(await page.evaluate(() => document.documentElement.lang) === 'en', 'question list is in the clinician\'s language');
  await shot(page, '09_ask_en');
  await click(page, '[data-action="question"][data-value="urine"]');
  check(await page.locator('#qcard-title').innerText() === 'هل تشعر بألم عند التبول؟', 'question card shows the Arabic question large');
  check(await page.evaluate(() => document.activeElement?.id) === 'qcard-title', 'focus moves into the question card');
  await shot(page, '10_question_ar');
  await click(page, '[data-action="answer"][data-value="yes"]');
  await click(page, '[data-action="question"][data-value="sudden"]');
  await click(page, '[data-action="answer"][data-value="no"]');
  await shot(page, '11_ask_answered_en');
  await click(page, '#bar [data-action="go"][data-value="summary"]');
  const clin2 = await page.locator('.for-clinician').innerText();
  check(clin2.includes('Does it hurt when you pass urine?') && /YES|Yes/.test(clin2), 'answer appears on the clinician summary');
  await shot(page, '12_summary_answers');

  // print layout -> PDF the clinician can keep
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: `${outDir}/summary_print.pdf`, format: 'A4', printBackground: true });
  await page.emulateMedia({ media: 'screen' });

  // offline: service worker cached the shell, reload with the network off
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await ctx.setOffline(true);
  await page.reload();
  check(await page.locator('.welcome h1').innerText() === 'Where It Hurts', 'app reloads and works with the network off');
  check((await page.evaluate(() => window.__wih.getState())).regions.length === 0, 'reload forgets every answer (nothing stored)');
  await ctx.setOffline(false);

  check(page.errors.length === 0, `no console errors (${page.errors.join(' | ')})`);
  await ctx.close();
}

// ---------- phone width ----------
{
  const { ctx, page } = await newPage({ width: 375, height: 812 }, 2);
  await page.goto(base);
  await click(page, '[data-action="lang"][data-role="patientLang"][data-value="es"]');
  await click(page, '[data-action="lang"][data-role="clinicianLang"][data-value="ko"]');
  check(await overflowX(page) <= 0, '375px welcome: no horizontal overflow');
  await shot(page, '20_phone_welcome_es');
  await click(page, 'main [data-action="go"][data-value="where"]');
  await click(page, 'path[data-value="chest_l"]');
  check(await overflowX(page) <= 0, '375px body map: no horizontal overflow');
  await shot(page, '21_phone_where_es');
  for (const s of ['feel', 'bad', 'since', 'other']) {
    await go(page, s);
    check(await overflowX(page) <= 0, `375px ${s}: no horizontal overflow`);
  }
  await go(page, 'bad');
  await click(page, '[data-action="sev"][data-value="4"]');
  await shot(page, '22_phone_severity_es');
  await go(page, 'since');
  await go(page, 'other');
  await click(page, '[data-group="symptoms"][data-value="breath"]');
  await go(page, 'summary');
  check(await overflowX(page) <= 0, '375px summary: no horizontal overflow');
  const ko = await page.locator('.for-clinician').innerText();
  check(ko.includes('가슴 왼쪽') && ko.includes('10점 중 4점 (중간)') && ko.includes('숨쉬기 힘듦'), 'Korean clinician card shows the Spanish patient\'s answers');
  await page.screenshot({ path: `${outDir}/23_phone_summary_ko.png`, fullPage: true });
  await click(page, 'main [data-action="go"][data-value="ask"]');
  await click(page, '[data-action="question"][data-value="breathnow"]');
  check(await overflowX(page) <= 0, '375px question card: no horizontal overflow');
  await shot(page, '24_phone_question_es');
  check(page.errors.length === 0, `phone: no console errors (${page.errors.join(' | ')})`);
  await ctx.close();
}

await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
