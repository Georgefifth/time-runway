// Time Runway demo capture — CommonJS, shared session so localStorage persists.
// Run: node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --check
//      node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --dry --out demo/capture --size=1600x900
const LIVE = "https://hack4service-neurohack.vercel.app/";

const pad = (n) => String(n).padStart(2, "0");
const clockAt = (minutesFromNow) => {
  const d = new Date(Date.now() + minutesFromNow * 60000);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Six minutes ahead, evaluated inside the page at the moment the cue scene runs.
const setSixMinutesAhead = `
(() => {
  const d = new Date(Date.now() + 6 * 60000);
  const v = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  const el = document.getElementById("event-time-input");
  el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
})()`;

module.exports = [
  {
    name: "landing",
    session: "app",
    url: LIVE,
    actions: [
      { type: "waitFor", sel: '[data-variant="primary"]' },
      { type: "measure", id: "figure", sel: "[data-figure]", padPx: 12 },
      { type: "measure", id: "preview", sel: '[data-action="preview"]', padPx: 10 },
      { type: "wait", ms: 4000 },
    ],
  },
  {
    name: "preview",
    session: "app",
    actions: [
      { type: "click", sel: '[data-action="preview"]' },
      { type: "waitFor", sel: ".cue-card" },
      { type: "measure", id: "cue-sentence", sel: "#cue-sentence", padPx: 12 },
      { type: "wait", ms: 3300 },
      { type: "click", sel: '[data-action="back"]' },
      { type: "waitFor", sel: '[data-action="preview"]' },
      { type: "wait", ms: 800 },
    ],
  },
  {
    name: "form",
    session: "app",
    actions: [
      { type: "click", sel: '[data-action="open-form"]' },
      { type: "waitFor", sel: "#event-name-input" },
      { type: "fill", sel: "#event-name-input", text: "Budget review" },
      { type: "fill", sel: "#event-time-input", text: clockAt(45) },
      { type: "click", sel: '[data-action="lead"][data-lead="10"]' },
      { type: "wait", ms: 700 },
      { type: "click", sel: '[data-action="submit"]' },
      { type: "waitFor", sel: ".event-name" },
      { type: "measure", id: "own-figure", sel: "[data-figure]", padPx: 12 },
      { type: "wait", ms: 2200 },
      { type: "goto", url: LIVE },
      { type: "waitFor", sel: ".event-name" },
      { type: "wait", ms: 1600 },
    ],
  },
  {
    name: "cue",
    session: "app",
    actions: [
      { type: "click", sel: '[data-action="open-form"]' },
      { type: "waitFor", sel: "#event-time-input" },
      { type: "exec", js: setSixMinutesAhead },
      { type: "click", sel: '[data-action="lead"][data-lead="5"]' },
      { type: "wait", ms: 500 },
      { type: "click", sel: '[data-action="submit"]' },
      { type: "waitFor", sel: ".event-name" },
      { type: "wait", ms: 900 },
      {
        type: "fastForward",
        speed: 16,
        label: "16x wait · six minutes to the lead",
        actions: [
          { type: "waitFor", sel: '#app[data-state="cue"]', timeout: 120000 },
          { type: "wait", ms: 2400 },
        ],
      },
    ],
  },
];
