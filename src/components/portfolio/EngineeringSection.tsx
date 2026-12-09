import { useCallback, useState } from "react";
import { PortfolioDeck } from "./PortfolioDeck";
import { ProjectViewerHost } from "./ProjectViewer";
import { PROJECTS, type Project } from "./projects";

const DECK = [...PROJECTS].sort((a, b) => Number(b.featured) - Number(a.featured) || b.year - a.year);

export default function EngineeringSection({ visible }: { visible: boolean }) {
  const [active, setActive] = useState<Project | null>(null);
  const step = useCallback((dir: 1 | -1) => {
    setActive((cur) => cur ? DECK[(DECK.findIndex((p) => p.slug === cur.slug) + dir + DECK.length) % DECK.length] ?? null : null);
  }, []);
  return <>
    <PortfolioDeck projects={DECK} onOpenDetails={setActive} paused={!visible || !!active} embedded />
    <ProjectViewerHost project={active} onClose={() => setActive(null)} onPrev={() => step(-1)} onNext={() => step(1)} />
  </>;
}