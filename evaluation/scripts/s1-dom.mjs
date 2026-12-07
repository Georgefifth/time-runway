// sprint-01 independent evaluation: DOM, geometry and copy checks (lines 25-30, 35, 36, 38, 41 forget, edge cases 1 and 3).
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/sprint-01-r1";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const saved = (over = {}) => ({
  name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false,
  savedAt: 1796630000000, ...over,
});

function contrast(a, b) {
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); return m ? m[1].split(",").map((x) => parseFloat(x)) : [0, 0, 0]; };
  const lin = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const la = lum(parse(a)) + 0.05, lb = lum(parse(b)) + 0.05;
  return Math.round((Math.max(la, lb) / Math.min(la, lb)) * 100) / 100;
}

const browser = await chromium.launch();

async function open({ width = 1366, height = 625, seed = null, at = null, clear = true, reduced = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  if (clear) {
    await ctx.addInitScript(({ key, seed }) => {
      try {
        localStorage.removeItem(key);
        if (seed) localStorage.setItem(key, JSON.stringify(seed));
      } catch {}
    }, { key: KEY, seed });
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("dialog", async (d) => { errors.push("DIALOG:" + d.message()); await d.dismiss(); });
  const url = at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE;
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(250);
  return { ctx, page, errors, url };
}

const HH = (text) => (text.match(/(?:^|[^\d])(\d{2}:\d{2})(?!\d)/g) || []).map((m) => m.trim());

// ---------------------------------------------------------------- line 25: Switched card, one clock
for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  const { ctx, page, errors } = await open({ width, height, seed: saved(), at: "2026-12-07T14:20:05" });
  await page.getByRole("button", { name: "I've switched" }).click();
  await page.waitForTimeout(200);
  const d = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    const clocks = [...document.querySelectorAll('[data-role="moment-clock"]')];
    return {
      state: document.getElementById("app").dataset.state,
      innerText: card.innerText,
      clockCount: clocks.length,
      clockText: clocks[0] ? clocks[0].innerText : null,
      clockLabel: clocks[0] ? clocks[0].querySelector("[data-clock-label]").innerText : null,
      nameLine: (document.querySelector(".moment-sub") || {}).innerText || null,
      primary: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
    };
  });
  const occ = HH(d.innerText);
  const ok =
    d.state === "switched" &&
    d.innerText.includes("Nice. You can close this tab.") &&
    d.innerText.includes("Project Sync") &&
    occ.length === 1 && occ[0] === "14:30" &&
    d.clockCount === 1 && d.clockText.includes("14:30") && d.clockLabel.trim() === "was scheduled" &&
    !/\d{2}:\d{2}/.test(d.nameLine) &&
    d.primary.length === 1 && d.primary[0] === "Set the next event";
  check(`L25 switched card one clock ${label}`, ok, JSON.stringify({ occ, clockLabel: d.clockLabel, nameLine: d.nameLine, primary: d.primary, errors }));
  await page.screenshot({ path: `${OUT}/shots/l25-switched-${label}.png` });
  fs.writeFileSync(`${OUT}/l25-switched-${label}.json`, JSON.stringify(d, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- line 26: Now / Passed one-clock counts
{
  const cases = [
    ["now", { seed: saved(), at: "2026-12-07T14:40:00" }, 1],
    ["passed-off", { seed: saved(), at: "2026-12-07T15:45:00" }, 1],
    ["passed-on", { seed: saved({ time: "18:00", repeatWeekdays: true }), at: "2026-12-11T19:10:00" }, 2],
  ];
  for (const [name, opts, want] of cases) {
    const { ctx, page, errors } = await open({ ...opts, width: 1366, height: 625 });
    const d = await page.evaluate(() => {
      const card = document.querySelector("[data-card]");
      const clocks = [...document.querySelectorAll('[data-role="moment-clock"]')];
      return {
        state: document.getElementById("app").dataset.state,
        innerText: card.innerText,
        clockCount: clocks.length,
        clockText: clocks[0] ? clocks[0].innerText : null,
        clockLabel: clocks[0] ? clocks[0].querySelector("[data-clock-label]").innerText : null,
        nameLine: (document.querySelector(".moment-sub") || {}).innerText || null,
        primary: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
      };
    });
    const occ = HH(d.innerText);
    const ok = occ.length === want && d.clockCount <= 1 && !/\d{2}:\d{2}/.test(d.nameLine);
    check(`L26 ${name} card clock count`, ok, JSON.stringify({ state: d.state, occ, want, clockLabel: d.clockLabel, clockCount: d.clockCount, nameLine: d.nameLine, primary: d.primary, errors }));
    await page.screenshot({ path: `${OUT}/shots/l26-${name}.png` });
    fs.writeFileSync(`${OUT}/l26-${name}.json`, JSON.stringify(d, null, 2));
    await ctx.close();
  }
}

// ---------------------------------------------------------------- line 27: switches
const SWITCH_PROBE = () => {
  const out = { switches: [] };
  const inputs = [...document.querySelectorAll('input[type="checkbox"]')];
  const card = document.querySelector("[data-card]");
  out.cardBg = getComputedStyle(card).backgroundColor;
  for (const input of inputs) {
    const label = input.closest("label");
    const textEl = label.querySelector("span");
    const ir = input.getBoundingClientRect();
    const tr = textEl.getBoundingClientRect();
    const overlap = !(ir.right <= tr.left + 0.5 || ir.left >= tr.right - 0.5 || ir.bottom <= tr.top + 0.5 || ir.top >= tr.bottom - 0.5);
    const pre = getComputedStyle(input, "::before");
    const after = getComputedStyle(input, "::after");
    const num = (v) => parseFloat(v) || 0;
    const m = /matrix\(([^)]+)\)/.exec(pre.transform);
    const p = m ? m[1].split(",").map((x) => parseFloat(x)) : [1, 0, 0, 1, 0, 0];
    const pw = num(pre.width), ph = num(pre.height);
    const pl = num(pre.left), pt = num(pre.top);
    const cx = ir.left + pl + p[4] + pw / 2;
    const cy = ir.top + pt + p[5] + ph / 2;
    const boxLeft = ir.left + pl + p[4], boxTop = ir.top + pt + p[5];
    const ma = /matrix\(([^)]+)\)/.exec(after.transform);
    const q = ma ? ma[1].split(",").map((x) => parseFloat(x)) : [1, 0, 0, 1, 0, 0];
    const aw = num(after.width), ah = num(after.height);
    const al = num(after.left), at = num(after.top);
    const scale = q[0];
    const effW = aw * scale, effH = ah * scale;
    const acx = ir.left + al + q[4] + aw / 2;
    const acy = ir.top + at + q[5] + ah / 2;
    const tickLeft = acx - effW / 2, tickTop = acy - effH / 2;
    out.switches.push({
      label: textEl.innerText.trim(),
      checked: input.checked,
      input: { w: ir.width, h: ir.height },
      overlapsText: overlap,
      before: { w: pw, h: ph, display: pre.display, content: pre.content, bg: pre.backgroundColor, border: pre.borderTopWidth + " " + pre.borderTopColor, borderRadius: pre.borderRadius, shadow: pre.boxShadow, centre: [cx, cy] },
      inputCentre: [ir.left + ir.width / 2, ir.top + ir.height / 2],
      centreDelta: [Math.abs(cx - (ir.left + ir.width / 2)), Math.abs(cy - (ir.top + ir.height / 2))],
      after: { w: aw, h: ah, bg: after.backgroundColor, scale, tickLeft, tickTop, insideBox: tickLeft >= boxLeft - 0.6 && tickTop >= boxTop - 0.6 && tickLeft + effW <= boxLeft + pw + 0.6 && tickTop + effH <= boxTop + ph + 0.6 },
      inputOutline: getComputedStyle(input).outline,
      beforeShadow: pre.boxShadow,
    });
  }
  out.focusables = [...document.querySelectorAll('[data-variant="primary"], .chip, input, .link, .btn')].length;
  return out;
};

for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  const { ctx, page, errors } = await open({ width, height, clear: true });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  const unchecked = await page.evaluate(SWITCH_PROBE);
  // keyboard focus the first switch, then Space
  const first = page.locator('input[name="repeat"]');
  await first.focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  const checkedBySpace = await page.evaluate(SWITCH_PROBE);
  await page.locator('input[name="repeat"]').focus();
  const focused = await page.evaluate(SWITCH_PROBE);
  await page.locator('span:text("Gentle chime when it\'s time")').click();
  await page.waitForTimeout(150);
  const chimeChecked = await page.evaluate(SWITCH_PROBE);
  // click the label text of "Repeat on weekdays" again (checking label-click toggles)
  await page.locator('span:text("Repeat on weekdays")').click();
  await page.waitForTimeout(150);
  const repeatAfterLabelClick = await page.evaluate(() => document.querySelector('input[name="repeat"]').checked);
  await page.keyboard.press("Tab");
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  const blurred = await page.evaluate(SWITCH_PROBE);

  const s0 = unchecked.switches[0], sc = checkedBySpace.switches[0];
  const geomOk = unchecked.switches.every((s) => s.input.w >= 44 && s.input.h >= 44 && !s.overlapsText);
  const beforeOk = unchecked.switches.every((s) => s.before.w >= 16 && s.before.w <= 22 && s.before.h >= 16 && s.before.h <= 22 && s.centreDelta[0] <= 2 && s.centreDelta[1] <= 2 && s.after.insideBox)
    && checkedBySpace.switches.every((s) => s.before.w >= 16 && s.before.w <= 22 && s.before.h >= 16 && s.before.h <= 22 && s.centreDelta[0] <= 2 && s.centreDelta[1] <= 2 && s.after.insideBox && s.after.scale === 1);
  const borderUnchecked = contrast(s0.before.border.replace(/^\d+px\s+/, ""), unchecked.cardBg);
  const borderChecked = contrast(sc.before.border.replace(/^\d+px\s+/, ""), checkedBySpace.cardBg);
  const tickVsBox = contrast(sc.after.bg, sc.before.bg);
  const contrastOk = borderUnchecked >= 3 && borderChecked >= 3 && tickVsBox >= 3;
  const spaceOk = checkedBySpace.switches[0].checked === true;
  const labelClickOk = repeatAfterLabelClick === false;
  const focusOk = (focused.switches[0].beforeShadow !== "none" && blurred.switches[0].beforeShadow === "none")
    || (focused.switches[0].inputOutline.includes("solid") && !blurred.switches[0].inputOutline.includes("solid"));
  check(`L27a switch 44px no overlap ${label}`, geomOk, JSON.stringify(unchecked.switches.map((s) => [s.label, s.input, s.overlapsText])));
  check(`L27b drawn box 16-22px centred, tick inside ${label}`, beforeOk, JSON.stringify(unchecked.switches.map((s) => ({ label: s.label, before: [s.before.w, s.before.h], delta: s.centreDelta, afterInside: s.after.insideBox }))));
  check(`L27c switch borders/tick >=3:1 ${label}`, contrastOk, JSON.stringify({ borderUnchecked, borderChecked, tickVsBox, uncheckedColors: s0.before.border, checkedColors: sc.before.border, tick: sc.after.bg, boxFill: sc.before.bg }));
  check(`L27d label click + Space toggle ${label}`, spaceOk && labelClickOk, JSON.stringify({ space: spaceOk, labelClick: labelClickOk }));
  check(`L27d focus indicator on switch ${label}`, focusOk, JSON.stringify({ focusedShadow: focused.switches[0].beforeShadow, blurredShadow: blurred.switches[0].beforeShadow, focusedOutline: focused.switches[0].inputOutline, blurredOutline: blurred.switches[0].inputOutline }));
  fs.writeFileSync(`${OUT}/l27-switches-${label}.json`, JSON.stringify({ unchecked, checkedBySpace, chimeChecked, focused, blurred, contrast: { borderUnchecked, borderChecked, tickVsBox }, errors }, null, 2));
  await page.screenshot({ path: `${OUT}/shots/l27-switches-${label}.png` });
  await ctx.close();
}

// ---------------------------------------------------------------- lines 28, 29, 30: time hint + form fold
for (const [label, width, height] of [["1366x625", 1366, 625], ["390x760", 390, 760]]) {
  const { ctx, page, errors } = await open({ width, height, at: null, clear: true });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  const plain = await page.evaluate(() => {
    const hint = document.getElementById("time-hint");
    const hs = getComputedStyle(hint);
    const err = document.getElementById("time-error");
    const prim = document.querySelector('[data-variant="primary"]');
    const cancel = document.querySelector('[data-action="cancel"]');
    const r = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    return {
      hints: document.querySelectorAll("#time-hint").length,
      hintText: hint.innerText,
      hintSize: parseFloat(hs.fontSize),
      hintColor: hs.color,
      hintBg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor,
      hintRect: r(hint),
      describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
      timeType: document.getElementById("event-time-input").type,
      tag: document.getElementById("event-time-input").tagName,
      primary: { text: prim.innerText.trim(), rect: r(prim) },
      cancel: { text: cancel.innerText.trim(), rect: r(cancel) },
      errVisible: Boolean(err),
      errRect: err ? r(err) : null,
      innerH: innerHeight,
    };
  });
  const inFold = (x) => x.rect.top >= 0 && x.rect.bottom <= plain.innerH;
  check(`L28 time hint copy/size/association ${label}`, plain.hints === 1 && plain.hintText === "Your browser may show this field as AM/PM; the runway prints 24-hour time." && plain.hintSize >= 14 && plain.describedby.split(/\s+/).includes("time-hint") && contrast(plain.hintColor, plain.hintBg) >= 4.5, JSON.stringify({ hints: plain.hints, size: plain.hintSize, describedby: plain.describedby, ratio: contrast(plain.hintColor, plain.hintBg) }));
  check(`L29a plain state fold ${label}`, inFold(plain.primary) && inFold(plain.cancel) && plain.primary.text === "Start the runway" && plain.cancel.text === "Cancel", JSON.stringify({ primary: plain.primary, cancel: plain.cancel, innerH: plain.innerH }));

  // empty-name error
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const emptyErr = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; };
    const hint = document.getElementById("time-hint"), err = document.getElementById("time-error");
    const prim = document.querySelector('[data-variant="primary"]'), cancel = document.querySelector('[data-action="cancel"]');
    return {
      nameError: (document.getElementById("name-error") || {}).innerText || null,
      focus: document.activeElement.id,
      describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
      hintRect: r(hint), errRect: err ? r(err) : null,
      primary: { text: prim.innerText.trim(), rect: r(prim) }, cancel: { text: cancel.innerText.trim(), rect: r(cancel) },
      innerH: innerHeight,
    };
  });
  check(`L29b empty-name fold ${label}`, inFold(emptyErr.primary) && inFold(emptyErr.cancel) && emptyErr.primary.text === "Start the runway", JSON.stringify({ primary: emptyErr.primary, cancel: emptyErr.cancel }));
  await page.screenshot({ path: `${OUT}/shots/l29-empty-name-${label}.png` });

  // past-time error (repeat off): 08:55 at 09:00
  await page.getByLabel("Event name").fill("Project Sync");
  await page.getByLabel("Time it starts").fill("08:55");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const pastOff = await page.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    const hint = document.getElementById("time-hint"), err = document.getElementById("time-error");
    const prim = document.querySelector('[data-variant="primary"]'), cancel = document.querySelector('[data-action="cancel"]');
    const a = hint.getBoundingClientRect(), b = err ? err.getBoundingClientRect() : null;
    const overlap = b ? !(a.right <= b.left + 0.5 || a.left >= b.right - 0.5 || a.bottom <= b.top + 0.5 || a.top >= b.bottom - 0.5) : null;
    return {
      errText: err ? err.innerText : null, focus: document.activeElement.id,
      describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
      invalid: document.getElementById("event-time-input").getAttribute("aria-invalid"),
      primary: { text: prim.innerText.trim(), rect: r(prim) }, cancel: { text: cancel.innerText.trim(), rect: r(cancel) },
      hintRect: r(hint), errRect: b ? r(err) : null, overlap, innerH: innerHeight,
      stored: localStorage.getItem("time-runway/event-v1"),
      hintSize: parseFloat(getComputedStyle(hint).fontSize), hintColor: getComputedStyle(hint).color,
      errColor: err ? getComputedStyle(err).color : null,
      cardBg: getComputedStyle(document.querySelector("[data-card]")).backgroundColor,
    };
  });
  check(`L29c past-time fold, primary Use tomorrow ${label}`, inFold(pastOff.primary) && inFold(pastOff.cancel) && pastOff.primary.text === "Use tomorrow", JSON.stringify({ primary: pastOff.primary, cancel: pastOff.cancel, innerH: pastOff.innerH }));
  check(`L30 native time field, named error, no hint/error overlap ${label}`, plain.tag === "INPUT" && plain.timeType === "time" && pastOff.errText === "08:55 has already passed today." && pastOff.focus === "event-time-input" && (pastOff.describedby || "").includes("time-error") && (pastOff.describedby || "").includes("time-hint") && pastOff.invalid === "true" && pastOff.stored === null && pastOff.overlap === false && contrast(pastOff.errColor, pastOff.cardBg) >= 4.5 && contrast(pastOff.hintColor, pastOff.cardBg) >= 4.5, JSON.stringify({ tag: plain.tag, type: plain.timeType, err: pastOff.errText, focus: pastOff.focus, describedby: pastOff.describedby, invalid: pastOff.invalid, stored: pastOff.stored, overlap: pastOff.overlap, hintRect: pastOff.hintRect, errRect: pastOff.errRect, errRatio: contrast(pastOff.errColor, pastOff.cardBg) }));
  await page.screenshot({ path: `${OUT}/shots/l30-past-error-${label}.png` });

  // repeat on: primary must read "Use the next weekday"
  await page.locator('input[name="repeat"]').check();
  await page.getByRole("button", { name: "Use tomorrow" }).click();
  await page.waitForTimeout(250);
  const pastOn = await page.evaluate(() => {
    const prim = document.querySelector('[data-variant="primary"]');
    return { label: prim ? prim.innerText.trim() : null, state: document.getElementById("app").dataset.state };
  });
  check(`L29c past-time with repeat names next weekday ${label}`, pastOn.label === "Use the next weekday", JSON.stringify(pastOn));
  fs.writeFileSync(`${OUT}/l28-30-form-${label}.json`, JSON.stringify({ plain, emptyErr, pastOff, pastOn, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- line 35: six states at 390x760
const AUDIT390 = () => {
  const out = { texts: [], targets: [] };
  const bgOf = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      const m = /rgba?\(([^)]+)\)/.exec(bg);
      if (m) { const p = m[1].split(",").map((s) => parseFloat(s.trim())); if ((p.length > 3 ? p[3] : 1) > 0.95) return bg; }
      n = n.parentElement;
    }
    return getComputedStyle(document.body).backgroundColor;
  };
  const seen = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = walk.nextNode())) {
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const label = (t.textContent || "").trim();
    if (!label) continue;
    out.texts.push({ text: label.slice(0, 50), color: st.color, bg: bgOf(el), size: parseFloat(st.fontSize) });
  }
  for (const n of document.querySelectorAll("button, a, input, [role=radio]")) {
    const r = n.getBoundingClientRect();
    const st = getComputedStyle(n);
    if (st.display === "none" || st.visibility === "hidden") continue;
    out.targets.push({ label: (n.innerText || n.value || n.type || "").trim().slice(0, 32), tag: n.tagName, w: Math.round(r.width), h: Math.round(r.height), inline: n.tagName === "A" || (n.classList.contains("link") && !!n.closest("p")) });
  }
  const p = document.querySelector('[data-variant="primary"]');
  const pr = p.getBoundingClientRect();
  const doc = document.documentElement;
  const card = document.querySelector("[data-card]");
  out.state = document.getElementById("app").dataset.state;
  out.primary = { label: p.innerText.trim(), top: Math.round(pr.top), bottom: Math.round(pr.bottom) };
  out.overflow = doc.scrollWidth > doc.clientWidth;
  out.cardOverflow = card.scrollWidth > card.clientWidth;
  out.innerH = innerHeight;
  return out;
};

{
  const states = [
    ["runway", { clear: true }, null],
    ["form", { clear: true }, async (p) => p.getByRole("button", { name: "Use my own event" }).click()],
    ["cue", { seed: saved(), at: "2026-12-07T14:20:05" }, null],
    ["now", { seed: saved(), at: "2026-12-07T14:40:00" }, null],
    ["passed", { seed: saved(), at: "2026-12-07T15:45:00" }, null],
    ["switched", { seed: saved(), at: "2026-12-07T14:20:05" }, async (p) => p.getByRole("button", { name: "I've switched" }).click()],
  ];
  for (const [name, opts, act] of states) {
    const { ctx, page, errors } = await open({ width: 390, height: 760, ...opts });
    if (act) { await act(page); await page.waitForTimeout(250); }
    const a = await page.evaluate(AUDIT390);
    const low = a.texts.map((t) => ({ ...t, ratio: contrast(t.color, t.bg) })).filter((t) => t.ratio < 4.5);
    const small = a.targets.filter((t) => t.w < 44 || t.h < 44);
    const ok = !a.overflow && !a.cardOverflow && a.primary.bottom <= a.innerH && a.primary.top >= 0 && small.length === 0 && low.length === 0;
    check(`L35 390x760 ${name}`, ok, JSON.stringify({ state: a.state, primary: a.primary, overflow: a.overflow, cardOverflow: a.cardOverflow, small, low: low.map((l) => [l.text, l.ratio, l.size]), errors }));
    await page.screenshot({ path: `${OUT}/shots/l35-390-${name}.png` });
    fs.writeFileSync(`${OUT}/l35-390-${name}.json`, JSON.stringify({ ...a, low, small, errors }, null, 2));
    await ctx.close();
  }
}

// ---------------------------------------------------------------- line 36: preview round trip
{
  const { ctx, page, errors } = await open({ width: 1366, height: 625, clear: true });
  const t0 = Date.now();
  const badgeBefore = await page.evaluate(() => document.querySelector(".badge").innerText);
  const eventLineBefore = await page.evaluate(() => document.querySelector(".event-line").innerText);
  await page.getByRole("button", { name: /Preview the 10-minute cue/ }).click();
  await page.waitForTimeout(250);
  const preview = await page.evaluate(() => {
    const card = document.querySelector("[data-card]");
    return {
      state: document.getElementById("app").dataset.state,
      innerText: card.innerText,
      primaries: [...document.querySelectorAll('[data-variant="primary"]')].map((b) => b.innerText.trim()),
      instructionCount: document.querySelectorAll('[data-role="instruction"]').length,
      previewFlag: document.getElementById("app").dataset.cuePreview,
    };
  });
  await page.getByRole("button", { name: "Back to the runway" }).click();
  await page.waitForTimeout(250);
  const back = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    badge: document.querySelector(".badge").innerText,
    figure: document.querySelector("[data-figure]").innerText,
    eventLine: document.querySelector(".event-line").innerText,
    focus: document.activeElement && document.activeElement.innerText,
  }));
  const ms = Date.now() - t0;
  const ok = preview.state === "cue" && preview.innerText.includes("Standup is in 10 minutes.") && preview.innerText.includes("This is a preview.") && preview.primaries.length === 1 && preview.primaries[0] === "Back to the runway" && preview.instructionCount === 1
    && back.state === "runway" && back.badge === "Example" && back.figure === "12 min" && ms < 10000;
  check("L36 preview round trip", ok, JSON.stringify({ preview: { state: preview.state, primaries: preview.primaries, instructions: preview.instructionCount, previewFlag: preview.previewFlag }, back, ms, badgeBefore, eventLineBefore, errors }));
  await page.screenshot({ path: `${OUT}/shots/l36-back-on-runway.png` });
  fs.writeFileSync(`${OUT}/l36-preview.json`, JSON.stringify({ preview, back, ms, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- line 38: empty name + past time focus
{
  const { ctx, page, errors } = await open({ width: 1366, height: 625, clear: true, at: "2026-12-07T09:00:00" });
  await page.getByRole("button", { name: "Use my own event" }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const empty = await page.evaluate(() => ({
    msg: (document.getElementById("name-error") || {}).innerText || null,
    focus: document.activeElement.id,
    invalid: document.getElementById("event-name-input").getAttribute("aria-invalid"),
    describedby: document.getElementById("event-name-input").getAttribute("aria-describedby"),
    stored: localStorage.getItem("time-runway/event-v1"),
  }));
  await page.getByLabel("Event name").fill("Project Sync");
  await page.getByLabel("Time it starts").fill("08:55");
  await page.getByRole("button", { name: "Start the runway" }).click();
  await page.waitForTimeout(200);
  const past = await page.evaluate(() => ({
    msg: (document.getElementById("time-error") || {}).innerText || null,
    focus: document.activeElement.id,
    invalid: document.getElementById("event-time-input").getAttribute("aria-invalid"),
    describedby: document.getElementById("event-time-input").getAttribute("aria-describedby"),
    stored: localStorage.getItem("time-runway/event-v1"),
    primary: document.querySelector('[data-variant="primary"]').innerText.trim(),
    hintPresent: Boolean(document.getElementById("time-hint")),
  }));
  check("L38 empty name keeps focus + aria-invalid", empty.msg === "Give your event a name." && empty.focus === "event-name-input" && empty.invalid === "true" && empty.stored === null, JSON.stringify(empty));
  check("L38 past time keeps focus, names both descriptions, saves nothing", past.msg === "08:55 has already passed today." && past.focus === "event-time-input" && past.invalid === "true" && (past.describedby || "").includes("time-error") && (past.describedby || "").includes("time-hint") && past.stored === null && past.hintPresent, JSON.stringify(past));
  fs.writeFileSync(`${OUT}/l38-errors.json`, JSON.stringify({ empty, past, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- line 41a: forget -> Yes, forget
{
  const { ctx, page, errors } = await open({ width: 1366, height: 625, seed: saved(), at: "2026-12-07T14:00:00" });
  await page.getByRole("button", { name: "Forget this event" }).click();
  await page.waitForTimeout(150);
  const confirm = await page.evaluate(() => ({ buttons: [...document.querySelectorAll(".confirm button")].map((b) => b.innerText.trim()), focus: document.activeElement.innerText }));
  await page.getByRole("button", { name: "Yes, forget" }).click();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({
    state: document.getElementById("app").dataset.state,
    badge: document.querySelector(".badge").innerText,
    figure: document.querySelector("[data-figure]").innerText,
    stored: localStorage.getItem("time-runway/event-v1"),
    focus: document.activeElement.innerText,
    keys: Object.keys(localStorage),
  }));
  check("L41 forget -> Yes, forget", confirm.buttons.join(",") === "Yes, forget,Keep" && after.state === "runway" && after.badge === "Example" && after.figure === "12 min" && after.stored === null && after.focus.trim() === "Use my own event", JSON.stringify({ confirm, after, errors }));
  await page.screenshot({ path: `${OUT}/shots/l41-forgotten.png` });
  fs.writeFileSync(`${OUT}/l41-forget.json`, JSON.stringify({ confirm, after, errors }, null, 2));
  await ctx.close();
}

// ---------------------------------------------------------------- edge 1: 120-char and <script> names at 390
{
  const long = "W".repeat(120);
  const evil = `<script>alert(1)</script>`;
  for (const [label, name] of [["120-w", long], ["script", evil]]) {
    const { ctx, page, errors } = await open({ width: 390, height: 760, clear: true, at: "2026-12-07T14:00:00" });
    await page.getByRole("button", { name: "Use my own event" }).click();
    await page.getByLabel("Event name").fill(name);
    await page.getByLabel("Time it starts").fill("14:30");
    await page.getByRole("button", { name: "Start the runway" }).click();
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => {
      const el = document.querySelector("[data-event-name]");
      const doc = document.documentElement;
      const card = document.querySelector("[data-card]");
      const r = el.getBoundingClientRect();
      const lh = parseFloat(getComputedStyle(el).lineHeight) || r.height;
      return {
        state: document.getElementById("app").dataset.state,
        text: el.innerText,
        title: el.getAttribute("title"),
        scriptNodes: document.querySelectorAll("script").length,
        injected: [...document.querySelectorAll("script")].filter((s) => s.textContent.includes("alert(1)")).length,
        overflowDoc: doc.scrollWidth > doc.clientWidth,
        overflowCard: card.scrollWidth > card.clientWidth,
        height: r.height, lineHeight: lh, oneLine: r.height <= lh * 1.6, right: Math.round(r.right), innerW: innerWidth,
        stored: JSON.parse(localStorage.getItem("time-runway/event-v1") || "null"),
      };
    });
    const ok = d.state === "runway" && d.text === name && d.title === name && d.injected === 0 && !d.overflowDoc && !d.overflowCard && d.oneLine && d.right <= d.innerW + 1 && d.stored && d.stored.name === name;
    check(`E1 ${label} name at 390x760`, ok, JSON.stringify({ state: d.state, len: d.text.length, title: (d.title || "").length, injected: d.injected, overflowDoc: d.overflowDoc, overflowCard: d.overflowCard, oneLine: d.oneLine, right: d.right, innerW: d.innerW, height: d.height, lh: d.lineHeight, errors, storedName: d.stored && d.stored.name.slice(0, 40) }));
    await page.screenshot({ path: `${OUT}/shots/e1-${label}.png` });
    fs.writeFileSync(`${OUT}/e1-${label}.json`, JSON.stringify({ ...d, errors }, null, 2));
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(`${OUT}/dom-results.json`, JSON.stringify(results, null, 2));
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
console.log(failed.map((f) => "FAIL " + f.name).join("\n"));
