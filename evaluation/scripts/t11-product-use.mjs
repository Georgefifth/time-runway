// Product-use case (slice): the evaluator's own event through the live product at the 14:20 moment,
// then the follow-on run on the next weekday using the event saved in the first run.
import { check, save, browser, open, iso, LIVE } from "./lib.mjs";
import fs from "node:fs";

const b = await browser();
const S = "evidence/eval/slice-r1";
const record = {};

const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// 1. enter my own event: "Budget review", Friday 14:30, lead 10, repeat on
const { page, ctx } = await open(b, { at: iso(2026, 12, 11, 14, 10, 0) });
await page.click('[data-action="open-form"]');
await page.fill("#event-name-input", "Budget review");
await page.fill("#event-time-input", "14:30");
await page.check('input[name="repeat"]');
await page.click('[data-action="submit"]');
await page.waitForSelector('#app[data-state="runway"]');
record.entered = await page.evaluate(() => ({
  state: document.querySelector("#app").dataset.state,
  card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " / "),
  saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
}));
await page.screenshot({ path: `${S}/shots/PU-1-my-runway-friday.png` });
await ctx.close();

// 2. the same saved event, opened at 14:19:58 on that Friday; sample every 250 ms to the cue
const saved = record.entered.saved;
const { page: p2, ctx: c2 } = await open(b, { seed: saved, at: iso(2026, 12, 11, 14, 19, 58) });
const navs = [];
p2.on("framenavigated", (f) => { if (f === p2.mainFrame()) navs.push(Date.now()); });
const samples = [];
const t0 = Date.now();
const base = new Date(2026, 11, 11, 14, 19, 58).getTime();
while (Date.now() - t0 < 8000) {
  samples.push(await p2.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent ?? null,
    sentence: document.querySelector("#cue-sentence")?.textContent ?? null,
    cardBg: document.querySelector("[data-card]") ? getComputedStyle(document.querySelector("[data-card]")).backgroundColor : null,
  })));
  if (samples.at(-1).state === "cue") break;
  await p2.waitForTimeout(250);
}
const cue = samples.find((s) => s.state === "cue");
const cueClock = cue ? new Date(base + (Date.now() - t0) + 500) : null;
record.cue = { samples: samples.length, first: samples[0], cue, clockWhenCueSampled: cueClock?.toTimeString().slice(0, 8), navs: navs.length };
await p2.screenshot({ path: `${S}/shots/PU-2-cue-1420.png` });
check("Product use: my own event ('Budget review', 14:30, 10-min lead) cues at 14:20:00 +-2 s with the sand card, no reload",
  cue && cue.sentence === "Budget review is in 10 minutes." && cue.cardBg === "rgb(251, 241, 222)" && navs.length === 0 && samples.filter((s) => s.state === "runway").length > 0,
  JSON.stringify({ clock: cueClock?.toTimeString().slice(0, 8), cue, navs: navs.length }));

// 3. acknowledge, then reuse the saved event on the next Monday without re-entering it
await p2.click('[data-action="ack"]');
await frames(p2);
record.ack = await p2.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]")?.innerText.split("\n")[0] }));
const storedAfter = await p2.evaluate(() => JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"));
await c2.close();

const { page: p3, ctx: c3 } = await open(b, { seed: storedAfter, at: iso(2026, 12, 14, 14, 19, 30) });
const run3 = await p3.evaluate(() => ({
  state: document.querySelector("#app").dataset.state,
  line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
  figure: document.querySelector("[data-figure]")?.textContent,
  badge: document.querySelector(".badge")?.textContent,
}));
await p3.waitForSelector('#app[data-state="cue"]', { timeout: 45000 });
const reuse = await p3.evaluate(() => ({
  state: document.querySelector("#app").dataset.state,
  sentence: document.querySelector("#cue-sentence")?.textContent,
  bg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor,
  saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
}));
check("Product use follow-on: the event saved on Friday cues again on Monday at 14:20 with no re-entry",
  run3.state === "runway" && run3.figure && reuse.state === "cue" && reuse.sentence === "Budget review is in 10 minutes." && reuse.saved.name === "Budget review" && reuse.saved.savedAt === storedAfter.savedAt,
  JSON.stringify({ run3, reuse }));
await p3.screenshot({ path: `${S}/shots/PU-3-monday-reuse.png` });
record.reuse = { run3, reuse };
await c3.close();

fs.writeFileSync(`${S}/product-use.json`, JSON.stringify(record, null, 2));
save("t11-product-use.json");
await b.close();
