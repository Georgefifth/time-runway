// Round-3 stranger test: fresh profile, no seed, no source reading.
// Opens the live URL, records what is visible at 5 s, screenshots both viewports.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });

const browser = await chromium.launch();
const report = {};

for (const [name, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const logs = [];
  page.on("console", (m) => { if (m.type() === "error") logs.push(m.text()); });
  await page.goto(LIVE, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const visible = await page.evaluate(() => {
    const txt = document.body.innerText;
    const btn = [...document.querySelectorAll("button, a")].map((el) => {
      const r = el.getBoundingClientRect();
      return { text: (el.innerText || "").trim(), tag: el.tagName, top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), inFold: r.bottom <= innerHeight && r.top >= 0 };
    });
    return { text: txt, controls: btn, h1: document.querySelector("h1")?.innerText, title: document.title, scrollH: document.documentElement.scrollHeight, innerH: innerHeight };
  });
  await page.screenshot({ path: `${OUT}/shots/stranger-${name}.png` });
  report[name] = { ...visible, consoleErrors: logs };
  await ctx.close();
}

fs.writeFileSync(`${OUT}/stranger-first-look.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
