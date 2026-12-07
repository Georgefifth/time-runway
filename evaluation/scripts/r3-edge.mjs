// Round 3 edge probes: empty fields, long names, hostile name, double submit,
// back button, refresh mid-action, 200% zoom, example regeneration.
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
  fs.writeFileSync(`${OUT}/edge.json`, JSON.stringify(results, null, 2));
};
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const browser = await chromium.launch();

async function open({ at = iso(2026, 12, 11, 14, 7, 1), width = 1366, height = 625, seed = null, deviceScaleFactor = 1 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor });
  await ctx.addInitScript(({ key, seed }) => {
    try {
      if (!sessionStorage.getItem("__seeded__")) {
        localStorage.removeItem(key);
        if (seed) localStorage.setItem(key, JSON.stringify(seed));
        sessionStorage.setItem("__seeded__", "1");
      }
    } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("dialog", async (d) => { errors.push("DIALOG " + d.message()); await d.dismiss(); });
  await page.goto(`${LIVE}?at=${encodeURIComponent(at)}`, { waitUntil: "load" });
  await page.waitForTimeout(100);
  return { ctx, page, errors };
}

// C19 empty name then empty time
{
  const { ctx, page, errors } = await open({});
  await page.click('[data-action="open-form"]');
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(120);
  const name = await page.evaluate(() => ({
    msg: document.querySelector("#name-error")?.innerText,
    invalid: document.querySelector("#event-name-input").getAttribute("aria-invalid"),
    described: document.querySelector("#event-name-input").getAttribute("aria-describedby"),
    focus: document.activeElement?.id,
    stored: localStorage.getItem("time-runway/event-v1"),
  }));
  check("C19: empty name → 'Give your event a name.', aria-invalid, describedby, focus back, nothing saved", name.msg === "Give your event a name." && name.invalid === "true" && name.described === "name-error" && name.focus === "event-name-input" && name.stored === null, JSON.stringify(name));
  await page.fill("#event-name-input", "Budget review");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(120);
  const time = await page.evaluate(() => ({
    msg: document.querySelector("#time-error")?.innerText,
    invalid: document.querySelector("#event-time-input").getAttribute("aria-invalid"),
    described: document.querySelector("#event-time-input").getAttribute("aria-describedby"),
    focus: document.activeElement?.id,
    nameVal: document.querySelector("#event-name-input")?.value,
  }));
  check("C19: empty time → 'Choose the time it starts.', aria-invalid, describedby, focus back, name kept", time.msg === "Choose the time it starts." && time.invalid === "true" && time.described === "time-error" && time.focus === "event-time-input" && time.nameVal === "Budget review", JSON.stringify(time));
  await page.screenshot({ path: `${OUT}/shots/edge-empty-time.png` });
  check("edge: no console errors on validation paths", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// C21 80 and 120 character names at 390
for (const n of [80, 120]) {
  const { ctx, page } = await open({ width: 390, height: 760 });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "W".repeat(n));
  await page.fill("#event-time-input", "15:30");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const m = await page.evaluate(() => {
    const el = document.querySelector("[data-event-name]");
    const card = document.querySelector("[data-card]");
    const r = el.getBoundingClientRect();
    return {
      lines: Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight)),
      docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      cardOverflow: card.scrollWidth > card.clientWidth,
      title: el.getAttribute("title"),
      text: el.innerText,
      height: Math.round(r.height),
      lineHeight: getComputedStyle(el).lineHeight,
      storedLen: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null")?.name?.length,
    };
  });
  check(`C21: ${n}-char name at 390 → no overflow${n === 80 ? ", one line" : ""}, full string in title and storage`, !m.docOverflow && !m.cardOverflow && m.title?.length === n && m.storedLen === n && (n === 120 || m.lines === 1), JSON.stringify({ ...m, title: m.title?.slice(0, 12) + "…", text: m.text.slice(0, 12) + "…" }));
  await page.screenshot({ path: `${OUT}/shots/edge-name-${n}-390.png` });
  await ctx.close();
}

// E4 hostile name
{
  const { ctx, page, errors } = await open({});
  const evil = `<script>alert(1)</script> and a "quote"`;
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", evil);
  await page.fill("#event-time-input", "15:30");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(150);
  const m = await page.evaluate(() => ({
    text: document.querySelector("[data-event-name]")?.innerText,
    title: document.querySelector("[data-event-name]")?.getAttribute("title"),
    caption: document.querySelector("[data-caption]")?.innerText,
    scripts: document.querySelectorAll("#app script, [data-card] script").length,
    allScripts: document.querySelectorAll("script").length,
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null")?.name,
  }));
  check("E4: hostile name renders as literal text, no script node, no dialog, round-trips in storage", m.text === evil && m.title === evil && m.scripts === 0 && m.stored === evil && !errors.some((e) => e.startsWith("DIALOG")), JSON.stringify({ ...m, text: "…", scripts: m.scripts }));
  await page.screenshot({ path: `${OUT}/shots/edge-xss.png` });
  await ctx.close();
}

// double click submit + refresh mid-action + back button
{
  const { ctx, page } = await open({});
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "15:30");
  await page.dblclick('[data-action="submit"]');
  await page.waitForTimeout(300);
  const dbl = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"), card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | ") }));
  check("edge: double-click on Start the runway saves once and lands on the runway", dbl.state === "runway" && dbl.stored?.name === "Budget review" && dbl.stored?.time === "15:30", JSON.stringify(dbl).slice(0, 200));
  await page.reload({ waitUntil: "load" });
  const afterReload = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "), badge: document.querySelector(".badge")?.innerText }));
  check("persistence: reload mid-flow keeps the saved event and its runway", afterReload.state === "runway" && afterReload.badge === "Your event" && afterReload.card.includes("Budget review"), JSON.stringify(afterReload).slice(0, 200));
  await page.goBack({ waitUntil: "load" }).catch(() => {});
  await page.waitForTimeout(400);
  const back = await page.evaluate(() => {
    const app = document.querySelector("#app");
    return { state: app?.dataset.state ?? "no #app", card: document.querySelector("[data-card]")?.innerText?.replace(/\n+/g, " | ") ?? "", url: location.href };
  }).catch((e) => ({ state: "evaluate failed", err: String(e) }));
  check("edge: browser Back does not break the page", back.state === "runway" && back.card.length > 0, JSON.stringify(back).slice(0, 200));
  await ctx.close();
}

// refresh while the form has unsaved input
{
  const { ctx, page } = await open({});
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Half typed");
  await page.reload({ waitUntil: "load" });
  const r = await page.evaluate(() => ({ state: document.querySelector("#app").dataset.state, badge: document.querySelector(".badge")?.innerText, stored: localStorage.getItem("time-runway/event-v1") }));
  check("edge: refresh with a half-filled form returns to the Example, nothing saved", r.state === "runway" && r.badge === "Example" && r.stored === null, JSON.stringify(r));
  await ctx.close();
}

// 200% zoom at 1366 wide (CSS pixels halve)
{
  const { ctx, page } = await open({ width: 683, height: 313 });
  const m = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, primaryBottom: Math.round(document.querySelector('[data-variant="primary"]').getBoundingClientRect().bottom), innerH: innerHeight, font: getComputedStyle(document.querySelector(".page-sub")).fontSize }));
  check("edge: 200% zoom (683x313 CSS px) has no horizontal overflow and the page still renders", !m.overflow && m.font === "16px", JSON.stringify(m));
  await page.screenshot({ path: `${OUT}/shots/edge-zoom200.png` });
  await ctx.close();
}

// example regeneration: leave the example open past its own lead
{
  const { ctx, page } = await open({ at: iso(2026, 12, 11, 15, 0, 0) });
  const t0 = Date.now();
  const samples = [];
  for (let i = 0; i < 26; i++) {
    samples.push(await page.evaluate(() => ({
      s: document.querySelector("#app").dataset.state,
      card: document.querySelector("[data-card]").innerText.replace(/\n+/g, " | "),
    })));
    await page.waitForTimeout(5000);
  }
  const elapsed = Math.round((Date.now() - t0) / 1000);
  const states = [...new Set(samples.map((s) => s.s))];
  const last = samples[samples.length - 1];
  check(`E1: example left open ${elapsed} s never leaves the runway and still reads a live 12-minute window`, states.length === 1 && states[0] === "runway" && /1[01] min|12 min/.test(last.card), JSON.stringify({ states, last: last.card.slice(0, 120) }));
  fs.writeFileSync(`${OUT}/example-watch.json`, JSON.stringify(samples, null, 2));
  await page.screenshot({ path: `${OUT}/shots/edge-example-after.png` });
  await ctx.close();
}

fs.writeFileSync(`${OUT}/edge.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
await browser.close();
