"use client";

// Vue client de la page projet : le contenu FR/EN est résolu ici via
// useLang() — la coquille serveur (app/projets/[slug]/page.tsx) ne gère que
// les params statiques, la metadata et le 404.

import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { TerminalWindow } from "@/components/terminal-window";
import { DICTIONARIES } from "@/lib/dictionaries";
import { useLang } from "@/lib/i18n";
import { getProject, PROJECTS } from "@/lib/projects";
import { VTLink } from "@/lib/view-transition";

const linkButtonClass =
  "group inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 font-mono text-sm text-emerald-600 transition-colors hover:bg-emerald-500/20 dark:text-emerald-400";
const linkArrowClass = "nudge nudge-ur";

export function ProjectView({ slug }: { slug: string }) {
  const { lang } = useLang();
  const t = DICTIONARIES[lang];

  // Le 404 est géré côté serveur — ici le slug est toujours valide.
  const project = getProject(slug);
  if (!project) return null;
  const content = project.content[lang];

  const index = PROJECTS.indexOf(project);
  const prev = PROJECTS[index - 1];
  const next = PROJECTS[index + 1];

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pt-28 pb-16">
      <VTLink
        href="/#projets"
        scroll={false}
        className="group inline-flex items-center gap-2 font-mono text-xs text-foreground/50 transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} className="nudge nudge-l" />
        {t.project.back}
      </VTLink>

      {/* En-tête */}
      <header className="mt-8">
        <p className="font-mono text-sm text-emerald-500">{`~/projets/${project.slug}`}</p>
        <h1 className="mt-3 font-mono text-3xl font-semibold tracking-tight sm:text-4xl">
          {project.name}
          <span className="text-emerald-500 motion-safe:animate-blink">_</span>
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-foreground/60">
          {content.tagline}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-foreground/50">
          <span>{project.year}</span>
          <span aria-hidden="true">·</span>
          <span>{content.type}</span>
          <span aria-hidden="true">·</span>
          <span>{content.role}</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-500/90">{content.status}</span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-foreground/15 px-2.5 py-0.5 font-mono text-xs text-foreground/60"
            >
              {tech}
            </li>
          ))}
        </ul>
      </header>

      {/* Vignette — morph depuis la carte de la grille (view-transition-name
          partagé, cf. globals.css). */}
      <div className="relative mt-8 aspect-[21/9] overflow-hidden rounded-2xl border border-foreground/10">
        <Image
          src={project.thumbnail}
          alt={content.thumbnailAlt}
          fill
          priority
          sizes="(min-width: 768px) 48rem, 100vw"
          style={{ viewTransitionName: `thumb-${project.slug}` }}
          className="object-cover"
        />
      </div>

      {/* Chiffres clés */}
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {content.metrics.map((metric) => (
          <li
            key={metric.label}
            className="rounded-xl border border-foreground/10 bg-foreground/[0.02] px-4 py-3"
          >
            <p className="font-mono text-lg font-semibold text-emerald-500">
              {metric.value}
            </p>
            <p className="mt-0.5 text-xs text-foreground/55">{metric.label}</p>
          </li>
        ))}
      </ul>

      {/* Présentation */}
      <section className="mt-10">
        {content.summary.map((paragraph) => (
          <p
            key={paragraph.slice(0, 32)}
            className="mt-4 leading-7 text-foreground/75 first:mt-0"
          >
            {paragraph}
          </p>
        ))}
      </section>

      {/* Faits marquants, même format que le journal de la section Parcours */}
      <TerminalWindow
        title={`~/projets/${project.slug} — tail -f build.log`}
        className="mt-10"
      >
        <ul>
          {content.highlights.map((highlight) => (
            <li
              key={highlight.tag}
              className="group/log flex gap-3 border-b border-foreground/5 px-4 py-3 transition-colors duration-200 last:border-0 hover:bg-foreground/4 sm:px-5"
            >
              <span className="shrink-0 pt-0.5 font-mono text-xs text-emerald-500/80 transition-colors duration-200 group-hover/log:text-emerald-500">
                [{highlight.tag}]
              </span>
              <p className="text-sm leading-6 text-foreground/80">
                {highlight.text}
              </p>
            </li>
          ))}
        </ul>
      </TerminalWindow>

      {/* Liens */}
      <div className="mt-8 flex flex-wrap gap-3">
        {project.links.github && (
          <a
            href={project.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className={linkButtonClass}
          >
            ❯ {t.project.source}
            <ArrowUpRight size={14} className={linkArrowClass} />
          </a>
        )}
        {project.links.demo && (
          <a
            href={project.links.demo}
            target="_blank"
            rel="noopener noreferrer"
            className={linkButtonClass}
          >
            ❯ {t.project.demo}
            <ArrowUpRight size={14} className={linkArrowClass} />
          </a>
        )}
      </div>

      {/* Navigation entre projets */}
      <nav
        aria-label={t.project.otherProjects}
        className="mt-14 flex items-center justify-between gap-4 border-t border-foreground/10 pt-6 font-mono text-sm"
      >
        {prev ? (
          <VTLink
            href={`/projets/${prev.slug}`}
            className="group text-foreground/60 transition-colors hover:text-foreground"
          >
            <span className="nudge nudge-l">←</span> {prev.name}
          </VTLink>
        ) : (
          <span />
        )}
        {next ? (
          <VTLink
            href={`/projets/${next.slug}`}
            className="group text-foreground/60 transition-colors hover:text-foreground"
          >
            {next.name} <span className="nudge nudge-r">→</span>
          </VTLink>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
