// sprint-01 stranger walk. 1366x625 mouse-first, then 390x760 keyboard only.
// Task (design/ux-contract.md 68): "You have a project sync at 14:30 today and you want a warning ten
// minutes before it. Set that up, then check what the page shows when the warning arrives."
// ?at=13:50 makes "14:30 today" ahead of the visitor's clock, as the task assumes.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const AT = "2026-12-07T13:50:00";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const browser = await chromium.launch();
const log = {};

for (const [label, width, height, mode] of [["1366x625", 1366, 625, "mouse"], ["390x760", 390, 760, "keyboard"]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    try {
      if (!sessionStorage.getItem("__s1_clear__")) { localStorage.removeItem("time-runway/event-v1"); sessionStorage.setItem("__s1_clear__", "1"); }
    } catch {}
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const t0 = Date.now();
  const steps = [];
  const step = (name, detail = "") => {
    const rec = { t: Number(((Date.now() - t0) / 1000).toFixed(1)), name, detail };
    steps.push(rec);
    console.log(`[${label} ${rec.t}s] ${name} ${detail ? "— " + detail : ""}`);
  };
  await page.goto(`${LIVE}?at=${encodeURIComponent(AT)}`, { waitUntil: "load" });
  await page.waitForTimeout(80);
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-01-landing.png` });
  step("landing", await page.evaluate(() => document.body.innerText.replace(/\n+/g, " | ").slice(0, 320)));
  await page.waitForTimeout(5000);
  step("5 s look", "screenshot stranger-" + label + "-01-landing.png");

  const active = () => page.evaluate(() => {
    const el = document.activeElement;
    return el ? `${el.tagName}[${el.type || ""}] ${(el.innerText || el.value || el.getAttribute("aria-label") || "").trim().slice(0, 40)}` : "";
  });

  if (mode === "mouse") {
    // a cold visitor clicks the obvious primary first
    await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/shots/stranger-${label}-02-preview.png` });
    step("preview cue", await page.evaluate(() => document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ")));
    await page.getByRole("button", { name: "Back to the runway" }).click();
    await page.waitForTimeout(200);
    step("back", await page.evaluate(() => document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ")));
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.waitForTimeout(200);
    step("form", JSON.stringify(await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, focus: document.activeElement.id }))));
  } else {
    // keyboard only from the top
    let tabs = 0;
    let reached = "";
    for (let i = 0; i < 8 && !reached; i++) {
      await page.keyboard.press("Tab");
      tabs++;
      const a = await active();
      step(`tab ${tabs}`, a);
      if (a.includes("Use my own event")) reached = "Use my own event";
    }
    step("reached form link", reached);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(200);
    step("form open", await active());
  }
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-03-form.png` });
  const formGeom = await page.evaluate(() => {
    const els = [...document.querySelectorAll("input, button, .chip")].map((el) => {
      const r = el.getBoundingClientRect();
      return { label: (el.innerText || el.id || el.type || "").trim().slice(0, 34), top: Math.round(r.top), bottom: Math.round(r.bottom), inFold: r.top >= 0 && r.bottom <= innerHeight };
    });
    return { els, innerH: innerHeight, hint: (document.getElementById("time-hint") || {}).innerText || null };
  });
  step("form geometry", JSON.stringify(formGeom.els.map((e) => `${e.label}:${e.top}-${e.bottom}${e.inFold ? "" : " OUT"}`)));

  // enter the event: name, time (10 min is the default lead)
  if (mode === "mouse") {
    await page.getByLabel("Event name").click();
    await page.keyboard.type("Project sync");
    await page.getByLabel("Time it starts").click();
    await page.keyboard.type("14:30");
  } else {
    await page.keyboard.type("Project sync");
    await page.keyboard.press("Tab");
    step("after tab", await active());
    await page.keyboard.type("14:30");
  }
  step("typed", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("input")].map((i) => `${i.id}=${i.value}`))));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-04-filled.png` });
  if (mode === "keyboard") {
    let f = "";
    for (let i = 0; i < 12; i++) {
      f = await active();
      if (f.includes("Start the runway")) break;
      await page.keyboard.press("Tab");
    }
    step("reached start", f);
  }
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(300);
  const runway = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    clock: document.querySelector("[data-role=moment-clock]") ? document.querySelector("[data-role=moment-clock]").innerText : null,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  step("runway after save", JSON.stringify({ state: runway.state, card: runway.card, stored: runway.stored }));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-05-runway.png` });

  // what the page shows when the warning arrives: same saved event, clock at 14:20:05
  await page.goto(`${LIVE}?at=${encodeURIComponent("2026-12-07T14:20:05")}`, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const cue = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    primary: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
  }));
  step("warning arrived", JSON.stringify(cue));
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}-06-cue.png` });
  log[label] = { mode, steps, errors, formGeom, cue };
  await ctx.close();
}

// does any visible text leak the test clock?
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(`${LIVE}?at=${encodeURIComponent(AT)}`, { waitUntil: "load" });
  const leak = await page.evaluate(() => ({ body: document.body.innerText.includes("?at"), html: document.documentElement.outerHTML.includes("?at=") }));
  log.clockLeak = leak;
  console.log("clock leak", JSON.stringify(leak));
  await ctx.close();
}

fs.writeFileSync(`${OUT}/stranger.json`, JSON.stringify(log, null, 2));
await browser.close();
