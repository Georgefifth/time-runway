// Round 3: C17 across midnight, sampled every 250 ms for 14 s from 23:59:50 (?at),
// so the 00:00:00 lead instant is actually crossed. The completion script's version
// only sampled 3.8 s and could not reach the cue.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("time-runway/event-v1", JSON.stringify({ name: "Wind down", time: "00:10", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 3600000 }));
  } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const navs = [];
page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(f.url()); });
const base = new Date(iso(2026, 12, 11, 23, 59, 50)).getTime();
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 23, 59, 50))}`, { waitUntil: "load" });
await page.evaluate(() => {
  window.__live = [];
  new MutationObserver((m) => window.__live.push({ t: Date.now(), text: document.querySelector('[aria-live="polite"]').innerText }))
    .observe(document.querySelector('[aria-live="polite"]'), { childList: true, subtree: true });
});
const t0 = Date.now();
const samples = [];
for (let i = 0; i < 56; i++) {
  samples.push(await page.evaluate(() => ({
    wall: Date.now(),
    s: document.querySelector("#app").dataset.state,
    fig: document.querySelector("[data-figure]")?.innerText ?? null,
    event: document.querySelector(".event-time")?.innerText ?? null,
    text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 70),
  })));
  await page.waitForTimeout(250);
}
const firstCue = samples.find((s) => s.s === "cue");
const pre = samples.filter((s) => s.s === "runway");
const big = samples.filter((s) => s.fig && /^1[34]\d\d/.test(s.fig.replace(/[^\d]/g, "")));
const live = await page.evaluate(() => window.__live);
const cueClock = firstCue ? new Date(base + (firstCue.wall - t0)).toISOString().slice(11, 23) : null;
const out = {
  samples: samples.length,
  states: [...new Set(samples.map((s) => s.s))],
  firstCue,
  cueClockLocal: firstCue ? `${String(new Date(base + (firstCue.wall - t0)).getHours()).padStart(2, "0")}:${String(new Date(base + (firstCue.wall - t0)).getMinutes()).padStart(2, "0")}:${String(new Date(base + (firstCue.wall - t0)).getSeconds()).padStart(2, "0")}.${String(new Date(base + (firstCue.wall - t0)).getMilliseconds()).padStart(3, "0")}` : null,
  preFigures: [...new Set(pre.map((s) => s.fig))],
  preEventLabels: [...new Set(pre.map((s) => s.event))],
  cueClockText: firstCue ? await page.evaluate(() => document.querySelector(".moment-clock")?.innerText.replace(/\n+/g, " ")) : null,
  near1440: big,
  live,
  navs,
  errors,
  negative: samples.filter((s) => s.fig && /-/.test(s.fig)).length,
};
await page.screenshot({ path: `${OUT}/shots/C17-midnight-cue.png` });
fs.writeFileSync(`${OUT}/c17-midnight.json`, JSON.stringify(out, null, 2));
const ok = firstCue && /is in 10 minutes/.test(firstCue.text) && out.preEventLabels.every((e) => e === "00:10") && /^00:10\b/.test(out.cueClockText || "") && big.length === 0 && navs.length <= 1 && out.negative === 0 && live.length === 1;
console.log((ok ? "PASS" : "FAIL") + " C17: " + JSON.stringify({ ...out, samples: out.samples }));
await browser.close();
process.exit(ok ? 0 : 1);
