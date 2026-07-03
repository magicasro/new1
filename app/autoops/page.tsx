"use client";

import { useState } from "react";
import { AutoOpsChat } from "@/components/AutoOpsChat";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "default";
  let id = localStorage.getItem("vesper-autoops-session");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("vesper-autoops-session", id);
  }
  return id;
}

export default function AutoOpsPage() {
  const [sessionId] = useState(getOrCreateSessionId);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">AutoOps AI Agent</h1>
        <p className="mt-1 text-vesper-muted-foreground">
          Real-time WebSocket agent pre monitoring a automatizáciu Vesper
          operácií
        </p>
      </div>

      <AutoOpsChat sessionId={sessionId} />
    </div>
  );
}
