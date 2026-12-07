// Round 3: the moment cards (Now, Passed, Passed+weekday, Switched, fired cue).
// Counts how many times the clock time is printed, checks the clock element is visible at
// 390 with its label, checks where it sits relative to the sentence, and measures contrast
// of the clock figure and its label against their background.
import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

const LIVE = "https://hack4service-neurohack.vercel.app";
const OUT = "evidence/eval/slice-r3";
const KEY = "time-runway/event-v1";
fs.mkdirSync(`${OUT}/shots`, { recursive: true });
const iso = (y, mo, d, h, mi, s = 0) => new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
const SEED = (o = {}) => ({ name: "Project Sync", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() - 600000, ...o });
const browser = await chromium.launch();

const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); return m ? m[1].split(",").map((x) => parseFloat(x)) : [0, 0, 0]; };
const lin = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const la = lum(parse(a)) + 0.05, lb = lum(parse(b)) + 0.05; return Math.round((Math.max(la, lb) / Math.min(la, lb)) * 100) / 100; };

const views = [
  ["now", { at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "14:20" }), clock: "14:20" }],
  ["passed", { at: iso(2026, 12, 11, 14, 30, 5), seed: SEED({ time: "10:34" }), clock: "10:34" }],
  ["passed-weekday", { at: iso(2026, 12, 11, 19, 10, 0), seed: SEED({ time: "18:00", repeatWeekdays: true }), clock: "18:00" }],
  ["switched", { at: iso(2026, 12, 11, 14, 19, 58), seed: SEED(), clock: "14:30", act: "cue-ack" }],
  ["cue-fired", { at: iso(2026, 12, 11, 14, 19, 58), seed: SEED(), clock: "14:30", act: "cue" }],
];

const report = { checks: [] };
const check = (name, ok, detail = "") => { report.checks.push({ name, ok: !!ok, detail }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); };

for (const [name, v] of views) {
  for (const [vp, width, height] of [["1366", 1366, 625], ["390", 390, 760]]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    await ctx.addInitScript(({ key, seed }) => { try { localStorage.removeItem(key); localStorage.setItem(key, JSON.stringify(seed)); } catch {} }, { key: KEY, seed: v.seed });
    const page = await ctx.newPage();
    await page.goto(`${LIVE}?at=${encodeURIComponent(v.at)}`, { waitUntil: "load" });
    if (v.act) {
      await page.waitForFunction(() => document.querySelector("#app").dataset.state === "cue", null, { timeout: 9000 });
      if (v.act === "cue-ack") { await page.click('[data-action="ack"]'); await page.waitForTimeout(150); }
    } else {
      await page.waitForTimeout(200);
    }
    const m = await page.evaluate((clock) => {
      const card = document.querySelector("[data-card]");
      const text = card.innerText.replace(/\n+/g, " | ");
      const occurrences = (text.match(new RegExp(clock.replace(":", ":"), "g")) || []).length;
      const cEl = document.querySelector(".moment-clock");
      const sEl = document.querySelector(".moment-sentence, .cue-sentence");
      const sub = document.querySelector(".moment-sub");
      const bgOf = (el) => {
        let n = el;
        while (n && n !== document.documentElement) {
          const bg = getComputedStyle(n).backgroundColor;
          const mm = /rgba?\(([^)]+)\)/.exec(bg);
          if (mm) { const p = mm[1].split(",").map((x) => parseFloat(x.trim())); if ((p.length > 3 ? p[3] : 1) > 0.95) return bg; }
          n = n.parentElement;
        }
        return getComputedStyle(document.body).backgroundColor;
      };
      const label = cEl?.querySelector(".moment-clock-label");
      const cs = cEl ? getComputedStyle(cEl) : null;
      return {
        state: document.querySelector("#app").dataset.state,
        text,
        occurrences,
        clock: cEl ? {
          text: cEl.innerText.replace(/\n+/g, " "),
          visible: cs.display !== "none" && cs.visibility !== "hidden" && cEl.getBoundingClientRect().width > 0,
          display: cs.display,
          ariaHidden: cEl.getAttribute("aria-hidden"),
          fontSize: cs.fontSize,
          color: cs.color,
          bg: bgOf(cEl),
          top: Math.round(cEl.getBoundingClientRect().top),
          left: Math.round(cEl.getBoundingClientRect().left),
          sentenceTop: sEl ? Math.round(sEl.getBoundingClientRect().top) : null,
          sentenceLeft: sEl ? Math.round(sEl.getBoundingClientRect().left) : null,
          labelText: label?.innerText,
          labelColor: label ? getComputedStyle(label).color : null,
          labelBg: label ? bgOf(label) : null,
        } : null,
        sub: sub ? sub.innerText : null,
      };
    }, v.clock);
    if (m.clock) {
      m.clock.clockRatio = ratio(m.clock.color, m.clock.bg);
      m.clock.labelRatio = m.clock.labelColor ? ratio(m.clock.labelColor, m.clock.labelBg) : null;
    }
    await page.screenshot({ path: `${OUT}/shots/moment-${name}-${vp}.png` });
    report[`${name}-${vp}`] = m;
    check(`${name} ${vp}: clock printed at most twice in the card`, m.occurrences <= 2, `occurrences=${m.occurrences} :: ${m.text.slice(0, 150)}`);
    check(`${name} ${vp}: one clock element visible with a label`, !!m.clock && m.clock.visible && !!m.clock.labelText, JSON.stringify(m.clock && { text: m.clock.text, label: m.clock.labelText, display: m.clock.display }));
    if (m.clock) {
      check(`${name} ${vp}: clock contrast >= 4.5:1 (figure ${m.clock.clockRatio}, label ${m.clock.labelRatio})`, m.clock.clockRatio >= 4.5 && m.clock.labelRatio >= 4.5, `${m.clock.color} on ${m.clock.bg} / ${m.clock.labelColor} on ${m.clock.labelBg}`);
      const above = vp === "390" ? m.clock.top < m.clock.sentenceTop : m.clock.left > m.clock.sentenceLeft;
      check(`${name} ${vp}: clock sits ${vp === "390" ? "above" : "right of"} the sentence`, above, `clock top=${m.clock.top} left=${m.clock.left}; sentence top=${m.clock.sentenceTop} left=${m.clock.sentenceLeft}`);
    }
    await ctx.close();
  }
}

fs.writeFileSync(`${OUT}/moment-cards.json`, JSON.stringify(report, null, 2));
const failed = report.checks.filter((c) => !c.ok);
console.log(`\n${report.checks.length - failed.length}/${report.checks.length} passed`);
await browser.close();
process.exit(failed.length ? 1 : 0);
