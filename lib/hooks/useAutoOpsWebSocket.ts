"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WsServerMessage } from "@/lib/autoops/ws-handler";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

export type AutoOpsTransport = "websocket" | "rest";

function isVercelDeployment(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL === "1";
}

function getWsUrl(sessionId: string): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/api/autoops?sessionId=${sessionId}`;
}

async function loadHistoryRest(sessionId: string): Promise<ChatMessage[]> {
  const res = await fetch(
    `/api/autoops/messages?sessionId=${encodeURIComponent(sessionId)}`
  );
  const data = await res.json();
  if (!data.success) return [];
  return data.messages.map(
    (m: { id: string; role: string; content: string }) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      content: m.content,
    })
  );
}

export function useAutoOpsWebSocket(sessionId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(isVercelDeployment());
  const [transport, setTransport] = useState<AutoOpsTransport>(
    isVercelDeployment() ? "rest" : "websocket"
  );
  const [streaming, setStreaming] = useState(false);
  const [quickActions, setQuickActions] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const streamBufferRef = useRef("");
  const streamIdRef = useRef<string | null>(null);

  const appendStreamChunk = useCallback((chunk: string) => {
    streamBufferRef.current += chunk;
    const content = streamBufferRef.current;
    const streamId = streamIdRef.current ?? "streaming";

    setMessages((prev) => {
      const existing = prev.find((m) => m.id === streamId);
      if (existing) {
        return prev.map((m) =>
          m.id === streamId ? { ...m, content, streaming: true } : m
        );
      }
      return [
        ...prev,
        { id: streamId, role: "assistant", content, streaming: true },
      ];
    });
  }, []);

  const finalizeStream = useCallback((content: string, messageId?: string) => {
    const streamId = streamIdRef.current ?? "streaming";
    setMessages((prev) =>
      prev.map((m) =>
        m.id === streamId
          ? {
              ...m,
              id: messageId ?? streamId,
              content,
              streaming: false,
            }
          : m
      )
    );
    streamBufferRef.current = "";
    streamIdRef.current = null;
    setStreaming(false);
  }, []);

  const sendRest = useCallback(
    async (trimmed: string) => {
      setStreaming(true);
      streamIdRef.current = `stream-${Date.now()}`;
      const res = await fetch("/api/autoops/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, content: trimmed }),
      });
      const data = await res.json();
      if (data.success) {
        finalizeStream(data.message.content, data.message.id);
        if (data.actions) setQuickActions(data.actions);
      } else {
        finalizeStream(data.error ?? "Chyba komunikácie");
      }
    },
    [sessionId, finalizeStream]
  );

  const handleWsMessage = useCallback(
    (data: WsServerMessage) => {
      if (data.type === "history" && data.messages) {
        setMessages(
          data.messages.map((m, i) => ({
            id: `hist-${i}`,
            role: m.role as "user" | "assistant",
            content: m.content,
          }))
        );
        return;
      }

      if (data.type === "connected") return;

      if (data.type === "chunk" && data.content) {
        if (!streamIdRef.current) {
          streamIdRef.current = `stream-${Date.now()}`;
          setStreaming(true);
        }
        appendStreamChunk(data.content);
        return;
      }

      if (data.type === "done") {
        finalizeStream(data.content ?? streamBufferRef.current, data.messageId);
        if (data.actions) setQuickActions(data.actions);
        return;
      }

      if (data.type === "error") {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: data.content ?? "Chyba",
          },
        ]);
        setStreaming(false);
      }
    },
    [appendStreamChunk, finalizeStream]
  );

  const reconnect = useCallback(() => {
    if (isVercelDeployment()) return;
    wsRef.current?.close();
    const ws = new WebSocket(getWsUrl(sessionId));
    wsRef.current = ws;
    ws.onopen = () => {
      setConnected(true);
      setTransport("websocket");
    };
    ws.onclose = () => {
      setConnected(false);
      setTransport("rest");
    };
    ws.onerror = () => {
      setConnected(false);
      setTransport("rest");
    };
    ws.onmessage = (event) => {
      handleWsMessage(JSON.parse(event.data as string) as WsServerMessage);
    };
  }, [sessionId, handleWsMessage]);

  useEffect(() => {
    if (isVercelDeployment()) {
      let cancelled = false;
      loadHistoryRest(sessionId).then((history) => {
        if (!cancelled) setMessages(history);
      });
      return () => {
        cancelled = true;
      };
    }

    const ws = new WebSocket(getWsUrl(sessionId));
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setTransport("websocket");
    };
    ws.onclose = () => {
      setConnected(false);
      setTransport("rest");
    };
    ws.onerror = () => {
      setConnected(false);
      setTransport("rest");
    };
    ws.onmessage = (event) => {
      handleWsMessage(JSON.parse(event.data as string) as WsServerMessage);
    };

    return () => {
      ws.close();
    };
  }, [sessionId, handleWsMessage]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || streaming) return;

      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, role: "user", content: trimmed },
      ]);
      setQuickActions([]);

      if (
        !isVercelDeployment() &&
        wsRef.current?.readyState === WebSocket.OPEN
      ) {
        wsRef.current.send(
          JSON.stringify({ type: "chat", sessionId, content: trimmed })
        );
        return;
      }

      await sendRest(trimmed);
    },
    [sessionId, streaming, sendRest]
  );

  return {
    messages,
    connected,
    transport,
    streaming,
    quickActions,
    sendMessage,
    reconnect,
  };
}
