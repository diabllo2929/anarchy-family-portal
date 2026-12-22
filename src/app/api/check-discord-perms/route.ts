import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const DEV_ROLE_ID = "1573355148556763319";
const GANG_ROLE_ID = "1543700433099563099";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, discordId, username, oauthAvatar, oauthName } = body;

    const botToken = process.env.DISCORD_BOT_TOKEN;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!botToken || !supabaseUrl || !serviceKey) {
      return NextResponse.json({ isDev: false, isGang: false, isAttendanceManager: false });
    }

    const headers = { Authorization: `Bot ${botToken}` };

    const candidateGuildIds: string[] = [];
    if (process.env.DISCORD_GUILD_ID) {
      candidateGuildIds.push(process.env.DISCORD_GUILD_ID.trim());
    }

    let rateLimited = false;
    const guildsRes = await fetch("https://discord.com/api/v10/users/@me/guilds", {
      headers,
      next: { revalidate: 45 },
    });
    if (guildsRes.status === 429) {
      rateLimited = true;
    } else if (guildsRes.ok) {
      const guilds = await guildsRes.json();
      if (Array.isArray(guilds)) {
        for (const g of guilds) {
          if (g?.id && !candidateGuildIds.includes(g.id)) {
            candidateGuildIds.push(g.id);
          }
        }
      }
    }

    let memberRoles: string[] = [];
    let discordUserObj: any = null;
    let guildNick: string | null = null;
    let resolvedDiscordId = (discordId || "").trim();
    let discordMemberVerified = false;

    if (!rateLimited) {
      for (const gId of candidateGuildIds) {
        if (resolvedDiscordId) {
          const mRes = await fetch(
            `https://discord.com/api/v10/guilds/${gId}/members/${resolvedDiscordId}`,
            { headers, next: { revalidate: 45 } }
          );
          if (mRes.status === 429) {
            rateLimited = true;
            break;
          }
          if (mRes.ok) {
            const mData = await mRes.json();
            discordMemberVerified = true;
            memberRoles = Array.isArray(mData.roles) ? mData.roles : [];
            discordUserObj = mData.user;
            guildNick = mData.nick || null;
            if (memberRoles.includes(DEV_ROLE_ID) || memberRoles.includes(GANG_ROLE_ID)) {
              break;
            }
          }
        }

        const searchNames = [username, oauthName]
          .filter(Boolean)
          .map((s) => String(s).toLowerCase().trim());

        if (searchNames.length > 0 && (!discordUserObj || memberRoles.length === 0)) {
          const allRes = await fetch(
            `https://discord.com/api/v10/guilds/${gId}/members?limit=1000`,
            { headers, next: { revalidate: 45 } }
          );
          if (allRes.status === 429) {
            rateLimited = true;
            break;
          }
          if (allRes.ok) {
            const allMembers = await allRes.json();
            const found = (Array.isArray(allMembers) ? allMembers : []).find((gm: any) => {
              const u = gm.user;
              if (!u || u.bot) return false;
              return (
                searchNames.includes((u.username || "").toLowerCase()) ||
                searchNames.includes((u.global_name || "").toLowerCase()) ||
                searchNames.includes((gm.nick || "").toLowerCase())
              );
            });
            if (found) {
              discordMemberVerified = true;
              memberRoles = Array.isArray(found.roles) ? found.roles : [];
              discordUserObj = found.user;
              guildNick = found.nick || null;
              resolvedDiscordId = found.user.id;
              if (memberRoles.includes(DEV_ROLE_ID) || memberRoles.includes(GANG_ROLE_ID)) {
                break;
              }
            }
          }
        }
      }
    }

    if (!rateLimited && !discordUserObj && resolvedDiscordId) {
      const uRes = await fetch(
        `https://discord.com/api/v10/users/${resolvedDiscordId}`,
        { headers, next: { revalidate: 45 } }
      );
      if (uRes.ok) discordUserObj = await uRes.json();
    }

    const isDev = memberRoles.includes(DEV_ROLE_ID);
    const isGang = isDev || memberRoles.includes(GANG_ROLE_ID);

    const finalDiscordId = discordUserObj?.id || resolvedDiscordId || null;
    const pureUsername = discordUserObj?.username || username || null;
    const displayName =
      guildNick ||
      discordUserObj?.global_name ||
      oauthName ||
      pureUsername ||
      "Anarchy Member";

    let finalAvatarUrl = oauthAvatar || null;
    if (discordUserObj?.id) {
      finalAvatarUrl = discordUserObj.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUserObj.id}/${discordUserObj.avatar}.${
            discordUserObj.avatar.startsWith("a_") ? "gif" : "png"
          }?size=256`
        : `https://cdn.discordapp.com/embed/avatars/${
            Number(BigInt(discordUserObj.id) >> BigInt(22)) % 6
          }.png`;
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: existingMembers } = await supabase.from("members").select("*");
    const cleanEmail = email ? String(email).toLowerCase().trim() : "";

    const matchingRows = (existingMembers || []).filter(
      (m: any) =>
        (finalDiscordId && String(m.discord_id || "").trim() === String(finalDiscordId)) ||
        (pureUsername &&
          m.discord_username &&
          String(m.discord_username).toLowerCase().trim() === pureUsername.toLowerCase().trim()) ||
        (cleanEmail && m.email && String(m.email).toLowerCase().trim() === cleanEmail)
    );

    const existing = matchingRows[0] || null;
    let updatedMember = existing || null;
    let hasAttendanceManager = false;

    if (matchingRows.length > 0) {
      const mergedRolesSet = new Set<string>();
      for (const row of matchingRows) {
        if (Array.isArray(row.roles_list)) {
          for (const r of row.roles_list) {
            if (r) mergedRolesSet.add(String(r).trim());
          }
        }
        if (row.rank_name) {
          mergedRolesSet.add(String(row.rank_name).trim());
        }
      }

      const currentRoles = Array.from(mergedRolesSet);

      // حماية: لو ديسكورد فشل أو عمل Rate Limit لا تمسح رولات العضو من قاعدة البيانات
      if (!discordMemberVerified) {
        const preservedRoles = currentRoles.length > 0 ? currentRoles : ["زائر"];
        const fallbackIsDev = preservedRoles.some((r) => r.toLowerCase() === "dev");
        const fallbackIsGang =
          fallbackIsDev || preservedRoles.some((r) => r.toLowerCase() === "gang");
        hasAttendanceManager = preservedRoles.some(
          (r) => r.trim().toLowerCase() === "attendance manager"
        );
        return NextResponse.json({
          isDev: fallbackIsDev,
          isGang: fallbackIsGang,
          isAttendanceManager: hasAttendanceManager,
          resolvedDiscordId: finalDiscordId || existing?.discord_id || null,
          discordUsername: pureUsername || existing?.discord_username || null,
          displayName: existing?.ic_name || displayName,
          discordAvatar: existing?.avatar_url || finalAvatarUrl,
          member: existing,
          fallback: true,
          rateLimited,
        });
      }

      let nextRoles = currentRoles.filter((r) => r !== "Dev" && r !== "Gang" && r !== "زائر");
      if (isDev) nextRoles.unshift("Dev");
      if (isGang && !isDev) nextRoles.unshift("Gang");
      if (isDev && memberRoles.includes(GANG_ROLE_ID) && !nextRoles.includes("Gang")) {
        nextRoles.push("Gang");
      }
      if (nextRoles.length === 0) nextRoles = ["زائر"];

      hasAttendanceManager = nextRoles.some(
        (r) => String(r).trim().toLowerCase() === "attendance manager"
      );

      const nextRankOrder = isDev ? 3 : isGang ? 6 : hasAttendanceManager ? 7 : 99;
      const hasBossOrDev = nextRoles.some((r) => ["Boss", "Dev"].includes(r));
      const hasAdmin = nextRoles.some((r) => ["Boss", "Co-Boss", "Dev"].includes(r));
      const nextSiteRole = hasBossOrDev ? "super_admin" : hasAdmin ? "admin" : "member";

      const patch: any = {
        ...(finalDiscordId ? { discord_id: finalDiscordId } : {}),
        ...(pureUsername ? { discord_username: pureUsername } : {}),
        ...(displayName ? { ic_name: displayName } : {}),
        ...(finalAvatarUrl ? { avatar_url: finalAvatarUrl } : {}),
        roles_list: nextRoles,
        rank_name: nextRoles[0],
        rank_order: nextRankOrder,
        role: nextSiteRole,
      };

      // منع الـ Infinite Loop: لا تنفّذ UPDATE في Supabase إلا لو في حقل اتغير فعلياً
      for (const row of matchingRows) {
        const existingRoles = Array.isArray(row.roles_list)
          ? row.roles_list.map((r: any) => String(r))
          : [];
        const sameRoles =
          existingRoles.length === nextRoles.length &&
          existingRoles.every((r: string, idx: number) => r === nextRoles[idx]);

        const hasDiff =
          !sameRoles ||
          (finalDiscordId && String(row.discord_id || "") !== String(finalDiscordId)) ||
          (pureUsername && String(row.discord_username || "") !== String(pureUsername)) ||
          (displayName && String(row.ic_name || "") !== String(displayName)) ||
          (finalAvatarUrl && String(row.avatar_url || "") !== String(finalAvatarUrl)) ||
          String(row.rank_name || "") !== String(nextRoles[0]) ||
          Number(row.rank_order ?? -1) !== Number(nextRankOrder) ||
          String(row.role || "") !== String(nextSiteRole);

        if (!hasDiff) {
          if (row.id === existing.id) updatedMember = row;
          continue;
        }

        const { data: saved } = await supabase
          .from("members")
          .update(patch)
          .eq("id", row.id)
          .select()
          .single();
        if (saved && row.id === existing.id) {
          updatedMember = saved;
        }
      }
    } else if (!rateLimited && (isGang || isDev || finalDiscordId || cleanEmail)) {
      const autoRoles = isDev ? ["Dev"] : isGang ? ["Gang"] : ["زائر"];
      const uniqueKeyEmail = finalDiscordId
        ? `${finalDiscordId}@anarchy.discord`
        : cleanEmail || `${Date.now()}@anarchy.discord`;

      const { data: inserted } = await supabase
        .from("members")
        .upsert(
          {
            email: uniqueKeyEmail,
            ic_name: displayName,
            discord_username: pureUsername || displayName,
            discord_id: finalDiscordId,
            avatar_url: finalAvatarUrl,
            rank_name: autoRoles[0],
            rank_order: isDev ? 3 : isGang ? 6 : 99,
            roles_list: autoRoles,
            role: isDev ? "admin" : "member",
            points: 0,
          },
          { onConflict: "email" }
        )
        .select()
        .single();

      if (inserted) updatedMember = inserted;
    }

    return NextResponse.json({
      isDev,
      isGang,
      isAttendanceManager: hasAttendanceManager,
      resolvedDiscordId: finalDiscordId,
      discordUsername: pureUsername,
      displayName,
      discordAvatar: finalAvatarUrl,
      member: updatedMember,
    });
  } catch (err: any) {
    return NextResponse.json({
      isDev: false,
      isGang: false,
      isAttendanceManager: false,
      error: err.message,
    });
  }
}