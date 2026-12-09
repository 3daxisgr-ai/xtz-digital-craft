import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useI18n, type Lang } from "./i18n";
import toreoLogo from "@/assets/toreo-logo.png.asset.json";
import { Button } from "@/components/ui/button";

const links: { to: string; hash?: string; k: string }[] = [
  { to: "/", k: "nav.intro" },
  { to: "/", hash: "capabilities", k: "nav.capabilities" },
  { to: "/equipment", k: "nav.equipment" },
  { to: "/portfolio", k: "nav.portfolio" },
  { to: "/forum", k: "nav.forum" },
  { to: "/faq", k: "nav.faq" },
  { to: "/company", k: "nav.company" },
];

export function Navigation() {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 50);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    let animations: Animation[] = [];
    const reveal = () => {
      if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const groups: [string, number, number][] = [
        [".nav-brand", 0, 600],
        [".nav-item", 150, 500],
        [".nav-lang", 700, 500],
        [".nav-cta", 850, 500],
        [".nav-burger", 700, 500],
      ];
      groups.forEach(([selector, delay, duration]) => {
        root.current?.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
          animations.push(el.animate(
            [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
            { duration, delay: delay + (selector === ".nav-item" ? i * 60 : 0), easing: "cubic-bezier(.16,1,.3,1)", fill: "both" },
          ));
        });
      });
    };
    if (window.location.pathname !== "/") reveal();
    else window.addEventListener("intro:ready", reveal, { once: true });
    return () => {
      window.removeEventListener("intro:ready", reveal);
      animations.forEach((a) => a.cancel());
    };
  }, []);

  const toggle = (l: Lang) => () => setLang(l);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        ref={root}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled || menuOpen ? "glass-panel py-3" : "py-4 md:py-6 bg-transparent"
        }`}
      >
          <div className="pt-[env(safe-area-inset-top)]">
          <nav className="mx-auto flex max-w-[1600px] items-center justify-between px-4 sm:px-6 md:px-12 gap-3 sm:gap-6">
          <Link
            to="/"
            onClick={closeMenu}
            className="nav-brand flex items-center gap-3 group shrink-0"
          >
            <span className="relative inline-block h-12 w-28 sm:h-12 sm:w-28 md:h-9 md:w-20">
              <span className="absolute inset-0 bg-primary blur-lg opacity-50 group-hover:opacity-90 transition-opacity" />
              <img
                src={toreoLogo.url}
                alt="TOREO logo"
                className="relative h-full w-full object-contain"
                width={612}
                height={408}
              />
            </span>
          </Link>

          <ul className="hidden lg:flex items-center gap-8 font-mono text-[14px] uppercase tracking-widest">
            {links.map((l) => (
              <li key={l.k} className="nav-item">
                <Link
                  to={l.to}
                  hash={l.hash}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  activeProps={{ className: "text-primary" }}
                  activeOptions={{ exact: l.to === "/" && !l.hash }}
                >
                  {t(l.k)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="nav-lang flex items-center font-mono text-xs border border-border/60">
              <Button variant="ghost"
                onClick={toggle("GR")}
                className={`h-11 min-w-11 rounded-none px-2 transition ${lang === "GR" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                aria-label="GR — Greek"
              >GR</Button>
              <span className="text-muted-foreground/40">|</span>
              <Button variant="ghost"
                onClick={toggle("EN")}
                className={`h-11 min-w-11 rounded-none px-2 transition ${lang === "EN" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                aria-label="EN — English"
              >EN</Button>
            </div>
            <Link
              to="/start"
              className="nav-cta hidden sm:inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest border border-primary/40 px-4 py-2 hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {t("nav.cta")}
            </Link>
            <Button variant="ghost"
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="nav-burger lg:hidden inline-flex h-11 w-11 rounded-none items-center justify-center border border-border/60 text-foreground hover:text-primary hover:border-primary/60 transition-colors"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </nav>
          </div>
      </header>

      {/* Mobile fullscreen menu */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-300 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,17,0.98) 0%, rgba(13,18,32,0.98) 100%)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="flex h-[100dvh] w-full flex-col overflow-y-auto overscroll-contain pt-[calc(6rem+env(safe-area-inset-top))] pb-[calc(2.5rem+env(safe-area-inset-bottom))] px-6 sm:px-10">
          <ul className="flex flex-col gap-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
            {links.map((l, i) => (
              <li
                key={l.k}
                className={`transition-all duration-500 ${
                  menuOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
                }`}
                style={{ transitionDelay: menuOpen ? `${80 + i * 50}ms` : "0ms" }}
              >
                <Link
                  to={l.to}
                  hash={l.hash}
                  onClick={closeMenu}
                  className="block py-4 border-b border-border/30 text-foreground hover:text-primary transition-colors"
                  activeProps={{ className: "text-primary" }}
                  activeOptions={{ exact: l.to === "/" && !l.hash }}
                >
                  {t(l.k)}
                </Link>
              </li>
            ))}
          </ul>

          {/* Services sub-menu */}
          <div className="mt-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.4em] text-primary/80 mb-3">
              {lang === "GR" ? "Υπηρεσίες" : "Services"}
            </div>
            <ul className="flex flex-col gap-1 font-display text-lg">
              {(lang === "GR"
                ? [
                    { to: "/gr/rapid-prototyping" as const, label: "Rapid Prototyping" },
                    { to: "/gr/custom-metal-parts" as const, label: "Custom Μεταλλικά" },
                  ]
                : [
                    { to: "/rapid-prototyping" as const, label: "Rapid Prototyping" },
                    { to: "/custom-metal-parts" as const, label: "Custom Metal Parts" },
                  ]
              ).map((s) => (
                <li key={s.to}>
                  <Link
                    to={s.to}
                    onClick={closeMenu}
                    className="block py-3 border-b border-border/30 text-foreground hover:text-primary transition-colors"
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to="/start"
            onClick={closeMenu}
            className={`mt-10 inline-flex items-center justify-center w-full font-mono text-xs uppercase tracking-[0.3em] border border-primary px-6 py-4 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-colors ${
              menuOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
            }`}
            style={{ transition: "all .5s ease", transitionDelay: menuOpen ? "420ms" : "0ms" }}
          >
            {t("nav.cta")}
          </Link>
        </div>
      </div>
    </>
  );
}
