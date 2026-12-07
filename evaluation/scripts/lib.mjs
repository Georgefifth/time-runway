import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

export const KEY = "time-runway/event-v1";
export const LIVE = "https://hack4service-neurohack.vercel.app";
export const LOCAL = "http://localhost:5188";
export const OUT = "evidence/eval/slice-r1";

export const results = [];
export function check(name, ok, detail = "") {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

export function save(file) {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${file}`, JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
  return failed.length;
}

export async function browser() {
  return chromium.launch();
}

/** Local-time ISO for ?at= (no Z conversion surprises: build a Date and use toISOString). */
export function iso(y, mo, d, h, mi, s = 0) {
  return new Date(y, mo - 1, d, h, mi, s, 0).toISOString();
}
export function hm(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
export function withAt(url, atIso) {
  const u = new URL(url);
  u.searchParams.set("at", atIso);
  return u.toString();
}

export async function open(b, opts = {}) {
  const {
    base = LIVE,
    width = 1366,
    height = 625,
    seed = null,
    at = null,
    storageThrows = false,
    reduced = false,
    keepStorage = false,
    seedKey = KEY,
  } = opts;
  const ctx = await b.newContext({
    viewport: { width, height },
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const errors = [];
  if (!keepStorage || seed !== null) {
    await ctx.addInitScript(
      ({ key, seed }) => {
        try {
          if (!sessionStorage.getItem("__seeded__")) {
            localStorage.removeItem(key);
            if (seed) localStorage.setItem(key, JSON.stringify(seed));
            sessionStorage.setItem("__seeded__", "1");
          }
        } catch {}
      },
      { key: seedKey, seed },
    );
  }
  if (storageThrows) {
    await ctx.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
  }
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  const url = at ? withAt(base, at) : base;
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "load" });
  return { ctx, page, errors, url, loadMs: Date.now() - t0 };
}

/** Accessible name approximation: aria-label, else labelledby text, else innerText. */
export async function accName(el) {
  return el.evaluate((node) => {
    const aria = node.getAttribute("aria-label");
    if (aria) return aria.trim();
    const by = node.getAttribute("aria-labelledby");
    if (by) {
      const parts = by.split(/\s+/).map((id) => document.getElementById(id)?.innerText ?? "");
      const text = parts.join(" ").trim();
      if (text) return text;
    }
    return (node.innerText || node.textContent || "").replace(/\s+/g, " ").trim();
  });
}

export async function state(page) {
  return page.getAttribute("#app", "data-state");
}

export async function cardText(page) {
  return page.evaluate(() => document.querySelector('[data-card]')?.innerText ?? "");
}

export async function bodyText(page) {
  return page.evaluate(() => document.body.innerText);
}

/** Contrast helpers: parse rgb(a) and compute WCAG ratio. */
export function parseColor(str) {
  const m = /rgba?\(([^)]+)\)/.exec(str);
  if (!m) return null;
  const parts = m[1].split(",").map((s) => parseFloat(s.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
}
function lin(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function lum(c) {
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}
export function ratio(a, b) {
  const la = lum(a) + 0.05;
  const lb = lum(b) + 0.05;
  return Math.round((Math.max(la, lb) / Math.min(la, lb)) * 100) / 100;
}

/** Effective background colour by walking ancestors until a non-transparent paint. */
export const effectiveBg = `(node) => {
  let el = node;
  while (el && el !== document.documentElement) {
    const bg = getComputedStyle(el).backgroundColor;
    const m = /rgba?\\(([^)]+)\\)/.exec(bg);
    if (m) {
      const p = m[1].split(',').map((s) => parseFloat(s.trim()));
      const a = p.length > 3 ? p[3] : 1;
      if (a > 0.95) return bg;
    }
    el = el.parentElement;
  }
  return getComputedStyle(document.body).backgroundColor;
}`;
