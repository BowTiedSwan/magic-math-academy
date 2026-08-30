import { chromium } from '/Users/prometheus/node_modules/playwright/index.mjs';

const APP = 'file:///Users/prometheus/Documents/math-magic-academy/index.html';
const results = [];
const rec = (id, pass, detail = '') => { results.push({ id, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}${detail ? ' — ' + detail : ''}`); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
page.setDefaultTimeout(5000);
// account prelude: create + activate a student before any game flow
await page.goto(APP + '#accounts');
await page.waitForTimeout(600);
await page.evaluate(() => window.MMA.users.create('Tester', 1));
await page.waitForTimeout(300);
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));

// ================= S5: POTION =================
console.log('>> potion');
await page.goto(APP + '#game/potion');
await page.waitForTimeout(700);
await page.locator('.exercise-card input').fill('100');
await page.locator('.exercise-card .magic-button').click();
await page.waitForTimeout(300);
const wrongFb = await page.locator('.feedback').getAttribute('class');
rec('S5.potion-wrong-feedback', /is-try-again/.test(wrongFb || ''), wrongFb);

const chipSeq = ['-3', '-3', '-3', '×2', '×2', '+20', '+20', '+20', '+20'];
const expected = ['15', '12', '9', '18', '36', '56', '76', '96', '116'];
const valuesSeen = [];
for (const label of chipSeq) {
  await page.locator('button.operation-chip:not([disabled])', { hasText: label }).first().click();
  await page.waitForTimeout(120);
  valuesSeen.push(await page.locator('.potion-machine .hud-value').textContent());
}
rec('S5.potion-chip-sequence', JSON.stringify(valuesSeen) === JSON.stringify(expected), valuesSeen.join(','));
await page.locator('.exercise-card input').fill('116');
await page.locator('.exercise-card .magic-button').click();
await page.waitForTimeout(400);
const okFb = await page.locator('.feedback').getAttribute('class');
rec('S5.potion-correct-feedback', /is-correct/.test(okFb || ''), okFb);
const potionState = await page.evaluate(() => window.MMA.state.get().games.potion);
rec('S5.potion-state-saved', !!(potionState && potionState.completed && potionState.bestStars === 3), JSON.stringify(potionState));
await page.screenshot({ path: 'qa-shots/potion-solved.png', fullPage: true });

// ================= S6: BOSS room 1 =================
console.log('>> boss');
await page.evaluate(() => { location.hash = 'game/boss'; });
await page.waitForTimeout(600);
await page.locator('#app button:visible', { hasText: /room 1/i }).first().click();
await page.waitForTimeout(600);
await page.screenshot({ path: 'qa-shots/boss-room1.png', fullPage: true });

const hintBefore = await page.locator('#app .hint-box').first().innerText();
await page.locator('#app button:visible', { hasText: /^Hint$|Подсказка/i }).first().click();
await page.waitForTimeout(250);
const hintAfter = await page.locator('#app .hint-box').first().innerText();
rec('S6.boss-hint-reveals', hintAfter.trim() !== hintBefore.trim() && hintAfter.trim().length > 0, `before="${hintBefore.trim().slice(0,40)}" after="${hintAfter.trim().slice(0,40)}"`);

const inputs = page.locator('.exercise-card input:visible');
const inputCount = await inputs.count();
rec('S6.b1-input-count', inputCount === 4, `inputs=${inputCount}`);
const bossAnswers = ['1325', '325', '263', '412'];
for (let i = 0; i < inputCount && i < bossAnswers.length; i += 1) {
  await inputs.nth(i).fill(bossAnswers[i]);
}
await page.locator('#app button:visible', { hasText: /Check|Провери/i }).first().click();
await page.waitForTimeout(450);
const fbClass = await page.locator('#app .feedback').getAttribute('class');
rec('S6.b1-correct-feedback', /is-correct/.test(fbClass || ''), fbClass);
const badges = await page.evaluate(() => window.MMA.state.get().boss.badges);
rec('S6.boss-badge-b1', !!badges.b1, JSON.stringify(Object.keys(badges)));
const bossMeta = await page.evaluate(() => ({ completed: window.MMA.state.get().boss.completed, bestStars: window.MMA.state.get().boss.bestStars }));
rec('S6.boss-not-complete-at-1', bossMeta.completed === false && bossMeta.bestStars === 0, JSON.stringify(bossMeta));
await page.screenshot({ path: 'qa-shots/boss-room1-solved.png', fullPage: true });

// ================= FLIGHT =================
console.log('>> flight');
await page.evaluate(() => { location.hash = 'game/flight'; });
await page.waitForTimeout(600);
await page.screenshot({ path: 'qa-shots/flight-en.png', fullPage: true });
async function flyLeg(speed, time) {
  await page.locator('#app button.operation-chip', { hasText: speed }).first().click();
  await page.waitForTimeout(120);
  await page.locator('#app button.operation-chip', { hasText: time }).first().click();
  await page.waitForTimeout(120);
  const fly = page.locator('#app button:visible:not([disabled])', { hasText: /Fly this leg/i }).first();
  await fly.click();
  await page.waitForTimeout(350);
}
await flyLeg('50', 'half hour');
await flyLeg('90', '2 hours');
await flyLeg('140', 'quarter hour');
const hudVal = await page.locator('.flight-track .hud-value').textContent();
rec('S7.flight-total-240', /240/.test(hudVal), `hud=${hudVal}`);
await page.screenshot({ path: 'qa-shots/flight-driven.png', fullPage: true });

// ================= CAVE =================
console.log('>> cave');
await page.evaluate(() => { location.hash = 'game/cave'; });
await page.waitForTimeout(600);
await page.screenshot({ path: 'qa-shots/cave-en.png', fullPage: true });
await page.locator('#app button.operation-chip', { hasText: /Raven|Гарван/i }).first().click();
await page.locator('#app button.operation-chip', { hasText: /Raven|Гарван/i }).nth(1).click();
await page.locator('#app button.operation-chip', { hasText: /Cat|Котар/i }).first().click();
await page.locator('#app button.operation-chip', { hasText: /Cat|Котар/i }).nth(1).click();
await page.locator('#app button.operation-chip', { hasText: /Cat|Котар/i }).nth(2).click();
await page.waitForTimeout(250);
const tableAfterTally = await page.locator('.cave-table').innerText();
rec('S7.cave-tally-updates', /2/.test(tableAfterTally) && /3/.test(tableAfterTally), tableAfterTally.replace(/\s+/g, ' ').slice(0, 80));
await page.locator('#app button:visible', { hasText: /Reveal|Групи/i }).first().click();
await page.waitForTimeout(300);
const barModels = await page.locator('#app .bar-model').count();
rec('S7.cave-group-reveal', barModels >= 1, `bar-models=${barModels}`);
await page.locator('#app button:visible', { hasText: /Collect|звезд|Звезд/i }).first().click();
await page.waitForTimeout(400);
const caveFb = await page.locator('#app .feedback').getAttribute('class').catch(() => '');
rec('S7.cave-star-feedback', /is-correct/.test(caveFb || ''), caveFb);
const caveState = await page.evaluate(() => window.MMA.state.get().games.cave);
rec('S7.cave-state-saved', !!(caveState && caveState.completed), JSON.stringify(caveState));
await page.screenshot({ path: 'qa-shots/cave-solved.png', fullPage: true });

// ================= S9: parent reset two-step =================
console.log('>> reset');
await page.evaluate(() => { location.hash = 'parent'; });
await page.waitForTimeout(500);
const resetBtn = page.locator('button', { hasText: /Start over|Отново/i }).first();
await resetBtn.click();
await page.waitForTimeout(300);
rec('S9.reset-step1', await page.locator('button', { hasText: /Cancel|Отказ/i }).first().isVisible(), 'cancel visible');
await page.locator('button', { hasText: /Cancel|Отказ/i }).first().click();
await page.waitForTimeout(200);
const badgesKept = await page.evaluate(() => Object.keys(window.MMA.state.get().boss.badges).length);
rec('S9.reset-cancel-keeps', badgesKept === 1, `badges=${badgesKept}`);
await resetBtn.click();
await page.waitForTimeout(200);
await resetBtn.click();
await page.waitForTimeout(400);
const afterReset = await page.evaluate(() => window.MMA.state.get());
rec('S9.reset-clears', Object.keys(afterReset.boss.badges).length === 0 && !afterReset.levels.L0.completed && (!afterReset.games.potion || afterReset.games.potion.completed !== true), '');
await page.screenshot({ path: 'qa-shots/parent-after-reset.png', fullPage: true });

rec('X.console-clean-session', errors.length === 0, JSON.stringify(errors.slice(0, 5)));

await browser.close();
const failed = results.filter(r => !r.pass);
console.log(`\n==== INTERACTIVE SUMMARY: ${results.length - failed.length}/${results.length} passed ====`);
if (failed.length) { console.log('FAILED:'); failed.forEach(f => console.log(`  - ${f.id}: ${f.detail}`)); process.exit(1); }
