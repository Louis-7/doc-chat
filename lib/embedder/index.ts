import OpenAI, { AzureOpenAI } from "openai";
import { config } from "../config";
import type { ResolvedSettings } from "../settings";

const BATCH_SIZE = 100;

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

export async function embedTexts(
  texts: string[],
  settings?: ResolvedSettings,
): Promise<number[][]> {
  const client = settings ? clientFromSettings(settings) : defaultClient;
  const model = settings?.embeddingModel ?? config.embeddingModel;
  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await client.embeddings.create({
      model,
      input: batch,
    });

    const sorted = response.data.sort((a, b) => a.index - b.index);
    allEmbeddings.push(...sorted.map((d) => d.embedding));
  }

  return allEmbeddings;
}
