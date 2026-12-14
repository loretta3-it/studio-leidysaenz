import type { ReactNode } from "react";
import { AlertTriangle, X } from "lucide-react";
import { checkBrandCopy } from "../../../lib/brandCopyGuardrail";

export function StatusBadge({
  status,
}: {
  readonly status: "draft" | "published" | "archived";
}) {
  const styles = {
    published: "bg-emerald-950/10 text-emerald-900 border-emerald-900/20",
    draft: "bg-sand text-gold-accessible border-gold-accent/35",
    archived: "bg-obsidian-ink/8 text-graphite border-obsidian-ink/15",
  } as const;

  const labels = {
    published: "Publicado",
    draft: "Borrador",
    archived: "Archivado",
  } as const;

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-0.5 font-sans text-[11px] font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function BrandCopyNotice({
  texts,
}: {
  readonly texts: readonly (string | null | undefined)[];
}) {
  const warnings = checkBrandCopy(...texts);
  if (warnings.length === 0) return null;

  return (
    <div
      role="status"
      className="border border-gold-accent/45 bg-sand/75 p-4 font-sans text-xs text-obsidian-ink"
    >
      <div className="flex items-center gap-2 font-medium text-gold-accessible">
        <AlertTriangle size={15} className="shrink-0" />
        <span>Sugerencia de lenguaje de marca Studio Leidy Sáenz</span>
      </div>
      <ul className="mt-2 space-y-1.5 text-graphite">
        {warnings.map((w) => (
          <li key={w.term}>
            <strong className="font-medium text-obsidian-ink">{w.term}:</strong>{" "}
            {w.reason} {w.suggestion}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SlideOverDrawer({
  open,
  title,
  eyebrow,
  onClose,
  children,
}: {
  readonly open: boolean;
  readonly title: string;
  readonly eyebrow?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex justify-end bg-obsidian-ink/45 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-travertine-bright shadow-atelier-warm">
        <div className="flex items-start justify-between gap-4 border-b border-gold-accent/25 bg-travertine px-6 py-5">
          <div>
            {eyebrow && (
              <p className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
                {eyebrow}
              </p>
            )}
            <h2 className="type-display-polish mt-1 font-display text-2xl font-light text-obsidian-ink">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="inline-flex h-10 w-10 items-center justify-center border border-obsidian-ink/15 text-obsidian-ink hover:border-obsidian-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}