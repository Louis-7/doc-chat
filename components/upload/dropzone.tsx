"use client";

import { useState, useRef, useCallback } from "react";
import { Button, Spinner } from "@heroui/react";
import { CloudUploadIcon } from "@/components/icons";

const ACCEPTED = ".pdf,.doc,.docx,.md";

interface DropzoneProps {
  onUpload: (files: File[]) => Promise<void>;
  isUploading: boolean;
}

export function Dropzone({ onUpload, isUploading }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        await onUpload(files);
      }
    },
    [onUpload],
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        await onUpload(files);
      }
      if (inputRef.current) inputRef.current.value = "";
    },
    [onUpload],
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 transition-colors ${
        isDragging
          ? "border-accent bg-accent/10"
          : "border-border hover:border-muted"
      }`}
    >
      <CloudUploadIcon size={48} className="text-muted" />
      <div className="text-center">
        <p className="text-lg font-medium text-foreground">
          {isUploading ? "Uploading..." : "Drag and drop files here"}
        </p>
        <p className="mt-1 text-sm text-muted">PDF, DOC, DOCX, or Markdown</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button
        variant="tertiary"
        isPending={isUploading}
        onPress={() => inputRef.current?.click()}
      >
        {({ isPending }) => (
          <>
            {isPending && <Spinner color="current" size="sm" />}
            Browse Files
          </>
        )}
      </Button>
    </div>
  );
}
