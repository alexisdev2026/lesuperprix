import { notFound } from "next/navigation";
import { getAgent, toMeta } from "@/lib/agents/definitions";
import AgentChat from "@/components/agents/AgentChat";

export default function AgentPage({ params }: { params: { id: string } }) {
  const agent = getAgent(params.id);
  if (!agent) notFound();
  return <AgentChat agent={toMeta(agent)} />;
}
