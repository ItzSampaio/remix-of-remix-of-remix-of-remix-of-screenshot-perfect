/** One continuous section coordinate; the scene never remounts between acts. */
export const storySections = [
  { id: "overview", animation: "intro", cameraPos: [7, 3.2, 9] },
  { id: "applications", animation: "technology", cameraPos: [-7, 3, 8] },
  { id: "digital-twin", animation: "scan", cameraPos: [-5, 4, -8] },
  { id: "briefing", animation: "pit-stop", cameraPos: [7, 2.5, 8] },
  { id: "next-lap", animation: "real-world", cameraPos: [6, 3, 8] },
  { id: "finale", animation: "launch", cameraPos: [7, 3, -8] },
] as const;
export const PIT_DURATION = 2.0;
export const CREW_ROLES = [
  "wheel_FL",
  "wheel_FR",
  "wheel_RL",
  "wheel_RR",
] as const;
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const easeStory = (n: number) => {
  const t = clamp01(n);
  return t * t * (3 - 2 * t);
};
export function sectionCoordinate(scroll: number, anchors: readonly number[]) {
  for (let i = anchors.length - 2; i >= 0; i--) {
    const start = anchors[i];
    const end = anchors[i + 1];
    if (start !== undefined && end !== undefined && scroll >= start)
      return i + clamp01((scroll - start) / Math.max(1, end - start));
  }
  return 0;
}
export function storyPhases(progress: number, reduced = false) {
  return {
    pit: reduced ? 0.6 : clamp01((progress - 3) / 0.65),
    removal: reduced ? 1 : clamp01((progress - 3.65) / 0.65),
    launch: reduced ? 0 : easeStory((progress - 4.75) / 0.85),
    scan: reduced
      ? 0
      : Math.max(0, Math.min(easeStory(progress - 0.6), 1 - easeStory(progress - 2.6))),
  };
}
export function createPitPose() {
  return {
    x: -1.5,
    lift: 0,
    dip: 0,
    wheelOut: 0,
    wheelTurn: 0,
    replacement: 0,
    crew: 0,
    smoke: 0,
    spark: 0,
    go: 0,
  };
}
export function createHeadsetPose() {
  return { lift: 0, away: 0, glow: 1, zoom: 0, warm: 0 };
}

export const CONTINGENCY_DURATION = 4.5;
export const PIT_TIMELINE_DURATION = 3.2;
export function pitReadout(progress: number, contingency = false) {
  const service = clamp01((progress * PIT_TIMELINE_DURATION - 0.6) / PIT_DURATION);
  return { time: service * (contingency ? CONTINGENCY_DURATION : PIT_DURATION),
    red: contingency && service > 0 && service < 0.86,
    stuck: contingency && service < 0.78 };
}
export function pitScrollProgress(scroll: number, cardTop: number, nextTop: number, height: number) {
  const start = cardTop - height * 0.7;
  return clamp01((scroll - start) / Math.max(height * 0.65, nextTop - height * 0.2 - start));
}
