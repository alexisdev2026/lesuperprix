"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, ChevronRight } from "@/lib/icons";
import CategoryIcon from "@/components/ui/CategoryIcon";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types locaux
// ---------------------------------------------------------------------------

interface SubCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  parentId: string;
  productCount: number;
  parent?: { id: string; name: string; slug: string };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

interface SubCategoryForm {
  name: string;
  slug: string;
  icon: string;
  parentId: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const EMPTY_FORM: SubCategoryForm = { name: "", slug: "", icon: "", parentId: "" };

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[éèê]/g, "e")
    .replace(/[àâ]/g, "a")
    .replace(/[ùû]/g, "u")
    .replace(/[îï]/g, "i")
    .replace(/[ôö]/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

function validate(form: SubCategoryForm): Partial<Record<keyof SubCategoryForm, string>> {
  const errors: Partial<Record<keyof SubCategoryForm, string>> = {};
  if (form.name.trim().length < 2) errors.name = "Minimum 2 caracteres";
  if (form.slug.trim().length < 2) errors.slug = "Minimum 2 caracteres";
  if (form.icon.trim().length < 1) errors.icon = "Icone requise";
  if (!form.parentId) errors.parentId = "Categorie parente requise";
  return errors;
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3">
        <div className="w-8 h-8 bg-gray-200 rounded-full" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 bg-gray-200 rounded w-32" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 bg-gray-200 rounded w-24" />
      </td>
      <td className="px-4 py-3">
        <div className="h-5 bg-gray-200 rounded w-28" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 bg-gray-200 rounded w-10" />
      </td>
      <td className="px-4 py-3">
        <div className="h-7 bg-gray-200 rounded w-20 ml-auto" />
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// Page principale
// ---------------------------------------------------------------------------

export default function AdminSousCategoriesPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();

  // --- Données ---
  const [subcategories, setSubcategories] = useState<SubCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Modal creation / modification ---
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SubCategory | null>(null);
  const [form, setForm] = useState<SubCategoryForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof SubCategoryForm, string>>>({});
  const [saving, setSaving] = useState(false);

  // --- Modal suppression ---
  const [deleteTarget, setDeleteTarget] = useState<SubCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  // --- Chargement ---

  const fetchSubcategories = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getAllSubcategories(token) as unknown;
      const typed = res as { data?: SubCategory[] } | SubCategory[];
      setSubcategories(Array.isArray(typed) ? typed : (typed as { data?: SubCategory[] }).data ?? []);
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await adminApi.getCategories() as unknown;
      const typed = res as { data?: Category[] } | Category[];
      setCategories(Array.isArray(typed) ? typed : (typed as { data?: Category[] }).data ?? []);
    } catch {
      // pas bloquant, le select sera vide
    }
  }, []);

  useEffect(() => {
    fetchSubcategories();
    fetchCategories();
  }, [fetchSubcategories, fetchCategories]);

  // --- Actions sur le formulaire ---

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (sub: SubCategory) => {
    setEditTarget(sub);
    setForm({ name: sub.name, slug: sub.slug, icon: sub.icon, parentId: sub.parentId });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleNameChange = (value: string) => {
    setForm((prev) => ({ ...prev, name: value, slug: slugify(value) }));
    setFormErrors((prev) => ({ ...prev, name: undefined, slug: undefined }));
  };

  const handleSlugChange = (value: string) => {
    setForm((prev) => ({ ...prev, slug: slugify(value) }));
    setFormErrors((prev) => ({ ...prev, slug: undefined }));
  };

  const handleIconChange = (value: string) => {
    setForm((prev) => ({ ...prev, icon: value }));
    setFormErrors((prev) => ({ ...prev, icon: undefined }));
  };

  const handleParentChange = (value: string) => {
    setForm((prev) => ({ ...prev, parentId: value }));
    setFormErrors((prev) => ({ ...prev, parentId: undefined }));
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
      if (editTarget) {
        await adminApi.updateSubcategory(token, editTarget.id, {
          name: form.name,
          slug: form.slug,
          icon: form.icon,
        });
        show("Sous-categorie modifiee", "success");
      } else {
        await adminApi.createSubcategory(token, form.parentId, {
          name: form.name,
          slug: form.slug,
          icon: form.icon,
        });
        show("Sous-categorie creee", "success");
      }
      setModalOpen(false);
      await fetchSubcategories();
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setSaving(false);
    }
  };

  // --- Suppression ---

  const confirmDelete = async () => {
    if (!deleteTarget || !token) return;
    setDeleting(true);
    try {
      await adminApi.deleteSubcategory(token, deleteTarget.id);
      show("Sous-categorie supprimee", "success");
      setDeleteTarget(null);
      await fetchSubcategories();
    } catch (e) {
      show((e as Error).message ?? "Erreur lors de la suppression", "error");
    } finally {
      setDeleting(false);
    }
  };

  // --- Utilitaires UI ---

  const inputCls = (err?: string) =>
    cn(
      "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
      err ? "border-red-400" : "border-gray-200"
    );

  const parentName = (sub: SubCategory) =>
    sub.parent?.name ?? categories.find((c) => c.id === sub.parentId)?.name ?? sub.parentId;

  // ---------------------------------------------------------------------------
  // Rendu
  // ---------------------------------------------------------------------------

  return (
    <div className="p-4 md:p-8 space-y-6">

      {/* En-tete */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Sous-categories
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Gerez les sous-categories rattachees aux categories parentes.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openCreate} aria-label="Nouvelle sous-categorie">
          <Plus size={16} />
          Nouvelle sous-categorie
        </Button>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-10 text-center">
          <p className="text-sm font-sans text-red-600">{error}</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={fetchSubcategories}>
            Reessayer
          </Button>
        </div>
      )}

      {/* Skeleton */}
      {!error && loading && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Icone", "Nom", "Slug", "Parent", "Produits", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty */}
      {!error && !loading && subcategories.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-14 text-center">
          <ChevronRight size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-sans">Aucune sous-categorie trouvee</p>
        </div>
      )}

      {/* Table desktop */}
      {!error && !loading && subcategories.length > 0 && (
        <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Icone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Parent</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Produits</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {subcategories.map((sub) => (
                <tr key={sub.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><CategoryIcon icon={sub.icon} size={22} className="text-gray-700" /></td>
                  <td className="px-4 py-3"><span className="font-semibold text-gray-900">{sub.name}</span></td>
                  <td className="px-4 py-3"><code className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{sub.slug}</code></td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-navy bg-blue-50 px-2 py-0.5 rounded-full">
                      <ChevronRight size={12} className="flex-shrink-0" />
                      {parentName(sub)}
                    </span>
                  </td>
                  <td className="px-4 py-3"><span className="text-gray-700">{sub.productCount ?? 0}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(sub)} aria-label={`Modifier ${sub.name}`} className="p-1.5 rounded-lg text-gray-500 hover:text-brand-navy hover:bg-gray-100 transition-colors"><Pencil size={15} /></button>
                      <button onClick={() => setDeleteTarget(sub)} aria-label={`Supprimer ${sub.name}`} className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cards mobile */}
      {!error && !loading && subcategories.length > 0 && (
        <div className="md:hidden space-y-3">
          {subcategories.map((sub) => (
            <div key={sub.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <CategoryIcon icon={sub.icon} size={20} className="text-gray-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900">{sub.name}</p>
                    <code className="text-xs text-gray-400 font-mono">{sub.slug}</code>
                  </div>
                </div>
                <span className="flex-shrink-0 bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-1 rounded-full">
                  {sub.productCount ?? 0} prod.
                </span>
              </div>

              <div className="mt-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-navy bg-blue-50 px-2 py-0.5 rounded-full">
                  <ChevronRight size={12} className="flex-shrink-0" />
                  {parentName(sub)}
                </span>
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                <button
                  onClick={() => openEdit(sub)}
                  aria-label={`Modifier ${sub.name}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold font-sans text-brand-navy hover:bg-blue-50 transition-colors border border-gray-200"
                >
                  <Pencil size={13} />
                  Modifier
                </button>
                <button
                  onClick={() => setDeleteTarget(sub)}
                  aria-label={`Supprimer ${sub.name}`}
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

      {/* ------------------------------------------------------------------ */}
      {/* Modal creation / modification                                        */}
      {/* ------------------------------------------------------------------ */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "Modifier la sous-categorie" : "Nouvelle sous-categorie"}
        size="md"
      >
        <div className="space-y-4">

          {/* Categorie parente */}
          <div>
            <label htmlFor="sub-parent" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Categorie parente <span className="text-red-500">*</span>
            </label>
            <select
              id="sub-parent"
              value={form.parentId}
              onChange={(e) => handleParentChange(e.target.value)}
              className={inputCls(formErrors.parentId)}
              disabled={!!editTarget}
            >
              <option value="">Choisir une categorie...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {formErrors.parentId && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.parentId}</p>
            )}
            {editTarget && (
              <p className="text-xs text-gray-400 mt-1 font-sans">
                La categorie parente ne peut pas etre modifiee apres creation.
              </p>
            )}
          </div>

          {/* Nom */}
          <div>
            <label htmlFor="sub-name" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              id="sub-name"
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ex : Smartphones Android"
              className={inputCls(formErrors.name)}
            />
            {formErrors.name && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.name}</p>
            )}
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="sub-slug" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              id="sub-slug"
              type="text"
              value={form.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="smartphones-android"
              className={cn(inputCls(formErrors.slug), "font-mono")}
            />
            {formErrors.slug && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.slug}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Genere automatiquement depuis le nom
            </p>
          </div>

          {/* Icone */}
          <div>
            <label htmlFor="sub-icon" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Icone <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                id="sub-icon"
                type="text"
                value={form.icon}
                onChange={(e) => handleIconChange(e.target.value)}
                placeholder="Ex: smartphone"
                className={cn(inputCls(formErrors.icon), "flex-1")}
              />
              {form.icon && (
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <CategoryIcon icon={form.icon} size={22} className="text-gray-700" />
                </div>
              )}
            </div>
            {formErrors.icon && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.icon}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 font-sans">
              Valeurs acceptees : smartphone, monitor, shirt, home, camera, etc.
            </p>
          </div>

          {/* Boutons */}
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Annuler
            </Button>
            <Button variant="primary" size="md" onClick={handleSubmit} loading={saving}>
              {editTarget ? "Enregistrer" : "Creer"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ------------------------------------------------------------------ */}
      {/* Modal confirmation suppression                                       */}
      {/* ------------------------------------------------------------------ */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer la sous-categorie"
        size="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-3">
              <CategoryIcon icon={deleteTarget.icon} size={24} className="text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">{deleteTarget.name}</p>
                <p className="text-xs text-red-600 mt-0.5 font-sans">
                  {deleteTarget.productCount ?? 0} produit(s) associe(s)
                </p>
              </div>
            </div>
            <p className="text-sm font-sans text-gray-700">
              Etes-vous sur de vouloir supprimer cette sous-categorie ? Cette action est irreversible.
            </p>
            <div className="flex gap-3 justify-end pt-1">
              <Button
                variant="ghost"
                size="md"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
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
