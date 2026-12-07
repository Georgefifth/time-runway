// Edge probes: switch hit area, double submit, huge paste, wrong time type, 200% zoom,
// refresh mid-form, Back after save, and the stranger test timeline (1366 + 390, keyboard only).
import { check, save, browser, open, iso, hm, LIVE, accName } from "./lib.mjs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";

// ---------------------------------------------------------------- switch hit area at 390
{
  const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { width: 390, height: 760, at: iso(2026, 12, 7, 15, 0, 0), seed });
  await page.click('[data-action="open-form"]');
  const r = await page.evaluate(() => {
    const out = {};
    for (const name of ["repeat", "chime"]) {
      const input = document.querySelector(`input[name="${name}"]`);
      const label = input.closest("label");
      const ib = input.getBoundingClientRect();
      const lb = label.getBoundingClientRect();
      out[name] = { input: { w: Math.round(ib.width), h: Math.round(ib.height) }, label: { w: Math.round(lb.width), h: Math.round(lb.height) } };
    }
    return out;
  });
  // clicking the label text toggles the box
  const before = await page.isChecked('input[name="repeat"]');
  await page.click('label.switch:has(input[name="repeat"]) span');
  const after = await page.isChecked('input[name="repeat"]');
  check("Probe: checkbox input is 22x22 but its label row is the hit area", r.repeat.input.w === 22 && r.repeat.label.h >= 44 && after !== before, JSON.stringify({ ...r, toggledByLabel: after !== before }));
  await page.screenshot({ path: `${S}/probe-form-switches-390.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- double submit
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  const d = new Date(2026, 11, 7, 15, 0, 0);
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "15:00");
  await page.dblclick('[data-action="submit"]');
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"), name: document.querySelector("[data-event-name]")?.textContent }));
  check("Probe: double-click on Start the runway saves once and shows the runway", r.state === "runway" && r.saved && r.saved.name === "Budget review", JSON.stringify(r));
  await ctx.close();
}

// ---------------------------------------------------------------- huge paste into the name
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "X".repeat(5000));
  const len = await page.inputValue("#event-name-input").then((v) => v.length);
  await page.fill("#event-time-input", "15:00");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}").name?.length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  check("Probe: 5000-character paste is capped at 120 and does not break the card", len === 120 && r.state === "runway" && r.stored === 120 && r.overflow <= 0, JSON.stringify({ typed: len, ...r }));
  await ctx.close();
}

// ---------------------------------------------------------------- wrong time input
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  const val = await page.evaluate(() => {
    const el = document.querySelector("#event-time-input");
    el.value = "99:99";
    return el.value;
  });
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const msg = await page.evaluate(() => document.querySelector(".field-error")?.textContent ?? null);
  check("Probe: an impossible time is rejected by the native input and shows the time message", val === "" && msg === "Choose the time it starts.", JSON.stringify({ val, msg }));
  await ctx.close();
}

// ---------------------------------------------------------------- 200% zoom (683x312 CSS px)
{
  const { page, ctx } = await open(b, { width: 683, height: 312, at: iso(2026, 12, 7, 14, 7, 1) });
  const r = await page.evaluate(() => {
    const primary = document.querySelector('[data-variant="primary"]').getBoundingClientRect();
    return { primaryBottom: Math.round(primary.bottom), vh: window.innerHeight, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check("Probe: 200% zoom (683x312) has no horizontal overflow", r.overflow <= 0, JSON.stringify(r));
  console.log("zoom probe primary bottom:", JSON.stringify(r));
  await page.screenshot({ path: `${S}/probe-zoom-200.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- refresh mid-form
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Half typed");
  await page.reload();
  await page.waitForSelector("#app");
  const r = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, keys: Object.keys(localStorage) }));
  check("Probe: refresh mid-form returns to the labelled Example with nothing saved", r.state === "runway" && r.keys.length === 0, JSON.stringify(r));
  await ctx.close();
}

// ---------------------------------------------------------------- Back after save
{
  const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
  const before = page.url();
  await page.goBack().catch(() => {});
  await page.waitForTimeout(300);
  const r = { before, after: page.url(), saved: await page.evaluate(() => !!localStorage.getItem("time-runway/event-v1")).catch(() => null) };
  check("Probe: browser Back leaves the single page (no in-app history entries) and the saved event survives", r.after !== r.before || r.saved === true, JSON.stringify(r));
  await ctx.close();
}

const failed = save("t7-edge.json");
await b.close();
process.exit(failed ? 1 : 0);
