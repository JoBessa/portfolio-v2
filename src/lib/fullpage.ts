// Orchestration du scroll fullpage : le composant <Fullpage> émet des
// événements window, les sections et la navbar s'y abonnent.

// Ordre des slides — doit suivre l'ordre des <section> dans page.tsx.
export const SECTION_IDS = ["home", "parcours", "projets", "contact"] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export type SectionEventDetail = { index: number; id: SectionId };

// Émis au DÉBUT de la transition : les sections lancent leur stagger
// d'entrée pendant que la page glisse.
export const SECTION_ENTER_EVENT = "fullpage:enter";
// Émis à la FIN de la transition : la navbar met à jour l'onglet actif.
export const SECTION_SETTLED_EVENT = "fullpage:settled";
// Demande de navigation (navbar → scroller).
export const FULLPAGE_GOTO_EVENT = "fullpage:goto";

export function gotoSection(id: SectionId) {
  window.dispatchEvent(
    new CustomEvent<{ id: SectionId }>(FULLPAGE_GOTO_EVENT, {
      detail: { id },
    }),
  );
}

// Abonne `play` à la première arrivée sur la section `id`.
// Retourne la fonction de désabonnement (à rendre au cleanup de useGSAP).
export function onSectionEnter(id: SectionId, play: () => void) {
  const handler = (event: Event) => {
    const { detail } = event as CustomEvent<SectionEventDetail>;
    if (detail.id !== id) return;
    cleanup();
    play();
  };
  const cleanup = () =>
    window.removeEventListener(SECTION_ENTER_EVENT, handler);
  window.addEventListener(SECTION_ENTER_EVENT, handler);
  return cleanup;
}
