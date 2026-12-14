import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { TenantDoc } from "../../config/cmsSchema";
import type { SocialLink } from "../../config/schema";
import { useAuth } from "../../context/AuthContext";
import {
  getTenantDoc,
  saveTenantProfile,
} from "../../repositories/cmsContentRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";
import { BrandCopyNotice } from "../../components/admin/ui/AdminPrimitives";

export function AdminProfilePage() {
  const { user, member } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [tenant, setTenant] = useState<TenantDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadTenant = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTenantDoc();
      setTenant(data);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar el perfil del Studio.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTenant();
  }, [loadTenant]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tenant || !user || !member) return;
    setSaving(true);
    setFeedback(null);

    try {
      // Ensure active social links have valid URLs
      for (const s of tenant.socialLinks) {
        if (s.status === "active" && (!s.url || !s.url.startsWith("https://"))) {
          throw new Error(
            `El canal activo "${s.label}" requiere una URL válida que empiece por https://`
          );
        }
      }

      const cleanedSocials: SocialLink[] = tenant.socialLinks.map((s) => ({
        platform: s.platform,
        label: s.label.trim(),
        handle: s.handle.trim(),
        status: s.status,
        ...(s.url?.trim() ? { url: s.url.trim() } : {}),
      }));

      const saved = await saveTenantProfile(
        { ...tenant, socialLinks: cleanedSocials },
        { uid: user.uid, email: member.email }
      );
      setTenant(saved);
      setFeedback({
        kind: "success",
        text: "Perfil del Studio guardado. Pulsa «Publicar» para actualizarlo en la web.",
      });
      await refreshOverview();
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof Error ? err.message : "Error al guardar el perfil.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !tenant) {
    return <p className="font-sans text-sm text-graphite">Cargando perfil…</p>;
  }

  const updateHour = (idx: number, field: "days" | "hours", value: string) => {
    const next = tenant.contact.hours.map((slot, i) =>
      i === idx ? { ...slot, [field]: value } : slot
    );
    setTenant({ ...tenant, contact: { ...tenant.contact, hours: next } });
  };

  const updateSocial = (idx: number, patch: Partial<SocialLink>) => {
    const next = tenant.socialLinks.map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    setTenant({ ...tenant, socialLinks: next });
  };

  const whatsappPreviewUrl = `https://wa.me/${tenant.contact.whatsappE164.replace(
    /[^\d]/g,
    ""
  )}?text=${encodeURIComponent(tenant.contact.defaultWhatsappPrefill)}`;

  return (
    <div className="space-y-8">
      <div className="border-b border-gold-accent/25 pb-6">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
          Identidad, Ubicación y Ecosistema Digital
        </p>
        <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
          Perfil del Studio
        </h1>
        <p className="mt-1.5 font-sans text-sm text-graphite">
          Gestiona dirección, horarios, WhatsApp y enciende nuevas redes como
          Pinterest, TikTok o Facebook cuando estén listas.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.kind === "error" ? "alert" : "status"}
          className={`flex items-center gap-2.5 border px-4 py-3 font-sans text-sm ${
            feedback.kind === "error"
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-gold-accent/40 bg-sand/70 text-obsidian-ink"
          }`}
        >
          {feedback.kind === "error" ? (
            <AlertCircle size={16} className="shrink-0" />
          ) : (
            <CheckCircle2 size={16} className="shrink-0 text-gold-accessible" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-8">
        <BrandCopyNotice
          texts={[
            tenant.identity.slogan,
            tenant.identity.description,
            tenant.pricing.priceValidityLabel,
          ]}
        />

        {/* 1. Identity & Pricing Legend */}
        <section className="space-y-4 border border-gold-accent/25 bg-white p-6">
          <h2 className="font-display text-2xl font-light text-obsidian-ink">
            Identidad y Leyenda de Tarifas
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                Nombre comercial
              </label>
              <input
                type="text"
                required
                value={tenant.identity.brandName}
                onChange={(e) =>
                  setTenant({
                    ...tenant,
                    identity: { ...tenant.identity, brandName: e.target.value },
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>

            <div>
              <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                Concepto / Slogan
              </label>
              <input
                type="text"
                required
                value={tenant.identity.slogan}
                onChange={(e) =>
                  setTenant({
                    ...tenant,
                    identity: { ...tenant.identity, slogan: e.target.value },
                  })
                }
                className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>
          </div>

          <div>
            <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
              Leyenda global de precios (sin años fijos)
            </label>
            <input
              type="text"
              required
              value={tenant.pricing.priceValidityLabel}
              onChange={(e) =>
                setTenant({
                  ...tenant,
                  pricing: {
                    ...tenant.pricing,
                    priceValidityLabel: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
            />
          </div>
        </section>

        {/* 2. Contact, Address & WhatsApp */}
        <section className="space-y-4 border border-gold-accent/25 bg-white p-6">
          <h2 className="font-display text-2xl font-light text-obsidian-ink">
            Ubicación y WhatsApp Oficial
          </h2>
          <div>
            <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
              Dirección del Studio
            </label>
            <input
              type="text"
              required
              value={tenant.contact.address}
              onChange={(e) =>
                setTenant({
                  ...tenant,
                  contact: { ...tenant.contact, address: e.target.value },
                })
              }
              className="mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian-ink">
                WhatsApp (formato +57XXXXXXXXXX)
              </label>
              <input
                type="text"
                required
                value={tenant.contact.whatsappE164}
                onChange={(e) =>
                  setTenant({
                    ...tenant,
                    contact: { ...tenant.contact, whatsappE164: e.target.value },
                  })
                }
                className="numeric-editorial mt-1.5 w-full border border-gold-accent/35 px-3.5 py-2.5 font-sans text-sm text-obsidian-ink"
              />
            </div>

            <div className="flex items-end">
              <a
                href={whatsappPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border border-obsidian-ink/25 bg-travertine px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-obsidian-ink hover:border-gold-accent"
              >
                <span>Probar enlace de WhatsApp</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div>
            <label className="block font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-graphite">
              Mensaje predeterminado de WhatsApp
            </label>
            <input
              type="text"
              required
              maxLength={280}
              value={tenant.contact.defaultWhatsappPrefill}
              onChange={(e) =>
                setTenant({
                  ...tenant,
                  contact: {
                    ...tenant.contact,
                    defaultWhatsappPrefill: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full border border-gold-accent/30 px-3.5 py-2 font-sans text-xs text-obsidian-ink"
            />
          </div>
        </section>

        {/* 3. Opening Hours */}
        <section className="space-y-4 border border-gold-accent/25 bg-travertine p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-light text-obsidian-ink">
              Horarios de Atención
            </h2>
            <button
              type="button"
              onClick={() =>
                setTenant({
                  ...tenant,
                  contact: {
                    ...tenant.contact,
                    hours: [
                      ...tenant.contact.hours,
                      { days: "Nuevo horario", hours: "10:00 am – 6:00 pm" },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1.5 border border-obsidian-ink/20 bg-white px-3 py-1.5 font-sans text-xs text-obsidian-ink"
            >
              <Plus size={14} />
              <span>Agregar franja</span>
            </button>
          </div>

          <div className="space-y-3">
            {tenant.contact.hours.map((slot, idx) => (
              <div
                key={`${slot.days}-${idx}`}
                className="grid grid-cols-1 gap-3 border border-gold-accent/25 bg-white p-3.5 sm:grid-cols-[1fr_1fr_auto]"
              >
                <input
                  type="text"
                  required
                  value={slot.days}
                  onChange={(e) => updateHour(idx, "days", e.target.value)}
                  placeholder="Ej: Lunes a Viernes"
                  className="border border-gold-accent/30 px-3 py-2 font-sans text-sm text-obsidian-ink"
                />
                <input
                  type="text"
                  required
                  value={slot.hours}
                  onChange={(e) => updateHour(idx, "hours", e.target.value)}
                  placeholder="Ej: 10:00 am – 7:00 pm"
                  className="border border-gold-accent/30 px-3 py-2 font-sans text-sm text-obsidian-ink"
                />
                {tenant.contact.hours.length > 1 && (
                  <button
                    type="button"
                    aria-label="Eliminar franja horaria"
                    onClick={() =>
                      setTenant({
                        ...tenant,
                        contact: {
                          ...tenant.contact,
                          hours: tenant.contact.hours.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="inline-flex h-10 w-10 items-center justify-center border border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 4. Social Media Ecosystem */}
        <section className="space-y-4 border border-gold-accent/25 bg-white p-6">
          <div>
            <h2 className="font-display text-2xl font-light text-obsidian-ink">
              Ecosistema de Redes Sociales
            </h2>
            <p className="mt-1 font-sans text-xs text-graphite">
              En la web pública aparecen únicamente los canales en estado{" "}
              <strong>Activo</strong>. Cambia Pinterest, TikTok o Facebook a
              Activo con su enlace cuando decidas abrirlos.
            </p>
          </div>

          <div className="space-y-3">
            {tenant.socialLinks.map((social, idx) => (
              <div
                key={social.platform}
                className="grid grid-cols-1 gap-3 border border-gold-accent/25 bg-travertine/55 p-4 md:grid-cols-[130px_1fr_1.4fr_140px]"
              >
                <div className="flex items-center font-sans text-xs font-semibold uppercase tracking-[0.16em] text-obsidian-ink">
                  {social.label}
                </div>

                <input
                  type="text"
                  required
                  value={social.handle}
                  onChange={(e) =>
                    updateSocial(idx, { handle: e.target.value })
                  }
                  placeholder="@usuario"
                  className="border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
                />

                <input
                  type="url"
                  value={social.url ?? ""}
                  onChange={(e) => updateSocial(idx, { url: e.target.value })}
                  placeholder="https://..."
                  className="border border-gold-accent/30 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
                />

                <select
                  aria-label={`Estado de ${social.label}`}
                  value={social.status}
                  onChange={(e) =>
                    updateSocial(idx, {
                      status: e.target.value as "active" | "planned",
                    })
                  }
                  className="border border-gold-accent/35 bg-white px-3 py-2 font-sans text-xs text-obsidian-ink"
                >
                  <option value="active">Activo en web</option>
                  <option value="planned">Planificado (oculto)</option>
                </select>
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-atelier shadow-atelier-warm inline-flex min-h-11 items-center gap-2 border border-transparent bg-obsidian-ink px-6 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-travertine-bright disabled:opacity-50"
          >
            <Save size={15} />
            <span>{saving ? "Guardando…" : "Guardar perfil"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminProfilePage;