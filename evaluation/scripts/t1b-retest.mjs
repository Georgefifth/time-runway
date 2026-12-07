// Retests with correct frame waits: C3 focus, C19 focus, C33 1366 fold, C20 repeat label
import { check, save, browser, open, iso, hm, LIVE } from "./lib.mjs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";

// C3 + C19 focus (wait for rAF)
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  const focusOnPreviewOpen = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    text: document.activeElement?.innerText?.trim().slice(0, 40),
    action: document.activeElement?.getAttribute?.("data-action"),
  }));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.click('[data-action="back"]');
  await page.waitForSelector('#app[data-state="runway"]');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const focusAfterBack = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    text: document.activeElement?.innerText?.trim().slice(0, 40),
    action: document.activeElement?.getAttribute?.("data-action"),
  }));
  check("C3 focus after Back (2 frames)", focusAfterBack.action === "preview", JSON.stringify({ focusOnPreviewOpen, focusAfterBack }));
  await ctx.close();
}
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 9, 0, 10) });
  await page.click('[data-action="open-form"]');
  await page.click('[data-action="submit"]');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const f = await page.evaluate(() => ({ id: document.activeElement?.id, tag: document.activeElement?.tagName }));
  check("C19 focus returns to name field after error (2 frames)", f.id === "event-name-input", JSON.stringify(f));
  await ctx.close();
}
// C33 fold screenshot at 1366x625 with the form open (scroll at top)
{
  const { page, ctx } = await open(b);
  await page.click('[data-action="open-form"]');
  await page.waitForTimeout(200);
  const m = await page.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height) }; };
    return { start: r('[data-action="submit"]'), cancel: r('[data-action="cancel"]'), card: r("[data-card]"), scrollY: window.scrollY, docH: document.documentElement.scrollHeight, vh: window.innerHeight };
  });
  await page.screenshot({ path: `${S}/C33-form-fold-1366.png` });
  check("C33 1366 form primary fully above 625 (retest)", m.start.bottom <= 625, JSON.stringify(m));
  // find how many px short
  console.log("short by px:", m.start.bottom - 625);
  await ctx.close();
}
// C20 repeat on: what the primary says and what it actually does
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 11, 9, 0, 10) }); // Friday
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.check('input[name="repeat"]');
  await page.click('[data-action="submit"]');
  const label = await page.evaluate(() => document.querySelector('[data-variant="primary"]')?.innerText.trim());
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    date: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}").date,
    state: document.querySelector("#app").dataset.state,
  }));
  check("C20 repeat on: primary label matches the weekday action", label === "Use the next weekday", `label="${label}" then action produced ${JSON.stringify(after)}`);
  await page.screenshot({ path: `${S}/C20-repeat-past.png` });
  await ctx.close();
}
await save("t1b-retests.json");
await b.close();
