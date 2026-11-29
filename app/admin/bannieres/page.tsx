"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Image, ToggleLeft, ToggleRight, Upload, Pencil } from "@/lib/icons";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { useAuthStore } from "@/store/auth";
import { adminApi, uploadFile } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Banner {
  id: string;
  type: string;
  bg: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  link: string;
  emoji?: string;
  active: boolean;
  order: number;
  imageUrl?: string;
}

interface BannerForm {
  type: string;
  bg: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  link: string;
  emoji: string;
  order: string;
  imageUrl: string;
}

const EMPTY_FORM: BannerForm = {
  type: "HERO",
  bg: "from-brand-navy to-brand-orange",
  title: "",
  subtitle: "",
  ctaLabel: "",
  link: "",
  emoji: "",
  order: "1",
  imageUrl: "",
};

const BANNER_TYPES = ["HERO", "PROMO", "FLASH", "SIDEBAR", "TICKER"] as const;

function validate(form: BannerForm): Partial<Record<keyof BannerForm, string>> {
  const errors: Partial<Record<keyof BannerForm, string>> = {};
  if (!form.title.trim()) errors.title = "Texte requis";
  if (form.type !== "TICKER") {
    if (!form.link.trim()) errors.link = "Lien requis";
    if (!form.bg.trim()) errors.bg = "Arriere-plan requis";
  }
  const orderNum = Number(form.order);
  if (isNaN(orderNum) || orderNum < 1) errors.order = "Ordre invalide";
  return errors;
}

function BannerPreview({ banner }: { banner: Pick<Banner, "bg" | "title" | "subtitle" | "emoji" | "ctaLabel" | "imageUrl"> }) {
  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden p-4 min-h-[80px] flex flex-col justify-center",
        !banner.imageUrl && `bg-gradient-to-r ${banner.bg}`
      )}
      style={banner.imageUrl ? {
        backgroundImage: `url(${banner.imageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      } : undefined}
    >
      <div className="flex items-center gap-2">
        {banner.emoji && <span className="text-2xl">{banner.emoji}</span>}
        <div>
          <p className="text-white font-display font-bold text-sm leading-tight">
            {banner.title || "Titre de la banniere"}
          </p>
          {banner.subtitle && (
            <p className="text-white/80 text-xs font-sans mt-0.5">{banner.subtitle}</p>
          )}
        </div>
      </div>
      {banner.ctaLabel && (
        <span className="mt-2 inline-block self-start bg-white/20 text-white text-xs font-semibold px-2 py-1 rounded-lg">
          {banner.ctaLabel}
        </span>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse bg-white rounded-xl border border-gray-100 p-4 space-y-3">
      <div className="h-20 bg-gray-200 rounded-xl" />
      <div className="flex items-center justify-between">
        <div className="h-4 bg-gray-200 rounded w-24" />
        <div className="h-6 bg-gray-200 rounded w-16" />
      </div>
    </div>
  );
}

export default function AdminBannierePage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof BannerForm, string>>>({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchBanners = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getBanners(token);
      const raw = res as { data: Banner[] } | Banner[];
      setBanners(Array.isArray(raw) ? raw : raw.data ?? []);
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setUploadError(null);
    setModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditTarget(banner);
    setForm({
      type:     banner.type,
      bg:       banner.bg,
      title:    banner.title,
      subtitle: banner.subtitle ?? "",
      ctaLabel: banner.ctaLabel ?? "",
      link:     banner.link,
      emoji:    banner.emoji ?? "",
      order:    String(banner.order),
      imageUrl: banner.imageUrl ?? "",
    });
    setFormErrors({});
    setUploadError(null);
    setModalOpen(true);
  };

  const handleToggle = async (banner: Banner) => {
    if (!token) return;
    setTogglingId(banner.id);
    try {
      await adminApi.updateBanner(token, banner.id, { active: !banner.active });
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, active: !b.active } : b))
      );
      show(
        banner.active ? "Banniere desactivee" : "Banniere activee",
        banner.active ? "error" : "success"
      );
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setTogglingId(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { url } = await uploadFile(token, file);
      const base = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ?? "http://localhost:3001";
      setForm((prev) => ({ ...prev, imageUrl: `${base}${url}` }));
    } catch (err) {
      setUploadError((err as Error).message ?? "Erreur lors de l'upload");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async () => {
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    if (!token) return;
    setSaving(true);
    const isTicker = form.type === "TICKER";
    const payload = {
      type:     form.type,
      bg:       isTicker ? "" : form.bg,
      title:    form.title,
      subtitle: isTicker ? undefined : (form.subtitle || undefined),
      ctaLabel: isTicker ? undefined : (form.ctaLabel || undefined),
      link:     isTicker ? "/" : form.link,
      emoji:    isTicker ? undefined : (form.emoji || undefined),
      order:    Number(form.order),
      imageUrl: isTicker ? undefined : (form.imageUrl || undefined),
    };
    try {
      if (editTarget) {
        await adminApi.updateBanner(token, editTarget.id, payload);
        show("Banniere modifiee", "success");
      } else {
        await adminApi.createBanner(token, { ...payload, active: true });
        show("Banniere creee", "success");
      }
      setModalOpen(false);
      setEditTarget(null);
      await fetchBanners();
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
      await adminApi.deleteBanner(token, deleteTarget.id);
      show("Banniere supprimee", "success");
      setDeleteTarget(null);
      await fetchBanners();
    } catch (e) {
      show((e as Error).message ?? "Erreur", "error");
    } finally {
      setDeleting(false);
    }
  };

  const sorted = [...banners].sort((a, b) => a.order - b.order);

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* En-tete */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Bannieres
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Gerez les bannieres affichees sur la page d'accueil.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openCreate} aria-label="Nouvelle banniere">
          <Plus size={16} />
          Nouvelle banniere
        </Button>
      </div>

      {/* Grille de cartes */}
      {error ? (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-10 text-center">
          <p className="text-sm font-sans text-red-600">{error}</p>
          <Button variant="ghost" size="sm" className="mt-3" onClick={fetchBanners}>
            Reessayer
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : sorted.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 px-6 py-14 text-center">
          <Image size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-400 font-sans">Aucune banniere configuree</p>
          <Button variant="primary" size="sm" className="mt-4" onClick={openCreate}>
            Creer la premiere banniere
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((banner) => (
            <div
              key={banner.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
            >
              {/* Apercu */}
              <div className="p-3">
                <BannerPreview banner={banner} />
              </div>

              {/* Meta */}
              <div className="px-4 pb-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold font-sans text-gray-900 truncate">
                      {banner.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-sans">
                        {banner.type}
                      </span>
                      <span className="text-xs text-gray-400 font-sans">
                        Ordre #{banner.order}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "flex-shrink-0 text-xs font-semibold px-2 py-1 rounded-full",
                      banner.active
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    )}
                  >
                    {banner.active ? "Active" : "Inactive"}
                  </span>
                </div>

                {banner.link && (
                  <p className="text-xs text-gray-400 font-sans truncate">
                    Lien : {banner.link}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
                  <button
                    onClick={() => openEdit(banner)}
                    aria-label={`Modifier ${banner.title}`}
                    className="flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-lg text-xs font-semibold font-sans text-brand-navy hover:bg-blue-50 transition-colors"
                  >
                    <Pencil size={13} />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleToggle(banner)}
                    disabled={togglingId === banner.id}
                    aria-label={banner.active ? `Desactiver ${banner.title}` : `Activer ${banner.title}`}
                    className={cn(
                      "flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-lg text-xs font-semibold font-sans transition-colors",
                      banner.active
                        ? "text-red-600 hover:bg-red-50"
                        : "text-green-700 hover:bg-green-50"
                    )}
                  >
                    {banner.active ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                    {togglingId === banner.id ? "..." : banner.active ? "Desactiver" : "Activer"}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(banner)}
                    aria-label={`Supprimer ${banner.title}`}
                    className="flex items-center gap-1.5 flex-1 justify-center py-1.5 rounded-lg text-xs font-semibold font-sans text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal creation */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        title={editTarget ? "Modifier la banniere" : "Nouvelle banniere"}
        size="lg"
      >
        <div className="space-y-4">
          {/* Apercu live — masqué pour TICKER */}
          {form.type !== "TICKER" && (
            <div>
              <p className="text-xs font-semibold text-gray-500 font-sans uppercase tracking-wide mb-2">
                Apercu
              </p>
              <BannerPreview banner={form} />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Type
              </label>
              <div className="flex flex-wrap gap-2">
                {BANNER_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, type: t }))}
                    className={cn(
                      "px-3 py-2 rounded-lg text-xs font-semibold font-sans border transition-colors",
                      form.type === t
                        ? "bg-brand-navy text-white border-brand-navy"
                        : "bg-white text-gray-600 border-gray-200 hover:border-brand-navy"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Ordre */}
            <div>
              <label htmlFor="banner-order" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Ordre d'affichage
              </label>
              <input
                id="banner-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => { setForm((prev) => ({ ...prev, order: e.target.value })); setFormErrors((prev) => ({ ...prev, order: undefined })); }}
                className={cn(
                  "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  formErrors.order ? "border-red-400" : "border-gray-200"
                )}
              />
              {formErrors.order && (
                <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.order}</p>
              )}
            </div>
          </div>

          {/* Titre / Message ticker */}
          <div>
            <label htmlFor="banner-title" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
              {form.type === "TICKER" ? "Message" : "Titre"} <span className="text-red-500">*</span>
            </label>
            <input
              id="banner-title"
              type="text"
              value={form.title}
              onChange={(e) => { setForm((prev) => ({ ...prev, title: e.target.value })); setFormErrors((prev) => ({ ...prev, title: undefined })); }}
              placeholder={form.type === "TICKER" ? "Ex : Livraison express 24h à Abidjan" : "Ex : Soldes de saison"}
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                formErrors.title ? "border-red-400" : "border-gray-200"
              )}
            />
            {formErrors.title && <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.title}</p>}
            {form.type === "TICKER" && (
              <p className="text-xs text-gray-400 mt-1 font-sans">Ce texte défilera dans la barre du haut du site.</p>
            )}
          </div>

          {/* Champs uniquement pour les types non-TICKER */}
          {form.type !== "TICKER" && (<>
            {/* Sous-titre */}
            <div>
              <label htmlFor="banner-subtitle" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Sous-titre
              </label>
              <input
                id="banner-subtitle"
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder="Ex : Jusqu'a -50% sur des milliers d'articles"
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Emoji */}
              <div>
                <label htmlFor="banner-emoji" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">Emoji</label>
                <input
                  id="banner-emoji"
                  type="text"
                  value={form.emoji}
                  onChange={(e) => setForm((prev) => ({ ...prev, emoji: e.target.value }))}
                  placeholder="Ex : 🛍️"
                  maxLength={4}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                />
              </div>
              {/* CTA Label */}
              <div>
                <label htmlFor="banner-cta" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">Texte du bouton (CTA)</label>
                <input
                  id="banner-cta"
                  type="text"
                  value={form.ctaLabel}
                  onChange={(e) => setForm((prev) => ({ ...prev, ctaLabel: e.target.value }))}
                  placeholder="Ex : Decouvrir"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                />
              </div>
            </div>

            {/* Lien */}
            <div>
              <label htmlFor="banner-link" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Lien (URL) <span className="text-red-500">*</span>
              </label>
              <input
                id="banner-link"
                type="text"
                value={form.link}
                onChange={(e) => { setForm((prev) => ({ ...prev, link: e.target.value })); setFormErrors((prev) => ({ ...prev, link: undefined })); }}
                placeholder="Ex : /ventes-flash"
                className={cn(
                  "w-full border rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                  formErrors.link ? "border-red-400" : "border-gray-200"
                )}
              />
              {formErrors.link && <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.link}</p>}
            </div>

            {/* Image de fond */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Image de fond <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <div className="space-y-2">
                {form.imageUrl && (
                  <div className="relative">
                    <img src={form.imageUrl} alt="Apercu" className="w-full h-24 object-cover rounded-xl border border-gray-200" />
                    <button type="button" onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600" aria-label="Supprimer l'image">×</button>
                  </div>
                )}
                {!form.imageUrl && (
                  <label className={cn("flex items-center justify-center gap-2 w-full border-2 border-dashed rounded-xl px-3 py-4 cursor-pointer transition-colors", uploading ? "border-gray-200 bg-gray-50" : "border-gray-300 hover:border-brand-navy hover:bg-brand-navy/5")}>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={handleFileChange} />
                    {uploading ? <span className="text-sm text-gray-500 font-sans">Envoi en cours...</span> : <><Upload size={16} className="text-gray-400" /><span className="text-sm text-gray-500 font-sans">Cliquer pour uploader (JPEG, PNG, WebP — max 5MB)</span></>}
                  </label>
                )}
                {uploadError && <p className="text-xs text-red-500 font-sans">{uploadError}</p>}
              </div>
            </div>

            {/* Background */}
            <div>
              <label htmlFor="banner-bg" className="block text-sm font-semibold text-gray-700 font-sans mb-1.5">
                Classe CSS arriere-plan <span className="text-red-500">*</span>
              </label>
              <input
                id="banner-bg"
                type="text"
                value={form.bg}
                onChange={(e) => { setForm((prev) => ({ ...prev, bg: e.target.value })); setFormErrors((prev) => ({ ...prev, bg: undefined })); }}
                placeholder="Ex : from-brand-navy to-brand-orange"
                className={cn("w-full border rounded-xl px-3 py-2.5 text-sm font-sans font-mono focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange", formErrors.bg ? "border-red-400" : "border-gray-200")}
              />
              {formErrors.bg && <p className="text-xs text-red-500 mt-1 font-sans">{formErrors.bg}</p>}
              <p className="text-xs text-gray-400 mt-1 font-sans">Classes Tailwind pour le degradé (ex : from-blue-900 to-blue-600)</p>
            </div>
          </>)}

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="primary" size="md" onClick={handleSubmit} loading={saving}>
              {editTarget ? "Enregistrer" : "Creer la banniere"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal confirmation suppression */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer la banniere"
        size="sm"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-sm font-semibold text-red-800">{deleteTarget.title}</p>
              <p className="text-xs text-red-600 mt-0.5">Type : {deleteTarget.type}</p>
            </div>
            <p className="text-sm font-sans text-gray-700">
              Cette banniere sera definitivement supprimee. Cette action est irreversible.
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
