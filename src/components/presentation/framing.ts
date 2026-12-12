/** Keep the entire normalized car inside the reserved studio viewport. */
export function carCameraDistance(aspect: number, fovDegrees = 42) {
  const verticalHalfAngle = (fovDegrees * Math.PI) / 360;
  const horizontalHalfAngle = Math.atan(Math.tan(verticalHalfAngle) * Math.max(aspect, 0.1));
  return 3.2 / Math.sin(Math.min(verticalHalfAngle, horizontalHalfAngle));
}
