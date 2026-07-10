"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ChevronDown } from "lucide-react";
import { useRef } from "react";
import { PRELOADER_REVEAL_EVENT } from "@/components/preloader/preloader";
import { DICTIONARIES } from "@/lib/dictionaries";
import { useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP);

function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span className="block">
      {words.map((word, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: clé stable entre langues — les nœuds gardent leurs styles d'animation GSAP au switch FR/EN
          key={i}
          className="inline-block whitespace-pre"
          data-word
        >
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const t = DICTIONARIES[lang];

  useGSAP(
    (_, contextSafe) => {
      if (
        !contextSafe ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      // Résolus maintenant : l'événement du preloader se déclenche depuis
      // SON contexte GSAP, où ces sélecteurs ne matcheraient rien.
      const words = gsap.utils.toArray<HTMLElement>("[data-word]");
      const sub = gsap.utils.toArray<HTMLElement>("[data-hero-sub]");
      const details = gsap.utils.toArray<HTMLElement>("[data-hero-detail]");
      const scroll = gsap.utils.toArray<HTMLElement>("[data-hero-scroll]");

      gsap.set([...words, ...sub, ...details, ...scroll], {
        autoAlpha: 0,
        y: 28,
      });

      // Oscillation infinie du chevron « scroll to execute ».
      gsap.to("[data-hero-chevron]", {
        y: 7,
        duration: 0.8,
        ease: "power1.inOut",
        yoyo: true,
        repeat: -1,
      });

      const play = contextSafe(() => {
        gsap
          .timeline()
          .to(words, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
          })
          .to(
            sub,
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
            "-=0.4",
          )
          .to(
            details,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.5,
              ease: "power3.out",
              stagger: 0.1,
            },
            "-=0.35",
          )
          .to(
            scroll,
            { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" },
            "-=0.3",
          );
      });

      // Le hero attend que le rideau du preloader se lève. S'il n'est plus
      // là (déjà parti), on joue immédiatement.
      if (document.querySelector("[data-preloader]")) {
        window.addEventListener(PRELOADER_REVEAL_EVENT, play, { once: true });
        return () => window.removeEventListener(PRELOADER_REVEAL_EVENT, play);
      }
      play();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-svh flex-col items-center justify-center px-6 pt-24 pb-20 lg:h-svh lg:overflow-hidden lg:pt-16 lg:pb-0"
    >
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
          {t.hero.titleLines.map((line, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: clé stable entre langues — les nœuds gardent leurs styles d'animation GSAP au switch FR/EN
            <Words key={i} text={line} />
          ))}
        </h1>
        <p
          data-hero-sub
          className="mt-6 max-w-xl text-base leading-7 text-foreground/60 sm:text-lg sm:leading-8"
        >
          {t.hero.sub}
        </p>
        {/* TODO : ajuster ces lignes (stack, statut) à ta réalité. */}
        <ul className="mt-7 flex flex-col gap-2 font-mono text-[13px] text-foreground/60 sm:text-sm">
          {t.hero.details.map((detail, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: clé stable entre langues — les nœuds gardent leurs styles d'animation GSAP au switch FR/EN
            <li key={i} data-hero-detail>
              <span className="mr-2 text-emerald-500">❯</span>
              {detail}
            </li>
          ))}
          <li data-hero-detail>
            <span className="mr-2 text-emerald-500">❯</span>
            {t.hero.status}
            <span
              aria-hidden="true"
              className="ml-1 text-emerald-500/70 motion-safe:animate-blink"
            >
              ▍
            </span>
          </li>
        </ul>
      </div>

      <div
        data-hero-scroll
        className="absolute bottom-10 flex flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-foreground/40">
          {t.hero.scroll}
        </span>
        <span data-hero-chevron className="text-foreground/50">
          <ChevronDown size={18} />
        </span>
      </div>
    </section>
  );
}
