import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  History,
  KeyRound,
  RotateCcw,
  Shield,
} from "lucide-react";
import type { MemberDoc } from "../../config/cmsSchema";
import { useAuth } from "../../context/AuthContext";
import {
  listMembers,
  listPublishHistory,
  restorePublishSnapshot,
  type PublishHistoryEntry,
} from "../../repositories/cmsContentRepo";
import type { AdminOutletContext } from "../../components/admin/AdminLayout";

function formatDate(iso: string): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminSettingsPage() {
  const { user, member, requestPasswordReset } = useAuth();
  const { refreshOverview } = useOutletContext<AdminOutletContext>();

  const [members, setMembers] = useState<readonly MemberDoc[]>([]);
  const [history, setHistory] = useState<readonly PublishHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly kind: "success" | "error";
    readonly text: string;
  } | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [mList, hList] = await Promise.all([
        listMembers(),
        listPublishHistory(),
      ]);
      setMembers(mList);
      setHistory(hList);
    } catch {
      setFeedback({
        kind: "error",
        text: "No se pudo cargar la configuración del panel.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleResetPassword = async () => {
    if (!member?.email) return;
    setBusyId("reset");
    setFeedback(null);
    try {
      await requestPasswordReset(member.email);
      setFeedback({
        kind: "success",
        text: `Enviamos un correo para cambiar tu contraseña a ${member.email}.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo enviar el enlace de recuperación.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (entry: PublishHistoryEntry) => {
    if (!user || !member) return;
    if (
      !window.confirm(
        `¿Restaurar en la web pública la versión v${entry.version}? Esto reemplazará la publicación actual.`
      )
    ) {
      return;
    }
    setBusyId(entry.id);
    setFeedback(null);
    try {
      await restorePublishSnapshot(entry.id, {
        uid: user.uid,
        email: member.email,
      });
      setFeedback({
        kind: "success",
        text: `Versión v${entry.version} restaurada en studioleidysaenz.com.`,
      });
      await Promise.all([loadSettings(), refreshOverview()]);
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo restaurar la versión.",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-gold-accent/25 pb-6">
        <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-gold-accessible">
          Seguridad, Historial y Guía Operativa
        </p>
        <h1 className="type-display-polish mt-2 font-display text-3xl font-light text-obsidian-ink sm:text-4xl">
          Ajustes y Ayuda
        </h1>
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
            <AlertCircle size={16} />
          ) : (
            <CheckCircle2 size={16} className="text-gold-accessible" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Account & Authorized Access */}
        <section className="space-y-5 border border-gold-accent/25 bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Shield size={17} className="text-gold-accessible" />
            <h2 className="font-display text-2xl font-light text-obsidian-ink">
              Cuenta y Accesos Autorizados
            </h2>
          </div>

          <div className="border border-gold-accent/20 bg-travertine p-4 font-sans text-sm">
            <p className="font-medium text-obsidian-ink">
              {member?.displayName}
            </p>
            <p className="text-xs text-graphite">{member?.email}</p>
            <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-gold-accessible">
              Rol: Administradora del Studio
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleResetPassword()}
            disabled={busyId === "reset"}
            className="inline-flex min-h-10 items-center gap-2 border border-obsidian-ink/25 px-4 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-obsidian-ink hover:border-gold-accent"
          >
            <KeyRound size={14} />
            <span>
              {busyId === "reset"
                ? "Enviando enlace…"
                : "Enviar enlace para cambiar contraseña"}
            </span>
          </button>

          {!loading && members.length > 0 && (
            <div className="border-t border-gold-accent/20 pt-4">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-graphite">
                Usuarios con acceso ({members.length})
              </p>
              <ul className="mt-2.5 space-y-2 font-sans text-xs">
                {members.map((m) => (
                  <li
                    key={m.uid}
                    className="flex items-center justify-between border border-gold-accent/20 bg-travertine-bright px-3 py-2"
                  >
                    <span>
                      <strong className="font-medium text-obsidian-ink">
                        {m.displayName}
                      </strong>{" "}
                      ({m.email})
                    </span>
                    <span className="text-emerald-900">
                      {m.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Publish History & 1-Click Rollback */}
        <section className="space-y-4 border border-gold-accent/25 bg-white p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <History size={17} className="text-gold-accessible" />
            <h2 className="font-display text-2xl font-light text-obsidian-ink">
              Historial de Publicaciones
            </h2>
          </div>

          {loading ? (
            <p className="font-sans text-sm text-graphite">Cargando historial…</p>
          ) : history.length === 0 ? (
            <p className="font-sans text-sm text-graphite">
              Aquí aparecerán las versiones publicadas cada vez que presiones el
              botón «Publicar».
            </p>
          ) : (
            <ul className="divide-y divide-gold-accent/20">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="font-sans text-xs">
                    <p className="font-medium text-obsidian-ink">
                      Versión v{entry.version}
                    </p>
                    <p className="text-graphite">
                      {formatDate(entry.publishedAt)} · {entry.servicesCount}{" "}
                      servicios · {entry.galleryCount} portafolio
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRestore(entry)}
                    disabled={busyId === entry.id}
                    className="inline-flex min-h-9 items-center gap-1.5 border border-obsidian-ink/20 px-3 py-1.5 font-sans text-[11px] font-medium text-obsidian-ink hover:border-gold-accent"
                  >
                    <RotateCcw size={13} />
                    <span>
                      {busyId === entry.id ? "Restaurando…" : "Restaurar"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Built-in Operational Guide for Leidy */}
      <section className="space-y-4 border border-gold-accent/30 bg-travertine p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-gold-accessible" />
          <h2 className="font-display text-2xl font-light text-obsidian-ink">
            Guía Rápida para Studio Leidy Sáenz
          </h2>
        </div>

        <ol className="list-decimal space-y-2.5 pl-5 font-sans text-sm leading-relaxed text-graphite">
          <li>
            <strong className="font-medium text-obsidian-ink">
              Edita con calma sin afectar tu web:
            </strong>{" "}
            cualquier cambio en Servicios, Boutique, Portafolio o Perfil se
            guarda primero en tu panel sin mostrarse todavía al público.
          </li>
          <li>
            <strong className="font-medium text-obsidian-ink">
              Revisa antes de publicar:
            </strong>{" "}
            usa el botón <em>Vista previa</em> en la barra superior para ver
            exactamente cómo quedará tu página antes de aprobar el cambio.
          </li>
          <li>
            <strong className="font-medium text-obsidian-ink">
              Publica en 1 clic:
            </strong>{" "}
            al pulsar <em>Publicar</em>, tu web oficial se actualiza al instante
            solo con los elementos marcados como Publicados.
          </li>
          <li>
            <strong className="font-medium text-obsidian-ink">
              Lenguaje de marca cuidado:
            </strong>{" "}
            evita palabras médicas (<em>clínica, diagnóstico, tópico</em>) y
            prefiere siempre <em>valoración personalizada, diseño con medidas</em>{" "}
            y <em>trabajo real del Studio</em>.
          </li>
        </ol>
      </section>
    </div>
  );
}

export default AdminSettingsPage;