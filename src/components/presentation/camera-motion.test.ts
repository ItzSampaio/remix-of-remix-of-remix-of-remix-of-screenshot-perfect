import { describe, expect, it } from "vitest";
import { cameraMotion } from "./camera-motion";
describe("cinematic camera", () => {
  it("keeps position and velocity continuous across every chapter", () => {
    for (const p of [1, 2, 3, 4]) {
      for (const key of ["azimuth", "elevation"] as const) {
        const left = cameraMotion(p - 0.001)[key];
        const at = cameraMotion(p)[key];
        const right = cameraMotion(p + 0.001)[key];
        expect(Math.abs(right - left)).toBeLessThan(0.01);
        expect(Math.abs(at - left - (right - at))).toBeLessThan(0.00002);
      }
    }
  });
  it("is reversible and static with reduced motion", () => {
    const pose = cameraMotion(2.6);
    cameraMotion(4.8);
    expect(cameraMotion(2.6)).toEqual(pose);
    expect(cameraMotion(4, true)).toEqual(cameraMotion(0));
  });
  it("never passes underneath the car or flips at the finale", () => {
    for (let p = 0; p <= 5; p += 0.01) {
      expect(cameraMotion(p).elevation).toBeGreaterThan(0.1);
      expect(cameraMotion(p).elevation).toBeLessThan(1);
    }
    expect(Math.cos(cameraMotion(5).azimuth)).toBeCloseTo(Math.cos(cameraMotion(0).azimuth), 2);
  });
});
