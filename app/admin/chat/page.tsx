"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { MessageCircle, Send, Users, Circle } from "@/lib/icons";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ?? "http://localhost:3001";

interface Message {
  id:         string;
  roomId?:    string;
  senderId:   string;
  senderName: string;
  role:       string;
  text:       string;
  timestamp:  string;
}

interface Conversation {
  roomId:      string;
  label:       string;
  messages:    Message[];
  unread:      number;
  lastMessage: string;
  lastAt:      string;
  online:      boolean;
}

export default function AdminChatPage() {
  const { user, token } = useAuthStore((s) => ({ user: s.user, token: s.token }));

  const [conversations, setConversations] = useState<Map<string, Conversation>>(new Map());
  const [activeRoom, setActiveRoom]       = useState<string | null>(null);
  const [input, setInput]                 = useState("");
  const [connected, setConnected]         = useState(false);

  const socketRef   = useRef<Socket | null>(null);
  const bottomRef   = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRoomRef = useRef<string | null>(null);

  // Sync ref pour éviter stale closure dans handlers socket
  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);

  const upsertConv = useCallback((roomId: string, patch: Partial<Conversation>) => {
    setConversations((prev) => {
      const next = new Map(prev);
      const existing = next.get(roomId) ?? {
        roomId,
        label:       roomId.replace("support-", ""),
        messages:    [],
        unread:      0,
        lastMessage: "",
        lastAt:      new Date().toISOString(),
        online:      true,
      };
      next.set(roomId, { ...existing, ...patch });
      return next;
    });
  }, []);

  const addMessage = useCallback((roomId: string, msg: Message) => {
    setConversations((prev) => {
      const next     = new Map(prev);
      const existing = next.get(roomId) ?? {
        roomId,
        label:       roomId.replace("support-", "Client "),
        messages:    [],
        unread:      0,
        lastMessage: "",
        lastAt:      new Date().toISOString(),
        online:      true,
      };
      // Dedup par id
      if (existing.messages.some((m) => m.id === msg.id)) return prev;
      const isActive = roomId === activeRoomRef.current;
      next.set(roomId, {
        ...existing,
        messages:    [...existing.messages, msg],
        lastMessage: msg.text,
        lastAt:      msg.timestamp,
        unread:      isActive ? 0 : existing.unread + 1,
      });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join_room", "admin-dispatch");
    });

    socket.on("disconnect", () => setConnected(false));

    // Liste complète des conversations actives (envoyée au join admin-dispatch)
    socket.on("conversation_list", (convs: Array<{ roomId: string; userName: string; messages: Message[] }>) => {
      for (const conv of convs) {
        socket.emit("join_room", conv.roomId);
        const lastMsg = conv.messages[conv.messages.length - 1];
        upsertConv(conv.roomId, {
          label:       conv.userName,
          messages:    conv.messages,
          lastMessage: lastMsg?.text ?? "",
          lastAt:      lastMsg?.timestamp ?? new Date().toISOString(),
          unread:      conv.messages.length,
          online:      true,
        });
      }
    });

    // Historique d'une salle (envoyé quand admin rejoint la salle)
    socket.on("room_history", (ev: { roomId: string; messages: Message[] }) => {
      setConversations((prev) => {
        const next     = new Map(prev);
        const existing = next.get(ev.roomId);
        if (!existing) return prev;
        const existingIds = new Set(existing.messages.map((m) => m.id));
        const newMsgs = ev.messages.filter((m) => !existingIds.has(m.id));
        if (newMsgs.length === 0) return prev;
        const lastMsg = ev.messages[ev.messages.length - 1];
        next.set(ev.roomId, {
          ...existing,
          messages:    [...newMsgs, ...existing.messages].sort(
            (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          ),
          lastMessage: lastMsg?.text ?? existing.lastMessage,
          lastAt:      lastMsg?.timestamp ?? existing.lastAt,
        });
        return next;
      });
    });

    // Message temps réel
    socket.on("message", (msg: Message) => {
      const roomId = msg.roomId ?? activeRoomRef.current ?? "";
      if (!roomId) return;
      socket.emit("join_room", roomId);
      addMessage(roomId, msg);
    });

    // Nouvelle conversation (client vient de se connecter)
    socket.on("new_conversation", (ev: { roomId: string; userName: string }) => {
      socket.emit("join_room", ev.roomId);
      upsertConv(ev.roomId, { online: true, label: ev.userName });
    });

    socket.on("user_joined", (ev: { userId: string; userName: string; roomId?: string }) => {
      const roomId = ev.roomId ?? "";
      if (!roomId || roomId === "admin-dispatch") return;
      socket.emit("join_room", roomId);
      upsertConv(roomId, { online: true, label: ev.userName });
    });

    socket.on("user_left", (ev: { userId: string; roomId?: string }) => {
      const roomId = ev.roomId ?? "";
      if (!roomId) return;
      upsertConv(roomId, { online: false });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeRoom]);

  // Marquer comme lu quand on change de conversation
  useEffect(() => {
    if (!activeRoom) return;
    setConversations((prev) => {
      const next = new Map(prev);
      const c = next.get(activeRoom);
      if (c && c.unread > 0) next.set(activeRoom, { ...c, unread: 0 });
      return next;
    });
  }, [activeRoom]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || !activeRoom || !socketRef.current) return;
    socketRef.current.emit("message", { text, roomId: activeRoom });
    setInput("");
    if (typingTimer.current) clearTimeout(typingTimer.current);
    socketRef.current.emit("typing", { roomId: activeRoom, isTyping: false });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (!socketRef.current || !activeRoom) return;
    socketRef.current.emit("typing", { roomId: activeRoom, isTyping: true });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current?.emit("typing", { roomId: activeRoom, isTyping: false });
    }, 1500);
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("fr-CI", { hour: "2-digit", minute: "2-digit" });

  const convList = Array.from(conversations.values()).sort(
    (a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime()
  );
  const activeConv = activeRoom ? conversations.get(activeRoom) : null;
  const totalUnread = convList.reduce((s, c) => s + c.unread, 0);

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-56px)] lg:h-[calc(100vh-0px)]">
      {/* Liste des conversations — colonne gauche sur desktop, panneau plein sur mobile si pas de conv active */}
      <aside
        className={cn(
          "bg-white border-r border-gray-100 flex flex-col flex-shrink-0",
          "md:w-72",
          // Mobile : visible uniquement si pas de conversation active
          activeConv ? "hidden md:flex" : "flex w-full"
        )}
      >
        <div className="px-4 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h1 className="font-display font-bold text-gray-900 flex items-center gap-2">
              <MessageCircle size={18} className="text-brand-orange" />
              Chat Support
              {totalUnread > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {totalUnread}
                </span>
              )}
            </h1>
            <span className={cn("flex items-center gap-1 text-xs font-sans", connected ? "text-green-600" : "text-gray-400")}>
              <Circle size={6} className={connected ? "fill-green-500 text-green-500" : "fill-gray-400 text-gray-400"} />
              {connected ? "Connecte" : "Deconnecte"}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {convList.length === 0 ? (
            <div className="p-6 text-center text-gray-400">
              <Users size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm font-sans">En attente de clients...</p>
            </div>
          ) : (
            convList.map((conv) => (
              <button
                key={conv.roomId}
                onClick={() => setActiveRoom(conv.roomId)}
                className={cn(
                  "w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors",
                  activeRoom === conv.roomId && "bg-brand-orange/5 border-l-2 border-brand-orange"
                )}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-semibold text-sm text-gray-900 truncate flex items-center gap-1.5">
                    <Circle
                      size={7}
                      className={cn(
                        "flex-shrink-0",
                        conv.online ? "fill-green-500 text-green-500" : "fill-gray-300 text-gray-300"
                      )}
                    />
                    {conv.label}
                  </span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {conv.unread > 0 && (
                      <span className="bg-brand-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {conv.unread}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-400">{formatTime(conv.lastAt)}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 truncate font-sans">{conv.lastMessage || "Nouvelle conversation"}</p>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Zone de chat — colonne droite desktop, plein ecran mobile si conv active */}
      <div
        className={cn(
          "flex-1 flex flex-col overflow-hidden",
          // Mobile : visible uniquement si conversation active
          activeConv ? "flex" : "hidden md:flex"
        )}
      >
        {!activeConv ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto mb-3 opacity-20" />
              <p className="font-sans text-sm">Selectionnez une conversation</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header conversation avec retour sur mobile */}
            <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => setActiveRoom(null)}
                aria-label="Retour aux conversations"
                className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors flex-shrink-0"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <Circle
                size={8}
                className={cn("flex-shrink-0", activeConv.online ? "fill-green-500 text-green-500" : "fill-gray-300 text-gray-300")}
              />
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-sm text-gray-900 truncate">{activeConv.label}</p>
                <p className="text-xs text-gray-400 font-sans">{activeConv.online ? "En ligne" : "Hors ligne"}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
              {activeConv.messages.map((msg) => {
                const isAdmin = msg.senderId === user?.id || msg.role === "ADMIN";
                return (
                  <div key={msg.id} className={cn("flex flex-col", isAdmin ? "items-end" : "items-start")}>
                    {!isAdmin && (
                      <span className="text-[10px] text-gray-400 mb-0.5 px-1">{msg.senderName}</span>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] md:max-w-[70%] px-3 py-2 rounded-2xl text-sm leading-relaxed",
                        isAdmin
                          ? "bg-brand-navy text-white rounded-br-sm"
                          : "bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-sm"
                      )}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-0.5 px-1">{formatTime(msg.timestamp)}</span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-3 flex-shrink-0">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder={`Repondre a ${activeConv.label}...`}
                maxLength={500}
                className="flex-1 text-sm font-sans border border-gray-200 rounded-full px-4 py-2.5 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || !connected}
                aria-label="Envoyer"
                className="w-10 h-10 rounded-full bg-brand-navy text-white flex items-center justify-center hover:bg-brand-navy/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
              >
                <Send size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
