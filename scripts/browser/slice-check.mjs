// Slice checks: drives the local app through the slice contract in a real browser.
//   node scripts/browser/slice-check.mjs http://localhost:5188
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.argv[2] || "http://localhost:5188";
const OUT = "evidence/slice";
fs.mkdirSync(OUT, { recursive: true });
const KEY = "time-runway/event-v1";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

const browser = await chromium.launch();

async function newPage({ width = 1366, height = 625, seed = null, storageThrows = false, reduced = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  if (seed) {
    await context.addInitScript(({ key, value }) => {
      if (!sessionStorage.getItem("__seeded__")) {
        localStorage.setItem(key, value);
        sessionStorage.setItem("__seeded__", "1");
      }
    }, { key: KEY, value: JSON.stringify(seed) });
  }
  if (storageThrows) {
    await context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
  }
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") console.log("  console error:", m.text());
  });
  return { context, page };
}

const saved = (over = {}) => ({
  name: "Project Sync",
  time: "14:30",
  leadMinutes: 10,
  repeatWeekdays: false,
  chime: false,
  savedAt: Date.now(),
  ...over,
});

// 1. Landing
{
  const { context, page } = await newPage();
  await page.goto(BASE);
  await page.waitForTimeout(700);
  const h1 = await page.textContent("h1");
  check("C1 heading", h1 === "See how long until your next event.", h1 ?? "");
  const badge = await page.textContent(".badge");
  check("C1 example badge", badge === "Example", badge ?? "");
  const figure = await page.textContent("[data-figure]");
  check("C1 figure 12 min", figure === "12 min", figure ?? "");
  const eventLine = await page.textContent(".event-line");
  const target = await page.getAttribute("[data-band]", "aria-label");
  check("C1 band has Now and 10 min", (await page.textContent("[data-band]")).includes("Now") && (await page.textContent("[data-lead-flag]")) === "10 min");
  const btnBox = await page.locator('[data-action="preview"]').boundingBox();
  check("C1 primary fully in 1366x625", btnBox !== null && btnBox.y + btnBox.height <= 625, JSON.stringify(btnBox));
  await page.screenshot({ path: `${OUT}/desktop-runway.png` });

  // 2. Preview
  const before = await page.innerText("[data-card]");
  await page.click('[data-action="preview"]');
  await page.waitForTimeout(200);
  const sentence = await page.textContent("#cue-sentence");
  check("C2 preview sentence", sentence === "Standup is in 10 minutes.", sentence ?? "");
  check("C2 preview note", (await page.textContent(".preview-note")) === "This is a preview.");
  check("C2 single primary", (await page.locator('[data-variant="primary"]').count()) === 1);
  check("C2 primary label", (await page.textContent('[data-variant="primary"]')) === "Back to the runway");
  check("C2 no I've switched", !(await page.isVisible("text=I've switched")));
  const t1 = await page.innerText("[data-card]");
  await page.waitForTimeout(1500);
  const t2 = await page.innerText("[data-card]");
  check("C2 card stable", t1 === t2);
  check("C2 preview card white", (await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor)) === "rgb(255, 255, 255)");
  await page.screenshot({ path: `${OUT}/desktop-preview-cue.png` });

  // 3. Back focuses the preview button
  await page.click('[data-action="back"]');
  await page.waitForTimeout(200);
  const focusAction = await page.evaluate(() => document.activeElement?.getAttribute("data-action"));
  check("C3 back restores focus", focusAction === "preview", String(focusAction));
  check("C3 example returns", (await page.textContent(".badge")) === "Example");

  // Keyboard pass on the landing screen
  await page.keyboard.press("Tab");
  const firstFocus = await page.evaluate(() => document.activeElement?.getAttribute("data-action") ?? document.activeElement?.tagName);
  check("C22 tab reaches a control", firstFocus !== "BODY", String(firstFocus));
  const ring = await page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return s.outlineStyle !== "none" || s.boxShadow !== "none";
  });
  check("C22 visible focus ring", ring);
  await context.close();
}

// 4. Own event, figure agrees with the clock, persistence
{
  const { context, page } = await newPage({ storageThrows: false });
  await page.goto(BASE);
  await page.click('[data-action="open-form"]');
  await page.waitForTimeout(150);
  const chipValues = await page.$$eval('[data-action="lead"]', (els) => els.map((e) => e.textContent?.trim()));
  check("C33 chips", JSON.stringify(chipValues) === JSON.stringify(["5 min", "10 min", "15 min"]), JSON.stringify(chipValues));
  check("C33 default 10", (await page.getAttribute('[data-lead="10"]', "aria-checked")) === "true");
  const d = new Date(Date.now() + 37 * 60000);
  d.setSeconds(0, 0);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5);
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  await page.fill("#event-name-input", "Design review");
  await page.fill("#event-time-input", time);
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const name = await page.textContent("[data-event-name]");
  const fig = await page.textContent("[data-figure]");
  const expectedMin = Math.ceil((new Date(`${new Date().toDateString()} ${time}`).getTime() - Date.now()) / 60000);
  const shown = Number.parseInt(fig ?? "0", 10);
  check("C4 saved name", name === "Design review", name ?? "");
  check("C4 figure agrees", Number.isFinite(shown) && Math.abs(shown - expectedMin) <= 1, `${fig} vs ~${expectedMin}`);
  check("C4 no badge", !(await page.isVisible("text=Example")));
  check("C4 saved note", (await page.textContent(".card-note"))?.includes("Saved in this browser only"));
  await page.screenshot({ path: `${OUT}/desktop-own-event.png` });

  await page.reload();
  await page.waitForTimeout(400);
  check("C11 persistence", (await page.textContent("[data-event-name]")) === "Design review");
  const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), KEY);
  check("C11 storage shape", stored && stored.leadMinutes === 10 && stored.repeatWeekdays === false, JSON.stringify(stored));
  await context.close();
}

// 6. Lead cue on the test clock
{
  const { context, page } = await newPage({ seed: saved() });
  await page.goto(`${BASE}/?at=2026-12-07T14:19:58`);
  await page.waitForTimeout(400);
  const before = await page.getAttribute("#app", "data-state");
  await page.waitForTimeout(3000);
  const after = await page.getAttribute("#app", "data-state");
  const sentence = await page.textContent("#cue-sentence");
  check("C6 cue on the test clock", before === "runway" && after === "cue", `${before}->${after}`);
  check("C6 cue sentence", sentence === "Project Sync is in 10 minutes.", sentence ?? "");
  check("C6 cue surface", (await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor)) === "rgb(251, 241, 222)");
  check("C6 cue text colour", (await page.evaluate(() => getComputedStyle(document.querySelector("#cue-sentence")).color)) === "rgb(138, 85, 16)");
  const primary = await page.locator('[data-variant="primary"]').count();
  check("C23 single primary on fired cue", primary === 1, String(primary));
  check("C23 snooze is secondary", (await page.getAttribute('[data-action="snooze"]', "data-variant")) === null);
  check("C23 back link exists", await page.isVisible('[data-action="back"]'));
  await page.screenshot({ path: `${OUT}/desktop-fired-cue.png` });

  await page.click('[data-action="ack"]');
  await page.waitForTimeout(200);
  check("C8 switched", (await page.getAttribute("#app", "data-state")) === "switched");
  check("C8 sentence", (await page.textContent(".moment-sentence")) === "Nice. You can close this tab.");
  check("C8 single primary next", (await page.textContent('[data-variant="primary"]')) === "Set the next event");
  await context.close();
}

// 9. Snooze persists and re-fires at 14:25
{
  const { context, page } = await newPage({ seed: saved() });
  await page.goto(`${BASE}/?at=2026-12-07T14:20:00`);
  await page.waitForTimeout(300);
  await page.click('[data-action="snooze"]');
  await page.waitForTimeout(200);
  const state = await page.getAttribute("#app", "data-state");
  const flag = await page.textContent("[data-lead-flag]");
  check("C9 snooze returns to runway", state === "runway", String(state));
  check("C9 flag reads 5 min", flag === "5 min", flag ?? "");
  const lead = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "{}").leadMinutes, KEY);
  check("C9 stored lead 5", lead === 5, String(lead));
  await page.goto(`${BASE}/?at=2026-12-07T14:24:50`);
  await page.waitForTimeout(12000);
  check("C9 re-fire at 14:25", (await page.getAttribute("#app", "data-state")) === "cue");
  check("C9 re-fire text", (await page.textContent("#cue-sentence")) === "Project Sync is in 5 minutes.", (await page.textContent("#cue-sentence")) ?? "");
  await context.close();
}

// 12/13. Now on arrival and Passed on arrival
{
  const { context, page } = await newPage({ seed: saved({ time: "14:00" }) });
  await page.goto(`${BASE}/?at=2026-12-07T14:10:00`);
  await page.waitForTimeout(300);
  check("C12 now on arrival", (await page.getAttribute("#app", "data-state")) === "now");
  check("C12 now sentence", (await page.textContent(".moment-sentence")) === "Project Sync started 10 minutes ago.", (await page.textContent(".moment-sentence")) ?? "");
  await page.screenshot({ path: `${OUT}/desktop-now.png` });
  await context.close();
}
{
  const { context, page } = await newPage({ seed: saved({ time: "14:00" }) });
  await page.goto(`${BASE}/?at=2026-12-07T18:05:00`);
  await page.waitForTimeout(300);
  check("C13 passed on arrival", (await page.getAttribute("#app", "data-state")) === "passed");
  check("C13 passed sentence", (await page.textContent(".moment-sentence")) === "14:00 has already passed today.", (await page.textContent(".moment-sentence")) ?? "");
  check("C13 use tomorrow", (await page.textContent('[data-variant="primary"]')) === "Use tomorrow");
  await page.screenshot({ path: `${OUT}/desktop-passed.png` });
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  check("C13 tomorrow runway", (await page.textContent(".event-time"))?.startsWith("Tomorrow"), (await page.textContent(".event-time")) ?? "");
  check("C13 hours format", /\d+ h/.test((await page.textContent("[data-figure]")) ?? ""), (await page.textContent("[data-figure]")) ?? "");
  await context.close();
}

// 15. Weekday repeat: Friday 19:10 -> Monday, then Monday 17:40
{
  const { context, page } = await newPage({ seed: saved({ time: "18:00", repeatWeekdays: true }) });
  await page.goto(`${BASE}/?at=2026-12-11T19:10:00`);
  await page.waitForTimeout(300);
  check("C15 friday passed", (await page.getAttribute("#app", "data-state")) === "passed");
  const cardText = await page.innerText("[data-card]");
  check("C15 names Monday 18:00", cardText.includes("Monday") && cardText.includes("18:00"), cardText.replace(/\s+/g, " ").slice(0, 120));
  check("C15 next weekday label", (await page.textContent('[data-variant="primary"]')) === "Use the next weekday");
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const label = await page.textContent(".event-time");
  check("C15 runway Monday label", (label ?? "").startsWith("Monday · 18:00"), label ?? "");
  const fig = await page.textContent("[data-figure]");
  check("C15 days format", /days/.test(fig ?? ""), fig ?? "");
  await page.screenshot({ path: `${OUT}/desktop-weekday.png` });
  await page.goto(`${BASE}/?at=2026-12-14T17:40:00`);
  await page.waitForTimeout(300);
  check("C16 monday 20 min", (await page.textContent("[data-figure]")) === "20 min", (await page.textContent("[data-figure]")) ?? "");
  await page.goto(`${BASE}/?at=2026-12-14T17:50:00`);
  await page.waitForTimeout(300);
  check("C16 monday cue", (await page.getAttribute("#app", "data-state")) === "cue");
  await context.close();
}

// 17. Midnight
{
  const { context, page } = await newPage({ seed: saved({ time: "00:10" }) });
  await page.goto(`${BASE}/?at=2026-12-07T23:49:30`);
  await page.waitForTimeout(400);
  check("C17 21 min before midnight", (await page.textContent("[data-figure]")) === "21 min", (await page.textContent("[data-figure]")) ?? "");
  await context.close();
}

// 20. Form past-time path and 00:10 acceptance
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/?at=2026-12-07T09:00:00`);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Project Sync");
  await page.fill("#event-time-input", "08:55");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const err = await page.textContent("#time-error");
  check("C20 past error", err === "08:55 has already passed today.", err ?? "");
  check("C20 aria invalid", (await page.getAttribute("#event-time-input", "aria-invalid")) === "true");
  check("C20 describedby", ((await page.getAttribute("#event-time-input", "aria-describedby")) || "").split(/\s+/).includes("time-error"));
  check("C20 primary use tomorrow", (await page.textContent('[data-variant="primary"]')) === "Use tomorrow");
  check("C20 name kept", (await page.inputValue("#event-name-input")) === "Project Sync");
  check("C20 nothing saved", (await page.evaluate((k) => localStorage.getItem(k), KEY)) === null);
  await page.screenshot({ path: `${OUT}/desktop-form-error.png` });
  await context.close();
}
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/?at=2026-12-07T23:49:30`);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Late call");
  await page.fill("#event-time-input", "00:10");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  check("C20 00:10 accepted", (await page.getAttribute("#app", "data-state")) !== "form", String(await page.getAttribute("#app", "data-state")));
  check("C20 00:10 figure", (await page.textContent("[data-figure]")) === "21 min", (await page.textContent("[data-figure]")) ?? "");
  await context.close();
}

// 22. aria-live mutations
{
  const { context, page } = await newPage({ seed: saved({ leadMinutes: 5 }) });
  await page.goto(`${BASE}/?at=2026-12-07T14:24:58`);
  await page.evaluate(() => {
    const el = document.querySelector('[aria-live="polite"]');
    window.__mutations = 0;
    new MutationObserver((m) => (window.__mutations += m.length)).observe(el, { childList: true, subtree: true });
  });
  await page.waitForTimeout(1200);
  const before = await page.evaluate(() => window.__mutations);
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => window.__mutations);
  check("C24 single live region", (await page.locator('[aria-live="polite"]').count()) === 1);
  check("C24 no per-second announcements", before === 0, `before=${before}`);
  check("C24 one cue announcement", after === 1, `after=${after}`);
  await context.close();
}

// 23/24. Reduced motion and mobile
{
  const { context, page } = await newPage({ reduced: true });
  await page.goto(BASE);
  await page.waitForTimeout(300);
  const dur = await page.evaluate(() => getComputedStyle(document.querySelector("[data-band-fill]")).transitionDuration);
  check("C23 reduced motion 0s", dur === "0s", dur);
  await context.close();
}
{
  for (const [state, seed, at] of [
    ["runway", null, null],
    ["form", null, null],
    ["cue", saved(), "2026-12-07T14:20:00"],
    ["passed", saved({ time: "14:00" }), "2026-12-07T18:05:00"],
  ]) {
    const { context, page } = await newPage({ width: 390, height: 760, seed });
    await page.goto(`${BASE}/${at ? `?at=${at}` : ""}`);
    await page.waitForTimeout(500);
    if (state === "form") await page.click('[data-action="open-form"]');
    await page.waitForTimeout(200);
    const primary = page.locator('[data-variant="primary"]').first();
    const box = await primary.boundingBox();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`C26 mobile ${state} primary above fold`, box !== null && box.y + box.height <= 760, JSON.stringify(box));
    if (state === "form") {
      const cancel = await page.locator('[data-action="cancel"]').boundingBox();
      check("C33 mobile cancel above fold", cancel !== null && cancel.y + cancel.height <= 760, JSON.stringify(cancel));
    }
    check(`C26 mobile ${state} no overflow`, overflow <= 0, String(overflow));
    await page.screenshot({ path: `${OUT}/mobile-${state}.png` });
    await context.close();
  }
}

// Long names at 390 px
{
  const future = new Date(Date.now() + 45 * 60000);
  future.setSeconds(0, 0);
  const time = `${String(future.getHours()).padStart(2, "0")}:${String(future.getMinutes()).padStart(2, "0")}`;
  const longName = "W".repeat(80);
  const { context, page } = await newPage({ width: 390, height: 760, seed: saved({ name: longName, time }) });
  await page.goto(BASE);
  await page.waitForTimeout(400);
  const box = await page.locator("[data-event-name]").boundingBox();
  const title = await page.getAttribute("[data-event-name]", "title");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const cardOverflow = await page.evaluate(() => {
    const c = document.querySelector("[data-card]");
    return c ? c.scrollWidth - c.clientWidth : 0;
  });
  check("C20 long name one line", box !== null && box.height < 40, JSON.stringify(box));
  check("C20 long name title", title === longName);
  check("C20 long name no overflow", overflow <= 0 && cardOverflow <= 0, `${overflow}/${cardOverflow}`);
  await page.screenshot({ path: `${OUT}/mobile-long-name.png` });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "W".repeat(120));
  await page.fill("#event-time-input", time);
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "{}").name, KEY);
  check("C20 120-char name accepted", String(stored).length === 120, String(String(stored).length));
  await context.close();
}

// Long format at 390 px
{
  const { context, page } = await newPage({ width: 390, height: 760, seed: saved({ time: "18:00", repeatWeekdays: true }) });
  await page.goto(`${BASE}/?at=2026-12-11T19:10:00`);
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const cardOverflow = await page.evaluate(() => {
    const c = document.querySelector("[data-card]");
    return c ? c.scrollWidth - c.clientWidth : 0;
  });
  check("C15 long format no mobile overflow", overflow <= 0 && cardOverflow <= 0, `${overflow}/${cardOverflow}`);
  check("C15 long format figure", /days/.test((await page.textContent("[data-figure]")) ?? ""));
  await page.screenshot({ path: `${OUT}/mobile-long-format.png` });
  await context.close();
}

// Desktop form fits 1366x625, switches are 44px, repeat label is honest
{
  const { context, page } = await newPage();
  await page.goto(`${BASE}/?at=2026-12-11T09:00:10`);
  await page.click('[data-action="open-form"]');
  await page.waitForTimeout(200);
  const start = await page.locator('[data-action="submit"]').boundingBox();
  const cancel = await page.locator('[data-action="cancel"]').boundingBox();
  check("C33 desktop start in fold", start !== null && start.y + start.height <= 625, JSON.stringify(start));
  check("C33 desktop cancel in fold", cancel !== null && cancel.y + cancel.height <= 625, JSON.stringify(cancel));
  const boxes = await page.$$eval('.switch input[type="checkbox"]', (els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return [Math.round(r.width), Math.round(r.height)];
  }));
  check("C26 switches 44x44", boxes.every(([w, h]) => w >= 44 && h >= 44), JSON.stringify(boxes));
  await page.screenshot({ path: `${OUT}/desktop-form.png` });
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.check('input[name="repeat"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const label = await page.textContent('[data-variant="primary"]');
  check("C20 repeat-on label", label === "Use the next weekday", label ?? "");
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const tl = await page.textContent(".event-time");
  check("C20 repeat-on saves next weekday", /^(Monday|Tuesday|Wednesday|Thursday|Friday) · 08:55$/.test(tl ?? ""), tl ?? "");
  await context.close();
}

// Now -> Set the next event goes straight to tomorrow without an error
{
  const { context, page } = await newPage({ seed: saved({ time: "14:00" }) });
  await page.goto(`${BASE}/?at=2026-12-07T14:10:00`);
  await page.waitForTimeout(300);
  await page.click('[data-action="next"]');
  await page.waitForTimeout(200);
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const state = await page.getAttribute("#app", "data-state");
  const label = await page.textContent(".event-time");
  check("Next flow saves next occurrence", state === "runway" && (label ?? "").startsWith("Tomorrow"), `${state} ${label}`);
  await context.close();
}

// 29. Chime spies
{
  const { context, page } = await newPage({ seed: saved({ chime: true }) });
  await page.addInitScript(() => {
    window.__audio = { contexts: 0, starts: 0 };
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor(...args) {
        super(...args);
        window.__audio.contexts += 1;
      }
    };
    const realStart = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.__audio.starts += 1;
      return realStart.apply(this, args);
    };
  });
  await page.goto(`${BASE}/?at=2026-12-07T14:20:00`);
  await page.waitForTimeout(600);
  const audio = await page.evaluate(() => window.__audio);
  check("C29 chime two tones", audio.contexts === 1 && audio.starts === 2, JSON.stringify(audio));
  check("C29 chime count", (await page.getAttribute("#app", "data-chime-count")) === "1");
  await context.close();
}

// 30. Storage throws
{
  const { context, page } = await newPage({ storageThrows: true });
  await page.goto(BASE);
  await page.waitForTimeout(400);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "No storage");
  const d = new Date(Date.now() + 40 * 60000);
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  await page.fill("#event-time-input", time);
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const warn = await page.textContent(".storage-note");
  check("C30 storage fallback sentence", (warn ?? "").includes("won't remember"), warn ?? "");
  check("C30 still runs", (await page.textContent("[data-event-name]")) === "No storage");
  await page.click('[data-action="preview"]');
  await page.waitForTimeout(200);
  await page.click('[data-action="back"]');
  check("C30 flow completes", (await page.getAttribute("#app", "data-state")) !== "form");
  await context.close();
}

// 31/32. Clean profile and network
{
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const requests = new Set();
  const origins = new Set();
  page.on("request", (r) => {
    const u = new URL(r.url());
    requests.add(r.url());
    origins.add(u.origin);
  });
  await page.goto(BASE);
  await page.waitForTimeout(500);
  const localOrigin = new URL(BASE).origin;
  check("C32 same-origin only", [...origins].every((o) => o === localOrigin), [...origins].join(","));
  const keys = await page.evaluate(() => Object.keys(localStorage));
  check("C31 no stray keys", keys.length === 0, JSON.stringify(keys));
  await context.close();
}

// 34/35. Forget and Keep
{
  const { context, page } = await newPage();
  await page.goto(BASE);
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Forgot me");
  const d = new Date(Date.now() + 40 * 60000);
  await page.fill("#event-time-input", `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  await page.click('[data-action="forget"]');
  await page.waitForTimeout(150);
  await page.click('[data-action="forget-keep"]');
  await page.waitForTimeout(150);
  const stillStored = await page.evaluate((k) => localStorage.getItem(k), KEY);
  check("C35 keep keeps event", stillStored !== null);
  check("C35 focus back on forget", (await page.evaluate(() => document.activeElement?.getAttribute("data-action"))) === "forget");
  await page.click('[data-action="forget"]');
  await page.waitForTimeout(150);
  await page.click('[data-action="forget-yes"]');
  await page.waitForTimeout(200);
  check("C34 example returns", (await page.textContent(".badge")) === "Example");
  check("C34 storage cleared", (await page.evaluate((k) => localStorage.getItem(k), KEY)) === null);
  check("C34 focus on use my own event", (await page.evaluate(() => document.activeElement?.getAttribute("data-action"))) === "open-form");
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(`${OUT}/checks.json`, JSON.stringify({ total: results.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log("FAILED:", failed.map((f) => f.name).join("; "));
  process.exit(1);
}
