"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { SectionHeading } from "@/components/section-heading";
import { SpotlightCard } from "@/components/spotlight-card";
import { DICTIONARIES } from "@/lib/dictionaries";
import { onSectionEnter } from "@/lib/fullpage";
import { useLang } from "@/lib/i18n";
import { PROJECTS, type Project } from "@/lib/projects";
import { useViewTransitionRouter, VTLink } from "@/lib/view-transition";

gsap.registerPlugin(useGSAP);

function ProjectCard({ project }: { project: Project }) {
  const { lang } = useLang();
  const navigate = useViewTransitionRouter();
  const content = project.content[lang];
  const href = `/projets/${project.slug}`;

  return (
    // Toute la carte est cliquable (raccourci souris). Comme c'est un <div>
    // — et non un <a> — l'Observer fullpage ne l'ignore pas : la molette
    // continue de faire défiler les sections en survolant la carte.
    <SpotlightCard
      className="h-full cursor-pointer"
      onClick={() => navigate(href)}
    >
      <div
        className={`flex h-full flex-col ${project.wide ? "md:flex-row-reverse" : ""}`}
      >
        {/* Vignette. Mobile : bandeau en haut de carte (scroll natif, plus de
            contrainte 100svh). Desktop : cartes larges → image verticale sur
            le côté ; cartes simples → bandeau haut. */}
        <div
          className={`relative overflow-hidden ${
            project.wide
              ? "h-40 border-b border-foreground/10 sm:h-52 md:h-auto md:w-[42%] md:shrink-0 md:border-b-0 md:border-l"
              : "h-40 border-b border-foreground/10 sm:h-48 md:h-[clamp(5rem,14vh,9rem)] md:shrink-0 lg:h-[clamp(2.5rem,7vh,4rem)]"
          }`}
        >
          <Image
            src={project.thumbnail}
            alt={content.thumbnailAlt}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            // Morph partagé avec l'en-tête de la page projet (cf. globals.css).
            style={{ viewTransitionName: `thumb-${project.slug}` }}
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
          />
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5 lg:px-5 lg:py-3">
          {/* Le titre reste un vrai lien : accès clavier, prefetch et
              crawlabilité SEO. stopPropagation pour ne pas déclencher aussi
              le onClick de la carte (double navigation). VTLink applique la
              même transition animée que le clic sur la carte. */}
          <VTLink
            href={href}
            onClick={(e) => e.stopPropagation()}
            className="group/link flex items-start justify-between gap-4"
          >
            <h3 className="font-mono font-medium underline-offset-4 group-hover/link:underline">
              {project.name}
              <span className="text-emerald-500 motion-safe:group-hover:animate-blink">
                _
              </span>
            </h3>
            <ArrowUpRight
              size={18}
              className="nudge nudge-ur shrink-0 text-foreground/30 transition-colors duration-200 group-hover:text-emerald-500"
            />
          </VTLink>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-foreground/45 lg:mt-1">
            <span>{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{content.type}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-500/90">{content.status}</span>
          </p>
          <p className="mt-2.5 max-w-md text-sm leading-6 text-foreground/65 md:line-clamp-2 lg:mt-1.5 lg:text-[13px] lg:leading-5">
            {content.tagline}
          </p>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-3 sm:pt-4 lg:pt-2">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full border border-foreground/15 px-2.5 py-0.5 font-mono text-xs text-foreground/60"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SpotlightCard>
  );
}

export function Lab() {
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
      const cards = gsap.utils.toArray<HTMLElement>("[data-project]");
      gsap.set(heading, { autoAlpha: 0, y: 24 });
      gsap.set(cards, { autoAlpha: 0, y: 36 });

      const play = contextSafe(() => {
        gsap
          .timeline({ delay: 0.15 })
          .to(heading, {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            ease: "power3.out",
          })
          .to(
            cards,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.1,
            },
            "-=0.25",
          );
      });

      return onSectionEnter("projets", play);
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="projets"
      ref={sectionRef}
      className="flex min-h-svh scroll-mt-16 flex-col justify-start px-6 pt-24 pb-20 lg:h-svh lg:justify-center lg:overflow-hidden lg:pt-16 lg:pb-0"
    >
      <div className="mx-auto w-full max-w-5xl">
        <div data-section-heading>
          <SectionHeading title={t.projects.title} />
        </div>

        <div className="mt-[clamp(0.5rem,1.75vh,1.25rem)] grid gap-3 md:grid-cols-3 md:gap-4 lg:gap-2.5">
          {PROJECTS.map((project) => (
            <div
              key={project.slug}
              data-project
              className={project.wide ? "md:col-span-2" : ""}
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
