export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const mode = body.mode ?? "full";

  await new Promise((resolve) => setTimeout(resolve, 400));

  const posts = mode === "cct" ? 0 : 24;
  const cct = mode === "posts" ? 0 : 6;

  return Response.json({
    posts: mode === "full" ? 24 : posts,
    cct: mode === "full" ? 6 : cct,
    status: "ok",
    logs: [
      `[${new Date().toISOString()}] Sync ${mode} completed`,
      `[${new Date().toISOString()}] gruppa.sk – JetEngine CCT OK`,
    ],
  });
}
