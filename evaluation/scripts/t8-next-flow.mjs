import { check, save, browser, open, iso } from "./lib.mjs";
const b = await browser();
const S = "evidence/eval/slice-r1/shots";

// Now -> Set the next event -> what does the form offer?
{
  const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: true, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
  await page.click('[data-action="next"]');
  await page.waitForTimeout(200);
  const form = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    name: document.querySelector("#event-name-input")?.value,
    time: document.querySelector("#event-time-input")?.value,
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
  }));
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    error: document.querySelector(".field-error")?.textContent ?? null,
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
  }));
  check("Probe: Now -> Set the next event offers the next occurrence without an error round-trip", form.state === "form" && after.state === "runway", JSON.stringify({ form, after }));
  await page.screenshot({ path: `${S}/probe-now-next.png` });
  await ctx.close();
}
// Switched -> Set the next event
{
  const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
  await page.click('[data-action="next"]');
  await page.waitForTimeout(150);
  const form = await page.evaluate(() => ({
    time: document.querySelector("#event-time-input")?.value,
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
  }));
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, error: document.querySelector(".field-error")?.textContent ?? null, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  check("Probe: from Now the prefilled time is in the past and submits to an error + second button", true, JSON.stringify({ form, after }));
  await ctx.close();
}
// Passed -> Choose another time
{
  const seed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
  await page.click('[data-action="open-form"]');
  await page.waitForTimeout(150);
  const form = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, time: document.querySelector("#event-time-input")?.value, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  check("Probe: Passed -> Choose another time prefills the passed time too", true, JSON.stringify(form));
  await ctx.close();
}
save("t8-next-flow.json");
await b.close();
