import { check, save, browser, open, iso } from "./lib.mjs";
const b = await browser();
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  const r = await page.evaluate(() => ({
    sub: document.querySelector(".page-sub")?.textContent,
    sample: document.querySelector(".card-note")?.textContent,
    caption: document.querySelector("[data-caption]")?.textContent,
  }));
  check("Copy: subline is exactly the pinned 24-word sentence", r.sub === "Type the one thing that comes next. Time Runway shows the gap, then gives you a calm cue when it's time to get ready.", JSON.stringify(r.sub));
  check("Copy: sample line is exactly the pinned sentence", r.sample === "This is a sample. Your own event stays in this browser.", JSON.stringify(r.sample));
  check("Copy: caption is exactly 'left until Standup'", r.caption === "left until Standup", r.caption);
  await ctx.close();
}
{
  const seed = { name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 20, 0), seed });
  const r = await page.evaluate(() => ({
    badge: document.querySelector(".cue-badge")?.textContent,
    ack: null,
  }));
  await page.click('[data-action="ack"]');
  r.ack = await page.evaluate(() => document.querySelector("[data-card]")?.innerText.split("\n")[0]);
  check("Copy: cue badge is 'Get ready' and the acknowledgement is 'Nice. You can close this tab.'", r.badge === "Get ready" && r.ack === "Nice. You can close this tab.", JSON.stringify(r));
  await ctx.close();
}
save("t10-copy.json");
await b.close();
