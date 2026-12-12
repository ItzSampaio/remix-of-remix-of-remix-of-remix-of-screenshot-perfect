import { describe, expect, it } from "vitest";
import {
  CREW_ROLES,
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
  it("has six mechanics including four tire changers and two jacks", () => {
    expect(CREW_ROLES).toEqual([
      "wheel_FL",
      "wheel_FR",
      "wheel_RL",
      "wheel_RR",
      "front_jack",
      "rear_jack",
    ]);
  });
  it("scrubs the complete pit stop in 2.8 seconds", () => {
    const pose = createPitPose();
    const tl = pitTimeline(pose);
    expect(PIT_DURATION).toBe(2.8);
    expect(tl.duration()).toBeCloseTo(2.8);
    tl.progress(1);
    expect(pose.x).toBe(0);
    expect(pose.lift).toBe(0);
    expect(pose.wheelOut).toBe(0);
    expect(pose.go).toBe(1);
    tl.kill();
  });
  it("removes and replaces the actual wheels while lifted", () => {
    const pose = createPitPose();
    const tl = pitTimeline(pose);
    tl.time(1.4);
    expect(pose.wheelOut).toBeCloseTo(0.7);
    expect(pose.lift).toBeCloseTo(0.24);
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
    expect(pose.x).toBe(-4.8);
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
