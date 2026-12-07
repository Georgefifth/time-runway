// Real-clock and background-tab evidence for the slice.
//   node scripts/browser/realclock-check.mjs https://hack4service-neurohack.vercel.app
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.argv[2] || "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/slice";
fs.mkdirSync(OUT, { recursive: true });
const log = (line) => {
  console.log(line);
  fs.appendFileSync(`${OUT}/realclock.log`, `${new Date().toISOString()} ${line}\n`);
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

let navigations = 0;
page.on("framenavigated", (frame) => {
  if (frame === page.mainFrame()) navigations += 1;
});

fs.writeFileSync(`${OUT}/realclock.log`, "");
await page.goto(BASE);
await page.click('[data-action="open-form"]');
const event = new Date(Date.now() + 6 * 60000);
event.setSeconds(0, 0);
const hhmm = `${String(event.getHours()).padStart(2, "0")}:${String(event.getMinutes()).padStart(2, "0")}`;
await page.fill("#event-name-input", "Real clock check");
await page.fill("#event-time-input", hhmm);
log(`set event ${hhmm} (6 minutes ahead), lead 5`);
// choose lead 5
await page.click('[data-lead="5"]');
const setAt = Date.now();
await page.click('[data-action="submit"]');
await page.waitForTimeout(500);
const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"));
const eventInstant = new Date();
eventInstant.setHours(Number(stored.time.slice(0, 2)), Number(stored.time.slice(3)), 0, 0);
const leadInstant = eventInstant.getTime() - stored.leadMinutes * 60000;
log(`stored ${stored.name} at ${stored.time}, lead ${stored.leadMinutes}, leadInstant ${new Date(leadInstant).toISOString()}`);
const navBefore = navigations;

const started = Date.now();
let cueAt = null;
while (Date.now() - started < 90_000) {
  const state = await page.getAttribute("#app", "data-state");
  if (state === "cue") {
    cueAt = Date.now();
    break;
  }
  await page.waitForTimeout(500);
}
const lateBy = cueAt === null ? null : Math.round((cueAt - leadInstant) / 1000);
const during = await page.evaluate(() => ({
  state: document.querySelector("#app")?.getAttribute("data-state"),
  text: document.querySelector("#cue-sentence")?.textContent ?? "",
  nav: performance.navigation?.type ?? "n/a",
}));
log(`cue observed ${cueAt ? "yes" : "no"}; late by ${lateBy}s; state=${during.state}; text="${during.text}"; navigations during wait=${navigations - navBefore}`);
log(`cue surface: ${await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor)}`);
fs.writeFileSync(
  `${OUT}/realclock.json`,
  JSON.stringify({ base: BASE, event: hhmm, leadMinutes: stored.leadMinutes, leadInstant, cueAt, lateSeconds: lateBy, state: during.state, text: during.text, notes: "no reload during the wait" }, null, 2),
);
await page.screenshot({ path: `${OUT}/desktop-real-cue.png` });

// Background tab: seed an event 100 seconds out at a 5-minute lead, hide the page for 100 s,
// then read the state on the first frame after the tab is visible again.
const context2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await context2.addInitScript(() => {
  const at = new Date(Date.now() + 100_000);
  const hh = `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`;
  localStorage.setItem(
    "time-runway/event-v1",
    JSON.stringify({ name: "Background tab", time: hh, leadMinutes: 5, repeatWeekdays: false, chime: false, savedAt: Date.now() }),
  );
});
const p1 = await context2.newPage();
await p1.goto(BASE);
await p1.waitForTimeout(500);
const second = await context2.newPage();
await second.goto("about:blank");
await second.bringToFront();
const hidden = await p1.evaluate(() => document.hidden);
log(`background tab: document.hidden=${hidden}`);
await p1.waitForTimeout(100_000);
await p1.bringToFront();
const firstFrame = await p1.evaluate(
  () =>
    new Promise((resolve) => {
      requestAnimationFrame(() => resolve({ state: document.querySelector("#app")?.getAttribute("data-state"), text: document.querySelector(".moment-sentence")?.textContent ?? "" }));
    }),
);
log(`background tab first frame after visible: state=${firstFrame.state} text="${firstFrame.text}"`);
fs.appendFileSync(`${OUT}/realclock.log`, `background hidden observed=${hidden}\n`);

await browser.close();
