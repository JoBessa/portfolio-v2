"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { TOAST_EVENT, type ToastDetail } from "@/lib/toast";

gsap.registerPlugin(useGSAP);

const TOAST_DURATION = 5; // secondes avant fermeture automatique

type ToastEntry = ToastDetail & { id: number };

function ToastItem({
  toast,
  onDone,
}: {
  toast: ToastEntry;
  onDone: (id: number) => void;
}) {
  const itemRef = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const el = itemRef.current;
      if (!el || !contextSafe) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const close = contextSafe(() => {
        gsap.to(el, {
          x: reduced ? 0 : 48,
          autoAlpha: 0,
          duration: reduced ? 0.15 : 0.3,
          ease: "power2.in",
          onComplete: () => onDone(toast.id),
        });
      });

      if (!reduced) {
        gsap.from(el, {
          x: 48,
          autoAlpha: 0,
          duration: 0.4,
          ease: "power3.out",
        });
      }
      gsap.delayedCall(TOAST_DURATION, close);
      el.addEventListener("click", close);
      return () => el.removeEventListener("click", close);
    },
    { scope: itemRef },
  );

  return (
    <div
      ref={itemRef}
      role="status"
      className="pointer-events-auto flex cursor-pointer gap-3 rounded-lg border border-foreground/15 bg-background/95 p-3.5 shadow-lg backdrop-blur-md"
    >
      <span
        className={`font-mono text-sm ${
          toast.kind === "success" ? "text-emerald-500" : "text-red-500"
        }`}
      >
        {toast.kind === "success" ? "✓" : "✗"}
      </span>
      <div className="min-w-0">
        <p className="font-mono text-xs text-foreground">{toast.title}</p>
        {toast.message && (
          <p className="mt-1 text-xs leading-5 text-foreground/60">
            {toast.message}
          </p>
        )}
      </div>
    </div>
  );
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextIdRef = useRef(0);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      nextIdRef.current += 1;
      setToasts((current) => [
        ...current,
        { ...detail, id: nextIdRef.current },
      ]);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  const remove = (id: number) =>
    setToasts((current) => current.filter((toast) => toast.id !== id));

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-60 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDone={remove} />
      ))}
    </div>
  );
}
