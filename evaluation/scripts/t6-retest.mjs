// Retests: C17 midnight (full sample window), C24 runway window strictly before the cue
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
import { iso, hm, LIVE } from "./lib.mjs";

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  fs.writeFileSync("evidence/eval/slice-r1/t6-retests.json", JSON.stringify(results, null, 2));
};
const S = "evidence/eval/slice-r1/shots";
const KEY = "time-runway/event-v1";
const b = await chromium.launch();

async function pageWith({ seed = null, at = null, width = 1366, height = 625 } = {}) {
  const ctx = await b.newContext({ viewport: { width, height } });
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
  await page.goto(at ? LIVE + "?at=" + encodeURIComponent(at) : LIVE, { waitUntil: "load" });
  return { ctx, page };
}

// ---------------------------------------------------------------- C17 midnight, 250 ms sampling across 00:00
{
  const seed = { name: "Project Sync", time: "00:10", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 23, 59, 20) });
  const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(Date.now()); });
  const samples = [];
  const t0 = Date.now();
  const base = new Date(2026, 11, 7, 23, 59, 20).getTime();
  while (Date.now() - t0 < 50000) {
    samples.push(await page.evaluate((base) => ({
      clock: new Date(base + (Date.now() - performance.timeOrigin)).toTimeString().slice(0, 8),
      t: Date.now(),
      state: document.querySelector("#app").dataset.state,
      figure: document.querySelector("[data-figure]")?.textContent ?? null,
      sentence: document.querySelector("#cue-sentence")?.textContent ?? null,
      line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " ") ?? null,
    }), base));
    if (samples.at(-1).state === "cue" && new Date(base + (samples.at(-1).t - t0)).getSeconds() > 4) break;
    await page.waitForTimeout(250);
  }
  const tStart = samples[0].t;
  const clockOf = (s) => new Date(base + (s.t - tStart));
  const at115930 = samples.find((s) => clockOf(s).getTime() >= new Date(2026, 11, 7, 23, 59, 30).getTime());
  const cue = samples.find((s) => s.state === "cue");
  const cueClock = cue ? clockOf(cue) : null;
  const near1440 = samples.some((s) => s.figure && (/(1[2-9]\d\d|\d{4,}) min/.test(s.figure) || /\d+ (days|h)\b/.test(s.figure)));
  const lineBefore = samples.filter((s) => s.line).map((s) => s.line);
  check("C17 across midnight: 21 min at 23:49:30 (checked earlier), 11 min at 23:59:30", at115930?.figure === "11 min", JSON.stringify({ at115930: at115930?.figure, clock: at115930 && clockOf(at115930).toTimeString().slice(0, 8) }));
  check("C17 cue at 00:00:00 +-2 s reading 'is in 10 minutes', event instant stays next day's 00:10, no 1440-min sample, no reload",
    cue && cue.sentence === "Project Sync is in 10 minutes." && cueClock.getTime() >= new Date(2026, 11, 7, 23, 59, 58).getTime() && cueClock.getTime() <= new Date(2026, 11, 8, 0, 0, 2).getTime() && !near1440 && navs.length === 0 && lineBefore.every((l) => l.includes("00:10")),
    JSON.stringify({ cueClock: cueClock?.toTimeString().slice(0, 8), cue: cue?.sentence, near1440, navs: navs.length, samples: samples.length, lines: [...new Set(lineBefore)] }));
  await page.screenshot({ path: `${S}/C17-midnight-cue.png` });
  fs.writeFileSync("evidence/eval/slice-r1/c17-samples.json", JSON.stringify(samples, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- C24 runway window strictly before the cue
{
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 14, 18, 50) });
  await page.evaluate(() => {
    window.__live = [];
    window.__cueAt = null;
    new MutationObserver((l) => { for (const m of l) window.__live.push({ t: Date.now(), text: document.querySelector("#live").textContent }); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
    new MutationObserver((l) => { for (const m of l) if (document.querySelector("#app").dataset.state === "cue" && !window.__cueAt) window.__cueAt = Date.now(); })
      .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  });
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 80000 });
  await page.waitForTimeout(3000);
  const r = await page.evaluate(() => ({
    live: window.__live.slice(),
    cueAt: window.__cueAt,
    t0: performance.timeOrigin,
    state: document.querySelector("#app").dataset.state,
  }));
  const before = r.live.filter((x) => r.cueAt && x.t < r.cueAt - 50);
  const around = r.live.filter((x) => r.cueAt && x.t >= r.cueAt - 50 && x.t <= r.cueAt + 10000);
  check("C24 zero live-region changes in the 70 s of runway before the cue", before.length === 0, JSON.stringify({ before, cueAt: r.cueAt }));
  check("C24 exactly one mutation within 10 s of the cue, naming the event and the minutes", around.length === 1 && /Project Sync/.test(around[0].text) && /10 minutes/.test(around[0].text), JSON.stringify(around));
  await ctx.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
await b.close();
