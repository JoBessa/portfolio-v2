"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { SectionHeading } from "@/components/section-heading";
import { TerminalWindow } from "@/components/terminal-window";
import { DICTIONARIES } from "@/lib/dictionaries";
import { onSectionEnter } from "@/lib/fullpage";
import { useLang } from "@/lib/i18n";

gsap.registerPlugin(useGSAP);

// TODO : compléter avec les vraies dates / entreprises.
// Partie neutre des postes — rôles et périodes localisés dans le
// dictionnaire (parcours.services), alignés par index.
const SERVICES = [
  { unit: "ethifinance.service", state: "running", current: true },
  { unit: "fullstack.service", state: "exited", current: false },
];

export function CoreSys() {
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

      const heading = gsap.utils.toArray<HTMLElement>("[data-section-heading]");
      const services = gsap.utils.toArray<HTMLElement>("[data-service]");
      const terminal = gsap.utils.toArray<HTMLElement>("[data-log-terminal]");
      const logs = gsap.utils.toArray<HTMLElement>("[data-log]");

      gsap.set([...heading, ...services], { autoAlpha: 0, y: 24 });
      gsap.set(terminal, { autoAlpha: 0, x: -40 });
      gsap.set(logs, { autoAlpha: 0, x: -24 });

      // Lancé pendant que la page glisse vers cette section.
      const play = contextSafe(() => {
        gsap
          .timeline({
            delay: 0.15,
            // GSAP pose un `translate: none` inline sur les éléments animés,
            // ce qui écraserait l'effet .hover-lift du terminal : on nettoie.
            onComplete: () => gsap.set(terminal, { clearProps: "translate" }),
          })
          .to(heading, {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            ease: "power3.out",
          })
          .to(
            services,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.15,
            },
            "-=0.25",
          )
          .to(
            terminal,
            { autoAlpha: 1, x: 0, duration: 0.6, ease: "power3.out" },
            "<0.1",
          )
          .to(
            logs,
            {
              autoAlpha: 1,
              x: 0,
              duration: 0.5,
              ease: "power3.out",
              stagger: 0.1,
            },
            "-=0.3",
          );
      });

      return onSectionEnter("parcours", play);
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="parcours"
      ref={sectionRef}
      className="flex min-h-svh scroll-mt-16 flex-col justify-start px-6 pt-24 pb-20 lg:h-svh lg:justify-center lg:overflow-hidden lg:pt-16 lg:pb-0"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div data-section-heading>
          <SectionHeading title={t.parcours.title} />
        </div>

        <div className="mt-[clamp(1.5rem,4vh,2.5rem)] grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
          {/* Postes en états de service */}
          <div className="flex flex-col justify-center gap-6 lg:gap-8">
            <p className="font-mono text-xs text-foreground/40">
              $ systemctl status --user
            </p>
            {SERVICES.map((service, i) => (
              <div key={service.unit} data-service>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                  <span
                    className={`size-2 rounded-full ${
                      service.current
                        ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                        : "bg-foreground/25"
                    }`}
                  />
                  <span className="text-foreground/60">{service.unit}</span>
                  <span
                    className={
                      service.current
                        ? "text-emerald-500"
                        : "text-foreground/40"
                    }
                  >
                    [{service.state}]
                  </span>
                </p>
                <h3 className="mt-2 pl-5 font-medium leading-snug">
                  {t.parcours.services[i].role}
                </h3>
                <p className="mt-1 pl-5 font-mono text-xs text-foreground/50">
                  {t.parcours.services[i].period}
                  {service.current && (
                    <span className="text-emerald-500">
                      {" "}
                      · {t.parcours.permanent}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>

          {/* Journal d'impact */}
          <TerminalWindow
            data-log-terminal
            title="~/core.sys — tail -f impact.log"
          >
            <ul>
              {t.parcours.logs.map((log) => (
                <li
                  key={log.tag}
                  data-log
                  className="group/log flex gap-3 border-b border-foreground/5 px-4 py-3 transition-colors duration-200 last:border-0 hover:bg-foreground/4 sm:px-5 sm:py-3.5"
                >
                  <span className="shrink-0 pt-0.5 font-mono text-xs text-emerald-500/80 transition-colors duration-200 group-hover/log:text-emerald-500">
                    [{log.tag}]
                  </span>
                  <p className="text-sm leading-6 text-foreground/80">
                    {log.text}
                  </p>
                </li>
              ))}
            </ul>
          </TerminalWindow>
        </div>
      </div>
    </section>
  );
}
