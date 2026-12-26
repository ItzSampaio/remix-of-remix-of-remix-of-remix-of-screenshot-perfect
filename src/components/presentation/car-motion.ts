import { clamp01, easeStory } from "./story";
const windowPulse = (p: number, start: number, end: number) =>
  easeStory((p - start) / 0.2) * (1 - easeStory((p - end + 0.2) / 0.2));
/** Deterministic section-space choreography: the same scroll position always has the same pose. */
export function carMotion(progress: number, reduced = false) {
  const p = reduced ? 0 : Math.max(0, Math.min(6, progress));
  const intro = windowPulse(p, 0, 1);
  const applications = windowPulse(p, 1, 2);
  const twin = windowPulse(p, 2, 3);
  const detail = windowPulse(p, 3, 4);
  const launch = windowPulse(p, 4.1, 5);
  const corner = twin === 0 ? 0 : Math.sin(clamp01(p - 2) * Math.PI * 2) * twin;
  const focus = clamp01(p - 3);
  const speed = reduced
    ? 0
    : 95 * intro + 145 * applications + 210 * twin + 45 * detail + 280 * launch;
  return {
    x: 0.22 * intro + 0.32 * launch,
    z: 0.28 * corner,
    yaw: applications * Math.sin((p - 1) * Math.PI * 2) * 0.22 + corner * 0.13,
    bank: -corner * 0.07,
    dip: -0.025 * intro,
    ghost: Math.sin(clamp01(p - 2) * Math.PI) ** 2 * twin,
    scan: applications,
    scanX: -2.7 + 5.4 * clamp01(p - 1),
    airflow: windowPulse(p, 1.12, 1.6),
    inspection: windowPulse(p, 1.45, 1.95),
    race: twin,
    trail: intro + launch,
    shake: launch * Math.sin((p - 4.1) * 90) * 0.008,
    zoom: 1 - 0.03 * detail,
    focusX:
      detail *
      (focus < 0.5 ? easeStory(focus * 2) * 0.25 : 0.25 - easeStory((focus - 0.5) * 2) * 0.5),
    speed,
    rpm: speed * 42,
    gear: speed < 1 ? 0 : Math.min(8, Math.max(1, Math.ceil(speed / 40))),
    drs: twin > 0.65 || launch > 0.65,
  };
}
