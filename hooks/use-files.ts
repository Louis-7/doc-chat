"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "@heroui/react";

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".md"]);

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

export interface UploadedFile {
  id: string;
  filename: string;
  fileSize: number;
  mimeType: string;
  chunkCount: number;
  status: string;
  createdAt: string;
}

export function useFiles() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/files");
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error("Failed to fetch files:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Poll for status updates while any file is ingesting
  useEffect(() => {
    const hasIngesting = files.some((f) => f.status === "ingesting" || f.status === "pending");
    if (!hasIngesting) return;

    const interval = setInterval(refresh, 3000);
    return () => clearInterval(interval);
  }, [files, refresh]);

  async function upload(fileList: File[]) {
    const supported: File[] = [];
    const unsupported: string[] = [];

    for (const file of fileList) {
      const ext = getExtension(file.name);
      if (ALLOWED_EXTENSIONS.has(ext)) {
        supported.push(file);
      } else {
        unsupported.push(file.name);
      }
    }

    if (unsupported.length > 0) {
      toast.danger(`Unsupported file type: ${unsupported.join(", ")}`, {
        description: "Only PDF, DOC, DOCX, and Markdown files are supported.",
      });
    }

    if (supported.length === 0) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      for (const file of supported) {
        formData.append("files", file);
      }

      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      await refresh();
    } catch (err) {
      toast.danger("Upload failed", {
        description: err instanceof Error ? err.message : "An unexpected error occurred.",
      });
    } finally {
      setIsUploading(false);
    }
  }

  async function deleteFile(id: string) {
    const res = await fetch(`/api/files/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Delete failed");
    }
    await refresh();
  }

  return { files, isLoading, isUploading, upload, deleteFile, refresh };
}
