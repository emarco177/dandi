let started = false;

export async function register() {
  if (
    started ||
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.AGENTPOND_ENABLED !== "true"
  ) {
    return;
  }

  const [
    { createSupabaseSpanExporter },
    { SimpleSpanProcessor },
    { NodeTracerProvider },
  ] = await Promise.all([
    import("@agentpond/supabase"),
    import("@opentelemetry/sdk-trace-base"),
    import("@opentelemetry/sdk-trace-node"),
  ]);
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "AgentPond requires NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and a server-only SUPABASE_SECRET_KEY",
    );
  }

  const provider = new NodeTracerProvider({
    spanProcessors: [
      new SimpleSpanProcessor(createSupabaseSpanExporter({ url, secretKey })),
    ],
  });
  provider.register();
  started = true;
}
