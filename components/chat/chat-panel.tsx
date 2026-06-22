"use client";

import { useEffect } from "react";
import { Button } from "@heroui/react";
import { motion } from "framer-motion";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";
import { useChat } from "@/hooks/use-chat";
import { BookOpenIcon, PlusIcon } from "@/components/icons";

interface ChatPanelProps {
  sessionId: string | null;
  onCreate?: () => void;
}

export function ChatPanel({ sessionId, onCreate }: ChatPanelProps) {
  const { messages, isStreaming, isLoadingMessages, sendMessage, loadMessages, setMessages } =
    useChat(sessionId);

  useEffect(() => {
    if (sessionId) {
      loadMessages(sessionId);
    } else {
      setMessages([]);
    }
  }, [sessionId, loadMessages, setMessages]);

  if (!sessionId) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col items-center gap-5 text-center"
        >
          <div className="rounded-full bg-accent-soft p-6">
            <BookOpenIcon size={48} className="text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Chat with your documents</h2>
            <p className="mt-1 text-muted">
              Select an existing conversation or create a new one to get started
            </p>
          </div>
          {onCreate && (
            <Button
              variant="tertiary"
              onPress={onCreate}
            >
              <PlusIcon size={16} />
              New Conversation
            </Button>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <MessageList messages={messages} isLoading={isLoadingMessages} />
      <ChatInput onSend={sendMessage} isDisabled={isStreaming} />
    </div>
  );
}
