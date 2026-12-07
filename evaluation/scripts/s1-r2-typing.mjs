// Characterise the two typing paths that the fix's re-render touches:
// (a) typing a name after the empty-name error, (b) editing the time after the past-time error.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r2";
const KEY = "time-runway/event-v1";
const browser = await chromium.launch();
const out = {};

async function open(at) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(({ key }) => { try { localStorage.removeItem(key); } catch {} }, { key: KEY });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${LIVE}?at=${encodeURIComponent(at)}`, { waitUntil: "load" });
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(150);
  return { ctx, page, errors };
}

// (a) name typed after the empty-name error, one key at a time, reading value + caret
{
  const { ctx, page, errors } = await open("2026-12-07T09:00:00");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(150);
  const before = await page.evaluate(() => ({ value: document.getElementById("event-name-input").value, error: document.getElementById("name-error").innerText }));
  await page.getByLabel("Event name").click();
  const steps = [];
  for (const ch of "Project sync") {
    await page.keyboard.type(ch);
    await page.waitForTimeout(60);
    steps.push(await page.evaluate(() => ({
      value: document.getElementById("event-name-input").value,
      caret: document.getElementById("event-name-input").selectionStart,
      error: Boolean(document.getElementById("name-error")),
    })));
  }
  await page.screenshot({ path: `${OUT}/shots/typing-name-after-error.png` });
  await page.getByLabel("Time it starts").fill("09:15");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(250);
  const saved = await page.evaluate(() => ({
    eventLine: document.querySelector(".event-line").innerText.replace(/\n+/g, " "),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  out.nameTyping = { before, steps, saved, errors };
  fs.writeFileSync(`${OUT}/probe-name-typing.json`, JSON.stringify(out.nameTyping, null, 2));
  console.log("NAME TYPING", JSON.stringify({ values: steps.map((s) => s.value), carets: steps.map((s) => s.caret), saved }));
  await ctx.close();
}

// (b) time edited after the past-time error, three realistic ways
for (const [mode, act] of [
  ["click+selectall+type", async (page) => { await page.getByLabel("Time it starts").click(); await page.keyboard.press("Control+a"); await page.keyboard.type("0915"); }],
  ["click+type", async (page) => { await page.getByLabel("Time it starts").click(); await page.keyboard.type("1015"); }],
  ["arrow-up", async (page) => { await page.getByLabel("Time it starts").click(); await page.keyboard.press("ArrowUp"); }],
]) {
  const { ctx, page, errors } = await open("2026-12-07T09:00:00");
  await page.getByLabel("Event name").fill("Project Sync");
  await page.getByLabel("Time it starts").fill("08:55");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(150);
  const before = await page.evaluate(() => ({ value: document.getElementById("event-time-input").value, error: document.getElementById("time-error").innerText, describedby: document.getElementById("event-time-input").getAttribute("aria-describedby") }));
  await act(page);
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => ({
    value: document.getElementById("event-time-input").value,
    error: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
    describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
    invalid: document.getElementById("event-time-input").getAttribute("aria-invalid"),
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
    focus: document.activeElement ? document.activeElement.id : null,
  }));
  await page.locator('[data-variant="primary"]').click();
  await page.waitForTimeout(250);
  const submitted = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    eventLine: document.querySelector(".event-line") ? document.querySelector(".event-line").innerText.replace(/\n+/g, " ") : null,
    timeError: document.getElementById("time-error") ? document.getElementById("time-error").innerText : null,
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
    visibleValue: document.getElementById("event-time-input") ? document.getElementById("event-time-input").value : null,
  }));
  out[`time-${mode}`] = { before, after, submitted, errors };
  fs.writeFileSync(`${OUT}/probe-time-${mode.replace(/\W+/g, "-")}.json`, JSON.stringify({ before, after, submitted, errors }, null, 2));
  console.log("TIME", mode, JSON.stringify({ before: before.value, after, submitted }));
  await ctx.close();
}

await browser.close();
fs.writeFileSync(`${OUT}/probe-typing.json`, JSON.stringify(out, null, 2));
