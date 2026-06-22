"use client";

import { SessionList } from "@/components/chat/session-list";
import { ChatPanel } from "@/components/chat/chat-panel";
import { useSessions } from "@/hooks/use-session";

export default function ChatPage() {
  const {
    sessions,
    activeSessionId,
    setActiveSessionId,
    isLoading,
    createSession,
    deleteSession,
  } = useSessions();

  return (
    <div className="flex h-full">
      <SessionList
        sessions={sessions}
        activeSessionId={activeSessionId}
        isLoading={isLoading}
        onSelect={setActiveSessionId}
        onCreate={createSession}
        onDelete={deleteSession}
      />
      <ChatPanel sessionId={activeSessionId} onCreate={createSession} />
    </div>
  );
}
