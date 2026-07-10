"use client";

// Vrai au-delà du breakpoint lg (1024px) : à partir de là le site passe en
// scroll fullpage verrouillé et menu complet ; en deçà, scroll natif et menu
// hamburger. Sert à décider du comportement de navigation (fullpage vs ancre
// native) côté navbar et page projet.

import { useEffect, useState } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";

export function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}
