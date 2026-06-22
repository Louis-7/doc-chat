function env(key: string, fallback?: string): string {
  return process.env[key] ?? fallback ?? "";
}

const isAzure = !!(env("AZURE_OPENAI_API_KEY") && env("AZURE_OPENAI_ENDPOINT"));

export const config = {
  isAzure,

  openaiApiKey: env("OPENAI_API_KEY"),

  azureApiKey: env("AZURE_OPENAI_API_KEY"),
  azureEndpoint: env("AZURE_OPENAI_ENDPOINT"),
  azureApiVersion: env("AZURE_OPENAI_API_VERSION", "2024-12-01-preview"),

  embeddingModel: env("EMBEDDING_MODEL", "text-embedding-3-small"),
  chatModel: env("CHAT_MODEL", "gpt-4o-mini"),

  chromaUrl: env("CHROMA_URL", "http://localhost:8000"),
  collectionName: env("COLLECTION_NAME", "docchat_kb"),

  chunkSize: Number(env("CHUNK_SIZE", "800")),
  chunkOverlap: Number(env("CHUNK_OVERLAP", "100")),

  topK: Number(env("TOP_K", "5")),

  jwtSecret: env("JWT_SECRET", "change-me-to-a-random-secret"),
  uploadsDir: env("UPLOADS_DIR", "./uploads"),
} as const;
