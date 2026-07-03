import { seedContactsIfEmpty } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return Response.json({
      success: true,
      seeded: 0,
      message: "Supabase nie je nakonfigurované – používajú sa mock dáta",
    });
  }

  try {
    const seeded = await seedContactsIfEmpty();
    return Response.json({
      success: true,
      seeded,
      message:
        seeded > 0
          ? `Nasadených ${seeded} kontaktov`
          : "Databáza už obsahuje kontakty",
    });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Seed failed",
      },
      { status: 500 }
    );
  }
}
