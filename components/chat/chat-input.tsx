"use client";

import { useState } from "react";
import { TextArea, Button, Tooltip } from "@heroui/react";
import { SendIcon } from "@/components/icons";

interface ChatInputProps {
  onSend: (message: string) => void;
  isDisabled: boolean;
}

export function ChatInput({ onSend, isDisabled }: ChatInputProps) {
  const [value, setValue] = useState("");

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || isDisabled) return;
    onSend(trimmed);
    setValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="border-t border-border bg-surface px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <TextArea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your documents..."
          rows={1}
          disabled={isDisabled}
          className="flex-1"
          aria-label="Message input"
        />
        <Tooltip delay={0}>
          <Tooltip.Trigger>
            <Button
              variant="primary"
              isIconOnly
              isDisabled={isDisabled || !value.trim()}
              onPress={handleSubmit}
              className="mb-0.5"
            >
              <SendIcon />
            </Button>
          </Tooltip.Trigger>
          <Tooltip.Content>Send message (Enter)</Tooltip.Content>
        </Tooltip>
      </div>
    </div>
  );
}
