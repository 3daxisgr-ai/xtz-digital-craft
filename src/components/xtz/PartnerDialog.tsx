import { useState } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import type { Client, ClientProject } from "./clients";
import { ProjectDetail, ProjectGrid } from "./PartnerProjects";
import { LogoPlate } from "./LogoPlate";
import { photoProps } from "@/lib/photo";

/** One partner detail experience shared by the homepage and portfolio. */
export function PartnerDialog({ active, L, onClose }: { active: Client | null; L: "GR" | "EN"; onClose: () => void }) {
  const [project, setProject] = useState<ClientProject | null>(null);
  const [jumpToProjects, setJumpToProjects] = useState(false);
  const setActive = () => { setProject(null); setJumpToProjects(false); onClose(); };
  return (
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive()}>
        <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden sm:h-auto sm:max-h-[90dvh] sm:w-[95vw] p-0 gap-0 border-primary/20 [&>button:last-child]:hidden">
          <DialogClose className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-20 grid size-11 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background">
            <X className="h-5 w-5" />
            <span className="sr-only">{L === "GR" ? "Κλείσιμο" : "Close"}</span>
          </DialogClose>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {active && project && (
            <div className="relative">
              <DialogTitle className="sr-only">{project.title[L]}</DialogTitle>
              <DialogDescription className="sr-only">{project.description[L]}</DialogDescription>
              <ProjectDetail
                project={project}
                partnerName={active.name}
                L={L}
                onBack={() => { setJumpToProjects(true); setProject(null); }}
              />
            </div>
          )}
            {active && !project && (
              <article>
              <div className="relative aspect-[16/9] bg-muted">
                {active.image && active.imageFit === "contain" ? (
                  <div className="flex h-full items-center justify-center bg-white p-8 md:p-12">
                    <img {...photoProps(active.image, "95vw")} width={active.imageFit === "contain" ? 860 : undefined} height={active.imageFit === "contain" ? 230 : undefined} alt={active.imageAlt?.[L] ?? active.name} className="max-h-full max-w-full object-contain" />
                  </div>
                ) : active.image ? (
                  <img {...photoProps(active.image, "95vw")} alt={active.imageAlt?.[L] ?? `${active.name} — TOREO collaboration`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center"><LogoPlate client={active} className="h-24" /></div>
                )}
                {active.imageFit !== "contain" && <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />}
                <span className={`absolute right-4 bottom-3 font-mono text-[10px] ${active.imageFit === "contain" ? "text-neutral-500" : "text-foreground/50"}`}>{active.imageCredit}</span>
              </div>
              <div className="p-6 md:p-10 space-y-8">
                <div className="flex flex-wrap items-center gap-6">
                  {active.website ? (
                    <a href={active.website} target="_blank" rel="noopener noreferrer" aria-label={`${active.name} — official website`} className="transition-opacity hover:opacity-80">
                      <LogoPlate client={active} className="h-16" />
                    </a>
                  ) : (
                    <LogoPlate client={active} className="h-16" />
                  )}
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary mb-1">{active.label[L]}</div>
                    <DialogTitle className="font-display text-3xl md:text-4xl font-bold tracking-tight">{active.name}</DialogTitle>
                    {active.location && <p className="mt-1 text-sm text-muted-foreground">{active.location[L]}</p>}
                  </div>
                </div>
                <DialogDescription className="text-base md:text-lg text-foreground/75 leading-relaxed">
                  {active.description[L]}
                </DialogDescription>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
                      {L === "GR" ? "Τι παρέδωσε η TOREO" : "What TOREO delivered"}
                    </h4>
                    <p className="text-foreground/80 leading-relaxed">{active.delivered[L]}</p>
                    {active.status && (
                      <p className="mt-5 text-sm">
                        <span className="text-muted-foreground">{L === "GR" ? "Κατάσταση: " : "Status: "}</span>
                        <span className="text-primary">{active.status[L]}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground mb-3">
                      {L === "GR" ? "Υπηρεσίες" : "Services"}
                    </h4>
                    <ul className="flex flex-wrap gap-2">
                      {active.services.map((s) => (
                        <li key={s.EN} className="rounded-full border border-primary/25 px-3 py-1 text-sm text-foreground/80">{s[L]}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {active.projects && active.projects.length > 0 && (
                  <ProjectGrid projects={active.projects} L={L} onOpen={setProject} scrollIntoViewOnMount={jumpToProjects} />
                )}
              </div>
            </article>
          )}
          </div>
        </DialogContent>
      </Dialog>
  );
}
