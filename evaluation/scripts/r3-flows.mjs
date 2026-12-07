// Round 3: the "Set the next event" prefill path, C10/C11 via the UI, clean profile,
// and one more attempt at C18 (hidden tab).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  fs.writeFileSync(`${OUT}/flows.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });
const browser = await chromium.launch();

async function open({ at = null, seed = null, init = null, seedOnce = true }) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 625 } });
  await ctx.addInitScript(({ key, seed, once }) => {
    try {
      if (!once || !sessionStorage.getItem("__seeded__")) {
        localStorage.removeItem(key);
        if (seed) localStorage.setItem(key, JSON.stringify(seed));
        if (once) sessionStorage.setItem("__seeded__", "1");
      }
    } catch {}
  }, { key: KEY, seed, once: seedOnce });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE, { waitUntil: "load" });
  await page.waitForTimeout(120);
  return { ctx, page, errors };
}

// "Set the next event" from Now (event 10 min ago) must prefill the next occurrence
{
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "14:20" }) });
  await page.click('[data-action="next"]');
  await page.waitForTimeout(150);
  const form = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, name: document.querySelector("#event-name-input")?.value, time: document.querySelector("#event-time-input")?.value, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"), error: document.querySelector(".field-error")?.innerText }));
  check("Now → 'Set the next event' opens the form aimed at the next occurrence and saves it in one submit (no 'already passed' error)", form.state === "form" && form.name === "Project Sync" && after.state === "runway" && !after.error && /Tomorrow · 14:20/.test(after.card) && after.stored?.date === "2026-12-12", JSON.stringify({ form, after: { state: after.state, card: after.card.slice(0, 80), error: after.error, date: after.stored?.date } }));
  await page.screenshot({ path: `${OUT}/shots/flow-next-from-now.png` });
  check("flow: no console errors", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
// Same from Switched
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 19, 58), seed: SEED() });
  await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
  await page.click('[data-action="ack"]');
  await page.click('[data-action="next"]');
  await page.waitForTimeout(150);
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), error: document.querySelector(".field-error")?.innerText }));
  check("Switched → 'Set the next event' saves the next occurrence in one submit", after.state === "runway" && !after.error && /Tomorrow · 14:30/.test(after.card), JSON.stringify(after).slice(0, 200));
  await ctx.close();
}
// Same from Passed → "Choose another time"
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "10:34" }) });
  const passed = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, ghost: [...document.querySelectorAll("button")].map((b) => b.innerText.trim()) }));
  await page.getByRole("button", { name: "Choose another time" }).click();
  await page.waitForTimeout(150);
  const form = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, time: document.querySelector("#event-time-input")?.value, name: document.querySelector("#event-name-input")?.value, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim() }));
  await page.screenshot({ path: `${OUT}/shots/flow-passed-chosen-1366.png` });
  await page.click('[data-variant="primary"]');
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), error: document.querySelector(".field-error")?.innerText, stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null") }));
  check("Passed → 'Choose another time' opens the form aimed at the next occurrence and saves without an error", passed.state === "passed" && form.state === "form" && form.primary === "Start the runway" && form.time === "10:34" && form.name === "Project Sync" && after.state === "runway" && !after.error && /Tomorrow · 10:34/.test(after.card) && after.stored?.date === "2026-12-12", JSON.stringify({ passed, form, after: after.card.slice(0, 90), error: after.error, date: after.stored?.date }));
  await page.screenshot({ path: `${OUT}/shots/flow-passed-saved-1366.png` });
  await ctx.close();
}

// C10/C11 through the UI: lead 15 + repeat, reload, stored values
{
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 14, 7, 1) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Design review");
  await page.fill("#event-time-input", "15:30");
  await page.click('[data-lead="15"]');
  await page.check('input[name="repeat"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(200);
  const saved = await page.evaluate(() => ({ badge: document.querySelector(".badge")?.innerText, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(), note: document.querySelector(".card-note")?.innerText, keys: Object.keys(localStorage), stored: JSON.parse(localStorage.getItem("time-runway/event-v1")) }));
  check("C10: saved runway reads 'Your event', 'Preview the 15-minute cue', 'Saved in this browser only'", saved.badge === "Your event" && saved.primary === "Preview the 15-minute cue" && /Saved in this browser only/.test(saved.note), JSON.stringify(saved).slice(0, 220));
  await page.click('[data-action="preview"]');
  await page.waitForTimeout(150);
  const prev = await page.evaluate(() => ({ card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), bg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor, primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()) }));
  check("C10: preview carries the saved name and '15 minutes' on the white surface, one primary", /Design review is in 15 minutes\./.test(prev.card) && prev.bg === "rgb(255, 255, 255)" && prev.primaries.length === 1 && prev.primaries[0] === "Back to the runway", JSON.stringify(prev).slice(0, 220));
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(150);
  const back = await page.evaluate(() => ({ name: document.querySelector("[data-event-name]")?.innerText, time: document.querySelector(".event-time")?.innerText, badge: document.querySelector(".badge")?.innerText, primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(), flag: document.querySelector("[data-lead-flag]")?.innerText, stored: JSON.parse(localStorage.getItem("time-runway/event-v1")), keys: Object.keys(localStorage) }));
  check("C11: reload returns name, time, lead 15 and repeat; no badge; one storage key; same four values", back.name === "Design review" && back.time === "15:30" && back.badge === "Your event" && back.flag === "15 min" && back.stored.leadMinutes === 15 && back.stored.repeatWeekdays === true && back.keys.length === 1 && back.keys[0] === KEY, JSON.stringify(back).slice(0, 260));
  check("C11: no console errors after reload", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// C31 clean profile: no permission calls, no beforeinstallprompt, only one key
{
  const init = () => {
    window.__perms = 0; window.__bip = 0;
    const q = navigator.permissions?.query?.bind(navigator.permissions);
    if (q) navigator.permissions.query = (...a) => { window.__perms++; return q(...a); };
    window.addEventListener("beforeinstallprompt", () => { window.__bip++; });
  };
  const { ctx, page, errors } = await open({ at: iso(2026, 12, 11, 14, 7, 1), init });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:30");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  await page.click('[data-action="preview"]');
  await page.click('[data-action="back"]');
  const m = await page.evaluate(() => ({ perms: window.__perms, bip: window.__bip, keys: Object.keys(localStorage), body: document.body.innerText }));
  check("C31: clean profile → 0 permission queries, 0 beforeinstallprompt, one key, no account wording", m.perms === 0 && m.bip === 0 && m.keys.length === 1 && !/sign in|log in|create account|sign up/i.test(m.body), JSON.stringify({ ...m, body: undefined }));
  check("C31: no console errors", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// C18: one more attempt to make document.hidden true
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 14, 19, 40), seed: SEED() });
  const cdp = await ctx.newCDPSession(page);
  const attempts = [];
  try { await cdp.send("Page.setWebLifecycleState", { state: "frozen" }); } catch (e) { attempts.push("frozen failed " + String(e).slice(0, 60)); }
  await page.waitForTimeout(500);
  attempts.push({ frozen: await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState })) });
  try { await cdp.send("Page.setWebLifecycleState", { state: "active" }); } catch {}
  const page2 = await ctx.newPage();
  await page2.goto(LIVE, { waitUntil: "domcontentloaded" });
  await page2.bringToFront();
  await page.waitForTimeout(500);
  attempts.push({ secondTab: await page.evaluate(() => ({ hidden: document.hidden, vis: document.visibilityState })) });
  const hidden = attempts.some((a) => a.frozen?.hidden === true || a.secondTab?.hidden === true);
  check("C18: document.hidden can be forced in this environment", false, JSON.stringify(attempts) + " → BLOCKED, the background-tab behaviour stays unproven");
  fs.writeFileSync(`${OUT}/c18-hidden.json`, JSON.stringify({ attempts, hidden }, null, 2));
  await ctx.close();
}

fs.writeFileSync(`${OUT}/flows.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
