// Round 3: re-test the "1 days" singular/plural defect on the live URL, both paths.
// (a) the exact round-2 repro: ack -> next -> start, tomorrow's 14:30 = 24 h 10 min.
// (b) a weekend roll: Friday's repeating 14:30 read on Saturday 14:20 = 48 h 10 min -> "2 days".
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();
const out = { checks: [] };
const check = (name, ok, detail = "") => {
  out.checks.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
};

// (a) 24 h 10 min
for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript((key) => {
    try {
      if (!sessionStorage.getItem("__seeded__")) {
        localStorage.setItem(key, JSON.stringify({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000 }));
        sessionStorage.setItem("__seeded__", "1");
      }
    } catch {}
  }, KEY);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 14, 19, 58))}`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await page.click('[data-action="ack"]');
  await page.click('[data-action="next"]');
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.innerText,
    caption: document.querySelector("[data-caption]")?.innerText,
    event: document.querySelector(".event-time")?.innerText,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
  }));
  check(`1-day ${vp}: figure reads "1 day 0 h 10 min" (singular, 24 h 10 min interval)`, m.figure === "1 day 0 h 10 min", `${JSON.stringify(m)} errors=${errors.length}`);
  await page.screenshot({ path: `${OUT}/shots/one-day-${vp}.png` });
  const crop = await page.evaluate(() => { const r = document.querySelector("[data-figure]").getBoundingClientRect(); return { x: Math.max(0, Math.round(r.left) - 10), y: Math.max(0, Math.round(r.top) - 10), width: Math.min(500, Math.round(r.width) + 20), height: Math.round(r.height) + 20 }; });
  await page.screenshot({ path: `${OUT}/shots/one-day-figure-${vp}.png`, clip: crop });
  out[vp] = m;
  await ctx.close();
}

// (b) 48 h 10 min: Friday's repeating 14:30 seen on Saturday 14:20 rolls to Monday.
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript((key) => {
    try {
      localStorage.setItem(key, JSON.stringify({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: true, chime: false, savedAt: Date.now() - 86400000, date: "2026-12-11" }));
    } catch {}
  }, KEY);
  const page = await ctx.newPage();
  await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 12, 14, 20, 0))}`, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.innerText,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
  }));
  check("2-day: Saturday load of a Friday repeating 14:30 reads \"2 days 0 h 10 min\" (plural, 48 h 10 min)", m.figure === "2 days 0 h 10 min", JSON.stringify(m));
  await page.screenshot({ path: `${OUT}/shots/two-days-1366.png` });
  out.twoDays = m;
  await ctx.close();
}

fs.writeFileSync(`${OUT}/one-day.json`, JSON.stringify(out, null, 2));
const failed = out.checks.filter((c) => !c.ok);
console.log(`\n${out.checks.length - failed.length}/${out.checks.length} passed`);
await browser.close();
process.exit(failed.length ? 1 : 0);
