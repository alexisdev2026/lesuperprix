import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { ToolInputError, type AgentTool, type ToolContext } from "@/lib/agents/tools";

export const DEFAULT_MODEL = process.env.AGENTS_MODEL || "claude-haiku-5-5";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface RunOptions {
  system: string;
  tools: AgentTool[];
  messages: ChatMessage[];
  ctx: ToolContext;
  model?: string;
  maxTokens?: number;
  maxTurns?: number;
}

export interface RunResult {
  text: string;
  /** Noms des outils appelés, dans l'ordre (utile pour le debug admin). */
  toolsUsed: string[];
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY manquante");
  client ??= new Anthropic();
  return client;
}

function textOf(content: Anthropic.Messages.ContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.Messages.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

/**
 * Boucle tool use : le modèle répond, appelle des outils, on exécute,
 * on renvoie les résultats… jusqu'à une réponse finale ou `maxTurns`.
 */
export async function runAgent({
  system,
  tools,
  messages,
  ctx,
  model = DEFAULT_MODEL,
  maxTokens = 1500,
  maxTurns = 8,
}: RunOptions): Promise<RunResult> {
  const anthropic = getClient();
  const byName = new Map(tools.map((t) => [t.definition.name, t]));
  const toolDefs = tools.map((t) => t.definition);
  const toolsUsed: string[] = [];

  const convo: Anthropic.Messages.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  let lastText = "";

  for (let turn = 0; turn < maxTurns; turn++) {
    const response = await anthropic.messages.create({
      model,
      max_tokens: maxTokens,
      // Le prompt système est identique d'un appel à l'autre : mis en cache.
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      ...(toolDefs.length ? { tools: toolDefs } : {}),
      messages: convo,
    });

    lastText = textOf(response.content) || lastText;

    if (response.stop_reason !== "tool_use") {
      return { text: lastText || "Je n'ai pas de réponse à proposer.", toolsUsed };
    }

    convo.push({ role: "assistant", content: response.content });

    const results: Anthropic.Messages.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      toolsUsed.push(block.name);
      const tool = byName.get(block.name);
      if (!tool) {
        results.push({ type: "tool_result", tool_use_id: block.id, is_error: true, content: "Outil inconnu." });
        continue;
      }
      try {
        const output = await tool.execute(block.input, ctx);
        results.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(output) });
      } catch (err) {
        // Ne jamais renvoyer le détail technique (SQL, connexion) au modèle.
        const message =
          err instanceof ToolInputError ? `Paramètres invalides : ${err.message}` : "Erreur technique, réessayez plus tard.";
        if (!(err instanceof ToolInputError)) {
          console.error(JSON.stringify({ level: "error", scope: "agents", agent: ctx.agentId, tool: block.name, error: String(err) }));
        }
        results.push({ type: "tool_result", tool_use_id: block.id, is_error: true, content: message });
      }
    }
    convo.push({ role: "user", content: results });
  }

  return {
    text: lastText || "J'ai atteint la limite d'étapes sans conclure. Reformulez ou précisez votre demande.",
    toolsUsed,
  };
}
