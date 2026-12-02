import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const memberId = String(body?.memberId || "").trim();
    const rolesList: string[] = Array.isArray(body?.rolesList)
      ? body.rolesList.map((r: any) => String(r).trim()).filter(Boolean)
      : [];
    const rankName = String(body?.rankName || rolesList[0] || "زائر").trim();
    const rankOrder = Number(body?.rankOrder ?? 99);

    if (!memberId || rolesList.length === 0) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ ok: false, error: "Missing Supabase config" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: targetRow } = await supabase
      .from("members")
      .select("id, discord_id, discord_username")
      .eq("id", memberId)
      .maybeSingle();

    const patch = {
      roles_list: rolesList,
      rank_name: rankName,
      rank_order: rankOrder,
    };

    await supabase.from("members").update(patch).eq("id", memberId);

    if (targetRow?.discord_id) {
      await supabase
        .from("members")
        .update(patch)
        .eq("discord_id", targetRow.discord_id);
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Server error" }, { status: 500 });
  }
}