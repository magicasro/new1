"use client";

import { useState } from "react";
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

interface AnalysisHistory {
  text: string;
  confidence: number;
  forgery: number;
  timestamp: string;
  fileName: string;
}

const STORAGE_KEY = "vesper-slsp-history";

function loadHistory(): AnalysisHistory[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export default function SLSPPage() {
  const [history, setHistory] = useState<AnalysisHistory[]>(loadHistory);

  function handleAnalysisComplete(result: AnalysisHistory) {
    setHistory((prev) => {
      const updated = [result, ...prev].slice(0, 10);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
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
              Posledných {history.length} analýz (localStorage)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-64">
              <div className="space-y-3">
                {history.map((item, i) => (
                  <div
                    key={`${item.timestamp}-${i}`}
                    className="flex items-center justify-between rounded-lg border border-vesper-border bg-vesper-bg p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.fileName}</p>
                      <p className="text-xs text-vesper-muted-foreground">
                        {new Date(item.timestamp).toLocaleString("sk-SK")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          item.forgery >= 7
                            ? "destructive"
                            : item.forgery >= 4
                              ? "warning"
                              : "success"
                        }
                      >
                        Riziko {item.forgery}/10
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
