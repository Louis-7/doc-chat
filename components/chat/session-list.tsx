"use client";

import { useEffect, useState } from "react";
import { Button, Separator, ScrollShadow, Skeleton, Tooltip, Avatar } from "@heroui/react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenIcon, PlusIcon, TrashIcon, ChatBubbleIcon, LogoutIcon, DocumentIcon, SettingsIcon } from "@/components/icons";
import type { ChatSession } from "@/hooks/use-session";

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface SessionListProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isLoading: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export function SessionList({
  sessions,
  activeSessionId,
  isLoading,
  onSelect,
  onCreate,
  onDelete,
}: SessionListProps) {
  const router = useRouter();
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user?.username) setUsername(data.user.username);
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex h-full w-72 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2 px-4 py-4">
        <BookOpenIcon size={24} className="text-accent" />
        <span className="text-lg font-bold">DocChat</span>
      </div>

      <div className="px-3 pb-3">
        <Button
          variant="tertiary"
          className="w-full"
          onPress={onCreate}
        >
          <PlusIcon size={16} />
          New Chat
        </Button>
      </div>

      <Separator />

      <ScrollShadow className="flex-1 px-2 py-2">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="px-3 py-8 text-center text-sm text-muted">
            No conversations yet
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {sessions.map((s) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className={`group flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5 transition-colors ${
                    activeSessionId === s.id
                      ? "border-l-[3px] border-l-accent bg-accent/5"
                      : "border-l-[3px] border-l-transparent hover:bg-surface-secondary"
                  }`}
                  onClick={() => onSelect(s.id)}
                >
                  <ChatBubbleIcon size={16} className="mt-0.5 shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.title}</p>
                    <p className="text-xs text-muted">{timeAgo(s.updatedAt)}</p>
                  </div>
                  <Tooltip delay={0}>
                    <Tooltip.Trigger>
                      <Button
                        isIconOnly
                        variant="danger-soft"
                        size="sm"
                        className="hidden shrink-0 group-hover:flex"
                        onPress={() => onDelete(s.id)}
                      >
                        <TrashIcon />
                      </Button>
                    </Tooltip.Trigger>
                    <Tooltip.Content>Delete</Tooltip.Content>
                  </Tooltip>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </ScrollShadow>

      <Separator />

      <div className="space-y-1 p-3">
        <Button
          variant="tertiary"
          className="w-full justify-start"
          onPress={() => router.push("/upload")}
        >
          <DocumentIcon size={16} />
          Documents
        </Button>
        <Button
          variant="tertiary"
          className="w-full justify-start"
          onPress={() => router.push("/settings")}
        >
          <SettingsIcon size={16} />
          Settings
        </Button>
      </div>

      <Separator />

      <div className="p-3">
        {username && (
          <div
            className="mb-2 flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-secondary"
            onClick={() => router.push("/account")}
          >
            <Avatar size="sm" color="accent">
              <Avatar.Fallback>{getInitials(username)}</Avatar.Fallback>
            </Avatar>
            <span className="truncate text-sm text-muted">{username}</span>
          </div>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start text-danger"
          onPress={handleLogout}
        >
          <LogoutIcon size={16} />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
