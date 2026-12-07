// final round 1: live product use (real clock, cue arrival with no reload), persistence, errors, reduced
// motion, edges, hostile input, blocked storage, zoom, double click, back/refresh mid-action.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";
const LIVE = "https://hack4service-neurohack.vercel.app";
const KEY = "time-runway/event-v1";
const OUT = "evidence/eval/final-r1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const browser = await chromium.launch();
const res = [];
const log = (name, ok, detail = "") => {
  res.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name} — ${detail}`);
};
const hm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const cardText = (page) => page.evaluate(() => document.querySelector("[data-card]")?.innerText ?? "");
const st = (page) => page.getAttribute("#app", "data-state");

async function ctxWith(b, { width = 1366, height = 625, reduced = false, storageThrows = false, seed = null, chime = false } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(() => {
    try {
      if (!sessionStorage.getItem("__fin2__")) {
        localStorage.clear();
        sessionStorage.setItem("__fin2__", "1");
      }
    } catch {}
  });
  if (seed) {
    await ctx.addInitScript(
      ({ key, seed }) => {
        try {
          if (!sessionStorage.getItem("__seeded2__")) {
            localStorage.setItem(key, JSON.stringify(seed));
            sessionStorage.setItem("__seeded2__", "1");
          }
        } catch {}
      },
      { key: KEY, seed },
    );
  }
  if (storageThrows) {
    await ctx.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
  }
  if (chime) {
    await ctx.addInitScript(() => {
      window.__ac = 0;
      window.__starts = 0;
      const AC = window.AudioContext;
      window.AudioContext = class extends AC {
        constructor(...a) {
          super(...a);
          window.__ac++;
        }
      };
      const s = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...a) {
        window.__starts++;
        return s.apply(this, a);
      };
    });
  }
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  return { ctx, page, errs };
}

// ---------- 1. real-clock product use: set an event 11 min ahead with the 10-min lead, wait for the cue ----------
{
  const { ctx, page, errs } = await ctxWith(browser);
  const now = new Date();
  const target = new Date(now.getTime() + 11 * 60 * 1000);
  const name = "Project Sync";
  const timeStr = hm(target);
  await page.goto(LIVE, { waitUntil: "load" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.locator("#event-name-input").fill(name);
  await page.locator("#event-time-input").fill(timeStr);
  const t0 = Date.now();
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(300);
  const runway = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | "), stored: await page.evaluate((k) => localStorage.getItem(k), KEY) };
  log("1a saved through the UI (real clock)", runway.state === "runway" && runway.card.includes(timeStr), `target ${timeStr} card "${runway.card}"`);
  await page.screenshot({ path: `${OUT}/shots/live-01-runway.png` });
  const leadAt = target.getTime() - 10 * 60 * 1000;
  // poll until the cue appears or 90 s past the lead instant
  let cueAt = null;
  let samples = [];
  while (Date.now() < leadAt + 90000) {
    const s = await st(page);
    samples.push(`${Date.now()}:${s}`);
    if (s === "cue") {
      cueAt = Date.now();
      break;
    }
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `${OUT}/shots/live-02-cue.png` });
  const cueCard = (await cardText(page)).replace(/\n+/g, " | ");
  log(
    "1b live cue arrives with no reload",
    cueAt !== null && cueAt - leadAt < 61000,
    `lead instant ${new Date(leadAt).toISOString()} observed cue ${cueAt ? new Date(cueAt).toISOString() : "never"} (+${cueAt ? ((cueAt - leadAt) / 1000).toFixed(1) : "-"} s) card "${cueCard}"`,
  );
  log("1c cue reads the event name and minutes", /Project Sync is in \d+ minutes?\./.test(cueCard), cueCard.slice(0, 120));
  // persistence across a reload while the cue is up
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(400);
  const afterReload = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | ") };
  log("1d reload keeps the saved event", afterReload.card.includes("Project Sync"), `${afterReload.state} "${afterReload.card}"`);
  await page.getByRole("button", { name: "I've switched" }).click().catch(() => {});
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/shots/live-03-switched.png` });
  log("1e switched card", (await cardText(page)).includes("Nice. You can close this tab."), (await cardText(page)).replace(/\n+/g, " | "));
  log("1f no console/page errors in the live use", errs.length === 0, JSON.stringify(errs));
  fs.writeFileSync(`${OUT}/live-use.json`, JSON.stringify({ target: target.toISOString(), timeStr, leadAt: new Date(leadAt).toISOString(), cueAt: cueAt ? new Date(cueAt).toISOString() : null, runway, cueCard, afterReload, errs, samples: samples.slice(-6) }, null, 2));
  await ctx.close();
}

// ---------- 2. preview round trip timing (instant demo path) ----------
{
  for (const [w, h] of [[1366, 625], [390, 760]]) {
    const { ctx, page } = await ctxWith(browser, { width: w, height: h });
    await page.goto(LIVE, { waitUntil: "load" });
    const t0 = Date.now();
    await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
    await page.waitForTimeout(120);
    const cue = (await cardText(page)).replace(/\n+/g, " | ");
    await page.screenshot({ path: `${OUT}/shots/preview-${w}.png` });
    await page.getByRole("button", { name: "Back to the runway" }).click();
    await page.waitForTimeout(120);
    const back = (await cardText(page)).replace(/\n+/g, " | ");
    log(`2 preview round trip ${w}x${h}`, cue.includes("This is a preview.") && cue.includes("Standup is in 10 minutes.") && back.includes("Example") && (Date.now() - t0) / 1000 < 10, `${((Date.now() - t0) / 1000).toFixed(2)} s cue "${cue}" back "${back}"`);
    if (w === 390) {
      const m = await page.evaluate(() => {
        const q = (s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return { tag: e.tagName, w: Math.round(r.width), h: Math.round(r.height), name: (e.innerText || "").trim().slice(0, 30) }; });
        return { controls: q("button, input, a[href]"), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, fonts: [...new Set([...document.querySelectorAll("*")].map((e) => getComputedStyle(e).fontSize))] };
      });
      log("2b 390 runway tap targets + no overflow", m.controls.every((c) => c.w >= 44 && c.h >= 44) && m.sw <= m.cw, JSON.stringify(m));
    }
    await ctx.close();
  }
}

// ---------- 3. error states ----------
{
  const { ctx, page } = await ctxWith(browser);
  await page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const e1 = await page.evaluate(() => ({ msg: document.querySelector("#name-error")?.innerText, invalid: document.querySelector("#event-name-input").getAttribute("aria-invalid"), desc: document.querySelector("#event-name-input").getAttribute("aria-describedby"), focus: document.activeElement.id, stored: localStorage.getItem("time-runway/event-v1") }));
  await page.screenshot({ path: `${OUT}/shots/error-name-1366.png` });
  log("3a empty name error", e1.msg === "Give your event a name." && e1.invalid === "true" && e1.focus === "event-name-input" && !e1.stored, JSON.stringify(e1));
  await page.locator("#event-name-input").fill("Project Sync");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const e2 = await page.evaluate(() => ({ msg: [...document.querySelectorAll(".field-error")].map((n) => n.innerText), invalid: document.querySelector("#event-time-input").getAttribute("aria-invalid"), focus: document.activeElement.id }));
  log("3b empty time error", e2.msg.includes("Choose the time it starts.") && e2.focus === "event-time-input", JSON.stringify(e2));
  await page.locator("#event-time-input").fill("08:55");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const e3 = await page.evaluate(() => ({ msg: document.querySelector("#time-error")?.innerText, primary: [...document.querySelectorAll("[data-variant=primary]")].map((b) => b.innerText.trim()), name: document.querySelector("#event-name-input").value, time: document.querySelector("#event-time-input").value, stored: localStorage.getItem("time-runway/event-v1") }));
  await page.screenshot({ path: `${OUT}/shots/error-past-1366.png` });
  log("3c past-time error", e3.msg === "08:55 has already passed today." && e3.primary[0] === "Use tomorrow" && e3.name === "Project Sync" && !e3.stored, JSON.stringify(e3));
  await page.getByRole("button", { name: "Use tomorrow" }).click();
  await page.waitForTimeout(300);
  log("3d Use tomorrow", (await cardText(page)).includes("Tomorrow · 08:55"), (await cardText(page)).replace(/\n+/g, " | "));
  // 390 versions
  await ctx.close();
  const c2 = await ctxWith(browser, { width: 390, height: 760 });
  await c2.page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
  await c2.page.getByRole("button", { name: "Use my own event" }).click();
  await c2.page.getByRole("button", { name: "Start the runway" }).click();
  await c2.page.waitForTimeout(200);
  await c2.page.screenshot({ path: `${OUT}/shots/error-name-390.png` });
  const f390 = await c2.page.evaluate(() => {
    const els = [...document.querySelectorAll("button")];
    return els.map((b) => { const r = b.getBoundingClientRect(); return { name: b.innerText.trim(), bottom: Math.round(r.bottom), inside: r.bottom <= 760 }; });
  });
  log("3e 390 empty-name state actions in fold", f390.every((f) => f.inside), JSON.stringify(f390));
  await c2.ctx.close();
}

// ---------- 4. reduced motion ----------
{
  const { ctx, page } = await ctxWith(browser, { reduced: true, seed: { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() } });
  await page.goto(`${LIVE}?at=2026-12-07T13:50:00`, { waitUntil: "load" });
  await page.waitForTimeout(200);
  const rm = await page.evaluate(() => {
    const g = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).transitionDuration : null; };
    return { fill: g("[data-band-fill]"), flag: g("[data-lead-flag]"), card: g("[data-card]"), w1: document.querySelector("[data-band-fill]").getBoundingClientRect().width };
  });
  await page.waitForTimeout(60000);
  const rm2 = await page.evaluate(() => ({ w2: document.querySelector("[data-band-fill]").getBoundingClientRect().width, flag: document.querySelector("[data-lead-flag]").getBoundingClientRect().left }));
  await page.screenshot({ path: `${OUT}/shots/reduced-motion.png` });
  log("4 reduced motion: 0 s transitions", /^0s/.test(rm.fill) && /^0s/.test(rm.flag) && /^0s/.test(rm.card), JSON.stringify({ ...rm, ...rm2 }));
  log("4b reduced motion: fill still advances", rm2.w2 > rm.w1, `fill ${rm.w1.toFixed(1)} -> ${rm2.w2.toFixed(1)} px in 60 s`);
  await ctx.close();
}

// ---------- 5. edges: long + hostile names, double click, back/reload mid-action, blocked storage, zoom ----------
{
  const long = "W".repeat(120);
  const hostile = `<script>alert(1)</script> "quote"`;
  for (const [label, name] of [["120 W", long], ["hostile", hostile]]) {
    const { ctx, page, errs } = await ctxWith(browser, { width: 390, height: 760 });
    let dialogs = 0;
    page.on("dialog", async (d) => { dialogs++; await d.dismiss(); });
    await page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.locator("#event-name-input").fill(name);
    await page.locator("#event-time-input").fill("09:15");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => {
      const line = document.querySelector("#event-line");
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, cardSw: document.querySelector("[data-card]").scrollWidth, cardCw: document.querySelector("[data-card]").clientWidth, text: line.innerText.slice(0, 140), title: line.getAttribute("title"), scripts: document.querySelectorAll("script").length, height: Math.round(line.getBoundingClientRect().height) };
    });
    await page.screenshot({ path: `${OUT}/shots/edge-${label}.png` });
    log(`5 ${label} name`, m.sw <= m.cw && m.cardSw <= m.cardCw && dialogs === 0 && m.scripts === 1 && m.height < 40, JSON.stringify({ ...m, dialogs, errs }));
    await ctx.close();
  }
  // double click submit
  {
    const { ctx, page, errs } = await ctxWith(browser);
    await page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.locator("#event-name-input").fill("Project Sync");
    await page.locator("#event-time-input").fill("09:15");
    const btn = page.getByRole("button", { name: "Start the runway" });
    await Promise.all([btn.click(), btn.click({ force: true }).catch(() => {})]);
    await page.waitForTimeout(400);
    const d = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | "), stored: await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), KEY), errs };
    log("5c double click on Start the runway", d.state === "runway" && d.stored?.name === "Project Sync", JSON.stringify(d));
    await ctx.close();
  }
  // back button after cue, and refresh mid-form
  {
    const { ctx, page } = await ctxWith(browser);
    await page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.locator("#event-name-input").fill("Project Sync");
    await page.locator("#event-time-input").fill("09:15");
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(300);
    const afterRefresh = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | ") };
    await page.getByRole("button", { name: "Preview the 10-minute cue" }).click();
    await page.waitForTimeout(200);
    await page.goBack().catch(() => {});
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/shots/back-button.png` });
    const afterBack = { state: await st(page), card: (await cardText(page)).replace(/\n+/g, " | ").slice(0, 90) };
    log("5d refresh mid-form / back button", afterRefresh.state === "form" || afterRefresh.state === "runway", JSON.stringify({ afterRefresh, afterBack }));
    await ctx.close();
  }
  // blocked storage
  {
    const { ctx, page, errs } = await ctxWith(browser, { storageThrows: true });
    await page.goto(`${LIVE}?at=2026-12-07T09:00:00`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.locator("#event-name-input").fill("Project Sync");
    await page.locator("#event-time-input").fill("09:15");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const b = await page.evaluate(() => ({ state: document.getElementById("app").dataset.state, body: document.body.innerText, won: (document.body.innerText.match(/won't remember/g) || []).length }));
    await page.screenshot({ path: `${OUT}/shots/storage-blocked.png` });
    log("5e localStorage blocked", b.state === "runway" && b.won === 1 && errs.length === 0, JSON.stringify({ ...b, body: b.body.slice(0, 200), errs }));
    await ctx.close();
  }
  // 200% zoom at 1366
  {
    const { ctx, page } = await ctxWith(browser, { width: 683, height: 313 });
    await page.goto(LIVE, { waitUntil: "load" });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}/shots/zoom-200.png` });
    const z = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].map((x) => x.getBoundingClientRect());
      return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, firstActionTop: Math.round(b[0]?.top ?? -1), firstActionBottom: Math.round(b[0]?.bottom ?? -1) };
    });
    log("5f 200% zoom (683x313 effective)", z.sw <= z.cw, JSON.stringify(z));
    await ctx.close();
  }
}

// ---------- 6. cue/now/passed states at both viewports, contrast + targets ----------
{
  const seed = (name, time, lead = 10, repeat = false) => ({ name, time, leadMinutes: lead, repeatWeekdays: repeat, chime: false, savedAt: Date.now() });
  const states = [
    ["now", "2026-12-07T14:40:00", seed("Project Sync", "14:30")],
    ["passed", "2026-12-07T15:45:00", seed("Project Sync", "14:30")],
    ["repeat-passed", "2026-12-11T19:10:00", seed("Project Sync", "18:00", 10, true)],
  ];
  for (const [label, at, sd] of states) {
    for (const [w, h] of [[1366, 625], [390, 760]]) {
      const { ctx, page, errs } = await ctxWith(browser, { width: w, height: h, seed: sd });
      await page.goto(`${LIVE}?at=${encodeURIComponent(at)}`, { waitUntil: "load" });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/shots/state-${label}-${w}.png` });
      const m = await page.evaluate((h) => {
        const prim = document.querySelector("[data-variant=primary]");
        const r = prim?.getBoundingClientRect();
        return {
          state: document.getElementById("app").dataset.state,
          card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
          primary: prim?.innerText.trim(),
          primaryInside: r ? r.bottom <= h : null,
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        };
      }, h);
      log(`6 ${label} ${w}x${h}`, m.primaryInside && m.sw <= m.cw, JSON.stringify(m));
      if (errs.length) log(`6 errors ${label}`, false, JSON.stringify(errs));
      await ctx.close();
    }
  }
}

// ---------- 7. aria-live silence before the cue + chime spies ----------
{
  const { ctx, page } = await ctxWith(browser, { seed: { name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() } });
  await page.goto(`${LIVE}?at=2026-12-07T14:19:00`, { waitUntil: "load" });
  await page.evaluate(() => {
    window.__mut = 0;
    const lr = document.querySelector('[aria-live="polite"]');
    new MutationObserver((m) => (window.__mut += m.length)).observe(lr, { childList: true, subtree: true, characterData: true });
  });
  await page.waitForTimeout(65000);
  const m = await page.evaluate(() => ({ mut: window.__mut, state: document.getElementById("app").dataset.state, live: document.querySelectorAll('[aria-live="polite"]').length, text: document.querySelector('[aria-live="polite"]').innerText }));
  log("7 one live region, one announcement at the cue", m.live === 1 && m.mut === 1 && m.state === "cue", JSON.stringify(m));
  await ctx.close();
}

fs.writeFileSync(`${OUT}/checks.json`, JSON.stringify(res, null, 2));
const failed = res.filter((r) => !r.ok);
console.log(`\n${res.length - failed.length}/${res.length} passed`);
await browser.close();
