export function TerminalWindow({
  title,
  children,
  className = "",
  ...rest
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={`group/term hover-lift overflow-hidden rounded-xl border border-foreground/10 bg-foreground/3 hover:border-foreground/25 ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-foreground/10 px-4 py-2">
        {/* Pastilles éteintes par défaut, allumées quand la fenêtre est « active » */}
        <span className="flex gap-1.5 opacity-60 transition-opacity duration-300 group-hover/term:opacity-100">
          <span className="size-2.5 rounded-full bg-red-400/70" />
          <span className="size-2.5 rounded-full bg-yellow-400/70" />
          <span className="size-2.5 rounded-full bg-emerald-400/70" />
        </span>
        <span className="ml-2 truncate font-mono text-xs text-foreground/50">
          {title}
        </span>
        <span
          aria-hidden="true"
          className="-ml-1 font-mono text-xs text-foreground/40 opacity-0 transition-opacity duration-300 group-hover/term:opacity-100 motion-safe:animate-blink"
        >
          ▍
        </span>
      </div>
      {children}
    </div>
  );
}
