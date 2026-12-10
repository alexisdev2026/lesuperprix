"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Copy, Check, Trash2 } from "@/lib/icons";
import Markdown from "@/components/agents/Markdown";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  agent: { id: string; nom: string; emoji: string; description: string };
}

const MAX_SENT = 20;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* presse-papiers indisponible */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copier la réponse"
      className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 py-1.5 px-2 -ml-2 rounded-lg min-h-[36px]"
    >
      {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
      {copied ? "Copié" : "Copier"}
    </button>
  );
}

export default function AgentChat({ agent }: Props) {
  const token = useAuthStore((s) => s.token);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  // Hauteur automatique du champ de saisie
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading || !token) return;
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/agents/${agent.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: next.slice(-MAX_SENT) }),
      });
      const json = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (res.status === 401) throw new Error("Session expirée : reconnectez-vous.");
      if (!res.ok || !json.text) throw new Error(json.error ?? "L'agent n'a pas pu répondre.");
      setMessages((prev) => [...prev, { role: "assistant", content: json.text! }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur réseau");
      // Permet de renvoyer le message
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Entrée = envoyer sur ordinateur ; sur mobile on garde le retour à la ligne
    if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(min-width: 768px)").matches) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-8.5rem)] lg:h-screen">
      {/* En-tête */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
        <Link
          href="/admin/agents"
          aria-label="Retour aux agents"
          className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeft size={20} />
        </Link>
        <span className="text-2xl" aria-hidden="true">{agent.emoji}</span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display font-bold text-gray-900 leading-tight truncate">{agent.nom}</h1>
          <p className="text-xs text-gray-500 font-sans truncate">{agent.description}</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => { setMessages([]); setError(null); }}
            aria-label="Nouvelle conversation"
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-gray-100"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 space-y-4 bg-gray-50">
        {messages.length === 0 && !loading && (
          <div className="text-center text-sm text-gray-400 font-sans py-10 px-6">
            <p className="text-4xl mb-3" aria-hidden="true">{agent.emoji}</p>
            Posez votre question à l&apos;agent {agent.nom}.
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] bg-brand-navy text-white rounded-2xl rounded-br-md px-4 py-2.5 text-sm font-sans whitespace-pre-wrap break-words">
                {m.content}
              </div>
            </div>
          ) : (
            <div key={i} className="flex justify-start">
              <div className="max-w-full md:max-w-[85%] w-full md:w-auto bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-md px-4 pt-3 pb-1 text-gray-800">
                <Markdown>{m.content}</Markdown>
                <CopyButton text={m.content} />
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex justify-start" aria-live="polite">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
              <span className="sr-only">L&apos;agent réfléchit…</span>
              {[0, 150, 300].map((d) => (
                <span
                  key={d}
                  className={cn(
                    "w-2 h-2 rounded-full bg-gray-300 animate-bounce",
                    d === 150 && "[animation-delay:150ms]",
                    d === 300 && "[animation-delay:300ms]"
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-sm text-red-500 font-sans" role="alert">{error}</p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Saisie */}
      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="flex items-end gap-2 px-3 py-3 bg-white border-t border-gray-100"
      >
        <label htmlFor="agent-input" className="sr-only">Votre message</label>
        <textarea
          id="agent-input"
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder={`Message à ${agent.nom}…`}
          className="flex-1 resize-none border border-gray-200 rounded-2xl px-4 py-2.5 text-base font-sans focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Envoyer"
          className="flex-shrink-0 w-11 h-11 rounded-full bg-brand-orange text-white flex items-center justify-center disabled:opacity-40"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
