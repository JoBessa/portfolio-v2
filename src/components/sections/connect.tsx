"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { TerminalWindow } from "@/components/terminal-window";
import { DICTIONARIES } from "@/lib/dictionaries";
import { onSectionEnter } from "@/lib/fullpage";
import { useLang } from "@/lib/i18n";
import { toast } from "@/lib/toast";

gsap.registerPlugin(useGSAP);

// Clé publique Turnstile (NEXT_PUBLIC_TURNSTILE_SITE_KEY dans .env.local).
// Sans clé, le formulaire fonctionne sans vérification anti-bot.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      execution: "render" | "execute";
      callback: (token: string) => void;
      "error-callback": () => void;
    },
  ) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

// TODO : mettre tes vraies URLs.
const GITHUB_URL = "https://github.com/jbessa";
const LINKEDIN_URL = "https://www.linkedin.com/in/jonathan-bessa";

const STACK = [
  {
    file: "frontend.sh",
    lines: ["typescript", "next", "nuxt", "gsap"],
  },
  {
    file: "backend.sh",
    lines: ["php", "node", "postgresql", "mysql", "redis", "rust"],
  },
  {
    file: "devops.sh",
    lines: [
      "linux · debian",
      "docker · ci/cd",
      "nginx · reverse proxy",
      "cloudflare",
      "aws",
    ],
  },
];

function Terminal({ file, lines }: { file: string; lines: string[] }) {
  return (
    <TerminalWindow title={`~/stack/${file}`}>
      <ul className="flex flex-col px-4 py-2 font-mono text-[13px] leading-5 text-foreground/75">
        {lines.map((line) => (
          <li key={line}>
            <span className="mr-2 text-emerald-500">❯</span>
            {line}
          </li>
        ))}
      </ul>
    </TerminalWindow>
  );
}

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.05.78 2.13 0 1.54-.02 2.78-.02 3.16 0 .3.21.67.8.55A11.52 11.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-5"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

// Champs façon terminal : simple ligne de saisie soulignée.
const fieldClass =
  "w-full border-b border-foreground/15 bg-transparent py-1.5 font-mono text-sm outline-none transition-colors placeholder:text-foreground/25 focus:border-emerald-500/60";

export function Connect() {
  const sectionRef = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const t = DICTIONARIES[lang];
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  // Le widget est rendu une seule fois mais sert plusieurs envois : le
  // callback lit le resolver courant ici plutôt que de capturer le premier.
  const turnstileResolverRef = useRef<{
    resolve: (token: string) => void;
    reject: (err: Error) => void;
  } | null>(null);
  // "sent"/"error" sont notifiés par toast — l'état ne pilote que le bouton.
  const [sending, setSending] = useState(false);

  // Charge le script Turnstile uniquement si une clé est configurée.
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    if (document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) return;
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  useGSAP(
    (_, contextSafe) => {
      if (
        !contextSafe ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const heading = gsap.utils.toArray<HTMLElement>("[data-section-heading]");
      const cols = gsap.utils.toArray<HTMLElement>("[data-connect-col]");
      const footer = gsap.utils.toArray<HTMLElement>("[data-connect-footer]");
      gsap.set(heading, { autoAlpha: 0, y: 24 });
      gsap.set([...cols, ...footer], { autoAlpha: 0, y: 32 });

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
            cols,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.15,
            },
            "-=0.25",
          )
          .to(
            footer,
            { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" },
            "-=0.35",
          );
      });

      return onSectionEnter("contact", play);
    },
    { scope: sectionRef },
  );

  // Widget invisible : rendu au premier envoi, challenge exécuté à la demande.
  const getTurnstileToken = () =>
    new Promise<string>((resolve, reject) => {
      const turnstile = window.turnstile;
      const container = turnstileRef.current;
      if (!TURNSTILE_SITE_KEY || !turnstile || !container) {
        resolve("");
        return;
      }
      turnstileResolverRef.current = { resolve, reject };
      if (widgetIdRef.current === null) {
        widgetIdRef.current = turnstile.render(container, {
          sitekey: TURNSTILE_SITE_KEY,
          execution: "execute",
          callback: (token) => turnstileResolverRef.current?.resolve(token),
          "error-callback": () =>
            turnstileResolverRef.current?.reject(new Error("turnstile-error")),
        });
      } else {
        turnstile.reset(widgetIdRef.current);
      }
      turnstile.execute(widgetIdRef.current);
    });

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    try {
      const data = new FormData(form);
      const turnstileToken = await getTurnstileToken();
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          turnstileToken,
        }),
      });
      if (!res.ok) {
        const payload: { error?: string } = await res.json().catch(() => ({}));
        throw new Error(payload.error ?? `HTTP ${res.status}`);
      }
      toast({
        kind: "success",
        title: t.contact.successTitle,
        message: t.contact.successMessage,
      });
      form.reset();
    } catch (error) {
      toast({
        kind: "error",
        title: t.contact.errorTitle,
        message:
          error instanceof Error && error.message !== "turnstile-error"
            ? error.message
            : t.contact.errorMessage,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="flex min-h-svh scroll-mt-16 flex-col justify-start px-6 pt-24 pb-12 lg:h-svh lg:justify-center lg:overflow-hidden lg:pt-16 lg:pb-5"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center">
          <div data-section-heading>
            <SectionHeading title={t.contact.title} />
          </div>

          <div className="mt-[clamp(1.25rem,3.5vh,2rem)] grid gap-6 lg:grid-cols-2 lg:gap-12">
            {/* Stack en faux terminaux */}
            <div id="stack" data-connect-col className="flex flex-col">
              {/* Stack condensée : mobile, et desktop à faible hauteur */}
              <TerminalWindow
                title="~/stack"
                className="[@media(min-width:1024px)_and_(min-height:701px)]:hidden flex-1"
              >
                <ul className="flex flex-col gap-1 px-4 py-2.5 font-mono text-xs leading-5 text-foreground/75">
                  {STACK.map((term) => (
                    <li key={term.file}>
                      <span className="mr-2 text-emerald-500">❯</span>
                      <span className="text-foreground/50">
                        {term.file.replace(".sh", "")}:
                      </span>{" "}
                      {term.lines.join(" · ")}
                    </li>
                  ))}
                </ul>
              </TerminalWindow>
              {/* Desktop assez haut : un terminal par domaine, répartis sur
                  toute la hauteur pour s'aligner avec le formulaire. */}
              <div className="hidden flex-1 flex-col justify-between gap-2.5 [@media(min-width:1024px)_and_(min-height:701px)]:flex">
                {STACK.map((term) => (
                  <Terminal
                    key={term.file}
                    file={term.file}
                    lines={term.lines}
                  />
                ))}
              </div>
            </div>

            {/* Formulaire en terminal — le champ message s'étire pour que
                les deux colonnes fassent exactement la même hauteur. */}
            <TerminalWindow
              data-connect-col
              title="~/contact — ./message.sh"
              className="flex flex-col"
            >
              <form
                onSubmit={onSubmit}
                className="flex flex-1 flex-col gap-[clamp(0.75rem,2vh,1.25rem)] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-name"
                    className="font-mono text-xs text-emerald-500"
                  >
                    {t.contact.name}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    required
                    autoComplete="name"
                    placeholder={t.contact.namePlaceholder}
                    className={fieldClass}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-email"
                    className="font-mono text-xs text-emerald-500"
                  >
                    {t.contact.email}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t.contact.emailPlaceholder}
                    className={fieldClass}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <label
                    htmlFor="contact-message"
                    className="font-mono text-xs text-emerald-500"
                  >
                    {t.contact.message}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={3}
                    placeholder={t.contact.messagePlaceholder}
                    className={`${fieldClass} flex-1 resize-none`}
                  />
                </div>

                {/* Conteneur du widget invisible Cloudflare Turnstile */}
                <div ref={turnstileRef} />

                <button
                  type="submit"
                  disabled={sending}
                  className="group self-start rounded-md border border-emerald-500/40 bg-emerald-500/10 px-5 py-2 font-mono text-sm text-emerald-600 transition-colors hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-400"
                >
                  {sending ? (
                    t.contact.sending
                  ) : (
                    <>
                      <span className="nudge nudge-r mr-2">❯</span>
                      {t.contact.send}
                    </>
                  )}
                </button>
              </form>
            </TerminalWindow>
          </div>
        </div>

        {/* Footer */}
        <footer
          data-connect-footer
          className="mt-[clamp(1rem,3vh,2rem)] flex flex-col items-center justify-between gap-3 border-t border-foreground/10 pt-4 sm:flex-row sm:pt-5"
        >
          <p className="flex items-center gap-2 font-mono text-xs text-foreground/50">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            © {new Date().getFullYear()}&nbsp;Jonathan Bessa&nbsp;-&nbsp;{" "}
            {t.contact.footerStatus}
          </p>
          <div className="flex items-center gap-5 text-foreground/60">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
              aria-label="GitHub"
            >
              <GithubIcon />
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
              aria-label="LinkedIn"
            >
              <LinkedinIcon />
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
