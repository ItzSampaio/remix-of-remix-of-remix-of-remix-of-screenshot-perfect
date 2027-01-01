import { clamp01 } from "./story";

// Unwrapped orbital angles: no shortest-path flips at chapter boundaries.
const shots = [
  [0.66, 0.28],
  [0.15, 0.2],
  [-0.85, 0.38],
  [-2.15, 0.22],
  [-3.55, 0.85],
  [-5.62, 0.28],
] as const;
export function cameraMotion(progress: number, reduced = false) {
  const p = reduced ? 0 : Math.max(0, Math.min(5, progress));
  const i = Math.min(4, Math.floor(p));
  const t = clamp01(p - i);
  const sample = (axis: 0 | 1) => {
    const a = shots[Math.max(0, i - 1)]![axis];
    const b = shots[i]![axis];
    const c = shots[i + 1]![axis];
    const d = shots[Math.min(5, i + 2)]![axis];
    return (
      0.5 *
      (2 * b +
        (c - a) * t +
        (2 * a - 5 * b + 4 * c - d) * t * t +
        (-a + 3 * b - 3 * c + d) * t * t * t)
    );
  };
  return { azimuth: sample(0), elevation: sample(1) };
}
