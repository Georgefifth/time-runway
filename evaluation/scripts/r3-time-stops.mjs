// Round 3: the four Tab stops inside the native time input, at both viewports,
// with and without a value. Records the active element's own style AND the input's
// computed outline / :focus-within, because the app paints the ring on the input.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const browser = await chromium.launch();
const out = {};
for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  for (const value of ["", "08:55"]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    await page.goto(LIVE, { waitUntil: "load" });
    await page.click('[data-action="open-form"]');
    if (value) await page.fill("#event-time-input", value);
    await page.focus("#event-time-input");
    const stops = [];
    for (let i = 0; i < 6; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        const input = document.querySelector("#event-time-input");
        const st = getComputedStyle(el);
        const ist = getComputedStyle(input);
        return {
          active: { id: el.id, tag: el.tagName, type: el.getAttribute("type") },
          activeOutline: `${st.outlineWidth} ${st.outlineStyle} ${st.outlineColor}`,
          activePainted: !(st.outlineStyle === "none" || parseFloat(st.outlineWidth) === 0),
          inputOutline: `${ist.outlineWidth} ${ist.outlineStyle} ${ist.outlineColor}`,
          inputOutlinePainted: !(ist.outlineStyle === "none" || parseFloat(ist.outlineWidth) === 0),
          inputFocus: input.matches(":focus"),
          inputFocusWithin: input.matches(":focus-within"),
          inputFocusVisible: input.matches(":focus-visible"),
        };
      });
      stops.push(info);
      const box = await page.evaluate(() => { const r = document.querySelector("#event-time-input").getBoundingClientRect(); return { x: Math.max(0, Math.round(r.left) - 8), y: Math.max(0, Math.round(r.top) - 8), width: Math.round(r.width) + 16, height: Math.round(r.height) + 16 }; });
      await page.screenshot({ path: `${OUT}/shots/time-stop-${vp}-${value ? "filled" : "empty"}-${i}.png`, clip: box });
      await page.keyboard.press("Tab");
    }
    out[`${vp}-${value || "empty"}`] = stops;
    await ctx.close();
  }
}
fs.writeFileSync(`${OUT}/time-stops.json`, JSON.stringify(out, null, 2));
let bad = 0;
for (const [k, stops] of Object.entries(out)) {
  const firstFour = stops.slice(0, 4);
  const unpainted = firstFour.filter((s) => !s.inputOutlinePainted);
  if (unpainted.length) { bad++; console.log(`FAIL ${k}: ${JSON.stringify(unpainted)}`); }
  else console.log(`PASS ${k}: input outline painted on all 4 stops — ${firstFour.map((s) => `${s.active.id || s.active.type}:${s.inputOutline}:fw=${s.inputFocusWithin}`).join(" > ")}`);
}
await browser.close();
process.exit(bad ? 1 : 0);
