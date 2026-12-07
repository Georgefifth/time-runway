// C1, C2, C3, C4, C33, C19, C20, C21, E2, E3, E4 — landing, preview, own event, form.
import {
  check, save, browser, open, iso, hm, withAt, accName, state, cardText, bodyText, LIVE, KEY,
} from "./lib.mjs";

const b = await browser();
const OUTDIR = "evidence/eval/slice-r1/shots";

// ---------------------------------------------------------------- C1
{
  const { page, ctx, errors, loadMs } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  // time to first complete first viewport
  const t0 = Date.now();
  await page.waitForFunction(() => {
    const btn = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Preview the 10-minute cue"));
    const fig = document.querySelector("[data-figure]");
    return btn && fig && fig.textContent.trim() === "12 min" && document.fonts.status === "loaded";
  }, null, { timeout: 5000 });
  const firstPaint = Date.now() - t0 + 0; // from goto return
  // layout stability: rect samples 1 s apart + CLS entries
  const rects = () =>
    page.evaluate(() =>
      ["h1", ".page-sub", '[data-card]', '[data-variant="primary"]', "[data-band]"].map((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { sel, x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, bottom: Math.round(r.bottom * 10) / 10 };
      }),
    );
  await page.evaluate(() => {
    window.__cls = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls.push(e.value);
    }).observe({ type: "layout-shift", buffered: true });
  });
  const r1 = await rects();
  await page.waitForTimeout(1000);
  const r2 = await rects();
  const cls = await page.evaluate(() => window.__cls);
  const shifted = r1.filter((a, i) => {
    const c = r2[i];
    return !a || !c || Math.abs(a.y - c.y) > 0.5 || Math.abs(a.h - c.h) > 0.5 || Math.abs(a.x - c.x) > 0.5;
  });
  const info = await page.evaluate(() => {
    const t = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
    const r = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { top: Math.round(b.top), bottom: Math.round(b.bottom), inFold: b.top >= 0 && b.bottom <= window.innerHeight };
    };
    const btn = [...document.querySelectorAll("button")].find((x) => x.textContent.includes("Preview the 10-minute cue"));
    return {
      h1: t("h1"),
      sub: t(".page-sub"),
      subWords: t(".page-sub")?.split(/\s+/).length,
      badge: t(".badge"),
      eventLine: t("#event-line")?.replace(/\s+/g, " "),
      eventName: t("[data-event-name]"),
      eventTime: t(".event-time"),
      figure: t("[data-figure]"),
      caption: t("[data-caption]"),
      bandNow: t("[data-now-marker]"),
      flag: t("[data-lead-flag]"),
      sample: t(".card-note"),
      btnText: btn?.innerText.trim(),
      btnVariant: btn?.getAttribute("data-variant"),
      rects: {
        h1: r("h1"), sub: r(".page-sub"), card: r("[data-card]"),
        primary: r('[data-variant="primary"]'), band: r("[data-band]"),
        sample: r(".card-note"), badge: r(".badge"), event: r("#event-line"),
        caption: r("[data-caption]"), flag: r("[data-lead-flag]"), now: r("[data-now-marker]"),
      },
      state: document.querySelector("#app").dataset.state,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  const foldOk = Object.entries(info.rects).every(([, v]) => !v || v.inFold);
  check("C1 h1 + pinned 24-word subline", info.h1 === "See how long until your next event." && info.subWords === 24, `${info.subWords} words`);
  check("C1 Example badge + Standup · 14:19", info.badge === "Example" && info.eventName === "Standup" && info.eventTime === "14:19", `${info.badge} / ${info.eventLine}`);
  check("C1 figure 12 min + caption left until Standup", info.figure === "12 min" && info.caption === "left until Standup");
  check("C1 Now label + lead flag 10 min", info.bandNow === "Now" && info.flag === "10 min", `${info.bandNow}/${info.flag}`);
  check("C1 sample line + Preview button", info.sample === "This is a sample. Your own event stays in this browser." && info.btnText === "Preview the 10-minute cue" && info.btnVariant === "primary");
  check("C1 everything in first viewport at 1366x625", foldOk, JSON.stringify(info.rects));
  check("C1 renders within 3 s", firstPaint < 3000, `${firstPaint} ms after goto; load ${loadMs} ms`);
  check("C1 no layout shift for 1 s after", shifted.length === 0 && (!cls.length || Math.max(...cls) < 0.01), `CLS=${JSON.stringify(cls)}; moved=${shifted.map((s) => s.sel).join(",")}`);
  check("C1 no console errors", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: `${OUTDIR}/C1-runway-1366.png` });

  // ---------------------------------------------------------------- C2 preview
  const tPrev = Date.now();
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 2000 });
  const prev = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    const inst = [...card.querySelectorAll('[data-role="instruction"]')];
    const prim = [...card.querySelectorAll('[data-variant="primary"]')];
    return {
      state: document.querySelector("#app").dataset.state,
      preview: document.querySelector("#app").dataset.cuePreview,
      sentence: card.querySelector("#cue-sentence")?.textContent,
      instr: inst.length,
      instrText: inst[0]?.textContent ?? "",
      primaries: prim.length,
      primaryName: prim[0]?.innerText.trim(),
      hasSwitched: [...document.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() === "I've switched"),
      hasPreviewNote: card.innerText.includes("This is a preview."),
      bg: getComputedStyle(card).backgroundColor,
      inner: card.innerText,
    };
  });
  const shownIn = Date.now() - tPrev;
  await page.waitForTimeout(1500);
  const text15 = await cardText(page);
  await page.waitForTimeout(1500);
  const text30 = await cardText(page);
  check("C2 preview shown within 2 s", shownIn < 2000 && prev.state === "cue" && prev.preview === "true", `${shownIn} ms, data-cue-preview=${prev.preview}`);
  check("C2 preview sentence + This is a preview.", prev.sentence === "Standup is in 10 minutes." && prev.hasPreviewNote, prev.sentence);
  check("C2 exactly one instruction <=120 chars ending in one full stop", prev.instr === 1 && prev.instrText.length <= 120 && /[^.!?][.!?]$/.test(prev.instrText) && !/[.]{2,}/.test(prev.instrText), `${prev.instrText.length} chars: ${prev.instrText}`);
  check("C2 exactly one primary named Back to the runway", prev.primaries === 1 && prev.primaryName === "Back to the runway", prev.primaryName);
  check("C2 no I've switched in preview", prev.hasSwitched === false);
  check("C2 innerText stable at +1.5 s and +3.0 s", text15 === text30 && text15 === prev.inner, `${text15.length} vs ${text30.length}`);
  await page.screenshot({ path: `${OUTDIR}/C2-preview-1366.png` });

  // ---------------------------------------------------------------- C3 back to runway
  const before = { time: info.eventTime };
  await page.click('[data-action="back"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 2000 });
  const back = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    badge: document.querySelector(".badge")?.textContent,
    time: document.querySelector(".event-time")?.textContent,
    figure: document.querySelector("[data-figure]")?.textContent,
    focus: document.activeElement?.innerText?.trim(),
    caption: document.querySelector("[data-caption]")?.textContent,
  }));
  check("C3 back returns Example runway with unchanged clock", back.badge === "Example" && back.time === before.time, `${back.time} vs ${before.time}`);
  check("C3 figure equals ceiling of remaining (12 min)", back.figure === "12 min", back.figure);
  check("C3 focus is Preview the 10-minute cue", back.focus === "Preview the 10-minute cue", back.focus);
  await page.screenshot({ path: `${OUTDIR}/C3-back-1366.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C4 own event, real clock
{
  const { page, ctx, errors } = await open(b, {});
  const t0 = Date.now();
  await page.click('[data-action="open-form"]');
  const nowD = new Date();
  const next5 = new Date(nowD);
  next5.setSeconds(0, 0);
  next5.setMinutes(next5.getMinutes() + (5 - (next5.getMinutes() % 5 || 5)) % 5);
  // ensure at least 30 min ahead
  while (next5.getTime() - Date.now() < 30 * 60000) next5.setMinutes(next5.getMinutes() + 5);
  const timeStr = hm(next5);
  const name = "Budget review";
  await page.fill("#event-name-input", name);
  await page.fill("#event-time-input", timeStr);
  await page.click('[data-lead="10"]');
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const el = await page.evaluate(() => ({
    name: document.querySelector("[data-event-name]")?.textContent,
    time: document.querySelector(".event-time")?.textContent,
    badge: document.querySelector(".badge")?.textContent,
    note: document.querySelector(".card-note")?.textContent,
    figure: document.querySelector("[data-figure]")?.textContent,
    button: document.querySelector('[data-action="preview"]')?.innerText.trim(),
    title: document.querySelector("[data-event-name]")?.getAttribute("title"),
  }));
  const expectedMin = (next5.getTime() - Date.now()) / 60000;
  const shownMin = parseInt(el.figure, 10);
  check("C4 own event name + HH:MM on card", el.name === name && el.time === timeStr, `${el.name} / ${el.time} (typing ${timeStr})`);
  check("C4 no Example badge, shows Your event + saved line", el.badge === "Your event" && el.note.startsWith("Saved in this browser only"), `${el.badge} / ${el.note}`);
  check("C4 figure within 1 min of (event - Date.now())/60000", Math.abs(shownMin - expectedMin) <= 1, `shown ${shownMin}, expected ${expectedMin.toFixed(2)}`);
  check("C4 setup time for evaluator's own event", true, `${Date.now() - t0} ms from open-form to runway`);
  await page.screenshot({ path: `${OUTDIR}/C4-own-event-1366.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C33 form in first viewport + setup time
{
  const out = {};
  for (const [label, w, h] of [["1366", 1366, 625], ["390", 390, 760]]) {
    const { page, ctx } = await open(b, { width: w, height: h });
    const t0 = Date.now();
    await page.click('[data-action="open-form"]');
    await page.waitForTimeout(150);
    const info = await page.evaluate(() => {
      const rect = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { top: Math.round(b.top), bottom: Math.round(b.bottom), inFold: b.top >= 0 && b.bottom <= window.innerHeight, w: Math.round(b.width), h: Math.round(b.height) };
      };
      return {
        name: rect("#event-name-input"),
        time: rect("#event-time-input"),
        chips: [...document.querySelectorAll('[data-action="lead"]')].map((e) => ({ text: e.textContent.trim(), checked: e.getAttribute("aria-checked"), r: (() => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), inFold: b.top >= 0 && b.bottom <= window.innerHeight, w: Math.round(b.width), h: Math.round(b.height) }; })() })),
        start: rect('[data-action="submit"]'),
        cancel: rect('[data-action="cancel"]'),
        startText: document.querySelector('[data-action="submit"]')?.innerText.trim(),
        cancelText: document.querySelector('[data-action="cancel"]')?.innerText.trim(),
      };
    });
    out[label] = info;
    // complete the flow with the evaluator's own event
    const d = new Date();
    d.setMinutes(d.getMinutes() + 40, 0, 0);
    await page.fill("#event-name-input", "Vendor call");
    await page.fill("#event-time-input", hm(d));
    await page.click('[data-action="submit"]');
    await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
    out[label].setupMs = Date.now() - t0;
    out[label].resultState = await state(page);
    await page.screenshot({ path: `${OUTDIR}/C33-form-${label}.png` });
    await ctx.close();
  }
  for (const l of ["1366", "390"]) {
    const i = out[l];
    const chipsOk = i.chips.length === 3 && i.chips.map((c) => c.text).join(",") === "5 min,10 min,15 min" && i.chips.filter((c) => c.checked === "true").map((c) => c.text).join(",") === "10 min";
    check(`C33 ${l}: name, time, three chips (10 selected), Start, Cancel all in first viewport`,
      i.name?.inFold && i.time?.inFold && chipsOk && i.chips.every((c) => c.r.inFold) && i.start?.inFold && i.cancel?.inFold && i.startText === "Start the runway" && i.cancelText === "Cancel",
      JSON.stringify({ name: i.name, time: i.time, chips: i.chips.map((c) => [c.text, c.checked, c.r.inFold]), start: i.start, cancel: i.cancel }));
    check(`C33 ${l}: click to running runway under 30 s`, i.setupMs < 30000 && i.resultState === "runway", `${i.setupMs} ms`);
  }
}

// ---------------------------------------------------------------- C19 validation
{
  const { page, ctx, errors } = await open(b);
  await page.click('[data-action="open-form"]');
  await page.evaluate(() => localStorage.clear());
  await page.click('[data-action="submit"]');
  const emptyName = await page.evaluate(() => {
    const f = document.querySelector("#event-name-input");
    return {
      msg: document.querySelector(".field-error")?.textContent,
      ad: f?.getAttribute("aria-describedby"),
      inv: f?.getAttribute("aria-invalid"),
      focus: document.activeElement?.id,
      button: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
      ls: localStorage.getItem("time-runway/event-v1"),
    };
  });
  check("C19 empty name: message, aria-invalid, describedby, focus", emptyName.msg === "Give your event a name." && emptyName.inv === "true" && emptyName.ad === "name-error" && emptyName.focus === "event-name-input" && emptyName.ls === null, JSON.stringify(emptyName));
  await page.fill("#event-name-input", "Budget review");
  await page.click('[data-action="submit"]');
  const emptyTime = await page.evaluate(() => {
    const f = document.querySelector("#event-time-input");
    return {
      msg: document.querySelector(".field-error")?.textContent,
      ad: f?.getAttribute("aria-describedby"),
      inv: f?.getAttribute("aria-invalid"),
      focus: document.activeElement?.id,
      ls: localStorage.getItem("time-runway/event-v1"),
      nameKept: document.querySelector("#event-name-input")?.value,
    };
  });
  check("C19 empty time: message + aria wiring + focus, nothing saved", emptyTime.msg === "Choose the time it starts." && emptyTime.ad === "time-error" && emptyTime.inv === "true" && emptyTime.focus === "event-time-input" && emptyTime.ls === null && emptyTime.nameKept === "Budget review", JSON.stringify(emptyTime));
  check("C19 no console errors", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: `${OUTDIR}/C19-form-empty.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C20 past time (repeat off)
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 9, 0, 10) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.click('[data-action="submit"]');
  const err = await page.evaluate(() => ({
    msg: document.querySelector(".field-error")?.textContent,
    ad: document.querySelector("#event-time-input")?.getAttribute("aria-describedby"),
    btn: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
    name: document.querySelector("#event-name-input")?.value,
    time: document.querySelector("#event-time-input")?.value,
    ls: localStorage.getItem("time-runway/event-v1"),
    state: document.querySelector("#app").dataset.state,
  }));
  check("C20 past time: message linked, nothing saved, Use tomorrow primary", err.msg === "08:55 has already passed today." && err.ad === "time-error" && err.btn === "Use tomorrow" && !err.ls, JSON.stringify(err));
  check("C20 typed name and time kept", err.name === "Budget review" && err.time === "08:55");
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    figure: document.querySelector("[data-figure]")?.textContent,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
  }));
  check("C20 Use tomorrow saves one day later and shows Tomorrow · 08:55", after.state === "runway" && after.line.includes("Tomorrow") && after.line.includes("08:55") && after.saved.date, JSON.stringify(after));
  await page.screenshot({ path: `${OUTDIR}/C20-past-time.png` });
  await ctx.close();
}

// C20b repeat on: primary is "Use the next weekday"
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 11, 9, 0, 10) }); // Friday
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "08:55");
  await page.check('input[name="repeat"]');
  await page.click('[data-action="submit"]');
  const btn = await page.evaluate(() => document.querySelector('[data-variant="primary"]')?.innerText.trim());
  check("C20 repeat on: primary reads Use the next weekday", btn === "Use the next weekday", btn);
  await ctx.close();
}
// C20c 00:10 at 23:49 accepted as next day
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 23, 49, 10) });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "00:10");
  await page.click('[data-action="submit"]');
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    figure: document.querySelector("[data-figure]")?.textContent,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    err: document.querySelector(".field-error")?.textContent ?? null,
  }));
  check("C20d 00:10 at 23:49 accepted as next day, figure 21 min", r.state === "runway" && r.figure === "21 min" && !r.err, JSON.stringify(r));
  await ctx.close();
}

// ---------------------------------------------------------------- C21 long names at 390
for (const [n, expected] of [[80, "one line"], [120, "accepted"]]) {
  const name = "W".repeat(n);
  const { page, ctx } = await open(b, { width: 390, height: 760 });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", name);
  const d = new Date();
  d.setMinutes(d.getMinutes() + 45, 0, 0);
  await page.fill("#event-time-input", hm(d));
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const r = await page.evaluate(() => {
    const el = document.querySelector("[data-event-name]");
    const card = document.querySelector("[data-card]");
    const r = el.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(el).lineHeight);
    return {
      scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
      cardScroll: card.scrollWidth, cardClient: card.clientWidth,
      h: Math.round(r.height), lh: Math.round(lh), title: el.getAttribute("title"), text: el.textContent,
    };
  });
  const oneLine = r.h <= r.lh * 1.5;
  const ok = oneLine && r.scrollW <= r.clientW && r.cardScroll <= r.cardClient && r.title === name && r.text === name;
  check(`C21 ${n}-char name on one line at 390, no overflow, full string in title`, ok, JSON.stringify({ ...r, titleLen: r.title?.length }));
  await page.screenshot({ path: `${OUTDIR}/C21-name-${n}.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- E2 lead chip changes flag + stored value + cue uses remaining
{
  const at = iso(2026, 12, 7, 14, 7, 30);
  const { page, ctx } = await open(b, { at });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  // event 34 min ahead of the test clock, lead 15 -> cue now
  const ev = new Date(2026, 11, 7, 14, 41, 0);
  await page.fill("#event-time-input", hm(ev));
  await page.click('[data-lead="15"]');
  const chips = await page.evaluate(() => [...document.querySelectorAll('[data-action="lead"]')].map((c) => [c.textContent.trim(), c.getAttribute("aria-checked")]));
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const run = await page.evaluate(() => ({
    flag: document.querySelector("[data-lead-flag]")?.textContent.trim(),
    figure: document.querySelector("[data-figure]")?.textContent,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
    button: document.querySelector('[data-action="preview"]')?.innerText.trim(),
  }));
  check("E2 chosen lead chip shows in flag and stored value", chips.filter((c) => c[1] === "true").map((c) => c[0]).join() === "15 min" && run.flag === "15 min" && run.saved.leadMinutes === 15, `${JSON.stringify(chips)} flag=${run.flag} stored=${run.saved.leadMinutes}`);
  check("E2 primary preview button follows the lead", run.button === "Preview the 15-minute cue", run.button);
  await ctx.close();
}
// E2b event 3 min ahead with lead 15 -> cue immediately, sentence uses remaining
{
  const at = iso(2026, 12, 7, 14, 10, 0);
  const { page, ctx } = await open(b, { at });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:13");
  await page.click('[data-lead="15"]');
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="cue"]', { timeout: 3000 });
  const r = await page.evaluate(() => ({
    sentence: document.querySelector("#cue-sentence")?.textContent,
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
    figure: document.querySelector("[data-figure]")?.textContent ?? null,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
  }));
  check("E2b lead 15 on a 3-minute event: cue at once, sentence uses remaining", r.sentence === "Budget review is in 3 minutes." && r.primary === "I've switched", JSON.stringify(r));
  await ctx.close();
}
// E3 3-minute event with a 10-minute lead: immediate cue, no negative figure, no runway sample
{
  const at = iso(2026, 12, 7, 14, 10, 0);
  const { page, ctx } = await open(b, { at });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", "Budget review");
  await page.fill("#event-time-input", "14:13");
  await page.click('[data-action="submit"]');
  const samples = [];
  for (let i = 0; i < 8; i++) {
    samples.push(await page.evaluate(() => ({ s: document.querySelector("#app").dataset.state, f: document.querySelector("[data-figure]")?.textContent ?? null })));
    await page.waitForTimeout(250);
  }
  const cue = await page.evaluate(() => ({
    sentence: document.querySelector("#cue-sentence")?.textContent,
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  }));
  const neg = samples.some((x) => x.f && /-/.test(x.f));
  check("E3 immediate cue from a 3-minute event, no runway sample, no negative figure", samples.every((x) => x.s === "cue") && !neg && /is in [23] minutes\.$/.test(cue.sentence ?? "") && cue.primaries.join() === "I've switched", `${JSON.stringify(samples)} ${JSON.stringify(cue)}`);
  await ctx.close();
}

// ---------------------------------------------------------------- E4 XSS name
{
  const bad = '<script>alert(1)</script> "quoted"';
  const { page, ctx, errors } = await open(b);
  let dialogs = 0;
  page.on("dialog", async (d) => { dialogs++; await d.dismiss(); });
  await page.click('[data-action="open-form"]');
  await page.fill("#event-name-input", bad);
  const d = new Date();
  d.setMinutes(d.getMinutes() + 50, 0, 0);
  await page.fill("#event-time-input", hm(d));
  await page.click('[data-action="submit"]');
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const r = await page.evaluate(() => ({
    shown: document.querySelector("[data-event-name]")?.textContent,
    title: document.querySelector("[data-event-name]")?.getAttribute("title"),
    stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}").name,
    scripts: [...document.querySelectorAll("[data-card] script")].length,
    caption: document.querySelector("[data-caption]")?.textContent,
  }));
  check("E4 script-tag name renders as literal text, round-trips, no execution", r.shown === bad && r.title === bad && r.stored === bad && r.scripts === 0 && dialogs === 0 && errors.length === 0, JSON.stringify({ ...r, dialogs, errors }));
  await page.screenshot({ path: `${OUTDIR}/E4-xss-name.png`, fullPage: true });
  await ctx.close();
}

const failed = save("t1-landing.json");
await b.close();
process.exit(failed ? 1 : 0);
