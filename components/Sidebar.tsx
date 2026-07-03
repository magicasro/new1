"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  FileSearch,
  Globe,
  LayoutDashboard,
  Plug,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/crm", label: "CRM", icon: Users },
  { href: "/wordpress", label: "WordPress", icon: Globe },
  { href: "/slsp", label: "SLSP PDF Verifier", icon: FileSearch },
  { href: "/autoops", label: "AutoOps AI Agent", icon: Bot },
];

const comingSoon = [{ label: "Gruppa Plugin Sync", icon: Plug }];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-vesper-border bg-vesper-surface">
      <div className="border-b border-vesper-border p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-vesper-accent/20 text-lg font-bold text-vesper-accent">
            V
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Vesper</h1>
            <p className="text-xs text-vesper-muted-foreground">
              Enterprise Operations
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-vesper-accent/15 text-vesper-accent"
                  : "text-vesper-muted-foreground hover:bg-vesper-muted hover:text-vesper-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-vesper-muted-foreground">
            Čoskoro
          </p>
          {comingSoon.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-vesper-muted-foreground/50"
            >
              <Icon className="h-4 w-4" />
              {label}
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-vesper-border p-4">
        <p className="text-xs text-vesper-muted-foreground">
          Vesper v0.3.0 • Hotovo
        </p>
      </div>
    </aside>
  );
}
