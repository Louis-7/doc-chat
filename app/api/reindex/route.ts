import { getSession } from "@/lib/auth";
import { reindexAll } from "@/lib/ingest";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await reindexAll();
    return Response.json(result);
  } catch (err) {
    console.error("[reindex] error:", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Re-index failed" },
      { status: 500 },
    );
  }
}
