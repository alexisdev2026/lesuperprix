"use client";

import { useState } from "react";
import { Check, X, Pencil, Tag, SlidersHorizontal } from "@/lib/icons";
import Button from "@/components/ui/Button";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";

interface CategoryRate {
  id: string;
  name: string;
  icon: string;
  rate: number;
  productCount: number;
}

interface ProductRate {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categoryRate: number;
  productRate: number | null;
}

const MOCK_CATEGORIES: CategoryRate[] = [
  { id: "1", name: "Electronique",    icon: "📱", rate: 8,  productCount: 45 },
  { id: "2", name: "Mode & Beaute",   icon: "👗", rate: 12, productCount: 83 },
  { id: "3", name: "Maison & Cuisine",icon: "🏠", rate: 10, productCount: 62 },
  { id: "4", name: "Sport & Loisirs", icon: "⚽", rate: 11, productCount: 28 },
  { id: "5", name: "Informatique",    icon: "💻", rate: 7,  productCount: 19 },
];

const MOCK_PRODUCTS: ProductRate[] = [
  { id: "p1", name: "Mixeur Plastique Konka 1L",           categoryId: "3", categoryName: "Maison & Cuisine", categoryRate: 10, productRate: null },
  { id: "p2", name: "Set de Couverts Inox 24 pieces Konka",categoryId: "3", categoryName: "Maison & Cuisine", categoryRate: 10, productRate: 9  },
  { id: "p3", name: "Casque Bluetooth JBL Tune 520BT",     categoryId: "1", categoryName: "Electronique",     categoryRate: 8,  productRate: null },
  { id: "p4", name: "Batterie Externe Anker 20000 mAh",    categoryId: "1", categoryName: "Electronique",     categoryRate: 8,  productRate: 6  },
  { id: "p5", name: "Montre Connectee Xiaomi Band 8",      categoryId: "1", categoryName: "Electronique",     categoryRate: 8,  productRate: null },
  { id: "p6", name: "T-Shirt Coton Premium Homme",         categoryId: "2", categoryName: "Mode & Beaute",    categoryRate: 12, productRate: null },
  { id: "p7", name: "Chargeur GaN 65W USB-C",              categoryId: "5", categoryName: "Informatique",     categoryRate: 7,  productRate: null },
];

const GLOBAL_DEFAULT = 10;

type Tab = "categories" | "products";

function RateBadge({ rate, variant = "orange" }: { rate: number; variant?: "orange" | "blue" | "gray" }) {
  return (
    <span className={cn(
      "inline-flex items-center font-display font-bold text-sm px-2.5 py-1 rounded-full",
      variant === "orange" && "bg-brand-orange/10 text-brand-orange",
      variant === "blue"   && "bg-blue-50 text-blue-700",
      variant === "gray"   && "bg-gray-100 text-gray-600",
    )}>
      {rate}%
    </span>
  );
}

function RateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        min="0"
        max="100"
        step="0.5"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-16 border border-brand-orange rounded-lg px-2 py-1 text-sm font-bold font-display text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
        autoFocus
      />
      <span className="text-sm font-bold text-gray-600">%</span>
    </div>
  );
}

export default function CommissionsPage() {
  const { show } = useToastStore();
  const [globalRate, setGlobalRate]     = useState(GLOBAL_DEFAULT);
  const [globalInput, setGlobalInput]   = useState(String(GLOBAL_DEFAULT));
  const [globalEditing, setGlobalEditing] = useState(false);

  const [categories, setCategories] = useState<CategoryRate[]>(MOCK_CATEGORIES);
  const [products, setProducts]     = useState<ProductRate[]>(MOCK_PRODUCTS);

  const [activeTab, setActiveTab]   = useState<Tab>("categories");
  const [editingCatId, setEditingCatId]   = useState<string | null>(null);
  const [catInput, setCatInput]           = useState("");
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [prodInput, setProdInput]         = useState("");

  const parseRate = (v: string) => {
    const n = parseFloat(v);
    return isNaN(n) || n < 0 || n > 100 ? null : n;
  };

  const saveGlobal = () => {
    const n = parseRate(globalInput);
    if (n === null) { show("Taux invalide (0–100)", "error"); return; }
    setGlobalRate(n);
    setGlobalEditing(false);
    show(`Taux global : ${n}%`, "success");
  };

  const startEditCat = (cat: CategoryRate) => {
    setEditingCatId(cat.id);
    setCatInput(String(cat.rate));
    setEditingProdId(null);
  };

  const saveCat = (catId: string) => {
    const n = parseRate(catInput);
    if (n === null) { show("Taux invalide (0–100)", "error"); return; }
    setCategories(prev => prev.map(c => c.id === catId ? { ...c, rate: n } : c));
    setProducts(prev => prev.map(p => p.categoryId === catId ? { ...p, categoryRate: n } : p));
    setEditingCatId(null);
    show("Taux categorie mis a jour", "success");
  };

  const startEditProd = (prod: ProductRate) => {
    setEditingProdId(prod.id);
    setProdInput(String(prod.productRate ?? prod.categoryRate));
    setEditingCatId(null);
  };

  const saveProd = (prodId: string) => {
    const n = parseRate(prodInput);
    if (n === null) { show("Taux invalide (0–100)", "error"); return; }
    setProducts(prev => prev.map(p => p.id === prodId ? { ...p, productRate: n } : p));
    setEditingProdId(null);
    show(`Override ${n}% applique`, "success");
  };

  const removeOverride = (prodId: string) => {
    setProducts(prev => prev.map(p => p.id === prodId ? { ...p, productRate: null } : p));
    show("Override supprime", "success");
  };

  const overrideCount = products.filter(p => p.productRate !== null).length;

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-extrabold text-gray-900">
          Taux de commissions
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Configurez le taux global, par categorie, ou un override par produit.
        </p>
      </div>

      {/* Taux global */}
      <div className="bg-brand-navy rounded-2xl px-5 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-white/50 text-xs font-sans uppercase tracking-widest mb-2">
              Taux global par defaut
            </p>
            {globalEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="number" min="0" max="100" step="0.5"
                  value={globalInput}
                  onChange={e => setGlobalInput(e.target.value)}
                  className="w-28 bg-white/10 text-white border border-white/30 rounded-xl px-3 py-2 text-3xl font-display font-extrabold focus:outline-none focus:border-brand-orange"
                  autoFocus
                />
                <span className="text-white text-3xl font-display font-extrabold">%</span>
              </div>
            ) : (
              <p className="text-white font-display font-extrabold text-4xl">{globalRate}%</p>
            )}
            <p className="text-white/30 text-xs font-sans mt-1.5">
              Applique si aucune regle categorie ou produit definie
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {globalEditing ? (
              <>
                <Button size="sm" variant="ghost" className="bg-green-500 text-white hover:bg-green-600" onClick={saveGlobal}>
                  <Check size={14} /> Sauvegarder
                </Button>
                <Button size="sm" variant="ghost" className="bg-white/10 text-white hover:bg-white/20"
                  onClick={() => { setGlobalEditing(false); setGlobalInput(String(globalRate)); }}>
                  <X size={14} /> Annuler
                </Button>
              </>
            ) : (
              <Button size="sm" variant="ghost" className="bg-white/10 text-white hover:bg-white/20"
                onClick={() => { setGlobalEditing(true); setGlobalInput(String(globalRate)); }}>
                <Pencil size={14} /> Modifier
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {([
          { key: "categories" as Tab, label: "Categories", count: categories.length },
          { key: "products"   as Tab, label: "Overrides produits", count: overrideCount },
        ] as const).map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-sm font-medium font-sans whitespace-nowrap transition-colors",
              activeTab === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            {key === "categories" ? <Tag size={13} className="hidden sm:block" /> : <SlidersHorizontal size={13} className="hidden sm:block" />}
            {label}
            <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded-full flex-shrink-0",
              activeTab === key ? "bg-brand-orange text-white" : "bg-gray-200 text-gray-600")}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Onglet Catégories ── */}
      {activeTab === "categories" && (
        <div className="space-y-3">
          <p className="text-xs text-gray-400 font-sans">
            Remplace le taux global de <strong className="text-gray-600">{globalRate}%</strong> pour tous les produits de la categorie.
          </p>

          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Categorie", "Produits", "Taux", "Action"].map((h, i) => (
                    <th key={h} className={cn("px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide", i === 3 ? "text-right" : "text-left")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{cat.icon}</span>
                        <span className="font-semibold text-gray-900">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{cat.productCount} produits</td>
                    <td className="px-5 py-3">
                      {editingCatId === cat.id
                        ? <RateInput value={catInput} onChange={setCatInput} />
                        : <RateBadge rate={cat.rate} />}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {editingCatId === cat.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" onClick={() => saveCat(cat.id)}>
                            <Check size={13} /> Sauv.
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingCatId(null)}>
                            <X size={13} /> Annuler
                          </Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="ghost" className="bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200" onClick={() => startEditCat(cat)}>
                          <Pencil size={13} /> Modifier
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {categories.map(cat => (
              <div key={cat.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl flex-shrink-0">{cat.icon}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 font-sans text-sm truncate">{cat.name}</p>
                      <p className="text-xs text-gray-400 font-sans">{cat.productCount} produits</p>
                    </div>
                  </div>
                  {editingCatId === cat.id
                    ? <RateInput value={catInput} onChange={setCatInput} />
                    : <RateBadge rate={cat.rate} />}
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  {editingCatId === cat.id ? (
                    <>
                      <Button size="sm" variant="ghost" className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" onClick={() => saveCat(cat.id)}>
                        <Check size={13} /> Sauvegarder
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1" onClick={() => setEditingCatId(null)}>
                        <X size={13} /> Annuler
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="ghost" className="w-full bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200" onClick={() => startEditCat(cat)}>
                      <Pencil size={13} /> Modifier le taux
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Onglet Overrides produits ── */}
      {activeTab === "products" && (
        <div className="space-y-3">
          <p className="text-xs text-gray-400 font-sans">
            Override individuel — remplace le taux de la categorie pour ce produit uniquement.
          </p>

          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {["Produit", "Categorie", "Taux effectif", "Action"].map((h, i) => (
                    <th key={h} className={cn("px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide", i === 3 ? "text-right" : "text-left")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(prod => (
                  <tr key={prod.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3">
                      <span className="font-semibold text-gray-900 line-clamp-1">{prod.name}</span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{prod.categoryName}</td>
                    <td className="px-5 py-3">
                      {editingProdId === prod.id ? (
                        <RateInput value={prodInput} onChange={setProdInput} />
                      ) : (
                        <div className="flex items-center gap-2">
                          <RateBadge rate={prod.productRate ?? prod.categoryRate} variant={prod.productRate !== null ? "blue" : "gray"} />
                          <span className="text-xs text-gray-400">{prod.productRate !== null ? "override" : "categorie"}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {editingProdId === prod.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" onClick={() => saveProd(prod.id)}>
                            <Check size={13} /> Sauv.
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingProdId(null)}>
                            <X size={13} /> Annuler
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200" onClick={() => startEditProd(prod)}>
                            <Pencil size={13} /> Override
                          </Button>
                          {prod.productRate !== null && (
                            <Button size="sm" variant="ghost" className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200" onClick={() => removeOverride(prod.id)}>
                              <X size={13} /> Retirer
                            </Button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {products.map(prod => (
              <div key={prod.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 font-sans text-sm truncate">{prod.name}</p>
                    <p className="text-xs text-gray-400 font-sans mt-0.5">{prod.categoryName}</p>
                  </div>
                  {editingProdId === prod.id ? (
                    <div className="flex-shrink-0">
                      <RateInput value={prodInput} onChange={setProdInput} />
                    </div>
                  ) : (
                    <div className="flex-shrink-0 text-right">
                      <RateBadge rate={prod.productRate ?? prod.categoryRate} variant={prod.productRate !== null ? "blue" : "gray"} />
                      <p className="text-xs text-gray-400 font-sans mt-1">{prod.productRate !== null ? "override" : "categorie"}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-100 flex-wrap">
                  {editingProdId === prod.id ? (
                    <>
                      <Button size="sm" variant="ghost" className="flex-1 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" onClick={() => saveProd(prod.id)}>
                        <Check size={13} /> Sauvegarder
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1" onClick={() => setEditingProdId(null)}>
                        <X size={13} /> Annuler
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="ghost"
                        className={cn("flex-1 border", prod.productRate !== null
                          ? "bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200"
                          : "bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200"
                        )}
                        onClick={() => startEditProd(prod)}>
                        <Pencil size={13} /> {prod.productRate !== null ? "Modifier" : "Override"}
                      </Button>
                      {prod.productRate !== null && (
                        <Button size="sm" variant="ghost" className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200" onClick={() => removeOverride(prod.id)}>
                          <X size={13} /> Retirer
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
