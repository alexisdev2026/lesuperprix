import { z } from "zod";

/** Validation des messages envoyés par le navigateur (admin et public). */
export function messagesSchema(opts: { maxMessages: number; maxChars: number }) {
  return z.object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().trim().min(1).max(opts.maxChars),
        })
      )
      .min(1)
      // On ne garde que les N derniers messages
      .transform((msgs) => msgs.slice(-opts.maxMessages))
      // La conversation doit commencer par l'utilisateur (exigence de l'API)…
      .transform((msgs) => {
        const first = msgs.findIndex((m) => m.role === "user");
        return first === -1 ? [] : msgs.slice(first);
      })
      // …et se terminer par lui.
      .refine((msgs) => msgs.length > 0 && msgs[msgs.length - 1].role === "user", {
        message: "Le dernier message doit venir de l'utilisateur",
      }),
  });
}
