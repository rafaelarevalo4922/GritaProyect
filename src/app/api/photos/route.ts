import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isOwnedPhotoPath } from "@/lib/data/photos";

export const runtime = "nodejs";

/** Delete a crack finding and its storage objects. */
export async function DELETE(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, code: "STORE_UNAVAILABLE" },
      { status: 503 },
    );
  }
  const url = new URL(request.url);
  const findingId = url.searchParams.get("findingId");
  if (!findingId) {
    return NextResponse.json({ ok: false, code: "VALIDATION" }, { status: 400 });
  }
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHENTICATED" },
      { status: 401 },
    );
  }

  const { data: photos } = await supabase
    .from("crack_photos")
    .select("path")
    .eq("finding_id", findingId);

  const owned = (photos ?? [])
    .map((p) => p.path)
    .filter((p) => isOwnedPhotoPath(auth.user.id, p));
  if (owned.length) {
    await supabase.storage.from("photos").remove(owned);
  }

  const { error } = await supabase
    .from("crack_findings")
    .delete()
    .eq("id", findingId);
  if (error) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION", message: error.message },
      { status: 400 },
    );
  }
  return NextResponse.json({ ok: true, removed: owned.length });
}
