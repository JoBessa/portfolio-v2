// Toasts globaux : n'importe quel composant appelle toast(), le <Toaster>
// monté dans le layout écoute et affiche. Même pattern événementiel que
// le scroller fullpage.

export type ToastKind = "success" | "error";

export type ToastDetail = {
  kind: ToastKind;
  title: string;
  message?: string;
};

export const TOAST_EVENT = "app:toast";

export function toast(detail: ToastDetail) {
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail }));
}
