import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import formulaCar from "@/assets/models/formula-car.glb.asset.json";
import { cameraKeys, clampProgress, easeCamera, modelRotation, sceneProgress, storyProgress } from "./scroll-story";

type SceneState = { progress: number; hero: number; visible: boolean; reduced: boolean; pointerX: number; pointerY: number };
const CAMERA_DAMPING = 7;
const FLOW_SPEED = 0.22;
const WHEEL_SCROLL_SPEED = 18;

function sample(progress: number, position: THREE.Vector3, look: THREE.Vector3) {
  let index = 0;
  while (index < cameraKeys.length - 2) {
    const next = cameraKeys[index + 1];
    if (!next || progress <= next.at) break;
    index++;
  }
  const from = cameraKeys[index];
  const to = cameraKeys[index + 1];
  if (!from || !to) return;
  const t = easeCamera((progress - from.at) / (to.at - from.at));
  position.set(...from.position);
  position.x += (to.position[0] - from.position[0]) * t;
  position.y += (to.position[1] - from.position[1]) * t;
  position.z += (to.position[2] - from.position[2]) * t;
  look.set(...from.look);
  look.x += (to.look[0] - from.look[0]) * t;
  look.y += (to.look[1] - from.look[1]) * t;
  look.z += (to.look[2] - from.look[2]) * t;
}

function Car({ state }: { state: MutableRefObject<SceneState> }) {
  const gl = useThree((value) => value.gl);
  const decoder = useMemo(() => new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl), [gl]);
  const loaded = useGLTF(formulaCar.url, false, true, (loader) => loader.setKTX2Loader(decoder as never));
  const scene = useMemo(() => loaded.scene.clone(true), [loaded.scene]);
  const wheels = useRef<THREE.Object3D[]>([]);
  const model = useRef<THREE.Group>(null);
  const smoothProgress = useRef(0);
  const previousProgress = useRef(0);
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const scale = 5.5 / Math.max(size.x, size.z);
    const center = box.getCenter(new THREE.Vector3());
    return { scale, x: -center.x * scale, y: -box.min.y * scale, z: -center.z * scale, alongX: size.x > size.z };
  }, [scene]);
  useLayoutEffect(() => {
    const list: THREE.Object3D[] = [];
    scene.traverse((object) => {
      if (/^wheel_/i.test(object.name)) list.push(object);
      if (object instanceof THREE.Mesh) { object.castShadow = true; object.receiveShadow = true; }
    });
    wheels.current = list;
  }, [scene]);
  const ready = useRef(false);
  useFrame(({ gl: renderer }, delta) => {
    const progress = sceneProgress(state.current.hero, state.current.progress);
    smoothProgress.current += (progress - smoothProgress.current) * (1 - Math.exp(-9 * Math.min(delta, 0.05)));
    if (model.current) {
      model.current.rotation.y = state.current.reduced ? modelRotation(0) : modelRotation(smoothProgress.current);
      if (import.meta.env.DEV) renderer.domElement.dataset['modelRotation'] = model.current.rotation.y.toFixed(3);
    }
    if (!state.current.reduced) wheels.current.forEach((wheel) => { wheel.rotation.x += (progress - previousProgress.current) * WHEEL_SCROLL_SPEED; });
    previousProgress.current = progress;
    if (!ready.current) {
      // The next animation frame follows the first draw with the loaded model.
      ready.current = true;
      requestAnimationFrame(() => renderer.domElement.closest(".scene-bg")?.setAttribute("data-scene-ready", ""));
    }
  });
  return <group ref={model}><group rotation={[0, fit.alongX ? 0 : Math.PI / 2, 0]}><primitive object={scene} scale={fit.scale} position={[fit.x, fit.y, fit.z]} /></group></group>;
}

/** Illustrative streamlines, not a computed CFD solution. */
function Airflow({ state, color }: { state: MutableRefObject<SceneState>; color: string }) {
  const group = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Points>(null);
  const phase = useRef(0);
  const { curves, geometries, positions } = useMemo(() => {
    const curves = Array.from({ length: 13 }, (_, index) => {
      const z = (index - 6) * 0.32;
      const lift = Math.abs(z) < 0.85 ? 1.25 : 0.45;
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(5.5, 0.35, z), new THREE.Vector3(2.7, 0.45, z),
        new THREE.Vector3(0.9, lift, z * 1.18), new THREE.Vector3(-1.5, lift * 0.88, z * 1.25),
        new THREE.Vector3(-3.5, 0.55, z * 1.4), new THREE.Vector3(-6, 0.4, z * 1.65),
      ]);
    });
    return { curves, geometries: curves.map((curve) => new THREE.TubeGeometry(curve, 64, 0.008, 3, false)), positions: new Float32Array(curves.length * 8 * 3) };
  }, []);
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!group.current || !dots.current) return;
    const p = state.current.progress;
    const opacity = Math.min(clampProgress((p - 0.17) / 0.12), clampProgress((0.58 - p) / 0.12));
    group.current.visible = opacity > 0 && state.current.visible;
    if (!group.current.visible) return;
    if (!state.current.reduced) phase.current = (phase.current + Math.min(delta, 0.05) * FLOW_SPEED) % 1;
    curves.forEach((curve, line) => {
      for (let index = 0; index < 8; index++) {
        curve.getPointAt((phase.current + index / 8) % 1, point);
        point.toArray(positions, (line * 8 + index) * 3);
      }
    });
    const attribute = dots.current.geometry.getAttribute("position");
    attribute.needsUpdate = true;
    group.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
        const material = child.material;
        if (!Array.isArray(material)) material.opacity = opacity * (child instanceof THREE.Points ? 0.9 : 0.28);
      }
    });
  });
  return <group ref={group} visible={false}>
    {geometries.map((geometry, index) => <mesh key={index} geometry={geometry}><meshBasicMaterial color={color} transparent depthWrite={false} /></mesh>)}
    <points ref={dots}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial color={color} size={0.055} transparent depthWrite={false} /></points>
  </group>;
}

function Rig({ state }: { state: MutableRefObject<SceneState> }) {
  const { camera, size, gl } = useThree();
  const target = useMemo(() => ({ position: new THREE.Vector3(), look: new THREE.Vector3(), currentLook: new THREE.Vector3(0, 0.5, 0), progress: 0 }), []);
  const first = useRef(true);
  useFrame((_, delta) => {
    const current = state.current;
    const alpha = current.reduced ? 1 : 1 - Math.exp(-CAMERA_DAMPING * Math.min(delta, 0.05));
    target.progress += ((current.reduced ? 0 : sceneProgress(current.hero, current.progress)) - target.progress) * alpha;
    sample(target.progress, target.position, target.look);
    const mobile = size.width < 760;
    target.position.multiplyScalar(mobile ? 1.65 : 1.5);
    if (!current.reduced) {
      target.position.x += current.pointerX * 0.18;
      target.position.y += current.pointerY * 0.1;
    }
    if (first.current) { camera.position.copy(target.position); target.currentLook.copy(target.look); first.current = false; }
    camera.position.lerp(target.position, alpha);
    target.currentLook.lerp(target.look, alpha);
    camera.lookAt(target.currentLook);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = mobile ? 52 : 38;
      camera.setViewOffset(size.width, size.height, mobile ? 0 : -size.width * 0.23, mobile ? -size.height * 0.24 : -size.height * 0.015, size.width, size.height);
    }
    if (import.meta.env.DEV) {
      gl.domElement.dataset['cameraPosition'] = camera.position.toArray().map((value) => value.toFixed(2)).join(',');
      gl.domElement.dataset['storyProgress'] = target.progress.toFixed(3);
    }
  });
  return null;
}

function SceneContents({ state }: { state: MutableRefObject<SceneState> }) {
  const palette = useMemo(() => {
    const styles = getComputedStyle(document.documentElement);
    return { floor: styles.getPropertyValue("--scene-floor").trim(), light: styles.getPropertyValue("--scene-light").trim(), fill: styles.getPropertyValue("--scene-fill").trim(), warm: styles.getPropertyValue("--scene-warm").trim(), flow: styles.getPropertyValue("--scene-flow").trim() };
  }, []);
  // Three.js doesn't resolve CSS variables; pass their resolved token values.
  return <>
    <hemisphereLight args={[palette.light, palette.fill, 1.4]} />
    <directionalLight position={[6, 9, 5]} intensity={2.5} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0002} />
    <Environment resolution={128}>
      <Lightformer intensity={3} color={palette.light} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
      <Lightformer intensity={2} color={palette.light} position={[-6, 3, 2]} rotation-y={Math.PI / 2} scale={[12, 3, 1]} />
      <Lightformer intensity={1.4} color={palette.warm} position={[6, 2, -4]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
    </Environment>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[100, 100]} /><meshStandardMaterial color={palette.floor} roughness={0.78} /></mesh>
    <ContactShadows position={[0, 0.008, 0]} opacity={0.35} scale={14} blur={2.8} far={3} frames={1} resolution={256} />
    <Suspense fallback={null}><Car state={state} /></Suspense>
    <Airflow state={state} color={palette.flow} />
    <Rig state={state} />
  </>;
}

export function Scene3D() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(true);
  const wrapper = useRef<HTMLDivElement>(null);
  const state = useRef<SceneState>({ progress: 0, hero: 0, visible: true, reduced: false, pointerX: 0, pointerY: 0 });
  useEffect(() => {
    setMounted(true);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const story = document.getElementById("scroll-experience");
      if (!story) return;
      const bounds = story.getBoundingClientRect();
      state.current.progress = storyProgress(bounds.top, bounds.height, window.innerHeight);
      state.current.hero = clampProgress(window.scrollY / Math.max(1, bounds.top + window.scrollY));
      state.current.reduced = motion.matches;
      const opacity = clampProgress(bounds.bottom / (window.innerHeight * 0.6));
      state.current.visible = opacity > 0;
      setVisible(opacity > 0);
      if (wrapper.current) wrapper.current.style.opacity = String(opacity);
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      state.current.pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      state.current.pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pointermove", pointer, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", pointer);
      motion.removeEventListener("change", update);
    };
  }, []);
  return <div ref={wrapper} className="scene-bg fixed inset-0 pointer-events-none" aria-hidden="true">
    {mounted && <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 1.5]} shadows camera={{ fov: 38, position: [7.4, 3.5, 9.2], near: 0.1, far: 120 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}><SceneContents state={state} /></Canvas>}
  </div>;
}
