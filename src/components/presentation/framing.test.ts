import { describe, expect, it } from "vitest";
import { carCameraDistance } from "./framing";

describe("fully visible presentation car", () => {
  it("fits the whole car even in a narrow center column", () => {
    const distance = carCameraDistance(0.5);
    const halfAngle = Math.atan(Math.tan((21 * Math.PI) / 180) * 0.5);
    expect(distance * Math.sin(halfAngle)).toBeCloseTo(3.2);
    expect(distance).toBeGreaterThan(carCameraDistance(1));
  });
  it("keeps a full-car margin in the wide mobile studio", () => {
    expect(carCameraDistance(2) * Math.sin((21 * Math.PI) / 180)).toBeCloseTo(3.2);
  });
});
