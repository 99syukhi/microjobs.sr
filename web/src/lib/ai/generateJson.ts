import { generateText } from "ai";
import { z } from "zod";

import type { AiModel } from "@/lib/ai/model";

const TIMEOUT = 50_000;
const ATTEMPTS = 2;

/**
 * Asks the model for JSON and checks it against a schema. The format is part of
 * the instructions, because Gemma may not support structured output settings.
 */
export async function generateJson<T extends z.ZodType>(
  { model, isGemma }: AiModel,
  {
    schema,
    instructions,
    data,
  }: { schema: T; instructions: string; data: object }
): Promise<z.infer<T>> {
  // One time limit for all attempts, so the page never waits longer than this.
  const abortSignal = AbortSignal.timeout(TIMEOUT);
  let lastError: unknown;

  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const { text } = await generateText({
      model,
      instructions: `${instructions}

Answer with one JSON object and nothing else. It must follow this JSON schema:
${JSON.stringify(z.toJSONSchema(schema))}`,
      prompt: JSON.stringify(data),
      maxOutputTokens: 8000,
      maxRetries: 2,
      abortSignal,
      // Gemma only knows "minimal" (off) and "high". Off keeps answers fast.
      providerOptions: isGemma
        ? { google: { thinkingConfig: { thinkingLevel: "minimal" } } }
        : undefined,
    });

    try {
      return schema.parse(
        JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1))
      );
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error("The AI answer was not valid JSON.", { cause: lastError });
}
