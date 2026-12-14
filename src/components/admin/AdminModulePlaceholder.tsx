import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

export interface AdminModulePlaceholderProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly stageLabel: string;
}

export function AdminModulePlaceholder({
  eyebrow,
  title,
  description,
  stageLabel,
}: AdminModulePlaceholderProps) {
  return (
    <div className="border border-gold-accent/30 bg-travertine p-8 sm:p-10">
      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
        {eyebrow} · {stageLabel}
      </p>
      <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl font-sans text-sm leading-relaxed text-graphite">
        {description}
      </p>
      <div className="mt-6">
        <Link
          to="/admin"
          className="link-editorial-gold inline-flex items-center gap-2 pb-0.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-obsidian-ink"
        >
          <ArrowLeft size={14} />
          <span>Volver al resumen</span>
        </Link>
      </div>
    </div>
  );
}

export default AdminModulePlaceholder;