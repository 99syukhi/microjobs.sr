const MAX_RETRIES = 2;

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function generateAIResponse(
    prompt: string
): Promise<string> {

    const provider = process.env.AI_PROVIDER || "google";
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const model = process.env.SPAM_AI_MODEL;

    if (provider !== "google") {
        throw new Error("Unsupported AI provider: " + provider);
    }

    if (!apiKey || !model) {
        throw new Error("AI configuration is missing.");
    }

    const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {

        const response = await fetch(url, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },

            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: prompt }]
                    }
                ],
                generationConfig: {
                    temperature: 0.1
                }
            }),

            signal: AbortSignal.timeout(60000)
        });

        const data = await response.json();

        if (!response.ok) {

            if (
                response.status === 503 &&
                attempt < MAX_RETRIES
            ) {
                console.warn(
                    "AI service busy. Retrying..."
                );

                await delay(2000 * Math.pow(2, attempt));
                continue;
            }

            throw new Error(
                `AI API Error: ${response.status}`
            );
        }

        const answer = data.candidates?.[0]?.content?.parts
            ?.filter((part: { thought?: boolean }) => !part.thought)
            .map((part: { text?: string }) => part.text ?? "")
            .join("\n");

        if (!answer?.trim()) {
            throw new Error("AI returned an empty response.");
        }

        return answer;
    }

    throw new Error("AI service unavailable.");
}
