import { readFile } from "node:fs/promises";
import matter from "gray-matter";

export async function loadMarkdown(filePath: string): Promise<string> {
  const raw = await readFile(filePath, "utf-8");
  const { data, content } = matter(raw);

  const parts: string[] = [];
  if (data && Object.keys(data).length > 0) {
    parts.push(
      Object.entries(data)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n"),
    );
  }
  parts.push(content);
  return parts.join("\n\n");
}
