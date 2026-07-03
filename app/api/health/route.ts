import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function GET() {
  return Response.json({
    status: "ok",
    service: "vesper-enterprise",
    version: "0.3.0",
    phase: 4,
    timestamp: new Date().toISOString(),
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
    region: process.env.VERCEL_REGION ?? null,
    supabase: isSupabaseConfigured(),
    websocket: process.env.VERCEL !== "1",
    url:
      process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null),
  });
}
