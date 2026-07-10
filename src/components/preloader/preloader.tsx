"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useRef, useState } from "react";
import { Signature } from "./signature";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

// Durée simulée : rien à charger pour l'instant. Quand il y aura de vrais
// assets, remplacer ce timer par la progression réelle (tl.progress()).
const LOAD_DURATION = 2;

// Émis quand le rideau commence à se lever — les sections (hero) s'en
// servent pour lancer leur animation d'entrée au bon moment.
export const PRELOADER_REVEAL_EVENT = "preloader:reveal";

const dispatchReveal = () =>
  window.dispatchEvent(new Event(PRELOADER_REVEAL_EVENT));

export function Preloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      document.body.style.overflow = "hidden";
      const finish = () => {
        document.body.style.overflow = "";
        setDone(true);
      };

      const svg = overlay.querySelector<SVGSVGElement>("[data-signature]");
      const paths = gsap.utils.toArray<SVGPathElement>(
        "[data-signature] path",
        overlay,
      );

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(svg, { visibility: "visible" });
        if (percentRef.current) percentRef.current.textContent = "100%";
        gsap.to(overlay, {
          autoAlpha: 0,
          duration: 0.4,
          delay: 0.8,
          onStart: dispatchReveal,
          onComplete: finish,
        });
        return;
      }

      // Signature à zéro avant de la rendre visible : pas de flash.
      gsap.set(paths, { drawSVG: 0 });
      gsap.set(svg, { visibility: "visible" });

      const tl = gsap.timeline({ onComplete: finish });

      // Compteur 0 → 100 % sur toute la durée du chargement.
      const progress = { value: 0 };
      tl.to(progress, {
        value: 100,
        duration: LOAD_DURATION,
        ease: "none",
        onUpdate: () => {
          if (percentRef.current) {
            percentRef.current.textContent = `${Math.round(progress.value)}%`;
          }
        },
      });

      // Chaque trait se dessine l'un après l'autre, à durée proportionnelle
      // à sa longueur, comme un vrai coup de stylo. Un plancher par trait
      // évite que les plus courts (barre du t) n'apparaissent d'un coup.
      const MIN_STROKE = 0.15;
      const lengths = paths.map((path) => path.getTotalLength());
      const total = lengths.reduce((sum, length) => sum + length, 0);
      const flexible = LOAD_DURATION - MIN_STROKE * paths.length;
      let at = 0;
      paths.forEach((path, i) => {
        const duration = MIN_STROKE + (lengths[i] / total) * flexible;
        tl.to(path, { drawSVG: "100%", duration, ease: "power1.inOut" }, at);
        at += duration;
      });

      // Sortie : le compteur s'efface puis le rideau se lève.
      tl.to("[data-loading]", { autoAlpha: 0, y: -12, duration: 0.3 }, "+=0.2");
      tl.to(
        overlay,
        { yPercent: -100, duration: 0.8, ease: "power4.inOut" },
        "<0.1",
      );
      tl.call(dispatchReveal, [], "<");

      return () => {
        document.body.style.overflow = "";
      };
    },
    { scope: overlayRef },
  );

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      data-preloader
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-background"
      aria-hidden="true"
    >
      {/* Sans JS, le preloader ne doit pas bloquer le site. */}
      <noscript>
        <style>{"[data-preloader]{display:none}"}</style>
      </noscript>
      <Signature className="w-[min(480px,75vw)] text-foreground" />
      <div
        data-loading
        className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-[0.35em] text-foreground/50"
      >
        <span>loading</span>
        <span ref={percentRef} className="tabular-nums text-foreground">
          0%
        </span>
      </div>
    </div>
  );
}
