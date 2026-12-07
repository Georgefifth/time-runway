import { chromium } from "/home/yap/Hack/hack4service-neurohack/scripts/browser/node_modules/playwright/index.mjs";
import fs from "node:fs";

export const KEY = "time-runway/event-v1";
export const BASE = process.argv[2] || "http://localhost:5188";
export const OUT = "evidence/eval/slice-r1";

export function check(results, name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}

export async function launch() {
  return chromium.launch();
}

export async function newPage(browser, { width = 1366, height = 625, seed = null, storageThrows = false, reduced = false, clear = true, url = BASE } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  if (clear) {
    await context.addInitScript(({ key, seed }) => {
      try { localStorage.removeItem(key); } catch {}
      if (seed !== null && !sessionStorage.getItem("__seeded__")) {
        localStorage.setItem(key, JSON.stringify(seed));
        sessionStorage.setItem("__seeded__", "1");
      }
    }, { key: KEY, seed });
  }
  if (storageThrows) {
    await context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
    });
  }
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "load" });
  return { context, page, errors };
}

export function saveResults(file, results) {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/${file}`, JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed; ${failed.length} failed`);
  if (failed.length) console.log(failed.map((f) => ` FAIL ${f.name} — ${f.detail}`).join("\n"));
}
