// Cropped screenshots of the switch in unchecked, checked and focused states, both viewports.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1/shots";
for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  const row = page.locator(".switch-row");
  await row.screenshot({ path: `${OUT}/switch-row-unchecked-${label}.png` });
  await page.locator('input[name="repeat"]').check();
  await page.waitForTimeout(250);
  await row.screenshot({ path: `${OUT}/switch-row-checked-${label}.png` });
  await page.locator('input[name="repeat"]').focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await page.waitForTimeout(200);
  await row.screenshot({ path: `${OUT}/switch-row-focused-${label}.png` });
  await browser.close();
}
console.log("ok");
