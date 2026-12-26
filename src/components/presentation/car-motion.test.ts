import { describe, expect, it } from "vitest";
import { carMotion } from "./car-motion";
describe("continuous car choreography", () => {
  it("separates the twin and merges it at section boundaries", () => {
    expect(carMotion(2).ghost).toBe(0);
    expect(carMotion(2.5).ghost).toBeCloseTo(1);
    expect(carMotion(3).ghost).toBe(0);
  });
  it("restores exactly the same pose when scrolling back", () => {
    const outbound = carMotion(2.4);
    carMotion(4.8);
    expect(carMotion(2.4)).toEqual(outbound);
  });
  it("keeps boundaries continuous with no camera or model jump", () => {
    for (const p of [1, 2, 3, 4, 5]) {
      const a = carMotion(p - 0.0001),
        b = carMotion(p + 0.0001);
      for (const key of ["x", "z", "yaw", "bank", "zoom", "ghost", "speed"] as const)
        expect(Math.abs(a[key] - b[key])).toBeLessThan(0.15);
    }
  });
  it("shows a static hero with no effects or telemetry motion when skipped", () => {
    expect(carMotion(2.5, true)).toEqual(carMotion(0, true));
    expect(carMotion(2.5, true)).toMatchObject({
      ghost: 0,
      speed: 0,
      rpm: 0,
      scan: 0,
      trail: 0,
      zoom: 1,
    });
    expect(carMotion(5.5)).toMatchObject({ x: 0, z: 0, yaw: 0, speed: 0, trail: 0 });
  });
});
