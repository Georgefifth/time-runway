// Round 3 product-use run: the representative case from project/spec.md line 29-32,
// run independently end to end, then the follow-on reuse task with the same saved event.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();
const log = {};

// One profile, one saved event. The test clock is a reload with a different ?at; localStorage survives.
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
await ctx.addInitScript(() => { try { if (!sessionStorage.getItem("__init__")) { localStorage.removeItem("time-runway/event-v1"); sessionStorage.setItem("__init__", "1"); } } catch {} });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

// 1. 14:08, mid-task: open the page and enter the event through the UI.
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 14, 8, 0))}`, { waitUntil: "load" });
log.landing = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
const t0 = Date.now();
await page.click('[data-action="open-form"]');
await page.fill("#event-name-input", "Budget review");
await page.fill("#event-time-input", "14:30");
await page.check('input[name="repeat"]');
await page.click('[data-action="submit"]');
await page.waitForTimeout(200);
log.enteredMs = Date.now() - t0;
log.afterEntry = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), stored: JSON.parse(localStorage.getItem("time-runway/event-v1")) }));
await page.screenshot({ path: `${OUT}/shots/PU-1-entered-1408.png` });

// 2. The 14:20 moment: same profile, the documented test clock, nothing re-entered.
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 14, 19, 58))}`, { waitUntil: "load" });
const samples = [];
const states = [];
await page.evaluate(() => {
  window.__states = [];
  new MutationObserver(() => window.__states.push({ t: Date.now(), s: document.querySelector("#app").dataset.state }))
    .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  window.__live = [];
  new MutationObserver((m) => window.__live.push(document.querySelector('[aria-live="polite"]').innerText))
    .observe(document.querySelector('[aria-live="polite"]'), { childList: true, subtree: true });
});
for (let i = 0; i < 40; i++) {
  samples.push(await page.evaluate(() => ({ s: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 120), live: document.querySelector('[aria-live="polite"]').innerText, wall: Date.now() })));
  await page.waitForTimeout(100);
}
const firstCue = samples.find((s) => s.s === "cue");
log.t1408 = { firstCue, transitions: await page.evaluate(() => window.__states), live: await page.evaluate(() => window.__live) };
log.storedAfter = await page.evaluate(() => JSON.parse(localStorage.getItem("time-runway/event-v1")));
await page.screenshot({ path: `${OUT}/shots/PU-2-cue-1420.png` });

// 3. Acknowledge.
await page.click('[data-action="ack"]');
await page.waitForTimeout(200);
log.ack = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
await page.screenshot({ path: `${OUT}/shots/PU-3-switched.png` });

// 4. Follow-on: the next weekday, same saved event, nothing re-entered.
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 14, 14, 19, 30))}`, { waitUntil: "load" });
log.monday = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), badge: document.querySelector(".badge")?.innerText, stored: JSON.parse(localStorage.getItem("time-runway/event-v1")) }));
await page.screenshot({ path: `${OUT}/shots/PU-4-monday-runway.png` });
await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 40000 }).catch(() => {});
log.mondayCue = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
await page.screenshot({ path: `${OUT}/shots/PU-5-monday-cue.png` });
log.errors = errors;

fs.writeFileSync(`${OUT}/product-use.json`, JSON.stringify(log, null, 2));
console.log(JSON.stringify(log, null, 2));
await browser.close();
