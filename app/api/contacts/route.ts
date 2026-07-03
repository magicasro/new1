import { getContacts } from "@/lib/db";

export async function GET() {
  try {
    const contacts = await getContacts();
    return Response.json({ success: true, contacts });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch contacts",
      },
      { status: 500 }
    );
  }
}
