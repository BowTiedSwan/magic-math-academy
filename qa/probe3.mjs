import { chromium } from '/Users/prometheus/node_modules/playwright/index.mjs';
const APP = 'file:///Users/prometheus/Documents/math-magic-academy/index.html';
const ROUTES = ['intro','map','level/L0','level/L1','level/L2','level/L3','level/L4','level/L5','level/L6','level/L7','game/potion','game/flight','game/cave','game/boss','vocab','parent','accounts'];
const results = [];
const rec = (id, pass, detail = '') => { results.push({ id, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}${detail ? ' — ' + detail : ''}`); };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
page.setDefaultTimeout(5000);
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(APP + '#accounts');
await page.waitForTimeout(700);
await page.evaluate(() => window.MMA.users.create('LangProbe', 1));
await page.waitForTimeout(400);

for (const route of ROUTES) {
  await page.evaluate(r => { location.hash = r; }, route);
  await page.waitForTimeout(450);
  const toggles = await page.locator('.lang-toggle').count();
  rec(`T.${route}.toggle-present`, toggles === 1, `count=${toggles}`);
  await page.evaluate(() => window.MMA.setLanguage('en'));
  await page.waitForTimeout(350);
  const enText = await page.locator('#app').innerText();
  const cyr = enText.match(/[\u0400-\u04FF]+/g);
  if (route === 'vocab') {
    // the flashcards intentionally teach Bulgarian terms in both UI languages
    rec(`L.${route}.en-pure`, !!cyr, cyr ? 'bg-terms-shown (by design)' : 'NO BG TERMS');
  } else {
    rec(`L.${route}.en-pure`, !cyr, cyr ? cyr.slice(0, 5).join('|') : '');
  }
  await page.evaluate(() => window.MMA.setLanguage('bg'));
  await page.waitForTimeout(350);
  const bgText = await page.locator('#app').innerText();
  const hasCyr = /[\u0400-\u04FF]/.test(bgText);
  const engLeak = bgText.match(/\b(Task|Check|Continue|Hints|Back to the map|Practice magic|Show me|Fly this leg|Your mission|Your task|I know it|Still practicing)\b/g);
  rec(`L.${route}.bg-pure`, hasCyr && !engLeak, (hasCyr ? 'cyr-ok' : 'NO-CYR') + (engLeak ? ' leak:' + engLeak.slice(0, 4).join('|') : ''));
  await page.evaluate(() => window.MMA.setLanguage('en'));
  await page.waitForTimeout(200);
}

// vocab functional smoke: dueCount>0 on fresh user, answer a card, box updates
await page.evaluate(() => { location.hash = 'vocab'; });
await page.waitForTimeout(600);
const due0 = await page.evaluate(() => window.MMA.vocab.dueCount());
rec('V.vocab-due-initial', due0 > 0, `due=${due0}`);
const knowBtn = page.locator('#app button:visible', { hasText: /I know it|Знам го/i }).first();
if (await knowBtn.count()) {
  await knowBtn.click();
  await page.waitForTimeout(600);
  const cards = await page.evaluate(() => window.MMA.state.get().vocab.cards);
  const answered = Object.values(cards).filter(c => c.seen > 0).length;
  rec('V.vocab-answer-updates', answered >= 1, JSON.stringify(Object.entries(cards).slice(0, 2)));
} else {
  rec('V.vocab-answer-updates', false, 'no know-it button');
}
const sum = await page.evaluate(() => window.MMA.vocab.summarize(window.MMA.state.get().vocab));
rec('V.vocab-summarize', sum && typeof sum.counts.learned === 'number', JSON.stringify(sum.counts));
rec('X.console-clean', errors.length === 0, JSON.stringify(errors.slice(0, 5)));

await browser.close();
const failed = results.filter(r => !r.pass);
console.log(`\n==== LANGUAGE SUMMARY: ${results.length - failed.length}/${results.length} passed ====`);
if (failed.length) { failed.forEach(f => console.log(`  - ${f.id}: ${f.detail}`)); process.exit(1); }
