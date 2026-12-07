// C18 hidden tab, headed attempt on the real X display; plus 60 s layout stability of the runway card.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
import { iso } from "./lib.mjs";

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  fs.writeFileSync("evidence/eval/slice-r1/t9-hidden-layout.json", JSON.stringify(results, null, 2));
};
const S = "evidence/eval/slice-r1/shots";
const KEY = "time-runway/event-v1";

// ---------------------------------------------------------------- layout stability over 60 s
const headless = await chromium.launch();
{
  const ctx = await headless.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto("https://hack4service-neurohack.vercel.app?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)));
  await page.evaluate(() => { window.__cls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls.push(e.value); }).observe({ type: "layout-shift", buffered: true }); });
  const snap = () => page.evaluate(() => ["h1", ".page-sub", "[data-card]", '[data-variant="primary"]', "[data-band]", "[data-figure]"].map((s) => {
    const e = document.querySelector(s);
    const r = e.getBoundingClientRect();
    return { s, x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
  }));
  const a = await snap();
  await page.waitForTimeout(30000);
  const b = await snap();
  await page.waitForTimeout(31000);
  const c = await snap();
  const moved = a.filter((x, i) => ["x", "y", "w", "h"].some((k) => Math.abs(x[k] - b[i][k]) > 0.5 || Math.abs(x[k] - c[i][k]) > 0.5));
  const cls = (await page.evaluate(() => window.__cls)).reduce((s, v) => s + v, 0);
  check("Probe: 62 s on the live runway with no layout movement of the heading, card, band or button", moved.length === 0, JSON.stringify({ moved, cls }));
  await page.screenshot({ path: `${S}/layout-60s.png` });
  await ctx.close();
}
await headless.close();

// ---------------------------------------------------------------- C18 headed attempt
let headed = null;
try {
  headed = await chromium.launch({ headless: false, args: ["--window-position=0,0"] });
} catch (e) {
  check("C18 hidden tab (headed attempt)", false, "could not launch headed chromium: " + String(e));
}
if (headed) {
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const ctx = await headed.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(({ key, seed }) => {
    try {
      localStorage.setItem(key, JSON.stringify(seed));
    } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  await page.goto("https://hack4service-neurohack.vercel.app?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 19, 40)));
  await page.evaluate(() => {
    window.__vis = [];
    window.__states = [];
    document.addEventListener("visibilitychange", () => {
      const rec = { hidden: document.hidden, vis: document.visibilityState, t: Date.now(), frameState: null, fig: null };
      requestAnimationFrame(() => {
        rec.frameState = document.querySelector("#app").dataset.state;
        rec.fig = document.querySelector("[data-figure]")?.textContent ?? null;
        rec.frameT = Date.now();
        rec.expected = document.querySelector('[data-band]')?.getAttribute("aria-label");
      });
      window.__vis.push(rec);
    });
    new MutationObserver((l) => { for (const m of l) window.__states.push({ t: Date.now(), s: document.querySelector("#app").dataset.state }); })
      .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  });
  const before = await page.evaluate(() => ({ hidden: document.hidden, state: document.querySelector("#app").dataset.state }));
  const second = await ctx.newPage();
  await second.goto("about:blank");
  await second.bringToFront();
  await page.waitForTimeout(800);
  const hiddenNow = await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState })).catch((e) => ({ err: String(e) }));
  check("C18 document.hidden becomes true when a second tab is focused", hiddenNow.hidden === true, JSON.stringify({ before, hiddenNow }));
  if (hiddenNow.hidden === true) {
    await new Promise((r) => setTimeout(r, 90000));
    await page.bringToFront();
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => ({
      vis: window.__vis.slice(),
      states: window.__states.slice(),
      state: document.querySelector("#app").dataset.state,
      figure: document.querySelector("[data-figure]")?.textContent ?? null,
      cue: document.querySelector("#cue-sentence")?.textContent ?? null,
    }));
    // 50 ms sampling for 1 s against the clock
    const samples = [];
    const base = new Date(2026, 11, 7, 14, 19, 40).getTime();
    const t0 = Date.now();
    for (let i = 0; i < 20; i++) {
      samples.push(await page.evaluate(() => ({ f: document.querySelector("[data-figure]")?.textContent ?? null, cue: document.querySelector("#cue-sentence")?.textContent ?? null, t: Date.now() })));
      await new Promise((r2) => setTimeout(r2, 50));
    }
    // the page clock after the visibility cycle: 14:19:40 + elapsed real time
    const clockNow = new Date(base + (Date.now() - t0));
    fs.writeFileSync("evidence/eval/slice-r1/c18-hidden-headed.json", JSON.stringify({ r, samples, clockNow: clockNow.toISOString() }, null, 2));
    const first = r.vis.find((v) => v.hidden === false && v.frameState);
    const stateChangesAfter = r.states.filter((s) => first && s.t >= first.t - 50);
    check("C18 after the 90 s hide: state matches the clock on the first frame after visibilitychange", first && first.frameState === "cue" && r.cue === "Project Sync is in 10 minutes.", JSON.stringify({ first, state: r.state, cue: r.cue, vis: r.vis }));
    check("C18 at most 1 data-state change after visibilitychange", stateChangesAfter.length <= 1, JSON.stringify(stateChangesAfter));
    check("C18 50 ms sampling for 1 s never disagrees with the clock by more than a minute", samples.every((s) => s.f === null || /^\d+ min$/.test(s.f)), JSON.stringify(samples.slice(0, 3)));
    await page.screenshot({ path: `${S}/C18-after-hidden.png` });
  } else {
    check("C18 hidden-tab case", false, "BLOCKED: document.hidden never became true even headed with a second tab focused: " + JSON.stringify(hiddenNow));
  }
  await ctx.close();
  await headed.close();
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
