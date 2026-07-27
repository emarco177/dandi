-- AgentPond uses a server-only Supabase secret to write trace batches.
-- Keep the bucket private because traces can contain complete user content.
INSERT INTO storage.buckets (id, name, public)
VALUES ('agentpond', 'agentpond', false)
ON CONFLICT (id) DO UPDATE
SET public = false;
