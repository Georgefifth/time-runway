import { launch, newPage, OUT } from "./helpers.mjs";
const browser = await launch();
const { page } = await newPage(browser);
await page.waitForTimeout(500);
const html = await page.evaluate(() => document.querySelector("#app").outerHTML);
console.log(html);
await browser.close();
