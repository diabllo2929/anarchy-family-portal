import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const memberId = String(body?.memberId || "").trim();
    const discordId = String(body?.discordId || "").trim();
    const discordUsername = String(body?.discordUsername || "").trim();
    const icName = String(body?.icName || "").trim();
    const rolesList: string[] = Array.isArray(body?.rolesList)
      ? body.rolesList.map((r: any) => String(r).trim()).filter(Boolean)
      : [];
    const rankName = String(body?.rankName || rolesList[0] || "زائر").trim();
    const rankOrder = Number(body?.rankOrder ?? 99);

    if ((!memberId && !discordId) || rolesList.length === 0) {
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

    const patch: Record<string, any> = {
      roles_list: rolesList,
      rank_name: rankName,
      rank_order: rankOrder,
    };
    if (icName) patch.ic_name = icName;

    let updated = false;

    if (memberId && !memberId.startsWith("discord")) {
      const { data } = await supabase
        .from("members")
        .update(patch)
        .eq("id", memberId)
        .select("id");
      if (data && data.length > 0) updated = true;
    }

    if (discordId) {
      const { data } = await supabase
        .from("members")
        .update(patch)
        .eq("discord_id", discordId)
        .select("id");
      if (data && data.length > 0) updated = true;

      if (!updated) {
        await supabase.from("members").insert({
          discord_id: discordId,
          discord_username: discordUsername || null,
          ic_name: icName || discordUsername || "Member",
          ...patch,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Server error" }, { status: 500 });
  }
}