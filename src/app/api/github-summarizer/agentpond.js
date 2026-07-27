import { SpanStatusCode, trace } from "@opentelemetry/api";

const capture = {
  recordInputs: true,
  recordOutputs: true,
};

export async function traceSummary(input, run) {
  if (process.env.AGENTPOND_ENABLED !== "true") {
    return run();
  }

  return trace.getTracer("dandi").startActiveSpan(
    "dandi.summarize-readme",
    {
      attributes: {
        "openinference.span.kind": "CHAIN",
        ...(capture.recordInputs
          ? {
              "input.value": JSON.stringify(input),
              "input.mime_type": "application/json",
            }
          : {}),
      },
    },
    async (span) => {
      try {
        const output = await run();
        if (capture.recordOutputs) {
          span.setAttributes({
            "output.value": JSON.stringify(output),
            "output.mime_type": "application/json",
          });
        }
        return output;
      } catch (error) {
        span.recordException(
          error instanceof Error ? error : new Error(String(error)),
        );
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : String(error),
        });
        throw error;
      } finally {
        span.end();
      }
    },
  );
}
