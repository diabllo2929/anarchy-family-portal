import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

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
    .replace(/\s*•\s*مسؤول التذاكر\s*/g, "")
    .trim();
}

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

async function getStoredMessageId(sb: any, ticketCode: string): Promise<string> {
  if (!sb || !ticketCode) return "";
  try {
    const { data } = await sb
      .from("family_settings")
      .select("content")
      .eq("key", "ticket_discord_msg_map")
      .maybeSingle();
    if (!data?.content) return "";
    const map = JSON.parse(data.content);
    return String(map?.[ticketCode] || "");
  } catch {
    return "";
  }
}

async function saveStoredMessageId(
  sb: any,
  ticketCode: string,
  messageId: string,
  remove = false
) {
  if (!sb || !ticketCode) return;
  try {
    const { data } = await sb
      .from("family_settings")
      .select("content")
      .eq("key", "ticket_discord_msg_map")
      .maybeSingle();
    let map: Record<string, string> = {};
    if (data?.content) {
      try {
        map = JSON.parse(data.content) || {};
      } catch {}
    }
    if (remove) {
      delete map[ticketCode];
    } else if (messageId) {
      map[ticketCode] = messageId;
    }
    await sb.from("family_settings").upsert(
      {
        key: "ticket_discord_msg_map",
        title: "Ticket Discord Message Map",
        content: JSON.stringify(map),
      },
      { onConflict: "key" }
    );
  } catch {}
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      action = "created",
      ticketId = "",
      discordMessageId = "",
      ticketCode: incomingCode,
      category: bodyCategory,
      priority: bodyPriority,
      subject: bodySubject,
      details: bodyDetails,
      proofUrl: bodyProofUrl,
      memberIcName: bodyMemberIcName,
      memberDiscordId: bodyMemberDiscordId,
      memberDiscordUsername: bodyMemberDiscordUsername,
      memberRank: bodyMemberRank,
      claimedByName: bodyClaimedByName,
      claimedByDiscordId: bodyClaimedByDiscordId,
      decidedByName: bodyDecidedByName,
      previousStatus: bodyPreviousStatus,
      actorName = "",
      actorDiscordId = "",
      decision = "accepted",
      adminReply: bodyAdminReply,
    } = body;

    const sb = getServerSupabase();
    let dbTicket: any = null;

    if (sb && (ticketId || incomingCode)) {
      const query = sb.from("member_tickets").select("*");
      const { data } = ticketId
        ? await query.eq("id", ticketId).maybeSingle()
        : await query.eq("ticket_code", incomingCode).maybeSingle();
      dbTicket = data || null;
    }

    const ticketCode =
      dbTicket?.ticket_code ||
      incomingCode ||
      `TKT-${Math.floor(1000 + Math.random() * 9000)}`;

    const category = dbTicket?.category || bodyCategory || "complaint_report";
    const priority = dbTicket?.priority || bodyPriority || "normal";
    const subject = dbTicket?.subject ?? bodySubject ?? "";
    const details = dbTicket?.details ?? bodyDetails ?? "";
    const proofUrl = dbTicket?.proof_url ?? bodyProofUrl ?? "";
    const memberIcName = dbTicket?.member_ic_name || bodyMemberIcName || "عضو العيلة";
    const memberDiscordId = dbTicket?.member_discord_id || bodyMemberDiscordId || "";
    const memberDiscordUsername =
      dbTicket?.member_discord_username || bodyMemberDiscordUsername || "";
    const memberRank = dbTicket?.member_rank || bodyMemberRank || "Gang";

    if (action === "created" && !String(details || "").trim()) {
      return NextResponse.json(
        { error: "يرجى كتابة تفاصيل التيكت أولاً" },
        { status: 400 }
      );
    }

    const meta = CATEGORY_META[category] || CATEGORY_META.complaint_report;
    const priorityText = PRIORITY_LABELS[priority] || PRIORITY_LABELS.normal;

    const safeMemberName = cleanName(memberIcName) || "عضو العيلة";
    const memberLine = memberDiscordId
      ? `<@${memberDiscordId}> (\`${safeMemberName}\`)`
      : `\`${safeMemberName}\`${memberDiscordUsername ? ` (@${memberDiscordUsername})` : ""}`;

    const rawClaimedName =
      dbTicket?.claimed_by ||
      bodyClaimedByName ||
      (action === "claimed" || action === "decided" ? actorName : "");
    const rawClaimedDiscordId =
      dbTicket?.claimed_by_discord_id ||
      bodyClaimedByDiscordId ||
      (action === "claimed" || action === "decided" ? actorDiscordId : "");

    const safeClaimer = cleanName(rawClaimedName);
    const claimerLine = safeClaimer
      ? rawClaimedDiscordId
        ? `<@${rawClaimedDiscordId}> (\`${safeClaimer}\` • مسؤول التذاكر)`
        : `\`${safeClaimer}\` (مسؤول التذاكر)`
      : "⏳ في انتظار استلام مسؤول التذاكر";

    const safeActor = cleanName(actorName) || "مسؤول التذاكر";
    const actorLine = actorDiscordId
      ? `<@${actorDiscordId}> (\`${safeActor}\`)`
      : `\`${safeActor}\``;

    const finalReply =
      bodyAdminReply !== undefined && String(bodyAdminReply || "").trim() !== ""
        ? String(bodyAdminReply).trim()
        : String(dbTicket?.admin_reply || "").trim();

    let statusBadge = "⏳ قيد المراجعة";
    let embedColor = meta.color;
    let topContent = `🎫 **تيكت جديد** • \`#${ticketCode}\` | ${
      memberDiscordId ? `<@${memberDiscordId}>` : safeMemberName
    }`;
    let footerStage = "قيد المراجعة";

    if (action === "claimed") {
      statusBadge = "🔵 قيد المعالجة (تم الاستلام)";
      embedColor = 0x3b82f6;
      topContent = `✋ **تم استلام التيكت** • \`#${ticketCode}\` | مسؤول التذاكر: ${
        actorDiscordId ? `<@${actorDiscordId}>` : safeActor
      }`;
      footerStage = `تم الاستلام بواسطة ${safeActor}`;
    } else if (action === "decided") {
      const isAccepted = decision === "accepted";
      statusBadge = isAccepted
        ? `✅ مقبولة (بواسطة ${safeActor} • مسؤول التذاكر)`
        : `❌ مرفوضة (بواسطة ${safeActor} • مسؤول التذاكر)`;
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
      `**🛠️ مسؤول التذاكر:** ${claimerLine}`,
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

    const effectiveStatus =
      action === "decided"
        ? decision
        : dbTicket?.status || bodyPreviousStatus || "open";

    if (effectiveStatus === "accepted" || effectiveStatus === "rejected") {
      const isAccepted = effectiveStatus === "accepted";
      const deciderRaw =
        action === "decided"
          ? safeActor
          : cleanName(dbTicket?.decided_by || bodyDecidedByName || safeActor);
      const deciderDisplay =
        action === "decided" ? actorLine : `\`${deciderRaw}\``;

      const decisionDetails = [
        `**القرار:** ${
          isAccepted ? "✅ تمت الموافقة بواسطة" : "❌ تم الرفض بواسطة"
        } ${deciderDisplay}`,
        finalReply ? `**الرد:** ${finalReply.slice(0, 800)}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      fields.push({
        name: "⚖️ قرار ورد الإدارة",
        value: decisionDetails,
        inline: false,
      });
    }

    if (action === "closed") {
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

    let targetMessageId = String(
      dbTicket?.discord_message_id || discordMessageId || ""
    ).trim();

    if (!targetMessageId && action !== "created") {
      targetMessageId = await getStoredMessageId(sb, ticketCode);
    }

    const hasExistingMessage = Boolean(targetMessageId);
    const targetUrl = hasExistingMessage
      ? `${TICKET_CHANNEL_WEBHOOK}/messages/${targetMessageId}`
      : `${TICKET_CHANNEL_WEBHOOK}?wait=true`;

    const res = await fetch(targetUrl, {
      method: hasExistingMessage ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `فشل التحديث في الديسكورد (${res.status}): ${errText}` },
        { status: 500 }
      );
    }

    const discordMsg = await res.json().catch(() => null);
    const resolvedMsgId = discordMsg?.id || targetMessageId || "";

    if (resolvedMsgId) {
      await saveStoredMessageId(sb, ticketCode, resolvedMsgId, action === "closed");
    }

    if (sb && dbTicket?.id && resolvedMsgId && action !== "closed") {
      try {
        await sb
          .from("member_tickets")
          .update({ discord_message_id: resolvedMsgId })
          .eq("id", dbTicket.id);
      } catch {}
    }

    return NextResponse.json({
      ok: true,
      ticketCode,
      categoryLabel: meta.label,
      discordMessageId: resolvedMsgId || null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ في السيرفر" },
      { status: 500 }
    );
  }
}