import { formatClock, weekdayShort } from "./time";

export type Mode = "runway" | "form" | "cue" | "now" | "passed" | "switched";

export interface BandModel {
  start: number;
  target: number;
  nowPct: number;
  flagPct: number;
  lead: number;
}

export interface Model {
  mode: Mode;
  name: string;
  timeLabel: string;
  isExample: boolean;
  stored: boolean;
  figure: string;
  caption: string;
  clockTime: string;
  clockLabel: string;
  band: BandModel;
  cueSentence: string;
  instruction: string;
  preview: boolean;
  nowSentence: string;
  passedSentence: string;
  nextLabel: string;
  nextAction: string;
  aheadLabel: string;
  confirmForget: boolean;
  storageBlocked: boolean;
  form: FormDraft | null;
  error: FormError | null;
}

export interface FormDraft {
  name: string;
  time: string;
  lead: number;
  repeat: boolean;
  chime: boolean;
  /** Set when the form was opened to offer the next occurrence of a saved event. */
  date?: string;
}

export interface FormError {
  field: "name" | "time";
  message: string;
  past?: boolean;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function iconClock(): string {
  return `<svg class="brand-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>`;
}

function bandLabel(instant: number, start: number, target: number): string {
  const longWindow = Math.abs(target - start) > 6 * 60 * 60 * 1000;
  return longWindow ? `${weekdayShort(instant)} ${formatClock(instant)}` : formatClock(instant);
}

function band(model: Model): string {
  const b = model.band;
  const nowPct = Math.round(b.nowPct * 1000) / 10;
  const flagPct = Math.round(b.flagPct * 1000) / 10;
  const flagAlign = flagPct > 88 ? "end" : flagPct < 12 ? "start" : "center";
  const windowMinutes = Math.max(1, (b.target - b.start) / 60000);
  const stepMinutes = windowMinutes <= 30 ? 1 : windowMinutes <= 180 ? 5 : 60;
  const tickPct = (stepMinutes / windowMinutes) * 100;
  return `
    <div class="band-wrap">
      <div class="band" data-band role="group" aria-label="Time from ${bandLabel(b.start, b.start, b.target)} to ${bandLabel(b.target, b.start, b.target)}, with the get-ready line ${b.lead} minutes before the end">
        <div class="band-fill" data-band-fill style="width:${nowPct}%"></div>
        <div class="band-ticks" aria-hidden="true" style="--tick:${tickPct.toFixed(3)}%"></div>
        <div class="now-marker" data-now-marker style="left:${nowPct}%"><span class="now-pill">Now</span></div>
        <div class="lead-flag" data-lead-flag data-align="${flagAlign}" style="left:${flagPct}%"><span class="flag-pill">${b.lead} min</span></div>
      </div>
      <div class="band-times" aria-hidden="true"><span>${bandLabel(b.start, b.start, b.target)}</span><span>${bandLabel(b.target, b.start, b.target)}</span></div>
    </div>`;
}

function note(model: Model): string {
  if (model.isExample) {
    return `<p class="card-note">This is a sample. Your own event stays in this browser.</p>`;
  }
  const forget = model.confirmForget
    ? `<span class="confirm" role="group" aria-label="Forget this event?">
         <button type="button" class="link" data-action="forget-yes">Yes, forget</button>
         <button type="button" class="link" data-action="forget-keep">Keep</button>
       </span>`
    : `<button type="button" class="link" data-action="forget">Forget this event</button>`;
  return `<p class="card-note">Saved in this browser only. ${forget}</p>`;
}

function storageWarning(model: Model): string {
  if (!model.storageBlocked) return "";
  return `<p class="storage-note">This browser won't remember your event. It works until you close the tab.</p>`;
}

function runway(model: Model): string {
  return `
    <section class="card runway-card" data-card aria-labelledby="event-line">
      <div class="card-top">
        <p class="event-line" id="event-line">
          <span class="event-name" data-event-name title="${escapeHtml(model.name)}">${escapeHtml(model.name)}</span>
          <span class="event-dot" aria-hidden="true">·</span>
          <span class="event-time">${escapeHtml(model.timeLabel)}</span>
        </p>
        <span class="badge ${model.isExample ? "badge-example" : "badge-saved"}">${model.isExample ? "Example" : "Your event"}</span>
      </div>
      <div class="figure-row">
        <span class="figure" data-figure data-long="${model.figure.length > 9}">${model.figure}</span>
        <span class="caption" data-caption>${escapeHtml(model.caption)}</span>
      </div>
      ${band(model)}
      <div class="actions">
        <button type="button" class="btn btn-primary" data-variant="primary" data-action="preview">${model.nextAction}</button>
        <button type="button" class="link" data-action="open-form">Use my own event</button>
      </div>
      ${note(model)}
    </section>
    ${storageWarning(model)}`;
}

function form(model: Model): string {
  const f = model.form as FormDraft;
  const e = model.error;
  const pastError = Boolean(e?.past);
  const nameError = e?.field === "name" ? e.message : "";
  const timeError = e?.field === "time" ? e.message : "";
  const chips = [5, 10, 15]
    .map(
      (n) => `<button type="button" class="chip" role="radio" aria-checked="${f.lead === n}" data-action="lead" data-lead="${n}">${n} min</button>`,
    )
    .join("");
  const primaryLabel = pastError ? model.nextLabel : "Start the runway";
  return `
    <form class="card form-card" data-card novalidate aria-label="Your next event">
      <div class="form-grid">
        <div class="field">
          <label for="event-name-input">Event name</label>
          <input id="event-name-input" name="name" type="text" maxlength="120" autocomplete="off"
            aria-describedby="${nameError ? "name-error" : ""}" ${nameError ? 'aria-invalid="true"' : ""}
            value="${escapeHtml(f.name)}" placeholder="Project Sync">
          ${nameError ? `<p class="field-error" id="name-error">${escapeHtml(nameError)}</p>` : ""}
        </div>
        <div class="field">
          <label for="event-time-input">Time it starts</label>
          <input id="event-time-input" name="time" type="time" required
            aria-describedby="${timeError ? "time-error " : ""}time-hint" ${timeError ? 'aria-invalid="true"' : ""}
            value="${escapeHtml(f.time)}">
          <p class="field-hint" id="time-hint">Your browser may show this field as AM/PM; the runway prints 24-hour time.</p>
          ${timeError ? `<p class="field-error" id="time-error">${escapeHtml(timeError)}</p>` : ""}
        </div>
      </div>
      <div class="field">
        <span class="field-label" id="lead-label">Get ready before</span>
        <div class="chips" role="radiogroup" aria-labelledby="lead-label">${chips}</div>
      </div>
      <div class="switch-row">
        <label class="switch"><input type="checkbox" name="repeat" ${f.repeat ? "checked" : ""}> <span>Repeat on weekdays</span></label>
        <label class="switch"><input type="checkbox" name="chime" ${f.chime ? "checked" : ""}> <span>Gentle chime when it's time</span></label>
      </div>
      <p class="form-hint" id="form-hint">No account. No calendar access.</p>
      <div class="actions">
        <button type="submit" class="btn btn-primary" data-variant="primary" data-action="${pastError ? "use-tomorrow" : "submit"}">${primaryLabel}</button>
        <button type="button" class="btn btn-ghost" data-action="cancel">Cancel</button>
      </div>
    </form>
    ${storageWarning(model)}`;
}

function cue(model: Model): string {
  const preview = model.preview;
  const controls = preview
    ? `<button type="button" class="btn btn-primary" data-variant="primary" data-action="back">Back to the runway</button>`
    : `<button type="button" class="btn btn-primary" data-variant="primary" data-action="ack">I've switched</button>
       <button type="button" class="btn btn-ghost" data-action="snooze">5 more minutes</button>
       <button type="button" class="link" data-action="back">Back to the runway</button>`;
  return `
    <section class="card cue-card${preview ? " cue-preview" : ""}" data-card aria-labelledby="cue-sentence">
      <div class="card-top"><span class="badge cue-badge">Get ready</span></div>
      <div class="moment-grid">
        <div>
          <p class="cue-sentence" id="cue-sentence">${escapeHtml(model.cueSentence)}</p>
          <p class="cue-instruction" data-role="instruction">${escapeHtml(model.instruction)}</p>
          ${preview ? `<p class="preview-note">This is a preview.</p>` : ""}
          <div class="actions">${controls}</div>
        </div>
        <p class="moment-clock" data-role="moment-clock" aria-hidden="true">${escapeHtml(model.clockTime)}<span class="moment-clock-label" data-clock-label>${escapeHtml(model.clockLabel)}</span></p>
      </div>
    </section>`;
}

function nowView(model: Model): string {
  return `
    <section class="card moment-card" data-card aria-labelledby="now-sentence">
      <div class="moment-grid">
        <div>
          <p class="moment-sentence" id="now-sentence">${escapeHtml(model.nowSentence)}</p>
          <p class="moment-sub">${escapeHtml(model.name)}</p>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-variant="primary" data-action="next">Set the next event</button>
          </div>
        </div>
        <p class="moment-clock" data-role="moment-clock" aria-hidden="true">${escapeHtml(model.clockTime)}<span class="moment-clock-label" data-clock-label>was scheduled</span></p>
      </div>
    </section>`;
}

function passed(model: Model): string {
  const showClock = model.nextLabel === "Use the next weekday";
  return `
    <section class="card moment-card" data-card aria-labelledby="passed-sentence">
      <div class="moment-grid">
        <div>
          <p class="moment-sentence" id="passed-sentence">${escapeHtml(model.passedSentence)}</p>
          <p class="moment-sub">${escapeHtml(model.name)}</p>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-variant="primary" data-action="use-tomorrow">${model.nextLabel}</button>
            <button type="button" class="btn btn-ghost" data-action="open-form">Choose another time</button>
          </div>
        </div>
        ${
          showClock
            ? `<p class="moment-clock" data-role="moment-clock" aria-hidden="true">${escapeHtml(model.clockTime)}<span class="moment-clock-label" data-clock-label>${escapeHtml(model.clockLabel)}</span></p>`
            : ""
        }
      </div>
    </section>`;
}

function switched(model: Model): string {
  return `
    <section class="card moment-card" data-card aria-labelledby="switched-sentence">
      <div class="moment-grid">
        <div>
          <p class="moment-sentence" id="switched-sentence">Nice. You can close this tab.</p>
          <p class="moment-sub">${escapeHtml(model.name)}</p>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-variant="primary" data-action="next">Set the next event</button>
          </div>
        </div>
        <p class="moment-clock" data-role="moment-clock" aria-hidden="true">${escapeHtml(model.clockTime)}<span class="moment-clock-label" data-clock-label>was scheduled</span></p>
      </div>
    </section>`;
}

export function renderApp(model: Model): string {
  const body =
    model.mode === "runway"
      ? runway(model)
      : model.mode === "form"
        ? form(model)
        : model.mode === "cue"
          ? cue(model)
          : model.mode === "now"
            ? nowView(model)
            : model.mode === "passed"
              ? passed(model)
              : switched(model);
  return `
    <header class="page-header">
      <p class="brand"><span class="brand-mark">${iconClock()}</span><span>Time Runway</span></p>
    </header>
    <main class="page-main">
      <h1 class="page-title">See how long until your next event.</h1>
      <p class="page-sub">Type the one thing that comes next. Time Runway shows the gap, then gives you a calm cue when it's time to get ready.</p>
      ${body}
      <p class="prior-art">Visual timers came first: TimeSense, Time Timer, Tiimo, Structured, Day Progress Bar and 5 More Minutes. This is one free page for a single event, with no account and nothing sent anywhere.</p>
    </main>
    <footer class="page-footer"><span>No account. Nothing leaves this browser.</span></footer>`;
}
