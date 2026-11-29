"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Minimize2, Bot, Send, User, Wifi, WifiOff } from "@/lib/icons";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ?? "http://localhost:3001";

const HUMAN_AGENTS = ["Aminata K.", "Kouamé D.", "Adjoua M.", "Koffi A."];
const randomAgent  = () => HUMAN_AGENTS[Math.floor(Math.random() * HUMAN_AGENTS.length)];

type Mode = "ai" | "connecting" | "human" | "unavailable";

interface Message {
  id:         string;
  role:       "user" | "assistant" | "system";
  senderName?: string;
  text:       string;
  timestamp:  string;
}

function makeMsg(role: Message["role"], text: string, senderName?: string): Message {
  return { id: `${role}-${Date.now()}-${Math.random()}`, role, text, timestamp: new Date().toISOString(), senderName };
}

const WELCOME_AI: Message = makeMsg("assistant", "Bonjour ! Je suis Line, votre assistante IA de Le Super Prix 👋\nComment puis-je vous aider ?", "Line");

export default function ChatWidget() {
  const { user, token } = useAuthStore((s) => ({ user: s.user, token: s.token }));

  const [open, setOpen]         = useState(false);
  const [minimized, setMin]     = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_AI]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [unread, setUnread]     = useState(0);
  const [mode, setMode]         = useState<Mode>("ai");
  const [agentName, setAgentName] = useState("");
  const [connected, setConnected] = useState(false);

  const bottomRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const abortRef   = useRef<AbortController | null>(null);
  const socketRef  = useRef<Socket | null>(null);
  const roomIdRef  = useRef("");
  const myIdRef    = useRef("");
  const minRef     = useRef(minimized);
  const openRef    = useRef(open);

  useEffect(() => { minRef.current = minimized; }, [minimized]);
  useEffect(() => { openRef.current = open; }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open && !minimized) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 150); }
  }, [open, minimized]);

  // ── Socket.io (mode humain) ──────────────────────────────────────────────
  const connectSocket = useCallback((agent: string) => {
    const socket = io(SOCKET_URL, {
      auth:                 { token: token ?? undefined, name: user?.name },
      transports:           ["websocket", "polling"],
      reconnectionAttempts: 3,
      timeout:              5000,
    });
    socketRef.current = socket;

    const connectTimer = setTimeout(() => {
      if (!socket.connected) {
        socket.disconnect();
        setMode("unavailable");
        setMessages((prev) => [
          ...prev,
          makeMsg("system", "Aucun conseiller disponible pour le moment. Réessayez plus tard ou écrivez-nous à serviceClient@ofonanci.ci"),
        ]);
      }
    }, 6000);

    socket.on("connect", () => {
      clearTimeout(connectTimer);
      setConnected(true);
      setMode("human");
      setAgentName(agent);
      const id = user?.id ?? `guest-${socket.id}`;
      roomIdRef.current = `support-${id}`;
      socket.emit("join_room", roomIdRef.current);
      setMessages((prev) => [
        ...prev,
        makeMsg("system", `Vous êtes maintenant en contact avec ${agent}. Bonjour, comment puis-je vous aider ?`),
      ]);
    });

    socket.on("connected_as", (info: { userId: string }) => { myIdRef.current = info.userId; });

    socket.on("message", (msg: { id: string; senderId: string; senderName: string; text: string; timestamp: string }) => {
      if (msg.senderId === myIdRef.current) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, { id: msg.id, role: "assistant", senderName: msg.senderName, text: msg.text, timestamp: msg.timestamp }];
      });
      if (minRef.current || !openRef.current) setUnread((n) => n + 1);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setMessages((prev) => [...prev, makeMsg("system", "Le conseiller s'est déconnecté.")]);
    });

    socket.on("connect_error", () => {
      clearTimeout(connectTimer);
      socket.disconnect();
      setMode("unavailable");
      setMessages((prev) => [
        ...prev,
        makeMsg("system", "Impossible de joindre un conseiller. Écrivez-nous à serviceClient@ofonanci.ci"),
      ]);
    });
  }, [token, user?.id, user?.name]);

  // ── Escalade vers humain ─────────────────────────────────────────────────
  const escalate = useCallback((reason?: string) => {
    const agent = randomAgent();
    setMode("connecting");
    setMessages((prev) => [
      ...prev,
      makeMsg("system", reason
        ? `Je vous transfère à un conseiller — ${reason}`
        : "Mise en relation avec un conseiller en cours..."),
    ]);
    connectSocket(agent);
  }, [connectSocket]);

  // ── Envoi message IA ─────────────────────────────────────────────────────
  const sendAI = async (text: string) => {
    const userMsg = makeMsg("user", text);
    const history = [...messages, userMsg]
      .filter((m) => m.role !== "system" && m.id !== WELCOME_AI.id)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));

    const placeholder = makeMsg("assistant", "", "Line");
    setMessages((prev) => [...prev, userMsg, placeholder]);
    setLoading(true);

    try {
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      const res = await fetch("/api/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ messages: history }),
        signal:  ctrl.signal,
      });

      if (!res.ok) {
        let errMsg = `Erreur ${res.status}`;
        try { const d = await res.json(); if (d.error) errMsg = d.error; } catch {}
        throw new Error(errMsg);
      }

      const data = await res.json() as { text?: string; escalate?: boolean; reason?: string; error?: string };

      if (data.error) throw new Error(data.error);

      if (data.escalate) {
        setMessages((prev) => prev.filter((m) => m.id !== placeholder.id));
        escalate(data.reason);
        return;
      }

      setMessages((prev) =>
        prev.map((m) => m.id === placeholder.id ? { ...m, text: data.text ?? "" } : m)
      );
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      const detail = err instanceof Error ? err.message : "Erreur inconnue";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholder.id ? { ...m, text: `Désolée : ${detail}` } : m
        )
      );
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  // ── Envoi message humain ─────────────────────────────────────────────────
  const sendHuman = (text: string) => {
    if (!socketRef.current || !roomIdRef.current) return;
    socketRef.current.emit("message", { text, roomId: roomIdRef.current });
    setMessages((prev) => [...prev, makeMsg("user", text)]);
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSend = () => {
    const text = input.trim();
    if (!text || loading || mode === "connecting") return;
    setInput("");
    if (mode === "ai") sendAI(text);
    else if (mode === "human") sendHuman(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleClose = () => {
    abortRef.current?.abort();
    socketRef.current?.disconnect();
    socketRef.current = null;
    setConnected(false);
    setOpen(false);
  };

  const handleOpen = () => { setOpen(true); setMin(false); setUnread(0); };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("fr-CI", { hour: "2-digit", minute: "2-digit" });

  // ── Header selon le mode ─────────────────────────────────────────────────
  const headerContent = (() => {
    if (mode === "ai") return (
      <>
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <Bot size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-display font-bold text-sm leading-none">
            Line <span className="font-sans font-normal text-white/70 text-xs">— Assistante IA</span>
          </p>
          <p className="text-green-200 text-[10px] mt-0.5">Toujours disponible</p>
        </div>
      </>
    );
    if (mode === "connecting") return (
      <>
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <User size={16} className="text-white animate-pulse" />
        </div>
        <div>
          <p className="text-white font-display font-bold text-sm leading-none">Mise en relation...</p>
          <p className="text-white/60 text-[10px] mt-0.5">Recherche d'un conseiller</p>
        </div>
      </>
    );
    return (
      <>
        <div className="relative">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <span className={cn("absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-brand-navy", connected ? "bg-green-400" : "bg-gray-400")} />
        </div>
        <div>
          <p className="text-white font-display font-bold text-sm leading-none">{agentName || "Conseiller"}</p>
          <div className="flex items-center gap-1 mt-0.5">
            {connected
              ? <><Wifi size={10} className="text-green-300" /><span className="text-green-200 text-[10px]">En ligne</span></>
              : <><WifiOff size={10} className="text-white/50" /><span className="text-white/50 text-[10px]">Déconnecté</span></>}
          </div>
        </div>
      </>
    );
  })();

  // ── Bouton flottant ───────────────────────────────────────────────────────
  if (!open) {
    return (
      <button
        onClick={handleOpen}
        aria-label="Ouvrir le chat"
        className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-brand-orange rounded-full shadow-lg flex items-center justify-center hover:bg-brand-orange/90 transition-all hover:scale-105 active:scale-95"
      >
        <MessageCircle size={26} className="text-white" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className={cn(
      "fixed bottom-6 left-6 z-50 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-300",
      minimized ? "h-14" : "h-[520px]"
    )}>
      {/* Header */}
      <div className={cn(
        "flex items-center justify-between px-4 py-3 flex-shrink-0",
        mode === "human" || mode === "connecting" ? "bg-brand-navy" : "bg-brand-orange"
      )}>
        <div className="flex items-center gap-2">{headerContent}</div>

        <div className="flex items-center gap-1">
          <button onClick={() => setMin((v) => !v)} aria-label={minimized ? "Agrandir" : "Réduire"}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <Minimize2 size={14} />
          </button>
          <button onClick={handleClose} aria-label="Fermer le chat"
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-gray-50">
            {messages.map((msg) => {
              if (msg.role === "system") return (
                <div key={msg.id} className="flex justify-center">
                  <span className="text-[11px] text-gray-400 bg-gray-100 rounded-full px-3 py-1 text-center font-sans max-w-[90%]">
                    {msg.text}
                  </span>
                </div>
              );

              const isUser = msg.role === "user";
              return (
                <div key={msg.id} className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
                  {!isUser && msg.senderName && (
                    <span className="text-[10px] text-gray-400 mb-0.5 px-1">{msg.senderName}</span>
                  )}
                  <div className={cn(
                    "max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-line",
                    isUser
                      ? "bg-brand-orange text-white rounded-br-sm"
                      : "bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm"
                  )}>
                    {msg.text || (
                      <span className="flex items-center gap-1">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-0.5 px-1">{formatTime(msg.timestamp)}</span>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-3 py-3 border-t border-gray-100 bg-white flex items-center gap-2 flex-shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                mode === "connecting" ? "Mise en relation..." :
                mode === "human"     ? `Écrire à ${agentName}...` :
                "Posez votre question à Line..."
              }
              maxLength={500}
              disabled={loading || mode === "connecting" || mode === "unavailable"}
              className="flex-1 text-sm font-sans border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-colors disabled:bg-gray-50 disabled:text-gray-400"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading || mode === "connecting" || mode === "unavailable"}
              aria-label="Envoyer"
              className="w-9 h-9 rounded-full bg-brand-orange text-white flex items-center justify-center hover:bg-brand-orange/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            >
              <Send size={15} />
            </button>
          </div>

          <div className="px-3 pb-2 text-center">
            <p className="text-[10px] text-gray-400 font-sans">
              {mode === "ai" ? "IA open-source · Llama 3.3 · Paiement cash uniquement" : "Service client Le Super Prix"}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
