import { readFile } from "node:fs/promises";
import WordExtractor from "word-extractor";

const extractor = new WordExtractor();

export async function loadDoc(filePath: string): Promise<string> {
  const buffer = await readFile(filePath);
  const doc = await extractor.extract(buffer);
  return doc.getBody();
}
