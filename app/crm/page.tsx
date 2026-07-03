"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const contacts = [
  { id: 1, name: "Gruppa s.r.o.", email: "info@gruppa.sk", invoices: 12, status: "active" },
  { id: 2, name: "AutoOps SK", email: "ops@autoops.sk", invoices: 8, status: "active" },
  { id: 3, name: "TechServis Bratislava", email: "faktury@techservis.sk", invoices: 5, status: "active" },
  { id: 4, name: "Slovenské drevo a.s.", email: "ucto@slovenske-drevo.sk", invoices: 23, status: "active" },
  { id: 5, name: "Packeta Partner SK", email: "partner@packeta.sk", invoices: 3, status: "pending" },
  { id: 6, name: "Bazoš Pro účet", email: "pro@bazos.sk", invoices: 0, status: "inactive" },
  { id: 7, name: "Vesper Internal", email: "vesper@gruppa.sk", invoices: 15, status: "active" },
  { id: 8, name: "SLSP Firemný účet", email: "banka@slsp.sk", invoices: 42, status: "active" },
  { id: 9, name: "SuperFaktura Demo", email: "demo@superfaktura.sk", invoices: 7, status: "active" },
  { id: 10, name: "iDoklad Partner", email: "partner@idoklad.sk", invoices: 11, status: "active" },
  { id: 11, name: "Košice Logistics", email: "info@kosice-log.sk", invoices: 4, status: "pending" },
  { id: 12, name: "Žilina Motors", email: "ucto@zilina-motors.sk", invoices: 9, status: "active" },
];

export default function CRMPage() {
  const [search, setSearch] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      contacts.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );

  async function handleSync() {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync/crm", { method: "POST" });
      const data = await res.json();
      setSyncMessage(
        `Synchronizované: ${data.synced.contacts} kontaktov, ${data.synced.invoices} faktúr (${data.sources.join(", ")})`
      );
    } catch {
      setSyncMessage("Sync zlyhal. Skúste znova.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM</h1>
          <p className="mt-1 text-vesper-muted-foreground">
            Kontakty, faktúry a synchronizácia s SuperFaktura + iDoklad
          </p>
        </div>
        <Button onClick={handleSync} disabled={syncing}>
          {syncing ? "Synchronizujem..." : "Sync SuperFaktura + iDoklad"}
        </Button>
      </div>

      {syncMessage && (
        <div className="mb-4 rounded-lg border border-emerald-800/50 bg-emerald-900/20 px-4 py-3 text-sm text-emerald-300">
          {syncMessage}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Kontakty a faktúry</CardTitle>
          <CardDescription>{filtered.length} záznamov</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vesper-muted-foreground" />
            <Input
              placeholder="Hľadať kontakt..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Firma</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Faktúry</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell className="text-vesper-muted-foreground">
                    {c.email}
                  </TableCell>
                  <TableCell>{c.invoices}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        c.status === "active"
                          ? "success"
                          : c.status === "pending"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {c.status === "active"
                        ? "Aktívny"
                        : c.status === "pending"
                          ? "Čaká"
                          : "Neaktívny"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
