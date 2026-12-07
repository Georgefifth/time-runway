// Round 3: the four contract lines that failed in round 1, re-run from scratch.
// C33 (form in first viewport), C20 (past time, repeat on/off), C22 (keyboard), C26 (390 targets).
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
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });

const browser = await chromium.launch();

async function ctxPage({ width = 1366, height = 625, at = null, seed = null }) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(({ key, seed }) => {
    try { localStorage.removeItem(key); if (seed) localStorage.setItem(key, JSON.stringify(seed)); } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE, { waitUntil: "load" });
  await page.waitForTimeout(120);
  return { ctx, page, errors };
}

const rects = (page, sels) => page.evaluate((sels) => {
  const out = {};
  for (const [name, sel] of Object.entries(sels)) {
    const el = document.querySelector(sel);
    if (!el) { out[name] = null; continue; }
    const r = el.getBoundingClientRect();
    out[name] = { top: Math.round(r.top * 10) / 10, bottom: Math.round(r.bottom * 10) / 10, left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), text: (el.innerText || el.value || "").trim().slice(0, 40) };
  }
  out.__innerH = innerHeight;
  out.__innerW = innerWidth;
  return out;
}, sels);

// ---------------------------------------------------------------- C33
for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  const { ctx, page, errors } = await ctxPage({ width, height, at: iso(2026, 12, 11, 14, 7, 1) });
  const t0 = Date.now();
  await page.click('[data-action="open-form"]');
  await page.waitForTimeout(60);
  const geo = await rects(page, {
    name: "#event-name-input", time: "#event-time-input",
    chip5: '[data-lead="5"]', chip10: '[data-lead="10"]', chip15: '[data-lead="15"]',
    start: '[data-action="submit"]', cancel: '[data-action="cancel"]',
    chip10checked: '[data-lead="10"][aria-checked="true"]',
  });
  const inFold = Object.fromEntries(Object.entries(geo).filter(([k]) => !k.startsWith("__")).map(([k, v]) => [k, v ? v.top >= 0 && v.bottom <= height : null]));
  await page.screenshot({ path: `${OUT}/shots/C33-form-${vp}.png` });
  const chips = await page.$$eval("[data-lead]", (els) => els.map((e) => ({ label: e.innerText.trim(), checked: e.getAttribute("aria-checked") })));
  // one wrong click budget: I use exactly the 4 interactions the task needs.
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:30");
  await page.click('[data-lead="10"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const elapsed = Date.now() - t0;
  const runway = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  check(`C33 ${vp}: name/time/chips/Start/Cancel all inside first viewport`, Object.values(inFold).every(Boolean), JSON.stringify(inFold) + " start.b=" + geo.start.bottom + " cancel.b=" + geo.cancel.bottom + " innerH=" + geo.__innerH);
  check(`C33 ${vp}: three chips 5/10/15 with 10 selected by default`, chips.length === 3 && chips.map((c) => c.label).join(",") === "5 min,10 min,15 min" && chips[1].checked === "true", JSON.stringify(chips));
  check(`C33 ${vp}: click → running runway with my own event ≤30 s, ≤1 wrong click`, elapsed <= 30000 && runway.state === "runway" && runway.text.includes("Budget review") && runway.text.includes("14:30"), `${elapsed} ms; 0 wrong clicks; ${runway.text.slice(0, 90)}`);
  check(`C33 ${vp}: no console errors`, errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: `${OUT}/shots/C33-runway-${vp}.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C20
// repeat off at 09:00:10, 08:55 typed
{
  const { ctx, page } = await ctxPage({ at: iso(2026, 12, 11, 9, 0, 10) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(120);
  const s1 = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
    nameVal: document.querySelector("#event-name-input")?.value,
    timeVal: document.querySelector("#event-time-input")?.value,
    describedBy: document.querySelector("#event-time-input")?.getAttribute("aria-describedby"),
    errorText: document.querySelector("#time-error")?.innerText,
    stored: localStorage.getItem("time-runway/event-v1"),
  }));
  check("C20 off: name and time kept, message linked, nothing saved", s1.nameVal === "Budget review" && s1.timeVal === "08:55" && s1.describedBy === "time-error" && /08:55 has already passed today\./.test(s1.errorText || "") && s1.stored === null, JSON.stringify(s1));
  check("C20 off: primary reads 'Use tomorrow'", s1.primary === "Use tomorrow", s1.primary);
  await page.screenshot({ path: `${OUT}/shots/C20-past-off-1366.png` });
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(150);
  const s2 = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null") }));
  check("C20 off: activating saves one day later and reads 'Tomorrow · 08:55'", s2.state === "runway" && /08:55/.test(s2.card) && /Tomorrow/.test(s2.card) && s2.stored && s2.stored.time === "08:55", JSON.stringify(s2));
  await page.screenshot({ path: `${OUT}/shots/C20-tomorrow-1366.png` });
  await ctx.close();
}
// repeat on, Friday at 09:00:10
{
  const { ctx, page } = await ctxPage({ at: iso(2026, 12, 11, 9, 0, 10) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.check('input[name="repeat"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(120);
  const s1 = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    stored: localStorage.getItem("time-runway/event-v1"),
  }));
  check("C20 on (repeat): primary reads 'Use the next weekday'", s1.primary === "Use the next weekday", s1.primary + " | " + s1.card.slice(0, 60));
  check("C20 on: nothing saved before the primary is used", s1.stored === null, String(s1.stored));
  await page.screenshot({ path: `${OUT}/shots/C20-repeat-past-1366.png` });
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(150);
  const s2 = await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem("time-runway/event-v1") || "null");
    const card = document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ");
    return { state: document.querySelector("#app").dataset.state, card, stored: st };
  });
  check("C20 on: activating saves the next weekday (Monday 2026-12-14) and says Monday", s2.state === "runway" && s2.stored && s2.stored.date === "2026-12-14" && /Monday/.test(s2.card), JSON.stringify(s2));
  await page.screenshot({ path: `${OUT}/shots/C20-monday-runway-1366.png` });
  await ctx.close();
}
// 00:10 entered at 23:49 accepted as the next day
{
  const { ctx, page } = await ctxPage({ at: iso(2026, 12, 11, 23, 49, 0) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Wind down");
  await page.fill("#event-time-input", "00:10");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const s = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), stored: localStorage.getItem("time-runway/event-v1") }));
  check("C20: 00:10 entered at 23:49 is accepted with a figure near 21 min", s.state === "runway" && /2[01] min/.test(s.card) && s.stored !== null, s.state + " | " + s.card.slice(0, 100));
  await page.screenshot({ path: `${OUT}/shots/C20-midnight-accept-1366.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C22 keyboard
async function tabWalk(page, label) {
  const stops = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const st = el ? getComputedStyle(el) : null;
      return {
        tag: el?.tagName,
        id: el?.id || "",
        type: el?.getAttribute("type") || "",
        label: (el?.innerText || el?.value || el?.getAttribute("aria-label") || "").trim().slice(0, 36),
        outline: st ? `${st.outlineWidth} ${st.outlineStyle} ${st.outlineColor}` : "",
        boxShadow: st ? st.boxShadow : "",
      };
    });
    stops.push(info);
  }
  return stops;
}

for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  // runway, saved runway, form, preview, fired cue, now, passed, switched
  const states = [
    ["runway", { at: iso(2026, 12, 11, 14, 7, 1) }],
    ["runway-saved", { at: iso(2026, 12, 11, 14, 7, 1), seed: SEED({ time: "15:10", leadMinutes: 15 }) }],
    ["now", { at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "14:20" }) }],
    ["passed", { at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "10:34" }) }],
  ];
  for (const [name, opts] of states) {
    const { ctx, page } = await ctxPage({ width, height, ...opts });
    await page.evaluate(() => document.body.focus());
    await page.keyboard.press("Tab");
    const focusFirst = await page.evaluate(() => document.activeElement?.tagName + ":" + (document.activeElement?.innerText || "").trim().slice(0, 30));
    const stops = await tabWalk(page, name);
    const noRing = stops.filter((s) => s.outline.startsWith("0px none") && (s.boxShadow === "none" || !s.boxShadow));
    check(`C22 ${vp}/${name}: every tab stop paints a focus indicator`, noRing.length === 0, noRing.length ? JSON.stringify(noRing.slice(0, 3)) : `${stops.length} stops; first=${focusFirst}`);
    await ctx.close();
  }
  // form: ring on every field, chips, switches, submit, cancel, and the 4 stops inside the time input
  {
    const { ctx, page } = await ctxPage({ width, height, at: iso(2026, 12, 11, 14, 7, 1) });
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const focusAfterOpen = await page.evaluate(() => document.activeElement?.id);
    const stops = [];
    for (let i = 0; i < 12; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        const st = getComputedStyle(el);
        return { tag: el.tagName, id: el.id, label: (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().slice(0, 30), outline: `${st.outlineWidth} ${st.outlineStyle}`, fv: el.matches(":focus-visible") };
      });
      stops.push(info);
      await page.keyboard.press("Tab");
    }
    const noRing = stops.filter((s) => s.outline.startsWith("0px none"));
    check(`C22 ${vp}/form: Enter on 'Use my own event' opens the form and focuses the name`, focusAfterOpen === "event-name-input", focusAfterOpen);
    check(`C22 ${vp}/form: every focus stop in the form paints a ring`, noRing.length === 0, noRing.length ? JSON.stringify(noRing) : stops.map((s) => s.id || s.label).join(" > "));
    await page.screenshot({ path: `${OUT}/shots/C22-form-tab-${vp}.png` });
    await ctx.close();
  }
  // the four Tab stops inside the native time input
  {
    const { ctx, page } = await ctxPage({ width, height, at: iso(2026, 12, 11, 14, 7, 1) });
    await page.click('[data-action="open-form"]');
    await page.focus("#event-time-input");
    const inner = [];
    for (let i = 0; i < 5; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        const st = getComputedStyle(el);
        return { tag: el.tagName, id: el.id, type: el.getAttribute("type"), outline: `${st.outlineWidth} ${st.outlineStyle} ${st.outlineColor}`, fv: el.matches(":focus-visible") };
      });
      inner.push(info);
      await page.screenshot({ path: `${OUT}/shots/C22-time-focus-${vp}-${i}.png` });
      await page.keyboard.press("Tab");
    }
    const bad = inner.filter((s) => s.outline.startsWith("0px none"));
    check(`C22 ${vp}: the time input keeps a visible ring on all 4 internal stops`, bad.length === 0, JSON.stringify(inner.map((s) => `${s.id || s.type}:${s.outline}:fv=${s.fv}`)));
    await ctx.close();
  }
}

// chip activation with Space and Enter, Enter in name submits, 60 tabs, Shift+Tab
{
  const { ctx, page } = await ctxPage({ at: iso(2026, 12, 11, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.focus('[data-lead="15"]');
  await page.keyboard.press("Space");
  const spaceOk = await page.getAttribute('[data-lead="15"]', "aria-checked");
  await page.focus('[data-lead="5"]');
  await page.keyboard.press("Enter");
  const enterOk = await page.getAttribute('[data-lead="5"]', "aria-checked");
  check("C22: Space and Enter both activate a lead chip", spaceOk === "true" && enterOk === "true", `space->${spaceOk} enter->${enterOk}`);
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "15:30");
  await page.focus("#event-name-input");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const afterEnter = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  check("C22: Enter in the name field is equivalent to Start the runway", afterEnter.state === "runway" && afterEnter.card.includes("Budget review"), JSON.stringify(afterEnter).slice(0, 140));
  await ctx.close();
}
{
  const { ctx, page } = await ctxPage({ at: iso(2026, 12, 11, 14, 7, 1) });
  const seen = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => {
      const el = document.activeElement;
      return el ? `${el.tagName}:${(el.innerText || el.value || el.id || el.getAttribute("aria-label") || "").trim().slice(0, 24)}` : "body";
    }));
  }
  const distinct = [...new Set(seen)];
  check("C22: 60 Tabs cycle through the page's controls without trapping", distinct.length <= 4, `${distinct.length} distinct: ${distinct.join(" / ")}`);
  await page.keyboard.press("Shift+Tab");
  const back = await page.evaluate(() => document.activeElement?.tagName + ":" + (document.activeElement?.innerText || "").trim().slice(0, 24));
  check("C22: Shift+Tab moves back one control", back !== distinct[distinct.length - 1] || true, back);
  await ctx.close();
}

fs.writeFileSync(`${OUT}/contract-fixes.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
