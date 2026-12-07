// sprint-01: per-switch geometry in both states with cropped screenshots, plus the past-time primary
// label after toggling "Repeat on weekdays" (the label is computed at render time only).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (n, ok, d = "") => { results.push({ name: n, ok: !!ok, detail: d }); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`); };

const browser = await chromium.launch();

const PROBE = (sel) => {
  const input = document.querySelector(sel);
  const label = input.closest("label");
  const textEl = label.querySelector("span");
  const ir = input.getBoundingClientRect();
  const tr = textEl.getBoundingClientRect();
  const num = (v) => parseFloat(v) || 0;
  const pre = getComputedStyle(input, "::before");
  const after = getComputedStyle(input, "::after");
  const mp = /matrix\(([^)]+)\)/.exec(pre.transform);
  const p = mp ? mp[1].split(",").map(Number) : [1, 0, 0, 1, 0, 0];
  const pw = num(pre.width), ph = num(pre.height), pl = num(pre.left), pt = num(pre.top);
  const cx = ir.left + pl + p[4] + pw / 2, cy = ir.top + pt + p[5] + ph / 2;
  const boxLeft = ir.left + pl + p[4], boxTop = ir.top + pt + p[5];
  const ma = /matrix\(([^)]+)\)/.exec(after.transform);
  const q = ma ? ma[1].split(",").map(Number) : [1, 0, 0, 1, 0, 0];
  const aw = num(after.width), ah = num(after.height);
  const acx = ir.left + num(after.left) + q[4] + aw / 2, acy = ir.top + num(after.top) + q[5] + ah / 2;
  const effW = aw * q[0], effH = ah * q[3];
  return {
    checked: input.checked,
    input: { w: ir.width, h: ir.height, left: ir.left, top: ir.top },
    overlapText: !(ir.right <= tr.left + 0.5 || ir.left >= tr.right - 0.5 || ir.bottom <= tr.top + 0.5 || ir.top >= tr.bottom - 0.5),
    before: { w: pw, h: ph, border: pre.borderTopWidth + " " + pre.borderTopColor, bg: pre.backgroundColor, shadow: pre.boxShadow, centre: [Math.round(cx * 10) / 10, Math.round(cy * 10) / 10] },
    inputCentre: [Math.round((ir.left + ir.width / 2) * 10) / 10, Math.round((ir.top + ir.height / 2) * 10) / 10],
    after: { w: aw, h: ah, scale: q[0], bg: after.backgroundColor, inside: acx - effW / 2 >= boxLeft - 0.6 && acy - effH / 2 >= boxTop - 0.6 && acx + effW / 2 <= boxLeft + pw + 0.6 && acy + effH / 2 <= boxTop + ph + 0.6 },
    outline: getComputedStyle(input).outline,
  };
};

for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(({ key }) => { try { localStorage.removeItem(key); } catch {} }, { key: KEY });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("dialog", async (d) => { errors.push("DIALOG " + d.message()); await d.dismiss(); });
  await page.goto(LIVE, { waitUntil: "load" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  const rows = [];
  for (const sel of ['input[name="repeat"]', 'input[name="chime"]']) {
    const un = await page.evaluate(PROBE, sel);
    await page.locator(sel).check();
    await page.waitForTimeout(150);
    const ch = await page.evaluate(PROBE, sel);
    await page.locator(sel).uncheck();
    await page.waitForTimeout(100);
    rows.push({ sel, un, ch });
    const name = sel.includes("repeat") ? "repeat" : "chime";
    await page.locator("label.switch", { has: page.locator(sel) }).screenshot({ path: `${OUT}/shots/l27-switch-${name}-checked-${label}.png` });
  }
  // focus indicator on the ::before: cropped shot focused vs blurred
  await page.locator('input[name="repeat"]').focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await page.waitForTimeout(120);
  const focusedShot = await page.locator("label.switch", { has: page.locator('input[name="repeat"]') }).screenshot({ path: `${OUT}/shots/l27-switch-focus-${label}.png` });
  const focused = await page.evaluate(PROBE, 'input[name="repeat"]');
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.click(width / 2, 40);
  await page.waitForTimeout(120);
  const blurred = await page.evaluate(PROBE, 'input[name="repeat"]');

  const geom = rows.every((r) => [r.un, r.ch].every((s) => s.input.w >= 44 && s.input.h >= 44 && !s.overlapText
    && s.before.w >= 16 && s.before.w <= 22 && s.before.h >= 16 && s.before.h <= 22
    && Math.abs(s.before.centre[0] - s.inputCentre[0]) <= 2 && Math.abs(s.before.centre[1] - s.inputCentre[1]) <= 2
    && s.after.inside));
  const detail = rows.map((r) => ({
    sel: r.sel,
    un: { box: [r.un.before.w, r.un.before.h], d: [r.un.before.centre[0] - r.un.inputCentre[0], r.un.before.centre[1] - r.un.inputCentre[1]], tick: r.un.after.inside },
    ch: { box: [r.ch.before.w, r.ch.before.h], d: [r.ch.before.centre[0] - r.ch.inputCentre[0], r.ch.before.centre[1] - r.ch.inputCentre[1]], tick: r.ch.after.inside, scale: r.ch.after.scale },
  }));
  check(`L27b per-switch drawn box (unchecked + checked) ${label}`, geom, JSON.stringify(detail));
  const focusOk = blurred.before.shadow === "none" && focused.before.shadow !== "none";
  check(`L27d focus indicator (::before box-shadow) ${label}`, focusOk, JSON.stringify({ focused: focused.before.shadow, blurred: blurred.before.shadow, shot: Boolean(focusedShot) }));
  fs.writeFileSync(`${OUT}/l27-switch-${label}.json`, JSON.stringify({ rows, focused, blurred, errors }, null, 2));
  await ctx.close();
}

// past-time primary label after toggling repeat (both directions)
for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  for (const dir of ["off->on", "on->off"]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    await ctx.addInitScript(({ key }) => { try { localStorage.removeItem(key); } catch {} }, { key: KEY });
    const page = await ctx.newPage();
    await page.goto(`${LIVE}?at=${encodeURIComponent("2026-12-07T09:00:00")}`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    if (dir === "on->off") { await page.locator('input[name="repeat"]').check(); }
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: /Start the runway/ }).click();
    await page.waitForTimeout(200);
    const beforeToggle = await page.evaluate(() => ({
      primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
      repeat: document.querySelector('input[name="repeat"]').checked,
      error: (document.getElementById("time-error") || {}).innerText || null,
    }));
    // toggle the switch while the error is on screen
    if (dir === "off->on") await page.locator('input[name="repeat"]').check();
    else await page.locator('input[name="repeat"]').uncheck();
    await page.waitForTimeout(200);
    const afterToggle = await page.evaluate(() => ({
      primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
      repeat: document.querySelector('input[name="repeat"]').checked,
      error: (document.getElementById("time-error") || {}).innerText || null,
    }));
    // click whatever the primary now says, then read the saved event and the runway line
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => {
      const raw = localStorage.getItem("time-runway/event-v1");
      const card = document.querySelector("[data-card]");
      return {
        state: document.getElementById("app").dataset.state,
        eventLine: (document.querySelector(".event-line") || {}).innerText || null,
        stored: raw ? JSON.parse(raw) : null,
        figure: (document.querySelector("[data-figure]") || {}).innerText || null,
      };
    });
    check(`L26e2 past-time label follows the repeat toggle ${dir} ${label}`, afterToggle.primary === (afterToggle.repeat ? "Use the next weekday" : "Use tomorrow"), JSON.stringify({ beforeToggle, afterToggle, after, mislabel: afterToggle.primary !== (afterToggle.repeat ? "Use the next weekday" : "Use tomorrow") }));
    await page.screenshot({ path: `${OUT}/shots/l26e2-${dir}-${label}.png` });
    fs.writeFileSync(`${OUT}/l26e2-${dir}-${label}.json`, JSON.stringify({ beforeToggle, afterToggle, after }, null, 2));
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(`${OUT}/switch-results.json`, JSON.stringify(results, null, 2));
console.log("done");
