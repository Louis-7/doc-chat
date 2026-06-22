"use client";

import { Avatar } from "@heroui/react";
import { motion } from "framer-motion";
import { MarkdownRenderer } from "@/components/ui/markdown-renderer";
import { BotIcon } from "@/components/icons";
import type { ChatMessage } from "@/hooks/use-chat";

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <Avatar size="sm" color={isUser ? "accent" : "default"} className="shrink-0">
        <Avatar.Fallback>
          {isUser ? "Y" : <BotIcon size={16} />}
        </Avatar.Fallback>
      </Avatar>
      <div className={`flex max-w-[75%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-accent text-accent-foreground"
              : "bg-surface-secondary text-foreground"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose-sm">
              <MarkdownRenderer content={message.content} />
            </div>
          )}
        </div>
        <span className="text-xs text-muted">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </motion.div>
  );
}
