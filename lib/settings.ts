import { prisma } from "./db";
import { config } from "./config";

export const SETTING_KEYS = [
  "PROVIDER",
  "OPENAI_API_KEY",
  "AZURE_AUTH_METHOD",
  "AZURE_OPENAI_API_KEY",
  "AZURE_OPENAI_TOKEN",
  "AZURE_OPENAI_ENDPOINT",
  "AZURE_OPENAI_API_VERSION",
  "CHAT_MODEL",
  "EMBEDDING_MODEL",
  "TOP_K",
  "CHUNK_SIZE",
  "CHUNK_OVERLAP",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];
export type Provider = "openai" | "azure";
export type AzureAuthMethod = "api_key" | "entra";

export interface ResolvedSettings {
  provider: Provider;
  openaiApiKey: string;
  azureAuthMethod: AzureAuthMethod;
  azureApiKey: string;
  azureToken: string;
  azureEndpoint: string;
  azureApiVersion: string;
  isAzure: boolean;
  chatModel: string;
  embeddingModel: string;
  topK: number;
  chunkSize: number;
  chunkOverlap: number;
}

const defaultProvider: Provider = config.isAzure ? "azure" : "openai";
const defaultAzureAuthMethod: AzureAuthMethod =
  config.azureApiKey ? "api_key" : "entra";

const DEFAULTS: Record<SettingKey, string> = {
  PROVIDER: defaultProvider,
  OPENAI_API_KEY: config.openaiApiKey,
  AZURE_AUTH_METHOD: defaultAzureAuthMethod,
  AZURE_OPENAI_API_KEY: config.azureApiKey,
  AZURE_OPENAI_TOKEN: "",
  AZURE_OPENAI_ENDPOINT: config.azureEndpoint,
  AZURE_OPENAI_API_VERSION: config.azureApiVersion,
  CHAT_MODEL: config.chatModel,
  EMBEDDING_MODEL: config.embeddingModel,
  TOP_K: String(config.topK),
  CHUNK_SIZE: String(config.chunkSize),
  CHUNK_OVERLAP: String(config.chunkOverlap),
};

export async function getSettings(): Promise<ResolvedSettings> {
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  const provider =
    (map.get("PROVIDER") ?? DEFAULTS.PROVIDER) as Provider;
  const azureAuthMethod =
    (map.get("AZURE_AUTH_METHOD") ?? DEFAULTS.AZURE_AUTH_METHOD) as AzureAuthMethod;

  return {
    provider,
    openaiApiKey: map.get("OPENAI_API_KEY") ?? DEFAULTS.OPENAI_API_KEY,
    azureAuthMethod,
    azureApiKey: map.get("AZURE_OPENAI_API_KEY") ?? DEFAULTS.AZURE_OPENAI_API_KEY,
    azureToken: map.get("AZURE_OPENAI_TOKEN") ?? DEFAULTS.AZURE_OPENAI_TOKEN,
    azureEndpoint: map.get("AZURE_OPENAI_ENDPOINT") ?? DEFAULTS.AZURE_OPENAI_ENDPOINT,
    azureApiVersion:
      map.get("AZURE_OPENAI_API_VERSION") ?? DEFAULTS.AZURE_OPENAI_API_VERSION,
    isAzure: provider === "azure",
    chatModel: map.get("CHAT_MODEL") ?? DEFAULTS.CHAT_MODEL,
    embeddingModel: map.get("EMBEDDING_MODEL") ?? DEFAULTS.EMBEDDING_MODEL,
    topK: Number(map.get("TOP_K") ?? DEFAULTS.TOP_K),
    chunkSize: Number(map.get("CHUNK_SIZE") ?? DEFAULTS.CHUNK_SIZE),
    chunkOverlap: Number(map.get("CHUNK_OVERLAP") ?? DEFAULTS.CHUNK_OVERLAP),
  };
}

export async function getRawSettings(): Promise<Record<SettingKey, string>> {
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((r) => [r.key, r.value]));

  return Object.fromEntries(
    SETTING_KEYS.map((key) => [key, map.get(key) ?? DEFAULTS[key]]),
  ) as Record<SettingKey, string>;
}

export function validateSetting(key: string, value: string): string | null {
  if (!SETTING_KEYS.includes(key as SettingKey)) {
    return `Unknown setting: ${key}`;
  }

  switch (key) {
    case "OPENAI_API_KEY":
    case "AZURE_OPENAI_API_KEY":
    case "AZURE_OPENAI_TOKEN":
    case "AZURE_OPENAI_ENDPOINT":
    case "AZURE_OPENAI_API_VERSION":
      return null;
    case "PROVIDER":
      if (value !== "openai" && value !== "azure")
        return "Must be openai or azure";
      return null;
    case "AZURE_AUTH_METHOD":
      if (value !== "api_key" && value !== "entra")
        return "Must be api_key or entra";
      return null;
    case "CHAT_MODEL":
    case "EMBEDDING_MODEL":
      if (!value.trim()) return "Must not be empty";
      return null;
    case "TOP_K": {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 20)
        return "Must be an integer between 1 and 20";
      return null;
    }
    case "CHUNK_SIZE": {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 100 || n > 4000)
        return "Must be an integer between 100 and 4000";
      return null;
    }
    case "CHUNK_OVERLAP": {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 0 || n > 1000)
        return "Must be an integer between 0 and 1000";
      return null;
    }
    default:
      return null;
  }
}

export function validateSettingsCrossField(
  entries: Record<string, string>,
): string | null {
  const chunkSize = Number(entries.CHUNK_SIZE);
  const chunkOverlap = Number(entries.CHUNK_OVERLAP);
  if (chunkOverlap >= chunkSize) {
    return "Chunk Overlap must be less than Chunk Size";
  }
  return null;
}

export async function upsertSettings(
  entries: Record<string, string>,
): Promise<void> {
  await prisma.$transaction(
    Object.entries(entries).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  );
}
