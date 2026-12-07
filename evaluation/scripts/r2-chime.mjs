// Focused chime probe: clean spies, page errors captured.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r2";
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
await ctx.addInitScript(() => {
  window.__log = [];
  try { localStorage.setItem("time-runway/event-v1", JSON.stringify({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: true, savedAt: Date.now() - 600000 })); } catch {}
  const AC = window.AudioContext;
  window.AudioContext = class extends AC {
    constructor(...a) { super(...a); window.__log.push("new AudioContext"); }
  };
  const s = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...a) { window.__log.push("start " + JSON.stringify(a)); return s.apply(this, a); };
  const t = OscillatorNode.prototype.stop;
  OscillatorNode.prototype.stop = function (...a) { window.__log.push("stop " + JSON.stringify(a)); return t.apply(this, a); };
  window.addEventListener("error", (e) => window.__log.push("ERROR " + e.message));
});
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror:", String(e)));
page.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text()); });
await page.goto(`${LIVE}?at=${encodeURIComponent(iso(2026, 12, 11, 14, 19, 58))}`, { waitUntil: "load" });
await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
await page.waitForTimeout(2000);
const r = await page.evaluate(() => ({ log: window.__log, chimeCount: document.querySelector("#app").dataset.chimeCount, state: document.querySelector("#app").dataset.state }));
fs.writeFileSync(`${OUT}/chime-probe.json`, JSON.stringify(r, null, 2));
console.log(JSON.stringify(r, null, 2));
// reload and read the switch inside the form
await page.reload({ waitUntil: "load" });
await page.click('[data-action="open-form"]');
const persisted = await page.evaluate(() => ({ chime: document.querySelector('input[name="chime"]')?.checked, repeat: document.querySelector('input[name="repeat"]')?.checked, stored: JSON.parse(localStorage.getItem("time-runway/event-v1")) }));
console.log(JSON.stringify(persisted));
await browser.close();
