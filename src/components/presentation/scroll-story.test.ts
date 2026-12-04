import { describe, expect, it } from "vitest";
import { cameraKeys, chapterAt, easeCamera, modelRotation, sceneProgress, storyProgress } from "./scroll-story";

describe("scroll story", () => {
  it("animates during the first scroll before the exploration begins", () => {
    expect(sceneProgress(0, 0)).toBe(0);
    expect(sceneProgress(0.5, 0)).toBe(0.06);
    expect(sceneProgress(1, 0)).toBe(0.12);
    expect(sceneProgress(1, 1)).toBe(1);
  });
  it("turns the actual model with scroll and reverses on scrolling back", () => {
    expect(modelRotation(0.5)).toBeGreaterThan(modelRotation(0));
    expect(modelRotation(1) - modelRotation(0)).toBeCloseTo(Math.PI * 0.65);
    expect(modelRotation(-1)).toBe(modelRotation(0));
  });
  it("starts at the section top and finishes at the final pinned frame", () => {
    expect(storyProgress(0, 3200, 800)).toBe(0);
    expect(storyProgress(-1200, 3200, 800)).toBe(0.5);
    expect(storyProgress(-2400, 3200, 800)).toBe(1);
  });
  it("clamps overscroll before and after the story", () => {
    expect(storyProgress(800, 3200, 800)).toBe(0);
    expect(storyProgress(-4000, 3200, 800)).toBe(1);
  });
  it("keeps all four chapters reachable in either direction", () => {
    expect([0, 0.25, 0.5, 0.75, 1].map(chapterAt)).toEqual([0, 1, 2, 3, 3]);
    expect(chapterAt(0.49)).toBe(1);
  });
  it("eases between exact camera endpoints without moving below the ground", () => {
    expect(easeCamera(0)).toBe(0);
    expect(easeCamera(0.5)).toBe(0.5);
    expect(easeCamera(1)).toBe(1);
    expect(cameraKeys.every((key) => key.position[1] > 0)).toBe(true);
  });
});