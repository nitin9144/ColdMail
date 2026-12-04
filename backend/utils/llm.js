import { ChatGroq } from "@langchain/groq";

function getRateLimitDelayMs(error) {
  const headers = error?.headers;
  const retryAfterMs =
    headers?.get?.("retry-after-ms") ?? headers?.["retry-after-ms"];
  if (retryAfterMs != null && Number.isFinite(Number(retryAfterMs))) {
    return Math.min(60_000, Math.max(0, Number(retryAfterMs)) + 250);
  }

  const retryAfter =
    headers?.get?.("retry-after") ?? headers?.["retry-after"];
  if (retryAfter != null) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return Math.min(60_000, Math.max(0, seconds * 1000) + 250);
    }
    const dateDelay = Date.parse(retryAfter) - Date.now();
    if (Number.isFinite(dateDelay)) {
      return Math.min(60_000, Math.max(0, dateDelay) + 250);
    }
  }

  const match = error?.message?.match(/try again in\s+([\d.]+)\s*s/i);
  if (match) {
    return Math.min(60_000, Math.max(0, Number(match[1]) * 1000) + 250);
  }
  return 20_000;
}

export async function invokeChatModel(model, messages) {
  try {
    return await model.invoke(messages);
  } catch (error) {
    if (error?.status !== 429) throw error;
    await new Promise((resolve) =>
      setTimeout(resolve, getRateLimitDelayMs(error))
    );
    return model.invoke(messages);
  }
}

export function createChatLlm() {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is required");
  }

  return new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "openai/gpt-oss-20b",
    temperature: 0,
    maxTokens: 700,
    reasoningEffort: "low",
  });
}
