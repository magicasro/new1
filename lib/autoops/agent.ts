import type { DashboardStats } from "@/lib/supabase/types";

export interface AgentContext {
  stats: DashboardStats;
}

const QUICK_ACTIONS = [
  "Spusti CRM sync so SuperFaktura",
  "Skontroluj WordPress sync status",
  "Zobraz posledné SLSP analýzy",
  "Aké integrácie sú aktívne?",
];

function chunkText(text: string, size = 12): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

export function getQuickActions(): string[] {
  return QUICK_ACTIONS;
}

export async function generateAgentResponse(
  userMessage: string,
  context: AgentContext
): Promise<{ content: string; chunks: string[]; actions?: string[] }> {
  const msg = userMessage.toLowerCase();
  const { stats } = context;

  let content: string;
  let actions: string[] | undefined;

  if (msg.includes("crm") || msg.includes("kontakt") || msg.includes("sync")) {
    content = `AutoOps analyzuje CRM modul.\n\nAktuálne máš **${stats.contactCount} kontaktov** v databáze. Posledný sync môžeš spustiť cez CRM → „Sync SuperFaktura + iDoklad“.\n\nOdporúčanie: spusti sync každé ráno o 08:00 pre aktuálne faktúry.`;
    actions = ["Spustiť CRM sync", "Otvoriť CRM"];
  } else if (msg.includes("wordpress") || msg.includes("wp") || msg.includes("gruppa")) {
    content = `WordPress connector pre **gruppa.sk** je v stave: **${stats.wpSyncStatus}**.\n\nJetEngine CCT záznamy sa synchronizujú cez /wordpress modul. Full sync trvá ~400ms (stub).\n\nTip: po zmene CCT polí vždy spusti „Sync CCT“.`;
    actions = ["WordPress Sync", "Zobraziť sync log"];
  } else if (msg.includes("slsp") || msg.includes("pdf") || msg.includes("ocr")) {
    content = `SLSP PDF Forensic modul má **${stats.analysisCount} analýz** v histórii.\n\nOCR pipeline: pdfjs-dist → Tesseract.js (slk+eng) → forensic API.\n\nPre novú analýzu nahraj PDF na /slsp. Riziko falšovania sa hodnotí na škále 0–10.`;
    actions = ["Nová SLSP analýza", "História analýz"];
  } else if (msg.includes("integr") || msg.includes("aktív")) {
    content = `Stav integrácií Vesper:\n\n• Aktívne: **${stats.integrationsActive}/${stats.integrationsTotal}**\n• SuperFaktura + iDoklad: ✅\n• Packeta: ✅\n• SLSP OCR: ✅\n• WordPress: ✅\n• Bazoš: ❌ odpojené\n\nDatabáza: ${stats.supabaseEnabled ? "Supabase (produkčný režim)" : "Mock (dev režim)"}`;
  } else if (msg.includes("ahoj") || msg.includes("hello") || msg.includes("čo vieš")) {
    content = `Ahoj! Som **AutoOps AI Agent** pre Vesper Enterprise Dashboard.\n\nPomôžem ti s:\n• CRM synchronizáciou\n• WordPress / JetEngine CCT\n• SLSP PDF forensic analýzou\n• Prehľadom integrácií\n\nČo potrebuješ?`;
    actions = QUICK_ACTIONS;
  } else {
    content = `Rozumiem: „${userMessage}“\n\nAko AutoOps agent monitorujem tvoje operácie. Momentálne:\n• ${stats.contactCount} CRM kontaktov\n• ${stats.analysisCount} SLSP analýz\n• WP sync: ${stats.wpSyncStatus}\n\nSkús sa opýtať na CRM, WordPress, SLSP alebo integrácie.`;
    actions = QUICK_ACTIONS;
  }

  return { content, chunks: chunkText(content), actions };
}
