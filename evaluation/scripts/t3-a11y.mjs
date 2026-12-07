// C22 keyboard, C26 390x760, C27 contrast
import { check, save, browser, open, iso, hm, LIVE, KEY, parseColor, ratio } from "./lib.mjs";

const b = await browser();
const S = "evidence/eval/slice-r1/shots";
const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const active = (p) =>
  p.evaluate(() => {
    const el = document.activeElement;
    return {
      tag: el?.tagName,
      id: el?.id || null,
      action: el?.getAttribute?.("data-action") || null,
      text: (el?.innerText || "").trim().slice(0, 40),
      name: el?.getAttribute?.("name") || null,
    };
  });

// ---------------------------------------------------------------- C22 keyboard, form state
{
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
  // keyboard-only: Tab from top to "Use my own event" and Enter
  const order = [];
  await page.evaluate(() => document.body.focus());
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    order.push(await active(page));
  }
  check("C22 runway tab order: Preview then Use my own event", order[0]?.action === "preview" && order[1]?.action === "open-form", JSON.stringify(order.slice(0, 3)));
  // focus visible on each
  const vis = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle, shadow: cs.boxShadow };
  });
  check("C22 focused control has a visible ring", (parseFloat(vis.outlineWidth) > 0 && vis.outlineStyle !== "none") || (vis.shadow && vis.shadow !== "none"), JSON.stringify(vis));
  // Enter activates
  await page.keyboard.press("Enter");
  await page.waitForSelector('#app[data-state="form"]');
  await frames(page);
  const inForm = await active(page);
  check("C22 Enter on Use my own event opens form and focuses the name field", inForm.id === "event-name-input", JSON.stringify(inForm));

  // type the name with the keyboard, Tab to time, type HH:MM
  await page.keyboard.type("Budget review");
  await page.keyboard.press("Tab");
  const onTime = await active(page);
  const nativeType = await page.evaluate(() => document.querySelector("#event-time-input")?.type);
  await page.keyboard.type("1630");
  const typedValue = await page.inputValue("#event-time-input");
  check("C22 time control is a native input[type=time] reachable by Tab", onTime.id === "event-time-input" && nativeType === "time", JSON.stringify({ onTime, nativeType }));
  check("C22 typed HH:MM is read by the app", /^16:30$/.test(typedValue), typedValue);

  // tab through the rest and record the order
  const seq = [];
  for (let i = 0; i < 8; i++) {
    seq.push(await active(page));
    await page.keyboard.press("Tab");
  }
  const seqIds = seq.map((x) => x.action || x.id || x.name).join(">");
  check("C22 form tab order follows the visual order", seqIds.startsWith("event-time-input>lead>lead>lead>repeat>chime>submit>cancel"), seqIds);

  // chip activation with Space and Enter
  await page.focus('[data-lead="5"]');
  await page.keyboard.press(" ");
  const chip5 = await page.evaluate(() => document.querySelector('[data-lead="5"]').getAttribute("aria-checked"));
  await page.focus('[data-lead="15"]');
  await page.keyboard.press("Enter");
  const chip15 = await page.evaluate(() => document.querySelector('[data-lead="15"]').getAttribute("aria-checked"));
  check("C22 Space and Enter both activate a lead chip", chip5 === "true" && chip15 === "true", `${chip5}/${chip15}`);

  // Shift+Tab moves back in visual order
  await page.focus('[data-action="submit"]');
  await page.keyboard.press("Shift+Tab");
  const backOne = await active(page);
  check("C22 Shift+Tab moves to the previous visual control", backOne.name === "chime", JSON.stringify(backOne));

  // 60 Tabs reach every control and return to the first
  const seen = new Set();
  let first = null;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const a = await active(page);
    const id = a.action || a.id || a.name;
    if (first === null && id) first = id;
    if (id) seen.add(id);
  }
  const controls = ["event-name-input", "event-time-input", "lead", "submit", "cancel"];
  check("C22 60 Tab presses reach every form control (no trap)", controls.every((c) => seen.has(c)), [...seen].join(","));

  // Enter in the name field equals Start the runway
  await page.focus("#event-name-input");
  await page.keyboard.press("Enter");
  await page.waitForSelector('#app[data-state="runway"]', { timeout: 3000 });
  const res = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    name: document.querySelector("[data-event-name]")?.textContent,
    saved: !!localStorage.getItem("time-runway/event-v1"),
  }));
  check("C22 Enter in the name field submits the form", res.state === "runway" && res.name === "Budget review" && res.saved, JSON.stringify(res));

  // Space and Enter on the remaining button kinds: primary, ghost, link, submit tested above
  await frames(page);
  await page.focus('[data-action="preview"]');
  await page.keyboard.press(" ");
  await page.waitForSelector('#app[data-state="cue"]');
  await frames(page);
  const focusInCue = await active(page);
  await page.keyboard.press(" ");
  const cueAfterSpace = "cue";
  const backAfterSpace = await page.evaluate(() => document.querySelector("#app").dataset.state);
  console.log("focus when cue opens:", JSON.stringify(focusInCue));
  check("C22 Space activates primary and back buttons", cueAfterSpace === "cue" && backAfterSpace === "runway", `${cueAfterSpace}/${backAfterSpace}`);
  await page.screenshot({ path: `${S}/C22-keyboard-runway.png` });
  await ctx.close();
}

// C22b fired cue keyboard: Enter on the snooze ghost button
{
  const seed = { name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
  const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 25, 0), seed });
  await page.focus('[data-action="snooze"]');
  await page.keyboard.press("Enter");
  const after = await page.evaluate(() => ({
    state: document.querySelector("#app").dataset.state,
    lead: document.querySelector("[data-lead-flag]")?.textContent.trim(),
    focus: document.activeElement?.innerText?.trim(),
  }));
  check("C22 Enter activates the ghost '5 more minutes' button", after.state === "runway" && after.lead === "5 min", JSON.stringify(after));
  await ctx.close();
}

// ---------------------------------------------------------------- C26 mobile 390x760 states
{
  const states = {};
  const measure = async (page, label) => {
    const r = await page.evaluate(() => {
      const card = document.querySelector("[data-card]");
      const primary = document.querySelector('[data-variant="primary"]');
      const pr = primary?.getBoundingClientRect();
      const interactive = [...document.querySelectorAll("button, input, [role=radio], a")].filter((e) => {
        const cs = getComputedStyle(e);
        return cs.visibility !== "hidden" && cs.display !== "none" && e.getBoundingClientRect().width > 0;
      });
      const small = interactive
        .map((e) => {
          const b = e.getBoundingClientRect();
          return { text: (e.innerText || e.name || e.type || "").trim().slice(0, 30), w: Math.round(b.width), h: Math.round(b.height), inline: !!e.closest(".card-note, p.cue-instruction") };
        })
        .filter((x) => x.w < 44 || x.h < 44);
      const fonts = [...document.querySelectorAll("[data-card] *, .page-title, .page-sub, .card-note, .prior-art, .page-footer span")]
        .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
        .map((e) => ({ t: e.textContent.trim().slice(0, 24), fs: parseFloat(getComputedStyle(e).fontSize), deco: getComputedStyle(e).textDecorationLine }))
        .filter((x) => x.fs < 14);
      const links = [...document.querySelectorAll("[data-card] button.link, [data-card] a")].map((e) => {
        const b = e.getBoundingClientRect();
        return { text: e.innerText.trim(), w: Math.round(b.width), h: Math.round(b.height), underline: getComputedStyle(e).textDecorationLine.includes("underline") };
      });
      return {
        state: document.querySelector("#app").dataset.state,
        primary: pr ? { top: Math.round(pr.top), bottom: Math.round(pr.bottom), inFold: pr.bottom <= window.innerHeight } : null,
        primaryText: primary?.innerText.trim(),
        docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        cardOverflow: card ? card.scrollWidth - card.clientWidth : null,
        small,
        fonts,
        links,
      };
    });
    states[label] = r;
    return r;
  };
  // home
  {
    const { page, ctx } = await open(b, { width: 390, height: 760, at: iso(2026, 12, 7, 14, 7, 1) });
    await measure(page, "home");
    await page.screenshot({ path: `${S}/C26-home-390.png` });
    await page.click('[data-action="preview"]');
    await page.waitForSelector('#app[data-state="cue"]');
    await measure(page, "preview");
    await page.screenshot({ path: `${S}/C26-preview-390.png` });
    await page.click('[data-action="back"]');
    await page.click('[data-action="open-form"]');
    await measure(page, "form");
    await page.screenshot({ path: `${S}/C26-form-390.png` });
    await ctx.close();
  }
  // fired cue + switched
  {
    const seed = { name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { width: 390, height: 760, seed, at: iso(2026, 12, 7, 14, 20, 0) });
    await measure(page, "cue");
    await page.screenshot({ path: `${S}/C26-cue-390.png` });
    await page.click('[data-action="ack"]');
    await measure(page, "switched");
    await page.screenshot({ path: `${S}/C26-switched-390.png` });
    await ctx.close();
  }
  // now
  {
    const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { width: 390, height: 760, seed, at: iso(2026, 12, 7, 14, 34, 0) });
    await measure(page, "now");
    await page.screenshot({ path: `${S}/C26-now-390.png` });
    await ctx.close();
  }
  // passed
  {
    const seed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { width: 390, height: 760, seed, at: iso(2026, 12, 7, 14, 34, 0) });
    await measure(page, "passed");
    await page.screenshot({ path: `${S}/C26-passed-390.png` });
    await ctx.close();
  }
  // saved runway with the forget link(s) open
  {
    const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { width: 390, height: 760, seed, at: iso(2026, 12, 7, 15, 0, 0) });
    await measure(page, "saved");
    await page.click('[data-action="forget"]');
    await measure(page, "saved-confirm");
    await page.screenshot({ path: `${S}/C26-saved-confirm-390.png` });
    await ctx.close();
  }
  for (const [label, r] of Object.entries(states)) {
    check(`C26 ${label} at 390x760: primary above the fold, no overflow, >=44px targets, >=14px text`,
      r.primary?.inFold && r.docOverflow <= 0 && r.cardOverflow <= 0 && r.small.length === 0 && r.fonts.length === 0,
      JSON.stringify({ primary: r.primary, txt: r.primaryText, docOverflow: r.docOverflow, cardOverflow: r.cardOverflow, small: r.small, fonts: r.fonts, links: r.links }));
  }
  // links inside sentences
  const allLinks = Object.entries(states).flatMap(([k, v]) => v.links.map((l) => ({ state: k, ...l })));
  check("C26 every action link is >=24x24 with an underline", allLinks.every((l) => l.w >= 24 && l.h >= 24 && l.underline), JSON.stringify(allLinks));
}

// ---------------------------------------------------------------- C27 contrast
{
  const measureContrast = async (page, label) =>
    page.evaluate(() => {
      function parse(str) {
        const m = /rgba?\(([^)]+)\)/.exec(str);
        if (!m) return null;
        const p = m[1].split(",").map((s) => parseFloat(s.trim()));
        return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
      }
      function lin(c) { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }
      function lum(c) { return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); }
      function ratioOf(a, b) { const la = lum(a) + 0.05, lb = lum(b) + 0.05; return Math.round((Math.max(la, lb) / Math.min(la, lb)) * 100) / 100; }
      function bg(node) {
        let el = node;
        while (el && el !== document.documentElement) {
          const c = parse(getComputedStyle(el).backgroundColor);
          if (c && c.a > 0.95) return c;
          el = el.parentElement;
        }
        return parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
      }
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      while (walker.nextNode()) {
        const t = walker.currentNode;
        if (!t.textContent.trim()) continue;
        const el = t.parentElement;
        if (seen.has(el)) continue;
        seen.add(el);
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || cs.opacity === "0") continue;
        if (el.classList.contains("sr-only") || el.closest(".sr-only")) continue;
        out.push({ text: t.textContent.trim().slice(0, 26), fg: ratioOf(parse(cs.color), bg(el)), color: cs.color, bgc: `rgb(${Object.values(bg(el)).slice(0, 3).join(", ")})` });
      }
      const card = document.querySelector("[data-card]");
      const cardBg = parse(getComputedStyle(card).backgroundColor);
      const fill = document.querySelector("[data-band-fill]");
      const band = document.querySelector("[data-band]");
      return {
        fails: out.filter((x) => x.fg < 4.5),
        sample: out.length,
        fillVsCard: fill ? ratioOf(parse(getComputedStyle(fill).backgroundColor), cardBg) : null,
        bandEdge: band ? ratioOf(parse(getComputedStyle(band).borderTopColor), cardBg) : null,
        bandBorderWidth: band ? getComputedStyle(band).borderTopWidth : null,
      };
    });

  const cases = [];
  // runway example
  {
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 7, 1) });
    cases.push(["runway-example", await measureContrast(page)]);
    // force a visible fill
    await page.evaluate(() => { document.querySelector("[data-band-fill]").style.width = "45%"; });
    await page.waitForTimeout(50);
    cases.push(["runway-example-fill", await measureContrast(page)]);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
    cases.push(["runway-saved", await measureContrast(page)]);
    await page.evaluate(() => { document.querySelector("[data-band-fill]").style.width = "45%"; });
    cases.push(["runway-saved-fill", await measureContrast(page)]);
    await page.click('[data-action="open-form"]');
    cases.push(["form", await measureContrast(page)]);
    await page.fill("#event-time-input", "08:00");
    await page.click('[data-action="submit"]');
    cases.push(["form-error", await measureContrast(page)]);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 15, 0, 0), seed });
    await page.click('[data-action="preview"]');
    cases.push(["preview-cue", await measureContrast(page)]);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 20, 0), seed });
    cases.push(["fired-cue", await measureContrast(page)]);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
    cases.push(["now", await measureContrast(page)]);
    await ctx.close();
  }
  {
    const seed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
    const { page, ctx } = await open(b, { at: iso(2026, 12, 7, 14, 34, 0), seed });
    cases.push(["passed", await measureContrast(page)]);
    await ctx.close();
  }
  for (const [label, r] of cases) {
    check(`C27 ${label}: all text >=4.5:1, fill >=3:1, band edge >=3:1`,
      r.fails.length === 0 && (r.fillVsCard === null || r.fillVsCard >= 3) && (r.bandEdge === null || r.bandEdge >= 3),
      JSON.stringify({ fails: r.fails, fill: r.fillVsCard, edge: r.bandEdge, bw: r.bandBorderWidth, n: r.sample }));
  }
}

const failed = save("t3-a11y.json");
await b.close();
process.exit(failed ? 1 : 0);
