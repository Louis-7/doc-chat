"use client";

import { useEffect, useRef } from "react";
import { ScrollShadow, Skeleton } from "@heroui/react";
import { MessageBubble } from "./message-bubble";
import { ChatBubbleIcon } from "@/components/icons";
import type { ChatMessage } from "@/hooks/use-chat";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 space-y-6 p-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className={`flex gap-3 ${i % 2 !== 0 ? "flex-row-reverse" : ""}`}>
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-48 rounded-lg" />
              <Skeleton className="h-4 w-64 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-muted">
        <div className="rounded-full bg-surface-secondary p-5">
          <ChatBubbleIcon size={40} />
        </div>
        <div className="text-center">
          <p className="text-lg font-medium text-foreground">Start a conversation</p>
          <p className="text-sm">Ask a question about your uploaded documents</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollShadow className="flex-1 space-y-5 overflow-y-auto p-4">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </ScrollShadow>
  );
}
