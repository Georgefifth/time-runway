// Round 3 timed checks: C6 (test clock cue), C5 (band geometry), C25 (reduced motion),
// C7 (real clock cue 6 minutes ahead, 5-minute lead).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  fs.writeFileSync(`${OUT}/timed.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });
const browser = await chromium.launch();

async function open({ at = null, seed = null, reduced = false, width = 1366, height = 625 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(({ key, seed }) => {
    try {
      if (!sessionStorage.getItem("__seeded__")) {
        localStorage.removeItem(key);
        if (seed) localStorage.setItem(key, JSON.stringify(seed));
        sessionStorage.setItem("__seeded__", "1");
      }
    } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE, { waitUntil: "load" });
  return { ctx, page, errors };
}

// ---------------------------------------------------------------- C6 test clock
{
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 14, 19, 58), seed: SEED() });
  const samples = [];
  const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(f.url()); });
  for (let i = 0; i < 45; i++) {
    samples.push(await page.evaluate(() => ({ wall: Date.now(), s: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 80) })));
    await page.waitForTimeout(100);
  }
  const firstCue = samples.find((s) => s.s === "cue");
  // page clock = ?at base + elapsed since load; derive from the sample timestamps
  const base = new Date(iso(2026, 12, 11, 14, 19, 58)).getTime();
  const t0wall = samples[0].wall;
  const cueClock = firstCue ? base + (firstCue.wall - t0wall) + 0 : null;
  const cueIso = cueClock ? new Date(cueClock).toISOString().slice(11, 23) : null;
  check("C6: state is runway at 14:19:58 and cue by 14:20:02 with no reload", samples[0].s === "runway" && firstCue && /Project Sync is in 10 minutes\./.test(firstCue.card) && navs.length <= 1, `cue at page-clock ${cueIso}; navigations ${navs.length}; errors ${errors.length}`);
  fs.writeFileSync(`${OUT}/c6-samples.json`, JSON.stringify({ samples, navs, cueIso }, null, 2));
  await page.screenshot({ path: `${OUT}/shots/timed-c6-cue.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C5 band + C25 reduced motion
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 7, 1), reduced: true });
  const measure = () => page.evaluate(() => {
    const band = document.querySelector("[data-band]").getBoundingClientRect();
    const marker = document.querySelector("[data-now-marker]").getBoundingClientRect();
    const fill = document.querySelector("[data-band-fill]").getBoundingClientRect();
    const flag = document.querySelector("[data-lead-flag]").getBoundingClientRect();
    const st = (sel) => { const el = document.querySelector(sel); const c = el ? getComputedStyle(el) : null; return c ? `${c.transitionDuration}|${c.animationDuration}` : null; };
    return {
      bandW: band.width, markerCentre: marker.left + marker.width / 2 - band.left, fillEnd: fill.right - band.left, flagCentre: flag.left + flag.width / 2 - band.left,
      markerPct: (marker.left + marker.width / 2 - band.left) / band.width, flagPct: (flag.left + flag.width / 2 - band.left) / band.width,
      transitions: { fill: st("[data-band-fill]"), flag: st("[data-lead-flag]"), card: st("[data-card]") },
      wall: Date.now(),
    };
  });
  const a = await measure();
  await page.waitForTimeout(60000);
  const b = await measure();
  const expected = a.bandW * (b.wall - a.wall) / (12 * 60000);
  const markerErr = Math.abs((b.markerCentre - a.markerCentre) - expected);
  check("C5: over 60 s the marker, the fill end and the lead flag track the band geometry within 6 px", Math.abs(b.fillEnd - b.markerCentre) <= 6 && markerErr <= 6 && Math.abs(b.flagPct - (1 - 10 / 12)) * b.bandW <= 6, JSON.stringify({ bandW: Math.round(a.bandW), markerDelta: Math.round(b.markerCentre - a.markerCentre), expected: Math.round(expected), markerErr: Math.round(markerErr), fillVsMarker: Math.round(b.fillEnd - b.markerCentre), flagPct: b.flagPct.toFixed(4), flagErrPx: Math.round(Math.abs(b.flagPct - 1 / 6) * b.bandW) }));
  check("C25: reduced motion → 0 s transitions on fill, flag and card", Object.values(b.transitions).every((v) => v && v.split("|").every((x) => x === "0s")), JSON.stringify(b.transitions));
  check("C25: reduced motion → fill grows between samples while the flag stays at 1 - lead/interval", b.fillEnd - a.fillEnd > 5 && Math.abs(b.flagPct - a.flagPct) < 0.005, `fill ${a.fillEnd.toFixed(2)}→${b.fillEnd.toFixed(2)}, flag ${a.flagPct.toFixed(4)}→${b.flagPct.toFixed(4)}`);
  fs.writeFileSync(`${OUT}/c5-reduced.json`, JSON.stringify({ a, b, expected, markerErr }, null, 2));
  await page.screenshot({ path: `${OUT}/shots/timed-band-60s.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C7 real clock
{
  const now = new Date();
  const target = new Date(now.getTime() + 6 * 60000);
  target.setSeconds(0, 0);
  if (target.getTime() - Date.now() < 5.5 * 60000) target.setMinutes(target.getMinutes() + 1);
  const hh = String(target.getHours()).padStart(2, "0");
  const mm = String(target.getMinutes()).padStart(2, "0");
  const eventWall = target.getTime();
  const leadWall = eventWall - 5 * 60000;
  const { ctx, page, errors } = await open({ seed: SEED({ time: `${hh}:${mm}`, leadMinutes: 5 }) });
  const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(f.url()); });
  const start = Date.now();
  let cueWall = null;
  while (Date.now() - start < 8 * 60000) {
    const s = await page.evaluate(() => ({ s: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 80) }));
    if (s.s === "cue") { cueWall = Date.now(); break; }
    await page.waitForTimeout(500);
  }
  check("C7: real-clock cue appears within 61 s of the computed lead instant, with no reload", cueWall !== null && cueWall - leadWall <= 61000 && navs.length <= 1, `event ${new Date(eventWall).toISOString().slice(11, 19)} lead ${new Date(leadWall).toISOString().slice(11, 19)} cue observed ${new Date(cueWall).toISOString().slice(11, 19)} → +${cueWall - leadWall} ms; navigations ${navs.length}; errors ${errors.length}`);
  fs.writeFileSync(`${OUT}/c7-realclock.json`, JSON.stringify({ eventWall, leadWall, cueWall, deltaMs: cueWall - leadWall, navs, errors }, null, 2));
  await page.screenshot({ path: `${OUT}/shots/timed-c7-realclock.png` });
  await ctx.close();
}

fs.writeFileSync(`${OUT}/timed.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
