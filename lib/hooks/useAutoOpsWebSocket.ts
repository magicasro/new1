"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WsServerMessage } from "@/lib/autoops/ws-handler";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

function getWsUrl(sessionId: string): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/api/autoops?sessionId=${sessionId}`;
}

export function useAutoOpsWebSocket(sessionId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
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

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(getWsUrl(sessionId));
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data as string) as WsServerMessage;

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

      if (data.type === "connected") {
        return;
      }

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
    };
  }, [sessionId, appendStreamChunk, finalizeStream]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || streaming) return;

      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, role: "user", content: trimmed },
      ]);
      setQuickActions([]);

      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({ type: "chat", sessionId, content: trimmed })
        );
        return;
      }

      // REST fallback when WebSocket unavailable (e.g. next start without custom server)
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
    [sessionId, streaming, finalizeStream]
  );

  return {
    messages,
    connected,
    streaming,
    quickActions,
    sendMessage,
    reconnect: connect,
  };
}
