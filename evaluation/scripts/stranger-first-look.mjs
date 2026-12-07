import { launch, newPage, OUT, BASE } from "./helpers.mjs";
import fs from "node:fs";

// Stranger first look: no interaction, record what is in the first viewport at both viewports.
const browser = await launch();
const report = {};
for (const [label, w, h] of [["desktop", 1366, 625], ["mobile", 390, 760]]) {
  const { page, context, errors } = await newPage(browser, { width: w, height: h });
  await page.waitForTimeout(1200);
  report[label] = {
    url: BASE,
    innerText: await page.evaluate(() => document.body.innerText),
    fonts: await page.evaluate(() => document.fonts.status),
    appState: await page.getAttribute("#app", "data-state"),
    errors,
  };
  await page.screenshot({ path: `${OUT}/shots/stranger-${label}.png`, fullPage: false });
  await context.close();
}
fs.writeFileSync(`${OUT}/stranger-first-look.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
