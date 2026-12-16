import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Images, Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { ClientProject } from "./clients";
import { photoProps } from "@/lib/photo";

type Lang = "EN" | "GR";

/** Grid of a partner's completed projects. Hover reveals the title; click opens the project. */
export function ProjectGrid({
  projects,
  L,
  onOpen,
  scrollIntoViewOnMount = false,
}: {
  projects: ClientProject[];
  L: Lang;
  onOpen: (p: ClientProject) => void;
  scrollIntoViewOnMount?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!scrollIntoViewOnMount) return;
    // Wait for the dialog's opening animation before scrolling inside it.
    const t = setTimeout(() => ref.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 250);
    return () => clearTimeout(t);
  }, [scrollIntoViewOnMount]);
  return (
    <section ref={ref} aria-labelledby="partner-projects-title" className="scroll-mt-6">
      <h4
        id="partner-projects-title"
        className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground"
      >
        {L === "GR" ? "Έργα που ολοκληρώσαμε μαζί" : "Projects completed together"}
      </h4>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const cover = p.cover ?? p.photos[0];
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onOpen(p)}
                className="group relative block aspect-[3/4] w-full overflow-hidden rounded-xl border border-border/50 bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`${L === "GR" ? "Άνοιγμα έργου" : "Open project"}: ${p.title[L]}`}
              >
                {cover && (
                  <img
                    {...photoProps(cover.src, "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw")}
                    alt={cover.alt[L]}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/30 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-primary backdrop-blur-sm">
                    <Images className="h-3 w-3" /> {p.photos.length}
                  </span>
                  <p className="font-display text-lg font-bold leading-tight text-foreground transition-transform duration-500 group-hover:-translate-y-1 motion-reduce:transition-none">
                    {p.title[L]}
                  </p>
                </div>
                <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-primary/0 transition-all duration-500 group-hover:ring-primary/60" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Full project view: large gallery, thumbnails, title, description and TOREO's work. */
export function ProjectDetail({
  project,
  partnerName,
  L,
  onBack,
}: {
  project: ClientProject;
  partnerName: string;
  L: Lang;
  onBack?: () => void;
}) {
  const [i, setI] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const N = project.photos.length;
  const go = (d: number) => N > 0 && setI((x) => (x + d + N) % N);
  const photo = project.photos[i];

  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    setI(0);
    ref.current?.scrollIntoView({ block: "start" });
  }, [project.id]);

  return (
    <article
      ref={ref}
      className="animate-in fade-in duration-500 motion-reduce:animate-none"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.stopPropagation(); go(1); }
        if (e.key === "ArrowLeft") { e.stopPropagation(); go(-1); }
      }}
    >
      <div className="grid gap-0 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Gallery */}
        <div className="relative bg-muted">
          {photo && <button type="button" onClick={() => setFullscreen(true)} aria-label={L === "GR" ? "Πλήρης οθόνη φωτογραφίας" : "View photo fullscreen"} className="absolute left-3 top-3 z-10 grid size-11 place-items-center rounded-full border border-border bg-background/80 text-foreground"><Maximize2 className="size-5" /></button>}
          <div className="relative mx-auto aspect-[3/4] max-h-[78svh] w-full">
            {photo && (
              <img
                key={photo.src}
                {...photoProps(photo.src, "(min-width: 1024px) 55vw, 100vw")}
                alt={photo.alt[L]}
                className="absolute inset-0 h-full w-full animate-in fade-in duration-500 object-contain motion-reduce:animate-none"
              />
            )}
          </div>
          {N > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={L === "GR" ? "Προηγούμενη φωτογραφία" : "Previous photo"}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-border/60 bg-background/80 p-3 text-foreground backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={L === "GR" ? "Επόμενη φωτογραφία" : "Next photo"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-border/60 bg-background/80 p-3 text-foreground backdrop-blur-sm transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-foreground/80 backdrop-blur-sm">
                {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
              </span>
            </>
          )}
        </div>

        {/* Text + thumbnails */}
        <div className="flex flex-col gap-8 p-6 md:p-10">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex min-h-11 items-center gap-2 self-start font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none" />
              {partnerName}
            </button>
          )}
          <div>
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
              TOREO × {partnerName}
            </div>
            <h3 className="font-display text-2xl font-bold leading-tight tracking-tight md:text-3xl">
              {project.title[L]}
            </h3>
          </div>
          <p className="text-base leading-relaxed text-foreground/75">{project.description[L]}</p>
          <div>
            <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              {L === "GR" ? "Τι κατασκεύασε η TOREO" : "What TOREO made"}
            </h4>
            <p className="leading-relaxed text-foreground/85">{project.work[L]}</p>
          </div>
          {N > 1 && (
            <ul className="grid grid-cols-5 gap-2">
              {project.photos.map((ph, k) => (
                <li key={ph.src}>
                  <button
                    type="button"
                    onClick={() => setI(k)}
                    aria-label={ph.alt[L]}
                    aria-current={k === i}
                    className={`block min-h-11 min-w-11 aspect-[3/4] w-full overflow-hidden rounded-md border transition-all duration-300 ${
                      k === i ? "border-primary opacity-100" : "border-border/40 opacity-50 hover:opacity-90"
                    }`}
                  >
                    <img {...photoProps(ph.src, "20vw")} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-none border-0 bg-background p-4 pt-16 md:p-12" onKeyDown={(e) => { if (e.key === "ArrowRight") { e.stopPropagation(); go(1); } if (e.key === "ArrowLeft") { e.stopPropagation(); go(-1); } }}>
          <DialogTitle className="sr-only">{project.title[L]}</DialogTitle>
          <DialogDescription className="sr-only">{photo?.alt[L]}</DialogDescription>
          {photo && <img {...photoProps(photo.src)} alt={photo.alt[L]} className="h-full min-h-0 w-full object-contain" />}
          {N > 1 && <>
            <button type="button" onClick={() => go(-1)} aria-label={L === "GR" ? "Προηγούμενη φωτογραφία" : "Previous photo"} className="absolute left-3 top-1/2 grid size-11 place-items-center rounded-full bg-background/80"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label={L === "GR" ? "Επόμενη φωτογραφία" : "Next photo"} className="absolute right-3 top-1/2 grid size-11 place-items-center rounded-full bg-background/80"><ChevronRight className="size-5" /></button>
          </>}
        </DialogContent>
      </Dialog>
    </article>
  );
}
