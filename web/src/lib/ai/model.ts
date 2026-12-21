import { google } from "@ai-sdk/google";

export function getAiModel() {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const modelId = process.env.AI_MODEL;

  if (!apiKey || !modelId) {
    return null;
  }

  return {
    model: google(modelId),
    mayBeReviewed: true,
  };
}

export type AiModel = NonNullable<ReturnType<typeof getAiModel>>;