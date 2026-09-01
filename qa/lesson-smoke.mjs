import { chromium } from '/Users/prometheus/node_modules/playwright/index.mjs';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
page.setDefaultTimeout(6000);
const errs = [];
page.on('pageerror', e => errs.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto('http://127.0.0.1:4173/#accounts');
await page.waitForTimeout(600);
await page.evaluate(() => window.MMA.users.create('L0Probe2', 1));
await page.waitForTimeout(300);
await page.goto('http://127.0.0.1:4173/#level/L0');
await page.waitForTimeout(800);

// advance through slides to Start practice
for (let i = 0; i < 4; i += 1) {
  const next = page.locator('#app button:visible', { hasText: /Next|Start practice/i }).last();
  if (!(await next.count())) break;
  const label = await next.textContent();
  await next.click();
  await page.waitForTimeout(250);
  if (/Start practice/i.test(label || '')) break;
}

async function pickChip(pattern) {
  const chip = page.locator('#app .task-card button.operation-chip:visible', { hasText: pattern }).first();
  await chip.click();
  await page.waitForTimeout(150);
}
async function check() {
  await page.locator('#app button:visible', { hasText: /^Check$/ }).first().click();
  await page.waitForTimeout(300);
}
async function continueOn() {
  const cont = page.locator('#app button:visible', { hasText: /Continue|Продължи/i }).first();
  if (await cont.count()) { await cont.click(); await page.waitForTimeout(300); }
  const prompt = await page.evaluate(() => {
    const el = document.querySelector('#app .task-card h3, #app .task-card .task-prompt, #app .task-card');
    return el ? el.innerText.split('\n').slice(0, 3).join(' | ').slice(0, 90) : 'NO CARD';
  });
  console.log('  >> now on:', prompt);
}

// e1: compare (correct)
await pickChip(/compare two numbers|compare/i);
await check();
await continueOn();
// e2: DELIBERATE wrong first (pick minus) to test ladder, then correct (product)
await pickChip(/difference/i);
await check();
await page.waitForTimeout(200);
const ladder = await page.evaluate(() => {
  const fb = document.querySelector('#app .feedback');
  const hints = document.querySelectorAll('#app .hint-box, #app .tip-strip').length;
  return { fb: fb ? fb.className : null, hints };
});
console.log('e2 wrong-1st ladder:', JSON.stringify(ladder));
await pickChip(/product/i);
await check();
await continueOn();
// e3: half
await pickChip(/divide by 2|деля на 2|half/i);
await check(); await continueOn();
// e4: x
await pickChip(/product/i);
await check(); await continueOn();
// e5: + (plus)
await pickChip(/\+ sum|сбор/i);
await check(); await continueOn();
// e6: - (minus)
await pickChip(/− difference|разлика/i);
await check(); await continueOn();
// e7: match pairs (4 lefts in fixed order: altogether, left, timesMore, half)
const pairs = [/altogether|общо/i, /are left|остават/i, /times as many|пъти повече/i, /^half|половина/i];
const rights = [/\+ sum|сбор/i, /− difference|разлика/i, /× product|произведение/i, /half: divide|деля на 2/i];
for (let i = 0; i < 4; i += 1) {
  const left = page.locator('#app .task-card button:visible', { hasText: pairs[i] }).first();
  await left.click(); await page.waitForTimeout(120);
  const right = page.locator('#app .task-card button.operation-chip:visible', { hasText: rights[i] }).first();
  await right.click(); await page.waitForTimeout(120);
}
await check(); await continueOn();
// e8: pattern inputs
const inputs = page.locator('#app .task-card input:visible');
const n = await inputs.count();
for (let k = 0; k < n; k += 1) { await inputs.nth(k).fill('🐈‍⬛'); }
await check(); await page.waitForTimeout(400);
await continueOn();
await page.waitForTimeout(500);

const completed = await page.evaluate(() => window.MMA.state.getLevel('L0'));
console.log('--- screen at end:', (await page.locator('#app').innerText()).replace(/\s+/g, ' ').slice(0, 400));
const finalText = (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
console.log('L0 state:', JSON.stringify(completed));
console.log('completion card shown:', /You solved|Реши \d/i.test(finalText));
await page.screenshot({ path: '/var/folders/5z/xjtf7jh927d89fg8p439ppf80000gn/T/opencode/mathproblems/qa-shots/react-l0-complete.png', fullPage: true });
console.log('errors:', JSON.stringify(errs.slice(0, 3)));
await browser.close();
const pass = completed.completed === true && completed.stars >= 2 && errs.length === 0;
process.exit(pass ? 0 : 1);
