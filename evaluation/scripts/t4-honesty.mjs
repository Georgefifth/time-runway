// C29 chime spies, C32 same-origin + font abort
import { check, save, browser, open, iso, hm, LIVE } from "./lib.mjs";
import fs from "node:fs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";

const spyInit = () => {
  window.__ctxCount = 0;
  window.__starts = [];
  window.__stops = [];
  const Real = window.AudioContext;
  if (Real) {
    window.AudioContext = class extends Real {
      constructor(...a) {
        super(...a);
        window.__ctxCount++;
      }
    };
  }
  const st = OscillatorNode.prototype.start;
  const sp = OscillatorNode.prototype.stop;
  OscillatorNode.prototype.start = function (...a) {
    window.__starts.push(a[0] ?? 0);
    return st.apply(this, a);
  };
  OscillatorNode.prototype.stop = function (...a) {
    window.__stops.push(a[0] ?? 0);
    return sp.apply(this, a);
  };
};

// ---------------------------------------------------------------- C29a chime off: zero contexts
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(spyInit);
  const page = await ctx.newPage();
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)));
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  await page.click('[data-action="back"]');
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:40");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => ({ ctx: window.__ctxCount, starts: window.__starts.length, count: document.querySelector("#app").dataset.chimeCount }));
  check("C29 chime off: zero AudioContexts, zero starts", r.ctx === 0 && r.starts === 0 && r.count === "0", JSON.stringify(r));
  await ctx.close();
}

// ---------------------------------------------------------------- C29b chime on: preview silent, cue plays once
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(spyInit);
  await ctx.addInitScript(({ key }) => {
    if (!sessionStorage.getItem("__seeded__")) {
      localStorage.setItem(key, JSON.stringify({ name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: true, savedAt: Date.now() }));
      sessionStorage.setItem("__seeded__", "1");
    }
  }, { key: "time-runway/event-v1" });
  const page = await ctx.newPage();
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 15, 0)));
  const runway = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, starts: window.__starts.length, ctxs: window.__ctxCount }));
  // preview must be silent
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  const inPreview = await page.evaluate(() => ({ starts: window.__starts.length, ctxs: window.__ctxCount, count: document.querySelector("#app").dataset.chimeCount, preview: document.querySelector("#app").dataset.cuePreview }));
  check("C29 chime on: preview plays nothing", inPreview.starts === 0 && inPreview.ctxs === 0 && inPreview.count === "0" && inPreview.preview === "true", JSON.stringify({ runway, inPreview }));
  await page.click('[data-action="back"]');
  // reload 5 s before the lead so the cue fires in-page
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 19, 55)));
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 12000 });
  await page.waitForTimeout(1500);
  const fired = await page.evaluate(() => ({
    ctxs: window.__ctxCount,
    starts: window.__starts.length,
    durations: window.__stops.map((s, i) => s - window.__starts[i]),
    count: document.querySelector("#app").dataset.chimeCount,
    state: document.querySelector("#app").dataset.state,
  }));
  const total = (fired.durations || []).reduce((a, c) => a + c, 0);
  check("C29 chime on at the cue: 1 AudioContext, 2 starts, <1.5 s total, count 1", fired.ctxs === 1 && fired.starts === 2 && total < 1.5 && fired.count === "1", JSON.stringify({ ...fired, total }));
  // reload keeps the switch and its stored value
  await page.reload();
  const persisted = await page.evaluate(() => ({ stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}").chime, box: document.querySelector('input[name="chime"]')?.checked ?? null }));
  await page.click('[data-action="open-form"]');
  const box = await page.evaluate(() => ({ checked: document.querySelector('input[name="chime"]')?.checked, lead: document.querySelector('[data-action="lead"][aria-checked="true"]')?.textContent.trim() }));
  check("C29 reload keeps chime switch on", persisted.stored === true && box.checked === true, JSON.stringify({ persisted, box }));
  await ctx.close();
}

// ---------------------------------------------------------------- C32 same-origin + aborted font
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)), { waitUntil: "networkidle" });
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  await page.click('[data-action="back"]');
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "15:00");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const origins = [...new Set(requests.map((u) => new URL(u).origin))];
  check("C32 every request is same-origin", origins.length <= 1 && origins[0] === new URL(LIVE).origin, JSON.stringify(origins));
  fs.writeFileSync("evidence/eval/slice-r1/network.json", JSON.stringify(requests, null, 2));
  await ctx.close();
}
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  let aborted = 0;
  await ctx.route("**/*.woff2", (route) => { aborted++; route.abort(); });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)), { waitUntil: "networkidle" });
  const run = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent,
    smallest: Math.min(...[...document.querySelectorAll("[data-card] *, .page-title, .page-sub, .card-note, .prior-art, .page-footer span")]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => parseFloat(getComputedStyle(e).fontSize))),
  }));
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  await page.click('[data-action="back"]');
  await page.waitForSelector('#app[data-state="runway"]');
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "15:00");
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const after = await page.evaluate(() => ({
    name: document.querySelector("[data-event-name]")?.textContent,
    smallest: Math.min(...[...document.querySelectorAll("[data-card] *, .page-title, .page-sub, .card-note, .prior-art, .page-footer span")]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => parseFloat(getComputedStyle(e).fontSize))),
  }));
  await page.screenshot({ path: `${S}/C32-font-aborted.png` });
  check("C32 with the font file aborted the page renders and the flow completes", aborted > 0 && run.state === "runway" && run.figure === "12 min" && after.name === "Budget review" && errors.length === 0, JSON.stringify({ aborted, run, after, errors }));
  check("C32 no text below 14px with the font aborted", run.smallest >= 14 && after.smallest >= 14, `${run.smallest}/${after.smallest}`);
  await ctx.close();
}

const failed = save("t4-honesty.json");
await b.close();
process.exit(failed ? 1 : 0);
