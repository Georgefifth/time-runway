// The past-time primary label after toggling "Repeat on weekdays" on a FRIDAY, where
// the repeat rule skips the weekend: does the button still promise "tomorrow"?
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const KEY = "time-runway/event-v1";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
await ctx.addInitScript(({ key }) => { try { localStorage.removeItem(key); } catch {} }, { key: KEY });
const page = await ctx.newPage();
await page.goto(`${LIVE}?at=${encodeURIComponent("2026-12-11T09:00:00")}`, { waitUntil: "load" }); // Friday
await page.getByRole("button", { name: "Use my own event" }).click();
await page.waitForTimeout(150);
await page.getByLabel("Event name").fill("Project Sync");
await page.getByLabel("Time it starts").fill("08:55");
await page.getByRole("button", { name: /Start the runway/ }).click();
await page.waitForTimeout(200);
const step1 = await page.evaluate(() => ({
  primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
  error: (document.getElementById("time-error") || {}).innerText || null,
  repeat: document.querySelector('input[name="repeat"]').checked,
}));
await page.screenshot({ path: `${OUT}/shots/l26e3-friday-error.png` });
await page.locator('input[name="repeat"]').check();
await page.waitForTimeout(200);
const step2 = await page.evaluate(() => ({
  primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
  error: (document.getElementById("time-error") || {}).innerText || null,
  hint: (document.getElementById("time-hint") || {}).innerText || null,
  describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
  invalid: document.getElementById("event-time-input").getAttribute("aria-invalid"),
  repeat: document.querySelector('input[name="repeat"]').checked,
}));
await page.screenshot({ path: `${OUT}/shots/l26e3-friday-repeat-on.png` });
await page.locator('[data-variant="primary"]').click();
await page.waitForTimeout(300);
const step3 = await page.evaluate(() => ({
  state: document.getElementById("app").dataset.state,
  eventLine: (document.querySelector(".event-line") || {}).innerText || null,
  stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
}));
await page.screenshot({ path: `${OUT}/shots/l26e3-friday-after-click.png` });
fs.writeFileSync(`${OUT}/l26e3-friday.json`, JSON.stringify({ step1, step2, step3 }, null, 2));
console.log(JSON.stringify({ step1, step2, step3 }, null, 2));
await browser.close();
