import { generateAgentResponse } from "@/lib/autoops/agent";
import { getAgentMessages, getDashboardStats, saveAgentMessage } from "@/lib/db";

export interface WsClientMessage {
  type: "chat";
  sessionId: string;
  content: string;
}

export interface WsServerMessage {
  type: "connected" | "chunk" | "done" | "error" | "history";
  content?: string;
  messageId?: string;
  actions?: string[];
  messages?: Array<{ role: string; content: string; created_at: string }>;
}

export async function handleAutoOpsWsMessage(
  raw: string,
  send: (msg: WsServerMessage) => void
): Promise<void> {
  let parsed: WsClientMessage;
  try {
    parsed = JSON.parse(raw) as WsClientMessage;
  } catch {
    send({ type: "error", content: "Neplatný JSON formát" });
    return;
  }

  if (parsed.type === "chat" && !parsed.content?.trim()) {
    send({ type: "error", content: "Prázdna správa" });
    return;
  }

  const sessionId = parsed.sessionId || "default";

  if (parsed.type === "chat") {
    await saveAgentMessage({
      session_id: sessionId,
      role: "user",
      content: parsed.content.trim(),
    });

    const stats = await getDashboardStats();
    const { content, chunks, actions } = await generateAgentResponse(
      parsed.content,
      { stats }
    );

    const saved = await saveAgentMessage({
      session_id: sessionId,
      role: "assistant",
      content,
    });

    for (const chunk of chunks) {
      send({ type: "chunk", content: chunk });
      await new Promise((r) => setTimeout(r, 25));
    }

    send({
      type: "done",
      messageId: saved.id,
      content,
      actions,
    });
    return;
  }

  send({ type: "error", content: "Neznámy typ správy" });
}

export async function sendSessionHistory(
  sessionId: string,
  send: (msg: WsServerMessage) => void
): Promise<void> {
  const messages = await getAgentMessages(sessionId, 50);
  send({
    type: "history",
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
      created_at: m.created_at,
    })),
  });
}
