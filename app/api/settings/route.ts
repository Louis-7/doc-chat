import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getRawSettings,
  validateSetting,
  validateSettingsCrossField,
  upsertSettings,
  SETTING_KEYS,
} from "@/lib/settings";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const settings = await getRawSettings();
  return Response.json({ settings });
}

export async function PUT(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const incoming = body.settings as Record<string, string> | undefined;

  if (!incoming || typeof incoming !== "object") {
    return Response.json(
      { error: "Body must contain a settings object" },
      { status: 400 },
    );
  }

  const fieldErrors: Record<string, string> = {};
  const validated: Record<string, string> = {};

  for (const key of SETTING_KEYS) {
    if (!(key in incoming)) continue;
    const value = String(incoming[key]);
    const err = validateSetting(key, value);
    if (err) {
      fieldErrors[key] = err;
    } else {
      validated[key] = value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return Response.json({ error: "Validation failed", fieldErrors }, { status: 400 });
  }

  const crossError = validateSettingsCrossField(validated);
  if (crossError) {
    return Response.json(
      { error: crossError, fieldErrors: { CHUNK_OVERLAP: crossError } },
      { status: 400 },
    );
  }

  await upsertSettings(validated);
  const settings = await getRawSettings();
  return Response.json({ settings });
}
