"use client";

import { useState, useEffect, useCallback } from "react";
import { Mail, ChevronLeft, ChevronRight } from "@/lib/icons";
import Button from "@/components/ui/Button";
import ModerationTable from "@/components/admin/ModerationTable";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";

interface NewsletterSubscriber {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
}

interface Meta {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export default function AdminNewsletterPage() {
  const token = useAuthStore((s) => s.token);

  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, pages: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchSubscribers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getNewsletterSubscribers(token, page);
      const typed = res as { data: NewsletterSubscriber[]; meta: Meta };
      setSubscribers(typed.data ?? []);
      setMeta(typed.meta ?? { total: 0, page: 1, pages: 1, limit: 20 });
    } catch (e) {
      setError((e as Error).message ?? "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, [token, page]);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  const columns = [
    {
      key: "email",
      label: "Email",
      render: (val: unknown) => (
        <span className="font-semibold text-gray-900">{String(val)}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Date d'inscription",
      render: (val: unknown) =>
        new Date(String(val)).toLocaleDateString("fr-CI", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
    },
    {
      key: "active",
      label: "Statut",
      render: () => (
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-green-50 text-green-700">
          Actif
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-brand-navy/10 flex items-center justify-center flex-shrink-0">
          <Mail size={20} className="text-brand-orange" />
        </span>
        <div>
          <h1 className="text-2xl font-display font-extrabold text-gray-900">
            Newsletter
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            {meta.total} abonné{meta.total > 1 ? "s" : ""} actif{meta.total > 1 ? "s" : ""} à la newsletter.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <p className="text-sm text-red-600 font-sans">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
          <p className="text-gray-400 font-sans text-sm">Chargement...</p>
        </div>
      ) : (
        !error && (
          <>
            <ModerationTable<NewsletterSubscriber>
              items={subscribers}
              columns={columns}
              emptyMessage="Aucun abonné à la newsletter"
            />

            {meta.pages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50 rounded-b-xl">
                <p className="text-xs text-gray-500 font-sans">
                  Page {meta.page} sur {meta.pages} — {meta.total} abonné{meta.total > 1 ? "s" : ""}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="border border-gray-200"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Page precedente"
                  >
                    <ChevronLeft size={14} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="border border-gray-200"
                    disabled={page >= meta.pages}
                    onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
                    aria-label="Page suivante"
                  >
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
