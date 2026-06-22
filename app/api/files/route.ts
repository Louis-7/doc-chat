import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { config } from "@/lib/config";
import { ingestFile } from "@/lib/ingest";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".md"]);

function getMimeType(ext: string): string {
  const map: Record<string, string> = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".md": "text/markdown",
  };
  return map[ext] || "application/octet-stream";
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const files = await prisma.uploadedFile.findMany({
    where: { uploadedBy: session.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ files });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files") as File[];

  if (files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  await mkdir(config.uploadsDir, { recursive: true });

  const results = [];

  for (const file of files) {
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      results.push({ filename: file.name, error: `Unsupported file type: ${ext}` });
      continue;
    }

    const id = crypto.randomUUID().slice(0, 8);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storedName = `${id}_${safeName}`;
    const storedPath = path.join(config.uploadsDir, storedName);
    const chromaSource = storedName;

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(storedPath, buffer);

    const record = await prisma.uploadedFile.create({
      data: {
        filename: file.name,
        storedPath,
        fileSize: buffer.length,
        mimeType: getMimeType(ext),
        chromaSource,
        status: "ingesting",
        uploadedBy: session.userId,
      },
    });

    // Async ingestion — don't await, let it run in the background
    ingestFile(storedPath, chromaSource)
      .then(async (chunkCount) => {
        await prisma.uploadedFile.update({
          where: { id: record.id },
          data: { status: "ready", chunkCount },
        });
      })
      .catch(async (err) => {
        console.error(`[upload] ingestion failed for ${file.name}:`, err);
        await prisma.uploadedFile.update({
          where: { id: record.id },
          data: { status: "error" },
        });
      });

    results.push(record);
  }

  return NextResponse.json({ files: results });
}
