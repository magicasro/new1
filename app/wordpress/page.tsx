"use client";

import { useEffect, useState } from "react";
import { ConnectorCard } from "@/components/ConnectorCard";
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
import type { SyncLog } from "@/lib/supabase/types";

const fallbackLogs = [
  "[08:45:12] Pripojenie na gruppa.sk úspešné",
  "[08:45:14] Načítaných 24 príspevkov",
  "[08:45:16] JetEngine CCT: 6 záznamov synchronizovaných",
  "[08:45:18] Sync dokončený bez chýb",
];

function formatLog(log: SyncLog): string {
  const time = new Date(log.created_at).toLocaleTimeString("sk-SK");
  const details = log.details as { posts?: number; cct?: number } | null;
  if (details?.posts !== undefined) {
    return `[${time}] ${log.mode ?? "sync"}: ${details.posts} posts, ${details.cct ?? 0} CCT – ${log.status}`;
  }
  return `[${time}] ${log.source} ${log.mode ?? ""} – ${log.status}`;
}

export default function WordPressPage() {
  const [logs, setLogs] = useState<string[]>(fallbackLogs);
  const [syncing, setSyncing] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/sync-logs?source=wordpress&limit=20")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.success && data.logs.length > 0) {
          setLogs(data.logs.map(formatLog).reverse());
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function loadLogs() {
    const res = await fetch("/api/sync-logs?source=wordpress&limit=20");
    const data = await res.json();
    if (data.success && data.logs.length > 0) {
      setLogs(data.logs.map(formatLog).reverse());
    }
  }

  async function handleSync(mode: "posts" | "cct" | "full") {
    setSyncing(mode);
    const label =
      mode === "posts"
        ? "Sync Posts"
        : mode === "cct"
          ? "Sync CCT"
          : "Full Sync";

    const time = new Date().toLocaleTimeString("sk-SK");
    setLogs((prev) => [...prev, `[${time}] Spúšťam ${label}...`]);

    try {
      const res = await fetch("/api/sync/wp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      setLogs((prev) => [
        ...prev,
        `[${time}] ${label}: ${data.posts} posts, ${data.cct} CCT záznamov`,
        `[${time}] Status: ${data.status}`,
      ]);
      await loadLogs();
    } catch {
      setLogs((prev) => [...prev, `[${time}] Chyba pri synchronizácii`]);
    } finally {
      setSyncing(null);
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          WordPress Connector
        </h1>
        <p className="mt-1 text-vesper-muted-foreground">
          Synchronizácia s gruppa.sk a JetEngine Custom Content Types
        </p>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <ConnectorCard
          name="gruppa.sk"
          description="WordPress + JetEngine CCT"
          status="connected"
          lastSync="dnes 08:45"
        />

        <Card>
          <CardHeader>
            <CardTitle>Konfigurácia</CardTitle>
            <CardDescription>API nastavenia (read-only demo)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-vesper-muted-foreground">
                WordPress URL
              </label>
              <Input value="https://gruppa.sk" readOnly />
            </div>
            <div>
              <label className="mb-1 block text-xs text-vesper-muted-foreground">
                API Key
              </label>
              <Input value="wp_••••••••••••••••" readOnly type="password" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        <Button
          onClick={() => handleSync("posts")}
          disabled={syncing !== null}
        >
          {syncing === "posts" ? "Synchronizujem..." : "Sync Posts"}
        </Button>
        <Button
          variant="secondary"
          onClick={() => handleSync("cct")}
          disabled={syncing !== null}
        >
          {syncing === "cct" ? "Synchronizujem..." : "Sync CCT"}
        </Button>
        <Button
          variant="outline"
          onClick={() => handleSync("full")}
          disabled={syncing !== null}
        >
          {syncing === "full" ? "Synchronizujem..." : "Full Sync"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sync Log</CardTitle>
          <CardDescription>História synchronizačných operácií</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64 rounded-lg bg-vesper-bg p-4">
            <pre className="ocr-log text-xs text-vesper-muted-foreground">
              {logs.join("\n")}
            </pre>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
