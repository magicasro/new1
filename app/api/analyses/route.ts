import { getAnalyses, saveAnalysis } from "@/lib/db";

export async function GET() {
  try {
    const analyses = await getAnalyses(20);
    return Response.json({ success: true, analyses });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to fetch analyses",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const file_name = typeof body.file_name === "string" ? body.file_name : "";
    const extracted_text =
      typeof body.extracted_text === "string" ? body.extracted_text : "";
    const confidence =
      typeof body.confidence === "number" ? body.confidence : 0;
    const forgery_score =
      typeof body.forgery_score === "number" ? body.forgery_score : 0;

    if (!file_name) {
      return Response.json(
        { success: false, error: "file_name is required" },
        { status: 400 }
      );
    }

    const analysis = await saveAnalysis({
      file_name,
      extracted_text,
      confidence,
      forgery_score,
    });

    return Response.json({ success: true, analysis });
  } catch (err) {
    return Response.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to save analysis",
      },
      { status: 500 }
    );
  }
}
