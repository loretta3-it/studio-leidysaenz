import { BoutiqueCatalog } from "../components/boutique/BoutiqueCatalog";

export function BoutiquePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-10">
      <header className="space-y-3 border-b border-gold-accent/35 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-accessible">
          Studio Leidy Sáenz · Zipaquirá
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian-ink">
          Boutique · Cuidado en Casa
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-graphite leading-relaxed">
          Artículos complementarios de referencia para acompañar tu rutina
          diaria de pestañas, cejas y descanso en casa.
        </p>
      </header>

      <BoutiqueCatalog />
    </div>
  );
}