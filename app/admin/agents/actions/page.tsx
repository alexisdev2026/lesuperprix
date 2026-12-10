"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, X } from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface AgentAction {
  id: string;
  agent: string;
  type: string;
  statut: "en_attente" | "validee" | "refusee";
  created_at: string;
  produit_id: string | null;
  produit_nom: string | null;
  description_actuelle: string | null;
  description_proposee: string | null;
}

type Filtre = "en_attente" | "validee" | "refusee";

const FILTRES: { key: Filtre; label: string }[] = [
  { key: "en_attente", label: "En attente" },
  { key: "validee", label: "Validées" },
  { key: "refusee", label: "Refusées" },
];

function Apercu({ titre, texte, tone }: { titre: string; texte: string | null; tone: "avant" | "apres" }) {
  return (
    <div
      className={cn(
        "rounded-xl border p-3",
        tone === "avant" ? "bg-gray-50 border-gray-200" : "bg-green-50/60 border-green-200"
      )}
    >
      <p
        className={cn(
          "text-[11px] font-bold uppercase tracking-wider mb-1.5",
          tone === "avant" ? "text-gray-400" : "text-green-700"
        )}
      >
        {titre}
      </p>
      <p className="text-sm text-gray-700 font-sans whitespace-pre-wrap break-words max-h-72 overflow-y-auto">
        {texte?.trim() ? texte : <span className="italic text-gray-400">(vide)</span>}
      </p>
    </div>
  );
}

export default function AgentActionsPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();
  const [filtre, setFiltre] = useState<Filtre>("en_attente");
  const [actions, setActions] = useState<AgentAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!token) return;
    setLoading(true);
    setError(false);
    fetch(`/api/admin/agents/actions?statut=${filtre}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: { data: AgentAction[] }) => setActions(json.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [token, filtre]);

  useEffect(load, [load]);

  const decide = async (id: string, decision: "valider" | "refuser") => {
    if (!token) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/agents/actions/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Échec");
      setActions((prev) => prev.filter((a) => a.id !== id));
      show(decision === "valider" ? "Description mise en ligne" : "Proposition refusée", "success");
    } catch (e) {
      show(e instanceof Error ? e.message : "Échec", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-5 max-w-4xl">
      <div className="flex items-center gap-2">
        <Link href="/admin/agents" aria-label="Retour aux agents" className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">Actions à valider</h1>
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-full sm:w-fit">
        {FILTRES.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFiltre(f.key)}
            className={cn(
              "flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-semibold font-sans transition-colors",
              filtre === f.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-1/2" />
              <div className="h-24 bg-gray-100 rounded" />
              <div className="h-24 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500 font-sans">
          Impossible de charger les actions.{" "}
          <button type="button" onClick={load} className="text-brand-orange font-semibold hover:underline">
            Réessayer
          </button>
        </div>
      ) : actions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-sm text-gray-400 font-sans">
          {filtre === "en_attente" ? "Aucune proposition en attente." : "Aucune action dans cette liste."}
        </div>
      ) : (
        <div className="space-y-4">
          {actions.map((a) => (
            <article key={a.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">
              <header>
                <p className="font-display font-bold text-gray-900">
                  {a.type === "description_produit" ? "Nouvelle description" : a.type}
                  {a.produit_nom && <> · {a.produit_nom}</>}
                </p>
                <p className="text-xs text-gray-400 font-sans mt-0.5">
                  Proposée par {a.agent} ·{" "}
                  {new Date(a.created_at).toLocaleString("fr-CI", { dateStyle: "short", timeStyle: "short" })}
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Apercu titre="Avant (en ligne)" texte={a.description_actuelle} tone="avant" />
                <Apercu titre="Après (proposée)" texte={a.description_proposee} tone="apres" />
              </div>

              {a.statut === "en_attente" && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === a.id}
                    onClick={() => decide(a.id, "refuser")}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 min-h-[44px]"
                  >
                    <X size={16} /> Refuser
                  </button>
                  <button
                    type="button"
                    disabled={busyId === a.id}
                    onClick={() => decide(a.id, "valider")}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-cash text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 min-h-[44px]"
                  >
                    <Check size={16} /> Valider
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
