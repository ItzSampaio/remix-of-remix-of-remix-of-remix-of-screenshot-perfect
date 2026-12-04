import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chapterAt, scrollChapters, storyProgress } from "./scroll-story";

export function ScrollExperience() {
  const root = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    const update = () => {
      const element = root.current;
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      const progress = storyProgress(bounds.top, bounds.height, window.innerHeight);
      element.style.setProperty("--story-progress", String(progress));
      setChapter(chapterAt(progress));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const current = scrollChapters[chapter] ?? scrollChapters[0];
  const visit = (index: number) => {
    const element = root.current;
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const span = element.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * ((index + 0.15) / scrollChapters.length), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section ref={root} id="scroll-experience" className="scroll-experience" aria-label="Exploração imersiva do monolugar">
      <div className="story-sticky">
        <div className="story-top page-shell mono">
          <span>RV / F1 <span className="story-separator">—</span> POR DENTRO DO MONOLUGAR</span>
          <span className="story-counter">{current.number} / 04</span>
        </div>
        <div className="story-content page-shell">
          <div className="story-copy" key={chapter}>
            <span className="story-eyebrow mono"><i />{current.label}</span>
            <h2>{current.title}</h2>
            <p>{current.text}</p>
            <div className="story-fact mono">{current.fact}</div>
            {chapter === 3 && <Button variant="racing" onClick={() => document.getElementById("applications")?.scrollIntoView({ behavior: "smooth" })}>Explorar aplicações<ArrowUpRight /></Button>}
          </div>
        </div>
        <div className="story-bottom page-shell">
          <nav className="story-chapters" aria-label="Perspetivas do monolugar">
            {scrollChapters.map((item, index) => <Button key={item.number} variant="telemetry" className="story-chapter" aria-current={index === chapter ? "step" : undefined} onClick={() => visit(index)}><span className="mono">{item.number}</span><span>{item.label}</span></Button>)}
          </nav>
          <ArrowDown className="story-scroll-arrow" aria-hidden="true" />
        </div>
        <div className="story-progress-track"><div /></div>
      </div>
    </section>
  );
}
