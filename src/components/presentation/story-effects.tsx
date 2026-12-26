import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { StoryState } from "./useSectionAnimation";
import { carMotion } from "./car-motion";
/** Lightweight geometry, driven only by section progress; no postprocessing or random particles. */
export function StoryEffects({ story, color }: { story: StoryState; color: string }) {
  const root = useRef<THREE.Group>(null);
  const paths = useMemo(
    () =>
      [0.35, 0.9, 1.4].map((y) =>
        Array.from({ length: 40 }, (_, i) => {
          const x = -3 + (i * 6) / 39;
          return new THREE.Vector3(x, y + Math.exp(-(x * x)) * 0.25, 0);
        }),
      ),
    [],
  );
  const race = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const x = -3.3 + (i * 6.6) / 59;
        return new THREE.Vector3(x, 0.025, Math.sin(x * 1.2) * 0.4);
      }),
    [],
  );
  useFrame(() => {
    if (!root.current) return;
    const pose = carMotion(story.current.progress, story.current.reduced);
    const set = (name: string, opacity: number) => {
      const group = root.current!.getObjectByName(name);
      if (!group) return;
      group.visible = opacity > 0.001;
      group.traverse((node) => {
        const mesh = node as THREE.Mesh;
        if (mesh.material && !Array.isArray(mesh.material)) mesh.material.opacity = opacity;
      });
    };
    set("airflow", pose.airflow * 0.55);
    set("trail", pose.trail * 0.65);
    set("race", pose.race * 0.65);
    set("scan", pose.scan * 0.5);
    set("inspection", pose.inspection * 0.7);
    const scan = root.current.getObjectByName("scan");
    if (scan) scan.position.x = pose.scanX;
  }, -1);
  return (
    <group ref={root}>
      <group name="airflow">
        {paths.map((points, i) => (
          <Line
            key={i}
            points={points}
            color={color}
            transparent
            opacity={0}
            depthWrite={false}
            lineWidth={1}
          />
        ))}
      </group>
      <group name="trail">
        {[-0.6, 0, 0.6].map((z) => (
          <Line
            key={z}
            points={[
              [-4, 0.25, z],
              [-2, 0.25, z],
            ]}
            color={color}
            transparent
            opacity={0}
            depthWrite={false}
            lineWidth={1}
          />
        ))}
      </group>
      <group name="race">
        <Line
          points={race}
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          lineWidth={1}
        />
      </group>
      <group name="scan">
        <Line
          points={[
            [0, 0.08, -1.1],
            [0, 1.6, -1.1],
            [0, 1.6, 1.1],
            [0, 0.08, 1.1],
          ]}
          color={color}
          transparent
          opacity={0}
          depthWrite={false}
          lineWidth={1}
        />
      </group>
      <group name="inspection">
        {[-1.65, 1.65].flatMap((x) =>
          [-0.9, 0.9].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.035, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.38, 0.395, 32]} />
              <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}
