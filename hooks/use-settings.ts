"use client";

import { useState, useEffect, useCallback } from "react";

export interface SettingsValues {
  PROVIDER: string;
  OPENAI_API_KEY: string;
  AZURE_AUTH_METHOD: string;
  AZURE_OPENAI_API_KEY: string;
  AZURE_OPENAI_TOKEN: string;
  AZURE_OPENAI_ENDPOINT: string;
  AZURE_OPENAI_API_VERSION: string;
  CHAT_MODEL: string;
  EMBEDDING_MODEL: string;
  TOP_K: string;
  CHUNK_SIZE: string;
  CHUNK_OVERLAP: string;
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsValues | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
    } catch {
      setError("Failed to load settings");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function save(values: SettingsValues): Promise<boolean> {
    setIsSaving(true);
    setError("");
    setFieldErrors({});
    setSaved(false);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: values }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error || "Save failed");
        return false;
      }

      setSettings(data.settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      return true;
    } catch {
      setError("Network error");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  return { settings, isLoading, isSaving, error, fieldErrors, saved, save, refresh };
}
