import { useState } from "react";
import { useI18n } from "./i18n";
import { CLIENTS, type Client } from "./clients";
import { PartnerDialog } from "./PartnerDialog";
import { PartnerMarquee } from "./PartnerMarquee";

// Confirmed joint work only (see clients.ts) — never add claims that are not on record.
const PROOF: { GR: string; EN: string; partner: string }[] = [
  { partner: "METLEN", GR: "Γαλβανιζέ γωνίες για τη στήριξη φωτοβολταϊκών πάνελ", EN: "Galvanized angle brackets for mounting solar panels" },
  { partner: "HOTEMEDIA", GR: "Μεταλλικός σκελετός για τις βάσεις τηλεοράσεων του Cosmos", EN: "Metal frames for the TV stands at the Cosmos shopping center" },
  { partner: "SARIDIS", GR: "Σχεδιασμός και 3D εκτύπωση εξαρτημάτων για ψυκτικές μονάδες", EN: "Design and 3D printing of components for refrigeration units" },
  { partner: "KART VOLAN", GR: "Πάνω από 50 εξατομικευμένα Nassau Panels (μπροστινές πινακίδες αριθμού) για καρτ", EN: "More than 50 custom Nassau Panels (front number plates) for karts" },
  { partner: "THE CUTMAN", GR: "Σχεδιασμός και κατασκευή τριών εξατομικευμένων μεταλλικών ραφιών", EN: "Design and fabrication of three custom metal shelves" },
  { partner: "INTELLIGENT ENTERTAINMENT", GR: "Μεταλλικές κατασκευές για το Escape Arcade και το Bird Cage", EN: "Metal fabrication for the Escape Arcade and the Bird Cage" },
];

export function Collaborations() {
  const { lang } = useI18n();
  const L = lang === "GR" ? "GR" : "EN";
  const [active, setActiveRaw] = useState<Client | null>(null);
  const setActive = (c: Client | null) => setActiveRaw(c);
  const openPartner = (c: Client) => setActiveRaw(c);

  return (
    <section
      id="collaborations"
      aria-labelledby="collab-title"
      className="relative w-full overflow-hidden py-24 md:py-36"
    >
      {/* Ambient cool-blue glow, cheap radial gradients only */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_75%_40%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: headline */}
          <header className="lg:col-span-6">
            <div className="mb-6 flex items-center gap-4">
              <span className="h-px w-10 bg-primary" />
              <span className="font-mono text-[11px] uppercase tracking-[0.5em] text-primary">
                {L === "GR" ? "Συνεργάτες" : "Partners"}
              </span>
            </div>
            <h2 id="collab-title" className="font-display font-bold leading-[0.95] tracking-tighter text-[clamp(2.2rem,4.6vw,4.2rem)]">
              {L === "GR" ? (
                <>Όταν η ακρίβεια είναι ανάγκη, η TOREO είναι <span className="text-primary">μονόδρομος</span>.</>
              ) : (
                <>When precision is a must, TOREO is <span className="text-primary">the only way</span>.</>
              )}
            </h2>
          </header>

          {/* Right: what we have actually built together */}
          <div className="lg:col-span-6">
            <p className="mb-8 max-w-xl text-base md:text-lg font-light leading-relaxed text-foreground/70">
              {L === "GR"
                ? "Από τη στήριξη φωτοβολταϊκών μέχρι εμπορικά κέντρα και ψυκτικές μονάδες, τα εξαρτήματα της TOREO δουλεύουν καθημερινά εκεί όπου μετρούν η αντοχή, η ακρίβεια και η συνέπεια στην παράδοση."
                : "From solar panel mounting to shopping centers and refrigeration units, TOREO parts work every day where strength, precision and on-time delivery matter."}
            </p>
            <ol className="divide-y divide-border/40 border-y border-border/40">
              {PROOF.map((x, i) => (
                <li key={x.partner} className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                  <span className="font-mono text-[11px] tracking-[0.3em] text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-sm md:text-base text-foreground/85">{x[L]}</span>
                  <span className="col-start-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground sm:col-start-auto">{x.partner}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Partner strip — continuous; first tap stops it, the next tap opens the partner */}
        <div className="mt-16 md:mt-24 border-t border-border/40 pt-8">
          <PartnerMarquee clients={CLIENTS} L={L} onPartner={openPartner} />
        </div>
      </div>

      <PartnerDialog key={active?.id ?? "closed"} active={active} L={L} onClose={() => setActive(null)} />
    </section>
  );
}
