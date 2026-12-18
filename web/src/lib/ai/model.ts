import { google } from "@ai-sdk/google";

const DEFAULT_MODEL = "gemma-4-31b-it";

/** Returns the AI model, or null when no API key is configured. */
export function getAiModel() {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return null;
  }

  const id = process.env.AI_MODEL || DEFAULT_MODEL;

  return {
    model: google(id),
    isGemma: id.startsWith("gemma-"),
    // Without billing on the Google project, Google may use and review what is
    // sent. Set GOOGLE_AI_BILLING only after billing is active for the API key.
    mayBeReviewed: process.env.GOOGLE_AI_BILLING !== "true",
  };
}

export type AiModel = NonNullable<ReturnType<typeof getAiModel>>;
