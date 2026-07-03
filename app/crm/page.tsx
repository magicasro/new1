"use client";

import { useEffect, useMemo, useState } from "react";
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
import type { Contact } from "@/lib/supabase/types";

export default function CRMPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  async function loadContacts() {
    const res = await fetch("/api/contacts");
    const data = await res.json();
    if (data.success) setContacts(data.contacts);
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/contacts")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.success) setContacts(data.contacts);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      contacts.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase())
      ),
    [contacts, search]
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
      await loadContacts();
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
          <CardDescription>
            {loading ? "Načítavam..." : `${filtered.length} záznamov`}
          </CardDescription>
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
