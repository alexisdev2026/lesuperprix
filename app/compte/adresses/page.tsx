"use client";

import { useState, useEffect } from "react";
import { MapPin, Plus, Pencil, Trash2 } from "@/lib/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/auth";
import { usersApi } from "@/lib/api";

interface Adresse {
  id: string;
  label: "Maison" | "Bureau" | "Autre";
  commune: string;
  quartier: string;
  phone: string;
  isDefault: boolean;
}

const COMMUNES = [
  "Abobo",
  "Adjame",
  "Attecoubet",
  "Cocody",
  "Koumassi",
  "Marcory",
  "Plateau",
  "Port-Bouet",
  "Treichville",
  "Yopougon",
  "Bouake",
  "Yamoussoukro",
  "San-Pedro",
  "Daloa",
  "Korhogo",
];

export default function AdressesPage() {
  const token = useAuthStore((s) => s.token);
  const [adresses, setAdresses] = useState<Adresse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Adresse | null>(null);
  const [form, setForm] = useState({
    label: "Maison" as Adresse["label"],
    commune: "",
    quartier: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    usersApi
      .getAddresses(token)
      .then((res) =>
        setAdresses((res as { data: Adresse[] }).data ?? [])
      )
      .catch(() => { /* backend non disponible — liste vide */ })
      .finally(() => setLoading(false));
  }, [token]);

  const openNew = () => {
    setEditing(null);
    setForm({ label: "Maison", commune: "", quartier: "", phone: "" });
    setModalOpen(true);
  };

  const openEdit = (a: Adresse) => {
    setEditing(a);
    setForm({
      label: a.label,
      commune: a.commune,
      quartier: a.quartier,
      phone: a.phone,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!token) return;
    setSaving(true);
    try {
      if (editing) {
        // L'API ne fournit pas encore de PATCH — on met a jour localement
        setAdresses((prev) =>
          prev.map((a) => (a.id === editing.id ? { ...a, ...form } : a))
        );
      } else {
        await usersApi.createAddress(token, form);
        const res = await usersApi.getAddresses(token);
        setAdresses((res as { data: Adresse[] }).data ?? []);
      }
      setModalOpen(false);
    } catch {
      // Echec silencieux — l'utilisateur peut reessayer
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!token) return;
    try {
      await usersApi.deleteAddress(token, id);
      setAdresses((prev) => prev.filter((a) => a.id !== id));
    } catch {
      // Echec silencieux
    }
  };

  if (loading)
    return (
      <div className="p-8 text-center text-gray-400">Chargement...</div>
    );
  if (error)
    return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-xl md:text-2xl font-bold text-gray-900">
          Mes adresses
        </h1>
        <Button variant="primary" size="sm" onClick={openNew}>
          <Plus className="w-4 h-4 mr-1" /> Ajouter
        </Button>
      </div>

      {adresses.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucune adresse enregistree</p>
        </div>
      ) : (
        <div className="space-y-4">
          {adresses.map((a) => (
            <div
              key={a.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 text-brand-orange mt-0.5 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-bold text-gray-900">
                        {a.label}
                      </span>
                      {a.isDefault && (
                        <span className="text-xs bg-brand-orange/10 text-brand-orange px-2 py-0.5 rounded-full">
                          Par defaut
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">
                      {a.commune} — {a.quartier}
                    </p>
                    <p className="text-sm text-gray-500">{a.phone}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEdit(a)}
                    aria-label="Modifier"
                    className="p-1.5 text-gray-400 hover:text-brand-orange transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => remove(a.id)}
                    aria-label="Supprimer"
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier l'adresse" : "Nouvelle adresse"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label
            </label>
            <select
              value={form.label}
              onChange={(e) =>
                setForm({ ...form, label: e.target.value as Adresse["label"] })
              }
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
            >
              {["Maison", "Bureau", "Autre"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Commune
            </label>
            <select
              value={form.commune}
              onChange={(e) => setForm({ ...form, commune: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
            >
              <option value="">Choisir une commune</option>
              {COMMUNES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quartier / Adresse
            </label>
            <textarea
              value={form.quartier}
              onChange={(e) => setForm({ ...form, quartier: e.target.value })}
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telephone
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+225 XX XX XX XX XX"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={save}
            disabled={saving}
            className="w-full"
          >
            {saving
              ? "Enregistrement..."
              : editing
              ? "Enregistrer"
              : "Ajouter l'adresse"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
