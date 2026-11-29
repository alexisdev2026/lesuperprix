"use client";

import { useState, useEffect, useMemo } from "react";
import { Pencil, Trash2, Plus, Search, Package } from "@/lib/icons";
import { Product } from "@/types";
import { useAuthStore } from "@/store/auth";
import { formatFCFA, cn } from "@/lib/utils";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import ProductForm from "@/components/vendor/ProductForm";

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        Rupture
      </span>
    );
  }
  if (stock < 3) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        {stock} restant
      </span>
    );
  }
  if (stock < 10) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
        {stock} restants
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
      {stock} en stock
    </span>
  );
}

function StatusBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
        Hors ligne
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
      En ligne
    </span>
  );
}

export default function CataloguePage() {
  const token = useAuthStore((s) => s.token);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
    fetch(`${API}/vendors/me/products`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (json) setProducts(json.data ?? []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openCreate = () => {
    setEditingProduct(undefined);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = (data: Partial<Product>) => {
    if (editingProduct) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...data } : p))
      );
    } else {
      const newProduct: Product = {
        id: `v${Date.now()}`,
        name: data.name ?? "",
        slug: data.slug ?? "",
        price: data.price ?? 0,
        originalPrice: data.originalPrice,
        badge: data.badge,
        category: data.category ?? { id: "", name: "", slug: "", icon: "" },
        brand: "Ma Boutique",
        avgRating: 0,
        reviewCount: 0,
        soldCount: 0,
        stock: data.stock ?? 0,
        images: [],
        description: data.description ?? "",
        isFlashSale: data.isFlashSale,
        flashSaleEndsAt: data.flashSaleEndsAt,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
    }
    setModalOpen(false);
    setEditingProduct(undefined);
  };

  const handleDelete = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDeleteConfirmId(null);
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-400">Chargement...</div>;
  }

  return (
    <div className="px-4 md:px-6 py-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className="font-display font-bold text-xl md:text-2xl text-gray-900">
          Mon catalogue{" "}
          <span className="text-gray-400 text-base font-normal">({products.length})</span>
        </h1>
        <Button variant="primary" size="md" onClick={openCreate} className="w-full sm:w-auto">
          <Plus size={16} />
          Ajouter un produit
        </Button>
      </div>

      {/* Barre de recherche */}
      <div className="relative mb-6 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          placeholder="Rechercher dans le catalogue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Rechercher un produit"
          className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange transition"
        />
      </div>

      {/* Tableau desktop */}
      <div className="hidden md:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-3 font-medium">Produit</th>
              <th className="px-5 py-3 font-medium">Categorie</th>
              <th className="px-5 py-3 font-medium">Prix</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Statut</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 line-clamp-1">{product.name}</span>
                    {product.badge && (
                      <Badge variant={product.badge} />
                    )}
                  </div>
                  <span className="text-xs text-gray-400">{product.brand}</span>
                </td>
                <td className="px-5 py-3.5 text-gray-600">{product.category.name}</td>
                <td className="px-5 py-3.5">
                  <span className="font-display font-bold text-gray-900">
                    {formatFCFA(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="ml-1 text-xs text-gray-400 line-through">
                      {formatFCFA(product.originalPrice)}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <StockBadge stock={product.stock} />
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge stock={product.stock} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEdit(product)}
                      aria-label={`Modifier ${product.name}`}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-brand-orange hover:bg-brand-orange/10 transition-colors"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(product.id)}
                      aria-label={`Supprimer ${product.name}`}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="px-5 py-16 text-center text-gray-400">
            <Package size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="font-semibold text-gray-500">Aucun produit trouve</p>
            <p className="text-sm mt-1">
              {search ? "Essayez un autre terme de recherche." : "Ajoutez votre premier produit."}
            </p>
          </div>
        )}
      </div>

      {/* Cards mobile */}
      <div className="md:hidden space-y-3">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm line-clamp-1">{product.name}</p>
                  {product.badge && <Badge variant={product.badge} />}
                </div>
                <p className="text-xs text-gray-400">{product.category.name} · {product.brand}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button
                  onClick={() => openEdit(product)}
                  aria-label={`Modifier ${product.name}`}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-brand-orange hover:bg-brand-orange/10 transition-colors"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => setDeleteConfirmId(product.id)}
                  aria-label={`Supprimer ${product.name}`}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-brand-orange">
                {formatFCFA(product.price)}
              </span>
              <div className="flex items-center gap-2">
                <StockBadge stock={product.stock} />
                <StatusBadge stock={product.stock} />
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <Package size={40} className="mx-auto mb-3 text-gray-200" />
            <p className="font-semibold text-gray-500 text-sm">Aucun produit trouve</p>
          </div>
        )}
      </div>

      {/* Modal edition / creation */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingProduct(undefined); }}
        title={editingProduct ? "Modifier le produit" : "Ajouter un produit"}
        size="lg"
      >
        <ProductForm
          product={editingProduct}
          onSave={handleSave}
          onCancel={() => { setModalOpen(false); setEditingProduct(undefined); }}
        />
      </Modal>

      {/* Modal confirmation suppression */}
      <Modal
        isOpen={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        title="Supprimer ce produit ?"
        size="sm"
      >
        <p className="text-sm text-gray-600 mb-5">
          Cette action est irreversible. Le produit sera definitvement retire de votre catalogue.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>
            Annuler
          </Button>
          <Button
            variant="primary"
            className="bg-red-500 hover:bg-red-600 active:bg-red-700"
            onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
          >
            <Trash2 size={14} />
            Supprimer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
