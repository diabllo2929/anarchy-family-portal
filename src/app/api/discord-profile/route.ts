import { NextResponse } from "next/server";

function getDiscordCreatedAt(snowflake: string): string | null {
  try {
    if (!/^\d{15,22}$/.test(snowflake)) return null;
    const ms = Number((BigInt(snowflake) >> BigInt(22)) + BigInt(1420070400000));
    return new Date(ms).toISOString();
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { discordId, username, icName } = await req.json();
    const botToken = process.env.DISCORD_BOT_TOKEN;

    if (!botToken) {
      return NextResponse.json({
        bio: null,
        bannerUrl: null,
        accentColor: null,
        discordId: discordId || null,
        joinedServerAt: null,
        accountCreatedAt: discordId ? getDiscordCreatedAt(String(discordId)) : null,
        discordServerRoles: [],
      });
    }

    const headers = { Authorization: `Bot ${botToken}` };

    const candidateGuildIds: string[] = [];
    if (process.env.DISCORD_GUILD_ID) {
      candidateGuildIds.push(process.env.DISCORD_GUILD_ID.trim());
    }
    const guildsRes = await fetch("https://discord.com/api/v10/users/@me/guilds", {
      headers,
      next: { revalidate: 45 },
    });
    if (guildsRes.ok) {
      const guilds = await guildsRes.json();
      if (Array.isArray(guilds)) {
        for (const g of guilds) {
          if (g?.id && !candidateGuildIds.includes(g.id)) {
            candidateGuildIds.push(g.id);
          }
        }
      }
    }

    let resolvedId = discordId ? String(discordId).trim() : "";
    let guildMember: any = null;
    let matchedGuildId: string | null = null;

    for (const gId of candidateGuildIds) {
      if (resolvedId) {
        const mRes = await fetch(
          `https://discord.com/api/v10/guilds/${gId}/members/${resolvedId}`,
          { headers, next: { revalidate: 45 } }
        );
        if (mRes.ok) {
          guildMember = await mRes.json();
          matchedGuildId = gId;
          break;
        }
      }

      const searchTerms = [username, icName]
        .filter(Boolean)
        .map((s) => String(s).toLowerCase().trim());

      if (searchTerms.length > 0 && !guildMember) {
        const listRes = await fetch(
          `https://discord.com/api/v10/guilds/${gId}/members?limit=1000`,
          { headers, next: { revalidate: 45 } }
        );
        if (listRes.ok) {
          const members = await listRes.json();
          if (Array.isArray(members)) {
            const found = members.find((m: any) => {
              const u = m.user;
              if (!u || u.bot) return false;
              return (
                searchTerms.includes((u.username || "").toLowerCase()) ||
                searchTerms.includes((u.global_name || "").toLowerCase()) ||
                searchTerms.includes((m.nick || "").toLowerCase())
              );
            });
            if (found) {
              guildMember = found;
              resolvedId = found.user.id;
              matchedGuildId = gId;
              break;
            }
          }
        }
      }
    }

    let userObj: any = guildMember?.user || null;
    if (resolvedId) {
      const uRes = await fetch(`https://discord.com/api/v10/users/${resolvedId}`, {
        headers,
        next: { revalidate: 45 },
      });
      if (uRes.ok) {
        userObj = await uRes.json();
      }
    }

    let bannerUrl: string | null = null;
    if (userObj?.id && userObj?.banner) {
      const ext = String(userObj.banner).startsWith("a_") ? "gif" : "png";
      bannerUrl = `https://cdn.discordapp.com/banners/${userObj.id}/${userObj.banner}.${ext}?size=600`;
    }

    const accentColor =
      typeof userObj?.accent_color === "number"
        ? `#${userObj.accent_color.toString(16).padStart(6, "0")}`
        : userObj?.banner_color || null;

    let discordServerRoles: { id: string; name: string; color: string }[] = [];
    if (matchedGuildId && Array.isArray(guildMember?.roles) && guildMember.roles.length > 0) {
      const rolesRes = await fetch(
        `https://discord.com/api/v10/guilds/${matchedGuildId}/roles`,
        { headers, next: { revalidate: 45 } }
      );
      if (rolesRes.ok) {
        const allRoles = await rolesRes.json();
        if (Array.isArray(allRoles)) {
          discordServerRoles = allRoles
            .filter(
              (r: any) =>
                guildMember.roles.includes(r.id) && r.name !== "@everyone"
            )
            .sort((a: any, b: any) => (b.position || 0) - (a.position || 0))
            .map((r: any) => ({
              id: r.id,
              name: r.name,
              color:
                typeof r.color === "number" && r.color > 0
                  ? `#${r.color.toString(16).padStart(6, "0")}`
                  : "#e4e4e7",
            }));
        }
      }
    }

    return NextResponse.json({
      bio: typeof userObj?.bio === "string" && userObj.bio.trim() ? userObj.bio.trim() : null,
      bannerUrl,
      accentColor,
      discordId: resolvedId || null,
      username: userObj?.username || username || null,
      globalName: userObj?.global_name || null,
      serverNick: guildMember?.nick || null,
      joinedServerAt: guildMember?.joined_at || null,
      accountCreatedAt: resolvedId ? getDiscordCreatedAt(resolvedId) : null,
      discordServerRoles,
    });
  } catch (err: any) {
    return NextResponse.json({
      bio: null,
      bannerUrl: null,
      accentColor: null,
      discordId: null,
      joinedServerAt: null,
      accountCreatedAt: null,
      discordServerRoles: [],
      error: err?.message || "Failed to fetch profile",
    });
  }
}