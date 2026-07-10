"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { DICTIONARIES, type Dictionary } from "@/lib/dictionaries";
import {
  gotoSection,
  SECTION_ENTER_EVENT,
  SECTION_SETTLED_EVENT,
  type SectionEventDetail,
  type SectionId,
} from "@/lib/fullpage";
import { LANGS, useLang } from "@/lib/i18n";
import { useIsDesktop } from "@/lib/use-is-desktop";

// `section` : slide ciblé par le scroller fullpage (et surligné quand actif).
// `label` : clé du libellé dans le dictionnaire (nav.links).
const LINKS: {
  href: string;
  label: keyof Dictionary["nav"]["links"];
  section: SectionId;
}[] = [
  { href: "/", label: "home", section: "home" },
  { href: "/#parcours", label: "parcours", section: "parcours" },
  { href: "/#projets", label: "projets", section: "projets" },
  { href: "/#contact", label: "stack", section: "contact" },
];

function Availability({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-foreground/60">
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
      </span>
      {text}
    </p>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center gap-1.5 font-mono text-xs">
      {LANGS.map((code, i) => (
        <Fragment key={code}>
          {i > 0 && (
            <span aria-hidden="true" className="text-foreground/25">
              /
            </span>
          )}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`uppercase tracking-widest transition-colors ${
              lang === code
                ? "text-emerald-500"
                : "text-foreground/45 hover:text-foreground"
            }`}
          >
            {code}
          </button>
        </Fragment>
      ))}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [settled, setSettled] = useState<SectionId>("home");
  // Desktop (≥ lg) : scroll fullpage piloté par événements. En deçà : scroll
  // natif, on défile vers l'ancre soi-même.
  const isDesktop = useIsDesktop();
  const { lang } = useLang();
  const t = DICTIONARIES[lang];

  // L'onglet actif se met à jour dès le DÉBUT du slide (ENTER) pour rester
  // réactif, et aussi à la fin (SETTLED) — utile au scroll-back mobile où
  // seul SETTLED est émis.
  useEffect(() => {
    const update = (event: Event) => {
      setSettled((event as CustomEvent<SectionEventDetail>).detail.id);
    };
    window.addEventListener(SECTION_ENTER_EVENT, update);
    window.addEventListener(SECTION_SETTLED_EVENT, update);
    return () => {
      window.removeEventListener(SECTION_ENTER_EVENT, update);
      window.removeEventListener(SECTION_SETTLED_EVENT, update);
    };
  }, []);

  // Hors home : « Projets » reste surligné sur les pages /projets/*.
  const active: SectionId | null = onHome
    ? settled
    : pathname.startsWith("/projets")
      ? "projets"
      : null;

  const navigate = (section: SectionId) => (event: React.MouseEvent) => {
    setOpen(false);
    if (!onHome) return; // Le Link navigue vers /#section (ancre lue à l'arrivée).
    event.preventDefault();
    if (isDesktop) {
      gotoSection(section); // Le scroller fullpage tweene vers la slide.
    } else {
      document
        .getElementById(section)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Desktop : le fullpage gère le positionnement, on désactive le scroll natif
  // de Next. Mobile : on laisse Next défiler vers l'ancre à l'arrivée sur /.
  const linkScroll = isDesktop ? false : undefined;

  return (
    <header
      // Point d'ancrage fixe pendant les transitions de page (cf. globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="fixed inset-x-0 top-0 z-40 border-b border-foreground/10 bg-background/70 backdrop-blur-md"
    >
      <nav
        aria-label={t.nav.main}
        className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6"
      >
        <Link
          href="/"
          scroll={linkScroll}
          onClick={navigate("home")}
          className="font-mono text-lg font-bold tracking-tight"
        >
          jb<span className="text-emerald-500">.</span>
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => {
            const isActive = active === link.section;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  scroll={linkScroll}
                  onClick={navigate(link.section)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative text-sm transition-colors after:absolute after:-bottom-1 after:left-0 after:h-px after:bg-foreground after:transition-all after:duration-200 hover:text-foreground hover:after:w-full ${
                    isActive
                      ? "text-foreground after:w-full"
                      : "text-foreground/70 after:w-0"
                  }`}
                >
                  {t.nav.links[link.label]}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Barre desktop épurée : langue + CTA. Le statut « à l'écoute »
            vit déjà dans le hero et le footer, inutile de le répéter ici. */}
        <div className="hidden items-center gap-5 lg:flex">
          <LangSwitch />
          <Link
            href="/#contact"
            scroll={linkScroll}
            onClick={navigate("contact")}
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80"
          >
            {t.nav.contact}
          </Link>
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <LangSwitch />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            className="-mr-2 p-2 text-foreground/80 transition-colors hover:text-foreground"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
            <span className="sr-only">
              {open ? t.nav.closeMenu : t.nav.openMenu}
            </span>
          </button>
        </div>
      </nav>

      {/* Menu mobile/tablette — accordéon animé (grid-rows 0fr→1fr) : s'ouvre et
          se ferme en douceur, sans dépendre d'une lib. `invisible` quand fermé
          le sort de l'ordre de tabulation. */}
      <div
        id="menu-mobile"
        className={`grid overflow-hidden transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          open
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-foreground/10 px-6 py-4">
            <ul className="flex flex-col gap-1">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    scroll={linkScroll}
                    onClick={navigate(link.section)}
                    className={`block cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-foreground/5 hover:text-foreground ${
                      active === link.section
                        ? "text-foreground"
                        : "text-foreground/80"
                    }`}
                  >
                    {t.nav.links[link.label]}
                  </Link>
                </li>
              ))}
            </ul>
            {/* Empilé sur mobile : la ligne « à l'écoute » et le CTA tiennent
                chacun sur leur ligne (sinon le CTA wrappe sur petits écrans). */}
            <div className="mt-4 flex flex-col gap-3 border-t border-foreground/10 px-3 pt-4 pb-1">
              <Availability text={t.nav.availability} />
              <Link
                href="/#contact"
                scroll={linkScroll}
                onClick={navigate("contact")}
                className="block w-full rounded-full bg-foreground px-4 py-2.5 text-center text-sm font-medium text-background transition-opacity hover:opacity-80"
              >
                {t.nav.contact}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
