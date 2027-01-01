import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Plus,
  Box,
  Gauge,
  Layers3,
  Maximize,
  Minimize,
  ShieldCheck,
  Users,
  Wind,
  Zap,
  SkipForward,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  adjacentSection,
  analysis,
  briefing,
  conclusion,
  pillars,
  presentationKeyDirection,
  sections,
} from "@/components/presentation/content";
import { StartLights, Telemetry, TrackComparison } from "@/components/presentation/visuals";
import { useSectionAnimation } from "@/components/presentation/useSectionAnimation";
import { Scene3D } from "@/components/presentation/scene3d";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Além do Cockpit — Realidade Virtual na Fórmula 1" },
      {
        name: "description",
        content:
          "Contexto FIA, gémeos digitais e LiDAR, simuladores DIL, CFD em escala real, pit stops e segurança: a realidade virtual na Fórmula 1.",
      },
      { property: "og:title", content: "Além do Cockpit — Realidade Virtual na Fórmula 1" },
      {
        property: "og:description",
        content:
          "Desenvolvido no virtual. Comprovado na pista. Descubra a tecnologia que transforma a Fórmula 1 moderna.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navLabels = ["Introdução", "Aplicações", "Gémeo digital", "Em detalhe", "Próxima volta"];
const pillarIcons = [Gauge, Wind, Users, ShieldCheck];

function Index() {
  const [skipAnimations, setSkipAnimations] = useState(false);
  const [preferredReduced, setPreferredReduced] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const [contingency, setContingency] = useState(false);
  const reduced = skipAnimations || preferredReduced;
  const story = useSectionAnimation(reduced);
  const completeIntro = useCallback(() => setIntroReady(true), []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPreferredReduced(media.matches);
    update(); media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => { story.current.contingency = contingency; }, [contingency, story]);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [presenting, setPresenting] = useState(false);
  const activeRef = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const selectedPillar = selected === null ? undefined : pillars[selected];

  const jump = (index: number) => {
    const id = sections[index];
    if (!id) return;
    activeRef.current = index;
    setActive(index);
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced
        ? "instant"
        : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${id}`);
  };

  useEffect(() => {
    const reading = document.querySelector("main");
    const revealObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          } else {
            entry.target.classList.remove("revealed");
          }
        }),
      { root: reading, threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
    const updateActive = () => {
      let current = 0;
      sections.forEach((id, index) => {
        const element = document.getElementById(id);
        if (
          element &&
          element.getBoundingClientRect().top <
            (reading?.getBoundingClientRect().top ?? 0) +
              (reading?.clientHeight ?? window.innerHeight) * 0.42
        )
          current = index;
      });
      activeRef.current = current;
      setActive(current);
    };
    const depth = () => {
      const h = window.innerHeight;
      document.querySelectorAll<HTMLElement>("main > section, main > .page-shell").forEach((el) => {
        const r = el.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (h - r.top) / (h * 0.7)));
        const exit = Math.min(1, Math.max(0, (h * 0.3 - r.bottom) / (h * 0.3)));
        el.style.setProperty("--enter", enter.toFixed(3));
        el.style.setProperty("--exit", exit.toFixed(3));
      });
      document.documentElement.style.setProperty("--scroll", String(window.scrollY));
    };
    const onScroll = () => {
      updateActive();
      requestAnimationFrame(depth);
    };
    reading?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", depth);
    updateActive();
    depth();
    return () => {
      revealObserver.disconnect();
      reading?.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", depth);
    };
  }, []);

  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (
        selected !== null ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input, textarea, select, [contenteditable=true], [role=dialog]"))
      )
        return;
      const direction = presentationKeyDirection(event.key);
      if (direction !== 0) {
        event.preventDefault();
        jump(adjacentSection(activeRef.current, direction));
      }
    };
    const fullscreen = () => setPresenting(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", keyboard);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      window.removeEventListener("keydown", keyboard);
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, [selected, reduced]);

  const togglePresentation = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setPresenting(false);
    }
  };

  return (
    <div
      className={presenting ? "presentation-active" : ""}
      data-skip-motion={reduced}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        if (
          touch &&
          selected === null &&
          !(event.target as HTMLElement).closest(".track-comparison")
        )
          touchStart.current = { x: touch.clientX, y: touch.clientY };
      }}
      onTouchEnd={(event) => {
        const touch = event.changedTouches[0];
        const start = touchStart.current;
        touchStart.current = null;
        if (
          touch &&
          start &&
          Math.abs(touch.clientX - start.x) > 70 &&
          Math.abs(touch.clientY - start.y) < 60
        )
          jump(adjacentSection(activeRef.current, touch.clientX < start.x ? 1 : -1));
      }}
    >
      <Scene3D story={story} reduced={reduced} />
      <header className="site-header">
        <div className="page-shell header-inner">
          <a href="#overview" className="wordmark" aria-label="RV na Fórmula 1, introdução">
            RV
            <span className="brand-slash" />
            <span className="brand-box">F1</span>
          </a>
          <nav className="header-nav" aria-label="Secções da apresentação">
            {sections.map((id, index) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === index ? "active" : ""}
                onClick={(event) => {
                  event.preventDefault();
                  jump(index);
                }}
              >
                {navLabels[index]}
              </a>
            ))}
          </nav>
          <div className="presenter-controls" aria-label="Controlos da apresentação">
            <span className="presenter-section mono" aria-live="polite">
              {String(active + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")} ·{" "}
              {navLabels[active]}
            </span>
            <span className="presenter-hint mono">CLIQUE PARA AVANÇAR</span>
            <Button
              variant="telemetry"
              size="icon"
              onClick={() => jump(adjacentSection(activeRef.current, -1))}
              disabled={active === 0}
              aria-label="Secção anterior"
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="telemetry"
              size="icon"
              onClick={() => jump(adjacentSection(activeRef.current, 1))}
              disabled={active === sections.length - 1}
              aria-label="Secção seguinte"
            >
              <ArrowRight />
            </Button>
          </div>
          <Button variant="telemetry" className="skip-animations" aria-pressed={reduced}
            onClick={() => setSkipAnimations(value => !value)} disabled={preferredReduced}>
            <SkipForward />Saltar animações
          </Button>
          <Button variant="telemetry" className="header-present" onClick={togglePresentation}>
            {presenting ? <Minimize /> : <Maximize />}
            {presenting ? "Sair da apresentação" : "Apresentar"}
          </Button>
        </div>
      </header>
      <main
        onClick={(event) => {
          if (!presenting || window.getSelection()?.toString()) return;
          const target = event.target as HTMLElement;
          if (
            target.closest("a, button, input, summary, details, [role=dialog], .track-comparison")
          )
            return;
          jump(adjacentSection(activeRef.current, 1));
        }}
      >
        <section id="overview" className="hero page-shell" aria-label="Introdução">
          <div className="section-kicker mono">
            <span>
              <i className="kicker-dot" />
              ALÉM DO COCKPIT
            </span>
            <span className="kicker-end">FÓRMULA 1 / TECNOLOGIA</span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow mono">
                <Zap />
                REALIDADE VIRTUAL · FÓRMULA 1
              </div>
              {!introReady && <StartLights reduced={reduced} onComplete={completeIntro} />}
              <h1 data-intro-ready={introReady || reduced}>
                <span>ALÉM DO</span>
                <span className="outline-title">COCKPIT</span>
              </h1>
              <p>
                A Realidade Virtual na Fórmula 1. Restrições da FIA e teto orçamental levam a
                engenharia para o ambiente digital — antes da fabricação física.
              </p>
              <div className="hero-actions">
                <Button variant="racing" onClick={() => jump(1)}>
                  Iniciar apresentação
                  <ArrowUpRight />
                </Button>
                <span className="mono">
                  ANÁLISE DIGITAL.
                  <br />
                  VALIDAÇÃO REAL.
                </span>
              </div>
            </div>
            <div className="hero-specs">
              <Telemetry enabled={introReady || reduced} reduced={reduced} />
            </div>
          </div>
          <div className="hero-baseline">
            <span className="mono">DESENVOLVIDO NO VIRTUAL. COMPROVADO NA PISTA.</span>
            <a href="#applications" className="mono">
              EXPLORAR A TECNOLOGIA
              <ArrowDown />
            </a>
          </div>
        </section>
        <section
          id="applications"
          className="carbon-section"
          aria-label="Principais aplicações da RV"
        >
          <div className="page-shell">
            <div className="section-kicker mono">
              <span>
                <i className="kicker-dot" />
                01 / AS APLICAÇÕES
              </span>
              <span>QUATRO PILARES. UMA VANTAGEM COMPETITIVA.</span>
            </div>
            <div className="section-heading reveal">
              <h2>
                NÃO É UM JOGO.
                <br />
                <em>É UMA REVOLUÇÃO.</em>
              </h2>
              <p>
                Do piloto no simulador à análise de acidentes, a RV apoia o desenvolvimento técnico,
                a coordenação nas boxes e a preparação da equipa.
              </p>
            </div>
            <div className="pillar-grid reveal">
              {pillars.map((pillar, index) => {
                const Icon = pillarIcons[index] ?? Box;
                return (
                  <Button
                    id={index === 2 ? "pit-stop-card" : undefined}
                    key={pillar.number}
                    variant="telemetry"
                    className="pillar-card"
                    onClick={() => setSelected(index)}
                    aria-label={`Explorar ${pillar.title}`}
                  >
                    <div className="pillar-top">
                      <span className="pillar-number">{pillar.number} /</span>
                      <span className="mono">{pillar.category}</span>
                    </div>
                    <div className="pillar-icon">
                      <Icon />
                    </div>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                    <div className="pillar-bottom">
                      <span className="mono">EXPLORAR APLICAÇÃO</span>
                      <ArrowUpRight />
                    </div>
                  </Button>
                );
              })}
            </div>
            <div className="section-footnote">
              <span className="mono">O MUNDO VIRTUAL NÃO SUBSTITUI O REAL. TORNA-O MELHOR.</span>
              <Layers3 />
            </div>
          </div>
        </section>
        <section
          id="digital-twin"
          className="comparison-section page-shell"
          aria-label="Comparação entre a pista e o gémeo digital"
        >
          <div className="section-kicker mono">
            <span>
              <i className="kicker-dot" />
              02 / DUAS REALIDADES
            </span>
            <span className="kicker-end">FÍSICO × DIGITAL</span>
          </div>
          <div className="section-heading reveal">
            <h2>
              UMA PISTA.
              <br />
              INFINITAS POSSIBILIDADES.
            </h2>
            <p>
              No asfalto, cada volta tem um custo. Num gémeo digital, cada variável torna-se uma
              oportunidade.
            </p>
          </div>
          <div className="reveal">
            <TrackComparison />
          </div>
          <div className="comparison-benefits reveal">
            <div>
              <span className="mono">01 /</span>
              <div>
                <h3>A referência física</h3>
                <p>
                  Aderência, clima e forças reais. Uma validação essencial, limitada pelos
                  regulamentos de testes e pela disponibilidade dos circuitos.
                </p>
              </div>
            </div>
            <div>
              <span className="mono">02 /</span>
              <div>
                <h3>A vantagem virtual</h3>
                <p>
                  Cenários repetíveis, afinações rápidas e análise com base em CFD. Testar
                  possibilidades antes de fabricar em carbono.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section id="briefing" className="carbon-section" aria-label="Guia em detalhe">
          <div className="page-shell">
            <div className="section-kicker mono">
              <span>
                <i className="kicker-dot" />
                03 / EM DETALHE
              </span>
              <span>PARA ALÉM DO HABITÁCULO</span>
            </div>
            <div className="section-heading reveal">
              <h2>
                A RV NA
                <br />
                <em>FÓRMULA 1.</em>
              </h2>
              <p>Contexto FIA, gémeos digitais, simuladores DIL, CFD e operações de pit stop.</p>
            </div>
            <div className="briefing-list reveal">
              {briefing.map((topic) => (
                <details key={topic.number} className="briefing-item">
                  <summary>
                    <span className="mono">{topic.number} /</span>
                    <span className="briefing-head">
                      <strong>{topic.title}</strong>
                      <span>{topic.summary}</span>
                    </span>
                    <Plus className="briefing-toggle" />
                  </summary>
                  <div className="briefing-body">
                    {topic.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section
          id="next-lap"
          className="future-section page-shell"
          aria-label="Limitações e perspetivas futuras"
        >
          <div className="section-kicker mono">
            <span>
              <i className="kicker-dot" />
              04 / A PRÓXIMA VOLTA
            </span>
            <span className="kicker-end">OS LIMITES. AS POSSIBILIDADES.</span>
          </div>
          <div className="section-heading reveal">
            <h2>
              ANÁLISE CRÍTICA.
              <br />
              <em>VANTAGENS VS. LIMITAÇÕES.</em>
            </h2>
            <p>O virtual é poderoso. O real continua insubstituível.</p>
          </div>
          <div
            className="analysis-table reveal"
            role="table"
            aria-label="Vantagens e limitações da RV na F1"
          >
            <div className="analysis-row analysis-head mono" role="row">
              <span role="columnheader">Dimensão</span>
              <span role="columnheader">Vantagens da RV na F1</span>
              <span role="columnheader">Limitações e desafios técnicos</span>
            </div>
            {analysis.map((row) => (
              <div className="analysis-row" role="row" key={row.dimension}>
                <strong role="cell">{row.dimension}</strong>
                <p role="cell" className="analysis-pro">
                  {row.pro}
                </p>
                <p role="cell" className="analysis-con">
                  {row.con}
                </p>
              </div>
            ))}
          </div>
          <div className="conclusion reveal">
            <span className="mono">06 / SÍNTESE FINAL</span>
            {conclusion.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </section>
        <footer className="page-shell">
          <div className="footer-panel">
            <div className="footer-main">
              <div className="footer-title">
                A PRÓXIMA VANTAGEM
                <br />
                COMEÇA <span>ANTES DA PARTIDA.</span>
              </div>
              <nav className="footer-links" aria-label="Acesso rápido às secções">
                {sections.map((id, index) => (
                  <a href={`#${id}`} key={id}>
                    {navLabels[index]}
                  </a>
                ))}
              </nav>
            </div>
            <div className="footer-meta">
              <span className="mono">
                RV / F1 — UMA EXPLORAÇÃO DA ENGENHARIA E DAS POSSIBILIDADES
              </span>
              <a href="#overview" className="mono">
                VOLTAR AO INÍCIO
                <ArrowUp />
              </a>
            </div>
          </div>
        </footer>
      </main>
      <nav className="section-progress" aria-label="Progresso da apresentação">
        {sections.map((id, index) => (
          <a
            key={id}
            href={`#${id}`}
            aria-label={navLabels[index]}
            aria-current={active === index ? "location" : undefined}
            className={active === index ? "active" : ""}
          />
        ))}
      </nav>
      <Dialog
        open={selectedPillar !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="detail-dialog" overlayClassName="studio-dialog-overlay">
          {selectedPillar && (
            <>
              <DialogHeader>
                <span className="dialog-kicker mono">
                  {selectedPillar.number} / {selectedPillar.category}
                </span>
                <DialogTitle className="dialog-title">{selectedPillar.title}</DialogTitle>
                <DialogDescription className="dialog-subtitle">
                  {selectedPillar.subtitle}
                </DialogDescription>
              </DialogHeader>
              <div className="dialog-body">
                <h3>{selectedPillar.heading}</h3>
                {selectedPillar.details.map((detail) => (
                  <p key={detail}>{detail}</p>
                ))}
              </div>
              {selected === 2 && <Button variant="telemetry" aria-pressed={contingency}
                onClick={() => setContingency(value => !value)}>Contingência</Button>}
              <div className="dialog-takeaway">{selectedPillar.takeaway}</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
