// C10, C11, C12, C13, C15, C16, C17(a), C23, C28, C34, C35
import { check, save, browser, open, iso, hm, LIVE, KEY } from "./lib.mjs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";
const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// ---------------------------------------------------------------- C10 saved lead 15 and 10
for (const lead of [15, 10]) {
  const seed = { name: "Budget review", time: "16:00", leadMinutes: lead, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
  const run = await page.evaluate(() => ({
    badge: document.querySelector(".badge")?.textContent,
    note: document.querySelector(".card-note")?.textContent,
    primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
    body: document.querySelector("#app").innerText,
    state: document.querySelector("#app").dataset.state,
  }));
  await page.click('[data-action="preview"]');
  await page.waitForSelector('#app[data-state="cue"]');
  const prev = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    return {
      bg: getComputedStyle(card).backgroundColor,
      sentence: card.querySelector("#cue-sentence")?.textContent,
      primaries: [...card.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
      text: card.innerText,
    };
  });
  check(`C10 lead ${lead}: Your event, no Example, saved line, preview label`, run.badge === "Your event" && !run.body.includes("Example") && run.note.startsWith("Saved in this browser only") && run.primary === `Preview the ${lead}-minute cue`, `${run.badge} | ${run.primary}`);
  check(`C10 lead ${lead}: preview carries saved name + "${lead} minutes" on white, one primary`, prev.sentence === `Budget review is in ${lead} minutes.` && prev.bg === "rgb(255, 255, 255)" && prev.primaries.length === 1 && prev.primaries[0] === "Back to the runway", `${prev.sentence} bg=${prev.bg}`);
  await page.screenshot({ path: `${S}/C10-saved-lead-${lead}.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C11 persistence of lead + repeat
{
  const seed = { name: "Budget review", time: "16:00", leadMinutes: 15, repeatWeekdays: true, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
  await page.reload();
  await page.waitForSelector("#app");
  const r = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}");
    return {
      name: document.querySelector("[data-event-name]")?.textContent,
      time: document.querySelector(".event-time")?.textContent,
      badge: document.querySelector(".badge")?.textContent,
      primary: document.querySelector('[data-variant="primary"]')?.innerText.trim(),
      s: { name: s.name, time: s.time, leadMinutes: s.leadMinutes, repeatWeekdays: s.repeatWeekdays },
      keys: Object.keys(localStorage),
    };
  });
  check("C11 reload keeps name/time/lead/repeat, no Example badge, nothing re-entered", r.s.name === "Budget review" && r.s.time === "16:00" && r.s.leadMinutes === 15 && r.s.repeatWeekdays === true && r.badge === "Your event" && r.primary === "Preview the 15-minute cue" && r.time === "16:00", JSON.stringify(r));
  check("C11 only the one persisted key", r.keys.length === 1 && r.keys[0] === KEY, JSON.stringify(r.keys));
  await ctx.close();
}

// ---------------------------------------------------------------- C12 now state
{
  const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
  const r = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    card: document.querySelector("[data-card]")?.innerText,
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  }));
  check("C12 now state with 'started 10 minutes ago' and one primary", r.state === "now" && /Budget review started 10 minutes ago\./.test(r.card) && r.primaries.length === 1 && r.primaries[0] === "Set the next event", JSON.stringify(r));
  await page.screenshot({ path: `${S}/C12-now.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C13 passed 4 h ago -> tomorrow
{
  const seed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
  const r = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    card: document.querySelector("[data-card]")?.innerText,
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  }));
  check("C13 passed state with '10:34 has already passed today.' and one primary", r.state === "passed" && /10:34 has already passed today\./.test(r.card) && r.primaries.length === 1 && r.primaries[0] === "Use tomorrow", JSON.stringify(r));
  await page.screenshot({ path: `${S}/C13-passed.png` });
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    figure: document.querySelector("[data-figure]")?.textContent,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
  }));
  const m = /^(\d+) h(?: (\d+) min)?$/.exec(after.figure || "");
  // expected 20 h (14:34 -> 10:34 tomorrow)
  check("C13 Use tomorrow: runway 'Tomorrow · 10:34', figure '20 h' (N h form)", after.state === "runway" && after.line.includes("Tomorrow") && after.line.includes("10:34") && m !== null && Math.abs((Number(m[1]) * 60 + Number(m[2] || 0)) - 1200) <= 2, `${after.line} | ${after.figure} | ${after.saved.date}`);
  await page.screenshot({ path: `${S}/C13-tomorrow.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C15 Friday passed -> next weekday
let mondaySeed = null;
{
  const seed = { name: "Project Sync", time: "18:00", leadMinutes: 10, repeatWeekdays: true, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 11, 19, 10, 0), seed });
  const r = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    card: document.querySelector("[data-card]")?.innerText,
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((e) => e.innerText.trim()),
  }));
  check("C15 Friday passed state names Monday and 18:00, one primary 'Use the next weekday'", r.state === "passed" && /Monday/.test(r.card) && /18:00/.test(r.card) && r.primaries.length === 1 && r.primaries[0] === "Use the next weekday", JSON.stringify(r));
  await page.screenshot({ path: `${S}/C15-friday-passed.png` });
  await page.click('[data-action="use-tomorrow"]');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    figure: document.querySelector("[data-figure]")?.textContent,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
  }));
  mondaySeed = after.saved;
  const date = new Date(after.saved.date + "T12:00:00");
  check("C15 next weekday runway 'Monday · 18:00' + 2 days 22 h 50 min, target is a Monday",
    after.line.includes("Monday") && after.line.includes("18:00") && after.figure === "2 days 22 h 50 min" && date.getDay() === 1,
    `${after.line} | ${after.figure} | date=${after.saved.date} (${date.toDateString()})`);
  await page.screenshot({ path: `${S}/C15-monday-runway.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C16 following Monday, saved event reused
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 14, 17, 40, 0), seed: mondaySeed });
  const run = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    name: document.querySelector("[data-event-name]")?.textContent,
    line: document.querySelector("#event-line")?.innerText.replace(/\s+/g, " "),
    figure: document.querySelector("[data-figure]")?.textContent,
  }));
  check("C16 Monday 17:40 runway shows saved Project Sync at 18:00 with 20 min, no re-entry", run.state === "runway" && run.name === "Project Sync" && run.line.includes("18:00") && run.figure === "20 min", JSON.stringify(run));
  await page.goto(LIVE + "?at=" + encodeURIComponent(iso(2026, 12, 14, 17, 50, 0)), { waitUntil: "load" });
  await page.waitForTimeout(500);
  const cue = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    sentence: document.querySelector("#cue-sentence")?.textContent,
    name: document.querySelector("[data-event-name]")?.textContent ?? null,
    saved: JSON.parse(localStorage.getItem("time-runway/event-v1") || "{}"),
  }));
  check("C16 17:50 the cue fires for the same saved event without re-creating it", cue.state === "cue" && cue.sentence === "Project Sync is in 10 minutes", JSON.stringify(cue));
  // ---------------------------------------------------------------- C23 fired cue structure (same page)
  const structure = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    const inst = card.querySelectorAll('[data-role="instruction"]');
    const prim = card.querySelectorAll('[data-variant="primary"]');
    const snooze = [...card.querySelectorAll("button")].find((b) => b.innerText.trim() === "5 more minutes");
    const backLink = [...card.querySelectorAll("button, a")].find((b) => b.innerText.trim() === "Back to the runway");
    return {
      badge: card.querySelector(".badge")?.textContent,
      instructionCount: inst.length,
      primaries: prim.length,
      primaryName: prim[0]?.innerText.trim(),
      snooze: snooze ? { isPrimary: snooze.hasAttribute("data-variant"), minH: Math.round(snooze.getBoundingClientRect().height) } : null,
      back: backLink ? { tag: backLink.tagName, minH: Math.round(backLink.getBoundingClientRect().height) } : null,
    };
  });
  check("C23 fired cue: Get ready badge, one instruction, one primary I've switched, secondary 5 more minutes, back link",
    structure.badge === "Get ready" && structure.instructionCount === 1 && structure.primaries === 1 && structure.primaryName === "I've switched" && structure.snooze && !structure.snooze.isPrimary && structure.back, JSON.stringify(structure));
  await page.screenshot({ path: `${S}/C23-fired-cue.png` });

  // ---------------------------------------------------------------- C28 sand colours
  const cueColours = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    return {
      bg: getComputedStyle(card).backgroundColor,
      sentence: getComputedStyle(card.querySelector("#cue-sentence")).color,
      instruction: getComputedStyle(card.querySelector('[data-role="instruction"]')).color,
    };
  });
  check("C28 fired cue card #FBF1DE with #8A5510 sentence + instruction", cueColours.bg === "rgb(251, 241, 222)" && cueColours.sentence === "rgb(138, 85, 16)" && cueColours.instruction === "rgb(138, 85, 16)", JSON.stringify(cueColours));
  await ctx.close();
}

// C28b no other screen's card uses #FBF1DE
{
  const screens = {};
  // example runway
  {
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
    screens.example = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await page.click('[data-action="preview"]');
    await page.waitForSelector('#app[data-state="cue"]');
    screens.preview = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
    screens.saved = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await page.click('[data-action="open-form"]');
    screens.form = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
    screens.now = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
    screens.passed = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "14:20", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 30, 0), seed });
    screens.now2 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-card]")).backgroundColor);
    await page.click('[data-action="next"]');
    await page.fill("#event-name-input", "Budget review");
    await page.fill("#event-time-input", "16:00");
    await page.click('[data-action="submit"]');
    await page.waitForTimeout(200);
    await ctx.close();
  }
  const sand = "rgb(251, 241, 222)";
  const others = Object.entries(screens).filter(([k, v]) => v === sand);
  check("C28 only the fired cue uses the sand surface", others.length === 0, JSON.stringify(screens));
}

// ---------------------------------------------------------------- C34 forget -> yes
{
  const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
  await page.click('[data-action="forget"]');
  const confirm = await page.evaluate(() => document.querySelector(".card-note")?.innerText);
  await page.click('[data-action="forget-yes"]');
  await frames(page);
  const r = await page.evaluate(() => ({
    badge: document.querySelector(".badge")?.textContent,
    figure: document.querySelector("[data-figure]")?.textContent,
    ls: localStorage.getItem("time-runway/event-v1"),
    focus: document.activeElement?.innerText?.trim(),
  }));
  check("C34 forget: inline confirm then Example runway, storage cleared, focus on Use my own event",
    /Yes, forget/.test(confirm || "") && r.badge === "Example" && r.figure === "12 min" && r.ls === null && r.focus === "Use my own event", JSON.stringify({ confirm, ...r }));
  await page.screenshot({ path: `${S}/C34-forgotten.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- C35 keep
{
  const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
  await page.click('[data-action="forget"]');
  await page.click('[data-action="forget-keep"]');
  await frames(page);
  const r = await page.evaluate(() => ({
    badge: document.querySelector(".badge")?.textContent,
    name: document.querySelector("[data-event-name]")?.textContent,
    ls: !!localStorage.getItem("time-runway/event-v1"),
    focus: document.activeElement?.innerText?.trim(),
  }));
  check("C35 keep: storage kept, Your event with saved name, focus back on Forget this event",
    r.ls && r.badge === "Your event" && r.name === "Budget review" && r.focus === "Forget this event", JSON.stringify(r));
  await ctx.close();
}

const failed = save("t2-states.json");
await b.close();
process.exit(failed ? 1 : 0);
