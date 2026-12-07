import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "evidence/eval/final-r1";
const LIVE = "https://hack4service-neurohack.vercel.app";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1366, height: 625 } });
const page = await ctx.newPage();
await page.goto(`${LIVE}?at=2026-12-07T13:51:00`, { waitUntil: "load" });
await page.waitForTimeout(300);
const band = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const cs = (s) => getComputedStyle(q(s));
  const r = (s) => q(s).getBoundingClientRect();
  return {
    bandBg: cs("[data-band]").backgroundColor,
    bandBorder: cs("[data-band]").borderColor,
    bandOutline: cs("[data-band]").outline,
    fillBg: cs("[data-band-fill]").backgroundColor,
    fillW: r("[data-band-fill]").width,
    bandW: r("[data-band]").width,
    nowLeft: r("[data-now-marker]").left,
    flagLeft: r("[data-lead-flag]").left,
    tickColor: cs(".band-ticks") ? getComputedStyle(q(".band-ticks")).backgroundImage.slice(0, 120) : null,
    pillNow: { bg: cs(".now-pill").backgroundColor, color: cs(".now-pill").color, fs: cs(".now-pill").fontSize },
    pillFlag: { bg: cs(".flag-pill").backgroundColor, color: cs(".flag-pill").color, fs: cs(".flag-pill").fontSize },
    badge: { bg: cs(".badge").backgroundColor, color: cs(".badge").color, fs: cs(".badge").fontSize, border: cs(".badge").borderColor },
    figure: { fs: cs("[data-figure]").fontSize, ff: cs("[data-figure]").fontFamily, ls: cs("[data-figure]").letterSpacing },
    caption: { fs: cs("[data-caption]").fontSize, color: cs("[data-caption]").color },
    cardPad: cs("[data-card]").padding,
    pageTitle: cs("h1").fontSize,
    monoShare: null,
  };
});
console.log(JSON.stringify(band, null, 2));
// form crops
await page.getByRole("button", { name: "Use my own event" }).click();
await page.waitForTimeout(300);
const sw = await page.evaluate(() => {
  const input = document.querySelector('.switch input');
  const before = getComputedStyle(input, "::before");
  const r = input.getBoundingClientRect();
  const lab = input.closest("label").getBoundingClientRect();
  return { input: { w: r.width, h: r.height }, before: { w: before.width, h: before.height, border: before.border, bg: before.backgroundColor }, label: { w: lab.width, h: lab.height } };
});
console.log("switch", JSON.stringify(sw, null, 2));
await page.screenshot({ path: `${OUT}/shots/form-full-1366.png` });
await page.locator(".switch").first().screenshot({ path: `${OUT}/shots/switch-crop.png` });
await page.locator("[data-band]").screenshot({ path: `${OUT}/shots/band-1366.png` }).catch(() => {});
// 390 form + crop of the band and the figure row
const ctx2 = await b.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true });
const p2 = await ctx2.newPage();
await p2.goto(`${LIVE}?at=2026-12-07T13:51:00`, { waitUntil: "load" });
await p2.waitForTimeout(300);
await p2.getByRole("button", { name: "Use my own event" }).click();
await p2.waitForTimeout(300);
await p2.screenshot({ path: `${OUT}/shots/form-390.png` });
await p2.locator(".card").screenshot({ path: `${OUT}/shots/form-card-390.png` });
await p2.locator(".switch-row").screenshot({ path: `${OUT}/shots/switch-row-390.png` });
await b.close();
fs.writeFileSync(`${OUT}/band-style.json`, JSON.stringify({ band, sw }, null, 2));
