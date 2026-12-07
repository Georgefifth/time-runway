// Probe: accessible names, checkbox label geometry, and where the label/box meet.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const browser = await chromium.launch();
const out = {};
for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.click('[data-action="open-form"]');
  const snap = await page.accessibility?.snapshot?.().catch(() => null);
  const names = await page.evaluate(() => {
    const els = [...document.querySelectorAll("input, button")];
    return els.map((el) => {
      const label = el.labels?.[0]?.innerText?.trim() || el.getAttribute("aria-label") || el.innerText.trim();
      return { tag: el.tagName, type: el.type || "", name: label };
    });
  });
  const geo = await page.evaluate(() => {
    const box = document.querySelector('input[name="repeat"]').getBoundingClientRect();
    const label = document.querySelectorAll(".switch")[0].getBoundingClientRect();
    const span = document.querySelectorAll(".switch span")[0].getBoundingClientRect();
    return { boxRight: Math.round(box.right), spanLeft: Math.round(span.left), gap: Math.round(span.left - box.right), boxW: Math.round(box.width), boxH: Math.round(box.height), labelW: Math.round(label.width), labelH: Math.round(label.height) };
  });
  // label click toggles
  await page.click(".switch span");
  const toggled = await page.evaluate(() => document.querySelector('input[name="repeat"]').checked);
  out[vp] = { names, geo, labelClickToggles: toggled, hasA11ySnapshot: !!snap };
  await ctx.close();
}
fs.writeFileSync(`${OUT}/a11y-names.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
