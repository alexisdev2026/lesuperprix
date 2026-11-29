"use client";

import { useState } from "react";
import { z } from "zod";
import { MessageCircle, Send, CheckCircle } from "@/lib/icons";
import Button from "@/components/ui/Button";
import { FormField, IconInput, SelectInput, inputCls, textareaCls } from "@/components/ui/FormField";
import { contactApi } from "@/lib/api";

const contactSchema = z.object({
  nom:     z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email:   z.string().email("Adresse email invalide"),
  sujet:   z.enum(["Livraison", "Paiement", "Retour", "Commande", "Autre"]),
  message: z.string().min(10, "Le message doit contenir au moins 10 caractères"),
});

type ContactFormData = z.infer<typeof contactSchema>;
type Errors = Partial<Record<keyof ContactFormData, string>>;

const SUBJECTS = ["Livraison", "Paiement", "Retour", "Commande", "Autre"] as const;

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [form, setForm] = useState<ContactFormData>({
    nom: "", email: "", sujet: "Livraison", message: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Errors = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as keyof ContactFormData;
        if (!fieldErrors[field]) fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    setApiError("");
    try {
      await contactApi.send(result.data);
      setSent(true);
    } catch {
      setApiError("Impossible d'envoyer le message. Réessayez ou contactez-nous par WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const set =
    (field: keyof ContactFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <div>
          <p className="font-display font-bold text-gray-900 text-xl mb-1">Message envoyé !</p>
          <p className="text-sm text-gray-500">Nous vous répondrons sous 48h.</p>
        </div>
        <button
          onClick={() => { setSent(false); setForm({ nom: "", email: "", sujet: "Livraison", message: "" }); }}
          className="text-sm text-brand-orange font-semibold hover:underline"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField label="Nom" error={errors.nom} required htmlFor="contact-nom">
            <input
              id="contact-nom"
              value={form.nom}
              onChange={set("nom")}
              placeholder="Kouamé Assouman"
              autoComplete="name"
              className={inputCls(errors.nom)}
            />
          </FormField>

          <FormField label="Email" error={errors.email} required htmlFor="contact-email">
            <input
              id="contact-email"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="kouame@exemple.ci"
              autoComplete="email"
              className={inputCls(errors.email)}
            />
          </FormField>
        </div>

        <FormField label="Sujet" error={errors.sujet} htmlFor="contact-sujet">
          <SelectInput
            id="contact-sujet"
            value={form.sujet}
            onChange={set("sujet")}
            error={errors.sujet}
          >
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </SelectInput>
        </FormField>

        <FormField
          label="Message"
          error={errors.message}
          hint={!errors.message ? `${form.message.length} / 10 min` : undefined}
          required
          htmlFor="contact-message"
        >
          <textarea
            id="contact-message"
            value={form.message}
            onChange={set("message")}
            rows={4}
            placeholder="Décrivez votre demande..."
            className={textareaCls(errors.message)}
          />
        </FormField>

        {apiError && (
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <p className="text-xs text-red-600">{apiError}</p>
          </div>
        )}

        <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
          <Send className="w-4 h-4" />
          Envoyer le message
        </Button>
      </form>

      <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-xl text-sm text-green-800">
        <MessageCircle className="w-5 h-5 shrink-0 text-green-600" />
        <span>Ou contactez-nous par WhatsApp : <strong>+225 01 02 03 04 05</strong></span>
      </div>
    </div>
  );
}
