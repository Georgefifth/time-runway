// Stranger test (ux-contract 68) at 1366x625 and 390x760, keyboard only, test clock 13:50 so
// "14:30 today" is still ahead (the real local clock is after 18:00).
import { check, save, browser, open, iso } from "./lib.mjs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";
const at = iso(2026, 12, 7, 13, 50, 0);

for (const [label, w, h] of [["desktop", 1366, 625], ["mobile", 390, 760]]) {
  const { page, ctx } = await open(b, { width: w, height: h, at });
  const timeline = [];
  const t0 = Date.now();
  const mark = (what) => timeline.push({ t: ((Date.now() - t0) / 1000).toFixed(1) + "s", what });
  await page.waitForTimeout(1200);
  const firstView = await page.evaluate(() => {
    const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; };
    return {
      text: document.body.innerText.split("\n").filter(Boolean).slice(0, 12).join(" / "),
      primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
      secondary: document.querySelector('[data-action="open-form"]')?.innerText.trim(),
      primaryInFold: vis('[data-variant="primary"]'),
    };
  });
  mark("5 s first view: " + firstView.text);
  // first attempt: keyboard only, Tab until "Use my own event"
  let presses = 0;
  let landed = null;
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab");
    presses++;
    landed = await page.evaluate(() => document.activeElement?.getAttribute?.("data-action"));
    if (landed === "open-form") break;
  }
  mark(`Tab x${presses} -> focus ${landed}`);
  await page.keyboard.press("Enter");
  await page.waitForSelector('#app[data-state="form"]');
  mark("form opened; field labels: " + (await page.evaluate(() => [...document.querySelectorAll("label, .field-label")].map((l) => l.textContent.trim()).join(" | "))));
  await page.keyboard.type("Project sync");
  await page.keyboard.press("Tab");
  await page.keyboard.type("1430");
  const tv = await page.inputValue("#event-time-input");
  mark(`typed name + time; time field reads ${tv}`);
  mark("lead chips: " + (await page.evaluate(() => [...document.querySelectorAll('[data-action="lead"]')].map((c) => c.textContent.trim() + "=" + c.getAttribute("aria-checked")).join(", "))));
  await page.focus('[data-action="submit"]');
  await page.keyboard.press("Enter");
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 4000 });
  const setup = (Date.now() - t0) / 1000;
  const runway = await page.evaluate(() => ({
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " / "),
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
    state: document.querySelector("#app").dataset.state,
  }));
  mark("runway running: " + runway.card);
  await page.screenshot({ path: `${S}/stranger-${label}-runway.png` });
  // "check what the page shows when the warning arrives"
  await page.focus('[data-action="preview"]');
  await page.keyboard.press("Enter");
  await page.waitForSelector('#app[data-state="cue"]');
  const cue = await page.evaluate(() => ({
    card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " / "),
    preview: document.querySelector("#app").dataset.cuePreview,
    focus: document.activeElement?.innerText?.trim(),
  }));
  const total = (Date.now() - t0) / 1000;
  mark("preview cue (the warning layout): " + cue.card);
  await page.screenshot({ path: `${S}/stranger-${label}-cue.png` });
  check(`Stranger ${label}: own event set up in ${setup.toFixed(1)} s with no wrong click (budget 30 s, <=1)`, setup < 30 && runway.saved.name === "Project sync" && runway.saved.time === "14:30" && runway.saved.leadMinutes === 10, JSON.stringify({ setup, saved: runway.saved }));
  check(`Stranger ${label}: the 10-minute warning layout reachable in one more action, total ${total.toFixed(1)} s (<2 min)`, cue.preview === "true" && /Project sync is in 10 minutes\./.test(cue.card) && total < 120, cue.card);
  console.log(`\nSTRANGER/${label} total ${total.toFixed(1)} s — first view: primary="${firstView.primary}" secondary="${firstView.secondary}" primaryInFold=${firstView.primaryInFold}`);
  for (const x of timeline) console.log(`  ${x.t} ${x.what}`);
  await ctx.close();
}

save("t7b-stranger.json");
await b.close();
