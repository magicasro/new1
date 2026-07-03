import { getSyncLogs } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const source = searchParams.get("source") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "20");

    const logs = await getSyncLogs(source, limit);
    return Response.json({ success: true, logs });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch sync logs",
      },
      { status: 500 }
    );
  }
}
