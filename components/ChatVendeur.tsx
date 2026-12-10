"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "@/lib/icons";
import Markdown from "@/components/agents/Markdown";
import { cn } from "@/lib/utils";

/** Couleur principale du widget (classes Tailwind, tokens de la marque). */
const COULEUR = {
  bg: "bg-brand-orange",
  texte: "text-brand-orange",
  focus: "focus:ring-brand-orange/30 focus:border-brand-orange",
};

const ACCUEIL =
  "Bonjour 👋 Je suis le conseiller de la boutique. Dites-moi ce que vous cherchez (usage, budget…) et je vous propose les bons produits. Je peux aussi vous donner le statut d'une commande avec son numéro et votre email.";

const MAX_ENVOYES = 12;
const MAX_CARACTERES = 2000;

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatVendeur() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const send = async () => {
    const text = input.trim().slice(0, MAX_CARACTERES);
    if (!text || loading) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Le message d'accueil n'est pas envoyé : il est affiché seulement
        body: JSON.stringify({ messages: next.slice(-MAX_ENVOYES) }),
      });
      const json = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (!res.ok || !json.text) throw new Error(json.error ?? "Le conseiller est indisponible.");
      setMessages((prev) => [...prev, { role: "assistant", content: json.text! }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur réseau");
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Bulle */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le conseiller"
          className={cn(
            "fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 w-14 h-14 rounded-full text-white shadow-lg flex items-center justify-center text-2xl hover:scale-105 transition-transform",
            COULEUR.bg
          )}
        >
          <span aria-hidden="true">💬</span>
        </button>
      )}

      {/* Fenêtre */}
      {open && (
        <div
          role="dialog"
          aria-label="Conseiller, assistant IA"
          className="fixed z-50 inset-0 md:inset-auto md:bottom-6 md:right-6 md:w-[380px] md:h-[560px] md:max-h-[calc(100vh-3rem)] bg-white md:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* En-tête */}
          <div className={cn("flex items-center gap-3 px-4 py-3 text-white", COULEUR.bg)}>
            <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle size={18} />
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display font-bold leading-tight">Conseiller</p>
              <p className="text-xs text-white/80 font-sans">Assistant IA</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le conseiller"
              className="p-2 -mr-2 rounded-lg hover:bg-white/15"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-gray-50">
            <div className="flex justify-start">
              <div className="max-w-[85%] bg-white border border-gray-100 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm text-gray-800 font-sans">
                {ACCUEIL}
              </div>
            </div>

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div
                    className={cn(
                      "max-w-[85%] text-white rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm font-sans whitespace-pre-wrap break-words",
                      COULEUR.bg
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex justify-start">
                  <div className="max-w-[85%] bg-white border border-gray-100 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-gray-800">
                    <Markdown>{m.content}</Markdown>
                  </div>
                </div>
              )
            )}

            {loading && (
              <div className="flex justify-start" aria-live="polite">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                  <span className="sr-only">Le conseiller écrit…</span>
                  <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {error && <p className="text-center text-xs text-red-500 font-sans" role="alert">{error}</p>}
            <div ref={bottomRef} />
          </div>

          {/* Saisie */}
          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 px-3 py-3 border-t border-gray-100 bg-white"
          >
            <label htmlFor="chat-vendeur-input" className="sr-only">Votre message</label>
            <input
              id="chat-vendeur-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_CARACTERES}
              placeholder="Écrivez votre message…"
              autoComplete="off"
              className={cn(
                "flex-1 min-w-0 border border-gray-200 rounded-full px-4 py-2.5 text-base font-sans focus:outline-none focus:ring-2",
                COULEUR.focus
              )}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Envoyer le message"
              className={cn(
                "flex-shrink-0 w-11 h-11 rounded-full text-white flex items-center justify-center disabled:opacity-40",
                COULEUR.bg
              )}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
