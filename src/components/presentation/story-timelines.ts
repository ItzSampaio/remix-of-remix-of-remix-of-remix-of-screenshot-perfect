import gsap from "gsap";
import { createHeadsetPose, createPitPose, PIT_DURATION } from "./story";
export function pitTimeline(pose: ReturnType<typeof createPitPose>) {
  return gsap
    .timeline({ paused: true })
    .to(pose, { x: 0, duration: 0.45, ease: "power3.out" }, 0)
    .to(pose, { smoke: 0.7, dip: -0.07, duration: 0.18 }, 0.2)
    .to(pose, { smoke: 0, dip: 0, duration: 0.3 }, 0.4)
    .to(pose, { crew: 1, duration: 0.35 }, 0.25)
    .to(pose, { lift: 0.24, duration: 0.28, ease: "power2.inOut" }, 0.6)
    .to(pose, { wheelTurn: Math.PI * 3, spark: 1, duration: 0.18 }, 0.9)
    .to(pose, { spark: 0, duration: 0.12 }, 1.08)
    .to(pose, { wheelOut: 0.7, duration: 0.28 }, 1.08)
    .set(pose, { replacement: 1 }, 1.5)
    .to(pose, { wheelOut: 0, duration: 0.3 }, 1.55)
    .to(pose, { wheelTurn: Math.PI * 6, spark: 1, duration: 0.18 }, 1.88)
    .to(pose, { spark: 0, duration: 0.12 }, 2.06)
    .to(pose, { lift: 0, duration: 0.24 }, 2.18)
    .to(pose, { crew: 0.55, go: 1, duration: PIT_DURATION - 2.42 }, 2.42);
}
export function headsetTimeline(pose: ReturnType<typeof createHeadsetPose>) {
  return gsap
    .timeline({ paused: true })
    .to(pose, { zoom: 1, duration: 0.45, ease: "power2.inOut" }, 0)
    .to(pose, { lift: 0.7, away: 0.5, glow: 0, duration: 0.7, ease: "power2.inOut" }, 0.35)
    .to(pose, { warm: 1, duration: 0.7 }, 0.45)
    .to(pose, { zoom: 0, duration: 0.55, ease: "power2.inOut" }, 1.1);
}
