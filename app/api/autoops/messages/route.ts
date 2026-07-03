import {
  getAgentMessages,
  getDashboardStats,
  saveAgentMessage,
} from "@/lib/db";
import { generateAgentResponse } from "@/lib/autoops/agent";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId") ?? "default";

  try {
    const messages = await getAgentMessages(sessionId, 50);
    return Response.json({ success: true, messages });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch messages",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const sessionId =
      typeof body.sessionId === "string" ? body.sessionId : "default";
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!content) {
      return Response.json(
        { success: false, error: "content is required" },
        { status: 400 }
      );
    }

    await saveAgentMessage({
      session_id: sessionId,
      role: "user",
      content,
    });

    const stats = await getDashboardStats();
    const { content: reply, actions } = await generateAgentResponse(content, {
      stats,
    });

    const saved = await saveAgentMessage({
      session_id: sessionId,
      role: "assistant",
      content: reply,
    });

    return Response.json({
      success: true,
      message: saved,
      actions,
    });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Chat failed",
      },
      { status: 500 }
    );
  }
}
