// Probe: enumerate every Tab stop inside the native time input, with and without a value.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r2";
const browser = await chromium.launch();
const out = {};
for (const value of ["", "08:55"]) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.click('[data-action="open-form"]');
  if (value) await page.fill("#event-time-input", value);
  await page.focus("#event-time-input");
  const stops = [];
  for (let i = 0; i < 7; i++) {
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const st = getComputedStyle(el);
      const outlinePainted = !(st.outlineStyle === "none" || parseFloat(st.outlineWidth) === 0);
      return {
        id: el.id, tag: el.tagName, type: el.getAttribute("type"),
        outline: `${st.outlineWidth} ${st.outlineStyle} ${st.outlineColor}`,
        painted: outlinePainted,
        boxShadow: st.boxShadow,
        focusVisible: el.matches(":focus-visible"),
        focus: el.matches(":focus"),
        focusWithin: el.matches(":focus-within"),
      };
    });
    stops.push(info);
    await page.screenshot({ path: `${OUT}/shots/time-stops-${value ? "filled" : "empty"}-${i}.png`, clip: { x: 700, y: 150, width: 500, height: 170 } });
    await page.keyboard.press("Tab");
  }
  out[value || "empty"] = stops;
  await ctx.close();
}
fs.writeFileSync(`${OUT}/time-stops.json`, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
