#!/usr/bin/env node
// Submission gallery: crisp screenshots of the LIVE deployed app into submission/assets/.
//
//   node scripts/browser/submission-shots.mjs [url]
//
// Six states, real interactions, no mock data. Run from the repo root; playwright
// resolves from scripts/browser/node_modules.

import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "https://hack4service-neurohack.vercel.app";
const outDir = path.resolve(process.cwd(), "submission/assets");
fs.mkdirSync(outDir, { recursive: true });

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

function futureTime(minutes) {
  const d = new Date(Date.now() + minutes * 60000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

async function freshPage(browser, viewport, mobile) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: !!mobile, hasTouch: !!mobile });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1200); // fonts + band fill animation
  return { context, page };
}

const browser = await chromium.launch();
const shots = [];
const shoot = async (page, name) => {
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
  shots.push(name);
};

// 1. Desktop runway, labelled example event (the ten-second first view)
{
  const { context, page } = await freshPage(browser, DESKTOP, false);
  await shoot(page, "gallery-01-runway.png");
  // 2. Desktop get-ready cue preview (the product's hero state)
  await page.click('[data-action="preview"]');
  await page.waitForTimeout(700);
  await shoot(page, "gallery-02-cue.png");
  await context.close();
}

// 3. Desktop form with a real event typed in
{
  const { context, page } = await freshPage(browser, DESKTOP, false);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Project sync");
  const time = futureTime(45);
  await page.fill("#event-time-input", time);
  await page.waitForTimeout(400);
  await shoot(page, "gallery-03-form.png");
  // 4. The user's own event running on the runway
  await page.click('[data-action="submit"], [data-action="use-tomorrow"]');
  await page.waitForTimeout(1200);
  await shoot(page, "gallery-04-own-event.png");
  console.log(`own event set for ${time}`);
  await context.close();
}

// 5. Mobile runway
{
  const { context, page } = await freshPage(browser, MOBILE, true);
  await shoot(page, "gallery-05-mobile-runway.png");
  // 6. Mobile get-ready cue preview
  await page.click('[data-action="preview"]');
  await page.waitForTimeout(700);
  await shoot(page, "gallery-06-mobile-cue.png");
  await context.close();
}

await browser.close();
for (const s of shots) console.log("saved:", path.basename(s));
