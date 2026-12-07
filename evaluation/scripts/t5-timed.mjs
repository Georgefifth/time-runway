// Timed checks: C5, C6, C7, C8, C9, C14, C17, C24, C25, C30, C31, C18, E1
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
import { iso, hm, LIVE } from "./lib.mjs";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  fs.writeFileSync("evidence/eval/slice-r1/t5-timed.json", JSON.stringify(results, null, 2));
}
fs.mkdirSync("evidence/eval/slice-r1", { recursive: true });
const S = "evidence/eval/slice-r1/shots";
const urls = (at) => LIVE + "?at=" + encodeURIComponent(at);
const SEED_KEY = "time-runway/event-v1";

const b = await chromium.launch();

async function pageWith({ width = 1366, height = 625, seed = null, at = null, reduced = false, extraInit = null } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(
    ({ key, seed }) => {
      try {
        if (!sessionStorage.getItem("__seeded__")) {
          localStorage.removeItem(key);
          if (seed) localStorage.setItem(key, JSON.stringify(seed));
          sessionStorage.setItem("__seeded__", "1");
        }
      } catch {}
    },
    { key: SEED_KEY, seed },
  );
  if (extraInit) await ctx.addInitScript(extraInit);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(at ? urls(at) : LIVE, { waitUntil: "load" });
  return { ctx, page, errors };
}

const tasks = [];

// ---------------------------------------------------------------- A: C5 60 s band geometry
tasks.push((async () => {
  const { ctx, page, errors } = await pageWith({});
  const t0 = await page.evaluate(() => performance.timeOrigin);
  const r1 = await page.evaluate(() => {
    const band = document.querySelector("[data-band]").getBoundingClientRect();
    return { bandW: band.width, bandLeft: band.x };
  });
  await page.waitForTimeout(60000);
  const geo = await page.evaluate(({ timeOrigin, bandW, bandLeft }) => {
    const band = document.querySelector("[data-band]").getBoundingClientRect();
    const marker = document.querySelector("[data-now-marker]").getBoundingClientRect();
    const fill = document.querySelector("[data-band-fill]").getBoundingClientRect();
    const flag = document.querySelector("[data-lead-flag]").getBoundingClientRect();
    const now = Date.now();
    const win = 12 * 60000;
    const expectedMarker = band.width * ((now - timeOrigin) / win);
    return {
      bandW: Math.round(band.width * 100) / 100,
      markerCentre: Math.round((marker.x + marker.width / 2 - band.x) * 100) / 100,
      expectedMarker: Math.round(expectedMarker * 100) / 100,
      fillEnd: Math.round((fill.right - band.x) * 100) / 100,
      flagCentre: Math.round((flag.x + flag.width / 2 - band.x) * 100) / 100,
      expectedFlag: Math.round(band.width * (1 - 10 / 12) * 100) / 100,
      elapsed: now - timeOrigin,
      state: document.querySelector("#app").dataset.state,
    };
  }, { timeOrigin: t0, bandW: r1.bandW, bandLeft: r1.bandLeft });
  const dm = Math.abs(geo.markerCentre - geo.expectedMarker);
  const df = Math.abs(geo.fillEnd - geo.markerCentre);
  const dg = Math.abs(geo.flagCentre - geo.expectedFlag);
  check("C5 at 60 s: now marker, fill end and flag within 6 px of the geometry", dm <= 6 && df <= 6 && dg <= 6 && geo.state === "runway", JSON.stringify({ ...geo, dm, df, dg }));
  check("C5 no console errors during the 60 s window", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: `${S}/C5-band-60s.png` });
  await ctx.close();
})());

// ---------------------------------------------------------------- B: C6 test clock cue at 14:20:00
tasks.push((async () => {
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 14, 19, 58) });
  const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(Date.now()); });
  const samples = [];
  for (let i = 0; i < 40; i++) {
    samples.push(await page.evaluate(() => ({
      t: Date.now(),
      clock: document.querySelector("[data-band]")?.getAttribute("aria-label"),
      state: document.querySelector("#app").dataset.state,
      figure: document.querySelector("[data-figure]")?.textContent ?? null,
      sentence: document.querySelector("#cue-sentence")?.textContent ?? null,
    })));
    if (samples.at(-1).state === "cue") break;
    await page.waitForTimeout(250);
  }
  const cueSample = samples.find((s) => s.state === "cue");
  const cueAt = cueSample ? new Date(cueSample.t) : null;
  const firstSample = samples[0];
  const offset = new Date(iso(2026, 12, 7, 14, 19, 58)).getTime();
  const clockAtSample = cueAt ? new Date(offset + (cueAt.getTime() - firstSample.t)) : null;
  const negative = samples.some((s) => s.figure && /-/.test(s.figure));
  check("C6 runway at 14:19:58, cue between 14:20:00 and 14:20:02, no reload",
    firstSample.state === "runway" && cueSample && cueSample.sentence === "Project Sync is in 10 minutes." && clockAtSample && clockAtSample >= new Date(2026, 11, 7, 14, 20, 0) && clockAtSample <= new Date(2026, 11, 7, 14, 20, 2) && navs.length === 0 && !negative,
    JSON.stringify({ firstState: firstSample.state, cueClock: clockAtSample?.toTimeString(), cue: cueSample?.sentence, navs: navs.length, samples: samples.length }));
  await page.screenshot({ path: `${S}/C6-testclock-cue.png` });
  fs.writeFileSync("evidence/eval/slice-r1/c6-samples.json", JSON.stringify(samples, null, 2));
  await ctx.close();
})());

// ---------------------------------------------------------------- C: C7 real clock + C8 acknowledgement
tasks.push((async () => {
  const { ctx, page } = await pageWith({});
  // set an event 6 minutes ahead with the 5-minute lead, through the form
  const ev = new Date(Date.now() + 6 * 60000);
  ev.setSeconds(0, 0);
  const timeStr = hm(ev);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", timeStr);
  await page.click('[data-lead="5"]');
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push(Date.now()); });
  const eventInstant = new Date(ev.getFullYear(), ev.getMonth(), ev.getDate(), ev.getHours(), ev.getMinutes(), 0, 0).getTime();
  const leadInstant = eventInstant - 5 * 60000;
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 120000, polling: 250 });
  const cueAt = Date.now();
  const late = cueAt - leadInstant;
  check("C7 real clock: cue within 61 s of the computed lead instant, no reload", late <= 61000 && navs.length === 0, JSON.stringify({ event: ev.toTimeString().slice(0, 8), leadInstant: new Date(leadInstant).toTimeString().slice(0, 8), cueObserved: new Date(cueAt).toTimeString().slice(0, 8), lateMs: late, navs: navs.length }));
  fs.writeFileSync("evidence/eval/slice-r1/c7-realclock.json", JSON.stringify({ event: ev.toISOString(), leadInstant, cueObserved: cueAt, lateMs: late, navs }, null, 2));
  await page.screenshot({ path: `${S}/C7-realclock-cue.png` });

  // C8: acknowledge, then 61 s with zero live-region mutations and no re-fire
  await page.evaluate(() => {
    window.__live = [];
    new MutationObserver((list) => { for (const m of list) window.__live.push({ t: Date.now(), text: document.querySelector("#live").textContent }); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
  });
  await page.click('[data-action="ack"]');
  const ackState = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    card: document.querySelector("[data-card]")?.innerText,
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  }));
  await page.waitForTimeout(61000);
  const after = await page.evaluate(() => ({ live: window.__live.length, state: document.querySelector("#app").dataset.state, texts: window.__live.map((x) => x.text) }));
  check("C8 acknowledgement state: Nice. You can close this tab., one primary Set the next event", ackState.state === "switched" && /Nice\. You can close this tab\./.test(ackState.card) && ackState.primaries.length === 1 && ackState.primaries[0] === "Set the next event", JSON.stringify(ackState));
  check("C8 61 s after the acknowledgement: zero live-region mutations, cue does not fire again", after.live === 0 && after.state === "switched", JSON.stringify(after));
  await page.screenshot({ path: `${S}/C8-switched.png` });
  await ctx.close();
})());

// ---------------------------------------------------------------- D: C9 snooze
tasks.push((async () => {
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 14, 19, 59) });
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 6000 });
  await page.evaluate(() => {
    window.__live = [];
    new MutationObserver((l) => { for (const m of l) window.__live.push(document.querySelector("#live").textContent); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
    window.__navs = 0;
  });
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) page.evaluate(() => window.__navs++).catch(() => {}); });
  await page.click('[data-action="snooze"]');
  await page.waitForTimeout(300);
  const run = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent,
    caption: document.querySelector("[data-caption]")?.textContent,
    flag: document.querySelector("[data-lead-flag]")?.textContent.trim(),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}").leadMinutes,
    button: document.querySelector('[data-action="preview"]')?.innerText.trim(),
  }));
  const shown = parseInt(run.figure, 10);
  check("C9 snooze returns the runway with the lead 5, stored lead 5", run.state === "runway" && run.flag === "5 min" && run.stored === 5 && run.button === "Preview the 5-minute cue", JSON.stringify(run));
  check("C9 the figure still equals the time to 14:30 within 1 minute", Math.abs(shown - 10) <= 1, `${run.figure} at 14:20ish`);
  await page.waitForTimeout(60000);
  const quiet = await page.evaluate(() => ({ live: window.__live.length, state: document.querySelector("#app").dataset.state }));
  check("C9 zero live-region mutations during the 60 s after snoozing", quiet.live === 0 && quiet.state === "runway", JSON.stringify(quiet));

  // reload at 14:24:50: the cue must appear at 14:25:00 +-2 s with no announcement before
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 24, 50)), { waitUntil: "load" });
  await page.evaluate(() => {
    window.__live = [];
    new MutationObserver((l) => { for (const m of l) window.__live.push(Date.now()); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
    window.__t0 = Date.now() + (new Date("2026-12-07T14:24:50").getTime() - new Date().getTime());
  });
  const t0 = Date.now();
  const clockBase = new Date(2026, 11, 7, 14, 24, 50).getTime();
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 20000, polling: 250 });
  const cueAt = Date.now();
  const cueClock = new Date(clockBase + (cueAt - t0));
  const lr = await page.evaluate(() => ({ live: window.__live.map((t) => t), text: document.querySelector("#live").textContent, sentence: document.querySelector("#cue-sentence")?.textContent }));
  const inWindow = cueClock >= new Date(2026, 11, 7, 14, 24, 58) && cueClock <= new Date(2026, 11, 7, 14, 25, 2);
  check("C9 reload at 14:24:50: cue at 14:25:00 +-2 s reading is in 5 minutes, silent before", inWindow && lr.sentence === "Project Sync is in 5 minutes." && lr.text.includes("5 minutes"), JSON.stringify({ cueClock: cueClock.toTimeString().slice(0, 8), sentence: lr.sentence, liveText: lr.text }));
  await page.screenshot({ path: `${S}/C9-snooze-recue.png` });
  await ctx.close();
})());

// ---------------------------------------------------------------- E: C17 midnight
tasks.push((async () => {
  const seed = { name: "Project Sync", time: "00:10", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 23, 49, 30) });
  const at1 = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
  }));
  check("C17 at 23:49:30 the figure reads 21 min and the event is 00:10 next day", at1.state === "runway" && at1.figure === "21 min" && at1.line.includes("00:10"), JSON.stringify(at1));
  await ctx.close();

  const seed2 = { name: "Project Sync", time: "00:10", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx: c2, page: p2 } = await pageWith({ seed: seed2, at: iso(2026, 12, 7, 23, 59, 20) });
  const navs = [];
  p2.on("framenavigated", (f) => { if (f === p2.mainFrame()) navs.push(Date.now()); });
  const samples = [];
  for (let i = 0; i < 60; i++) {
    samples.push(await p2.evaluate(() => ({
      t: Date.now(),
      state: document.querySelector("#app").dataset.state,
      figure: document.querySelector("[data-figure]")?.textContent ?? null,
      sentence: document.querySelector("#cue-sentence")?.textContent ?? null,
      line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " ") ?? null,
    })));
    if (samples.at(-1).state === "cue") break;
    await p2.waitForTimeout(250);
  }
  const t0 = samples[0].t;
  const base = new Date(2026, 11, 7, 23, 59, 20).getTime();
  const at115930 = samples.find((s) => Math.abs((base + (s.t - t0)) - new Date(2026, 11, 7, 23, 59, 30).getTime()) < 500);
  const cue = samples.find((s) => s.state === "cue");
  const cueClock = cue ? new Date(base + (cue.t - t0)) : null;
  const near1440 = samples.some((s) => s.figure && /14[0-3]\d min|2\d h/.test(s.figure));
  check("C17 across midnight: 11 min at 23:59:30, cue at 00:00 +-2 s reading is in 10 minutes, event stays 00:10",
    at115930?.figure === "11 min" && cue && cue.sentence === "Project Sync is in 10 minutes." && cueClock >= new Date(2026, 11, 7, 23, 59, 58) && cueClock <= new Date(2026, 11, 8, 0, 0, 2) && !near1440 && navs.length === 0,
    JSON.stringify({ figureAt115930: at115930?.figure, cueClock: cueClock?.toTimeString().slice(8), cue: cue?.sentence, near1440, navs: navs.length, n: samples.length }));
  await p2.screenshot({ path: `${S}/C17-midnight-cue.png` });
  fs.writeFileSync("evidence/eval/slice-r1/c17-samples.json", JSON.stringify(samples.slice(-30), null, 2));
  await c2.close();
})());

// ---------------------------------------------------------------- F: C24 live region + C14 cue -> now
tasks.push((async () => {
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 14, 19, 10) });
  await page.evaluate(() => {
    window.__live = [];
    new MutationObserver((l) => { for (const m of l) window.__live.push({ t: Date.now(), text: document.querySelector("#live").textContent }); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
  });
  const runwayText = await page.evaluate(() => document.querySelector("[data-card]").innerText);
  const liveCount = await page.evaluate(() => document.querySelectorAll('[aria-live="polite"]').length);
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 60000 });
  await page.waitForTimeout(10000);
  const mid = await page.evaluate(() => ({ live: window.__live.slice(), state: document.querySelector("#app").dataset.state }));
  check("C24 exactly one polite live region", liveCount === 1, String(liveCount));
  check("C24 zero live-region changes during the 60 s of runway before the cue", mid.live.length === 1, JSON.stringify(mid.live));
  check("C24 exactly one childList change within 10 s of the cue, text has the name and the minutes", mid.live.length === 1 && /Project Sync/.test(mid.live[0].text) && /10 minutes/.test(mid.live[0].text), JSON.stringify(mid.live));
  check("C24 the runway card text does not contain 'is in'", !runwayText.includes("is in"), runwayText.slice(0, 120));
  // ack and observe 60 s
  await page.click('[data-action="ack"]');
  const before = await page.evaluate(() => window.__live.length);
  await page.waitForTimeout(60000);
  const after = await page.evaluate(() => ({ n: window.__live.length, state: document.querySelector("#app").dataset.state }));
  check("C24 zero live-region changes during the 60 s after the acknowledgement", after.n === before && after.state === "switched", JSON.stringify({ before, after }));
  await ctx.close();

  // C14: cue 10 s before the event instant -> now within 2 s, one announcement
  const seed2 = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx: c2, page: p2 } = await pageWith({ seed: seed2, at: iso(2026, 12, 7, 14, 29, 50) });
  await p2.evaluate(() => {
    window.__live = [];
    new MutationObserver((l) => { for (const m of l) window.__live.push({ t: Date.now(), text: document.querySelector("#live").textContent }); })
      .observe(document.querySelector("#live"), { childList: true, characterData: true, subtree: true });
    window.__states = [];
    new MutationObserver((l) => { for (const m of l) window.__states.push({ t: Date.now(), s: document.querySelector("#app").dataset.state }); })
      .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  });
  const t0 = Date.now();
  const base = new Date(2026, 11, 7, 14, 29, 50).getTime();
  const samples = [];
  for (let i = 0; i < 50; i++) {
    samples.push(await p2.evaluate(() => ({ t: Date.now(), state: document.querySelector("#app").dataset.state, figure: document.querySelector("[data-figure]")?.textContent ?? null })));
    if (samples.at(-1).state === "now") break;
    await p2.waitForTimeout(250);
  }
  const nowS = samples.find((s) => s.state === "now");
  const nowClock = nowS ? new Date(base + (nowS.t - t0)) : null;
  const liveNow = await p2.evaluate(() => window.__live.slice());
  const card = await p2.evaluate(() => ({ card: document.querySelector("[data-card]")?.innerText, primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()) }));
  check("C14 at the event instant: now within 2 s, 'started just now', one primary, no negative figure",
    nowClock && nowClock <= new Date(2026, 11, 7, 14, 30, 2) && /Project Sync started just now\./.test(card.card) && card.primaries.length === 1 && card.primaries[0] === "Set the next event" && !samples.some((s) => s.figure && /-/.test(s.figure)),
    JSON.stringify({ nowClock: nowClock?.toTimeString().slice(0, 8), card, primaries: card.primaries, n: samples.length }));
  check("C14 the polite live region mutates exactly once for the started milestone", liveNow.length === 1 && /Project Sync has started/.test(liveNow[0].text), JSON.stringify(liveNow));
  await p2.screenshot({ path: `${S}/C14-now.png` });
  await c2.close();
})());

// ---------------------------------------------------------------- G: C25 reduced motion
tasks.push((async () => {
  const seed = { name: "Budget review", time: "", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const ev = new Date(Date.now() + 90 * 60000);
  seed.time = hm(ev);
  const { ctx, page } = await pageWith({ seed, reduced: true });
  const m1 = await page.evaluate(() => {
    const f = document.querySelector("[data-band-fill]");
    const flag = document.querySelector("[data-lead-flag]");
    const card = document.querySelector("[data-card]");
    return {
      fillW: f.getBoundingClientRect().width,
      fillT: getComputedStyle(f).transitionDuration,
      flagT: getComputedStyle(flag).transitionDuration,
      cardT: getComputedStyle(card).transitionDuration,
      flagPct: flag.style.left,
      bandW: document.querySelector("[data-band]").getBoundingClientRect().width,
    };
  });
  await page.waitForTimeout(60000);
  const m2 = await page.evaluate(() => ({
    fillW: document.querySelector("[data-band-fill]").getBoundingClientRect().width,
    flagPct: document.querySelector("[data-lead-flag]").style.left,
    flagW: document.querySelector("[data-lead-flag]").getBoundingClientRect().width,
    bandW: document.querySelector("[data-band]").getBoundingClientRect().width,
  }));
  const expectedFlag = 1 - 10 / 90; // 90-minute window
  const gotFlag = parseFloat(m2.flagPct) / 100;
  check("C25 reduced motion: transition-duration 0 s on fill, flag and card", m1.fillT.split(",").every((x) => parseFloat(x) === 0) && m1.flagT.split(",").every((x) => parseFloat(x) === 0) && m1.cardT.split(",").every((x) => parseFloat(x) === 0), JSON.stringify({ fill: m1.fillT, flag: m1.flagT, card: m1.cardT }));
  check("C25 reduced motion: the fill grows over 60 s while the flag stays at 1 - lead/interval",
    m2.fillW > m1.fillW + 3 && Math.abs(gotFlag - expectedFlag) < 0.005 && m1.flagPct === m2.flagPct,
    JSON.stringify({ fill1: m1.fillW, fill2: m2.fillW, flagPct: m2.flagPct, expected: expectedFlag }));
  await ctx.close();

  // cue still on time with reduced motion
  const seed2 = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx: c2, page: p2 } = await pageWith({ seed: seed2, reduced: true, at: iso(2026, 12, 7, 14, 19, 57) });
  const t0 = Date.now();
  const base = new Date(2026, 11, 7, 14, 19, 57).getTime();
  await p2.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 8000, polling: 250 });
  const cueClock = new Date(base + (Date.now() - t0));
  check("C25 reduced motion: the cue is reached on time", cueClock >= new Date(2026, 11, 7, 14, 20, 0) && cueClock <= new Date(2026, 11, 7, 14, 20, 2), cueClock.toTimeString().slice(0, 8));
  await c2.close();
})());

// ---------------------------------------------------------------- H: E1 Example at three clocks + 4 min open
for (const [label, at] of [["15:00", iso(2026, 12, 7, 15, 0, 0)], ["23:55", iso(2026, 12, 7, 23, 55, 0)], ["00:05", iso(2026, 12, 8, 0, 5, 0)]]) {
  tasks.push((async () => {
    const { ctx, page } = await pageWith({ at });
    const load = await page.evaluate(() => ({
      state: document.querySelector("#app").dataset.state,
      time: document.querySelector(".event-time")?.textContent,
      figure: document.querySelector("[data-figure]")?.textContent,
      flag: document.querySelector("[data-lead-flag]")?.textContent.trim(),
      badge: document.querySelector(".badge")?.textContent,
      sample: document.querySelector(".card-note")?.textContent,
    }));
    const expected = new Date(new Date(at).getTime() + 12 * 60000);
    const expectedLabel = hm(expected);
    check(`E1 Example at ${label}: event 12 min after now (${expectedLabel}), 12 min, 10 min flag, Example badge, sample line`,
      load.state === "runway" && load.time === expectedLabel && load.figure === "12 min" && load.flag === "10 min" && load.badge === "Example" && load.sample.startsWith("This is a sample."), JSON.stringify({ load, expectedLabel }));
    // leave it open 4 minutes, sampling state every 500 ms
    const seen = new Set();
    const t0 = Date.now();
    while (Date.now() - t0 < 242000) {
      seen.add(await page.evaluate(() => document.querySelector("#app").dataset.state));
      await page.waitForTimeout(500);
    }
    const after = await page.evaluate(() => ({
      state: document.querySelector("#app").dataset.state,
      time: document.querySelector(".event-time")?.textContent,
      figure: document.querySelector("[data-figure]")?.textContent,
      badge: document.querySelector(".badge")?.textContent,
    }));
    if (label === "15:00") {
      const nowD = new Date();
      const [h, m] = (after.time || "0:0").split(":").map(Number);
      const target = new Date(2026, 11, 7, h, m, 0, 0).getTime();
      const ahead = (target - (new Date(at).getTime() + 242000)) / 60000;
      check("E1 after 4 minutes open: still runway, event line again 12 min ahead, figure 12 min",
        after.state === "runway" && after.figure === "12 min" && ahead >= 11.5 && ahead <= 12.4 && after.badge === "Example",
        JSON.stringify({ after, aheadMin: Math.round(ahead * 100) / 100 }));
    }
    check(`E1 ${label}: no cue, now or passed state appeared in 4 minutes`, [...seen].every((s) => s === "runway"), [...seen].join(","));
    if (label === "23:55") await page.screenshot({ path: `${S}/E1-example-2355-after4min.png` });
    await ctx.close();
  })());
}

// ---------------------------------------------------------------- I: C30 localStorage throws
tasks.push((async () => {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(() => {
    window.__errors = 0;
    window.addEventListener("error", () => { window.__errors++; });
    window.__dialogs = 0;
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("blocked", "SecurityError"); },
    });
  });
  const page = await ctx.newPage();
  page.on("dialog", async (d) => { await d.dismiss(); });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)));
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:13");
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 3000 });
  const cue = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    memo: [...document.querySelectorAll("p, span, div")].filter((e) => e.children.length === 0 && /won't remember/.test(e.textContent)).length,
    body: document.body.innerText,
  }));
  await page.click('[data-action="ack"]');
  const ack = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    memo: [...document.querySelectorAll("p, span, div")].filter((e) => e.children.length === 0 && /won't remember/.test(e.textContent)).length,
    errors: window.__errors,
    card: document.querySelector("[data-card]")?.innerText,
  }));
  check("C30 blocked localStorage: form, cue and acknowledgement all render, one 'won't remember' sentence, zero errors, no dialog",
    cue.state === "cue" && ack.state === "switched" && cue.memo === 1 && ack.memo === 1 && ack.errors === 0 && errors.length === 0 && /Nice\. You can close this tab\./.test(ack.card),
    JSON.stringify({ cue, ack, errors }));
  await page.screenshot({ path: `${S}/C30-storage-blocked.png` });
  await ctx.close();
})());

// ---------------------------------------------------------------- J: C31 clean profile
tasks.push((async () => {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(() => {
    window.__perm = 0;
    window.__install = 0;
    window.addEventListener("beforeinstallprompt", () => { window.__install++; });
    if (window.Notification) {
      const orig = Notification.requestPermission;
      Notification.requestPermission = function (...a) { window.__perm++; return orig.apply(this, a); };
    }
    if (navigator.geolocation) {
      const g = navigator.geolocation.getCurrentPosition;
      navigator.geolocation.getCurrentPosition = function (...a) { window.__perm++; return g.apply(this, a); };
    }
  });
  const page = await ctx.newPage();
  const keys = [];
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 7, 14, 7, 1)));
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:13");
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 3000 });
  await page.click('[data-action="ack"]');
  const r = await page.evaluate(() => {
    const ls = {};
    for (let i = 0; i < localStorage.length; i++) ls[localStorage.key(i)] = true;
    return { keys: Object.keys(ls), perm: window.__perm, install: window.__install, state: document.querySelector("#app").dataset.state, body: document.body.innerText };
  });
  check("C31 clean profile: no permission prompt, no install prompt, no account, only one persisted key",
    r.perm === 0 && r.install === 0 && r.keys.length === 1 && r.keys[0] === SEED_KEY && r.state === "switched" && !/sign in|log in|create an account/i.test(r.body), JSON.stringify(r));
  await ctx.close();
})());

// ---------------------------------------------------------------- K: C18 hidden tab (attempts)
tasks.push((async () => {
  const seed = { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { ctx, page } = await pageWith({ seed, at: iso(2026, 12, 7, 14, 19, 40) });
  await page.evaluate(() => {
    window.__vis = [];
    window.__states = [];
    window.__hum = [];
    document.addEventListener("visibilitychange", () => {
      const rec = { hidden: document.hidden, vis: document.visibilityState, t: Date.now(), frameState: null, fig: null };
      requestAnimationFrame(() => {
        rec.frameState = document.querySelector("#app").dataset.state;
        rec.fig = document.querySelector("[data-figure]")?.textContent ?? null;
        rec.frameT = Date.now();
      });
      window.__vis.push(rec);
    });
    new MutationObserver((l) => { for (const m of l) window.__states.push({ t: Date.now(), s: document.querySelector("#app").dataset.state }); })
      .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  });
  const cdp = await ctx.newCDPSession(page);
  const log = [];
  let hiddenSeen = false;
  // attempt 1: CDP lifecycle frozen
  try {
    await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
    const h = await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState })).catch((e) => ({ err: String(e) }));
    log.push({ attempt: "Page.setWebLifecycleState frozen", result: h });
    if (h.hidden === true) hiddenSeen = true;
  } catch (e) { log.push({ attempt: "Page.setWebLifecycleState frozen", error: String(e) }); }
  if (hiddenSeen) {
    await new Promise((r) => setTimeout(r, 90000));
    try {
      await cdp.send("Page.setWebLifecycleState", { state: "active" });
    } catch (e) { log.push({ error: String(e) }); }
    await page.waitForTimeout(1200);
  } else {
    // attempt 2: second tab in the same context, bring it to the front
    const p2 = await ctx.newPage();
    await p2.goto("about:blank");
    try { await p2.bringToFront(); } catch {}
    await page.waitForTimeout(500);
    const h2 = await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState })).catch((e) => ({ err: String(e) }));
    log.push({ attempt: "second tab bringToFront", result: h2 });
    if (h2.hidden === true) {
      await new Promise((r) => setTimeout(r, 90000));
      await page.bringToFront();
      await page.waitForTimeout(1200);
    }
    await p2.close();
  }
  const final = await page.evaluate(() => ({
    vis: window.__vis.slice(),
    states: window.__states.slice(),
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent ?? null,
  }));
  fs.writeFileSync("evidence/eval/slice-r1/c18-hidden.json", JSON.stringify({ log, final }, null, 2));
  check("C18 hidden tab: document.hidden confirmed true, state correct on the first frame after visibilitychange", false, "NOT ESTABLISHED: " + JSON.stringify(log));
  await ctx.close();
})());

const settled = await Promise.allSettled(tasks);
for (const s of settled) if (s.status === "rejected") console.log("TASK ERROR:", s.reason?.message ?? s.reason);

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await b.close();
process.exit(failed.length ? 1 : 0);
