import path from "node:path";
import { loadPdf } from "./pdf";
import { loadDoc } from "./doc";
import { loadDocx } from "./docx";
import { loadMarkdown } from "./markdown";

export async function loadFile(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".pdf":
      return loadPdf(filePath);
    case ".doc":
      return loadDoc(filePath);
    case ".docx":
      return loadDocx(filePath);
    case ".md":
      return loadMarkdown(filePath);
    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}
