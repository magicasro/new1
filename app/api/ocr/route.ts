export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const inputText = typeof body.text === "string" ? body.text : "";

  const forgery =
    inputText.length > 0 ? Math.min(10, Math.floor(Math.random() * 6) + 2) : 4;
  const confidence = 0.87;
  const text = inputText || "Extrahovaný text zo SLSP PDF...";

  return Response.json({
    success: true,
    text,
    forgery,
    forgery_score: forgery,
    confidence,
  });
}
