import type { BeastMode } from "../utils";
import type { Message, UserMemory } from "../store";
import { buildSystemPrompt, detectBeastFromMessage } from "./prompts";

export interface ChatRequest {
  message: string;
  beast: BeastMode;
  history: Message[];
  memory: UserMemory;
  apiKey: string;
}

export interface StreamChunk {
  content: string;
  done: boolean;
  error?: string;
}

export async function* streamChat(request: ChatRequest): AsyncGenerator<StreamChunk> {
  const { message, beast, history, memory, apiKey } = request;

  // Auto-detect beast if not specified
  const activeBeast = beast || detectBeastFromMessage(message);

  const systemPrompt = buildSystemPrompt(activeBeast, memory);

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      yield { content: "", done: true, error: `API Error: ${response.status} - ${error}` };
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      yield { content: "", done: true, error: "No response body" };
      return;
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === "data: [DONE]") continue;
        if (!trimmed.startsWith("data: ")) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            yield { content: delta, done: false };
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    yield { content: "", done: true };
  } catch (error) {
    yield {
      content: "",
      done: true,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Extract memory updates from assistant response
export function extractMemoryUpdates(
  message: string,
  response: string
): Partial<UserMemory> {
  const updates: Partial<UserMemory> = {};

  // Extract income mentions
  const incomeMatch = response.match(/(?:income|salary|earn)[^\d]*₹?\s*([\d,]+)/i) ||
    message.match(/(?:i (?:earn|make|get|have)|my (?:income|salary|earning))[^\d]*₹?\s*([\d,]+)/i);
  if (incomeMatch) {
    updates.monthlyIncome = parseInt(incomeMatch[1].replace(/,/g, ""));
  }

  // Extract savings
  const savingsMatch = message.match(/(?:i have|my savings?)[^\d]*₹?\s*([\d,]+)/i);
  if (savingsMatch) {
    updates.currentSavings = parseInt(savingsMatch[1].replace(/,/g, ""));
  }

  // Extract skills
  const skillsMatch = message.match(/(?:i (?:know|can|have skill in|am good at))\s+([^.!?]+)/i);
  if (skillsMatch) {
    const skillText = skillsMatch[1];
    const skills = skillText.split(/,|and/).map((s) => s.trim()).filter(Boolean);
    if (skills.length) updates.skills = skills;
  }

  return updates;
}
