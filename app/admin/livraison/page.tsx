"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Truck } from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";
import { formatFCFA } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ShippingZone {
  id: string;
  zone: string;
  label: string;
  standard: number;
  express: number;
  delay: string;
}

interface ZoneForm {
  zone: string;
  label: string;
  standard: string;
  express: string;
  delay: string;
}

const EMPTY_FORM: ZoneForm = {
  zone: "",
  label: "",
  standard: "",
  express: "",
  delay: "",
};

function validate(form: ZoneForm): Partial<Record<keyof ZoneForm, string>> {
  const errors: Partial<Record<keyof ZoneForm, string>> = {};
  if (!form.zone.trim()) errors.zone = "Identifiant requis";
  if (/\s/.test(form.zone)) errors.zone = "Pas d'espaces (ex: abidjan)";
  if (!form.label.trim()) errors.label = "Nom d'affichage requis";
  const std = Number(form.standard);
  if (isNaN(std) || std < 0) errors.standard = "Montant invalide";
  const exp = Number(form.express);
  if (isNaN(exp) || exp < 0) errors.express = "Montant invalide";
  if (!form.delay.trim()) errors.delay = "Delai requis (ex: 24h)";
  return errors;
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-200 rounded w-full" />
        </td>
      ))}
    </tr>
  );
}

export default function AdminLivraisonPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();

  const [zones, setZones] = useState<ShippingZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ShippingZone | null>(null);
  const [form, setForm] = useState<ZoneForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ZoneForm, string>>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ShippingZone | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchZones = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getShippingZones(token);
      const raw = res as { data: ShippingZone[] } | ShippingZone[];
      setZones(Array.isArray(raw) ? raw : raw.data ?? []);
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchZones();
  }, [fetchZones]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (z: ShippingZone) => {
    setEditTarget(z);
    setForm({
      zone: z.zone,
      label: z.label,
      standard: String(z.standard),
      express: String(z.express),
      delay: z.delay,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    if (!token) return;
    setSaving(true);
    try {
      const payload = {
        zone: form.zone.trim().toLowerCase(),
        label: form.label.trim(),
        standard: Number(form.standard),
        express: Number(form.express),
        delay: form.delay.trim(),
      };
      if (editTarget) {
        await adminApi.updateShippingZone(token, editTarget.id, payload);
        show("Zone modifiee", "success");
      } else {
        await adminApi.createShippingZone(token, payload);
        show("Zone creee", "success");
      }
      setModalOpen(false);
      await fetchZones();
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !token) return;
    setDeleting(true);
    try {
      await adminApi.deleteShippingZone(token, deleteTarget.id);
      show("Zone supprimee", "success");
      setDeleteTarget(null);
      await fetchZones();
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setDeleting(false);
    }
  };

  const field = (
    id: string,
    label: string,
    key: keyof ZoneForm,
    props?: React.InputHTMLAttributes<HTMLInputElement>
  ) => (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={form[key]}
        onChange={(e) => {
          const val = e.target.value;
          setForm((prev) => ({ ...prev, [key]: val }));
        }}
        className={cn(
          "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
          formErrors[key] ? "border-red-400" : "border-gray-200"
        )}
        {...props}
      />
      {formErrors[key] && (
        <p className="text-xs text-red-500 mt-1 font-sans">{formErrors[key]}</p>
      )}
    </div>
  );

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* En-tete */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Zones de livraison
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Configurez les tarifs et delais de livraison par zone geographique.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openCreate} aria-label="Nouvelle zone de livraison">
          <Plus size={16} />
          Nouvelle zone
        </Button>
      </div>

      {/* Rappel gratuite */}
      <div className="flex items-start gap-3 bg-[#E8F5E9] border border-[#A5D6A7] rounded-xl px-4 py-3">
        <Truck size={18} className="text-[#1B5E20] flex-shrink-0 mt-0.5" />
        <p className="text-sm font-sans text-[#1B5E20]">
          <strong>Rappel :</strong> la livraison Standard est gratuite pour toute commande superieure ou egale a 5 000 FCFA.
          Cette regle est appliquee cote serveur.
        </p>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-10 text-center">
          <p className="text-sm font-sans text-red-600">{error}</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={fetchZones}>
            Reessayer
          </Button>
        </div>
      )}

      {/* Skeleton */}
      {!error && loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Zone", "Label", "Standard", "Express", "Delai", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty */}
      {!error && !loading && zones.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-14 text-center">
          <Truck size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-sans">Aucune zone de livraison configuree</p>
        </div>
      )}

      {/* Table desktop */}
      {!error && !loading && zones.length > 0 && (
        <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["Zone", "Label", "Standard", "Express", "Delai", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {zones.map((z) => (
                  <tr key={z.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-mono">{z.zone}</code>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-gray-900">{z.label}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {z.standard === 0 ? (
                        <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Gratuit</span>
                      ) : (
                        <span className="font-display font-bold text-brand-orange">{formatFCFA(z.standard)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-display font-bold text-brand-navy">{formatFCFA(z.express)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-semibold">{z.delay}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(z)} aria-label={`Modifier zone ${z.label}`} className="p-1.5 rounded-lg text-gray-500 hover:text-brand-navy hover:bg-gray-100 transition-colors"><Pencil size={15} /></button>
                        <button onClick={() => setDeleteTarget(z)} aria-label={`Supprimer zone ${z.label}`} className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cards mobile */}
      {!error && !loading && zones.length > 0 && (
        <div className="md:hidden space-y-3">
          {zones.map((z) => (
            <div key={z.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">{z.label}</p>
                  <code className="text-xs text-gray-400 font-mono">{z.zone}</code>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-semibold flex-shrink-0">{z.delay}</span>
              </div>

              {/* Tarifs */}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-50 rounded-lg px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-400 mb-1">Standard</p>
                  {z.standard === 0 ? (
                    <span className="text-xs font-semibold text-green-700">Gratuit</span>
                  ) : (
                    <span className="font-display font-bold text-brand-orange text-sm">{formatFCFA(z.standard)}</span>
                  )}
                </div>
                <div className="bg-gray-50 rounded-lg px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-400 mb-1">Express</p>
                  <span className="font-display font-bold text-brand-navy text-sm">{formatFCFA(z.express)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-1 border-t border-gray-50">
                <button
                  onClick={() => openEdit(z)}
                  aria-label={`Modifier zone ${z.label}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold font-sans text-brand-navy hover:bg-blue-50 transition-colors border border-gray-200"
                >
                  <Pencil size={13} />
                  Modifier
                </button>
                <button
                  onClick={() => setDeleteTarget(z)}
                  aria-label={`Supprimer zone ${z.label}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold font-sans text-red-600 hover:bg-red-50 transition-colors border border-gray-200"
                >
                  <Trash2 size={13} />
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal creation / modification */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "Modifier la zone" : "Nouvelle zone de livraison"}
        size="md"
      >
        <div className="space-y-4">
          {/* Zone + Label */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field("zone-id", "Identifiant zone *", "zone", {
              placeholder: "ex: abidjan",
              disabled: !!editTarget,
              className: editTarget
                ? "bg-gray-50 cursor-not-allowed opacity-60"
                : undefined,
            })}
            {field("zone-label", "Nom affiche *", "label", {
              placeholder: "ex: Abidjan",
            })}
          </div>

          {/* Standard + Express */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="zone-std" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Tarif Standard (FCFA) <span className="text-red-500">*</span>
              </label>
              <input
                id="zone-std"
                type="number"
                min={0}
                value={form.standard}
                onChange={(e) => setForm((prev) => ({ ...prev, standard: e.target.value }))}
                placeholder="ex: 1000"
                className={cn(
                  "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  formErrors.standard ? "border-red-400" : "border-gray-200"
                )}
              />
              {formErrors.standard && (
                <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.standard}</p>
              )}
              <p className="text-xs text-gray-400 mt-1 font-sans">
                Saisir 0 pour gratuit
              </p>
            </div>

            <div>
              <label htmlFor="zone-exp" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Tarif Express (FCFA) <span className="text-red-500">*</span>
              </label>
              <input
                id="zone-exp"
                type="number"
                min={0}
                value={form.express}
                onChange={(e) => setForm((prev) => ({ ...prev, express: e.target.value }))}
                placeholder="ex: 2000"
                className={cn(
                  "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  formErrors.express ? "border-red-400" : "border-gray-200"
                )}
              />
              {formErrors.express && (
                <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.express}</p>
              )}
            </div>
          </div>

          {/* Delai */}
          {field("zone-delay", "Delai de livraison *", "delay", {
            placeholder: "ex: 24h ou J+3",
          })}

          {/* Info paiement */}
          <div className="bg-[#E8F5E9] rounded-xl px-3 py-2.5 text-xs font-sans text-[#1B5E20]">
            Les frais de livraison sont encaisses en cash par le livreur avec le montant de la commande.
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="primary" size="md" onClick={handleSubmit} loading={saving}>
              {editTarget ? "Enregistrer" : "Creer la zone"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal confirmation suppression */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer la zone"
        size="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-sm font-semibold text-red-800">{deleteTarget.label}</p>
              <div className="flex gap-4 mt-1 text-xs text-red-600">
                <span>Standard : {formatFCFA(deleteTarget.standard)}</span>
                <span>Express : {formatFCFA(deleteTarget.express)}</span>
              </div>
            </div>
            <p className="text-sm font-sans text-gray-700">
              Cette zone sera supprimee. Les commandes deja passees ne seront pas affectees.
            </p>
            <div className="flex gap-3 justify-end pt-1">
              <Button variant="ghost" size="md" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Annuler
              </Button>
              <Button
                variant="primary"
                size="md"
                className="bg-red-600 hover:bg-red-700"
                onClick={confirmDelete}
                loading={deleting}
              >
                <Trash2 size={15} />
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
