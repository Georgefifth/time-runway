// Round-2 stranger task walk: keyboard only, ?at=13:50 so "14:30 today" is ahead.
// Task (design/ux-contract.md): set a project sync at 14:30 with a 10-minute warning, then see what the page shows when the warning arrives.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r2";
const AT = (() => { const d = new Date(); d.setHours(13, 50, 0, 0); return d.toISOString(); })();
fs.mkdirSync(`${OUT}/shots`, { recursive: true });

const browser = await chromium.launch();
const out = { at: AT, runs: {} };

for (const [label, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => { try { localStorage.removeItem("time-runway/event-v1"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  const t0 = Date.now();
  await page.goto(`${LIVE}?at=${encodeURIComponent(AT)}`, { waitUntil: "load" });
  const steps = [];
  const step = (name, detail = "") => steps.push({ t: ((Date.now() - t0) / 1000).toFixed(1), name, detail });

  const active = () => page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return "";
    return `${el.tagName}[${el.getAttribute("type") || ""}] ${(el.innerText || el.value || el.getAttribute("aria-label") || "").trim().slice(0, 40)}`;
  });

  step("load", await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\n+/g, " | ")));
  await page.screenshot({ path: `${OUT}/shots/st-${label}-1-landing.png` });

  // Tab until "Use my own event" is focused.
  let tabs = 0;
  let found = false;
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    tabs++;
    const name = await active();
    step(`tab ${tabs}`, name);
    if (name.includes("Use my own event")) { found = true; break; }
  }
  step("reached form link", String(found));

  await page.keyboard.press("Enter");
  await page.waitForTimeout(120);
  step("form open", await page.evaluate(() => document.querySelector("#app").dataset.state));
  const formGeom = await page.evaluate(() => {
    const all = [...document.querySelectorAll("button, input, [role=switch]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { label: (el.innerText || el.getAttribute("aria-label") || el.value || el.id || el.type || "").trim().slice(0, 30), tag: el.tagName, type: el.type || "", top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), inFold: r.top >= 0 && r.bottom <= innerHeight };
    });
    return { fields: all, innerH: innerHeight, scrollH: document.documentElement.scrollHeight };
  });
  step("form geometry", JSON.stringify(formGeom.fields.map((f) => `${f.label || f.id}:${f.top}-${f.bottom}${f.inFold ? "" : " OUT"}`)));
  await page.screenshot({ path: `${OUT}/shots/st-${label}-2-form.png` });

  // Type into name (Enter opened the form and should focus name).
  step("focus after open", await active());
  await page.keyboard.type("Project sync");
  await page.keyboard.press("Tab");
  step("after tab in form", await active());
  await page.keyboard.type("14:30");
  step("typed time", JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll("input")).map((i) => i.type + "=" + i.value))));

  // Tab to "Start the runway" without clicking: find it.
  let startFound = false;
  for (let i = 0; i < 10; i++) {
    const name = await active();
    if (name.includes("Start the runway")) { startFound = true; break; }
    await page.keyboard.press("Tab");
  }
  step("reached Start the runway", String(startFound) + " focus=" + (await active()));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const runway = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]")?.innerText }));
  step("runway", JSON.stringify(runway).slice(0, 400));
  await page.screenshot({ path: `${OUT}/shots/st-${label}-3-runway.png` });

  // Find the preview button and press it.
  let previewHit = false;
  for (let i = 0; i < 12; i++) {
    const name = await active();
    if (name.includes("Preview the 10-minute cue")) { previewHit = true; break; }
    await page.keyboard.press("Tab");
  }
  step("reached preview", String(previewHit) + " focus=" + (await active()));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const cue = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, text: document.querySelector("[data-card]")?.innerText }));
  step("cue", JSON.stringify(cue).slice(0, 400));
  await page.screenshot({ path: `${OUT}/shots/st-${label}-4-cue.png` });

  out.runs[label] = { steps, elapsedToRunway: steps.find((s) => s.name === "runway").t, errors, formGeom, runway, cue };
  await ctx.close();
}

fs.writeFileSync(`${OUT}/stranger-task.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
