import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { retrieve } from "@/lib/retriever/index";
import { buildRAGSystemMessage, generateAnswerStream } from "@/lib/llm/index";
import type OpenAI from "openai";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { sessionId, message } = await request.json();

  if (!sessionId || !message) {
    return new Response(JSON.stringify({ error: "sessionId and message required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const chatSession = await prisma.chatSession.findFirst({
    where: { id: sessionId, userId: session.userId },
  });

  if (!chatSession) {
    return new Response(JSON.stringify({ error: "Session not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  await prisma.message.create({
    data: { sessionId, role: "user", content: message },
  });

  const recentMessages = await prisma.message.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
    take: 20,
  });

  const settings = await getSettings();
  const chunks = await retrieve(message, settings);
  const ragSystemMessage = chunks.length > 0 ? buildRAGSystemMessage(chunks) : undefined;

  const sourcesJson = chunks.length > 0
    ? JSON.stringify(chunks.map((c) => ({ source: c.source, distance: c.distance })))
    : null;

  const llmMessages: OpenAI.ChatCompletionMessageParam[] = recentMessages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const encoder = new TextEncoder();
  let fullResponse = "";

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const token of generateAnswerStream(llmMessages, ragSystemMessage, settings)) {
          fullResponse += token;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();

        await prisma.message.create({
          data: {
            sessionId,
            role: "assistant",
            content: fullResponse,
            sources: sourcesJson,
          },
        });

        // Auto-title: use first user message as title if still default
        if (chatSession.title === "New Chat") {
          const title = message.length > 50 ? message.slice(0, 50) + "..." : message;
          await prisma.chatSession.update({
            where: { id: sessionId },
            data: { title },
          });
        }
      } catch (err) {
        console.error("[chat] streaming error:", err);
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
