import { describe, expect, it } from "vitest";
import {
  CREW_ROLES,
  pitReadout,
  pitScrollProgress,
  PIT_TIMELINE_DURATION,
  createHeadsetPose,
  createPitPose,
  PIT_DURATION,
  sectionCoordinate,
  storyPhases,
} from "./story";
import { headsetTimeline, pitTimeline } from "./story-timelines";
describe("scroll storytelling", () => {
  it("maps named sections to a single reversible coordinate", () => {
    expect(sectionCoordinate(150, [0, 100, 200])).toBe(1.5);
    expect(sectionCoordinate(50, [0, 100, 200])).toBe(0.5);
  });
  it("has exactly four mechanics, one per wheel", () => {
    expect(CREW_ROLES).toEqual([
      "wheel_FL",
      "wheel_FR",
      "wheel_RL",
      "wheel_RR",
    ]);
  });
  it("provides a two-second service inside the complete reversible sequence", () => {
    const pose = createPitPose();
    const tl = pitTimeline(pose);
    expect(PIT_DURATION).toBe(2.0);
    expect(tl.duration()).toBeCloseTo(PIT_TIMELINE_DURATION);
    tl.progress(1);
    expect(pose.x).toBe(1.5);
    expect(pose.lift).toBe(0);
    expect(pose.wheelOut).toBe(0);
    expect(pose.go).toBe(1);
    tl.kill();
  });
  it("removes and replaces the actual wheels while lifted", () => {
    const pose = createPitPose();
    const tl = pitTimeline(pose);
    tl.time(1.35);
    expect(pose.wheelOut).toBeCloseTo(0.45);
    expect(pose.lift).toBeCloseTo(0.16);
    expect(pose.replacement).toBe(0);
    tl.time(1.8);
    expect(pose.replacement).toBe(1);
    tl.kill();
  });
  it("reverses the pit stop back to its initial pose", () => {
    const pose = createPitPose();
    const tl = pitTimeline(pose);
    tl.progress(1);
    tl.progress(0);
    expect(pose.x).toBe(-1.5);
    expect(pose.replacement).toBe(0);
    expect(pose.go).toBe(0);
    tl.kill();
  });
  it("removes the headset after the pit sequence and fades its glow", () => {
    const pose = createHeadsetPose();
    const tl = headsetTimeline(pose);
    expect(storyPhases(3.65).pit).toBeCloseTo(1);
    tl.progress(1);
    expect(pose.lift).toBeCloseTo(0.7);
    expect(pose.glow).toBe(0);
    expect(pose.warm).toBe(1);
    tl.progress(0);
    expect(pose.lift).toBe(0);
    expect(pose.glow).toBe(1);
    tl.kill();
  });
  it("keeps reduced-motion poses static with no scan or launch", () => {
    expect(storyPhases(5.5, true)).toEqual({ pit: 0.6, removal: 1, launch: 0, scan: 0 });
  });
});

describe("requested pit-stop rules", () => {
  it("finishes the standard stopwatch at exactly 2.0 seconds", () => {
    expect(pitReadout(1).time).toBe(2.0);
  });
  it("finishes contingency at exactly 4.5 seconds", () => {
    expect(pitReadout(1, true).time).toBe(4.5);
  });
  it("holds a wheel and shows red during the contingency delay", () => {
    expect(pitReadout(0.5, true)).toMatchObject({ red: true, stuck: true });
    expect(pitReadout(0.5, false)).toMatchObject({ red: false, stuck: false });
    expect(pitReadout(1, true)).toMatchObject({ red: false, stuck: false });
  });
  it("tracks the applications card and reverses when scrolling up", () => {
    expect(pitScrollProgress(700, 1000, 1700, 1000)).toBeCloseTo(1 / 3);
    expect(pitScrollProgress(300, 1000, 1700, 1000)).toBe(0);
    expect(pitScrollProgress(1500, 1000, 1700, 1000)).toBe(1);
  });
});
