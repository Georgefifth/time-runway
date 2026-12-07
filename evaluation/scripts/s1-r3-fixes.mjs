// sprint-01 round 3: verify the in-place error clearing (caret preserved) and the pinned-day fix,
// both viewports, plus the round-1 P2 behaviours and one happy path.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (n, ok, d = "") => { results.push({ name: n, ok: !!ok, detail: d }); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`); };
const browser = await chromium.launch();
const url = (at) => `${LIVE}?at=${encodeURIComponent(at)}`;
const saved = (o = {}) => ({ name: "Project Sync", time: "18:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: 1796630000000, ...o });

async function open({ width, height, at, seed = null }) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(({ key, seed }) => {
    try { localStorage.removeItem(key); if (seed) localStorage.setItem(key, JSON.stringify(seed)); } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console:" + m.text()); });
  page.on("dialog", async (d) => { errors.push("DIALOG:" + d.message()); await d.dismiss(); });
  await page.goto(url(at), { waitUntil: "load" });
  await page.waitForTimeout(180);
  return { ctx, page, errors };
}

const FORM_STATE = () => {
  const t = document.getElementById("event-time-input");
  const n = document.getElementById("event-name-input");
  const p = document.querySelector('[data-variant="primary"]');
  const pr = p.getBoundingClientRect();
  return {
    state: document.getElementById("app").dataset.state,
    timeError: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
    nameError: document.getElementById("name-error") ? document.getElementById("name-error").innerText : null,
    nameValue: n ? n.value : null,
    nameCaret: n ? n.selectionStart : null,
    nameInvalid: n ? n.getAttribute("aria-invalid") : null,
    nameDescribedby: n ? n.getAttribute("aria-describedby") : null,
    timeValue: t ? t.value : null,
    timeInvalid: t ? t.getAttribute("aria-invalid") : null,
    timeDescribedby: t ? t.getAttribute("aria-describedby") : null,
    hintPresent: Boolean(document.getElementById("time-hint")),
    primary: { text: p.innerText.trim(), action: p.dataset.action, top: Math.round(pr.top), bottom: Math.round(pr.bottom) },
    repeat: document.querySelector('input[name="repeat"]') ? document.querySelector('input[name="repeat"]').checked : null,
    focus: document.activeElement ? (document.activeElement.id || document.activeElement.name || document.activeElement.tagName) : null,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    innerH: innerHeight,
  };
};
const ROW = () => ({
  state: document.getElementById("app").dataset.state,
  eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
  figure: document.querySelector("[data-figure]") ? document.querySelector("[data-figure]").innerText : null,
  stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
});

async function typeTrace(page, selector, text) {
  const out = [];
  for (const ch of text) {
    await page.keyboard.type(ch);
    await page.waitForTimeout(35);
    out.push(await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return { value: el.value, caret: el.selectionStart };
    }, selector));
  }
  return out;
}

for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  // ---------------------------------------------------------------- 1a: name typing after the empty-name error
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(180);
    const empty = await page.evaluate(FORM_STATE);
    await page.getByLabel("Event name").click();
    const trace = await typeTrace(page, "#event-name-input", "Project sync");
    const typed = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/1a-${label}-typed-name.png` });
    await page.getByLabel("Time it starts").fill("09:15");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(250);
    const run = await page.evaluate(ROW);
    const ok = empty.nameError === "Give your event a name." && empty.focus === "event-name-input"
      && typed.nameValue === "Project sync" && typed.nameCaret === 12
      && typed.nameError === null && typed.nameInvalid === null && typed.nameDescribedby === null
      && typed.timeDescribedby === "time-hint" && typed.primary.action === "submit"
      && run.state === "runway" && run.eventLine === "Project sync · 09:15" && run.stored && run.stored.name === "Project sync";
    check(`R3-1a name typed after empty-name error ${label}`, ok, JSON.stringify({ values: trace.map((x) => x.value).join("|"), finalValue: typed.nameValue, caret: typed.nameCaret, nameErr: typed.nameError, nameInvalid: typed.nameInvalid, nameDb: typed.nameDescribedby, timeDb: typed.timeDescribedby, run, errors }));
    fs.writeFileSync(`${OUT}/1a-${label}.json`, JSON.stringify({ empty, trace, typed, run, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------------- 1b: name typing after the past-time error
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(180);
    const past = await page.evaluate(FORM_STATE);
    await page.getByLabel("Event name").click();
    await page.keyboard.press("Control+a");
    const trace = await typeTrace(page, "#event-name-input", "Standup room 4");
    const typed = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/1b-${label}-typed-name.png` });
    // The time is still 08:55, so submitting now must show the past-time error again, with the
    // typed name preserved; "Use tomorrow" then saves that name.
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(250);
    const again = await page.evaluate(FORM_STATE);
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const run = await page.evaluate(ROW);
    const ok = past.timeError === "08:55 has already passed today."
      && typed.nameValue === "Standup room 4" && typed.nameCaret === 14
      && typed.timeError === null && typed.timeInvalid === null && typed.timeDescribedby === "time-hint"
      && typed.primary.text === "Start the runway" && typed.primary.action === "submit"
      && again.state === "form" && again.timeError === "08:55 has already passed today." && again.nameValue === "Standup room 4" && again.primary.text === "Use tomorrow"
      && run.state === "runway" && run.eventLine === "Standup room 4 · Tomorrow · 08:55" && run.stored && run.stored.name === "Standup room 4";
    check(`R3-1b name typed after past-time error ${label}`, ok, JSON.stringify({ finalValue: typed.nameValue, caret: typed.nameCaret, trace: trace.map((x) => x.value).join("|"), timeErr: typed.timeError, timeInvalid: typed.timeInvalid, timeDb: typed.timeDescribedby, primary: typed.primary, again: { e: again.timeError, name: again.nameValue, primary: again.primary }, run, errors }));
    fs.writeFileSync(`${OUT}/1b-${label}.json`, JSON.stringify({ past, trace, typed, again, run, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------------- 2: time edited after the past-time error
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(180);
    const past = await page.evaluate(FORM_STATE);
    await page.getByLabel("Time it starts").click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type("0915");
    await page.waitForTimeout(200);
    const edited = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/2-${label}-time-0915.png` });
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const run = await page.evaluate(ROW);
    const ok = past.timeError === "08:55 has already passed today."
      && edited.timeValue === "09:15" && edited.timeError === null && edited.timeInvalid === null && edited.timeDescribedby === "time-hint"
      && edited.primary.text === "Start the runway" && edited.primary.action === "submit"
      && run.state === "runway" && run.eventLine === "Project Sync · 09:15" && run.stored && run.stored.time === "09:15" && run.stored.date === undefined;
    check(`R3-2a time edit 0915 after past error ${label}`, ok, JSON.stringify({ edited: { value: edited.timeValue, err: edited.timeError, invalid: edited.timeInvalid, db: edited.timeDescribedby, primary: edited.primary }, run, errors }));
    fs.writeFileSync(`${OUT}/2a-${label}.json`, JSON.stringify({ past, edited, run, errors }, null, 2));
    await ctx.close();
  }
  {
    // 2b: typing 1015 without select-all — the field and the saved value must agree
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(180);
    await page.getByLabel("Time it starts").click();
    await page.keyboard.type("1015");
    await page.waitForTimeout(200);
    const edited = await page.evaluate(FORM_STATE);
    const visible = edited.timeValue;
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      timeError: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    const savedTime = after.stored ? after.stored.time : null;
    const agrees = savedTime === visible;
    const ok = visible === "10:15" && agrees && after.state === "runway" && after.eventLine === "Project Sync · 10:15";
    check(`R3-2b typed 1015: field and saved value agree ${label}`, ok, JSON.stringify({ visible, after, errors }));
    fs.writeFileSync(`${OUT}/2b-${label}.json`, JSON.stringify({ edited, after, visible, agrees, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------------- 3a: repeat toggle during the past-time error
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(180);
    const A = await page.evaluate(FORM_STATE);
    await page.locator('input[name="repeat"]').check();
    await page.waitForTimeout(200);
    const B = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/3a-${label}-after-toggle.png` });
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(200);
    const C = await page.evaluate(FORM_STATE);
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const D = await page.evaluate(ROW);
    const ok = A.timeError === "08:55 has already passed today." && A.primary.text === "Use tomorrow"
      && B.timeError === null && B.timeInvalid === null && B.timeDescribedby === "time-hint" && B.primary.text === "Start the runway" && B.primary.action === "submit" && B.repeat === true
      && C.timeError === "08:55 has already passed today." && C.primary.text === "Use the next weekday"
      && D.state === "runway" && D.eventLine === "Project Sync · Tomorrow · 08:55" && D.stored && D.stored.repeatWeekdays === true && D.stored.date === "2026-12-08";
    check(`R3-3a repeat toggle during past error + re-submit ${label}`, ok, JSON.stringify({ A: { e: A.timeError, p: A.primary }, B: { e: B.timeError, inv: B.timeInvalid, db: B.timeDescribedby, p: B.primary, repeat: B.repeat }, C: { e: C.timeError, p: C.primary }, D, errors }));
    fs.writeFileSync(`${OUT}/3a-${label}.json`, JSON.stringify({ A, B, C, D, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------------- 3b: Friday "Choose another time" -> 20:00
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-11T19:10:00", seed: saved() });
    const before = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
    await page.getByRole("button", { name: "Choose another time" }).click();
    await page.waitForTimeout(180);
    const form = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, name: document.getElementById("event-name-input").value, time: document.getElementById("event-time-input").value }));
    await page.getByLabel("Time it starts").fill("20:00");
    await page.waitForTimeout(120);
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(250);
    const after = await page.evaluate(ROW);
    await page.screenshot({ path: `${OUT}/shots/3b-${label}-today-2000.png` });
    const ok = before.state === "passed" && form.time === "18:00" && after.state === "runway"
      && after.eventLine === "Project Sync · 20:00" && after.figure === "50 min" && after.stored && after.stored.time === "20:00" && after.stored.date === undefined;
    check(`R3-3b Choose another time + 20:00 saves today ${label}`, ok, JSON.stringify({ before, form, after, errors }));
    fs.writeFileSync(`${OUT}/3b-${label}.json`, JSON.stringify({ before, form, after, errors }, null, 2));
    await ctx.close();
  }
  {
    // 3c: unchanged submit still keeps the pinned day
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-11T19:10:00", seed: saved() });
    await page.getByRole("button", { name: "Choose another time" }).click();
    await page.waitForTimeout(180);
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const after = await page.evaluate(ROW);
    const ok = after.state === "runway" && after.eventLine === "Project Sync · Tomorrow · 18:00" && after.stored && after.stored.date === "2026-12-12";
    check(`R3-3c unchanged prefill keeps the pinned day ${label}`, ok, JSON.stringify({ after, errors }));
    fs.writeFileSync(`${OUT}/3c-${label}.json`, JSON.stringify({ after, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------------- 4: happy path from a clean profile
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    const t0 = Date.now();
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.getByLabel("Event name").fill("Project sync");
    await page.getByLabel("Time it starts").fill("09:15");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(250);
    const run = await page.evaluate(ROW);
    const state = await page.evaluate(() => ({
      badge: document.querySelector(".badge").innerText,
      primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
      flag: document.querySelector("[data-lead-flag]").innerText.trim(),
      note: document.querySelector(".card-note").innerText.replace(/\n+/g, " "),
    }));
    const ms = Date.now() - t0;
    const ok = run.state === "runway" && run.eventLine === "Project sync · 09:15" && run.figure === "15 min"
      && run.stored && run.stored.name === "Project sync" && run.stored.time === "09:15" && run.stored.leadMinutes === 10
      && state.badge === "Your event" && state.primary === "Preview the 10-minute cue" && state.flag === "10 min" && state.note.startsWith("Saved in this browser only.");
    check(`R3-4 happy path ${label}`, ok, JSON.stringify({ run, state, ms, errors }));
    await page.screenshot({ path: `${OUT}/shots/4-${label}-happy-runway.png` });
    fs.writeFileSync(`${OUT}/4-${label}.json`, JSON.stringify({ run, state, ms, errors }, null, 2));
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
console.log(failed.map((f) => "FAIL " + f.name + " :: " + f.detail).join("\n"));
