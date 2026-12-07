// Round 3: Shift+Tab in the form, reached by real keyboard navigation (not page.focus),
// repeated, at both viewports. Round 2's page.focus() version is flaky (1 of 4 runs left
// the page on the first Shift+Tab), so this distinguishes a harness artefact from a defect.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const browser = await chromium.launch();
const active = (page) => page.evaluate(() => { const el = document.activeElement; return el ? `${el.tagName}:${el.id || (el.innerText || "").trim().slice(0, 24) || el.type}` : "none"; });
const out = {};
for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  out[vp] = [];
  for (let run = 0; run < 5; run++) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    await page.goto(LIVE, { waitUntil: "load" });
    // keyboard only: Tab -> "Use my own event", Enter opens the form focused on the name
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const seq = [];
    // Tab forward to the first lead chip, recording each stop
    for (let i = 0; i < 10; i++) {
      const a = await active(page);
      seq.push(a);
      if (a === "BUTTON:5 min") break;
      await page.keyboard.press("Tab");
    }
    const back = [];
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Shift+Tab"); back.push(await active(page)); }
    out[vp].push({ forward: seq, back });
    await ctx.close();
  }
}
fs.writeFileSync(`${OUT}/shift-tab-keyboard.json`, JSON.stringify(out, null, 2));
for (const [vp, runs] of Object.entries(out)) {
  const bad = runs.filter((r) => r.forward[r.forward.length - 1] !== "BUTTON:5 min" || r.back[0] === "BODY:Time Runway\n\nSee how" || r.back[0] === "none");
  console.log(`${vp}: ${runs.length - bad.length}/${runs.length} runs reach the chip and Shift+Tab back into the time field`);
  console.log("  " + JSON.stringify(runs[0]));
  if (bad.length) console.log("  BAD " + JSON.stringify(bad));
}
await browser.close();
