import { logSync, seedContactsIfEmpty } from "@/lib/db";

export async function POST() {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const result = {
    synced: { contacts: 12, invoices: 8 },
    sources: ["SuperFaktura", "iDoklad"],
    timestamp: new Date().toISOString(),
  };

  try {
    await seedContactsIfEmpty();
    await logSync({
      source: "crm",
      mode: "full",
      status: "ok",
      details: result,
    });
  } catch {
    // stub sync stále vráti výsledok
  }

  return Response.json(result);
}
