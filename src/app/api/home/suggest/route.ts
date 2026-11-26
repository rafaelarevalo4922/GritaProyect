import { NextResponse } from "next/server";
import { suggestFromHomePhoto } from "@/lib/ai/home-suggest";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const question = String(form.get("question") ?? "typology");
    const fileName =
      file && typeof file === "object" && "name" in file
        ? String((file as File).name)
        : undefined;

    if (question !== "typology" && question !== "open_ground_floor") {
      return NextResponse.json(
        { ok: false, code: "VALIDATION", message: "Invalid question" },
        { status: 400 },
      );
    }

    const suggestion = await suggestFromHomePhoto({
      fileName,
      question,
    });

    // Silent failure path for the client: ok true with null suggestion
    return NextResponse.json({ ok: true, suggestion });
  } catch {
    return NextResponse.json({ ok: true, suggestion: null });
  }
}
