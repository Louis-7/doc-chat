import { loadFile } from "./loader/index";
import { chunkDocument } from "./chunker/index";
import { embedTexts } from "./embedder/index";
import { upsertChunks, resetCollection } from "./vectorstore/index";
import { getSettings } from "./settings";
import path from "node:path";

export async function ingestFile(
  filePath: string,
  chromaSource: string,
): Promise<number> {
  const settings = await getSettings();

  const text = await loadFile(filePath);
  if (text.trim().length === 0) {
    throw new Error("File has no extractable text content");
  }

  const ext = path.extname(filePath).toLowerCase();
  const doc = { text, source: chromaSource, extension: ext };
  const chunks = chunkDocument(doc, {
    chunkSize: settings.chunkSize,
    chunkOverlap: settings.chunkOverlap,
  });

  const embeddings = await embedTexts(chunks.map((c) => c.text), settings);
  await upsertChunks(chunks, embeddings);

  return chunks.length;
}

export async function reindexAll(): Promise<{ total: number; failed: string[] }> {
  const { prisma } = await import("./db");

  const files = await prisma.uploadedFile.findMany({
    where: { status: { in: ["ready", "error"] } },
  });

  if (files.length === 0) {
    return { total: 0, failed: [] };
  }

  await resetCollection();

  const failed: string[] = [];

  for (const file of files) {
    try {
      await prisma.uploadedFile.update({
        where: { id: file.id },
        data: { status: "ingesting" },
      });

      const chunkCount = await ingestFile(file.storedPath, file.chromaSource);

      await prisma.uploadedFile.update({
        where: { id: file.id },
        data: { status: "ready", chunkCount },
      });
    } catch (err) {
      console.error(`[reindex] failed for ${file.filename}:`, err);
      failed.push(file.filename);
      await prisma.uploadedFile.update({
        where: { id: file.id },
        data: { status: "error" },
      });
    }
  }

  return { total: files.length, failed };
}
