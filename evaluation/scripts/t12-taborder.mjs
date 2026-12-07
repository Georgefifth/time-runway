// Tab order + focus visibility in every state at 1366x625 and 390x760.
import { check, save, browser, open, iso } from "./lib.mjs";
const b = await browser();
const S = "evidence/eval/slice-r1/shots";

async function orderOf(page) {
  const seq = [];
  await page.evaluate(() => { document.activeElement?.blur?.(); document.body.focus(); });
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const a = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = el ? getComputedStyle(el) : null;
      const r = el?.getBoundingClientRect?.();
      return {
        tag: el?.tagName,
        id: el?.id || null,
        action: el?.getAttribute?.("data-action") || null,
        text: (el?.innerText || "").trim().slice(0, 28),
        ring: cs ? (parseFloat(cs.outlineWidth) > 0 && cs.outlineStyle !== "none") || (cs.boxShadow && cs.boxShadow !== "none") : false,
        top: r ? Math.round(r.top) : null, left: r ? Math.round(r.left) : null,
      };
    });
    if (a.tag === "BODY") { if (i === 0) continue; else break; }
    seq.push(a);
  }
  return seq;
}

const seedNow = { name: "Budget review", time: "14:24", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
const seedCue = { name: "Budget review", time: "14:30", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
const seedPassed = { name: "Budget review", time: "10:34", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };
const seedSaved = { name: "Budget review", time: "16:00", leadMinutes: 10, repeatWeekdays: false, chime: false, savedAt: Date.now() };

const cases = [
  ["runway", { at: iso(2026, 12, 7, 14, 7, 1) }, null],
  ["saved-runway", { at: iso(2026, 12, 7, 15, 0, 0), seed: seedSaved }, null],
  ["form", { at: iso(2026, 12, 7, 15, 0, 0), seed: seedSaved }, async (p) => { await p.click('[data-action="open-form"]'); }],
  ["preview", { at: iso(2026, 12, 7, 15, 0, 0), seed: seedSaved }, async (p) => { await p.click('[data-action="preview"]'); }],
  ["cue", { at: iso(2026, 12, 7, 14, 20, 0), seed: seedCue }, null],
  ["now", { at: iso(2026, 12, 7, 14, 34, 0), seed: seedNow }, null],
  ["passed", { at: iso(2026, 12, 7, 14, 34, 0), seed: seedPassed }, null],
  ["switched", { at: iso(2026, 12, 7, 14, 20, 0), seed: seedCue }, async (p) => { await p.click('[data-action="ack"]'); }],
];

const all = {};
for (const [label, opts, prep] of cases) {
  const rows = {};
  for (const [vp, w, h] of [["1366", 1366, 625], ["390", 390, 760]]) {
    const { page, ctx } = await open(b, { width: w, height: h, ...opts });
    await page.waitForTimeout(200);
    if (prep) await prep(page);
    await page.waitForTimeout(150);
    const seq = await orderOf(page);
    rows[vp] = seq;
    if (vp === "390") await page.screenshot({ path: `${S}/tab-${label}-390.png` });
    await ctx.close();
  }
  all[label] = rows;
}
for (const [label, rows] of Object.entries(all)) {
  for (const [vp, seq] of Object.entries(rows)) {
    const ids = seq.map((s) => s.action || s.id || s.text);
    const inVisualOrder = seq.every((s, i) => i === 0 || (s.top > seq[i - 1].top || (s.top === seq[i - 1].top && s.left >= seq[i - 1].left)));
    const rings = seq.every((s) => s.ring);
    check(`Tab order ${label} @${vp}: ${ids.join(" > ")}`, seq.length > 0 && inVisualOrder && rings, JSON.stringify({ seq, inVisualOrder, rings }));
  }
}
console.log(JSON.stringify(all, null, 1).slice(0, 4000));
save("t12-taborder.json");
await b.close();
