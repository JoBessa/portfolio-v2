"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { PRELOADER_REVEAL_EVENT } from "@/components/preloader/preloader";
import {
  FULLPAGE_GOTO_EVENT,
  SECTION_ENTER_EVENT,
  SECTION_IDS,
  SECTION_SETTLED_EVENT,
  type SectionEventDetail,
  type SectionId,
} from "@/lib/fullpage";

gsap.registerPlugin(useGSAP, Observer, ScrollTrigger);

const SLIDE_DURATION = 0.9;
// Au-delà de cette largeur : scroll fullpage verrouillé (desktop). En deçà
// (mobile + tablette) : scroll natif, les sections s'empilent et défilent
// normalement — sinon le contenu déborde de la fenêtre sur petit écran.
const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Navigation verticale.
 *
 * Desktop (≥ lg) : la page est verrouillée à 100svh, GSAP Observer intercepte
 * molette / trackpad / drag tactile et tweene le conteneur d'exactement une
 * section à la fois.
 *
 * Mobile / tablette : scroll natif. Les événements d'entrée de section (qui
 * déclenchent les animations des sections) sont émis par des ScrollTrigger au
 * fur et à mesure que chaque section entre dans le viewport.
 */
export function Fullpage({ children }: { children: React.ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const animatingRef = useRef(false);

  useGSAP(
    (_, contextSafe) => {
      const track = trackRef.current;
      const wrapper = wrapperRef.current;
      if (!track || !wrapper || !contextSafe) return;

      const count = SECTION_IDS.length;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const emit = (name: string, index: number) =>
        window.dispatchEvent(
          new CustomEvent<SectionEventDetail>(name, {
            detail: { index, id: SECTION_IDS[index] },
          }),
        );

      // gsap.matchMedia gère le montage/démontage à chaque changement de
      // breakpoint et révoque proprement animations et listeners créés dans
      // son scope (transform du track compris).
      const mm = gsap.matchMedia();

      // ---- Desktop : scroll fullpage verrouillé -------------------------
      mm.add(DESKTOP_QUERY, () => {
        // Si le navigateur a scrollé le wrapper vers une ancre (#hash), on
        // annule : c'est le transform GSAP qui positionne, pas le scroll.
        wrapper.scrollTop = 0;

        // Arrivée avec un hash (ex. retour d'une page projet via /#projets) :
        // on démarre directement sur la bonne slide. Le routeur peut empiler
        // les hash ("#parcours#projets") — on prend le dernier segment valide.
        const hashTarget = window.location.hash
          .split("#")
          .filter((segment): segment is SectionId =>
            SECTION_IDS.includes(segment as SectionId),
          )
          .pop();
        const initial = hashTarget ? SECTION_IDS.indexOf(hashTarget) : 0;
        indexRef.current = initial;
        if (initial > 0) {
          gsap.set(track, { yPercent: (-initial * 100) / count });
        }
        // Différé d'un tick : les listeners d'effets passifs (navbar) ne sont
        // pas encore enregistrés pendant ce layout effect.
        gsap.delayedCall(0, () => {
          if (initial > 0) emit(SECTION_ENTER_EVENT, initial);
          emit(SECTION_SETTLED_EVENT, initial);
        });

        const go = contextSafe((to: number) => {
          const target = gsap.utils.clamp(0, count - 1, to);
          if (animatingRef.current || target === indexRef.current) return;
          animatingRef.current = true;
          indexRef.current = target;
          emit(SECTION_ENTER_EVENT, target);
          gsap.to(track, {
            // Le track fait `count` × 100svh de haut : une section = 100/count %.
            yPercent: (-target * 100) / count,
            duration: reduced ? 0 : SLIDE_DURATION,
            ease: "power3.out",
            onComplete: () => {
              animatingRef.current = false;
              emit(SECTION_SETTLED_EVENT, target);
            },
          });
        });

        // Les gestes ne sont interceptés qu'une fois le preloader parti.
        let observer: ReturnType<typeof Observer.create> | null = null;
        const enable = () => {
          observer = Observer.create({
            type: "wheel,touch,pointer",
            wheelSpeed: -1,
            tolerance: 10,
            preventDefault: true,
            // Laisser les champs du formulaire et les liens tranquilles.
            ignore: "input,textarea,select,button,a,label",
            onDown: () => go(indexRef.current - 1),
            onUp: () => go(indexRef.current + 1),
          });
        };
        if (document.querySelector("[data-preloader]")) {
          window.addEventListener(PRELOADER_REVEAL_EVENT, enable, {
            once: true,
          });
        } else {
          enable();
        }

        const onKey = (event: KeyboardEvent) => {
          const target = event.target as HTMLElement | null;
          if (target?.closest("input,textarea,select")) return;
          if (event.key === "ArrowDown" || event.key === "PageDown") {
            event.preventDefault();
            go(indexRef.current + 1);
          } else if (event.key === "ArrowUp" || event.key === "PageUp") {
            event.preventDefault();
            go(indexRef.current - 1);
          }
        };
        window.addEventListener("keydown", onKey);

        const onGoto = (event: Event) => {
          const { id } = (event as CustomEvent<{ id: SectionId }>).detail;
          go(SECTION_IDS.indexOf(id));
        };
        window.addEventListener(FULLPAGE_GOTO_EVENT, onGoto);

        return () => {
          observer?.kill();
          window.removeEventListener(PRELOADER_REVEAL_EVENT, enable);
          window.removeEventListener("keydown", onKey);
          window.removeEventListener(FULLPAGE_GOTO_EVENT, onGoto);
        };
      });

      // ---- Mobile / tablette : scroll natif + reveals au scroll ---------
      mm.add(`(max-width: 1023.98px)`, () => {
        // Onglet actif de la navbar : la section la plus proche du haut.
        SECTION_IDS.forEach((id, index) => {
          ScrollTrigger.create({
            trigger: `#${id}`,
            start: "top 60%",
            end: "bottom 40%",
            // Rejoue l'entrée à chaque passage (les sections se rejouent bien).
            onEnter: () => {
              emit(SECTION_ENTER_EVENT, index);
              emit(SECTION_SETTLED_EVENT, index);
            },
            onEnterBack: () => emit(SECTION_SETTLED_EVENT, index),
          });
        });
        // matchMedia révoque les ScrollTrigger de ce scope au changement de
        // breakpoint via son propre cleanup GSAP.
      });

      return () => mm.revert();
    },
    { scope: wrapperRef },
  );

  return (
    // Desktop : hauteur verrouillée + overflow masqué (le track est translaté).
    // Mobile : flux normal, la page défile nativement.
    <div ref={wrapperRef} className="lg:h-svh lg:overflow-hidden">
      <div ref={trackRef} className="lg:will-change-transform">
        {children}
      </div>
    </div>
  );
}
