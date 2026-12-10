-- ============================================================================
-- Agents IA — Le Super Prix
-- À exécuter UNE FOIS dans la console SQL de Neon, connecté en propriétaire
-- de la base (neondb_owner). Remplacez le mot de passe avant d'exécuter.
--
-- Ensuite : DATABASE_URL_AGENTS=postgresql://agents_ia:<mot-de-passe>@<hôte>/neondb?sslmode=require
-- ============================================================================

-- 1. Rôle dédié, en lecture seule sur les données boutique
CREATE ROLE agents_ia LOGIN PASSWORD 'REMPLACER-PAR-UN-MOT-DE-PASSE-FORT';

GRANT CONNECT ON DATABASE neondb TO agents_ia;
GRANT USAGE ON SCHEMA public TO agents_ia;

-- Les tables Prisma portent des noms avec majuscule : guillemets obligatoires
GRANT SELECT ON "Product", "Category", "Order", "OrderItem", "User" TO agents_ia;

-- Seul droit d'écriture sur la boutique : la description produit,
-- utilisé uniquement par le bouton « Valider » de l'admin.
GRANT UPDATE ("description", "updatedAt") ON "Product" TO agents_ia;

-- 2. Schéma séparé : Prisma (`db push`) ne gère que `public` et ne supprimera pas cette table
CREATE SCHEMA IF NOT EXISTS agents;

CREATE TABLE IF NOT EXISTS agents.agent_actions (
  id           BIGSERIAL PRIMARY KEY,
  agent        TEXT        NOT NULL,
  type         TEXT        NOT NULL,
  payload      JSONB       NOT NULL,
  statut       TEXT        NOT NULL DEFAULT 'en_attente'
               CHECK (statut IN ('en_attente', 'validee', 'refusee')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at   TIMESTAMPTZ,
  decided_by   TEXT
);

CREATE INDEX IF NOT EXISTS agent_actions_statut_idx
  ON agents.agent_actions (statut, created_at DESC);

GRANT USAGE ON SCHEMA agents TO agents_ia;
GRANT SELECT, INSERT, UPDATE ON agents.agent_actions TO agents_ia;
GRANT USAGE, SELECT ON SEQUENCE agents.agent_actions_id_seq TO agents_ia;

-- Pas de DELETE : l'historique des propositions est conservé.
