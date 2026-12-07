// sprint-01 round 3: stranger task + representative product-use case on commit fc0b368, both viewports.
// Task (design/ux-contract.md 68): a project sync at 14:30 today with a warning ten minutes before it.
// ?at=13:50 makes 14:30 ahead of the clock, and ?at=14:20:05 shows the arrival (a reload stands in for the
// 12-minute wait; the live tick itself is measured in evaluation/sprint-01-round-1.md, line 37).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r3";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const browser = await chromium.launch();
const out = {};
const url = (at) => `${LIVE}?at=${encodeURIComponent(at)}`;

for (const [label, width, height, keyboardOnly] of [["1366x625", 1366, 625, false], ["390x760", 390, 760, true]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    try {
      if (!sessionStorage.getItem("__s1r3__")) { localStorage.removeItem("time-runway/event-v1"); sessionStorage.setItem("__s1r3__", "1"); }
    } catch {}
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console:" + m.text()); });
  const t0 = Date.now();
  const steps = [];
  const step = (name, detail = "") => { const r = { t: Number(((Date.now() - t0) / 1000).toFixed(1)), name, detail }; steps.push(r); console.log(`[${label} ${r.t}s] ${name} ${detail}`); };
  const active = () => page.evaluate(() => { const el = document.activeElement; return el ? `${el.tagName} ${(el.innerText || el.value || el.id || "").trim().slice(0, 40)}` : ""; });

  await page.goto(url("2026-12-07T13:50:00"), { waitUntil: "load" });
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-01-landing.png` });
  step("landing", await page.evaluate(() => document.body.innerText.replace(/\n+/g, " | ").slice(0, 260)));
  await page.waitForTimeout(5000);
  step("5 s look");

  if (keyboardOnly) {
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Tab"); step(`tab`, await active()); }
    await page.keyboard.press("Enter"); // "Use my own event" is the 2nd stop; Enter on it
  } else {
    await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
    await page.waitForTimeout(250);
    step("preview", await page.evaluate(() => document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ")));
    await page.getByRole("button", { name: "Back to the runway" }).click();
    await page.waitForTimeout(150);
    step("back");
    await page.getByRole("button", { name: "Use my own event" }).click();
  }
  await page.waitForTimeout(250);
  const formOpen = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, focus: document.activeElement.id }));
  step("form", JSON.stringify(formOpen));
  if (formOpen.state !== "form") {
    // keyboard-only path landed somewhere else: navigate by Tab to the form link
    for (let i = 0; i < 8; i++) { await page.keyboard.press("Tab"); if ((await active()).includes("Use my own event")) break; }
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);
    step("form via tabs", await page.evaluate(() => document.getElementById("app").dataset.state));
  }

  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-02-form.png` });
  if (keyboardOnly) {
    await page.keyboard.type("Project sync");
    await page.keyboard.press("Tab");
    await page.keyboard.type("09:15".replace("09:15", "14:30"));
  } else {
    await page.getByLabel("Event name").click();
    await page.keyboard.type("Project sync");
    await page.getByLabel("Time it starts").click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type("14:30");
  }
  step("typed", JSON.stringify(await page.evaluate(() => ({ name: document.getElementById("event-name-input").value, time: document.getElementById("event-time-input").value }))));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-03-filled.png` });
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(250);
  const runway = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  step("runway", JSON.stringify({ state: runway.state, card: runway.card.slice(0, 120), stored: runway.stored }));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-04-runway.png` });

  // the warning arrives (same saved event, clock at the lead instant)
  await page.goto(url("2026-12-07T14:20:05"), { waitUntil: "load" });
  await page.waitForTimeout(350);
  const cue = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    sentence: document.getElementById("cue-sentence") ? document.getElementById("cue-sentence").textContent : null,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    primary: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
  }));
  step("warning arrived", JSON.stringify(cue));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-05-cue.png` });
  await page.getByRole("button", { name: "I've switched" }).click();
  await page.waitForTimeout(250);
  const ack = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    primary: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
  }));
  step("acknowledged", JSON.stringify(ack));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-06-switched.png` });

  out[label] = { keyboardOnly, steps, formOpen, runway, cue, ack, errors };
  await ctx.close();
}

// does the test clock leak into what a visitor sees?
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(url("2026-12-07T13:50:00"), { waitUntil: "load" });
  out.clockLeak = await page.evaluate(() => ({ body: document.body.innerText.includes("?at"), html: document.documentElement.outerHTML.includes("at=") }));
  await ctx.close();
}

fs.writeFileSync(`${OUT}/stranger-product-use.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ clockLeak: out.clockLeak }, null, 1));
await browser.close();
