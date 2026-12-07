// Extra edge probes: "Choose another time" from a passed screen (stale pinned date?), double-click submit,
// browser Back, and 200% zoom at 1366x625.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const out = {};
const browser = await chromium.launch();
const saved = (o = {}) => ({ name: "Project Sync", time: "18:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: 1796630000000, ...o });

{
  // Friday 19:10, saved 18:00 (passed). "Choose another time" pre-fills the next occurrence.
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(({ seed }) => { if (!sessionStorage.getItem("s")) { localStorage.setItem("time-runway/event-v1", JSON.stringify(seed)); sessionStorage.setItem("s", "1"); } }, { seed: saved() });
  const page = await ctx.newPage();
  await page.goto(`${LIVE}?at=${encodeURIComponent("2026-12-11T19:10:00")}`, { waitUntil: "load" });
  await page.waitForTimeout(200);
  const before = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  await page.getByRole("button", { name: "Choose another time" }).click();
  await page.waitForTimeout(200);
  const form = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    name: document.getElementById("event-name-input").value,
    time: document.getElementById("event-time-input").value,
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
  }));
  // change the time to 20:00 (still ahead today) and submit
  await page.getByLabel("Time it starts").fill("20:00");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    eventLine: document.querySelector(".event-line").innerText.replace(/\n+/g, " "),
    figure: document.querySelector("[data-figure]").innerText,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
  }));
  out.chooseAnother = { before, form, after };
  await page.screenshot({ path: `${OUT}/shots/x-choose-another.png` });
  await ctx.close();
}

{
  // double click on "Start the runway"
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem("s")) { localStorage.removeItem("time-runway/event-v1"); sessionStorage.setItem("s", "1"); } } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${LIVE}?at=${encodeURIComponent("2026-12-07T13:00:00")}`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.getByLabel("Event name").fill("Project sync");
  await page.getByLabel("Time it starts").fill("14:30");
  const btn = page.getByRole("button", { name: "Start the runway" });
  await btn.dblclick();
  await page.waitForTimeout(400);
  const d = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    keys: Object.keys(localStorage),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ").slice(0, 120),
  }));
  out.doubleClick = { ...d, errors };
  await page.screenshot({ path: `${OUT}/shots/x-double-click.png` });

  // browser Back after saving
  await page.goBack({ waitUntil: "load" }).catch(() => {});
  await page.waitForTimeout(400);
  out.backButton = await page.evaluate(() => ({
    url: location.href,
    state: (document.getElementById("app") || {}).dataset ? document.getElementById("app").dataset.state : null,
    stored: localStorage.getItem("time-runway/event-v1") ? "present" : "absent",
  })).catch((e) => ({ error: String(e) }));
  await page.screenshot({ path: `${OUT}/shots/x-back.png` });
  await ctx.close();
}

{
  // 200% zoom at 1366x625 (effective 683x312 CSS px)
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { try { localStorage.removeItem("time-runway/event-v1"); } catch {} });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.waitForTimeout(300);
  const d = await page.evaluate(() => {
    document.body.style.zoom = "200%";
    const doc = document.documentElement;
    return { overflow: doc.scrollWidth > doc.clientWidth, scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  out.zoom200 = d;
  await page.screenshot({ path: `${OUT}/shots/x-zoom200.png` });
  await ctx.close();
}

fs.writeFileSync(`${OUT}/edges.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
