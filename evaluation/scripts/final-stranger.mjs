// final round 1: stranger test on the live URL, both viewports, plus a real-clock attempt at 20:5x local.
// Task (design/ux-contract.md 68): "You have a project sync at 14:30 today and you want a warning ten minutes
// before it. Set that up, then check what the page shows when the warning arrives."
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/final-r1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const browser = await chromium.launch();
const out = {};

function mkTracker(label) {
  const t0 = Date.now();
  const steps = [];
  return {
    steps,
    step(name, detail = "") {
      const r = { t: Number(((Date.now() - t0) / 1000).toFixed(2)), name, detail };
      steps.push(r);
      console.log(`[${label} ${r.t}s] ${name} :: ${detail}`);
      return r;
    },
  };
}

async function newCtx(width, height, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    reducedMotion: opts.reduced ? "reduce" : "no-preference",
    hasTouch: !!opts.touch,
    isMobile: !!opts.mobile,
  });
  await ctx.addInitScript(() => {
    try {
      if (!sessionStorage.getItem("__fin__")) {
        localStorage.clear();
        sessionStorage.setItem("__fin__", "1");
      }
    } catch {}
  });
  return ctx;
}

const cardText = (page) => page.evaluate(() => document.querySelector("[data-card]")?.innerText ?? "");
const st = (page) => page.getAttribute("#app", "data-state");
const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el ? `${el.tagName}${el.id ? "#" + el.id : ""} "${(el.innerText || el.value || "").trim().slice(0, 40)}"` : "";
  });
const fold = (page, h) =>
  page.evaluate((h) => {
    const btns = [...document.querySelectorAll("button, a, [role=button]")];
    return btns.map((b) => {
      const r = b.getBoundingClientRect();
      return { name: (b.innerText || "").trim().slice(0, 40), top: Math.round(r.top), bottom: Math.round(r.bottom), inside: r.bottom <= h && r.top >= 0 };
    });
  }, h);

// ---------- A. 1366x625, mouse, test clock so 14:30 is ahead ----------
{
  const tr = mkTracker("1366");
  const ctx = await newCtx(1366, 625);
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto(`${LIVE}?at=2026-12-07T13:50:00`, { waitUntil: "load" });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-01-first-screen.png` });
  const first = {
    state: await st(page),
    body: await page.evaluate(() => document.body.innerText),
    fold: await fold(page, 625),
  };
  tr.step("loaded", `state=${first.state}`);
  tr.step("5s reading", first.body.replace(/\n+/g, " | ").slice(0, 400));
  await page.waitForTimeout(5000);

  await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-02-preview.png` });
  tr.step("preview", (await cardText(page)).replace(/\n+/g, " | "));
  await page.getByRole("button", { name: "Back to the runway" }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-03-form.png` });
  const formFold = await fold(page, 625);
  tr.step("form open", JSON.stringify(formFold));
  tr.step("form focus", await active(page));
  await page.locator("#event-name-input").fill("Project Sync");
  await page.locator("#event-time-input").fill("14:30");
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-04-form-filled.png` });
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-05-runway.png` });
  tr.step("runway", (await cardText(page)).replace(/\n+/g, " | "));
  // travel to just before the lead with the documented test clock; the live tick is measured separately
  await page.goto(`${LIVE}?at=2026-12-07T14:19:58`, { waitUntil: "load" });
  let samples = [];
  let firedAt = null;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(250);
    const s = await st(page);
    samples.push(s);
    if (s === "cue" && !firedAt) firedAt = Date.now();
  }
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-06-cue.png` });
  tr.step("cue", `state=${await st(page)} card=${(await cardText(page)).replace(/\n+/g, " | ")}`);
  const cueInfo = await page.evaluate(() => ({
    live: document.querySelectorAll('[aria-live="polite"]').length,
    primary: [...document.querySelectorAll("[data-variant=primary]")].map((b) => b.innerText.trim()),
    instruction: [...document.querySelectorAll('[data-role="instruction"]')].map((e) => e.innerText.trim()),
    bg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor,
  }));
  tr.step("cue metrics", JSON.stringify(cueInfo));
  await page.getByRole("button", { name: "I've switched" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/shots/stranger-1366-07-switched.png` });
  tr.step("switched", (await cardText(page)).replace(/\n+/g, " | "));
  out["1366"] = { first, tr: tr.steps, cueInfo, samples: samples.join(","), errs };
  await ctx.close();
}

// ---------- B. 390x760, keyboard only, test clock ----------
{
  const tr = mkTracker("390kb");
  const ctx = await newCtx(390, 760, { mobile: true, touch: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto(`${LIVE}?at=2026-12-07T13:50:00`, { waitUntil: "load" });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/shots/stranger-390-01-first-screen.png` });
  const first = {
    fold: await fold(page, 760),
    body: await page.evaluate(() => document.body.innerText),
    overflow: await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })),
  };
  tr.step("loaded", JSON.stringify(first.fold.filter((f) => f.inside).map((f) => f.name)));
  await page.waitForTimeout(5000);
  // keyboard: Tab to "Use my own event"
  const order = [];
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press("Tab");
    order.push(await active(page));
  }
  tr.step("tab stops", order.join(" -> "));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  tr.step("form", `focus=${await active(page)}`);
  await page.screenshot({ path: `${OUT}/shots/stranger-390-02-form.png` });
  await page.keyboard.type("Project Sync");
  await page.keyboard.press("Tab");
  tr.step("tab to time", await active(page));
  await page.keyboard.type("14:30");
  await page.waitForTimeout(100);
  const timeVal = await page.locator("#event-time-input").inputValue();
  tr.step("time value", timeVal);
  let tabs = 0;
  let sawStart = false;
  while (tabs < 10 && !sawStart) {
    await page.keyboard.press("Tab");
    tabs++;
    const a = await active(page);
    if (/Start the runway/i.test(a)) sawStart = true;
  }
  tr.step("reached start", `after ${tabs} more tabs: ${await active(page)}`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/shots/stranger-390-03-runway.png` });
  tr.step("runway", (await cardText(page)).replace(/\n+/g, " | "));
  await page.goto(`${LIVE}?at=2026-12-07T14:20:05`, { waitUntil: "load" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/shots/stranger-390-04-cue.png` });
  const cue = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | "), fold: await fold(page, 760) };
  tr.step("cue", JSON.stringify(cue));
  out["390kb"] = { first, tr: tr.steps, cue, errs };
  await ctx.close();
}

// ---------- C. real clock at 20:5x local: what happens to "14:30 today" ----------
{
  const tr = mkTracker("realclock");
  const ctx = await newCtx(1366, 625);
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: "load" });
  await page.waitForTimeout(200);
  tr.step("loaded", `local now=${new Date().toString()} card=${(await cardText(page)).replace(/\n+/g, " | ")}`);
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  await page.locator("#event-name-input").fill("Project sync");
  await page.locator("#event-time-input").fill("14:30");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/shots/realclock-01-past-error.png` });
  tr.step("after 14:30 submit", `state=${await st(page)} card=${(await cardText(page)).replace(/\n+/g, " | ")}`);
  const errInfo = await page.evaluate(() => ({
    invalid: document.querySelectorAll("[aria-invalid=true]").length,
    describedby: document.querySelector("#event-time-input")?.getAttribute("aria-describedby"),
    focus: document.activeElement?.id,
  }));
  tr.step("error aria", JSON.stringify(errInfo));
  out.realclock = { tr: tr.steps };
  await ctx.close();
}

fs.writeFileSync(`${OUT}/stranger.json`, JSON.stringify(out, null, 2));
await browser.close();
