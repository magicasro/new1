"use client";

import { useRef, useState } from "react";
import { Bot, RefreshCw, Send, Wifi, WifiOff } from "lucide-react";
import { useAutoOpsWebSocket } from "@/lib/hooks/useAutoOpsWebSocket";
import { getQuickActions } from "@/lib/autoops/agent";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

const defaultQuickActions = getQuickActions();

export function AutoOpsChat({ sessionId }: { sessionId: string }) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { messages, connected, transport, streaming, quickActions, sendMessage, reconnect } =
    useAutoOpsWebSocket(sessionId);

  const actions =
    quickActions.length > 0 ? quickActions : defaultQuickActions;

  async function handleSend(text?: string) {
    const value = text ?? input;
    if (!value.trim()) return;
    setInput("");
    await sendMessage(value);
    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2 slsp-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vesper-accent/20">
                <Bot className="h-5 w-5 text-vesper-accent" />
              </div>
              <div>
                <CardTitle>AutoOps AI Agent</CardTitle>
                <CardDescription>
                  Real-time WebSocket asistent pre Vesper operácie
                </CardDescription>
              </div>
            </div>
            <Badge variant={connected ? "success" : "warning"}>
              {transport === "websocket" ? (
                <>
                  <Wifi className="mr-1 h-3 w-3" /> WebSocket
                </>
              ) : connected ? (
                <>
                  <Wifi className="mr-1 h-3 w-3" /> REST (Vercel)
                </>
              ) : (
                <>
                  <WifiOff className="mr-1 h-3 w-3" /> Odpojené
                </>
              )}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="mb-4 h-[420px] rounded-lg border border-vesper-border bg-vesper-bg p-4">
            <div className="space-y-4">
              {messages.length === 0 && (
                <p className="text-sm text-vesper-muted-foreground">
                  AutoOps agent monitoruje CRM, WordPress a SLSP moduly. Opýtaj
                  sa na sync, analýzy alebo integrácie.
                </p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-vesper-accent/20 text-vesper-foreground"
                        : "bg-vesper-muted text-vesper-foreground"
                    }`}
                  >
                    {msg.content}
                    {msg.streaming && (
                      <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-vesper-accent" />
                    )}
                  </div>
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          <div className="flex gap-2">
            <Input
              placeholder="Opýtaj sa AutoOps agenta..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={streaming}
            />
            <Button onClick={() => handleSend()} disabled={streaming || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
            {!connected && (
              <Button variant="secondary" size="icon" onClick={reconnect}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rýchle akcie</CardTitle>
          <CardDescription>Preddefinované AutoOps príkazy</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {actions.map((action) => (
            <Button
              key={action}
              variant="secondary"
              className="w-full justify-start text-left text-sm"
              onClick={() => handleSend(action)}
              disabled={streaming}
            >
              {action}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
