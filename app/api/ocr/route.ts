export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const inputText = typeof body.text === "string" ? body.text : "";

  const forgery = inputText.length > 0 ? Math.min(10, Math.floor(Math.random() * 6) + 2) : 4;

  return Response.json({
    success: true,
    text: inputText || "Extrahovaný text zo SLSP PDF...",
    forgery,
    confidence: 0.87,
  });
}
