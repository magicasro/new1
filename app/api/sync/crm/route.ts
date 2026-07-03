export async function POST() {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return Response.json({
    synced: { contacts: 12, invoices: 8 },
    sources: ["SuperFaktura", "iDoklad"],
    timestamp: new Date().toISOString(),
  });
}
