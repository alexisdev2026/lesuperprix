"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, LayoutGrid } from "@/lib/icons";
import CategoryIcon from "@/components/ui/CategoryIcon";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  productCount: number;
  parentId?: string | null;
}

interface CategoryForm {
  name: string;
  slug: string;
  icon: string;
}

const EMPTY_FORM: CategoryForm = { name: "", slug: "", icon: "" };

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

function validate(form: CategoryForm): Partial<Record<keyof CategoryForm, string>> {
  const errors: Partial<Record<keyof CategoryForm, string>> = {};
  if (form.name.trim().length < 2) errors.name = "Minimum 2 caracteres";
  if (form.slug.trim().length < 2) errors.slug = "Minimum 2 caracteres";
  if (form.icon.trim().length < 1) errors.icon = "Emoji requis";
  return errors;
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-4 py-3"><div className="w-8 h-8 bg-gray-200 rounded-full" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-32" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-24" /></td>
      <td className="px-4 py-3"><div className="h-4 bg-gray-200 rounded w-10" /></td>
      <td className="px-4 py-3"><div className="h-7 bg-gray-200 rounded w-20" /></td>
    </tr>
  );
}

export default function AdminCategoriesPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof CategoryForm, string>>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getCategories() as unknown;
      const typed = res as { data?: Category[] } | Category[];
      setCategories(Array.isArray(typed) ? typed : (typed as { data?: Category[] }).data ?? []);
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setForm({ name: cat.name, slug: cat.slug, icon: cat.icon });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugify(value),
    }));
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
        await adminApi.updateCategory(token, editTarget.id, form);
        show("Categorie modifiee", "success");
      } else {
        await adminApi.createCategory(token, form);
        show("Categorie creee", "success");
      }
      setModalOpen(false);
      await fetchCategories();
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
      await adminApi.deleteCategory(token, deleteTarget.id);
      show("Categorie supprimee", "success");
      setDeleteTarget(null);
      await fetchCategories();
    } catch (e) {
      show((e as Error).message ?? "Erreur lors de la suppression", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* En-tete */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Categories
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Gerez les categories de produits de la plateforme.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openCreate} aria-label="Nouvelle categorie">
          <Plus size={16} />
          Nouvelle categorie
        </Button>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-10 text-center">
          <p className="text-sm font-sans text-red-600">{error}</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={fetchCategories}>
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
                {["Icone", "Nom", "Slug", "Produits", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty */}
      {!error && !loading && categories.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-14 text-center">
          <LayoutGrid size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-sans">Aucune categorie trouvee</p>
        </div>
      )}

      {/* Table desktop */}
      {!error && !loading && categories.length > 0 && (
        <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Icone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nom</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Produits</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><CategoryIcon icon={cat.icon} size={24} className="text-gray-700" /></td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-gray-900">{cat.name}</span>
                    {cat.parentId && <span className="ml-2 text-xs text-gray-400 font-sans">Sous-cat.</span>}
                  </td>
                  <td className="px-4 py-3"><code className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{cat.slug}</code></td>
                  <td className="px-4 py-3"><span className="text-gray-700">{cat.productCount ?? 0}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(cat)} aria-label={`Modifier ${cat.name}`} className="p-1.5 rounded-lg text-gray-500 hover:text-brand-navy hover:bg-gray-100 transition-colors"><Pencil size={15} /></button>
                      <button onClick={() => setDeleteTarget(cat)} aria-label={`Supprimer ${cat.name}`} className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Cards mobile */}
      {!error && !loading && categories.length > 0 && (
        <div className="md:hidden space-y-3">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <CategoryIcon icon={cat.icon} size={22} className="text-gray-700" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900">{cat.name}</p>
                    <code className="text-xs text-gray-400 font-mono">{cat.slug}</code>
                  </div>
                </div>
                <span className="flex-shrink-0 bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-1 rounded-full">
                  {cat.productCount ?? 0} produit{(cat.productCount ?? 0) > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                <button
                  onClick={() => openEdit(cat)}
                  aria-label={`Modifier ${cat.name}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold font-sans text-brand-navy hover:bg-blue-50 transition-colors border border-gray-200"
                >
                  <Pencil size={13} />
                  Modifier
                </button>
                <button
                  onClick={() => setDeleteTarget(cat)}
                  aria-label={`Supprimer ${cat.name}`}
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
        title={editTarget ? "Modifier la categorie" : "Nouvelle categorie"}
        size="md"
      >
        <div className="space-y-4">
          {/* Nom */}
          <div>
            <label htmlFor="cat-name" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ex : Electronique"
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                formErrors.name ? "border-red-400" : "border-gray-200"
              )}
            />
            {formErrors.name && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.name}</p>
            )}
          </div>

          {/* Slug */}
          <div>
            <label htmlFor="cat-slug" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Slug <span className="text-red-500">*</span>
            </label>
            <input
              id="cat-slug"
              type="text"
              value={form.slug}
              onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
              placeholder="electronique"
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                formErrors.slug ? "border-red-400" : "border-gray-200"
              )}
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
            <label htmlFor="cat-icon" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              Icone (emoji) <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                id="cat-icon"
                type="text"
                value={form.icon}
                onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                placeholder="Ex : 📱"
                maxLength={4}
                className={cn(
                  "flex-1 border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  formErrors.icon ? "border-red-400" : "border-gray-200"
                )}
              />
              {form.icon && (
                <span className="text-4xl">{form.icon}</span>
              )}
            </div>
            {formErrors.icon && (
              <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.icon}</p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="primary" size="md" onClick={handleSubmit} loading={saving}>
              {editTarget ? "Enregistrer" : "Creer"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal confirmation suppression */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer la categorie"
        size="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-3">
              <span className="text-2xl">{deleteTarget.icon}</span>
              <div>
                <p className="text-sm font-semibold text-red-800">{deleteTarget.name}</p>
                <p className="text-xs text-red-600 mt-0.5">
                  {deleteTarget.productCount ?? 0} produit(s) associe(s)
                </p>
              </div>
            </div>
            <p className="text-sm font-sans text-gray-700">
              Etes-vous sur de vouloir supprimer cette categorie ? Cette action est irreversible.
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
