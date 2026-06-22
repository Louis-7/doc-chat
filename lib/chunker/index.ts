import { config } from "../config";
import type { Chunk, LoadedDocument } from "../types";

interface ChunkOptions {
  chunkSize?: number;
  chunkOverlap?: number;
}

export function chunkDocument(doc: LoadedDocument, opts?: ChunkOptions): Chunk[] {
  const chunkSize = opts?.chunkSize ?? config.chunkSize;
  const chunkOverlap = opts?.chunkOverlap ?? config.chunkOverlap;
  const text = doc.text;
  const chunks: Chunk[] = [];

  if (text.length <= chunkSize) {
    chunks.push({ text, source: doc.source, chunkIndex: 0 });
    return chunks;
  }

  let start = 0;
  let idx = 0;

  while (start < text.length) {
    let end = Math.min(start + chunkSize, text.length);

    if (end < text.length) {
      const window = text.slice(start, end);
      const lastParagraph = window.lastIndexOf("\n\n");
      const lastNewline = window.lastIndexOf("\n");
      const lastPeriod = window.lastIndexOf(". ");

      if (lastParagraph > chunkSize * 0.5) {
        end = start + lastParagraph + 2;
      } else if (lastNewline > chunkSize * 0.5) {
        end = start + lastNewline + 1;
      } else if (lastPeriod > chunkSize * 0.5) {
        end = start + lastPeriod + 2;
      }
    }

    const chunkText = text.slice(start, end).trim();
    if (chunkText.length > 0) {
      chunks.push({ text: chunkText, source: doc.source, chunkIndex: idx++ });
    }

    const nextStart = end - chunkOverlap;
    start = nextStart <= start ? end : nextStart;
  }

  return chunks;
}

