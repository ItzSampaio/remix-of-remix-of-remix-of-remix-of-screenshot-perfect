import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import formulaCar from "@/assets/models/formula-car.glb.asset.json";
import type { StoryState } from "./useSectionAnimation";
import { CREW_ROLES, pitReadout } from "./story";
import { PitCrew } from "./story-crew";
import { StoryEffects } from "./story-effects";
import { carCameraDistance } from "./framing";

type StudioPalette = {
  flow: string;
  racing: string;
  fog: string;
  light: string;
  fill: string;
  ground: string;
  grid: string;
  gridMinor: string;
};

/** Camera keyframes along scroll progress (0..1). Car points along +X. */
const KEYS: { at: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { at: 0.0, pos: [7, 3.2, 9], look: [0, 0.6, 0] }, // wide establishing shot
  { at: 0.2, pos: [6, 2.6, 7.5], look: [0, 0.6, 0] },
  { at: 0.4, pos: [-7, 3.2, 8], look: [0, 0.6, 0] },
  { at: 0.6, pos: [0.4, 1.1, 7], look: [0, 0.5, 0] }, // side view, airflow
  { at: 0.8, pos: [0.2, 13, 3], look: [0, 0.6, 0] },
  { at: 1.0, pos: [7, 3, -8], look: [0, 0.6, 0] },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

function sample(p: number, pos: THREE.Vector3, look: THREE.Vector3) {
  let i = 0;
  while (i < KEYS.length - 2 && p > (KEYS[i + 1]?.at ?? 1)) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  if (!a || !b) return;
  const t = smooth(Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at))));
  pos.set(...a.pos).lerp(new THREE.Vector3(...b.pos), t);
  look.set(...a.look).lerp(new THREE.Vector3(...b.look), t);
}

/** Real CC0 formula car (tevy.dev, LOD1), normalised to 5.5 m pointing along +X. */
function Car({ story, palette }: { story: StoryState; palette: StudioPalette }) {
  const gl = useThree((st) => st.gl);
  const { scene } = useGLTF(formulaCar.url, false, true, (loader) => {
    ktx2 ??= new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    loader.setKTX2Loader(ktx2 as never);
  });
  useMemo(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const materials = Array.isArray(m.material) ? m.material : [m.material];
      materials.forEach((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) return;
        const name = material.name;
        material.envMapIntensity = 1.25;
        if (name.startsWith("paint") || name === "helmet_body") {
          const paint = material as THREE.MeshPhysicalMaterial;
          paint.metalness = 0.28;
          paint.roughness = 0.19;
          paint.clearcoat = 1;
          paint.clearcoatRoughness = 0.07;
          paint.envMapIntensity = 1.7;
        } else if (name === "tire") {
          material.color.set("#111316");
          material.roughness = 0.86;
          material.metalness = 0;
          material.normalScale.setScalar(0.45);
          material.envMapIntensity = 0.55;
        } else if (name === "rim" || name === "wheel_nut") {
          material.color.set(name === "rim" ? "#353a40" : "#a5a9ad");
          material.metalness = 0.9;
          material.roughness = 0.26;
          material.envMapIntensity = 1.6;
        } else if (name.includes("titanium") || name.includes("exhaust")) {
          material.metalness = 0.88;
          material.roughness = 0.3;
          material.envMapIntensity = 1.5;
        } else if (name.includes("carbon") || name === "wheel_cover") {
          const carbon = material as THREE.MeshPhysicalMaterial;
          carbon.metalness = 0.22;
          carbon.roughness = 0.32;
          carbon.clearcoat = 0.45;
          carbon.clearcoatRoughness = 0.18;
          carbon.envMapIntensity = 1.35;
        } else if (name.includes("visor") || name.includes("mirror")) {
          material.metalness = 0.85;
          material.roughness = 0.08;
          material.envMapIntensity = 1.8;
        }
        material.needsUpdate = true;
      });
    });
  }, [scene]);
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const s = 5.5 / Math.max(size.x, size.z);
    const c = box.getCenter(new THREE.Vector3());
    return { s, x: -c.x * s, y: -box.min.y * s, z: -c.z * s, alongX: size.x > size.z };
  }, [scene]);
  const crew = useRef<THREE.Group>(null);
  const wheels = useMemo(() => CREW_ROLES.flatMap(role => {
    const node = scene.getObjectByName(role);
    if (!node || !node.parent) return [];
    const spare = node.clone(true);
    spare.name = `replacement_${role}`;
    spare.visible = false;
    node.parent.add(spare);
    return [{ role, node, spare, base: node.position.clone(), rotation: node.rotation.clone() }];
  }), [scene]);
  useEffect(() => () => { wheels.forEach(({ node, spare, base, rotation }) => {
    spare.removeFromParent(); node.position.copy(base); node.rotation.copy(rotation); node.visible = true;
  }); }, [wheels]);
  const ready = useRef(false);
  useFrame(() => {
    const state = story.current;
    const pose = state.pit;
    const active = state.activePit && !state.reduced;
    const readout = pitReadout(state.pitProgress, state.contingency);
    wheels.forEach(({ role, node, spare, base, rotation }, index) => {
      const stuck = index === 0 && state.contingency;
      const out = !active ? 0 : stuck ? (readout.stuck ? 0 : Math.max(0, 1 - (state.pitProgress - 0.68) / 0.08) * 0.45) : pose.wheelOut;
      const replacement = active && (stuck ? state.pitProgress > 0.7 : pose.replacement > 0);
      node.visible = !replacement; spare.visible = replacement;
      for (const wheel of [node, spare]) {
        wheel.position.copy(base); wheel.position.x += Math.sign(base.x) * out / fit.s;
        wheel.rotation.copy(rotation); wheel.rotation.x += active ? pose.wheelTurn : 0;
      }
      const mechanic = crew.current?.getObjectByName(`mechanic_${role}`);
      if (mechanic) {
        const approach = active ? pose.crew : 0;
        mechanic.position.set(base.x * fit.s + fit.x + Math.sign(base.x) * (0.55 + (1 - approach) * 1.2), 0, base.z * fit.s + fit.z);
        mechanic.rotation.y = -Math.sign(base.x) * Math.PI / 2;
        const spark = mechanic.getObjectByName(`spark_${role}`);
        if (spark) spark.visible = active && !readout.red && pose.spark > 0.4;
      }
    });
    if (crew.current) {
      const root = crew.current.getObjectByName("pit_crew");
      if (root) root.visible = active && pose.crew > 0.02;
    }
    if (ready.current) return;
    ready.current = true;
    requestAnimationFrame(() =>
      gl.domElement.closest(".scene-bg")?.setAttribute("data-scene-ready", ""),
    );
  }, -1);
  return (
    <group rotation={[0, fit.alongX ? 0 : Math.PI / 2, 0]}>
      <primitive object={scene} scale={fit.s} position={[fit.x, fit.y, fit.z]} />
      <group ref={crew}><PitCrew palette={{ suit: palette.fill, rubber: palette.grid, metal: palette.grid,
        visor: palette.flow, glow: palette.light }} /></group>
    </group>
  );
}
let ktx2: KTX2Loader | undefined;

/** Wind-tunnel streamlines flowing over the car along -X. */
function Airflow({
  progress,
  palette,
  reduced,
}: {
  progress: React.MutableRefObject<number>;
  palette: StudioPalette;
  reduced: boolean;
}) {
  const COUNT = 900;
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const c1 = new THREE.Color(palette.flow);
    const c2 = new THREE.Color(palette.racing);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = Math.random() * 14 - 7;
      positions[i * 3 + 1] = Math.random() * 2.2 + 0.05;
      positions[i * 3 + 2] = Math.random() * 3.6 - 1.8;
      const c = i % 5 === 0 ? c2 : c1;
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { positions, colors };
  }, [palette]);
  useFrame((_, delta) => {
    const pts = ref.current;
    if (!pts) return;
    const dt = reduced ? 0 : Math.min(delta, 0.05);
    const attribute = pts.geometry.attributes["position"];
    if (!attribute) return;
    const arr = attribute.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      let x = (arr[i * 3] ?? 0) - dt * 6;
      if (x < -7) x = 7;
      arr[i * 3] = x;
      // lift over the body silhouette
      const base = ((arr[i * 3 + 2] ?? 0) ** 2 < 1.2 ? 0.95 : 0.2) * Math.exp(-((x / 2.6) ** 4));
      const y = arr[i * 3 + 1] ?? 0;
      if (y < base) arr[i * 3 + 1] = y + (base - y) * 0.2;
    }
    attribute.needsUpdate = true;
    // brightest during the side-view act (40-60%)
    const mat = pts.material as THREE.PointsMaterial;
    const p = progress.current;
    mat.opacity = 0.65 * Math.max(0, 1 - Math.abs(p - 0.5) / 0.2);
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} vertexColors transparent depthWrite={false} />
    </points>
  );
}

function Rig({
  progress,
  reduced,
  story,
  palette,
}: {
  progress: React.MutableRefObject<number>;
  reduced: boolean;
  story: StoryState;
  palette: StudioPalette;
}) {
  const { camera, size } = useThree();
  const target = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      cur: new THREE.Vector3(0, 0.6, 0),
      p: 0,
    }),
    [],
  );
  const car = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = story.current;
    state.progress = state.target;
    state.pitProgress = reduced ? 1 : state.pitTarget;
    state.pitTimeline?.progress(state.pitProgress);
    progress.current = reduced ? 0 : state.progress / 5;
    const readout = pitReadout(state.pitProgress, state.contingency);
    const timer = document.querySelector<HTMLElement>("[data-pit-time]");
    const hud = document.querySelector<HTMLElement>("[data-pit-hud]");
    if (timer) timer.textContent = `${readout.time.toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
    if (hud) { hud.hidden = !state.activePit; hud.dataset['red'] = String(!reduced && readout.red); }
    target.p += (progress.current - target.p) * (reduced ? 1 : 1 - Math.exp(-4 * dt));
    sample(target.p, target.pos, target.look);
    target.pos
      .sub(target.look)
      .normalize()
      .multiplyScalar(carCameraDistance(size.width / size.height) * (state.activePit ? 1.35 : 1))
      .add(target.look);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.clearViewOffset();
    }
    camera.position.copy(target.pos);
    target.cur.lerp(target.look, reduced ? 1 : 1 - Math.exp(-5 * dt));
    camera.lookAt(target.cur);
    if (car.current) {
      car.current.rotation.y = reduced ? 0 : Math.sin(target.p * Math.PI * 2) * 0.35;
      car.current.position.set(!reduced && state.activePit ? state.pit.x : 0,
        !reduced && state.activePit ? state.pit.lift : 0, 0);
    }
  }, -2);
  return (
    <group ref={car}>
      <Suspense fallback={null}>
        <Car story={story} palette={palette} />
      </Suspense>
    </group>
  );
}

export function Scene3D({ story, reduced }: { story: StoryState; reduced: boolean }) {
  const progress = useRef(0);
  const [palette, setPalette] = useState<StudioPalette | null>(null);
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(`--scene-${name}`).trim();
    setPalette({
      flow: token("flow"),
      racing: token("racing"),
      fog: token("fog"),
      light: token("light"),
      fill: token("fill"),
      ground: token("ground"),
      grid: token("grid"),
      gridMinor: token("grid-minor"),
    });
  }, []);
  if (!palette) return <div className="scene-bg" aria-hidden="true" />;
  return (
    <div className="scene-bg">
      <div className="pit-hud mono" data-pit-hud hidden>
        <span className="pit-signal" /><output data-pit-time>0,0 s</output>
      </div>
      <Canvas
        dpr={[1, 1.5]}
        shadows
        camera={{ fov: 42, position: [7, 3.2, 9] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.05;
        }}
      >
        <fog attach="fog" args={[palette.fog, 14, 40]} />
        <hemisphereLight args={[palette.light, palette.fill, 0.85]} />
        <directionalLight
          position={[6, 10, 4]}
          intensity={2.8}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight color={palette.light} position={[-5, 4, 6]} intensity={1.1} />
        <directionalLight color={palette.flow} position={[-6, 3, -4]} intensity={0.35} />
        <Environment resolution={256}>
          <Lightformer
            intensity={4}
            position={[0, 6, 0]}
            rotation-x={Math.PI / 2}
            scale={[12, 4, 1]}
          />
          <Lightformer
            intensity={2.2}
            position={[-6, 2, 2]}
            rotation-y={Math.PI / 2}
            scale={[14, 2, 1]}
          />
          <Lightformer
            intensity={2}
            position={[6, 2, -2]}
            rotation-y={-Math.PI / 2}
            scale={[14, 2, 1]}
          />
          <Lightformer
            intensity={1.4}
            color={palette.fill}
            position={[0, 1, 8]}
            scale={[10, 2, 1]}
          />
        </Environment>
        <ContactShadows position={[0, 0.005, 0]} opacity={0.7} scale={14} blur={1.8} far={3} />
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.7, 2.72, 4]} /><meshBasicMaterial color={palette.grid} transparent opacity={0.45} />
        </mesh>
        <Rig progress={progress} reduced={reduced} story={story} palette={palette} />
        {!reduced && <StoryEffects story={story} color={palette.light} />}
        <Airflow progress={progress} palette={palette} reduced={reduced} />
      </Canvas>
    </div>
  );
}
