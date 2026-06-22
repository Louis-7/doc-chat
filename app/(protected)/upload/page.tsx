"use client";

import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { useFiles } from "@/hooks/use-files";
import { ArrowLeftIcon, DocumentIcon } from "@/components/icons";

export default function UploadPage() {
  const router = useRouter();
  const { files, isLoading, isUploading, upload, deleteFile } = useFiles();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Button
          isIconOnly
          variant="ghost"
          onPress={() => router.push("/chat")}
        >
          <ArrowLeftIcon size={20} />
        </Button>
        <div className="flex items-center gap-2">
          <DocumentIcon size={24} className="text-accent" />
          <div>
            <h1 className="text-2xl font-bold">Documents</h1>
            <p className="text-sm text-muted">
              Upload documents to build your knowledge base
            </p>
          </div>
        </div>
      </div>

      <Dropzone onUpload={upload} isUploading={isUploading} />

      <FileList files={files} isLoading={isLoading} onDelete={deleteFile} />
    </div>
  );
}
