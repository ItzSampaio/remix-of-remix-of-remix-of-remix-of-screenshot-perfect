import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { PointLight } from "three";
import type { StoryState } from "./useSectionAnimation";
/** Local tool flash only: preserves the existing studio's materials and grading. */
export function StoryEffects({ story, color }: { story: StoryState; color: string }) {
  const light = useRef<PointLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = story.current.activePit && !story.current.reduced
      ? story.current.pit.spark * 0.6 : 0;
  });
  return <pointLight ref={light} color={color} position={[0, 0.6, 0]} intensity={0} distance={3} />;
}
