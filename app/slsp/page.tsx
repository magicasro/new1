"use client";

import { useEffect, useState } from "react";
import { SLSPVerifier } from "@/components/SLSPVerifier";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Analysis } from "@/lib/supabase/types";

interface AnalysisResult {
  text: string;
  confidence: number;
  forgery: number;
  timestamp: string;
  fileName: string;
}

export default function SLSPPage() {
  const [history, setHistory] = useState<Analysis[]>([]);
  const [storageMode, setStorageMode] = useState("API");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/analyses")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.success) {
          setHistory(data.analyses);
          setStorageMode("Supabase / API");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function loadHistory() {
    const res = await fetch("/api/analyses");
    const data = await res.json();
    if (data.success) {
      setHistory(data.analyses);
      setStorageMode("Supabase / API");
    }
  }

  async function handleAnalysisComplete(result: AnalysisResult) {
    await fetch("/api/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        file_name: result.fileName,
        extracted_text: result.text,
        confidence: result.confidence,
        forgery_score: result.forgery,
      }),
    });
    await loadHistory();
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          SLSP PDF Forensic Verifier
        </h1>
        <p className="mt-1 text-vesper-muted-foreground">
          OCR analýza bankových výpisov s forensic hodnotením rizika falšovania
        </p>
      </div>

      <SLSPVerifier onAnalysisComplete={handleAnalysisComplete} />

      {history.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>História analýz</CardTitle>
            <CardDescription>
              Posledných {history.length} analýz ({storageMode})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-64">
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-vesper-border bg-vesper-bg p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.file_name}</p>
                      <p className="text-xs text-vesper-muted-foreground">
                        {new Date(item.created_at).toLocaleString("sk-SK")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          item.forgery_score >= 7
                            ? "destructive"
                            : item.forgery_score >= 4
                              ? "warning"
                              : "success"
                        }
                      >
                        Riziko {item.forgery_score}/10
                      </Badge>
                      <span className="text-xs text-vesper-muted-foreground">
                        {(item.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
