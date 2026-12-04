import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type MutableRefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import formulaCar from "@/assets/models/formula-car.glb.asset.json";

const FLOW = "#b8d5df";
const RED = "#d84a3a";

const KEYS: { at: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { at: 0.0, pos: [7.4, 3.0, 8.8], look: [0, 0.55, 0] },
  { at: 0.18, pos: [6.2, 2.25, -7.4], look: [0, 0.55, 0] },
  { at: 0.38, pos: [-4.4, 1.75, 0.8], look: [2.2, 0.55, 0] },
  { at: 0.58, pos: [0.3, 1.35, 7.3], look: [0, 0.5, 0] },
  { at: 0.8, pos: [0.3, 11.5, 0.8], look: [0, 0, 0] },
  { at: 1.0, pos: [4.8, 0.7, -3.1], look: [1.2, 0.35, 0] },
];

const NOTES = [
  {
    id: "front-wing",
    label: "Asa dianteira",
    kicker: "AERODINÂMICA / 01",
    title: "O primeiro contacto com o ar",
    body: "Os perfis da asa dianteira orientam o fluxo para o fundo do carro e para as rodas. Na RV, os engenheiros inspecionam estas geometrias à escala real antes de fabricar novos componentes.",
    position: [2.65, 0.45, 0] as [number, number, number],
    metrics: [
      ["ANÁLISE", "CFD + RV"],
      ["ESCALA", "1:1"],
    ],
  },
  {
    id: "halo",
    label: "Cockpit & Halo",
    kicker: "SIMULAÇÃO / 02",
    title: "O piloto dentro do modelo",
    body: "Os sistemas Driver-in-the-Loop ligam o volante, os pedais e o movimento do habitáculo ao gémeo digital. O piloto treina comandos e respostas sem gastar tempo limitado em pista.",
    position: [0.25, 1.25, 0] as [number, number, number],
    metrics: [
      ["SISTEMA", "DIL"],
      ["RESPOSTA", "Tempo real"],
    ],
  },
  {
    id: "rear-wing",
    label: "Asa traseira & DRS",
    kicker: "DESEMPENHO / 03",
    title: "Carga aerodinâmica ajustável",
    body: "A asa traseira equilibra aderência e resistência ao avanço. O DRS abre o elemento superior para reduzir o arrasto; o botão DRS no topo anima esta peça no modelo.",
    position: [-2.35, 1.35, 0] as [number, number, number],
    metrics: [
      ["CONTROLO", "DRS ativo"],
      ["OBJETIVO", "Menor arrasto"],
    ],
  },
] as const;

type CarNote = (typeof NOTES)[number];
type ProgressRef = MutableRefObject<number>;

type Scene3DProps = {
  airflow: boolean;
  exploded: boolean;
  drs: boolean;
  orbit: boolean;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

function sample(progress: number, position: THREE.Vector3, look: THREE.Vector3) {
  let index = 0;
  while (index < KEYS.length - 2 && progress > KEYS[index + 1]!.at) index++;
  const a = KEYS[index]!;
  const b = KEYS[index + 1]!;
  const t = smooth(Math.min(1, Math.max(0, (progress - a.at) / (b.at - a.at))));
  position.set(
    a.pos[0] + (b.pos[0] - a.pos[0]) * t,
    a.pos[1] + (b.pos[1] - a.pos[1]) * t,
    a.pos[2] + (b.pos[2] - a.pos[2]) * t,
  );
  look.set(
    a.look[0] + (b.look[0] - a.look[0]) * t,
    a.look[1] + (b.look[1] - a.look[1]) * t,
    a.look[2] + (b.look[2] - a.look[2]) * t,
  );
}

function Car({
  progress,
  exploded,
  drs,
  reducedMotion,
  onLoaded,
}: {
  progress: ProgressRef;
  exploded: boolean;
  drs: boolean;
  reducedMotion: boolean;
  onLoaded: () => void;
}) {
  const gl = useThree((state) => state.gl);
  const { scene } = useGLTF(formulaCar.url, false, true, (loader) => {
    ktx2 ??= new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    loader.setKTX2Loader(ktx2 as never);
  });

  const parts = useMemo(() => {
    const body = scene.getObjectByName("body");
    const frontWing = scene.getObjectByName("front_wing");
    const rearWing = scene.getObjectByName("rear_wing");
    const drsFlap = scene.getObjectByName("drs_flap");
    const steeringWheel = scene.getObjectByName("steering_wheel");
    const wheels = ["wheel_FL", "wheel_FR", "wheel_RL", "wheel_RR"]
      .map((name) => scene.getObjectByName(name))
      .filter((object): object is THREE.Object3D => Boolean(object));
    const tracked = [body, frontWing, rearWing, drsFlap, steeringWheel, ...wheels].filter(
      (object): object is THREE.Object3D => Boolean(object),
    );
    const bases = new Map(
      tracked.map((object) => [
        object,
        { position: object.position.clone(), rotationX: object.rotation.x },
      ]),
    );
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return { body, frontWing, rearWing, drsFlap, steeringWheel, wheels, bases };
  }, [scene]);

  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const scale = 5.5 / Math.max(size.x, size.z);
    const center = box.getCenter(new THREE.Vector3());
    return {
      scale,
      x: -center.x * scale,
      y: -box.min.y * scale,
      z: -center.z * scale,
      alongX: size.x > size.z,
    };
  }, [scene]);

  const animation = useRef({ explode: 0, drs: 0 });

  useEffect(() => onLoaded(), [onLoaded]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const ease = reducedMotion ? 1 : 1 - Math.exp(-6 * dt);
    animation.current.explode += (Number(exploded) - animation.current.explode) * ease;
    animation.current.drs += (Number(drs) - animation.current.drs) * ease;
    const e = smooth(animation.current.explode);
    const d = smooth(animation.current.drs);

    const move = (object: THREE.Object3D | undefined, x: number, y: number, z: number) => {
      if (!object) return;
      const base = parts.bases.get(object);
      if (base) object.position.set(base.position.x + x * e, base.position.y + y * e, base.position.z + z * e);
    };
    move(parts.body, 0, 0.3, 0);
    move(parts.frontWing, 0, 0.08, 0.85);
    move(parts.rearWing, 0, 0.22, -0.7);
    move(parts.steeringWheel, 0, 0.38, 0);

    parts.wheels.forEach((wheel) => {
      const base = parts.bases.get(wheel);
      if (!base) return;
      wheel.position.x = base.position.x + Math.sign(base.position.x) * e * 0.5;
      wheel.position.z = base.position.z + Math.sign(base.position.z) * e * 0.18;
      if (!reducedMotion) wheel.rotation.x += dt * (4 + progress.current * 28);
    });

    if (parts.drsFlap) {
      const base = parts.bases.get(parts.drsFlap);
      parts.drsFlap.rotation.x = (base?.rotationX ?? 0) + d * 0.62 + e * 0.18;
    }
  });

  return (
    <group rotation={[0, fit.alongX ? 0 : Math.PI / 2, 0]}>
      <primitive object={scene} scale={fit.scale} position={[fit.x, fit.y, fit.z]} />
    </group>
  );
}

let ktx2: KTX2Loader | undefined;

function Airflow({
  progress,
  active,
  reducedMotion,
}: {
  progress: ProgressRef;
  active: boolean;
  reducedMotion: boolean;
}) {
  const count = 750;
  const ref = useRef<THREE.Points>(null);
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const flow = new THREE.Color(FLOW);
    const red = new THREE.Color(RED);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.random() * 14 - 7;
      positions[i * 3 + 1] = Math.random() * 2.2 + 0.05;
      positions[i * 3 + 2] = Math.random() * 3.8 - 1.9;
      const color = i % 7 === 0 ? red : flow;
      colors.set([color.r, color.g, color.b], i * 3);
    }
    return { positions, colors };
  }, []);

  useFrame((_, delta) => {
    const points = ref.current;
    if (!points) return;
    const dt = Math.min(delta, 0.05);
    const attribute = points.geometry.attributes["position"]!;
    const array = attribute.array as Float32Array;
    if (!reducedMotion) {
      for (let i = 0; i < count; i++) {
        let x = array[i * 3]! - dt * 6.5;
        if (x < -7) x = 7;
        array[i * 3] = x;
        const base = (array[i * 3 + 2]! ** 2 < 1.2 ? 0.95 : 0.2) * Math.exp(-((x / 2.6) ** 4));
        const y = array[i * 3 + 1]!;
        if (y < base) array[i * 3 + 1] = y + (base - y) * 0.18;
      }
      attribute.needsUpdate = true;
    }
    const material = points.material as THREE.PointsMaterial;
    const automatic = Math.max(0, 1 - Math.abs(progress.current - 0.5) / 0.18) * 0.4;
    const target = active ? 0.9 : automatic;
    material.opacity += (target - material.opacity) * (reducedMotion ? 1 : 1 - Math.exp(-5 * dt));
    points.visible = material.opacity > 0.01;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} vertexColors transparent opacity={0} depthWrite={false} />
    </points>
  );
}

function CarAnnotations({ onSelect }: { onSelect: (note: CarNote) => void }) {
  return NOTES.map((note) => (
    <Html key={note.id} position={note.position} center zIndexRange={[12, 1]}>
      <Button
        variant="telemetry"
        className="car-pin"
        onClick={() => onSelect(note)}
        aria-label={`Abrir nota: ${note.label}`}
      >
        <span className="car-pin-dot" />
        <span>{note.label}</span>
      </Button>
    </Html>
  ));
}

function Rig({
  progress,
  exploded,
  drs,
  orbit,
  reducedMotion,
  controls,
  onLoaded,
  onSelect,
}: {
  progress: ProgressRef;
  exploded: boolean;
  drs: boolean;
  orbit: boolean;
  reducedMotion: boolean;
  controls: MutableRefObject<ComponentRef<typeof OrbitControls> | null>;
  onLoaded: () => void;
  onSelect: (note: CarNote) => void;
}) {
  const { camera } = useThree();
  const car = useRef<THREE.Group>(null);
  const target = useMemo(
    () => ({
      position: new THREE.Vector3(),
      look: new THREE.Vector3(),
      currentLook: new THREE.Vector3(0, 0.6, 0),
      progress: 0,
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    target.progress = reducedMotion
      ? progress.current
      : target.progress + (progress.current - target.progress) * (1 - Math.exp(-4 * dt));
    sample(target.progress, target.position, target.look);
    if (!orbit) {
      if (reducedMotion) {
        camera.position.copy(target.position);
        target.currentLook.copy(target.look);
      } else {
        camera.position.lerp(target.position, 1 - Math.exp(-4.5 * dt));
        target.currentLook.lerp(target.look, 1 - Math.exp(-4.5 * dt));
      }
      camera.lookAt(target.currentLook);
      if (controls.current) {
        controls.current.target.copy(target.currentLook);
        controls.current.update();
      }
    }
    if (car.current && !reducedMotion) car.current.rotation.y = Math.sin(target.progress * Math.PI * 2) * 0.24;
  });

  return (
    <group ref={car}>
      <Suspense fallback={null}>
        <Car
          progress={progress}
          exploded={exploded}
          drs={drs}
          reducedMotion={reducedMotion}
          onLoaded={onLoaded}
        />
        <CarAnnotations onSelect={onSelect} />
      </Suspense>
    </group>
  );
}

export function Scene3D({ airflow, exploded, drs, orbit }: Scene3DProps) {
  const progress = useRef(0);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [selectedNote, setSelectedNote] = useState<CarNote | null>(null);
  const onLoaded = useCallback(() => setReady(true), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.current = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    updateMotion();
    onScroll();
    media.addEventListener("change", updateMotion);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      media.removeEventListener("change", updateMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className={`scene-bg${orbit ? " orbit-active" : ""}`}
      data-scene-ready={ready ? "" : undefined}
      data-orbit={orbit ? "true" : "false"}
    >
      <Canvas
        dpr={[1, 1.65]}
        shadows
        camera={{ fov: 40, position: [7.4, 3, 8.8] }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onPointerMissed={() => setSelectedNote(null)}
      >
        <fog attach="fog" args={["#111820", 15, 38]} />
        <hemisphereLight args={["#f5f2ec", "#273541", 1.25]} />
        <directionalLight position={[5, 9, 5]} intensity={2.8} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-5, 3, -4]} intensity={1.1} color="#b8d5df" />
        <Environment resolution={256}>
          <Lightformer intensity={3.5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer intensity={2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[14, 2, 1]} />
          <Lightformer intensity={2} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[14, 2, 1]} />
          <Lightformer intensity={1.2} color="#ffd4b5" position={[0, 1, 8]} scale={[10, 2, 1]} />
        </Environment>
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[40, 64]} />
          <meshStandardMaterial color="#18222b" roughness={0.82} metalness={0.08} />
        </mesh>
        <gridHelper args={[60, 60, "#34434d", "#25313a"]} position-y={0.002} />
        <ContactShadows position={[0, 0.005, 0]} opacity={0.7} scale={14} blur={2.4} far={3} />
        <Rig
          progress={progress}
          exploded={exploded}
          drs={drs}
          orbit={orbit}
          reducedMotion={reducedMotion}
          controls={controls}
          onLoaded={onLoaded}
          onSelect={setSelectedNote}
        />
        <Airflow progress={progress} active={airflow} reducedMotion={reducedMotion} />
        <OrbitControls
          ref={controls}
          makeDefault
          enabled={orbit}
          enablePan={false}
          enableDamping={!reducedMotion}
          dampingFactor={0.08}
          minDistance={3}
          maxDistance={14}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 0.6, 0]}
        />
      </Canvas>
      {selectedNote && (
        <aside className="car-note" aria-live="polite">
          <div className="car-note-head">
            <div>
              <span className="mono">{selectedNote.kicker}</span>
              <h3>{selectedNote.title}</h3>
            </div>
            <Button variant="telemetry" size="icon" onClick={() => setSelectedNote(null)} aria-label="Fechar nota técnica">
              <X />
            </Button>
          </div>
          <p>{selectedNote.body}</p>
          <dl>
            {selectedNote.metrics.map(([label, value]) => (
              <div key={label}>
                <dt className="mono">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      )}
    </div>
  );
}
