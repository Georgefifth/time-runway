import "@fontsource/atkinson-hyperlegible-next/400.css";
import "@fontsource/atkinson-hyperlegible-next/700.css";
import "@fontsource/atkinson-hyperlegible-mono/500.css";
import "./styles/tokens.css";
import "./styles/app.css";

import { createStorage, type SavedEvent } from "./store";
import {
  MINUTE,
  dateKey,
  dayLabel,
  formatClock,
  formatRemaining,
  phaseFor,
  resolveEvent,
  nextOccurrence,
  parseClock,
  startedAgo,
  weekdayName,
} from "./time";
import { renderApp, type FormError, type FormDraft, type Mode, type Model } from "./view";

const appRoot = document.getElementById("app");
const liveRoot = document.getElementById("live");
if (!appRoot || !liveRoot) throw new Error("App shell missing");
const app: HTMLElement = appRoot;
const live: HTMLElement = liveRoot;

const storage = createStorage();
const params = new URLSearchParams(window.location.search);
let testOffset = 0;
{
  const atParam = params.get("at");
  const parsed = atParam ? new Date(atParam).getTime() : Number.NaN;
  // The test clock starts at that instant and then advances with the real clock.
  if (!Number.isNaN(parsed)) testOffset = parsed - Date.now();
}

function now(): number {
  return Date.now() + testOffset;
}

interface State {
  saved: SavedEvent | null;
  isExample: boolean;
  target: number;
  startedAt: number;
  lead: number;
  mode: Mode;
  preview: boolean;
  snoozeUntil: number;
  form: FormDraft | null;
  error: FormError | null;
  confirmForget: boolean;
  lastAnnounced: string;
  chimeFor: number;
}

const state: State = {
  saved: null,
  isExample: true,
  target: 0,
  startedAt: 0,
  lead: 10,
  mode: "runway",
  preview: false,
  snoozeUntil: 0,
  form: null,
  error: null,
  confirmForget: false,
  lastAnnounced: "",
  chimeFor: 0,
};

function phaseKind(): Mode {
  if (state.isExample) return "runway";
  const phase = phaseFor(state.target, now(), state.lead, state.snoozeUntil);
  return phase.kind;
}

function resetExample(): void {
  state.isExample = true;
  state.startedAt = now();
  state.target = state.startedAt + 12 * MINUTE;
  state.lead = 10;
  state.snoozeUntil = 0;
}

function loadSaved(): void {
  const saved = storage.read();
  if (!saved) {
    resetExample();
    state.mode = "runway";
    return;
  }
  state.saved = saved;
  state.isExample = false;
  state.startedAt = now();
  state.lead = saved.leadMinutes;
  state.target = resolveEvent(saved.time, now(), saved.repeatWeekdays, saved.date);
  const phase = phaseFor(state.target, now(), state.lead, 0);
  state.mode = phase.kind;
}

function announce(text: string): void {
  if (state.lastAnnounced === text) return;
  state.lastAnnounced = text;
  live.textContent = text;
}

function playChime(): void {
  if (!state.saved?.chime) return;
  if (state.chimeFor === state.target) return;
  state.chimeFor = state.target;
  const Ctor = window.AudioContext;
  if (!Ctor) return;
  try {
    const ctx = new Ctor();
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    gain.connect(ctx.destination);
    const start = ctx.currentTime;
    for (const [freq, offset] of [
      [880, 0],
      [1174.66, 0.22],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(start + offset);
      osc.stop(start + offset + 0.28);
    }
    app.dataset.chimeCount = String(Number(app.dataset.chimeCount ?? "0") + 1);
    window.setTimeout(() => {
      void ctx.close();
    }, 1200);
  } catch {
    /* A blocked AudioContext must never break the cue. */
  }
}

function setMode(mode: Mode, announceMilestone = true): void {
  const previous = state.mode;
  state.mode = mode;
  if (mode !== "cue") state.preview = false;
  render();
  if (!announceMilestone) return;
  if (mode === "cue" && previous !== "cue") {
    announce(cueSentence());
    playChime();
  }
  if (mode === "now" && previous !== "now") {
    announce(`${state.saved?.name ?? "Your event"} has started.`);
  }
}

function cueSentence(): string {
  const name = state.saved?.name ?? "Standup";
  if (state.preview) {
    return `${name} is in ${state.lead} minutes.`;
  }
  const left = Math.max(0, state.target - now());
  const minutes = Math.max(1, Math.ceil(left / MINUTE));
  return `${name} is in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

function timeLabel(): string {
  const clock = formatClock(state.target);
  if (state.saved?.date) return `${dayLabel(state.target, now())} · ${clock}`;
  return clock;
}

function model(): Model {
  const saved = state.saved;
  const name = saved?.name ?? "Standup";
  const left = state.target - now();
  const windowMs = Math.max(MINUTE, state.target - state.startedAt);
  const nowPct = Math.min(1, Math.max(0, (now() - state.startedAt) / windowMs));
  const flagPct = Math.min(1, Math.max(0, 1 - (state.lead * MINUTE) / windowMs));
  const phase = phaseFor(state.target, now(), state.lead, state.snoozeUntil);
  const nextTarget = saved
    ? nextOccurrence(saved.time, now(), saved.repeatWeekdays)
    : now();
  const clockTarget = state.mode === "passed" ? nextTarget : state.target;
  const clockLabel =
    state.mode === "passed"
      ? saved?.repeatWeekdays
        ? `next ${weekdayName(nextTarget)}`
        : "tomorrow"
      : state.mode === "cue"
        ? state.preview
          ? "starts at"
          : "today"
        : "was scheduled";
  return {
    mode: state.mode,
    name,
    timeLabel: timeLabel(),
    isExample: state.isExample,
    stored: !state.isExample,
    figure: formatRemaining(Math.max(0, left)),
    caption: `left until ${name}`,
    clockTime: formatClock(clockTarget),
    clockLabel,
    band: { start: state.startedAt, target: state.target, nowPct, flagPct, lead: state.lead },
    cueSentence: cueSentence(),
    instruction: "Finish the sentence, then close the tab.",
    preview: state.preview,
    nowSentence: `${name} ${startedAgo(Math.max(0, -left))}.`,
    passedSentence: `${saved?.time ?? ""} has already passed today.`,
    nextLabel: (state.mode === "form" ? state.form?.repeat : saved?.repeatWeekdays)
      ? "Use the next weekday"
      : "Use tomorrow",
    nextAction: `Preview the ${state.lead}-minute cue`,
    aheadLabel: `${saved?.time ?? ""} · the next one is ${dayLabel(nextTarget, now())} at ${saved?.time ?? ""}`,
    confirmForget: state.confirmForget,
    storageBlocked: !storage.available,
    form: state.form,
    error: state.error,
  };
}

function focus(selector: string): void {
  window.requestAnimationFrame(() => {
    const el = app?.querySelector<HTMLElement>(selector);
    el?.focus();
  });
}

function render(focusSelector?: string): void {
  app.innerHTML = renderApp(model());
  app.dataset.state = state.mode;
  app.dataset.cuePreview = String(state.mode === "cue" && state.preview);
  if (focusSelector) focus(focusSelector);
}

function tick(): void {
  if (state.mode === "form") return;
  if (state.preview) {
    updateLive();
    return;
  }
  const t = now();
  if (state.isExample) {
    if (t >= state.target - state.lead * MINUTE) {
      resetExample();
      if (state.mode !== "runway") setMode("runway");
      else render();
      return;
    }
  }
  if (state.mode !== "switched") {
    const kind = phaseKind();
    if (kind !== state.mode) {
      setMode(kind);
      return;
    }
  }
  updateLive();
}

function updateLive(): void {
  if (state.mode === "runway") {
    const left = Math.max(0, state.target - now());
    const windowMs = Math.max(MINUTE, state.target - state.startedAt);
    const nowPct = Math.min(1, Math.max(0, (now() - state.startedAt) / windowMs));
    const fill = app?.querySelector<HTMLElement>("[data-band-fill]");
    const marker = app?.querySelector<HTMLElement>("[data-now-marker]");
    const figure = app?.querySelector<HTMLElement>("[data-figure]");
    if (fill) fill.style.width = `${(nowPct * 100).toFixed(1)}%`;
    if (marker) marker.style.left = `${(nowPct * 100).toFixed(1)}%`;
    if (figure) figure.textContent = formatRemaining(left);
    return;
  }
  if (state.mode === "cue" && !state.preview) {
    const sentence = app?.querySelector<HTMLElement>("#cue-sentence");
    if (sentence) sentence.textContent = cueSentence();
    return;
  }
  if (state.mode === "now") {
    const sentence = app?.querySelector<HTMLElement>("#now-sentence");
    const left = state.target - now();
    const name = state.saved?.name ?? "Standup";
    if (sentence) sentence.textContent = `${name} ${startedAgo(Math.max(0, -left))}.`;
  }
}

app.addEventListener("keydown", (event) => {
  const chip = (event.target as HTMLElement).closest<HTMLElement>('[data-action="lead"]');
  if (!chip) return;
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const chips = Array.from(app.querySelectorAll<HTMLElement>('[data-action="lead"]'));
  const index = chips.indexOf(chip);
  const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
  const next = chips[(index + step + chips.length) % chips.length];
  next?.focus();
  next?.click();
});

function openForm(prefill: boolean, date?: string): void {
  state.form = {
    name: prefill ? (state.saved?.name ?? "") : "",
    time: prefill ? (state.saved?.time ?? "") : "",
    lead: prefill ? (state.saved?.leadMinutes ?? 10) : 10,
    repeat: prefill ? (state.saved?.repeatWeekdays ?? false) : false,
    chime: prefill ? (state.saved?.chime ?? false) : false,
    ...(date ? { date } : {}),
  };
  state.error = null;
  state.mode = "form";
  render("#event-name-input");
}

function submitForm(): void {
  const draft = state.form;
  if (!draft) return;
  const name = draft.name.trim();
  if (!name) {
    state.error = { field: "name", message: "Give your event a name." };
    render("#event-name-input");
    return;
  }
  if (!parseClock(draft.time)) {
    state.error = { field: "time", message: "Choose the time it starts." };
    render("#event-time-input");
    return;
  }
  const instant = resolveEvent(draft.time, now(), draft.repeat, draft.date ?? null);
  if (instant <= now()) {
    state.error = {
      field: "time",
      message: `${draft.time} has already passed today.`,
      past: true,
    };
    render("#event-time-input");
    return;
  }
  saveEvent(draft);
}

function saveEvent(draft: FormDraft, date?: string): void {
  const event: SavedEvent = {
    name: draft.name.trim(),
    time: draft.time,
    leadMinutes: draft.lead as 5 | 10 | 15,
    repeatWeekdays: draft.repeat,
    chime: draft.chime,
    savedAt: now(),
  };
  if (date ?? draft.date) event.date = date ?? draft.date;
  state.saved = event;
  storage.write(event);
  state.isExample = false;
  state.startedAt = now();
  state.lead = event.leadMinutes;
  state.target = resolveEvent(event.time, now(), event.repeatWeekdays, event.date);
  state.snoozeUntil = 0;
  state.form = null;
  state.error = null;
  state.confirmForget = false;
  state.lastAnnounced = "";
  const phase = phaseFor(state.target, now(), state.lead, 0);
  setMode(phase.kind, phase.kind === "cue");
}

function useNextDay(): void {
  const draft = state.form;
  if (draft) {
    const date = dateKey(nextOccurrence(draft.time, now(), draft.repeat));
    saveEvent(draft, date);
    return;
  }
  const saved = state.saved;
  if (!saved) return;
  const date = dateKey(nextOccurrence(saved.time, now(), saved.repeatWeekdays));
  saveEvent(
    {
      name: saved.name,
      time: saved.time,
      lead: saved.leadMinutes,
      repeat: saved.repeatWeekdays,
      chime: saved.chime,
    },
    date,
  );
}

function forget(): void {
  state.confirmForget = true;
  render('[data-action="forget-yes"]');
}

function forgetConfirmed(): void {
  storage.clear();
  state.saved = null;
  state.confirmForget = false;
  state.form = null;
  state.error = null;
  state.snoozeUntil = 0;
  state.lastAnnounced = "";
  resetExample();
  state.mode = "runway";
  render('[data-action="open-form"]');
}

function snooze(): void {
  if (!state.saved) return;
  state.saved = { ...state.saved, leadMinutes: 5 };
  storage.write(state.saved);
  state.lead = 5;
  state.snoozeUntil = now() + 5 * MINUTE;
  state.lastAnnounced = "";
  setMode("runway");
}

app.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  switch (action) {
    case "preview":
      state.preview = true;
      setMode("cue", false);
      focus('[data-action="back"]');
      break;
    case "back":
      state.preview = false;
      setMode(phaseKind(), false);
      focus('[data-action="preview"]');
      break;
    case "ack":
      setMode("switched", false);
      focus('[data-action="next"]');
      break;
    case "snooze":
      snooze();
      break;
    case "open-form": {
      if (state.saved && state.mode === "passed") {
        const nextDate = dateKey(nextOccurrence(state.saved.time, now(), state.saved.repeatWeekdays));
        openForm(true, nextDate);
        break;
      }
      openForm(Boolean(state.saved && !state.isExample));
      break;
    }
    case "cancel":
      state.form = null;
      state.error = null;
      setMode(phaseKind(), false);
      focus('[data-action="open-form"]');
      break;
    case "next": {
      if (!state.saved) {
        openForm(false);
        break;
      }
      const nextDate = dateKey(nextOccurrence(state.saved.time, now(), state.saved.repeatWeekdays));
      openForm(true, nextDate);
      break;
    }
    case "use-tomorrow":
      useNextDay();
      break;
    case "submit":
      submitForm();
      break;
    case "lead": {
      const lead = Number(target.dataset.lead);
      if (state.form) state.form.lead = lead;
      app.querySelectorAll<HTMLElement>('[data-action="lead"]').forEach((chip) => {
        chip.setAttribute("aria-checked", String(Number(chip.dataset.lead) === lead));
      });
      break;
    }
    case "forget":
      forget();
      break;
    case "forget-yes":
      forgetConfirmed();
      break;
    case "forget-keep":
      state.confirmForget = false;
      render('[data-action="forget"]');
      break;
  }
});

app.addEventListener("input", (event) => {
  const target = event.target as HTMLInputElement;
  if (!state.form) return;
  if (target.name === "name") state.form.name = target.value;
  if (target.name === "time") {
    state.form.time = target.value;
    // A time the visitor just edited is resolved again from now; a day pinned by
    // "Use tomorrow" or "Choose another time" only applies to the time it was chosen for.
    state.form.date = undefined;
  }
  if (target.name === "repeat") state.form.repeat = target.checked;
  if (target.name === "chime") state.form.chime = target.checked;
  if (state.error) {
    // Clear the error in place: replacing the focused input would reset the caret
    // and scramble what the visitor is typing.
    const cleared = state.error;
    state.error = null;
    const errorNode = app.querySelector(".field-error");
    if (errorNode) errorNode.remove();
    const field = app.querySelector<HTMLInputElement>(cleared.field === "name" ? "#event-name-input" : "#event-time-input");
    if (field) {
      field.removeAttribute("aria-invalid");
      if (field.id === "event-time-input") field.setAttribute("aria-describedby", "time-hint");
      else field.removeAttribute("aria-describedby");
    }
    if (cleared.past) {
      const primary = app.querySelector<HTMLElement>('.form-card .actions [data-variant="primary"]');
      if (primary) {
        primary.textContent = "Start the runway";
        primary.dataset.action = "submit";
      }
    }
  }
});

app.addEventListener("submit", (event) => {
  event.preventDefault();
  submitForm();
});

for (const signal of ["visibilitychange", "focus", "pageshow"] as const) {
  window.addEventListener(signal, () => tick());
}

loadSaved();
render();
if (state.mode === "cue") {
  announce(cueSentence());
  playChime();
}
window.setInterval(tick, 1000);
