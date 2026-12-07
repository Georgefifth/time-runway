// sprint-01 round 2: re-test the two P2 fixes on the live URL, both viewports, plus the normal
// empty-name / past-time error regression.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r2";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (n, ok, d = "") => { results.push({ name: n, ok: !!ok, detail: d }); console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` — ${d}` : ""}`); };
const browser = await chromium.launch();
const url = (at) => `${LIVE}?at=${encodeURIComponent(at)}`;

async function open({ width, height, at, seed = null }) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(({ key, seed }) => {
    try {
      localStorage.removeItem(key);
      if (seed) localStorage.setItem(key, JSON.stringify(seed));
    } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console:" + m.text()); });
  page.on("dialog", async (d) => { errors.push("DIALOG:" + d.message()); await d.dismiss(); });
  await page.goto(url(at), { waitUntil: "load" });
  await page.waitForTimeout(200);
  return { ctx, page, errors };
}

// everything the two defects are about, read in one go
const FORM_STATE = () => {
  const t = document.getElementById("event-time-input");
  const n = document.getElementById("event-name-input");
  const p = document.querySelector('[data-variant="primary"]');
  const pr = p.getBoundingClientRect();
  const rep = document.querySelector('input[name="repeat"]');
  return {
    state: document.getElementById("app").dataset.state,
    timeError: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
    nameError: document.getElementById("name-error") ? document.getElementById("name-error").innerText : null,
    timeDescribedby: t ? t.getAttribute("aria-describedby") : null,
    nameDescribedby: n ? n.getAttribute("aria-describedby") : null,
    timeInvalid: t ? t.getAttribute("aria-invalid") : null,
    nameInvalid: n ? n.getAttribute("aria-invalid") : null,
    hintPresent: Boolean(document.getElementById("time-hint")),
    timeValue: t ? t.value : null,
    nameValue: n ? n.value : null,
    primary: { text: p.innerText.trim(), action: p.dataset.action, top: Math.round(pr.top), bottom: Math.round(pr.bottom) },
    repeat: rep ? rep.checked : null,
    focus: document.activeElement ? (document.activeElement.id || document.activeElement.name || document.activeElement.tagName) : null,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    innerH: innerHeight,
  };
};

const saved = (o = {}) => ({ name: "Project Sync", time: "18:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: 1796630000000, ...o });

for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  // ---------------------------------------------------------- scenario 1: past-time error + switch toggle + re-submit
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(200);
    const A = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/s1-${label}-a-past-error.png` });

    await page.locator('input[name="repeat"]').check();
    await page.waitForTimeout(250);
    const B = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/s1-${label}-b-after-toggle.png` });

    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const C = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/s1-${label}-c-resubmit.png` });

    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(300);
    const D = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      figure: document.querySelector("[data-figure]") ? document.querySelector("[data-figure]").innerText : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));

    const aOk = A.timeError === "08:55 has already passed today." && A.primary.text === "Use tomorrow" && A.timeDescribedby === "time-error time-hint" && A.timeInvalid === "true";
    const bOk = B.timeError === null && B.timeDescribedby === "time-hint" && B.timeInvalid === null && B.hintPresent && B.primary.text === "Start the runway" && B.primary.action === "submit" && B.repeat === true && B.nameValue === "Project Sync" && B.timeValue === "08:55";
    const cOk = C.timeError === "08:55 has already passed today." && C.primary.text === "Use the next weekday" && C.timeDescribedby === "time-error time-hint" && C.timeInvalid === "true" && C.repeat === true;
    const dOk = D.state === "runway" && D.eventLine === "Project Sync · Tomorrow · 08:55" && D.stored && D.stored.repeatWeekdays === true && D.stored.date === "2026-12-08";
    check(`R2-1a past error state ${label}`, aOk, JSON.stringify({ error: A.timeError, primary: A.primary, describedby: A.timeDescribedby, invalid: A.timeInvalid }));
    check(`R2-1b toggle clears message+aria+label together ${label}`, bOk, JSON.stringify({ error: B.timeError, describedby: B.timeDescribedby, invalid: B.timeInvalid, primary: B.primary, repeat: B.repeat, name: B.nameValue, time: B.timeValue, hint: B.hintPresent, focus: B.focus }));
    check(`R2-1c re-submit names the next weekday ${label}`, cOk, JSON.stringify({ error: C.timeError, primary: C.primary, describedby: C.timeDescribedby, invalid: C.timeInvalid }));
    check(`R2-1d use the next weekday saves it ${label}`, dOk, JSON.stringify(D));
    check(`R2-1e form rows stay in the fold ${label}`, B.primary.top >= 0 && B.primary.bottom <= B.innerH && C.primary.bottom <= C.innerH, JSON.stringify({ b: B.primary, c: C.primary, innerH: B.innerH }));
    fs.writeFileSync(`${OUT}/s1-${label}.json`, JSON.stringify({ A, B, C, D, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- scenario 1 reverse: repeat on first, then off
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.locator('input[name="repeat"]').check();
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(200);
    const A = await page.evaluate(FORM_STATE);
    await page.locator('input[name="repeat"]').uncheck();
    await page.waitForTimeout(250);
    const B = await page.evaluate(FORM_STATE);
    await page.screenshot({ path: `${OUT}/shots/s1r-${label}-after-uncheck.png` });
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(250);
    const C = await page.evaluate(FORM_STATE);
    const ok = A.timeError === "08:55 has already passed today." && A.primary.text === "Use the next weekday"
      && B.timeError === null && B.primary.text === "Start the runway" && B.primary.action === "submit" && B.timeDescribedby === "time-hint" && B.timeInvalid === null
      && C.timeError === "08:55 has already passed today." && C.primary.text === "Use tomorrow";
    check(`R2-1f reverse direction (repeat on -> off) ${label}`, ok, JSON.stringify({ A: { e: A.timeError, p: A.primary }, B: { e: B.timeError, p: B.primary, db: B.timeDescribedby, inv: B.timeInvalid }, C: { e: C.timeError, p: C.primary }, errors }));
    fs.writeFileSync(`${OUT}/s1r-${label}.json`, JSON.stringify({ A, B, C, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- scenario 2: pinned day dropped when the time is edited
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-11T19:10:00", seed: saved() });
    const before = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
    await page.getByRole("button", { name: "Choose another time" }).click();
    await page.waitForTimeout(200);
    const form = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, name: document.getElementById("event-name-input").value, time: document.getElementById("event-time-input").value }));
    await page.getByLabel("Time it starts").fill("20:00");
    await page.waitForTimeout(120);
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      figure: document.querySelector("[data-figure]") ? document.querySelector("[data-figure]").innerText : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    const ok = before.state === "passed" && form.time === "18:00" && after.state === "runway"
      && after.eventLine === "Project Sync · 20:00" && after.figure === "50 min"
      && after.stored && after.stored.time === "20:00" && after.stored.date === undefined;
    check(`R2-2a edited time resolves from now, not the pinned day ${label}`, ok, JSON.stringify({ before, form, after, errors }));
    await page.screenshot({ path: `${OUT}/shots/s2-${label}-today-2000.png` });
    fs.writeFileSync(`${OUT}/s2-${label}.json`, JSON.stringify({ before, form, after, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- scenario 2b: no edit keeps the pinned day
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-11T19:10:00", seed: saved() });
    await page.getByRole("button", { name: "Choose another time" }).click();
    await page.waitForTimeout(200);
    await page.locator('[data-variant="primary"]').click(); // no edit at all
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    const ok = after.state === "runway" && after.eventLine === "Project Sync · Tomorrow · 18:00" && after.stored && after.stored.date === "2026-12-12";
    check(`R2-2b unchanged time keeps the pinned day ${label}`, ok, JSON.stringify({ after, errors }));
    fs.writeFileSync(`${OUT}/s2b-${label}.json`, JSON.stringify({ after, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- scenario 2c: "Set the next event" from Now, then edit the time
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T14:40:00", seed: saved({ time: "14:30" }) });
    const before = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
    await page.getByRole("button", { name: "Set the next event" }).click();
    await page.waitForTimeout(200);
    const form = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, time: document.getElementById("event-time-input").value }));
    await page.getByLabel("Time it starts").fill("16:00");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      figure: document.querySelector("[data-figure]") ? document.querySelector("[data-figure]").innerText : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    const ok = before.state === "now" && form.time === "14:30" && after.state === "runway" && after.eventLine === "Project Sync · 16:00" && after.figure === "1 h 20 min";
    check(`R2-2c Set the next event + edited time = today ${label}`, ok, JSON.stringify({ before, form, after, errors }));
    fs.writeFileSync(`${OUT}/s2c-${label}.json`, JSON.stringify({ before, form, after, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- regression: empty-name error then continue typing
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(200);
    const empty = await page.evaluate(FORM_STATE);
    // type the name with real keystrokes after the error is showing (does the re-render eat input?)
    await page.getByLabel("Event name").click();
    await page.keyboard.type("Project sync", { delay: 30 });
    await page.waitForTimeout(150);
    const typed = await page.evaluate(FORM_STATE);
    await page.getByLabel("Time it starts").fill("09:15");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const savedOk = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    const ok = empty.nameError === "Give your event a name." && empty.nameInvalid === "true" && empty.nameDescribedby === "name-error" && empty.focus === "event-name-input" && empty.stored === null
      && typed.nameValue === "Project sync" && typed.nameError === null && typed.nameInvalid === null && typed.timeDescribedby === "time-hint"
      && savedOk.state === "runway" && savedOk.eventLine === "Project sync · 09:15" && savedOk.stored && savedOk.stored.name === "Project sync";
    check(`R2-3 empty-name error + typing through the re-render ${label}`, ok, JSON.stringify({ empty: { e: empty.nameError, inv: empty.nameInvalid, db: empty.nameDescribedby, focus: empty.focus }, typed: { name: typed.nameValue, e: typed.nameError, inv: typed.nameInvalid, db: typed.timeDescribedby }, savedOk, errors }));
    await page.screenshot({ path: `${OUT}/shots/r3-${label}-after-empty-name.png` });
    fs.writeFileSync(`${OUT}/r3-${label}.json`, JSON.stringify({ empty, typed, savedOk, errors }, null, 2));
    await ctx.close();
  }

  // ---------------------------------------------------------- probe: multi-keystroke edit of the time field while the past error shows
  {
    const { ctx, page, errors } = await open({ width, height, at: "2026-12-07T09:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(150);
    await page.getByLabel("Event name").fill("Project Sync");
    await page.getByLabel("Time it starts").fill("08:55");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(200);
    const beforeEdit = await page.evaluate(FORM_STATE);
    await page.getByLabel("Time it starts").click();
    const steps = [];
    for (const k of ["0", "9", "1", "5"]) {
      await page.keyboard.type(k);
      await page.waitForTimeout(90);
      steps.push(await page.evaluate(() => ({
        value: document.getElementById("event-time-input").value,
        error: Boolean(document.getElementById("time-error")),
        focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null,
      })));
    }
    await page.waitForTimeout(150);
    const afterEdit = await page.evaluate(FORM_STATE);
    await page.locator('[data-variant="primary"]').click();
    await page.waitForTimeout(300);
    const submitted = await page.evaluate(() => ({
      state: document.getElementById("app").dataset.state,
      eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
      timeError: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
      primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
      stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    }));
    fs.writeFileSync(`${OUT}/probe-time-typing-${label}.json`, JSON.stringify({ beforeEdit, steps, afterEdit, submitted, errors }, null, 2));
    console.log(`PROBE time typing ${label}:`, JSON.stringify({ steps, fieldValue: afterEdit.timeValue, submitted: { state: submitted.state, eventLine: submitted.eventLine, err: submitted.timeError, primary: submitted.primary } }));
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
console.log(failed.map((f) => "FAIL " + f.name + " :: " + f.detail).join("\n"));
