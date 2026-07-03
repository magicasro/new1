"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileSearch,
  Globe,
  Users,
  Zap,
} from "lucide-react";
import { ConnectorCard } from "@/components/ConnectorCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/supabase/types";

const connectors = [
  {
    name: "SuperFaktura",
    description: "Fakturácia a účtovníctvo",
    status: "connected" as const,
    lastSync: "dnes 09:14",
  },
  {
    name: "iDoklad",
    description: "Elektronické faktúry",
    status: "connected" as const,
    lastSync: "dnes 09:14",
  },
  {
    name: "Packeta",
    description: "Zásielková služba",
    status: "connected" as const,
    lastSync: "včera 16:30",
  },
  {
    name: "Bazoš",
    description: "Inzercia a predaj",
    status: "disconnected" as const,
  },
  {
    name: "SLSP",
    description: "Bankové výpisy a OCR",
    status: "connected" as const,
    lastSync: "dnes 11:02",
  },
  {
    name: "WordPress",
    description: "gruppa.sk + JetEngine CCT",
    status: "connected" as const,
    lastSync: "dnes 08:45",
  },
];

const defaultStats: DashboardStats = {
  integrationsActive: 5,
  integrationsTotal: 6,
  analysisCount: 0,
  contactCount: 12,
  wpSyncStatus: "OK",
  supabaseEnabled: false,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(defaultStats);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const kpis = [
    {
      label: "Aktívne integrácie",
      value: `${stats.integrationsActive}/${stats.integrationsTotal}`,
      icon: Zap,
      color: "text-vesper-accent",
    },
    {
      label: "SLSP analýzy",
      value: String(stats.analysisCount),
      icon: FileSearch,
      color: "text-emerald-400",
    },
    {
      label: "CRM kontakty",
      value: String(stats.contactCount),
      icon: Users,
      color: "text-blue-400",
    },
    {
      label: "WP sync status",
      value: stats.wpSyncStatus,
      icon: Globe,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Vesper Enterprise Dashboard
          </h1>
          <p className="mt-1 text-vesper-muted-foreground">
            Prehľad operácií, integrácií a forensic analýz
          </p>
        </div>
        <Badge variant={stats.supabaseEnabled ? "success" : "secondary"}>
          <Database className="mr-1 h-3 w-3" />
          {stats.supabaseEnabled ? "Supabase" : "Mock DB"}
        </Badge>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={`rounded-lg bg-vesper-muted p-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-xs text-vesper-muted-foreground">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Rýchle akcie</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/slsp">
            <Button>
              Nová SLSP analýza <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/crm">
            <Button variant="secondary">Otvoriť CRM</Button>
          </Link>
          <Link href="/wordpress">
            <Button variant="secondary">WordPress Sync</Button>
          </Link>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Integrácie</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {connectors.map((c) => (
            <ConnectorCard key={c.name} {...c} />
          ))}
        </div>
      </div>
    </div>
  );
}
