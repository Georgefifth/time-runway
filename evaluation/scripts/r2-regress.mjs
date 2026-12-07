// Round 2 regression pass: live region, states touched by the redesign, forget/keep,
// chime, storage blocked, network origins.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r2";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/regression.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });
const browser = await chromium.launch();

async function open({ at = null, seed = null, width = 1366, height = 625, init = null, reduced = false }) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(({ key, seed }) => {
    try { localStorage.removeItem(key); if (seed) localStorage.setItem(key, JSON.stringify(seed)); } catch {}
  }, { key: KEY, seed });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE, { waitUntil: "load" });
  await page.waitForTimeout(100);
  return { ctx, page, errors, requests };
}

// ------------------------------------------------- live region through runway → cue → ack
{
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 14, 18, 45), seed: SEED() });
  await page.evaluate(() => {
    window.__live = [];
    const region = document.querySelector('[aria-live="polite"]');
    window.__liveCount = 0;
    new MutationObserver((muts) => {
      window.__liveCount += muts.length;
      window.__live.push({ t: Date.now(), text: region.innerText, kind: muts.map((m) => m.type).join(",") });
    }).observe(region, { childList: true, characterData: true, subtree: true });
    window.__states = [];
    new MutationObserver(() => { window.__states.push({ t: Date.now(), s: document.querySelector("#app").dataset.state }); })
      .observe(document.querySelector("#app"), { attributes: true, attributeFilter: ["data-state"] });
  });
  const t0 = Date.now();
  // 70 s of runway before the cue
  await page.waitForTimeout(65000);
  const before = await page.evaluate(() => ({ count: window.__liveCount, state: document.querySelector("#app").dataset.state }));
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 20000 });
  const cueAt = Date.now();
  await page.waitForTimeout(3000);
  const atCue = await page.evaluate(() => ({ count: window.__liveCount, live: window.__live, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), badge: document.querySelector(".cue-badge")?.innerText, bg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor, sentenceColor: getComputedStyle(document.querySelector(".cue-sentence")).color, instructionColor: getComputedStyle(document.querySelector(".cue-instruction")).color, primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()), ghostBtns: [...document.querySelectorAll("button")].filter((b) => !b.dataset.variant).map((b) => b.innerText.trim()), link: document.querySelector('[data-action="back"]')?.tagName }));
  await page.screenshot({ path: `${OUT}/shots/reg-cue-fired.png` });
  check("C24: 0 live-region mutations in the 65 s of runway before the cue", before.count === 0, `count=${before.count} state=${before.state}`);
  check("C24: exactly 1 mutation at the fired cue, text names the event and the minutes", atCue.count === 1 && /Project Sync is in 10 minutes\./.test(atCue.live[0]?.text || ""), JSON.stringify(atCue.live));
  check("C23: fired cue has 'Get ready' + one instruction + one primary 'I've switched' + non-primary '5 more minutes' + a Back link", atCue.badge === "Get ready" && atCue.primaries.length === 1 && atCue.primaries[0] === "I've switched" && atCue.ghostBtns.includes("5 more minutes") && /Back to the runway/.test(JSON.stringify(atCue.ghostBtns)) && atCue.link === "BUTTON", JSON.stringify({ badge: atCue.badge, primaries: atCue.primaries, ghosts: atCue.ghostBtns, link: atCue.link }));
  check("C28: cue card is #FBF1DE with #8A5510 ink", atCue.bg === "rgb(251, 241, 222)" && atCue.sentenceColor === "rgb(138, 85, 16)" && atCue.instructionColor === "rgb(138, 85, 16)", `${atCue.bg} / ${atCue.sentenceColor} / ${atCue.instructionColor}`);
  // acknowledge and watch 60 s
  await page.click('[data-action="ack"]');
  await page.waitForTimeout(300);
  const ack = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()), count: window.__liveCount }));
  await page.screenshot({ path: `${OUT}/shots/reg-switched.png` });
  check("C8: ack shows 'Nice. You can close this tab.' with one primary 'Set the next event' and state switched", ack.state === "switched" && ack.primaries.length === 1 && ack.primaries[0] === "Set the next event" && ack.text.includes("Nice. You can close this tab."), JSON.stringify(ack).slice(0, 200));
  await page.waitForTimeout(60000);
  const after = await page.evaluate(() => ({ count: window.__liveCount, state: document.querySelector("#app").dataset.state, states: window.__states }));
  check("C8/C24: 0 live-region mutations and no state change in the 60 s after acknowledgement", after.count === atCue.count && after.state === "switched", JSON.stringify({ count: after.count, atCue: atCue.count, state: after.state, transitions: after.states.map((s) => s.s).join(">") }));
  check("regression: no console errors through the timed run", errors.length === 0, errors.join(" | "));
  fs.writeFileSync(`${OUT}/live-timing.json`, JSON.stringify({ t0, cueAt, before, atCue, ack, after, errors }, null, 2));
  await ctx.close();
}

// ------------------------------------------------- snooze
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 19, 58), seed: SEED() });
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await page.click('[data-action="snooze"]');
  await page.waitForTimeout(200);
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), flag: document.querySelector("[data-lead-flag]")?.innerText, stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null") }));
  check("C9: '5 more minutes' returns to the runway, flag '5 min', stored lead 5, figure still ~10 min", s.state === "runway" && s.flag === "5 min" && s.stored?.leadMinutes === 5 && /(9|10|11) min/.test(s.card), JSON.stringify(s).slice(0, 260));
  await page.screenshot({ path: `${OUT}/shots/reg-snooze.png` });
  await ctx.close();
}

// ------------------------------------------------- now at the instant (C14) and passed (C13) and weekday (C15)
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 29, 58), seed: SEED() });
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "now", null, { timeout: 6000 });
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()), live: document.querySelector('[aria-live="polite"]')?.innerText }));
  check("C14: cue → now within 2 s, 'started just now', one primary", s.state === "now" && /started just now\./.test(s.card) && s.primaries.length === 1 && s.primaries[0] === "Set the next event", JSON.stringify(s).slice(0, 220));
  await page.screenshot({ path: `${OUT}/shots/reg-now-instant.png` });
  await ctx.close();
}
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "10:34" }) });
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  check("C13: 4 hours past → passed state with '10:34 has already passed today.' and 'Use tomorrow'", s.state === "passed" && /10:34 has already passed today\./.test(s.card) && /Use tomorrow/.test(s.card), JSON.stringify(s).slice(0, 260));
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(200);
  const s2 = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  check("C13: 'Use tomorrow' → 'Tomorrow · 10:34' with the N h M min form", /Tomorrow · 10:34/.test(s2.card) && /\d+ h/.test(s2.card), s2.card.slice(0, 140));
  await page.screenshot({ path: `${OUT}/shots/reg-tomorrow.png` });
  await ctx.close();
}
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 19, 10, 0), seed: SEED({ time: "18:00", repeatWeekdays: true }) });
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  check("C15: Friday 19:10 → passed naming Monday and 18:00, primary 'Use the next weekday'", s.state === "passed" && /Monday/.test(s.card) && /18:00/.test(s.card) && s.primary === "Use the next weekday", JSON.stringify(s).slice(0, 260));
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(200);
  const s2 = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"); return { card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), date: st?.date }; });
  const d = new Date(s2.date + "T12:00:00");
  check("C15: activating gives 'Monday · 18:00' within 2 min of '2 days 22 h 50 min', target is a Monday", /Monday · 18:00/.test(s2.card) && /2 days 22 h (49|50|51) min/.test(s2.card) && d.getDay() === 1, JSON.stringify(s2));
  await page.screenshot({ path: `${OUT}/shots/reg-monday.png` });
  await ctx.close();
}

// ------------------------------------------------- forget / keep
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 7, 1), seed: SEED({ time: "15:10" }) });
  await page.click('[data-action="forget"]');
  await page.waitForTimeout(100);
  const open2 = await page.evaluate(() => ({ text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), buttons: [...document.querySelectorAll("button")].map((b) => b.innerText.trim()) }));
  await page.screenshot({ path: `${OUT}/shots/reg-forget-open.png` });
  check("C34: inline confirmation opens with 'Yes, forget' and 'Keep'", /Yes, forget/.test(open2.text) && /Keep/.test(open2.text), JSON.stringify(open2.buttons));
  await page.click('[data-action="forget-keep"]');
  await page.waitForTimeout(150);
  const kept = await page.evaluate(() => ({ stored: localStorage.getItem("time-runway/event-v1") !== null, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), focus: document.activeElement?.innerText?.trim() }));
  check("C35: 'Keep' keeps storage, 'Your event' with the saved name, focus back on 'Forget this event'", kept.stored && /Your event/.test(kept.card) && /Project Sync/.test(kept.card) && kept.focus === "Forget this event", JSON.stringify(kept).slice(0, 200));
  await page.click('[data-action="forget"]');
  await page.click('[data-action="forget-yes"]');
  await page.waitForTimeout(150);
  const gone = await page.evaluate(() => ({ stored: localStorage.getItem("time-runway/event-v1"), card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), focus: document.activeElement?.innerText?.trim(), badge: document.querySelector(".badge")?.innerText }));
  check("C34: 'Yes, forget' clears storage, 'Example' badge, figure 12 min, focus on 'Use my own event'", gone.stored === null && gone.badge === "Example" && /12 min/.test(gone.card) && gone.focus === "Use my own event", JSON.stringify(gone).slice(0, 200));
  await page.screenshot({ path: `${OUT}/shots/reg-forgotten.png` });
  await ctx.close();
}

// ------------------------------------------------- chime spies
{
  const init = () => {
    window.__ac = 0; window.__starts = 0; window.__dur = 0;
    const AC = window.AudioContext;
    window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ac++; } };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { window.__starts++; return start.apply(this, a); };
    const stop = OscillatorNode.prototype.stop;
    OscillatorNode.prototype.stop = function (t) { window.__dur += t; return stop.apply(this, t); };
  };
  const on = await open({ at: iso(2026, 12, 11, 14, 19, 58), seed: SEED({ chime: true }), init });
  await on.page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await on.page.waitForTimeout(1500);
  const spy = await on.page.evaluate(() => ({ ac: window.__ac, starts: window.__starts, dur: window.__dur, count: document.querySelector("#app").dataset.chimeCount }));
  check("C29: chime on → 1 AudioContext, 2 starts, <1.5 s, data-chime-count 1", spy.ac === 1 && spy.starts === 2 && spy.dur < 1.5 && spy.count === "1", JSON.stringify(spy));
  await on.page.reload({ waitUntil: "load" });
  const persisted = await on.page.evaluate(() => ({ checked: document.querySelector('input[name="chime"]')?.checked }));
  check("C29: chime switch survives a reload", persisted.checked === true, JSON.stringify(persisted));
  await on.ctx.close();
  const off = await open({ at: iso(2026, 12, 11, 14, 19, 58), seed: SEED({ chime: false }), init });
  await off.page.click('[data-action="preview"]');
  await off.page.waitForTimeout(300);
  await off.page.click('[data-action="back"]');
  await off.page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await off.page.waitForTimeout(800);
  const offSpy = await off.page.evaluate(() => ({ ac: window.__ac, starts: window.__starts }));
  check("C29: chime off → 0 AudioContexts, 0 starts (preview plays nothing)", offSpy.ac === 0 && offSpy.starts === 0, JSON.stringify(offSpy));
  await off.ctx.close();
}

// ------------------------------------------------- storage throws
{
  const init = () => { Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } }); };
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 19, 40, 0), init });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "19:55");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, body: document.body.innerText.replace(/\n+/g, " | ") }));
  const warns = (s.body.match(/won't remember/g) || []).length;
  check("C30: localStorage throws → the app still works and says 'won't remember' once", s.state === "runway" && warns === 1 && /Budget review/.test(s.body), JSON.stringify({ state: s.state, warns, errors: errors.length }));
  check("C30: 0 window/console errors with storage blocked", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: `${OUT}/shots/reg-storage-blocked.png` });
  await ctx.close();
}

// ------------------------------------------------- network origins
{
  const { ctx, page, requests } = await open({ at: iso(2026, 12, 11, 14, 7, 1) });
  await page.click('[data-action="preview"]');
  const origins = [...new Set(requests.map((u) => { try { return new URL(u).origin; } catch { return u; } }))];
  check("C32: every request is same-origin", origins.length === 1 && origins[0] === "https://hack4service-neurohack.vercel.app", origins.join(", "));
  fs.writeFileSync(`${OUT}/network.json`, JSON.stringify(requests, null, 2));
  await ctx.close();
}

fs.writeFileSync(`${OUT}/regression.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
