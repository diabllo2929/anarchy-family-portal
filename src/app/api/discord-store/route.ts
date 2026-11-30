import { NextResponse } from "next/server";

const STORE_CHANNEL_WEBHOOK =
  "https://discord.com/api/webhooks/1577051671773581482/hbwhsWmZpB4ATg0dLSAT9_ydzdPBwpTPnJuzx-K2wMwAUdGigFRour9lnx5OljNlc27U";

const CATEGORY_STYLE: Record<
  string,
  { emoji: string; label: string; color: number }
> = {
  weapons: {
    emoji: "🔫",
    label: "الأسلحة والعتاد التكتيكي",
    color: 0xdc2626,
  },
  supplies: {
    emoji: "📦",
    label: "الإمدادات والشحنات",
    color: 0x10b981,
  },
  passes: {
    emoji: "🎟️",
    label: "التصاريح والامتيازات",
    color: 0xf59e0b,
  },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      itemId = "",
      itemCode = "BLK-00",
      itemTitle = "منتج من المتجر",
      itemSubtitle = "",
      itemBadge = "BLACK MARKET",
      category = "weapons",
      cost = 0,
      instant = false,
      memberIcName = "عضو العيلة",
      memberDiscordId = "",
      memberDiscordUsername = "",
      memberRank = "Gang",
      memberAvatarUrl = "",
      previousPoints = 0,
      remainingPoints = 0,
    } = body;

    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const style = CATEGORY_STYLE[category] || CATEGORY_STYLE.weapons;

    const safeName = String(memberIcName || "عضو العيلة").trim();
    const buyerMention = memberDiscordId
      ? `<@${memberDiscordId}> (\`${safeName}\`)`
      : `\`${safeName}\`${memberDiscordUsername ? ` (@${memberDiscordUsername})` : ""}`;

    const isAutoDelivered = Boolean(instant) || itemId === "remove_warn";
    const deliveryStatus = isAutoDelivered
      ? "✅ تم التنفيذ والتسليم تلقائياً في النظام"
      : "⏳ قيد التسليم • بانتظار تسليم الإدارة داخل السيرفر";

    const embedColor = isAutoDelivered ? 0xf59e0b : style.color;

    const descriptionLines = [
      "━━━━━━━━━━━━━━━━━━━━━━",
      `**📦 حالة الطلب:** ${deliveryStatus}`,
      `**🏷️ كود الطلب:** \`#${orderNumber}\` • \`${itemCode}\``,
      "━━━━━━━━━━━━━━━━━━━━━━",
      `**👤 المشتري:** ${buyerMention}`,
      `**🎖️ الرتبة:** \`${String(memberRank || "Gang")}\``,
      `**📂 القسم:** ${style.emoji} ${style.label}`,
    ];

    const fields: { name: string; value: string; inline: boolean }[] = [
      {
        name: "🛒 المنتج المطلوب",
        value: `**${itemTitle}**\n> ${itemSubtitle || itemBadge}`,
        inline: false,
      },
      {
        name: "💎 التكلفة المدفوعة",
        value: `\`${cost} PTS\``,
        inline: true,
      },
      {
        name: "💰 الرصيد السابق",
        value: `\`${previousPoints} PTS\``,
        inline: true,
      },
      {
        name: "🏦 الرصيد المتبقي",
        value: `\`${remainingPoints} PTS\``,
        inline: true,
      },
    ];

    const payload: any = {
      username: "ANARCHY BLACK MARKET",
      content: `🛒 **طلب شراء جديد من المتجر** • \`#${orderNumber}\` | ${
        memberDiscordId ? `<@${memberDiscordId}>` : `**${safeName}**`
      }`,
      embeds: [
        {
          title: `🛒 طلب متجر #${orderNumber} • ${itemTitle}`,
          description: descriptionLines.join("\n"),
          color: embedColor,
          fields,
          ...(memberAvatarUrl ? { thumbnail: { url: memberAvatarUrl } } : {}),
          footer: {
            text: `ANARCHY SYNDICATE STORE • ${itemBadge} • #${orderNumber}`,
          },
          timestamp: new Date().toISOString(),
        },
      ],
      allowed_mentions: {
        parse: ["users"],
      },
    };

    const res = await fetch(`${STORE_CHANNEL_WEBHOOK}?wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `فشل الإرسال لتشنال الستور (${res.status}): ${errText}` },
        { status: 500 }
      );
    }

    const msg = await res.json().catch(() => null);
    return NextResponse.json({
      ok: true,
      orderNumber,
      discordMessageId: msg?.id || null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ أثناء إرسال طلب المتجر" },
      { status: 500 }
    );
  }
}