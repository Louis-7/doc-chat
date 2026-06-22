import { ChromaClient, Collection } from "chromadb";
import { config } from "../config";
import type { Chunk } from "../types";
import { createHash } from "node:crypto";

let collection: Collection | null = null;

function chunkId(chunk: Chunk): string {
  const hash = createHash("sha256")
    .update(`${chunk.source}::${chunk.chunkIndex}`)
    .digest("hex")
    .slice(0, 16);
  return hash;
}

async function getClient(): Promise<ChromaClient> {
  return new ChromaClient({ path: config.chromaUrl });
}

export async function getCollection(): Promise<Collection> {
  if (collection) return collection;
  const client = await getClient();
  collection = await client.getOrCreateCollection({
    name: config.collectionName,
    metadata: { "hnsw:space": "cosine" },
  });
  return collection;
}

export async function resetCollection(): Promise<void> {
  const client = await getClient();
  try {
    await client.deleteCollection({ name: config.collectionName });
  } catch {
    // collection may not exist yet
  }
  collection = null;
}

export async function upsertChunks(
  chunks: Chunk[],
  embeddings: number[][],
): Promise<void> {
  const col = await getCollection();

  const BATCH = 100;
  for (let i = 0; i < chunks.length; i += BATCH) {
    const batchChunks = chunks.slice(i, i + BATCH);
    const batchEmbeddings = embeddings.slice(i, i + BATCH);

    await col.upsert({
      ids: batchChunks.map(chunkId),
      embeddings: batchEmbeddings,
      documents: batchChunks.map((c) => c.text),
      metadatas: batchChunks.map((c) => ({
        source: c.source,
        chunkIndex: c.chunkIndex,
      })),
    });
  }
}

export async function deleteBySource(source: string): Promise<void> {
  const col = await getCollection();
  await col.delete({ where: { source } });
}

export interface QueryResult {
  text: string;
  source: string;
  distance: number;
}

export async function queryCollection(
  embedding: number[],
  topK: number,
): Promise<QueryResult[]> {
  const col = await getCollection();
  const results = await col.query({
    queryEmbeddings: [embedding],
    nResults: topK,
  });

  const items: QueryResult[] = [];
  const docs = results.documents?.[0] ?? [];
  const metas = results.metadatas?.[0] ?? [];
  const dists = results.distances?.[0] ?? [];

  for (let i = 0; i < docs.length; i++) {
    if (!docs[i]) continue;
    items.push({
      text: docs[i] as string,
      source: (metas[i] as any)?.source ?? "unknown",
      distance: dists[i] ?? 1,
    });
  }

  return items;
}
