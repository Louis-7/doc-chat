import { NextRequest, NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { deleteBySource } from "@/lib/vectorstore/index";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const file = await prisma.uploadedFile.findFirst({
    where: { id, uploadedBy: session.userId },
  });

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  try {
    await deleteBySource(file.chromaSource);
  } catch (err) {
    console.error(`[delete] failed to remove chunks from Chroma:`, err);
  }

  try {
    await unlink(file.storedPath);
  } catch (err) {
    console.error(`[delete] failed to remove file from disk:`, err);
  }

  await prisma.uploadedFile.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
