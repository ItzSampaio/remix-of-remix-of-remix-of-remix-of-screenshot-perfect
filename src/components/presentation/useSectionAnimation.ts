import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  createHeadsetPose,
  createPitPose,
  sectionCoordinate,
  storySections,
  pitScrollProgress,
} from "./story";
import { headsetTimeline, pitTimeline } from "./story-timelines";
export function useSectionAnimation(reduced: boolean) {
  const state = useRef({
    target: 0,
    progress: 0,
    pitTarget: 0,
    pitProgress: 0,
    contingency: false,
    activePit: false,
    pit: createPitPose(),
    headset: createHeadsetPose(),
    reduced,
    pitTimeline: null as gsap.core.Timeline | null,
    headsetTimeline: null as gsap.core.Timeline | null,
  });
  useEffect(() => {
    state.current.reduced = reduced;
  }, [reduced]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reading = document.querySelector("main");
    if (!reading) return;
    const current = state.current;
    current.pitTimeline = pitTimeline(current.pit);
    current.headsetTimeline = headsetTimeline(current.headset);
    const driver = { scroll: 0 };
    const update = () => {
      const rect = reading.getBoundingClientRect();
      const anchors = storySections.map(({ id }) => {
        if (id === "finale") return Math.max(0, reading.scrollHeight - reading.clientHeight);
        const element = document.getElementById(id);
        return element
          ? element.getBoundingClientRect().top - rect.top + reading.scrollTop
          : reading.scrollHeight;
      });
      anchors.push(
        Math.max(
          reading.scrollHeight - reading.clientHeight,
          (anchors.at(-1) ?? 0) + reading.clientHeight * 0.45,
        ),
      );
      current.target = sectionCoordinate(reading.scrollTop, anchors);
      const scroll = reduced
        ? 0
        : driver.scroll * Math.max(0, reading.scrollHeight - reading.clientHeight);
      current.progress = sectionCoordinate(scroll, anchors);
      const offset = (element: HTMLElement) => {
        let top = 0;
        let node: HTMLElement | null = element;
        while (node && node !== reading) {
          top += node.offsetTop;
          node = node.offsetParent as HTMLElement | null;
        }
        return top;
      };
      const card = document.getElementById("pit-stop-card");
      const next = document.getElementById("digital-twin");
      if (card && next) {
        current.pitTarget = pitScrollProgress(
          reading.scrollTop,
          offset(card),
          offset(next),
          reading.clientHeight,
        );
        current.pitProgress = reduced
          ? 1
          : pitScrollProgress(scroll, offset(card), offset(next), reading.clientHeight);
        current.activePit = !reduced && current.pitProgress > 0 && scroll < offset(next);
      }
    };
    const motion = gsap.to(driver, {
      scroll: 1,
      duration: 1,
      ease: "none",
      paused: true,
      onUpdate: update,
    });
    const trigger = ScrollTrigger.create({
      scroller: reading,
      start: 0,
      end: "max",
      animation: motion,
      scrub: reduced ? false : 0.8,
      onUpdate: update,
      onRefresh: update,
    });
    if (reduced) {
      trigger.disable(false);
      motion.pause();
    }
    const resize = new ResizeObserver(() => {
      trigger.refresh();
      update();
    });
    reading
      .querySelectorAll(":scope > section, :scope > footer")
      .forEach((el) => resize.observe(el));
    reading.addEventListener("scroll", update, { passive: true });
    update();
    if (import.meta.env.DEV)
      Object.defineProperty(window, "__story", {
        configurable: true,
        value: {
          get state() {
            return {
              progress: current.progress,
              target: current.target,
              pitProgress: current.pitProgress,
              pitTarget: current.pitTarget,
              contingency: current.contingency,
              activePit: current.activePit,
              pit: { ...current.pit },
              headset: { ...current.headset },
              reduced: current.reduced,
            };
          },
        },
      });
    return () => {
      trigger.kill();
      motion.kill();
      resize.disconnect();
      reading.removeEventListener("scroll", update);
      current.pitTimeline?.kill();
      current.headsetTimeline?.kill();
      if (import.meta.env.DEV) Reflect.deleteProperty(window, "__story");
    };
  }, [reduced]);
  return state;
}
export type StoryState = ReturnType<typeof useSectionAnimation>;
