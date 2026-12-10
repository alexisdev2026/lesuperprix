"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, ClipboardCheck } from "@/lib/icons";
import { useAuthStore } from "@/store/auth";

/** Lien « Actions à valider (n) » avec le compteur chargé côté client. */
export default function PendingActionsLink() {
  const token = useAuthStore((s) => s.token);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    fetch("/api/admin/agents/actions?statut=en_attente", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { en_attente?: number } | null) => setCount(json?.en_attente ?? null))
      .catch(() => setCount(null));
  }, [token]);

  return (
    <Link
      href="/admin/agents/actions"
      className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl shadow-sm px-4 py-3.5 hover:border-brand-orange/40 transition-colors"
    >
      <span className="w-10 h-10 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0">
        <ClipboardCheck size={20} />
      </span>
      <span className="flex-1 font-display font-bold text-gray-900">
        Actions à valider{" "}
        <span className="text-brand-orange">({count ?? "…"})</span>
      </span>
      <ChevronRight size={18} className="text-gray-400" />
    </Link>
  );
}
