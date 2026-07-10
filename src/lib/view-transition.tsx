"use client";

// Transitions de page via l'API View Transitions du navigateur, pilotées
// manuellement. Next/React ne déclenchent `document.startViewTransition` que
// si un composant React <ViewTransition> participe — indisponible hors canal
// React expérimental. On l'appelle donc soi-même : au clic, on capture l'état
// courant, on lance la navigation, et on clôt la capture une fois la nouvelle
// route montée. Le morph (view-transition-name partagé) et le crossfade sont
// stylés dans globals.css. Dégrade proprement si l'API est absente.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";

type NavigateFn = (href: string) => void;

// `startViewTransition` n'est pas encore dans tous les lib.dom : accès typé
// souple pour éviter d'imposer un cast à chaque appel.
type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => Promise<void> | void) => unknown;
};

const NavigateContext = createContext<NavigateFn | null>(null);

export function ViewTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  // Résolveur de la capture VT en cours : vit dans le layout (persistant
  // entre les routes), pas dans le composant qui déclenche la navigation
  // (lui, il se démonte).
  const resolveRef = useRef<(() => void) | null>(null);

  // La nouvelle route est montée (pathname changé) : on laisse peindre une
  // frame pour que le snapshot « new » contienne bien la nouvelle page, puis
  // on clôt la capture. `pathname` est un déclencheur (sa valeur n'est pas
  // lue) mais indispensable : sans lui l'effet ne se rejouerait pas.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname sert uniquement de déclencheur au changement de route
  useEffect(() => {
    const resolve = resolveRef.current;
    if (!resolve) return;
    resolveRef.current = null;
    requestAnimationFrame(() => resolve());
  }, [pathname]);

  const navigate = useCallback<NavigateFn>(
    (href) => {
      if (href === pathname) return;
      const doc = document as DocumentWithVT;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!doc.startViewTransition || reduced) {
        router.push(href);
        return;
      }

      doc.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            resolveRef.current = resolve;
            router.push(href);
            // Filet de sécurité : ne jamais figer l'écran si la route tarde.
            setTimeout(() => {
              if (resolveRef.current === resolve) {
                resolveRef.current = null;
                resolve();
              }
            }, 600);
          }),
      );
    },
    [router, pathname],
  );

  return (
    <NavigateContext.Provider value={navigate}>
      {children}
    </NavigateContext.Provider>
  );
}

function useViewTransitionRouter(): NavigateFn {
  const navigate = useContext(NavigateContext);
  const router = useRouter();
  // Hors provider (ne devrait pas arriver) : navigation simple.
  return navigate ?? ((href) => router.push(href));
}

/**
 * <Link> qui déclenche une transition de page animée. Conserve un vrai
 * href (clavier, SEO, ouverture dans un nouvel onglet via ctrl/cmd/clic
 * molette) ; seul le clic gauche simple est intercepté pour lancer la VT.
 */
export function VTLink({
  href,
  onClick,
  children,
  ...props
}: {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
} & Omit<React.ComponentProps<typeof Link>, "href" | "onClick">) {
  const navigate = useViewTransitionRouter();
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
      {...props}
    >
      {children}
    </Link>
  );
}

export { useViewTransitionRouter };
