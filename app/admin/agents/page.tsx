import Link from "next/link";
import { ChevronRight } from "@/lib/icons";
import { AGENTS, toMeta, type Equipe } from "@/lib/agents/definitions";
import PendingActionsLink from "@/components/agents/PendingActionsLink";

export const metadata = { title: "Agents IA — Admin" };

const EQUIPES: { equipe: Equipe; titre: string }[] = [
  { equipe: "Vente", titre: "Vente" },
  { equipe: "Marketing", titre: "Marketing" },
  { equipe: "Community management", titre: "Community management" },
];

export default function AgentsPage() {
  // Seules les métadonnées partent vers le navigateur, jamais les prompts.
  const agents = AGENTS.map(toMeta);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">Agents IA</h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Votre équipe de 10 assistants. Ils proposent, vous validez.
        </p>
      </div>

      <PendingActionsLink />

      {EQUIPES.map(({ equipe, titre }) => (
        <section key={equipe} aria-labelledby={`equipe-${equipe}`}>
          <h2
            id={`equipe-${equipe}`}
            className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans mb-2.5"
          >
            {titre}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {agents
              .filter((a) => a.equipe === equipe)
              .map((a) => (
                <Link
                  key={a.id}
                  href={`/admin/agents/${a.id}`}
                  className="group flex items-start gap-3 bg-white border border-gray-100 rounded-2xl shadow-sm p-4 hover:border-brand-orange/40 hover:shadow-md transition-all"
                >
                  <span className="text-3xl leading-none flex-shrink-0" aria-hidden="true">{a.emoji}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-display font-bold text-gray-900">{a.nom}</span>
                    <span className="block text-sm text-gray-500 font-sans mt-0.5 leading-snug">{a.description}</span>
                  </span>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-brand-orange mt-1 flex-shrink-0" />
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
