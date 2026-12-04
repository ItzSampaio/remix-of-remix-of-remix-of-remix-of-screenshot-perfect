import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Box,
  Gauge,
  Layers3,
  Maximize,
  Minimize,
  Orbit,
  Plus,
  Radio,
  Rotate3D,
  Users,
  Wind,
  Zap,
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
  sections,
} from "@/components/presentation/content";
import { StartLights, Telemetry, TrackComparison } from "@/components/presentation/visuals";
import { Scene3D } from "@/components/presentation/scene3d";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Além do Cockpit — A Realidade Virtual na Fórmula 1" },
      {
        name: "description",
        content:
          "Uma apresentação editorial e interativa sobre gémeos digitais, simuladores, aerodinâmica e realidade virtual na Fórmula 1.",
      },
      { property: "og:title", content: "Além do Cockpit — A Realidade Virtual na Fórmula 1" },
      {
        property: "og:description",
        content:
          "Explore um monolugar 3D e descubra como a realidade virtual transforma a engenharia e a pilotagem da Fórmula 1.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navLabels = ["Contexto", "Aplicações", "Gémeo digital", "Em detalhe", "Análise"];
const captionLabels = [
  "INTRODUÇÃO & CONTEXTO",
  "APLICAÇÕES DA REALIDADE VIRTUAL",
  "GÉMEO DIGITAL & PISTA",
  "TECNOLOGIA EM DETALHE",
  "ANÁLISE CRÍTICA & CONCLUSÃO",
];
const pillarIcons = [Gauge, Wind, Users, Radio];

function Index() {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [airflow, setAirflow] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [drs, setDrs] = useState(false);
  const [orbit, setOrbit] = useState(false);
  const activeRef = useRef(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const selectedPillar = selected === null ? undefined : pillars[selected];

  const jump = (index: number) => {
    const id = sections[index];
    if (!id) return;
    activeRef.current = index;
    setActive(index);
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${id}`);
  };

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            revealObserver.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 0;
      sections.forEach((id, index) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.44) current = index;
      });
      activeRef.current = current;
      setActive((previous) => (previous === current ? previous : current));
      const maximum = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maximum > 0 ? Math.min(1, Math.max(0, window.scrollY / maximum)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      revealObserver.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        jump(adjacentSection(activeRef.current, event.key === "ArrowDown" ? 1 : -1));
      }
    };
    const fullscreen = () => setPresenting(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", keyboard);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      window.removeEventListener("keydown", keyboard);
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, [selected]);

  const togglePresentation = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setPresenting(false);
    }
  };

  return (
    <div className={presenting ? "presentation-active" : ""}>
      <Scene3D airflow={airflow} exploded={exploded} drs={drs} orbit={orbit} />
      <StartLights />
      <header className="site-header">
        <div className="header-card">
          <div className="header-main">
            <a href="#overview" className="wordmark" aria-label="Além do Cockpit, introdução">
              <span className="wordmark-title">Além do Cockpit</span>
              <span className="wordmark-sub mono">RV · FÓRMULA 1</span>
            </a>
            <nav className="header-nav" aria-label="Secções da apresentação">
              {sections.map((id, index) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={active === index ? "active" : ""}
                  aria-current={active === index ? "location" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    jump(index);
                  }}
                >
                  <span>0{index + 1}.</span> {navLabels[index]}
                </a>
              ))}
            </nav>
            <Button variant="telemetry" className="header-present" onClick={togglePresentation}>
              {presenting ? <Minimize /> : <Maximize />}
              <span>{presenting ? "Sair" : "Apresentar"}</span>
            </Button>
          </div>
          <div className="studio-controls" aria-label="Controlos do monolugar 3D">
            <span className="controls-label mono">VISTA 3D</span>
            <Button variant="telemetry" size="sm" aria-pressed={drs} onClick={() => setDrs((value) => !value)}>
              <Rotate3D /> DRS
            </Button>
            <Button
              variant="telemetry"
              size="sm"
              aria-pressed={exploded}
              onClick={() => setExploded((value) => !value)}
            >
              <Layers3 /> Vista explodida
            </Button>
            <Button
              variant="telemetry"
              size="sm"
              aria-pressed={airflow}
              onClick={() => setAirflow((value) => !value)}
            >
              <Wind /> Fluxo CFD
            </Button>
            <Button
              variant="telemetry"
              size="sm"
              aria-pressed={orbit}
              onClick={() => setOrbit((value) => !value)}
            >
              <Orbit /> Órbita livre
            </Button>
            <span className="control-hint mono">{orbit ? "ARRASTE PARA RODAR" : "CÂMARA GUIADA PELO SCROLL"}</span>
          </div>
          <div className="scroll-track" aria-hidden="true">
            <div ref={progressRef} />
          </div>
        </div>
      </header>

      <main className="editorial-scroll">
        <section id="overview" className="studio-section hero page-shell" aria-label="Introdução">
          <div className="editorial-card hero-card reveal">
            <p className="section-kicker mono">01 // INTRODUÇÃO & CONTEXTO REGULAMENTAR</p>
            <h1>
              Além do Cockpit
              <span>A Realidade Virtual na Fórmula 1</span>
            </h1>
            <p className="hero-intro">
              Antes de as luzes se apagarem, a corrida já começou. As restrições da FIA e o teto
              orçamental transformaram a simulação no principal espaço de desenvolvimento da Fórmula 1.
            </p>
            <div className="hero-specs">
              <div>
                <span className="mono">TESTES EM PISTA</span>
                <strong>Restritos FIA</strong>
              </div>
              <div>
                <span className="mono">TETO FINANCEIRO</span>
                <strong>Budget Cap</strong>
              </div>
              <div>
                <span className="mono">CICLO VIRTUAL</span>
                <strong>Contínuo</strong>
              </div>
            </div>
            <div className="hero-actions">
              <Button variant="racing" onClick={() => jump(1)}>
                Iniciar apresentação <ArrowUpRight />
              </Button>
              <span className="mono">ENGENHARIA. SEM LIMITES.</span>
            </div>
          </div>
          <a href="#applications" className="hero-scroll-cue mono" onClick={(event) => {
            event.preventDefault();
            jump(1);
          }}>
            EXPLORAR O MONOLUGAR <ArrowDown />
          </a>
        </section>

        <div className="page-shell telemetry-wrap reveal">
          <Telemetry />
        </div>

        <section id="applications" className="studio-section page-shell" aria-label="Principais aplicações da RV">
          <div className="editorial-card wide-card reveal">
            <div className="section-heading">
              <div>
                <p className="section-kicker mono">02 // AS APLICAÇÕES</p>
                <h2>Precisão digital. <em>Talento humano.</em></h2>
              </div>
              <p>
                Da preparação do piloto à transmissão, a realidade virtual liga engenharia,
                estratégia e experiência num mesmo ecossistema.
              </p>
            </div>
            <div className="pillar-grid">
              {pillars.map((pillar, index) => {
                const Icon = pillarIcons[index] ?? Box;
                return (
                  <Button
                    key={pillar.number}
                    variant="telemetry"
                    className="pillar-card"
                    onClick={() => setSelected(index)}
                    aria-label={`Explorar ${pillar.title}`}
                  >
                    <div className="pillar-top">
                      <span className="pillar-number">{pillar.number}</span>
                      <span className="mono">{pillar.category}</span>
                    </div>
                    <Icon className="pillar-icon" />
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                    <div className="pillar-bottom mono">
                      EXPLORAR APLICAÇÃO <ArrowUpRight />
                    </div>
                  </Button>
                );
              })}
            </div>
            <div className="section-footnote mono">
              O MUNDO VIRTUAL NÃO SUBSTITUI O REAL. TORNA-O MELHOR. <Zap />
            </div>
          </div>
        </section>

        <section id="digital-twin" className="studio-section align-right page-shell" aria-label="Comparação entre a pista e o gémeo digital">
          <div className="editorial-card comparison-card reveal">
            <div className="section-heading">
              <div>
                <p className="section-kicker mono">03 // DUAS REALIDADES</p>
                <h2>Uma pista. <em>Infinitas possibilidades.</em></h2>
              </div>
              <p>Arraste o divisor para comparar o circuito físico com a sua réplica digital.</p>
            </div>
            <TrackComparison />
            <div className="comparison-benefits">
              <div>
                <span className="mono">01 /</span>
                <div>
                  <h3>A referência física</h3>
                  <p>Aderência, clima e forças reais. Uma validação essencial, limitada pelos regulamentos e pelos circuitos.</p>
                </div>
              </div>
              <div>
                <span className="mono">02 /</span>
                <div>
                  <h3>A vantagem virtual</h3>
                  <p>Cenários repetíveis, afinações rápidas e análise CFD antes de fabricar a primeira peça em carbono.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="briefing" className="studio-section page-shell" aria-label="Guia em detalhe">
          <div className="editorial-card briefing-card reveal">
            <div className="section-heading">
              <div>
                <p className="section-kicker mono">04 // TECNOLOGIA EM DETALHE</p>
                <h2>Por trás <em>do monolugar.</em></h2>
              </div>
              <p>Do contexto às aplicações. Abra cada tópico para ler a explicação completa.</p>
            </div>
            <div className="briefing-list">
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
                    {topic.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="next-lap" className="studio-section page-shell" aria-label="Análise crítica e conclusão">
          <div className="editorial-card analysis-card reveal">
            <div className="section-heading">
              <div>
                <p className="section-kicker mono">05 // ANÁLISE CRÍTICA</p>
                <h2>O virtual é poderoso. <em>O real é insubstituível.</em></h2>
              </div>
              <p>Um balanço entre as vantagens da simulação e os limites que a pista continua a impor.</p>
            </div>
            <div className="analysis-table" role="table" aria-label="Vantagens e limitações da RV na F1">
              <div className="analysis-row analysis-head mono" role="row">
                <span role="columnheader">Dimensão</span>
                <span role="columnheader">Vantagens</span>
                <span role="columnheader">Limitações e desafios</span>
              </div>
              {analysis.map((row) => (
                <div className="analysis-row" role="row" key={row.dimension}>
                  <strong role="cell">{row.dimension}</strong>
                  <p role="cell" className="analysis-pro">{row.pro}</p>
                  <p role="cell" className="analysis-con">{row.con}</p>
                </div>
              ))}
            </div>
            <div className="conclusion">
              <span className="mono">VISÃO PESSOAL & CONCLUSÃO</span>
              {conclusion.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="page-shell editorial-footer">
        <div className="footer-panel">
          <div className="footer-main">
            <div className="footer-title">A próxima vantagem começa <span>antes da partida.</span></div>
            <nav className="footer-links" aria-label="Acesso rápido às secções">
              {sections.map((id, index) => <a href={`#${id}`} key={id}>{navLabels[index]}</a>)}
            </nav>
          </div>
          <div className="footer-meta mono">
            <span>ALÉM DO COCKPIT / ENGENHARIA · SIMULAÇÃO · FÓRMULA 1</span>
            <a href="#overview">VOLTAR AO INÍCIO <ArrowUp /></a>
          </div>
        </div>
      </footer>

      <div className="section-caption mono" aria-live="polite">
        <span>0{active + 1} // {captionLabels[active]}</span>
        <span>{orbit ? "ÓRBITA LIVRE ATIVA" : "ESTÚDIO DE ENGENHARIA & SIMULAÇÃO"}</span>
      </div>

      <nav className="section-progress" aria-label="Progresso da apresentação">
        {sections.map((id, index) => (
          <a
            key={id}
            href={`#${id}`}
            aria-label={navLabels[index]}
            aria-current={active === index ? "location" : undefined}
            className={active === index ? "active" : ""}
            onClick={(event) => {
              event.preventDefault();
              jump(index);
            }}
          />
        ))}
      </nav>

      <Dialog open={selectedPillar !== undefined} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="detail-dialog">
          {selectedPillar && (
            <>
              <DialogHeader>
                <span className="dialog-kicker mono">{selectedPillar.number} / {selectedPillar.category}</span>
                <DialogTitle className="dialog-title">{selectedPillar.title}</DialogTitle>
                <DialogDescription className="dialog-subtitle">{selectedPillar.subtitle}</DialogDescription>
              </DialogHeader>
              <div className="dialog-body">
                <h3>{selectedPillar.heading}</h3>
                {selectedPillar.details.map((detail) => <p key={detail}>{detail}</p>)}
              </div>
              <div className="dialog-takeaway">{selectedPillar.takeaway}</div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
