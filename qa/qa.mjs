import { chromium } from '/Users/prometheus/node_modules/playwright/index.mjs';
import { mkdirSync } from 'fs';

const APP = 'file:///Users/prometheus/Documents/math-magic-academy/index.html';
const SHOTS = '/var/folders/5z/xjtf7jh927d89fg8p439ppf80000gn/T/opencode/mathproblems/qa-shots';
mkdirSync(SHOTS, { recursive: true });

const ROUTES = ['intro','map','level/L0','level/L1','level/L2','level/L3','level/L4','level/L5','level/L6','level/L7','game/potion','game/flight','game/cave','game/boss','vocab','parent','accounts'];

const results = [];
function record(id, pass, detail = '') {
  results.push({ id, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}${detail ? ' — ' + detail : ''}`);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 900, height: 800 } });
const page = await context.newPage();

const consoleErrors = [];
const pageErrors = [];
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => pageErrors.push(String(e)));

async function createUserViaUI(name, avatarIndex) {
  await page.goto(APP + '#accounts');
  await page.waitForTimeout(500);
  await page.locator('.avatar-grid .avatar-option').nth(avatarIndex).click();
  await page.locator('#app input[type="text"]').first().fill(name);
  await page.locator('#app button:visible', { hasText: /Start playing|Започни играта/i }).first().click();
  await page.waitForTimeout(500);
}

// ---------- S0: accounts-first flow ----------
await page.goto(APP);
await page.waitForTimeout(700);
const hash0 = await page.evaluate(() => location.hash);
record('S0.fresh-lands-accounts', hash0 === '#accounts', `hash=${hash0}`);
const accTitle = await page.locator('h1, h2').first().textContent().catch(() => '');
record('S0.accounts-title', /Who is playing|Кой играе/i.test(accTitle || ''), `h="${accTitle}"`);
await page.screenshot({ path: `${SHOTS}/accounts-fresh.png`, fullPage: true });

await createUserViaUI('Lora', 0);
const hash1 = await page.evaluate(() => location.hash);
record('S0.create-user-enters-intro', hash1 === '#intro', `hash=${hash1}`);
const h1 = await page.locator('h1').first().textContent().catch(() => null);
record('S1.intro-h1', !!h1, `h1="${h1}"`);
await page.screenshot({ path: `${SHOTS}/intro-en.png`, fullPage: true });

await page.click('[data-route="map"]');
await page.waitForTimeout(500);
const levelNodes = await page.locator('.level-node:not(.game-node)').count();
const gameNodes = await page.locator('.game-node:not(.vocab-node)').count();
const vocabNodes = await page.locator('.vocab-node').count();
const bossNodes = await page.locator('.boss-tower').count();
const vocabBtn = await page.locator('[data-route="vocab"]').count();
const userChip = await page.locator('.user-chip').count();
record('S1.map-levels', levelNodes === 8, `level nodes=${levelNodes}`);
record('S1.map-games', gameNodes === 3, `game nodes=${gameNodes}`);
record('S1.map-vocab-node', vocabNodes === 1, `vocab node=${vocabNodes}`);
record('S1.map-boss', bossNodes === 1, `boss nodes=${bossNodes}`);
record('S1.map-vocab', vocabBtn >= 1, `vocab=${vocabBtn}`);
record('S1.map-userchip', userChip >= 1, `chip=${userChip}`);
await page.screenshot({ path: `${SHOTS}/map-en.png`, fullPage: true });

// ---------- S4: console clean so far ----------
record('S4.console-clean', consoleErrors.length === 0 && pageErrors.length === 0,
  `consoleErrors=${JSON.stringify(consoleErrors)} pageErrors=${JSON.stringify(pageErrors)}`);

// ---------- S3: every route, both languages, no missing keys ----------
async function scanRoute(route) {
  try {
    await page.evaluate(r => { location.hash = r; }, route);
    await page.waitForTimeout(450);
    const textEN = (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
    const missEN = textEN.match(/\[missing:[^\]]+\]/g);
    record(`S3.${route}.en-no-missing`, !missEN, missEN ? missEN.join(',') : '');
    await page.evaluate(() => window.MMA.setLanguage('bg'));
    await page.waitForTimeout(450);
    const textBG = (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
    const missBG = textBG.match(/\[missing:[^\]]+\]/g);
    record(`S3.${route}.bg-no-missing`, !missBG, missBG ? missBG.join(',') : '');
    if (route === 'map' || route === 'vocab' || route === 'accounts') await page.screenshot({ path: `${SHOTS}/${route.replace(/\W/g, '_')}-bg.png`, fullPage: true });
    await page.evaluate(() => window.MMA.setLanguage('en'));
    await page.waitForTimeout(300);
    const langAfter = await page.evaluate(() => window.MMA.getLanguage());
    record(`S3.${route}.toggle-returns`, langAfter === 'en', `lang=${langAfter}`);
  } catch (e) {
    record(`S3.${route}.scan`, false, String(e).slice(0, 200));
    await page.evaluate(() => window.MMA.setLanguage('en')).catch(() => {});
  }
}
for (const r of ROUTES) await scanRoute(r);

// ---------- S2: persistence via state API + reload ----------
await page.evaluate(() => { location.hash = 'map'; });
await page.waitForTimeout(300);
await page.evaluate(() => {
  window.MMA.state.completeLevel('L0', { total: 6, correctFirstTry: 6, attempts: 6 });
  window.MMA.state.completeGame('potion', { stars: 3, completed: true });
  window.MMA.state.completeBossProblem('b3', { correctFirstTry: true, hintsUsed: 0, attempts: 1 });
});
await page.reload();
await page.waitForTimeout(700);
const activeAfterReload = await page.evaluate(() => window.MMA.users.activeId());
record('S2.active-user-persists', !!activeAfterReload, `active=${activeAfterReload}`);
const hashAfterReload = await page.evaluate(() => location.hash);
record('S2.route-persists', hashAfterReload === '#map', `hash=${hashAfterReload}`);
const l0complete = await page.locator('.level-node:not(.game-node)').first().getAttribute('class');
record('S2.l0-persist', /is-complete/.test(l0complete || ''), `class="${l0complete}"`);
const potionStars = await page.evaluate(() => window.MMA.state.get().games.potion);
record('S2.potion-persist', potionStars && potionStars.bestStars === 3, JSON.stringify(potionStars));
const badge = await page.evaluate(() => window.MMA.state.get().boss.badges.b3);
record('S2.boss-badge-persist', !!badge, JSON.stringify(badge));
await page.evaluate(() => { location.hash = 'parent'; });
await page.waitForTimeout(500);
const parentText = (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
record('S2.parent-mastery', /L0|Урок|Lesson|First Sparks|Първи/i.test(parentText) && /Звезди|Stars/i.test(parentText), '');
record('S2.parent-perstudent', /By student|По ученици|Lora/i.test(parentText), '');
await page.screenshot({ path: `${SHOTS}/parent-en.png`, fullPage: true });

// ---------- S10: multi-user isolation ----------
await page.evaluate(() => { location.hash = 'accounts'; });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOTS}/accounts-with-user.png`, fullPage: true });
await createUserViaUI('Mira', 4);
await page.evaluate(() => { location.hash = 'map'; });
await page.waitForTimeout(500);
const l0ForMira = await page.locator('.level-node:not(.game-node)').first().getAttribute('class');
record('S10.isolation', !/is-complete/.test(l0ForMira || ''), `mira L0 class="${l0ForMira}"`);
const chipText = await page.locator('.user-chip').innerText().catch(() => '');
record('S10.chip-shows-mira', /Mira/i.test(chipText || ''), `chip="${chipText}"`);
// parent shows both students
await page.evaluate(() => { location.hash = 'parent'; });
await page.waitForTimeout(500);
const parentBoth = (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
record('S10.parent-both-students', /Lora/i.test(parentBoth) && /Mira/i.test(parentBoth), '');
await page.screenshot({ path: `${SHOTS}/parent-two-students.png`, fullPage: true });

// ---------- S7: mobile viewport ----------
const mob = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mob.newPage();
const mobErrors = [];
mpage.on('console', m => { if (m.type() === 'error') mobErrors.push(m.text()); });
mpage.on('pageerror', e => mobErrors.push(String(e)));
await mpage.goto(APP + '#accounts');
await mpage.waitForTimeout(600);
const mOverflow = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
record('S7.mobile-accounts-no-hscroll', !mOverflow, `overflow=${mOverflow}`);
await mpage.evaluate(() => window.MMA.users.create('Mob', 2));
await mpage.waitForTimeout(400);
await mpage.goto(APP + '#map');
await mpage.waitForTimeout(600);
const mOverflow2 = await mpage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
record('S7.mobile-no-hscroll', !mOverflow2, `overflow=${mOverflow2}`);
await mpage.screenshot({ path: `${SHOTS}/map-mobile.png`, fullPage: true });
record('S7.mobile-console-clean', mobErrors.length === 0, JSON.stringify(mobErrors.slice(0, 3)));

await browser.close();

const failed = results.filter(r => !r.pass);
console.log(`\n==== SUMMARY: ${results.length - failed.length}/${results.length} passed ====`);
if (failed.length) { console.log('FAILED:'); failed.forEach(f => console.log(`  - ${f.id}: ${f.detail}`)); process.exit(1); }
