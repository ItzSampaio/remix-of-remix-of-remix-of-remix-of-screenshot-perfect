import gsap from "gsap";
import { createHeadsetPose, createPitPose, PIT_DURATION } from "./story";
export function pitTimeline(pose: ReturnType<typeof createPitPose>) {
  return gsap.timeline({ paused: true })
    .to(pose, { x: 0, duration: 0.45, ease: "power3.out" }, 0)
    .to(pose, { crew: 1, duration: 0.35 }, 0.25)
    .to(pose, { lift: 0.16, duration: 0.2 }, 0.6)
    .to(pose, { wheelTurn: Math.PI * 3, spark: 1, duration: 0.15 }, 0.8)
    .to(pose, { spark: 0, duration: 0.1 }, 0.95)
    .to(pose, { wheelOut: 0.45, duration: 0.25 }, 1.05)
    .set(pose, { replacement: 1 }, 1.4)
    .to(pose, { wheelOut: 0, duration: 0.25 }, 1.55)
    .to(pose, { wheelTurn: Math.PI * 6, spark: 1, duration: 0.15 }, 1.85)
    .to(pose, { spark: 0, duration: 0.1 }, 2)
    .to(pose, { lift: 0, duration: 0.2 }, 2.2)
    .to(pose, { crew: 0, duration: 0.2 }, 2.4)
    .to(pose, { x: 1.5, go: 1, duration: 0.6, ease: "power2.in" }, 0.6 + PIT_DURATION);
}
export function headsetTimeline(pose: ReturnType<typeof createHeadsetPose>) {
  return gsap
    .timeline({ paused: true })
    .to(pose, { zoom: 1, duration: 0.45, ease: "power2.inOut" }, 0)
    .to(pose, { lift: 0.7, away: 0.5, glow: 0, duration: 0.7, ease: "power2.inOut" }, 0.35)
    .to(pose, { warm: 1, duration: 0.7 }, 0.45)
    .to(pose, { zoom: 0, duration: 0.55, ease: "power2.inOut" }, 1.1);
}
