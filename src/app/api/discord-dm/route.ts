import { NextResponse } from "next/server";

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
    const rawMessage = String(body?.message || "");

    if (!recipientDiscordId || !/^\d{16,22}$/.test(recipientDiscordId)) {
      return NextResponse.json(
        { error: "يرجى اختيار عضو صحيح لديه حساب ديسكورد مربوط" },
        { status: 400 }
      );
    }

    if (!rawMessage.trim()) {
      return NextResponse.json(
        { error: "يرجى كتابة نص الرسالة أولاً" },
        { status: 400 }
      );
    }

    const headers = {
      Authorization: `Bot ${botToken}`,
      "Content-Type": "application/json",
    };

    // 1. فتح قناة المحادثة الخاصة (DM Channel) مع العضو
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

    // 2. إرسال الرسالة كما هي بالضبط بدون أي إضافات أو Embed
    const sendRes = await fetch(
      `https://discord.com/api/v10/channels/${dmChannelId}/messages`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          content: rawMessage.trim(),
        }),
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