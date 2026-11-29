"use client";

import { useState } from "react";
import { Plus, MessageSquare, Clock, CheckCircle, XCircle } from "@/lib/icons";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { z } from "zod";

type DisputeStatus = "OPEN" | "RESOLVED" | "CLOSED";

interface Dispute {
  id: string;
  orderId: string;
  subject: string;
  status: DisputeStatus;
  createdAt: string;
  lastUpdate: string;
}

const MOCK_DISPUTES: Dispute[] = [
  {
    id: "1",
    orderId: "OFO-001",
    subject: "Produit non conforme",
    status: "OPEN",
    createdAt: "2026-05-20",
    lastUpdate: "2026-05-22",
  },
  {
    id: "2",
    orderId: "OFO-004",
    subject: "Colis endommage",
    status: "RESOLVED",
    createdAt: "2026-05-10",
    lastUpdate: "2026-05-15",
  },
];

const MOCK_ORDERS = [
  { id: "OFO-001", label: "OFO-001 — Casque JBL (22 mai)" },
  { id: "OFO-002", label: "OFO-002 — Batterie Anker (20 mai)" },
  { id: "OFO-003", label: "OFO-003 — Montre Xiaomi (18 mai)" },
  { id: "OFO-004", label: "OFO-004 — Chargeur GaN (15 mai)" },
];

const SUBJECTS = [
  "Produit non recu",
  "Produit non conforme",
  "Colis endommage",
  "Remboursement",
] as const;

const STATUS_CONFIG: Record<
  DisputeStatus,
  { label: string; className: string; icon: React.ElementType }
> = {
  OPEN: {
    label: "En cours",
    className: "bg-amber-50 text-amber-700",
    icon: Clock,
  },
  RESOLVED: {
    label: "Resolu",
    className: "bg-green-50 text-green-700",
    icon: CheckCircle,
  },
  CLOSED: {
    label: "Clos",
    className: "bg-gray-100 text-gray-500",
    icon: XCircle,
  },
};

const savSchema = z.object({
  orderId: z.string().min(1, "Selectionnez une commande"),
  subject: z.string().min(1, "Selectionnez un sujet"),
  description: z.string().min(20, "La description doit faire au moins 20 caracteres"),
});

type SavForm = z.infer<typeof savSchema>;

export default function SavPage() {
  const { show } = useToastStore();
  const [disputes, setDisputes] = useState<Dispute[]>(MOCK_DISPUTES);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<SavForm>({
    orderId: "",
    subject: "",
    description: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof SavForm, string>>>({});

  const updateField = <K extends keyof SavForm>(key: K, val: SavForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const openModal = () => {
    setForm({ orderId: "", subject: "", description: "" });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const result = savSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof SavForm, string>> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof SavForm;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));

    const now = new Date().toISOString().slice(0, 10);
    const newDispute: Dispute = {
      id: Date.now().toString(),
      orderId: form.orderId,
      subject: form.subject,
      status: "OPEN",
      createdAt: now,
      lastUpdate: now,
    };
    setDisputes((prev) => [newDispute, ...prev]);
    show("Demande SAV envoyee", "success");
    setSubmitting(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">
            Mes demandes SAV
          </h1>
          <p className="text-sm text-gray-500 font-sans mt-1">
            Signalez un probleme avec une commande livree.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openModal} className="flex-shrink-0 w-full sm:w-auto self-start">
          <Plus size={16} />
          Nouvelle demande
        </Button>
      </div>

      {disputes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <MessageSquare size={32} className="text-gray-400" />
          </div>
          <h2 className="font-display font-bold text-gray-900 text-lg mb-1">
            Aucune demande SAV
          </h2>
          <p className="text-gray-400 text-sm font-sans">
            Vous n'avez pas encore soumis de demande de service apres-vente.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {disputes.map((dispute) => {
            const cfg = STATUS_CONFIG[dispute.status];
            const StatusIcon = cfg.icon;
            return (
              <div
                key={dispute.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MessageSquare size={18} className="text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 font-sans text-sm">
                        {dispute.subject}
                      </p>
                      <p className="text-xs text-gray-400 font-sans mt-0.5">
                        Commande{" "}
                        <span className="font-medium text-gray-600">{dispute.orderId}</span>
                      </p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400 font-sans">
                        <span>
                          Ouverte le{" "}
                          {new Date(dispute.createdAt).toLocaleDateString("fr-CI", {
                            day: "2-digit",
                            month: "long",
                          })}
                        </span>
                        <span>
                          Mise a jour le{" "}
                          {new Date(dispute.lastUpdate).toLocaleDateString("fr-CI", {
                            day: "2-digit",
                            month: "long",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Badge statut */}
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0",
                      cfg.className
                    )}
                  >
                    <StatusIcon size={12} />
                    {cfg.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal nouvelle demande */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle demande SAV"
        size="md"
      >
        <div className="space-y-4">
          {/* Commande */}
          <div>
            <label
              htmlFor="sav-order"
              className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
            >
              Commande concernee <span className="text-red-500">*</span>
            </label>
            <select
              id="sav-order"
              value={form.orderId}
              onChange={(e) => updateField("orderId", e.target.value)}
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                errors.orderId ? "border-red-400" : "border-gray-200"
              )}
            >
              <option value="">Selectionnez une commande</option>
              {MOCK_ORDERS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {errors.orderId && (
              <p className="text-xs text-red-500 font-sans mt-1">{errors.orderId}</p>
            )}
          </div>

          {/* Sujet */}
          <div>
            <label
              htmlFor="sav-subject"
              className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
            >
              Sujet <span className="text-red-500">*</span>
            </label>
            <select
              id="sav-subject"
              value={form.subject}
              onChange={(e) => updateField("subject", e.target.value)}
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange",
                errors.subject ? "border-red-400" : "border-gray-200"
              )}
            >
              <option value="">Selectionnez un sujet</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {errors.subject && (
              <p className="text-xs text-red-500 font-sans mt-1">{errors.subject}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="sav-desc"
              className="block text-sm font-semibold text-gray-700 font-sans mb-1.5"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="sav-desc"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={4}
              placeholder="Decrivez votre probleme en detail (min. 20 caracteres)..."
              className={cn(
                "w-full border rounded-xl px-3 py-2.5 text-sm font-sans text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange resize-none",
                errors.description ? "border-red-400" : "border-gray-200"
              )}
            />
            {errors.description ? (
              <p className="text-xs text-red-500 font-sans mt-1">{errors.description}</p>
            ) : (
              <p className="text-xs text-gray-400 font-sans mt-1 text-right">
                {form.description.trim().length}/20 min.
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-2">
            <Button
              variant="ghost"
              size="md"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={submitting}
              onClick={handleSubmit}
            >
              Envoyer la demande
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
