"use client";

// Carte spotlight façon Nuxt UI <UPageCard spotlight> : un halo radial suit
// le curseur sur le fond ET sur la bordure, avec un léger tilt 3D en bonus.

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const TILT_MAX = 5; // degrés

export function SpotlightCard({
  children,
  className = "",
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  const cardRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<{
    rx: (v: number) => void;
    ry: (v: number) => void;
  } | null>(null);

  useGSAP(
    () => {
      const card = cardRef.current;
      if (
        !card ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      gsap.set(card, { transformPerspective: 900 });
      quickRef.current = {
        rx: gsap.quickTo(card, "rotationX", {
          duration: 0.4,
          ease: "power2.out",
        }),
        ry: gsap.quickTo(card, "rotationY", {
          duration: 0.4,
          ease: "power2.out",
        }),
      };
    },
    { scope: cardRef },
  );

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    quickRef.current?.ry(px * TILT_MAX);
    quickRef.current?.rx(-py * TILT_MAX);
    // Position du curseur pour le spotlight (fond + bordure).
    card.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  const onMouseLeave = () => {
    quickRef.current?.rx(0);
    quickRef.current?.ry(0);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: effet visuel au survol ; le clic éventuel (rest.onClick) n'est qu'un raccourci souris, l'accès clavier passe par le lien titre à l'intérieur
    <div
      ref={cardRef}
      {...rest}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className={`group relative overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/[0.02] ${className}`}
    >
      {/* Halo de fond : lampe douce sous le contenu, autour du curseur. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(400px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(16, 185, 129, 0.09), transparent 70%)",
        }}
      />
      {children}
      {/* Effet lampe torche : seule la bordure s'illumine autour du curseur.
          Placé après le contenu pour passer au-dessus des vignettes.
          Masque en inline : l'ordre shorthand → composite doit être garanti,
          sinon `mask` réinitialise `mask-composite`. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(220px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(16, 185, 129, 0.9), transparent 70%)",
          padding: 1.5,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
      />
    </div>
  );
}
