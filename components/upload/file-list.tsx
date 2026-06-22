"use client";

import {
  Table,
  Chip,
  Button,
  Spinner,
  Modal,
  useOverlayState,
} from "@heroui/react";
import { useState } from "react";
import { DownloadIcon, TrashIcon } from "@/components/icons";
import type { UploadedFile } from "@/hooks/use-files";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_COLOR: Record<string, "success" | "warning" | "danger" | "default"> = {
  ready: "success",
  ingesting: "warning",
  pending: "default",
  error: "danger",
};

interface FileListProps {
  files: UploadedFile[];
  isLoading: boolean;
  onDelete: (id: string) => Promise<void>;
}

export function FileList({ files, isLoading, onDelete }: FileListProps) {
  const modalState = useOverlayState();
  const [deleteTarget, setDeleteTarget] = useState<UploadedFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function handleDeleteClick(file: UploadedFile) {
    setDeleteTarget(file);
    modalState.open();
  }

  async function confirmDelete(close: () => void) {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      close();
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="py-12 text-center text-muted">
        No documents uploaded yet
      </div>
    );
  }

  return (
    <>
      <Table>
        <Table.ScrollContainer>
          <Table.Content aria-label="Uploaded files">
            <Table.Header>
              <Table.Column>FILENAME</Table.Column>
              <Table.Column>SIZE</Table.Column>
              <Table.Column>CHUNKS</Table.Column>
              <Table.Column>STATUS</Table.Column>
              <Table.Column>UPLOADED</Table.Column>
              <Table.Column>ACTIONS</Table.Column>
            </Table.Header>
            <Table.Body>
              {files.map((file) => (
                <Table.Row key={file.id} id={file.id}>
                  <Table.Cell className="font-medium">{file.filename}</Table.Cell>
                  <Table.Cell>{formatBytes(file.fileSize)}</Table.Cell>
                  <Table.Cell>{file.chunkCount}</Table.Cell>
                  <Table.Cell>
                    <Chip
                      size="sm"
                      color={STATUS_COLOR[file.status] || "default"}
                      variant="soft"
                    >
                      {file.status}
                    </Chip>
                  </Table.Cell>
                  <Table.Cell className="text-sm text-muted">
                    {formatDate(file.createdAt)}
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="tertiary"
                        onPress={() => {
                          window.location.href = `/api/files/${file.id}/download`;
                        }}
                      >
                        <DownloadIcon />
                        Download
                      </Button>
                      <Button
                        size="sm"
                        variant="danger-soft"
                        onPress={() => handleDeleteClick(file)}
                      >
                        <TrashIcon />
                        Delete
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>

      <Modal state={modalState}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog>
              {({ close }) => (
                <>
                  <Modal.Header>
                    <Modal.Heading>Delete File</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    Are you sure you want to delete{" "}
                    <strong>{deleteTarget?.filename}</strong>? This will also remove
                    its data from the knowledge base.
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="tertiary" onPress={close}>
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      isPending={isDeleting}
                      onPress={() => confirmDelete(close)}
                    >
                      {({ isPending }) => (
                        <>
                          {isPending && <Spinner color="current" size="sm" />}
                          Delete
                        </>
                      )}
                    </Button>
                  </Modal.Footer>
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
