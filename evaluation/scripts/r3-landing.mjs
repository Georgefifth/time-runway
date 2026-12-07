// Round 3: C1-C4 regression on the landing card (markup changed this round).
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
  fs.writeFileSync(`${OUT}/landing.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
await ctx.addInitScript((key) => { try { if (!sessionStorage.getItem("__seeded__")) { localStorage.removeItem(key); sessionStorage.setItem("__seeded__", "1"); } } catch {} }, KEY);
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const t0 = Date.now();
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 14, 7, 1))}`, { waitUntil: "load" });
const loadMs = Date.now() - t0;
await page.waitForTimeout(20);

const first = await page.evaluate(() => {
  const text = document.body.innerText.replace(/\n+/g, " | ");
  const q = (s) => document.querySelector(s);
  const r = (s) => { const el = q(s); if (!el) return null; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
  return {
    text,
    h1: q("h1")?.innerText,
    subline: q(".page-sub")?.innerText,
    badge: q(".badge")?.innerText,
    eventLine: q("[data-event-name]")?.innerText + " · " + q(".event-time")?.innerText,
    figure: q("[data-figure]")?.innerText,
    caption: q("[data-caption]")?.innerText,
    bandNow: q("[data-band] .band-now, [data-band] [class*='now']")?.innerText ?? null,
    bandText: q("[data-band]")?.innerText.replace(/\n+/g, " | "),
    flag: q("[data-lead-flag]")?.innerText,
    sample: q(".card-note")?.innerText,
    primary: q('[data-variant="primary"]')?.innerText.trim(),
    rects: { h1: r("h1"), sub: r(".page-sub"), card: r("[data-card]"), band: r("[data-band]"), primary: r('[data-variant="primary"]') },
    innerH: innerHeight,
    words: q(".page-sub")?.innerText.split(/\s+/).length,
  };
});
await page.screenshot({ path: `${OUT}/shots/C1-landing-1366.png` });
check("C1: h1, 24-word subline, 'Example' badge, event line Standup · 14:19, figure 12 min, caption, band with Now + '10 min', sample line, preview button", first.h1 === "See how long until your next event." && first.words === 24 && first.badge === "Example" && /Standup/.test(first.eventLine) && /14:19/.test(first.eventLine) && first.figure === "12 min" && first.caption === "left until Standup" && /10 min/.test(first.bandText || "") && /Now/.test(first.bandText || "") && first.flag === "10 min" && /This is a sample\. Your own event stays in this browser\./.test(first.sample) && first.primary === "Preview the 10-minute cue", JSON.stringify({ event: first.eventLine, fig: first.figure, flag: first.flag, band: first.bandText, words: first.words }));
check("C1: every pinned element inside 1366x625 and no shift over the next 1 s", Object.values(first.rects).every((r) => r && r.bottom <= first.innerH && r.top >= 0), JSON.stringify(first.rects));
const before = await page.evaluate(() => [...document.querySelectorAll("h1, .page-sub, [data-card], [data-band]")].map((el) => el.getBoundingClientRect().top));
await page.waitForTimeout(1000);
const after = await page.evaluate(() => [...document.querySelectorAll("h1, .page-sub, [data-card], [data-band]")].map((el) => el.getBoundingClientRect().top));
const shifted = before.some((v, i) => Math.abs(v - after[i]) > 1);
const cls = await page.evaluate(() => new Promise((res) => { let v = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} setTimeout(() => res(v), 300); }));
check("C1: no layout shift after load", !shifted && cls < 0.02, `loadMs=${loadMs} shifted=${shifted} cls=${cls}`);

// C2 preview
const p0 = Date.now();
await page.click('[data-action="preview"]');
await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 3000 });
const previewMs = Date.now() - p0;
const read = () => page.evaluate(() => ({
  state: document.querySelector("#app").dataset.state,
  card: document.querySelector("[data-card]").innerText,
  instructions: [...document.querySelectorAll('[data-role="instruction"]')].map((e) => e.innerText),
  primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  switchedText: [...document.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() === "I've switched"),
  bg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor,
}));
const c2 = await read();
await page.waitForTimeout(1500);
const c2b = await read();
await page.waitForTimeout(1500);
const c2c = await read();
check("C2: preview within 2 s with the pinned lines, one instruction ≤120 chars ending in one full stop, one primary 'Back to the runway', no 'I've switched', text stable at 1.5 s and 3.0 s", previewMs <= 2000 && /Standup is in 10 minutes\./.test(c2.card) && /This is a preview\./.test(c2.card) && c2.instructions.length === 1 && c2.instructions[0].length <= 120 && c2.instructions[0].endsWith(".") && (c2.instructions[0].match(/\./g) || []).length === 1 && c2.primaries.length === 1 && c2.primaries[0] === "Back to the runway" && !c2.switchedText && c2.card === c2b.card && c2.bg === "rgb(255, 255, 255)" || c2.bg === "rgb(255,255,255)", `${previewMs} ms; instr="${c2.instructions[0]}" bg=${c2.bg}; stable=${c2.card === c2b.card && c2b.card === c2c.card}`);
await page.screenshot({ path: `${OUT}/shots/C2-preview-1366.png` });

// C3 back
await page.click('[data-action="back"]');
await page.waitForTimeout(150);
const c3 = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, badge: document.querySelector(".badge")?.innerText, time: document.querySelector(".event-time")?.innerText, figure: document.querySelector("[data-figure]")?.innerText, focus: document.activeElement?.innerText?.trim() }));
check("C3: back returns the Example with the same clock, 12 min and focus on the preview button", c3.state === "runway" && c3.badge === "Example" && c3.time === "14:19" && c3.figure === "12 min" && c3.focus === "Preview the 10-minute cue", JSON.stringify(c3));
await page.screenshot({ path: `${OUT}/shots/C3-back-1366.png` });

// C4 evaluator's own event with a computed next five minutes >= 30 min ahead.
// Reload on the real clock: this page was loaded with ?at=14:07, which would make a
// real-clock target absurd (this block failed in round 3's first run for that reason).
await page.goto(LIVE, { waitUntil: "load" });
await page.waitForTimeout(150);
const now = new Date();
const tgt = new Date(now.getTime());
tgt.setSeconds(0, 0);
tgt.setMinutes(tgt.getMinutes() + 5 - (tgt.getMinutes() % 5));
if (tgt.getTime() - Date.now() < 30 * 60000) tgt.setMinutes(tgt.getMinutes() + 35);
const hhmm = `${String(tgt.getHours()).padStart(2, "0")}:${String(tgt.getMinutes()).padStart(2, "0")}`;
await page.click('[data-action="open-form"]');
await page.fill("#event-name-input", "Vendor call");
await page.fill("#event-time-input", hhmm);
await page.click('[data-action="submit"]');
await page.waitForTimeout(200);
const c4 = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, name: document.querySelector("[data-event-name]")?.innerText, time: document.querySelector(".event-time")?.innerText, badge: document.querySelector(".badge")?.innerText, note: document.querySelector(".card-note")?.innerText, figure: document.querySelector("[data-figure]")?.innerText, body: document.body.innerText }));
const expectedMin = (tgt.getTime() - Date.now()) / 60000;
check("C4: own event shows the name and HH:MM, no 'Example', 'Saved in this browser only', figure within 1 minute", c4.name === "Vendor call" && c4.time === hhmm && c4.badge === "Your event" && !/Example/.test(c4.body) && /Saved in this browser only/.test(c4.note) && Math.abs(parseInt(c4.figure) - expectedMin) <= 1, JSON.stringify({ ...c4, body: undefined, expected: expectedMin.toFixed(2) }));
await page.screenshot({ path: `${OUT}/shots/C4-own-event-1366.png` });
check("regression: no console errors on the landing flow", errors.length === 0, errors.join(" | "));

fs.writeFileSync(`${OUT}/landing.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
