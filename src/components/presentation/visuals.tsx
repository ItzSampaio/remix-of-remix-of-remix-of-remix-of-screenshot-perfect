import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Crosshair, RotateCcw, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import simulator from "@/assets/f1-simulator.png.asset.json";
import track from "@/assets/f1-track.png.asset.json";
import digital from "@/assets/f1-digital.png.asset.json";
import gsap from "gsap";
import { metrics } from "./content";

export function StartLights({ reduced, onComplete }: { reduced: boolean; onComplete: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced || !window.matchMedia("(min-width: 1280px)").matches) { onComplete(); return; }
    const lights = ref.current?.querySelectorAll(".start-light");
    if (!lights) return;
    const tl = gsap.timeline({ onComplete });
    lights.forEach((light, index) => tl.set(light, { attr: { "data-off": "true" } }, 0.45 + index * 0.2));
    return () => { tl.kill(); };
  }, [reduced, onComplete]);
  return <div className="intro-start-lights" ref={ref} aria-label="Sequência de partida da Fórmula 1">
    <div className="gantry">{[0, 1, 2, 3, 4].map(light => <span key={light} className="start-light" />)}</div>
  </div>;
}

export function SimulatorVisual() {
  const [mode, setMode] = useState("cockpit");
  const imageRef = useRef<HTMLImageElement>(null);
  const reset = () => {
    if (imageRef.current) imageRef.current.style.transform = "scale(1.04)";
  };
  return (
    <div
      className={`simulator-visual ${mode === "aero" ? "aero-mode" : ""}`}
      onPointerMove={(event) => {
        if (
          event.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
        if (imageRef.current)
          imageRef.current.style.transform = `scale(1.08) translate(${x}px, ${y}px)`;
      }}
      onPointerLeave={reset}
    >
      <img
        ref={imageRef}
        src={simulator.url}
        alt="Habitáculo de um simulador de Fórmula 1 em fibra de carbono, com ecrã envolvente de um circuito virtual"
      />
      <div className="visual-grid" />
      <div className="visual-top">
        <span className="live-label mono">
          <i />
          {mode === "aero" ? "ANÁLISE AERODINÂMICA" : "SIMULAÇÃO ATIVA"}
        </span>
        <span className="mono">DiL / 01</span>
      </div>
      <div className="target-mark">
        <Crosshair />
        <span className="mono">
          {mode === "aero" ? "CARBONO / MALHA DE SUPERFÍCIE" : "HUMANO × MÁQUINA"}
        </span>
      </div>
      <div className="visual-bottom">
        <div className="view-switch">
          <Button
            variant="telemetry"
            size="sm"
            aria-pressed={mode === "cockpit"}
            onClick={() => setMode("cockpit")}
          >
            <Crosshair />
            Habitáculo
          </Button>
          <Button
            variant="telemetry"
            size="sm"
            aria-pressed={mode === "aero"}
            onClick={() => setMode("aero")}
          >
            <ScanLine />
            Vista aerodinâmica
          </Button>
        </div>
        <Button
          variant="telemetry"
          size="icon"
          aria-label="Repor a vista do simulador"
          title="Repor vista"
          onClick={() => {
            setMode("cockpit");
            reset();
          }}
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  );
}

export function Telemetry({ enabled = true, reduced = false }: { enabled?: boolean; reduced?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    if (reduced) { setProgress(1); return; }
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setProgress(1);
          return;
        }
        const start = performance.now();
        const tick = (time: number) => {
          const p = Math.min((time - start) / 1200, 1);
          setProgress(1 - Math.pow(1 - p, 3));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [enabled, reduced]);
  return (
    <div className="telemetry-strip" ref={ref}>
      {metrics.map((metric) => (
        <div className="metric" key={metric.label}>
          <div className="metric-value">
            {(metric.value * progress).toLocaleString("pt-PT", {
              minimumFractionDigits: metric.decimals,
              maximumFractionDigits: metric.decimals,
            })}
            <span>{metric.suffix}</span>
          </div>
          <div className="mono metric-label">{metric.label}</div>
          <p>{metric.detail}</p>
        </div>
      ))}
    </div>
  );
}

export function TrackComparison() {
  const [position, setPosition] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const update = (clientX: number) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (bounds)
      setPosition(Math.min(98, Math.max(2, ((clientX - bounds.left) / bounds.width) * 100)));
  };
  return (
    <div
      className="track-comparison"
      ref={ref}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("input")) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event.clientX);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) update(event.clientX);
      }}
    >
      <img
        className="track-image"
        src={digital.url}
        alt="O mesmo circuito representado como gémeo digital de CFD em malha tridimensional"
      />
      <div className="physical-layer" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img
          className="track-image"
          src={track.url}
          alt="Circuito real com corretores vermelhos e brancos"
        />
      </div>
      <span className="comparison-tag physical-tag mono">01 / PISTA REAL</span>
      <span className="comparison-tag virtual-tag mono">02 / GÉMEO DIGITAL</span>
      <div className="comparison-divider" style={{ left: `${position}%` }}>
        <span>
          <ArrowLeftRight />
        </span>
      </div>
      <input
        type="range"
        min="2"
        max="98"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Comparação entre a pista real e o gémeo digital"
        className="comparison-range"
      />
      <div className="comparison-caption mono">O MESMO CIRCUITO. DUAS REALIDADES.</div>
    </div>
  );
}
