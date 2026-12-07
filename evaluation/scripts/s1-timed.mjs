// sprint-01 timed checks: L37 (cue at 14:20), L40 (snooze + reload), L41b (switched silence),
// edge 2 (reduced motion), L39 (network, keys, chime spies).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (n, ok, d = "") => { results.push({ name: n, ok: !!ok, detail: d }); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const saved = (over = {}) => ({
  name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false,
  savedAt: 1796630000000, ...over,
});

const INIT = ({ at, key, seed }) => {
  // Runs before the app module. Records the clock offset the app will compute, the live-region
  // mutations, a 250 ms state sampler and (optionally) Web Audio spies.
  try {
    // Seed once per context (slice preamble rule): a reload must keep whatever the app saved.
    if (!sessionStorage.getItem("__s1_seeded__")) {
      localStorage.removeItem(key);
      if (seed) localStorage.setItem(key, JSON.stringify(seed));
      sessionStorage.setItem("__s1_seeded__", "1");
    }
  } catch {}
  // Read the test clock from the URL on every load, exactly as the app does.
  const fromUrl = new URLSearchParams(location.search).get("at");
  const offset = fromUrl ? new Date(fromUrl).getTime() - Date.now() : 0;
  window.__ev = { offset, live: [], samples: [], loads: (window.__ev && window.__ev.loads) || 0 };
  window.__vnow = () => Date.now() + offset;
  document.addEventListener("DOMContentLoaded", () => {}, { once: true });
  const attach = () => {
    const live = document.getElementById("live");
    if (!live) return setTimeout(attach, 10);
    new MutationObserver((ms) => {
      for (const m of ms) {
        window.__ev.live.push({ t: Date.now(), virtual: window.__vnow(), type: m.type, text: (m.target.textContent || "").slice(0, 120) });
      }
    }).observe(live, { childList: true, characterData: true, subtree: true });
  };
  attach();
  const s = setInterval(() => {
    const root = document.getElementById("app");
    if (!root) return;
    window.__ev.samples.push({
      t: Date.now(), virtual: window.__vnow(), state: root.dataset.state,
      sentence: (document.getElementById("cue-sentence") || {}).textContent || null,
      figure: (document.querySelector("[data-figure]") || {}).textContent || null,
      flag: (document.querySelector("[data-lead-flag]") || {}).textContent || null,
    });
  }, 250);
  window.__ev.stop = () => clearInterval(s);
};

async function ctxWith(browser, { width = 1366, height = 625, at = null, seed = null, reduced = false, audio = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(INIT, { at, key: KEY, seed });
  if (audio) {
    await ctx.addInitScript(() => {
      window.__audio = { contexts: 0, starts: [], stops: [] };
      const Real = window.AudioContext;
      window.__audioCtor = function (...a) {
        window.__audio.contexts++;
        const c = new Real(...a);
        window.__audio.lastCtx = c;
        return c;
      };
      window.AudioContext = window.__audioCtor;
      const rs = OscillatorNode.prototype.start;
      const rp = OscillatorNode.prototype.stop;
      OscillatorNode.prototype.start = function (w) { window.__audio.starts.push({ when: w, ctxNow: this.context.currentTime }); return rs.call(this, w); };
      OscillatorNode.prototype.stop = function (w) { window.__audio.stops.push({ when: w, ctxNow: this.context.currentTime }); return rp.call(this, w); };
    });
  }
  return ctx;
}

const url = (at) => (at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE);
const browser = await chromium.launch();

// ---------------------------------------------------------------- L37: cue fires at 14:20:00
{
  const ctx = await ctxWith(browser, { seed: saved(), at: "2026-12-07T14:19:58" });
  const page = await ctx.newPage();
  const navs = [];
  page.on("framenavigated", (f) => navs.push(f.url()));
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url("2026-12-07T14:19:58"), { waitUntil: "load" });
  await page.waitForTimeout(6500);
  const d = await page.evaluate(() => {
    window.__ev.stop();
    const s = window.__ev.samples;
    const first = s.find((x) => x.state === "cue");
    const leadVirtual = new Date(new Date("2026-12-07T14:20:00").getTime()).getTime();
    return {
      finalState: document.getElementById("app").dataset.state,
      firstCueVirtual: first ? first.virtual : null,
      leadVirtual,
      deltaMs: first ? first.virtual - leadVirtual : null,
      firstCueSentence: first ? first.sentence : null,
      cueLive: window.__ev.live,
      preCueLive: window.__ev.live.filter((m) => m.virtual < leadVirtual - 1000).length,
      sampleCount: s.length,
      negatives: s.filter((x) => x.figure && x.figure.startsWith("-")).length,
      card: document.querySelector("[data-card]").innerText,
    };
  });
  const ok = d.finalState === "cue" && d.deltaMs !== null && d.deltaMs >= -2000 && d.deltaMs <= 2000
    && (d.firstCueSentence || "").includes("Project Sync is in 10 minutes") && d.cueLive.length === 1 && d.preCueLive === 0
    && navs.length === 1 && d.negatives === 0;
  check("L37 cue at 14:20:00 + exactly one live mutation", ok, JSON.stringify({ deltaMs: d.deltaMs, sentence: d.firstCueSentence, live: d.cueLive, preCue: d.preCueLive, samples: d.sampleCount, navs: navs.length, negatives: d.negatives, errors }));
  await page.screenshot({ path: `${OUT}/shots/l37-cue-at-1420.png` });
  fs.writeFileSync(`${OUT}/l37-timed.json`, JSON.stringify({ ...d, samples: undefined, navs, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- L40: snooze, reload, second cue
{
  const ctx = await ctxWith(browser, { seed: saved(), at: "2026-12-07T14:20:05" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url("2026-12-07T14:20:05"), { waitUntil: "load" });
  await page.waitForTimeout(400);
  const cueBefore = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, sentence: document.getElementById("cue-sentence").textContent }));
  await page.getByRole("button", { name: "5 more minutes" }).click();
  await page.waitForTimeout(300);
  const afterSnooze = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    flag: document.querySelector("[data-lead-flag]").innerText.trim(),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    figure: document.querySelector("[data-figure]").innerText,
    liveCount: window.__ev.live.length,
  }));
  await page.screenshot({ path: `${OUT}/shots/l40-after-snooze.png` });
  // reload at 14:24:50 and wait through 14:25:00
  await page.goto(url("2026-12-07T14:24:50"), { waitUntil: "load" });
  await page.waitForTimeout(12000);
  const d = await page.evaluate(() => {
    window.__ev.stop();
    const s = window.__ev.samples;
    const lead = new Date("2026-12-07T14:25:00").getTime();
    const first = s.find((x) => x.state === "cue");
    const winStart = lead - 10000;
    return {
      finalState: document.getElementById("app").dataset.state,
      firstCueVirtual: first ? first.virtual : null,
      deltaMs: first ? first.virtual - lead : null,
      sentence: first ? first.sentence : null,
      live: window.__ev.live,
      liveBeforeWindow: window.__ev.live.filter((m) => m.virtual >= winStart && m.virtual < lead).length,
      liveInWindow: window.__ev.live.filter((m) => m.virtual >= winStart && m.virtual <= lead + 2500).length,
      samples: s.length,
      flagAtStart: s[0] ? s[0].flag : null,
      storedFlag: document.querySelector("[data-lead-flag]") ? document.querySelector("[data-lead-flag]").innerText.trim() : null,
    };
  });
  const ok = cueBefore.state === "cue" && afterSnooze.state === "runway" && afterSnooze.flag === "5 min" && afterSnooze.stored.leadMinutes === 5
    && d.finalState === "cue" && d.deltaMs >= -2000 && d.deltaMs <= 2000 && (d.sentence || "").includes("Project Sync is in 5 minutes") && d.liveBeforeWindow === 0;
  check("L40 snooze -> reload -> 14:25 cue, quiet before", ok, JSON.stringify({ cueBefore, afterSnooze, deltaMs: d.deltaMs, sentence: d.sentence, liveBeforeWindow: d.liveBeforeWindow, liveInWindow: d.liveInWindow, live: d.live, errors }));
  await page.screenshot({ path: `${OUT}/shots/l40-second-cue.png` });
  fs.writeFileSync(`${OUT}/l40-snooze.json`, JSON.stringify({ cueBefore, afterSnooze, ...d, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- L41b: switched stays quiet for 60 s
{
  const ctx = await ctxWith(browser, { seed: saved(), at: "2026-12-07T14:20:05" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url("2026-12-07T14:20:05"), { waitUntil: "load" });
  await page.waitForTimeout(400);
  const liveAtCue = await page.evaluate(() => window.__ev.live.length);
  await page.getByRole("button", { name: "I've switched" }).click();
  await page.waitForTimeout(300);
  const start = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, live: window.__ev.live.length, primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()) }));
  await sleep(60500);
  const end = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    live: window.__ev.live.length,
    text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
  }));
  const mutsAfterAck = end.live - start.live;
  const ok = start.state === "switched" && start.primaries.length === 1 && start.primaries[0] === "Set the next event" && end.state === "switched" && mutsAfterAck === 0 && liveAtCue === 1;
  check("L41b switched card + 60 s of live silence", ok, JSON.stringify({ liveAtCue, start, end, mutsAfterAck, errors }));
  fs.writeFileSync(`${OUT}/l41b-switched-quiet.json`, JSON.stringify({ liveAtCue, start, end, mutsAfterAck, errors }, null, 2));
  await page.screenshot({ path: `${OUT}/shots/l41b-switched-60s.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- edge 2: reduced motion
{
  const ctx = await ctxWith(browser, { seed: saved(), at: "2026-12-07T14:19:58", reduced: true });
  const page = await ctx.newPage();
  await page.goto(url("2026-12-07T14:19:58"), { waitUntil: "load" });
  await page.waitForTimeout(400);
  const trans = await page.evaluate(() => {
    const g = (sel) => {
      const el = document.querySelector(sel);
      return el ? getComputedStyle(el).transitionDuration : null;
    };
    return { fill: g("[data-band-fill]"), flag: g("[data-lead-flag]"), card: g("[data-card]"), reduced: matchMedia("(prefers-reduced-motion: reduce)").matches };
  });
  await page.waitForTimeout(6500);
  const d = await page.evaluate(() => {
    window.__ev.stop();
    const s = window.__ev.samples;
    const first = s.find((x) => x.state === "cue");
    return {
      finalState: document.getElementById("app").dataset.state,
      deltaMs: first ? first.virtual - new Date("2026-12-07T14:20:00").getTime() : null,
      sentence: first ? first.sentence : null,
      card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    };
  });
  const zero = (v) => v && v.split(",").every((x) => parseFloat(x) === 0);
  const ok = trans.reduced && zero(trans.fill) && zero(trans.flag) && zero(trans.card) && d.finalState === "cue" && Math.abs(d.deltaMs) <= 2000;
  check("E2 reduced motion: 0 s transitions, cue still on time", ok, JSON.stringify({ trans, deltaMs: d.deltaMs, sentence: d.sentence }));
  await page.screenshot({ path: `${OUT}/shots/e2-reduced-cue.png` });
  fs.writeFileSync(`${OUT}/e2-reduced.json`, JSON.stringify({ trans, ...d }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- L39: network, keys, chime
{
  // (a) chime off, whole flow on the test clock so the save and the cue both land
  const ctx = await ctxWith(browser, { audio: true, at: "2026-12-07T13:00:00" });
  const page = await ctx.newPage();
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url("2026-12-07T13:00:00"), { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
  await page.waitForTimeout(400);
  const previewAudio = await page.evaluate(() => JSON.parse(JSON.stringify(window.__audio)));
  await page.getByRole("button", { name: "Back to the runway" }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.getByLabel("Event name").fill("Project Sync");
  await page.getByLabel("Time it starts").fill("14:30");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(300);
  const savedState = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    keys: Object.keys(localStorage),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  const offAudio = await page.evaluate(() => ({ audio: JSON.parse(JSON.stringify(window.__audio)), chimeCount: document.getElementById("app").dataset.chimeCount, state: document.getElementById("app").dataset.state }));
  await page.screenshot({ path: `${OUT}/shots/l39-runway-chime-off.png` });
  const origins = [...new Set(requests.map((u) => new URL(u).origin))];
  check("L39a every request same-origin", origins.length === 1 && origins[0] === "https://hack4service-neurohack.vercel.app", JSON.stringify({ origins, count: requests.length }));
  check("L39b only one persisted key", savedState.keys.length === 1 && savedState.keys[0] === KEY && savedState.state === "runway", JSON.stringify(savedState));
  // make the cue fire with the test clock, same saved event
  await page.goto(url("2026-12-07T14:20:05"), { waitUntil: "load" });
  await page.waitForTimeout(2500);
  const firedOff = await page.evaluate(() => ({ audio: JSON.parse(JSON.stringify(window.__audio)), chimeCount: document.getElementById("app").dataset.chimeCount, state: document.getElementById("app").dataset.state, keys: Object.keys(localStorage) }));
  check("L39c chime off: zero AudioContexts, zero starts", firedOff.state === "cue" && firedOff.audio.contexts === 0 && firedOff.audio.starts.length === 0 && previewAudio.starts.length === 0 && offAudio.audio.starts.length === 0, JSON.stringify({ preview: previewAudio, off: offAudio, firedOff, errors }));
  await page.screenshot({ path: `${OUT}/shots/l39-chime-off-cue.png` });
  fs.writeFileSync(`${OUT}/l39a-network.json`, JSON.stringify({ requests, origins, savedState, previewAudio, offAudio, firedOff, errors }, null, 2));
  await ctx.close();

  // (b) chime on, cue fires
  const ctx2 = await ctxWith(browser, { audio: true, seed: saved({ chime: true }), at: "2026-12-07T14:20:05" });
  const page2 = await ctx2.newPage();
  const errors2 = [];
  page2.on("pageerror", (e) => errors2.push(String(e)));
  await page2.goto(url("2026-12-07T14:20:05"), { waitUntil: "load" });
  await page2.waitForTimeout(2500);
  const on = await page2.evaluate(() => {
    const a = JSON.parse(JSON.stringify(window.__audio));
    const starts = a.starts.map((s) => s.when).filter((x) => x != null);
    const stops = a.stops.map((s) => s.when).filter((x) => x != null);
    return {
      audio: a,
      chimeCount: document.getElementById("app").dataset.chimeCount,
      state: document.getElementById("app").dataset.state,
      span: starts.length && stops.length ? Math.max(...stops) - Math.min(...starts) : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    };
  });
  // reload: switch and stored value still true
  await page2.goto(url("2026-12-07T14:00:00"), { waitUntil: "load" });
  await page2.waitForTimeout(400);
  await page2.getByRole("button", { name: "Use my own event" }).click();
  await page2.waitForTimeout(200);
  const persisted = await page2.evaluate(() => ({
    chime: document.querySelector('input[name="chime"]').checked,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  const ok = on.state === "cue" && on.audio.contexts === 1 && on.audio.starts.length === 2 && on.chimeCount === "1" && on.span !== null && on.span < 1.5 && persisted.chime === true && persisted.stored.chime === true;
  check("L39d chime on: one AudioContext, two starts, <1.5 s, count 1, persisted", ok, JSON.stringify({ contexts: on.audio.contexts, starts: on.audio.starts.length, stops: on.audio.stops.length, span: on.span, chimeCount: on.chimeCount, state: on.state, persisted, errors: errors2 }));
  await page2.screenshot({ path: `${OUT}/shots/l39-chime-on.png` });
  fs.writeFileSync(`${OUT}/l39b-chime.json`, JSON.stringify({ on, persisted, errors: errors2 }, null, 2));
  await ctx2.close();
}

await browser.close();
fs.writeFileSync(`${OUT}/timed-results.json`, JSON.stringify(results, null, 2));
console.log("done");
