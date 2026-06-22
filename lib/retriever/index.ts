import { config } from "../config";
import { embedTexts } from "../embedder/index";
import { queryCollection, type QueryResult } from "../vectorstore/index";
import type { ResolvedSettings } from "../settings";

export async function retrieve(
  question: string,
  settings?: ResolvedSettings,
): Promise<QueryResult[]> {
  const [embedding] = await embedTexts([question], settings);
  const results = await queryCollection(embedding, settings?.topK ?? config.topK);
  return results;
}
