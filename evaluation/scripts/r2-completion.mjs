// Round 2 completion: C16 (Monday reuse), C17 (midnight, short form), C32 font abort,
// E2 (other lead chip), E3 (3-minute event with a 10-minute lead).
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
  fs.writeFileSync(`${OUT}/completion.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();

async function open({ at = null, seed = null }) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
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
  await page.waitForTimeout(120);
  return { ctx, page, errors };
}
const card = (page) => page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), figure: document.querySelector("[data-figure]")?.innerText, stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null") }));

// C16 Monday 17:40 then 17:50
{
  const seed = { name: "Project Sync", time: "18:00", leadMinutes: 10, repeatWeekdays: true, chime: false, savedAt: Date.now() - 3 * 86400000, date: "2026-12-14" };
  const a = await open({ at: iso(2026, 12, 14, 17, 40, 0), seed });
  const m1 = await card(a.page);
  check("C16: Monday 17:40 shows the saved event at 18:00 with 20 min, no re-entry", m1.state === "runway" && /18:00/.test(m1.card) && m1.figure === "20 min" && /Project Sync/.test(m1.card), JSON.stringify({ fig: m1.figure, card: m1.card.slice(0, 80) }));
  await a.page.screenshot({ path: `${OUT}/shots/C16-monday-1740.png` });
  await a.ctx.close();
  const b = await open({ at: iso(2026, 12, 14, 17, 50, 0), seed });
  await b.page.waitForTimeout(300);
  const m2 = await card(b.page);
  check("C16: Monday 17:50 fires the cue for the same stored event", m2.state === "cue" && /Project Sync is in 10 minutes\./.test(m2.card), JSON.stringify(m2).slice(0, 160));
  await b.ctx.close();
}

// C17 midnight, in short form: 23:49:30, 23:59:30, then a 40 s crossing
{
  const seed = { name: "Wind down", time: "00:10", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 3600000 };
  const a = await open({ at: iso(2026, 12, 11, 23, 49, 30), seed });
  const m1 = await card(a.page);
  check("C17: 23:49:30 on the previous day reads 21 min", m1.figure === "21 min", JSON.stringify(m1).slice(0, 120));
  await a.ctx.close();
  const b = await open({ at: iso(2026, 12, 11, 23, 59, 30), seed });
  const m2 = await card(b.page);
  check("C17: 23:59:30 reads 11 min", m2.figure === "11 min", JSON.stringify(m2).slice(0, 120));
  await b.ctx.close();
  const c = await open({ at: iso(2026, 12, 11, 23, 59, 50), seed });
  const samples = [];
  for (let i = 0; i < 16; i++) {
    samples.push(await c.page.evaluate(() => ({ s: document.querySelector("#app").dataset.state, fig: document.querySelector("[data-figure]")?.innerText, event: document.querySelector(".event-time")?.innerText, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 60), wall: Date.now() })));
    await c.page.waitForTimeout(250);
  }
  const cue = samples.find((s) => s.s === "cue");
  const big = samples.filter((s) => s.fig && /14\d\d|13\d\d/.test(s.fig.replace(/[^\d]/g, "")));
  check("C17: across midnight the card becomes the cue reading 'is in 10 minutes', the event line stays 00:10, no sample near 1440 minutes", !!cue && /is in 10 minutes/.test(cue.text) && samples.every((s) => s.event === "00:10" || s.event === undefined) && big.length === 0, JSON.stringify({ cue: cue?.text, events: [...new Set(samples.map((s) => s.event))], states: samples.map((s) => s.s).join(",") }));
  fs.writeFileSync(`${OUT}/c17-short.json`, JSON.stringify(samples, null, 2));
  await c.page.screenshot({ path: `${OUT}/shots/C17-midnight-cue.png` });
  await c.ctx.close();
}

// C32 font abort
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript((key) => { try { localStorage.removeItem(key); } catch {} }, KEY);
  await ctx.route("**/*.woff2", (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "23:30");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const m = await page.evaluate(() => {
    const sizes = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent.trim()).map((e) => parseFloat(getComputedStyle(e).fontSize));
    return { state: document.querySelector("#app").dataset.state, min: Math.min(...sizes), card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 70) };
  });
  check("C32: with every .woff2 aborted the page renders, the flow completes and no text is below 14 px", m.state === "runway" && m.min >= 14 && /Budget review/.test(m.card), JSON.stringify(m));
  await page.screenshot({ path: `${OUT}/shots/C32-font-aborted.png` });
  await ctx.close();
}

// E2 other lead chip through the UI
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Handover");
  await page.fill("#event-time-input", "16:00");
  await page.click('[data-lead="15"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const m = await page.evaluate(() => ({ flag: document.querySelector("[data-lead-flag]")?.innerText, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(), stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null") }));
  check("E2: choosing 15 min sets the flag, the stored lead and the preview label", m.flag === "15 min" && m.stored?.leadMinutes === 15 && m.primary === "Preview the 15-minute cue", JSON.stringify(m));
  await ctx.close();
}
// E3 3 minutes ahead with a 10-minute lead
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Handover");
  await page.fill("#event-time-input", "14:10");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()), figure: document.querySelector("[data-figure]")?.innerText }));
  check("E3: a 3-minute event with a 10-minute lead lands straight on the cue saying 'is in 3 minutes', only filled button 'I've switched'", m.state === "cue" && /Handover is in (2|3) minutes\./.test(m.card) && m.primaries.length === 1 && m.primaries[0] === "I've switched", JSON.stringify(m).slice(0, 200));
  await page.screenshot({ path: `${OUT}/shots/E3-three-minutes.png` });
  await ctx.close();
}

fs.writeFileSync(`${OUT}/completion.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
