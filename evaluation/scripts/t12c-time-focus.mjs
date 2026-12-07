import { browser, open, iso, check, save } from "./lib.mjs";
const b = await browser();
const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
await page.click('[data-action="open-form"]');
await page.focus("#event-name-input");
const log = [];
for (let i = 0; i < 7; i++) {
  await page.keyboard.press("Tab");
  const r = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { tag: el.tagName, id: el.id, action: el.getAttribute?.("data-action"), name: el.getAttribute?.("name"),
      outline: `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}`, boxShadow: cs.boxShadow, matchesFV: el.matches(":focus-visible") };
  });
  log.push(r);
  if (i === 1) await page.screenshot({ path: "evidence/eval/slice-r1/shots/time-input-focus-1.png" });
  if (i === 3) await page.screenshot({ path: "evidence/eval/slice-r1/shots/time-input-focus-3.png" });
}
console.log(JSON.stringify(log, null, 1));
const ringless = log.filter((x) => x.id === "event-time-input" && !x.matchesFV);
check("Form: every Tab stop inside the time field keeps a visible focus ring", ringless.length === 0, JSON.stringify(ringless));
save("t12c-time-focus.json");
await ctx.close();
await b.close();
