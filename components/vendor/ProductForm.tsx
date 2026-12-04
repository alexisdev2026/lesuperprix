"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { Product, Category } from "@/types";
import { categoriesApi } from "@/lib/api";
import Button from "@/components/ui/Button";

const productSchema = z.object({
  name: z.string().min(3, "Nom requis (3 car. min)"),
  description: z.string().min(10, "Description requise (10 car. min)"),
  price: z
    .number({ invalid_type_error: "Prix requis" })
    .positive("Le prix doit etre positif"),
  originalPrice: z.number().positive("Prix barre invalide").optional(),
  category: z.string().min(1, "Categorie requise"),
  stock: z
    .number({ invalid_type_error: "Stock requis" })
    .int("Doit etre un entier")
    .min(0, "Stock invalide"),
  badge: z.enum(["SALE", "NEW", "TOP", ""]).optional(),
  isFlashSale: z.boolean().optional(),
  flashSaleEndsAt: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

type FieldErrors = Partial<Record<keyof ProductFormData, string>>;

interface ProductFormProps {
  product?: Product;
  onSave: (product: Partial<Product>) => void;
  onCancel: () => void;
}

export default function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    categoriesApi.list().then((res) => {
      setCategories((res.data as Category[]).filter((c) => !c.parentId));
    }).catch(() => {});
  }, []);

  const [form, setForm] = useState<ProductFormData>({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price ?? (0 as unknown as number),
    originalPrice: product?.originalPrice,
    category: product?.category?.name ?? "",
    stock: product?.stock ?? (0 as unknown as number),
    badge: (product?.badge ?? "") as ProductFormData["badge"],
    isFlashSale: product?.isFlashSale ?? false,
    flashSaleEndsAt: product?.flashSaleEndsAt ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const handleChange = <K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const parsed = productSchema.safeParse({
      ...form,
      price: form.price === ("" as unknown as number) ? undefined : Number(form.price),
      originalPrice:
        form.originalPrice === ("" as unknown as number) || form.originalPrice === undefined
          ? undefined
          : Number(form.originalPrice),
      stock: form.stock === ("" as unknown as number) ? undefined : Number(form.stock),
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      parsed.error.errors.forEach((err) => {
        const key = err.path[0] as keyof ProductFormData;
        if (!fieldErrors[key]) fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
      setLoading(false);
      return;
    }

    const data = parsed.data;
    const selectedCategory = categories.find((c) => c.name === data.category);
    const result: Partial<Product> = {
      ...(product ?? {}),
      name: data.name,
      description: data.description,
      price: data.price,
      originalPrice: data.originalPrice,
      category: selectedCategory ?? product?.category,
      stock: data.stock,
      badge: data.badge || undefined,
      isFlashSale: data.isFlashSale,
      flashSaleEndsAt: data.isFlashSale ? data.flashSaleEndsAt : undefined,
      slug: product?.slug ?? data.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    };

    onSave(result);
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Nom */}
      <div>
        <label htmlFor="pf-name" className="block text-sm font-semibold text-gray-700 mb-1">
          Nom du produit <span className="text-red-500">*</span>
        </label>
        <input
          id="pf-name"
          type="text"
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Ex : Casque Bluetooth JBL Tune 520BT"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="pf-desc" className="block text-sm font-semibold text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="pf-desc"
          rows={3}
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Decrivez votre produit en detail..."
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition resize-none"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">{errors.description}</p>
        )}
      </div>

      {/* Prix + Prix barre */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pf-price" className="block text-sm font-semibold text-gray-700 mb-1">
            Prix (FCFA) <span className="text-red-500">*</span>
          </label>
          <input
            id="pf-price"
            type="number"
            min={0}
            value={form.price === 0 ? "" : form.price}
            onChange={(e) =>
              handleChange("price", e.target.value === "" ? (0 as unknown as number) : Number(e.target.value))
            }
            placeholder="Ex : 28500"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
          />
          {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="pf-original" className="block text-sm font-semibold text-gray-700 mb-1">
            Prix barre (FCFA)
            <span className="text-gray-400 font-normal ml-1 text-xs">facultatif</span>
          </label>
          <input
            id="pf-original"
            type="number"
            min={0}
            value={form.originalPrice ?? ""}
            onChange={(e) =>
              handleChange(
                "originalPrice",
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
            placeholder="Ex : 35000"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
          />
          {errors.originalPrice && (
            <p className="mt-1 text-xs text-red-500">{errors.originalPrice}</p>
          )}
        </div>
      </div>

      {/* Categorie + Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pf-category" className="block text-sm font-semibold text-gray-700 mb-1">
            Categorie <span className="text-red-500">*</span>
          </label>
          <select
            id="pf-category"
            value={form.category}
            onChange={(e) => handleChange("category", e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition bg-white"
          >
            <option value="">Choisir...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-xs text-red-500">{errors.category}</p>
          )}
        </div>

        <div>
          <label htmlFor="pf-stock" className="block text-sm font-semibold text-gray-700 mb-1">
            Stock <span className="text-red-500">*</span>
          </label>
          <input
            id="pf-stock"
            type="number"
            min={0}
            value={form.stock === 0 ? "0" : form.stock}
            onChange={(e) =>
              handleChange("stock", e.target.value === "" ? (0 as unknown as number) : Number(e.target.value))
            }
            placeholder="Ex : 14"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
          />
          {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock}</p>}
        </div>
      </div>

      {/* Badge */}
      <div>
        <label htmlFor="pf-badge" className="block text-sm font-semibold text-gray-700 mb-1">
          Badge
          <span className="text-gray-400 font-normal ml-1 text-xs">facultatif</span>
        </label>
        <select
          id="pf-badge"
          value={form.badge ?? ""}
          onChange={(e) =>
            handleChange("badge", e.target.value as ProductFormData["badge"])
          }
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition bg-white"
        >
          <option value="">Aucun</option>
          <option value="SALE">SALE — Promo</option>
          <option value="NEW">NEW — Nouveaute</option>
          <option value="TOP">TOP — Bestseller</option>
        </select>
      </div>

      {/* Vente flash */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={form.isFlashSale ?? false}
            onChange={(e) => handleChange("isFlashSale", e.target.checked)}
            className="w-4 h-4 accent-brand-orange rounded"
          />
          <span className="text-sm font-semibold text-gray-700">Vente flash</span>
        </label>

        {form.isFlashSale && (
          <div>
            <label htmlFor="pf-flash-end" className="block text-xs text-gray-500 mb-1">
              Date et heure de fin
            </label>
            <input
              id="pf-flash-end"
              type="datetime-local"
              value={form.flashSaleEndsAt ?? ""}
              onChange={(e) => handleChange("flashSaleEndsAt", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-gray-100">
        <Button variant="ghost" type="button" onClick={onCancel} className="w-full sm:w-auto">
          Annuler
        </Button>
        <Button type="submit" variant="primary" loading={loading} className="w-full sm:w-auto">
          {product ? "Enregistrer les modifications" : "Ajouter le produit"}
        </Button>
      </div>
    </form>
  );
}
