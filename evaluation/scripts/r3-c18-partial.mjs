// Round 3, partial evidence for C18 (still BLOCKED): this environment cannot make
// document.hidden true (no display, headless Chromium). What can be shown is the recovery
// path the contract cares about: after 30 s in which the page could not run its timers
// (a main-thread block, the same effect as a throttled background tab), the first state
// read on the next frame already matches the real clock. Plus a slow-network probe.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const browser = await chromium.launch();
const out = {};
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(() => {
    try {
      const t = new Date(Date.now() + 40 * 60000);
      const time = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
      localStorage.setItem("time-runway/event-v1", JSON.stringify({ name: "Throttle test", time, leadMinutes: 15, repeatWeekdays: false, chime: false, savedAt: Date.now() - 60000 }));
    } catch {}
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`${LIVE}?at=${encodeURIComponent(new Date(Date.now() + 5 * 60000).toISOString())}`, { waitUntil: "load" });
  // event 40 min after ?at, lead 15 -> lead instant 25 min after ?at; set ?at so the lead
  // instant is 25 s away, then block the main thread for 30 s.
  await page.waitForTimeout(200);
  const before = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, fig: document.querySelector("[data-figure]")?.innerText, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 80) }));
  // Re-anchor: reload with ?at = event - lead - 25 s is not possible without knowing the time;
  // instead read the stored time and reload 25 s before the lead instant.
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("time-runway/event-v1")));
  const [hh, mm] = stored.time.split(":").map(Number);
  const ev = new Date(); ev.setHours(hh, mm, 0, 0); if (ev < new Date()) ev.setDate(ev.getDate() + 1);
  const leadAt = new Date(ev.getTime() - stored.leadMinutes * 60000);
  await page.goto(`${LIVE}?at=${encodeURIComponent(new Date(leadAt.getTime() - 25000).toISOString())}`, { waitUntil: "load" });
  await page.waitForTimeout(300);
  const t0 = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, wall: Date.now(), fig: document.querySelector("[data-figure]")?.innerText }));
  const blocked = await page.evaluate(async () => {
    const start = Date.now();
    while (Date.now() - start < 30000) { /* block timers, like a throttled tab */ }
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
    await new Promise((r) => requestAnimationFrame(r));
    const firstFrame = { state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 90), wall: Date.now(), live: document.querySelector('[aria-live="polite"]').innerText };
    await new Promise((r) => setTimeout(r, 250));
    const later = { state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 90), wall: Date.now() };
    return { firstFrame, later };
  }, null, { timeout: 60000 });
  const blockedFlat = { ...blocked.firstFrame, later: blocked.later };
  const expectedElapsed = (blockedFlat.wall - t0.wall) / 1000;
  out.throttle = { t0, blocked: blockedFlat, elapsedSec: expectedElapsed, leadInstant: leadAt.toISOString(), errors };
  await page.screenshot({ path: `${OUT}/shots/C18-after-throttle.png` });
  console.log("partial C18:", JSON.stringify(out.throttle));
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await ctx.route("**/*", async (r) => { await new Promise((res) => setTimeout(res, 1200)); await r.continue(); });
  const t0 = Date.now();
  await page.goto(LIVE, { waitUntil: "load" });
  const loadMs = Date.now() - t0;
  const m = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, h1: document.querySelector("h1")?.innerText, figure: document.querySelector("[data-figure]")?.innerText, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  out.slowNetwork = { loadMs, ...m };
  console.log("slow network:", JSON.stringify(out.slowNetwork));
  await page.screenshot({ path: `${OUT}/shots/slow-network.png` });
  await ctx.close();
}
fs.writeFileSync(`${OUT}/c18-partial.json`, JSON.stringify(out, null, 2));
await browser.close();
