import { chromium } from '/Users/prometheus/node_modules/playwright/index.mjs';
const APP = process.env.QA_APP || 'http://127.0.0.1:4173/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
page.setDefaultTimeout(5000);
await page.goto(APP + '#accounts');
await page.waitForTimeout(600);
await page.evaluate(() => window.MMA.users.create('Probe', 1));
await page.waitForTimeout(300);
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(APP + '#game/potion');
await page.waitForTimeout(700);
// start the guided walkthrough (queues 9 timed steps at 480ms intervals)
await page.locator('#app button:visible', { hasText: /Show me|Покажи/i }).first().click();
await page.waitForTimeout(600);
// switch mode while timers are pending
await page.locator('#app .screen-header button:not([data-route])', { hasText: /Forward spell|Undo spell|Напред|Обратно/i }).first().click();
await page.waitForTimeout(5200); // longer than the full timer queue
const age = await page.locator('.potion-machine .hud-value').textContent();
console.log('after-switch idle age on CURRENT machine:', age);
console.log('console/page errors while idling:', JSON.stringify(errors));
await browser.close();
if (errors.length) process.exit(1);
