import { NextResponse } from "next/server";

function formatCairoDatePlusDays(days: number): string {
  const target = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(target)
    .replace(/-/g, "/");
}

function formatCairoNow(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(",", "");
}

export async function POST(req: Request) {
  try {
    const botToken = process.env.DISCORD_BOT_TOKEN;
    if (!botToken) {
      return NextResponse.json(
        { error: "متغير DISCORD_BOT_TOKEN غير مضبوط في السيرفر" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const recipientDiscordId = String(body?.recipientDiscordId || "").trim();
    const recipientIcName = String(body?.recipientIcName || "عضو العيلة").trim();
    const recipientAvatarUrl = String(body?.recipientAvatarUrl || "").trim();
    const templateType = String(body?.templateType || "warning").trim();
    const warningLevel = String(body?.warningLevel || "Warn #1").trim();
    const deductedPoints = String(body?.deductedPoints || "").trim();
    const expiryDate =
      String(body?.expiryDate || "").trim() || formatCairoDatePlusDays(7);
    const rawMessage = String(body?.message || "").trim();
    const actorName = String(body?.actorName || "قيادة ANARCHY").trim();
    const actorDiscordId = String(body?.actorDiscordId || "").trim();

    if (!recipientDiscordId || !/^\d{16,22}$/.test(recipientDiscordId)) {
      return NextResponse.json(
        { error: "يرجى اختيار عضو صحيح لديه حساب ديسكورد مربوط" },
        { status: 400 }
      );
    }

    if (!rawMessage) {
      return NextResponse.json(
        { error: "يرجى كتابة السبب أو نص الرسالة أولاً" },
        { status: 400 }
      );
    }

    const headers = {
      Authorization: `Bot ${botToken}`,
      "Content-Type": "application/json",
    };

    // فتح قناة المحادثة الخاصة (DM Channel) مع العضو
    const dmChannelRes = await fetch("https://discord.com/api/v10/users/@me/channels", {
      method: "POST",
      headers,
      body: JSON.stringify({ recipient_id: recipientDiscordId }),
    });

    if (!dmChannelRes.ok) {
      const errText = await dmChannelRes.text();
      return NextResponse.json(
        { error: `تعذر فتح الخاص مع العضو (${dmChannelRes.status}): ${errText}` },
        { status: 500 }
      );
    }

    const dmChannel = await dmChannelRes.json();
    const dmChannelId = dmChannel?.id;
    if (!dmChannelId) {
      return NextResponse.json(
        { error: "لم يتم الحصول على معرف قناة الخاص" },
        { status: 500 }
      );
    }

    let messagePayload: any;

    if (templateType === "plain") {
      messagePayload = {
        content: rawMessage,
      };
    } else {
      const issuedAt = formatCairoNow();
      const isSevere = /#3|أخير|نهائي/i.test(warningLevel);
      const embedColor = isSevere ? 0xdc2626 : 0xf59e0b;

      const reasonBlock = rawMessage
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `> **${line}**`)
        .join("\n");

      const deductionLine =
        deductedPoints && Number(deductedPoints) > 0
          ? `تم تسجيل تحذير عليك في سيرفر العيلة وخصم **${deductedPoints} نقاط** من رصيدك.`
          : `تم تسجيل هذا التنبيه الإداري في ملفك الرسمي داخل سيرفر العيلة.`;

      const actorDisplay = actorDiscordId
        ? `<@${actorDiscordId}> (\`${actorName}\`)`
        : `**${actorName}**`;

      const descriptionLines = [
        `# ⚠️ تحذير رسمي من قيادة ANARCHY`,
        `### (${warningLevel})`,
        "",
        "━━━━━━━━━━━━━━━━━━━━━━",
        `**👤 العضو:** <@${recipientDiscordId}> (\`${recipientIcName}\`)`,
        `**📌 الإجراء:** ${deductionLine}`,
        "━━━━━━━━━━━━━━━━━━━━━━",
        "",
        `## 📝 السبب:`,
        reasonBlock,
      ];

      messagePayload = {
        content: `⚠️ **إشعار رسمي من قيادة ANARCHY** • <@${recipientDiscordId}>`,
        embeds: [
          {
            description: descriptionLines.join("\n"),
            color: embedColor,
            fields: [
              {
                name: "⏳ تاريخ الانتهاء",
                value: `\`${expiryDate}\``,
                inline: true,
              },
              {
                name: "✍️ بواسطة",
                value: actorDisplay,
                inline: true,
              },
              {
                name: "🕒 وقت الإصدار",
                value: `\`${issuedAt}\``,
                inline: true,
              },
            ],
            ...(recipientAvatarUrl ? { thumbnail: { url: recipientAvatarUrl } } : {}),
            footer: {
              text: `ANARCHY SYNDICATE • ${issuedAt}`,
            },
            timestamp: new Date().toISOString(),
          },
        ],
        allowed_mentions: {
          parse: ["users"],
        },
      };
    }

    const sendRes = await fetch(
      `https://discord.com/api/v10/channels/${dmChannelId}/messages`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(messagePayload),
      }
    );

    if (!sendRes.ok) {
      const errJson = await sendRes.json().catch(() => null);
      if (errJson?.code === 50007) {
        return NextResponse.json(
          {
            error:
              "العضو قافل الرسائل الخاصة (DMs) في إعدادات الديسكورد أو غير مشترك مع البوت في السيرفر.",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          error: `فشل إرسال الرسالة الخاصة (${sendRes.status}): ${
            errJson?.message || "خطأ غير معروف"
          }`,
        },
        { status: 500 }
      );
    }

    const sentMsg = await sendRes.json().catch(() => null);
    return NextResponse.json({
      ok: true,
      messageId: sentMsg?.id || null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ أثناء إرسال الرسالة الخاصة" },
      { status: 500 }
    );
  }
}