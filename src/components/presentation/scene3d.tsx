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
import { carMotion } from "./car-motion";
import { cameraMotion } from "./camera-motion";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

type StudioPalette = {
  flow: string;
  accent: string;
  racing: string;
  fog: string;
  light: string;
  fill: string;
  ground: string;
  grid: string;
  gridMinor: string;
};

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
  const ghost = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.material = new THREE.MeshBasicMaterial({
        color:
          mesh.material &&
          (Array.isArray(mesh.material) ? mesh.material[0]?.name : mesh.material.name)?.startsWith(
            "paint",
          )
            ? palette.accent
            : palette.flow,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        wireframe: true,
      });
    });
    return copy;
  }, [scene, palette]);
  const ghostMaterials = useMemo(() => {
    const materials: THREE.Material[] = [];
    ghost.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (mesh.isMesh && !Array.isArray(mesh.material)) materials.push(mesh.material);
    });
    return materials;
  }, [ghost]);
  useEffect(
    () => () => {
      ghost.traverse((node) => {
        const mesh = node as THREE.Mesh;
        if (mesh.isMesh && !Array.isArray(mesh.material)) mesh.material.dispose();
      });
    },
    [ghost],
  );
  const crew = useRef<THREE.Group>(null);
  const wheels = useMemo(
    () =>
      CREW_ROLES.flatMap((role) => {
        const node = scene.getObjectByName(role);
        if (!node || !node.parent) return [];
        const spare = node.clone(true);
        spare.name = `replacement_${role}`;
        spare.visible = false;
        node.parent.add(spare);
        return [
          { role, node, spare, base: node.position.clone(), rotation: node.rotation.clone() },
        ];
      }),
    [scene],
  );
  useEffect(
    () => () => {
      wheels.forEach(({ node, spare, base, rotation }) => {
        spare.removeFromParent();
        node.position.copy(base);
        node.rotation.copy(rotation);
        node.visible = true;
      });
    },
    [wheels],
  );
  const ready = useRef(false);
  useFrame(() => {
    const state = story.current;
    const motion = carMotion(state.progress, state.reduced);
    ghost.visible = motion.ghost > 0.001;
    ghost.position.set(
      fit.x + (fit.alongX ? 0 : motion.ghost * 0.7),
      fit.y + motion.ghost * 0.1,
      fit.z + (fit.alongX ? motion.ghost * 0.7 : 0),
    );
    ghostMaterials.forEach((material) => {
      material.opacity = motion.ghost * 0.22;
    });
    const pose = state.pit;
    const active = state.activePit && !state.reduced;
    const readout = pitReadout(state.pitProgress, state.contingency);
    wheels.forEach(({ role, node, spare, base, rotation }, index) => {
      const stuck = index === 0 && state.contingency;
      const out = !active
        ? 0
        : stuck
          ? readout.stuck
            ? 0
            : Math.max(0, 1 - (state.pitProgress - 0.68) / 0.08) * 0.45
          : pose.wheelOut;
      const replacement = active && (stuck ? state.pitProgress > 0.7 : pose.replacement > 0);
      node.visible = !replacement;
      spare.visible = replacement;
      for (const wheel of [node, spare]) {
        wheel.position.copy(base);
        wheel.position.x += (Math.sign(base.x) * out) / fit.s;
        wheel.rotation.copy(rotation);
        wheel.rotation.x += active ? pose.wheelTurn : 0;
      }
      const mechanic = crew.current?.getObjectByName(`mechanic_${role}`);
      if (mechanic) {
        const approach = active ? pose.crew : 0;
        mechanic.position.set(
          base.x * fit.s + fit.x + Math.sign(base.x) * (0.55 + (1 - approach) * 1.2),
          0,
          base.z * fit.s + fit.z,
        );
        mechanic.rotation.y = (-Math.sign(base.x) * Math.PI) / 2;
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
      <primitive object={ghost} scale={fit.s} dispose={null} />
      <group ref={crew}>
        <PitCrew
          palette={{
            suit: palette.fill,
            rubber: palette.grid,
            metal: palette.grid,
            visor: palette.flow,
            glow: palette.light,
          }}
        />
      </group>
    </group>
  );
}
let ktx2: KTX2Loader | undefined;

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
  const { camera, size, gl, scene } = useThree();
  const outputs = useRef<{
    timer: HTMLElement | null;
    hud: HTMLElement | null;
    telemetry: Map<string, Element>;
  }>({ timer: null, hud: null, telemetry: new Map() });
  useEffect(() => {
    const wrapper = gl.domElement.closest(".scene-bg");
    outputs.current.timer = wrapper?.querySelector<HTMLElement>("[data-pit-time]") ?? null;
    outputs.current.hud = wrapper?.querySelector<HTMLElement>("[data-pit-hud]") ?? null;
    for (const name of ["speed", "rpm", "gear", "drs"]) {
      const output = wrapper?.querySelector(`[data-car-${name}]`);
      if (output) outputs.current.telemetry.set(name, output);
    }
  }, [gl]);
  useEffect(() => {
    const canvas = gl.domElement;
    const move = (event: PointerEvent) => {
      if (
        reduced ||
        event.pointerType !== "mouse" ||
        !window.matchMedia("(min-width: 1280px)").matches
      )
        return;
      const x = Math.max(-8, Math.min(8, (event.clientX / window.innerWidth - 0.5) * 16));
      const y = Math.max(-8, Math.min(8, (event.clientY / window.innerHeight - 0.5) * 16));
      canvas.style.transform = `translate(${x}px, ${y}px)`;
    };
    const reset = () => {
      canvas.style.transform = "none";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", reset);
    reset();
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [gl, reduced]);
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
    const motion = carMotion(state.progress, reduced);
    const shadow = scene.getObjectByName("studio-shadow");
    if (shadow) shadow.scale.x = 1 + motion.trail * 0.4;
    const pitWeight = reduced ? 0 : Math.sin(Math.PI * state.pitProgress) ** 2;
    state.pitTimeline?.progress(state.pitProgress);
    progress.current = reduced ? 0 : state.progress / 5;
    const readout = pitReadout(state.pitProgress, state.contingency);
    const { timer, hud } = outputs.current;
    if (timer)
      timer.textContent = `${readout.time.toLocaleString("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
    if (hud) {
      hud.hidden = !state.activePit;
      hud.dataset["red"] = String(!reduced && readout.red);
    }
    const write = (name: string, value: string) => {
      const output = outputs.current.telemetry.get(name);
      if (output && output.textContent !== value) output.textContent = value;
    };
    write("speed", String(Math.round(motion.speed)));
    write("rpm", String(Math.round(motion.rpm)));
    write("gear", String(motion.gear));
    write("drs", motion.drs ? "ABERTO" : "FECHADO");
    target.p = progress.current;
    const shot = cameraMotion(state.progress, reduced);
    target.look.set(0, 0.6, 0);
    target.pos
      .set(
        Math.sin(shot.azimuth) * Math.cos(shot.elevation),
        Math.sin(shot.elevation),
        Math.cos(shot.azimuth) * Math.cos(shot.elevation),
      )
      .add(target.look);
    target.look.x += motion.focusX;
    target.pos
      .sub(target.look)
      .normalize()
      .multiplyScalar(
        carCameraDistance(size.width / size.height) * 1.08 * (1 + pitWeight * 0.35) * motion.zoom,
      )
      .add(target.look);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.clearViewOffset();
    }
    camera.position.copy(target.pos);
    target.cur.copy(target.look);
    camera.lookAt(target.cur);
    if (car.current) {
      car.current.rotation.set(motion.bank, motion.yaw, motion.dip);
      const idle =
        !reduced && state.target < 0.001 ? Math.sin(_.clock.elapsedTime * 1.2) * 0.012 : 0;
      car.current.position.set(
        motion.x + state.pit.x * pitWeight,
        idle + state.pit.lift * pitWeight + motion.shake,
        motion.z,
      );
    }
  }, -2);
  return (
    <group ref={car}>
      <Suspense fallback={null}>
        <Car story={story} palette={palette} />
      </Suspense>
      <StoryEffects story={story} color={palette.accent} />
    </group>
  );
}

export function Scene3D({ story, reduced }: { story: StoryState; reduced: boolean }) {
  const progress = useRef(0);
  const [palette, setPalette] = useState<StudioPalette | null>(null);
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => css.getPropertyValue(`--scene-${name}`).trim();
    // Canvas resolves the existing CSS accent to sRGB for three.js, without introducing a new color.
    const swatch = document.createElement("canvas");
    swatch.width = swatch.height = 1;
    const context = swatch.getContext("2d");
    let accent = token("flow");
    if (context) {
      context.fillStyle = css.getPropertyValue("--primary").trim();
      context.fillRect(0, 0, 1, 1);
      const pixel = context.getImageData(0, 0, 1, 1).data;
      accent = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
    }
    setPalette({
      accent,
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
      <div className="car-telemetry mono" aria-label="Telemetria virtual">
        <span>
          VEL <output data-car-speed>0</output> km/h
        </span>
        <span>
          RPM <output data-car-rpm>0</output>
        </span>
        <span>
          MUDANÇA <output data-car-gear>0</output>
        </span>
        <span>
          DRS <output data-car-drs>FECHADO</output>
        </span>
      </div>
      <div className="pit-hud mono" data-pit-hud hidden>
        <span className="pit-signal" />
        <output data-pit-time>0,0 s</output>
      </div>
      <Canvas
        dpr={[1, 1.5]}
        shadows
        camera={{ fov: 42, near: 0.2, far: 50, position: [7, 3.2, 9] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.05;
        }}
      >
        <fog attach="fog" args={[palette.fog, 14, 40]} />
        <directionalLight
          position={[6, 10, 4]}
          intensity={2.8}
          castShadow
          shadow-normalBias={0.005}
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight color={palette.light} position={[-5, 4, 6]} intensity={1.1} />
        <directionalLight color={palette.flow} position={[-6, 3, -4]} intensity={1.2} />
        <directionalLight color={palette.racing} position={[5, 2, -5]} intensity={0.5} />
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
            color={palette.flow}
            position={[0, 1, 8]}
            scale={[10, 2, 1]}
          />
        </Environment>
        <group name="studio-shadow">
          <ContactShadows position={[0, 0.005, 0]} opacity={0.7} scale={14} blur={1.8} far={3} />
        </group>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.7, 2.72, 4]} />
          <meshBasicMaterial color={palette.grid} transparent opacity={0.45} />
        </mesh>
        <Rig progress={progress} reduced={reduced} story={story} palette={palette} />
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={1.4} intensity={0.12} mipmapBlur />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
