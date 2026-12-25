import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const WARN_ROLE_IDS: Record<number, string> = {
  1: process.env.DISCORD_WARN_1_ROLE_ID || "1561170161539621004",
  2: process.env.DISCORD_WARN_2_ROLE_ID || "1561170414061756507",
  3: process.env.DISCORD_WARN_3_ROLE_ID || "1561170402116370472",
};

async function resolveGuildId(botToken: string, envGuildId?: string) {
  if (envGuildId) return envGuildId.trim();
  const res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
    headers: { Authorization: `Bot ${botToken}` },
    cache: "no-store",
  });
  if (!res.ok) return "";
  const guilds = await res.json();
  return Array.isArray(guilds) && guilds[0]?.id ? String(guilds[0].id) : "";
}

async function applyExclusiveWarnRole(
  guildId: string,
  discordId: string,
  level: number,
  headers: Record<string, string>
) {
  const clampedLevel = Math.max(0, Math.min(3, level));
  const activeRoleId = clampedLevel > 0 ? WARN_ROLE_IDS[clampedLevel] : "";

  for (const [lvlStr, roleId] of Object.entries(WARN_ROLE_IDS)) {
    const lvl = Number(lvlStr);
    if (!roleId) continue;
    const method = lvl === clampedLevel && roleId === activeRoleId ? "PUT" : "DELETE";
    await fetch(
      `https://discord.com/api/v10/guilds/${guildId}/members/${discordId}/roles/${roleId}`,
      { method, headers }
    );
  }
}

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Missing Supabase env vars" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const nowIso = new Date().toISOString();

    const { data: expiredWarns, error } = await supabase
      .from("member_warns")
      .select("*")
      .lte("expires_at", nowIso);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!expiredWarns || expiredWarns.length === 0) {
      return NextResponse.json({ ok: true, expiredCount: 0 });
    }

    const expiredIds = expiredWarns.map((w: any) => w.id);
    await supabase.from("member_warns").delete().in("id", expiredIds);

    const affectedIds = Array.from(
      new Set(expiredWarns.map((w: any) => w.member_id).filter(Boolean))
    );

    const botToken = process.env.DISCORD_BOT_TOKEN;
    const guildId = botToken ? await resolveGuildId(botToken, process.env.DISCORD_GUILD_ID) : "";

    for (const memberId of affectedIds) {
      const { data: remaining } = await supabase
        .from("member_warns")
        .select("*")
        .eq("member_id", memberId)
        .order("created_at", { ascending: true });

      const list = remaining || [];
      for (let i = 0; i < list.length; i++) {
        if (list[i].warn_number !== i + 1) {
          await supabase
            .from("member_warns")
            .update({ warn_number: i + 1 })
            .eq("id", list[i].id);
        }
      }

      if (botToken && guildId) {
        const { data: memberRow } = await supabase
          .from("members")
          .select("discord_id")
          .eq("id", memberId)
          .maybeSingle();

        const discordId = memberRow?.discord_id;
        if (discordId) {
          const headers = { Authorization: `Bot ${botToken}` };
          await applyExclusiveWarnRole(guildId, discordId, list.length, headers);
        }
      }
    }

    return NextResponse.json({ ok: true, expiredCount: expiredWarns.length });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 });
  }
}