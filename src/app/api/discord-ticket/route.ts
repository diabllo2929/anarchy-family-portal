import { NextResponse } from "next/server";

const TICKET_CHANNEL_WEBHOOK =
  "https://discord.com/api/webhooks/1576291226162962472/RtxYBalTyJ-hFaMeDUDbrHHTQP9qAdO6sDy-qeWBtwGvv7wDv8M-VVTcQGqYGyaDJVbm";

const CATEGORY_META: Record<
  string,
  { label: string; emoji: string; color: number; tag: string }
> = {
  complaint_report: {
    label: "شكوى أو بلاغ داخلي",
    emoji: "⚠️",
    color: 0xdc2626,
    tag: "INTERNAL REPORT",
  },
  leave_excuse: {
    label: "طلب إجازة",
    emoji: "🛡️",
    color: 0x06b6d4,
    tag: "LEAVE REQUEST",
  },
  tech_support: {
    label: "مشكلة تقنية في الموقع أو الديسكورد",
    emoji: "🛠️",
    color: 0xa855f7,
    tag: "TECH & DISCORD",
  },
  general_inquiry: {
    label: "استفسار أو اقتراح لتطوير الموقع",
    emoji: "💡",
    color: 0x10b981,
    tag: "SUGGESTION & INQUIRY",
  },
};

const PRIORITY_LABELS: Record<string, string> = {
  normal: "🟢 عادي",
  urgent: "🟠 عاجل",
  critical: "🔴 طارئ جداً",
};

function cleanName(raw: string): string {
  return String(raw || "")
    .replace(/\s*\(@[^)]+\)\s*/g, "")
    .trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      action = "created",
      discordMessageId = "",
      ticketCode: incomingCode,
      category = "complaint_report",
      priority = "normal",
      subject = "",
      details = "",
      proofUrl = "",
      memberIcName = "عضو غير معروف",
      memberDiscordId = "",
      memberDiscordUsername = "",
      memberRank = "Gang",
      claimedByName = "",
      claimedByDiscordId = "",
      actorName = "",
      actorDiscordId = "",
      decision = "accepted",
      adminReply = "",
    } = body;

    if (action === "created" && !String(details || "").trim()) {
      return NextResponse.json(
        { error: "يرجى كتابة تفاصيل التيكت أولاً" },
        { status: 400 }
      );
    }

    const meta = CATEGORY_META[category] || CATEGORY_META.complaint_report;
    const priorityText = PRIORITY_LABELS[priority] || PRIORITY_LABELS.normal;
    const ticketCode =
      incomingCode || `TKT-${Math.floor(1000 + Math.random() * 9000)}`;

    const safeMemberName = cleanName(memberIcName) || "عضو العيلة";
    const memberLine = memberDiscordId
      ? `<@${memberDiscordId}> (\`${safeMemberName}\`)`
      : `\`${safeMemberName}\`${memberDiscordUsername ? ` (@${memberDiscordUsername})` : ""}`;

    const safeClaimer = cleanName(claimedByName || actorName);
    const claimerLine =
      claimedByName || action === "claimed"
        ? claimedByDiscordId || (action === "claimed" && actorDiscordId)
          ? `<@${claimedByDiscordId || actorDiscordId}> (\`${safeClaimer || "مسؤول التذاكر"}\`)`
          : `\`${safeClaimer || "مسؤول التذاكر"}\``
        : "⏳ في انتظار استلام مسؤول التذاكر";

    const safeActor = cleanName(actorName);
    const actorLine = actorDiscordId
      ? `<@${actorDiscordId}> (\`${safeActor || "مسؤول التذاكر"}\`)`
      : `\`${safeActor || "مسؤول التذاكر"}\``;

    let statusBadge = "⏳ قيد المراجعة";
    let embedColor = meta.color;
    let topContent = `🎫 **تيكت جديد** • \`#${ticketCode}\` | ${
      memberDiscordId ? `<@${memberDiscordId}>` : safeMemberName
    }`;
    let footerStage = "قيد المراجعة";

    if (action === "claimed") {
      statusBadge = "🔵 قيد المعالجة (تم الاستلام)";
      embedColor = 0x3b82f6;
      topContent = `✋ **تم استلام التيكت** • \`#${ticketCode}\` | المستلم: ${
        actorDiscordId ? `<@${actorDiscordId}>` : safeActor
      }`;
      footerStage = `تم الاستلام بواسطة ${safeActor}`;
    } else if (action === "decided") {
      const isAccepted = decision === "accepted";
      statusBadge = isAccepted
        ? `✅ مقبولة (بواسطة ${safeActor})`
        : `❌ مرفوضة (بواسطة ${safeActor})`;
      embedColor = isAccepted ? 0x10b981 : 0xef4444;
      topContent = `${isAccepted ? "✅" : "❌"} **${
        isAccepted ? "تمت الموافقة على التيكت" : "تم رفض التيكت"
      }** • \`#${ticketCode}\` | ${
        memberDiscordId ? `<@${memberDiscordId}>` : safeMemberName
      }`;
      footerStage = isAccepted
        ? `مقبولة بواسطة ${safeActor}`
        : `مرفوضة بواسطة ${safeActor}`;
    } else if (action === "closed") {
      statusBadge = `🔒 مغلق (تم الحل بواسطة ${safeActor})`;
      embedColor = 0x475569;
      topContent = `🔒 **تم إغلاق التيكت** • \`#${ticketCode}\` | بواسطة ${
        actorDiscordId ? `<@${actorDiscordId}>` : safeActor
      }`;
      footerStage = `مغلق بواسطة ${safeActor}`;
    }

    const descriptionLines = [
      "━━━━━━━━━━━━━━━━━━━━━━",
      `**📊 الحالة:** ${statusBadge}`,
      `**🛠️ المستلم:** ${claimerLine}`,
      "━━━━━━━━━━━━━━━━━━━━━━",
      `**👤 مقدم التيكت:** ${memberLine}`,
      `**🎖️ الرتبة:** \`${String(memberRank || "Gang")}\``,
      `**📂 القسم:** ${meta.emoji} ${meta.label}`,
      `**⚡ الأهمية:** ${priorityText}`,
    ];

    const fields: { name: string; value: string; inline: boolean }[] = [];

    if (String(subject || "").trim()) {
      fields.push({
        name: "📌 عنوان الموضوع",
        value: String(subject).trim(),
        inline: false,
      });
    }

    if (String(details || "").trim()) {
      const quotedDetails = String(details)
        .trim()
        .slice(0, 950)
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n");
      fields.push({
        name: "📝 تفاصيل التيكت",
        value: quotedDetails,
        inline: false,
      });
    }

    if (String(proofUrl || "").trim()) {
      fields.push({
        name: "🔗 الرابط / الدليل المرفق",
        value: String(proofUrl).trim(),
        inline: false,
      });
    }

    if (action === "decided") {
      const isAccepted = decision === "accepted";
      const decisionDetails = [
        `**القرار:** ${
          isAccepted ? "✅ تمت الموافقة بواسطة" : "❌ تم الرفض بواسطة"
        } ${actorLine}`,
        String(adminReply || "").trim()
          ? `**الرد:** ${String(adminReply).trim().slice(0, 800)}`
          : null,
      ]
        .filter(Boolean)
        .join("\n");

      fields.push({
        name: "⚖️ قرار ورد الإدارة",
        value: decisionDetails,
        inline: false,
      });
    } else if (action === "closed") {
      fields.push({
        name: "🔒 حالة الإغلاق",
        value: `تم حل المشكلة وإغلاق التيكت وحذفه من البوابة بواسطة ${actorLine}.`,
        inline: false,
      });
    }

    const payload = {
      username: "ANARCHY TICKET SYSTEM",
      content: topContent,
      embeds: [
        {
          title: `🎫 تيكت #${ticketCode} • ${meta.label}`,
          description: descriptionLines.join("\n"),
          color: embedColor,
          fields,
          footer: {
            text: `ANARCHY SYNDICATE • #${ticketCode} • ${footerStage}`,
          },
          timestamp: new Date().toISOString(),
        },
      ],
      allowed_mentions: {
        parse: ["users"],
      },
    };

    const hasExistingMessage = Boolean(String(discordMessageId || "").trim());
    const targetUrl = hasExistingMessage
      ? `${TICKET_CHANNEL_WEBHOOK}/messages/${String(discordMessageId).trim()}`
      : `${TICKET_CHANNEL_WEBHOOK}?wait=true`;

    let res = await fetch(targetUrl, {
      method: hasExistingMessage ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // لو المسدج الأصلي اتمسح يدوياً من الديسكورد، ابعت مسدج محدث بديل عشان العملية متقفش
    if (!res.ok && hasExistingMessage && res.status === 404) {
      res = await fetch(`${TICKET_CHANNEL_WEBHOOK}?wait=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `فشل التحديث في الديسكورد (${res.status}): ${errText}` },
        { status: 500 }
      );
    }

    const discordMsg = await res.json().catch(() => null);

    return NextResponse.json({
      ok: true,
      ticketCode,
      categoryLabel: meta.label,
      discordMessageId: discordMsg?.id || discordMessageId || null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ في السيرفر" },
      { status: 500 }
    );
  }
}