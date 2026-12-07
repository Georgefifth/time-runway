// Round 3: capture every screen state at both viewports with geometry, contrast,
// font sizes, tap targets and screenshots. Covers C26, C27 and structural regressions.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });

const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();

const AUDIT = (node) => {
  // runs in page
  const out = { texts: [], targets: [], fonts: [], overflow: null, primary: null, scrollH: 0, innerH: innerHeight };
  const bgOf = (el) => {
    let n = el;
    while (n && n !== document.documentElement) {
      const bg = getComputedStyle(n).backgroundColor;
      const m = /rgba?\(([^)]+)\)/.exec(bg);
      if (m) {
        const p = m[1].split(",").map((s) => parseFloat(s.trim()));
        if ((p.length > 3 ? p[3] : 1) > 0.95) return bg;
      }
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
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const label = (t.textContent || "").trim();
    if (!label) continue;
    out.texts.push({
      text: label.slice(0, 60),
      color: style.color,
      bg: bgOf(el),
      fontSize: parseFloat(style.fontSize),
      fontFamily: style.fontFamily.split(",")[0].replace(/"/g, ""),
      weight: style.fontWeight,
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      clipped: r.right > innerWidth + 1,
    });
  }
  for (const n of document.querySelectorAll("button, a, input, [role=radio], [tabindex]")) {
    const r = n.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const style = getComputedStyle(n);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const isInlineLink = n.tagName === "A" || (n.classList.contains("link") && n.closest("p"));
    out.targets.push({
      label: (n.innerText || n.value || n.getAttribute("aria-label") || n.type || "").trim().slice(0, 40),
      tag: n.tagName,
      w: Math.round(r.width),
      h: Math.round(r.height),
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      inFold: r.top >= 0 && r.bottom <= innerHeight,
      inlineLink: isInlineLink,
    });
  }
  const p = document.querySelector('[data-variant="primary"]');
  if (p) {
    const r = p.getBoundingClientRect();
    out.primary = { label: p.innerText.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), inFold: r.bottom <= innerHeight && r.top >= 0 };
  }
  const doc = document.documentElement;
  out.overflow = doc.scrollWidth > doc.clientWidth;
  const card = document.querySelector("[data-card]");
  out.cardOverflow = card ? card.scrollWidth > card.clientWidth : null;
  out.scrollH = doc.scrollHeight;
  out.state = document.querySelector("#app").dataset.state;
  out.liveRegions = document.querySelectorAll('[aria-live="polite"]').length;
  out.cardText = card ? card.innerText.replace(/\n+/g, " | ") : "";
  out.cardBg = card ? getComputedStyle(card).backgroundColor : null;
  out.bodyText = document.body.innerText.replace(/\n+/g, " | ");
  return out;
};

function contrast(a, b) {
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); return m ? m[1].split(",").map((x) => parseFloat(x)) : [0, 0, 0]; };
  const lin = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  const la = lum(parse(a)) + 0.05, lb = lum(parse(b)) + 0.05;
  return Math.round((Math.max(la, lb) / Math.min(la, lb)) * 100) / 100;
}

const browser = await chromium.launch();
const report = {};

async function shot(name, { width, height, at = null, seed = null, act = null, reduced = false }) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  await ctx.addInitScript(({ key, seed }) => {
    try { localStorage.removeItem(key); if (seed) localStorage.setItem(key, JSON.stringify(seed)); } catch {}
  }, { key: KEY, seed });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  const url = at ? `${LIVE}?at=${encodeURIComponent(at)}` : LIVE;
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(150);
  if (act) await act(page);
  await page.waitForTimeout(150);
  const audit = await page.evaluate(AUDIT);
  audit.contrast = audit.texts.map((t) => ({ text: t.text, ratio: contrast(t.color, t.bg), fontSize: t.fontSize, color: t.color, bg: t.bg }));
  audit.errors = errors;
  audit.url = url;
  await page.screenshot({ path: `${OUT}/shots/${name}.png`, fullPage: false });
  report[name] = audit;
  await ctx.close();
  return audit;
}

const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });

const views = [
  ["runway-example", { seed: null, at: iso(2026, 12, 11, 14, 7, 1) }],
  ["runway-saved-15", { seed: SEED({ leadMinutes: 15, time: "15:10" }), at: iso(2026, 12, 11, 14, 7, 1) }],
  ["form", { seed: null, at: iso(2026, 12, 11, 14, 7, 1), act: async (p) => { await p.click('[data-action="open-form"]'); } }],
  ["form-empty-error", { seed: null, at: iso(2026, 12, 11, 14, 7, 1), act: async (p) => { await p.click('[data-action="open-form"]'); await p.click('[data-action="submit"]'); } }],
  ["form-past-repeat", { seed: null, at: iso(2026, 12, 11, 9, 0, 10), act: async (p) => {
      await p.click('[data-action="open-form"]');
      await p.fill("#event-name-input", "Budget review");
      await p.fill("#event-time-input", "08:55");
      await p.check('input[name="repeat"]');
      await p.click('[data-action="submit"]');
    } }],
  ["cue-preview", { seed: null, at: iso(2026, 12, 11, 14, 7, 1), act: async (p) => { await p.click('[data-action="preview"]'); } }],
  ["cue-fired", { seed: SEED(), at: iso(2026, 12, 11, 14, 19, 58), act: async (p) => { await p.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 8000 }); } }],
  ["now", { seed: SEED({ time: "14:20" }), at: iso(2026, 12, 11, 14, 30, 5) }],
  ["passed", { seed: SEED({ time: "10:34" }), at: iso(2026, 12, 11, 14, 30, 5) }],
  ["passed-weekday", { seed: SEED({ time: "18:00", repeatWeekdays: true }), at: iso(2026, 12, 11, 19, 10, 0) }],
  ["switched", { seed: SEED(), at: iso(2026, 12, 11, 14, 19, 58), act: async (p) => {
      await p.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 8000 });
      await p.click('[data-action="ack"]');
    } }],
  ["forget-confirm", { seed: SEED({ time: "15:10" }), at: iso(2026, 12, 11, 14, 7, 1), act: async (p) => { await p.click('[data-action="forget"]'); } }],
];

for (const [name, opts] of views) {
  for (const [vp, w, h] of [["1366", 1366, 625], ["390", 390, 760]]) {
    await shot(`${name}-${vp}`, { width: w, height: h, ...opts });
  }
}

fs.writeFileSync(`${OUT}/states.json`, JSON.stringify(report, null, 2));

// summarise
for (const [name, a] of Object.entries(report)) {
  const low = a.contrast.filter((c) => c.ratio < 4.5);
  const small = a.texts.filter((t) => t.fontSize < 14);
  const tiny = a.targets.filter((t) => !t.inlineLink && (t.w < 44 || t.h < 44));
  const links = a.targets.filter((t) => t.inlineLink && (t.w < 24 || t.h < 24));
  console.log(
    `${name.padEnd(24)} state=${(a.state || "").padEnd(9)} primary=${a.primary ? a.primary.label + " b" + a.primary.bottom + (a.primary.inFold ? "" : " OUTFOLD") : "none"} overflow=${a.overflow} cardOverflow=${a.cardOverflow} lowContrast=${low.length}${low.length ? " " + JSON.stringify(low.slice(0, 4)) : ""} smallFonts=${small.length}${small.length ? " " + JSON.stringify(small.slice(0, 3).map((s) => s.text + "@" + s.fontSize)) : ""} smallTargets=${tiny.length}${tiny.length ? " " + JSON.stringify(tiny.slice(0, 4)) : ""} smallLinks=${links.length} live=${a.liveRegions} errors=${a.errors.length}`,
  );
}
await browser.close();
