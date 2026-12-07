import React from "react";
import { AbsoluteFill, Composition, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import {
  BenchmarkBars,
  CallbackClosing,
  CaptionBar,
  CodePipelineSync,
  FullBleedStage,
  PhotoOpening,
  SceneTransition,
  ThemeRoot,
} from "./primitives";
import { resolveTheme } from "./themes";
import timeline from "./timeline.json";
import detected from "./theme.json";
import "./fonts.css";

const theme = resolveTheme(detected, "editorial-light", {
  bg: "#f2f1eb",
  surface: "#ffffff",
  ink: "#17211f",
  muted: "#5b6662",
  accent: "#0f6b63",
  accentSoft: "#dcebe6",
  warn: "#8a5510",
  warnSoft: "#fbf1de",
  rule: "#dddace",
  stageBg: "#e8e5dc",
  stageInk: "#17211f",
  fontDisplay: '"Atkinson Hyperlegible Next", Georgia, serif',
  fontSans: '"Atkinson Hyperlegible Next", Georgia, serif',
  fontMono: '"Atkinson Hyperlegible Mono", ui-monospace, monospace',
});

type Beat = (typeof timeline.beats)[number];

const LIVE: Record<string, { context: string; corner: { kicker: string; text: string; delay: number }; zoom: unknown[] }> = {
  landing: {
    context: "the live page",
    corner: { kicker: "One event", text: "No account · nothing leaves the browser", delay: 34 },
    zoom: [
      { fromFrame: 26, toFrame: 214, scale: 1.16, originX: 50, originY: 46 },
      { fromFrame: 150, toFrame: 240, scale: 1.1, originX: 50, originY: 72 },
    ],
  },
  preview: {
    context: "the cue, previewed",
    corner: { kicker: "Preview", text: "The cue layout, labelled as a preview", delay: 24 },
    zoom: [{ fromFrame: 18, toFrame: 210, scale: 1.18, originX: 50, originY: 58 }],
  },
  form: {
    context: "your own event",
    corner: { kicker: "Saved", text: "One localStorage key · survives a reload", delay: 28 },
    zoom: [
      { fromFrame: 30, toFrame: 200, scale: 1.1, originX: 50, originY: 42 },
      { fromFrame: 210, toFrame: 330, scale: 1.12, originX: 50, originY: 55 },
    ],
  },
  cue: {
    context: "six minutes out",
    corner: { kicker: "The cue", text: "Fires on the device clock, no reload", delay: 120 },
    zoom: [{ fromFrame: 60, toFrame: 410, scale: 1.2, originX: 50, originY: 55 }],
  },
};

const live = (beat: Beat) => {
  const meta = LIVE[beat.segment as string];
  return (
    <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
      <SceneTransition durationInFrames={beat.frames} fadeInFrames={6} fadeOutFrames={8}>
        <FullBleedStage
          videoSrc={`clip-${beat.segment}.mp4`}
          zoomKeyframes={meta.zoom}
          fastForwardWindows={beat.fastForwardWindows || []}
          cornerPill={{ ...meta.corner, position: "bottom-right" }}
        />
      </SceneTransition>
    </Sequence>
  );
};

export const Main: React.FC = () => {
  return (
    <ThemeRoot theme={theme}>
      <AbsoluteFill style={{ background: theme.bg }}>
        <Audio src={staticFile(timeline.mixAudioFile)} />

        {timeline.beats.map((beat) => {
          if (beat.kind === "live") return live(beat);
          if (beat.id === "opening") {
            return (
              <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
                <SceneTransition durationInFrames={beat.frames} fadeInFrames={10} fadeOutFrames={10}>
                  <PhotoOpening
                    brand="Time Runway"
                    kicker="A transition cue, not another timer"
                    headline="2:30 PM is a fact. The feeling of 20 minutes is not."
                    subline="For the moment between work and the room. No account, no install, no calendar permission."
                    image="opening.jpg"
                    credit="Photo: www.Pixel.la Free Stock Photos (CC0)"
                    durationFrames={beat.frames}
                  />
                </SceneTransition>
              </Sequence>
            );
          }
          if (beat.id === "arch") {
            return (
              <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
                <SceneTransition durationInFrames={beat.frames} fadeInFrames={8} fadeOutFrames={8}>
                  <CodePipelineSync
                    brand="Time Runway"
                    kicker="How it works · real source"
                    headline="One file of clock maths. No backend."
                    steps={[
                      { title: "One saved event", detail: "name, time, 5 / 10 / 15-minute lead" },
                      { title: "Compare with the device clock", detail: "target minus now; never accumulated" },
                      { title: "Recompute on wake", detail: "visibilitychange · focus · pageshow" },
                      { title: "Cue at the lead line", detail: "one state change, one announcement" },
                    ]}
                    activeStepFrames={[4, 92, 192, 296]}
                    codeFile="src/time.ts"
                    codeLines={[
                      "export function phaseFor(",
                      "  target: number,",
                      "  now: number,",
                      "  leadMinutes: number,",
                      "  snoozeUntil: number,",
                      "): Phase {",
                      "  const left = target - now;",
                      "  if (left > 0) {",
                      "    const cueAt = target - leadMinutes * MINUTE;",
                      "    const ready = now >= cueAt && now >= snoozeUntil;",
                      '    return { kind: ready ? "cue" : "runway", elapsed: 0, left };',
                      "  }",
                      "  return { kind: -left <= NOW_WINDOW ? \"now\" : \"passed\", elapsed: -left, left };",
                    ]}
                    highlightRanges={[[1, 5], [6, 9], [10, 11], [12, 13]]}
                  />
                </SceneTransition>
              </Sequence>
            );
          }
          if (beat.id === "proof") {
            return (
              <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
                <SceneTransition durationInFrames={beat.frames} fadeInFrames={8} fadeOutFrames={8}>
                  <BenchmarkBars
                    brand="Time Runway"
                    kicker="Measured on the live build"
                    headline="A cue you can time, not a promise."
                    bars={[
                      { label: "Cue after the computed lead", value: 0.3, maxValue: 60, displayValue: "0.3 s", note: "60 s is the late threshold", isOurs: true },
                      { label: "Third-party requests", value: 0, maxValue: 1, displayValue: "0" },
                      { label: "Unit tests", value: 15, maxValue: 15, displayValue: "15" },
                    ]}
                    limitations={[
                      "Adoption by time-blind adults is untested.",
                      "One event. No notification when the tab is closed.",
                      "The native time field follows the visitor's locale.",
                    ]}
                    sourceNote="Live build, 2026-12-07 · evidence in the repository"
                  />
                </SceneTransition>
              </Sequence>
            );
          }
          return (
            <Sequence key={beat.id} from={beat.from} durationInFrames={beat.frames}>
              <SceneTransition durationInFrames={beat.frames} fadeInFrames={8} fadeOutFrames={8}>
                <CallbackClosing
                  brand="Time Runway"
                  headline="One page for the transition between two tasks."
                  subline="Type the next event. Get one calm cue when it is time to get ready."
                  delta={{ beforeLabel: "Phone alarm", beforeValue: "by hand", afterLabel: "Time Runway", afterValue: "one cue" }}
                  liveUrl="https://hack4service-neurohack.vercel.app"
                  footnote="MIT · source linked in the Devpost submission · no account, nothing leaves the browser"
                />
              </SceneTransition>
            </Sequence>
          );
        })}

        <CaptionBar captions={timeline.captions} fps={timeline.fps} mode="slim-bottom" />
      </AbsoluteFill>
    </ThemeRoot>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="TimeRunway"
    component={Main}
    durationInFrames={timeline.frames}
    fps={timeline.fps}
    width={1920}
    height={1080}
  />
);
