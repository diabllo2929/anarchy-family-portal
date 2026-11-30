import { NextResponse } from "next/server";

const ANNOUNCE_WEBHOOK =
  "https://discord.com/api/webhooks/1576363869985816586/K0xV7X7x65wQ_l2U8aM52e-dH6-c4l7Z2-0Z5g7v6Y2_2x5S9x6A2_7-8_1_0";

function formatBigHeading(title: string): string {
  const clean = String(title || "إعلان رسمي").trim();
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return "# 📢 إعلان عيلة ANARCHY";
  return lines.map((line, idx) => (idx === 0 ? `# ${line}` : `## ${line}`)).join("\n");
}

function formatStyledBody(rawText: string): string {
  const lines = String(rawText || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[-_=~*]{3,}$/.test(l));

  if (lines.length === 0) return "### التفاصيل قيد النشر...";

  const formatted = lines.map((line, idx) => {
    if (idx === 0) {
      return `### ${line}`;
    }
    if (/^(مطلوب|تنبيه|موعد|تحذير|ملاحظة|هام|deadline)/i.test(line)) {
      return `> ⚠️ **${line}**`;
    }
    return `• **${line}**`;
  });

  return formatted.join("\n\n");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title = "إعلان رسمي للعيلة",
      message = "",
      pingEveryone = false,
      portalUrl = "https://anarchy-family-portal.vercel.app/",
      senderName = "إدارة عيلة ANARCHY",
      senderDiscordId = "",
      senderAvatarUrl = "",
      imageUrl = "",
    } = body;

    if (!String(message || "").trim()) {
      return NextResponse.json(
        { error: "يرجى كتابة نص الإعلان أولاً" },
        { status: 400 }
      );
    }

    const bigTitle = formatBigHeading(title);
    const styledBody = formatStyledBody(message);

    const senderDisplay = senderDiscordId
      ? `<@${senderDiscordId}> (**${String(senderName).trim()}**)`
      : `**${String(senderName || "إدارة عيلة ANARCHY").trim()}**`;

    const embedDescription = [
      bigTitle,
      "",
      styledBody,
      "",
      `🌐 **بوابة العيلة الرسمية:**\n[دخول بوابة ANARCHY](${portalUrl})\n\`${portalUrl}\``,
      "",
      `✍️ **الناشر:** ${senderDisplay}`,
    ].join("\n");

    const payload: any = {
      username: "ANARCHY SYNDICATE",
      ...(senderAvatarUrl ? { avatar_url: senderAvatarUrl } : {}),
      content: pingEveryone ? "@everyone" : undefined,
      embeds: [
        {
          description: embedDescription,
          color: 0xdc2626,
          ...(imageUrl ? { image: { url: imageUrl } } : {}),
          footer: {
            text: `ANARCHY SYNDICATE • OFFICIAL ANNOUNCEMENT • ${String(senderName || "ANARCHY").trim()}`,
          },
          timestamp: new Date().toISOString(),
        },
      ],
      allowed_mentions: {
        parse: pingEveryone ? ["everyone", "users"] : ["users"],
      },
    };

    const res = await fetch(`${ANNOUNCE_WEBHOOK}?wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `فشل إرسال الإعلان للديسكورد (${res.status}): ${errText}` },
        { status: 500 }
      );
    }

    const data = await res.json().catch(() => null);
    return NextResponse.json({
      ok: true,
      messageId: data?.id || null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "حدث خطأ أثناء إرسال الإعلان" },
      { status: 500 }
    );
  }
}