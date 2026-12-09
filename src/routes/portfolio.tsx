import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Navigation } from "@/components/xtz/Navigation";
import { Footer } from "@/components/xtz/Footer";
import { CLIENTS, type Client } from "@/components/xtz/clients";
import { LogoPlate } from "@/components/xtz/LogoPlate";
import { PartnerDialog } from "@/components/xtz/PartnerDialog";
import { useI18n } from "@/components/xtz/i18n";
import { photoProps } from "@/lib/photo";
import { matchesWorkFilter, partnerWork, workFilters, workSchema } from "@/lib/partner-work";

const EngineeringSection = lazy(() => import("@/components/portfolio/EngineeringSection"));
const title = "Έργα & συνεργάτες — TOREO | Κατασκευές στη Θεσσαλονίκη";
const description = "Πραγματικά έργα της TOREO για τους συνεργάτες μας: εξατομικευμένες μεταλλικές κατασκευές, κοπή laser, διαμόρφωση λαμαρίνας και 3D εκτύπωση.";
export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: "https://www.toreo.gr/portfolio" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title }, { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "https://www.toreo.gr/portfolio" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(workSchema()) }],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { lang } = useI18n();
  const L = lang === "GR" ? "GR" : "EN";
  const [filter, setFilter] = useState("");
  const [active, setActive] = useState<Client | null>(null);
  const [load3D, setLoad3D] = useState(false);
  const [visible3D, setVisible3D] = useState(false);
  const engineering = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = engineering.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      const visible = entry?.isIntersecting ?? false;
      setVisible3D(visible);
      if (visible) setLoad3D(true);
    }, { threshold: 0.01 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const work = partnerWork().filter((w) => matchesWorkFilter(w.client, filter));
  const cta = <Link to="/start" className="inline-flex min-h-11 items-center justify-center gap-3 border border-primary/50 bg-primary/10 px-5 py-4 font-mono text-xs tracking-widest text-primary transition-colors hover:bg-primary/20">Upload CAD &amp; request a quote <ArrowUpRight className="size-4 shrink-0" /></Link>;

  return <div className="min-h-dvh bg-background text-foreground">
    <Navigation />
    <div className="mx-auto max-w-[1600px] px-4 pb-20 pt-32 sm:px-6 md:px-12 md:pt-44">
      <header className="mb-12 border-b border-border/50 pb-12 md:mb-16 md:pb-16">
        <div className="mb-6 font-mono text-xs tracking-[0.35em] text-primary">PORTFOLIO</div>
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2.6rem,7vw,6.5rem)] font-bold leading-none tracking-tighter">{L === "GR" ? "Τα έργα μας" : "Our work"}</h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-xl">{L === "GR" ? "Δουλειές που κατασκευάσαμε για τους συνεργάτες μας." : "Work we have built for our partners."}</p>
          </div>
          {cta}
        </div>
      </header>
      <section aria-label={L === "GR" ? "Συνεργάτες" : "Partners"} className="mb-14">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CLIENTS.map((client) => <button key={client.id} type="button" aria-label={`${L === "GR" ? "Άνοιγμα συνεργάτη" : "Open partner"}: ${client.name}`} onClick={() => setActive(client)} className="group min-h-11 min-w-0 transition-opacity hover:opacity-80"><LogoPlate client={client} className="h-24 w-full md:h-28" /></button>)}
        </div>
      </section>
      <section aria-label={L === "GR" ? "Έργα συνεργατών" : "Partner work"}>
        <div role="group" aria-label={L === "GR" ? "Φίλτρα έργων" : "Work filters"} className="mb-8 flex flex-wrap gap-2">
          <button type="button" onClick={() => setFilter("")} aria-pressed={!filter} className={`min-h-11 rounded-full border px-4 py-2 text-sm ${!filter ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}>{L === "GR" ? "Όλα" : "All"}</button>
          {workFilters().map((label) => <button key={label.EN} type="button" aria-pressed={filter === label.EN} onClick={() => setFilter(label.EN)} className={`min-h-11 rounded-full border px-4 py-2 text-sm ${filter === label.EN ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>{label[L]}</button>)}
        </div>
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" data-testid="partner-work-grid">
          {work.map(({ id, client, project }) => {
            const cover = project?.photos[0];
            const src = cover?.src ?? client.image ?? client.logo;
            const contain = !cover && (client.imageFit === "contain" || !client.image);
            return <li key={id} id={`work-${id}`} className="min-w-0 scroll-mt-28">
              <button type="button" onClick={() => setActive(client)} aria-label={`${L === "GR" ? "Άνοιγμα έργου" : "Open work"}: ${client.name}${project ? ` — ${project.title[L]}` : ""}`} className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card text-left transition-colors hover:border-primary/60">
                <div className={`relative aspect-[4/3] w-full overflow-hidden ${contain ? "bg-white" : "bg-muted"}`}>
                  {src && <img {...photoProps(src, "(min-width: 1600px) 480px, (min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw")} alt={cover?.alt[L] ?? client.imageAlt?.[L] ?? client.name} loading="lazy" decoding="async" className={`h-full w-full ${contain ? "object-contain p-8" : "object-cover"}`} />}
                  {!cover && client.imageCredit && <span className={`absolute bottom-3 right-3 max-w-[90%] rounded bg-background/80 px-2 py-1 font-mono text-[10px] text-foreground/70`}>{client.imageCredit}</span>}
                </div>
                <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
                  <LogoPlate client={client} className="h-14 w-40 max-w-full self-start" />
                  <div className="font-mono text-[10px] uppercase tracking-widest text-primary">{client.category[L]}</div>
                  <h2 className="font-display text-2xl font-bold tracking-tight">{client.name}</h2>
                  {project && <p className="text-sm text-muted-foreground">{project.title[L]}</p>}
                  <p className="text-sm leading-relaxed text-foreground/80">{client.delivered[L]}</p>
                  <ul className="mt-auto flex flex-wrap gap-2 pt-2">{client.services.map((s) => <li key={s.EN} className="rounded-full border border-border px-3 py-1 text-xs leading-relaxed text-muted-foreground">{s[L]}</li>)}</ul>
                </div>
              </button>
            </li>;
          })}
        </ul>
      </section>
    </div>
    <section aria-labelledby="engineering-title" className="border-y border-border/50">
      <div className="mx-auto max-w-[1600px] px-4 py-12 md:px-12">
        <h2 id="engineering-title" className="font-display text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-tight">{L === "GR" ? "Τεχνικά έργα σε 3D" : "Engineering projects in 3D"}</h2>
      </div>
      <div ref={engineering} className="min-h-dvh" data-testid="engineering-deck">
        {load3D && <Suspense fallback={<div className="h-dvh animate-pulse bg-muted motion-reduce:animate-none" />}><EngineeringSection visible={visible3D} /></Suspense>}
      </div>
    </section>
    <section className="mx-auto flex max-w-[1600px] justify-center px-4 py-20 md:px-12">{cta}</section>
    <Footer />
    <PartnerDialog key={active?.id ?? "closed"} active={active} L={L} onClose={() => setActive(null)} />
  </div>;
}
