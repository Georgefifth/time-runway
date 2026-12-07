// Proper Shift+Tab check in the form at 1366 and 390.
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
  const name = () => page.evaluate(() => { const el = document.activeElement; return el ? `${el.tagName}:${el.id || (el.innerText || "").trim().slice(0, 20) || el.type}` : "none"; });
  await page.focus('[data-lead="5"]');
  const before = await name();
  await page.keyboard.press("Shift+Tab");
  const back1 = await name();
  await page.keyboard.press("Shift+Tab");
  const back2 = await name();
  await page.keyboard.press("Shift+Tab");
  const back3 = await name();
  out[vp] = { before, back1, back2, back3 };
  await ctx.close();
}
fs.writeFileSync(`${OUT}/shift-tab.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
