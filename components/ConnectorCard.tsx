"use client";

import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ConnectorStatus = "connected" | "syncing" | "error" | "disconnected";

const statusConfig: Record<
  ConnectorStatus,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  connected: { label: "Pripojené", variant: "success" },
  syncing: { label: "Synchronizuje", variant: "warning" },
  error: { label: "Chyba", variant: "destructive" },
  disconnected: { label: "Odpojené", variant: "secondary" },
};

interface ConnectorCardProps {
  name: string;
  description: string;
  status: ConnectorStatus;
  lastSync?: string;
  onSync?: () => void;
  syncing?: boolean;
}

export function ConnectorCard({
  name,
  description,
  status,
  lastSync,
  onSync,
  syncing = false,
}: ConnectorCardProps) {
  const { label, variant } = statusConfig[status];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{name}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Badge variant={variant}>{syncing ? "Synchronizuje" : label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <p className="text-xs text-vesper-muted-foreground">
          {lastSync ? `Posledný sync: ${lastSync}` : "Zatiaľ nesynchronizované"}
        </p>
        {onSync && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onSync}
            disabled={syncing}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
            />
            Sync
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
