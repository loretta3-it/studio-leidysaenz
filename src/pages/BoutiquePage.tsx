import { BoutiqueCatalog } from "../components/boutique/BoutiqueCatalog";

export function BoutiquePage() {
  return (
    <div className="bg-travertine-bright">
      <section className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        <header className="max-w-3xl pb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
            Cuidado en Casa · Studio Leidy Sáenz
          </p>
          <h1 className="mt-4 font-display text-4xl font-light leading-[1.05] text-obsidian-ink sm:text-6xl">
            Boutique
          </h1>
          <p className="mt-5 text-base leading-relaxed text-graphite">
            Artículos complementarios de referencia para la limpieza de pestañas, descanso nocturno y cuidado diario posterior a micropigmentación.
          </p>
        </header>

        <BoutiqueCatalog />
      </section>
    </div>
  );
}

export default BoutiquePage;