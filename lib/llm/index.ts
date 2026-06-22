import OpenAI, { AzureOpenAI } from "openai";
import { config } from "../config";
import type { ResolvedSettings } from "../settings";
import type { QueryResult } from "../vectorstore/index";

const NO_INFO_RESPONSE = "No relevant information found in the knowledge base.";

function getDefaultClient(): OpenAI {
  if (config.isAzure) {
    return new AzureOpenAI({
      apiKey: config.azureApiKey,
      endpoint: config.azureEndpoint,
      apiVersion: config.azureApiVersion,
    });
  }
  return new OpenAI({ apiKey: config.openaiApiKey });
}

function clientFromSettings(s: ResolvedSettings): OpenAI {
  if (s.isAzure) {
    const base = { endpoint: s.azureEndpoint, apiVersion: s.azureApiVersion };
    if (s.azureAuthMethod === "entra") {
      const token = s.azureToken;
      return new AzureOpenAI({ ...base, apiKey: "", azureADTokenProvider: async () => token });
    }
    return new AzureOpenAI({ ...base, apiKey: s.azureApiKey });
  }
  return new OpenAI({ apiKey: s.openaiApiKey });
}

const defaultClient = getDefaultClient();

export function buildRAGSystemMessage(chunks: QueryResult[]): string {
  const retrieved = chunks
    .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.text}`)
    .join("\n\n");

  return (
    "You are a helpful assistant. Use the following knowledge base content " +
    "to answer questions when relevant. If the information is not in the " +
    "knowledge base, you may still answer based on your general knowledge, " +
    "but prefer knowledge base content when available.\n\n" +
    `【Knowledge Base Content】:\n${retrieved}`
  );
}

function buildPrompt(chunks: QueryResult[], question: string): string {
  const retrieved = chunks
    .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.text}`)
    .join("\n\n");

  return `You are a professional technical documentation assistant. Answer the user's question based strictly on the knowledge base content below.

【Knowledge Base Content】:
${retrieved}

【User Question】:
${question}

Instructions:
1. Only answer based on the knowledge base. Do NOT fabricate.
2. If the knowledge base does not contain the answer, reply: "${NO_INFO_RESPONSE}"
3. Provide clear, structured responses.`;
}

export async function generateAnswer(
  question: string,
  chunks: QueryResult[],
  settings?: ResolvedSettings,
): Promise<string> {
  if (chunks.length === 0) {
    return NO_INFO_RESPONSE;
  }

  const client = settings ? clientFromSettings(settings) : defaultClient;
  const model = settings?.chatModel ?? config.chatModel;
  const systemPrompt = buildPrompt(chunks, question);

  const completion = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: question },
    ],
  });

  return completion.choices[0]?.message?.content?.trim() ?? NO_INFO_RESPONSE;
}

export async function* generateAnswerStream(
  messages: OpenAI.ChatCompletionMessageParam[],
  ragSystemMessage?: string,
  settings?: ResolvedSettings,
): AsyncIterable<string> {
  const client = settings ? clientFromSettings(settings) : defaultClient;
  const model = settings?.chatModel ?? config.chatModel;

  const allMessages: OpenAI.ChatCompletionMessageParam[] = [];

  if (ragSystemMessage) {
    allMessages.push({ role: "system", content: ragSystemMessage });
  }
  allMessages.push(...messages);

  const stream = await client.chat.completions.create({
    model,
    messages: allMessages,
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      yield delta;
    }
  }
}
