import { NextResponse } from "next/server";

const CHANNEL_WEBHOOKS: Record<string, string> = {
  gang_ann:
    "https://discord.com/api/webhooks/1574922189180768398/sUCcNJDgNdOeOyvLwTURU6P9BQFWwtHnBF8sDvNNcHXHMSlNHUOJSnF_VTjBDzzSr3LE",
  server_ann:
    "https://discord.com/api/webhooks/1574918787562733780/QTDBUuDvxTicEj02p1ot37hchwz_shwfgNb7ivdMiLHIJgb4sUY6F2qfgs5De1D5gQWN",
  family_chat:
    "https://discord.com/api/webhooks/1574918886208307262/GYcLHRE549RxbtuNXWP-n5rvrc0OgENLbvykL43qBMohxpBL19AjpUJNqciMb6bV8gAm",
  admin_chat:
    "https://discord.com/api/webhooks/1574919119470596157/imq0vOP6T5eHeJO5T-9LLlddINRZHfzwWZb2cEQKVfWqu6KCUi5eVn5OjPxHPpghLDz6",
};

const CHANNEL_PRESETS: Record<
  string,
  {
    code: string;
    label: string;
    badge: string;
    emoji: string;
    color: number;
    headerBanner: string;
    portalUrl: string;
  }
> = {
  gang_ann: {
    code: "ANN-GANG",
    label: "إعلانات العيلة",
    badge: "GANG ANNOUNCEMENT",
    emoji: "📢",
    color: 0xdc2626,
    headerBanner: "SYNDICATE GANG DISPATCH",
    portalUrl: "https://anarchy-family-portal.vercel.app/",
  },
  server_ann: {
    code: "ANN-SERVER",
    label: "إعلان للسيرفر كله",
    badge: "SERVER ANNOUNCEMENT",
    emoji: "📣",
    color: 0xe11d48,
    headerBanner: "SERVER-WIDE BROADCAST",
    portalUrl: "https://anarchy-family-portal.vercel.app/",
  },
  family_chat: {
    code: "ANN-CHAT",
    label: "جانج شات / شات العيلة",
    badge: "FAMILY CHAT NOTICE",
    emoji: "💬",
    color: 0xd97706,
    headerBanner: "ANARCHY FAMILY LOUNGE",
    portalUrl: "https://anarchy-family-portal.vercel.app/",
  },
  admin_chat: {
    code: "ANN-ADMIN",
    label: "شات الادمن فقط",
    badge: "COMMAND & ADMIN CHAT",
    emoji: "🛡️",
    color: 0x991b1b,
    headerBanner: "HIGH COMMAND BRIEFING",
    portalUrl: "https://anarchy-family-portal.vercel.app/",
  },
};

function buildLargeTitle(title: string, emoji: string): string {
  const clean = String(title || "إعلان رسمي").trim();
  const parts = clean
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return `# ${emoji} إعلان رسمي`;
  return parts
    .map((line, idx) => (idx === 0 ? `# ${emoji} ${line}` : `## ${line}`))
    .join("\n");
}

function formatCleanMessage(rawMsg: string): string {
  const lines = String(rawMsg || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[-_=~*━─]{3,}$/.test(l));

  if (lines.length === 0) return "### تفاصيل الإعلان قيد التحديث...";

  return lines
    .map((line, idx) => {
      if (idx === 0) return `## ${line}`;
      if (/^(تنبيه|مطلوب|موعد|تحذير|ملاحظة|هام|deadline)/i.test(line)) {
        return `> ⚠️ **${line}**`;
      }
      return `• **${line}**`;
    })
    .join("\n\n");
}

function buildTicketStyleAnnouncementPayload(params: {
  channelId: string;
  title: string;
  message: string;
  mention: string;
  location: string;
  time: string;
  actor: string;
  senderDiscordId: string;
  senderAvatarUrl: string;
  imageUrl: string;
}) {
  const preset = CHANNEL_PRESETS[params.channelId] || CHANNEL_PRESETS.gang_ann;
  const noticeCode = `${preset.code}-${Math.floor(1000 + Math.random() * 9000)}`;
  const cleanActor = String(params.actor || "إدارة عيلة ANARCHY").trim();

  const mentionToken =
    params.mention === "@everyone" || params.mention === "@here"
      ? params.mention
      : "";

  const topLine = mentionToken
    ? `${mentionToken} • ${preset.emoji} **${preset.label}** • \`#${noticeCode}\``
    : `${preset.emoji} **${preset.label}** • \`#${noticeCode}\``;

  const statusBlock = [
    "━━━━━━━━━━━━━━━━━━━━━━",
    `**📌 القسم المستهدف:** ${preset.emoji} **${preset.label}**`,
    `**🏷️ رقم الإعلان:** \`#${noticeCode}\``,
    "━━━━━━━━━━━━━━━━━━━━━━",
  ].join("\n");

  const metaLines: string[] = [];
  if (params.location) {
    metaLines.push(`📍 **المكان:** \`${params.location}\``);
  }
  if (params.time) {
    metaLines.push(`⏰ **الميعاد:** \`${params.time}\``);
  }

  const authorLine = params.senderDiscordId
    ? `<@${params.senderDiscordId}> (**${cleanActor}**)`
    : `**${cleanActor}**`;

  const description = [
    statusBlock,
    buildLargeTitle(params.title, preset.emoji),
    formatCleanMessage(params.message),
    ...(metaLines.length > 0
      ? ["━━━━━━━━━━━━━━━━━━━━━━", metaLines.join("\n")]
      : []),
    "━━━━━━━━━━━━━━━━━━━━━━",
    `🌐 **بوابة العيلة الرسمية:** [اضغط هنا لفتح البوابة](${preset.portalUrl})\n\`${preset.portalUrl}\``,
    `✍️ **بواسطة:** ${authorLine}`,
  ].join("\n\n");

  const allowEveryone = mentionToken === "@everyone" || mentionToken === "@here";

  return {
    username: `ANARCHY • ${preset.badge}`,
    ...(params.senderAvatarUrl ? { avatar_url: params.senderAvatarUrl } : {}),
    content: topLine,
    embeds: [
      {
        title: `${preset.emoji} ${preset.label} • #${noticeCode}`,
        description,
        color: preset.color,
        ...(params.imageUrl ? { image: { url: params.imageUrl } } : {}),
        footer: {
          text: `ANARCHY SYNDICATE • ${preset.headerBanner} • ${cleanActor}`,
        },
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: {
      parse: allowEveryone ? ["everyone", "users"] : ["users"],
    },
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title = "",
      message = "",
      mention = "@everyone",
      location = "",
      time = "",
      channels = ["gang_ann"],
      actor = "إدارة عيلة ANARCHY",
      senderDiscordId = "",
      senderAvatarUrl = "",
      imageUrl = "",
    } = body;

    if (!String(title || "").trim() || !String(message || "").trim()) {
      return NextResponse.json(
        { error: "يرجى إدخال عنوان الإعلان ونص الرسالة أولاً" },
        { status: 400 }
      );
    }

    const targetChannels: string[] =
      Array.isArray(channels) && channels.length > 0 ? channels : ["gang_ann"];

    const results: { channelId: string; ok: boolean; error?: string }[] = [];

    for (const chId of targetChannels) {
      const webhookUrl = CHANNEL_WEBHOOKS[chId];
      if (!webhookUrl) {
        results.push({
          channelId: chId,
          ok: false,
          error: `لا يوجد Webhook مضبوط للتشانل: ${chId}`,
        });
        continue;
      }

      const payload = buildTicketStyleAnnouncementPayload({
        channelId: chId,
        title: String(title).trim(),
        message: String(message).trim(),
        mention: String(mention || "none"),
        location: String(location || "").trim(),
        time: String(time || "").trim(),
        actor: String(actor || "إدارة عيلة ANARCHY"),
        senderDiscordId: String(senderDiscordId || ""),
        senderAvatarUrl: String(senderAvatarUrl || ""),
        imageUrl: String(imageUrl || ""),
      });

      const res = await fetch(`${webhookUrl}?wait=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        results.push({
          channelId: chId,
          ok: false,
          error: `(${res.status}) ${errText}`,
        });
      } else {
        results.push({ channelId: chId, ok: true });
      }
    }

    const failed = results.filter((r) => !r.ok);
    if (failed.length === results.length) {
      return NextResponse.json(
        { error: `فشل إرسال الإعلان للديسكورد: ${failed[0]?.error || "خطأ غير معروف"}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      sentChannels: results.filter((r) => r.ok).map((r) => r.channelId),
      failedChannels: failed,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ أثناء إرسال الإعلان" },
      { status: 500 }
    );
  }
}