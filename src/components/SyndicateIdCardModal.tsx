"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IdCard,
  X,
  Shield,
  Sparkles,
  Calendar,
  Clock,
  Copy,
  Check,
  Award,
  AlertTriangle,
  CheckCircle2,
  Trophy,
  Hash,
  ExternalLink,
  User,
} from "lucide-react";
import type { Member } from "../lib/supabase";
import AnarchyAnimatedLogo from "./AnarchyAnimatedLogo";

interface DiscordProfileData {
  bio: string | null;
  bannerUrl: string | null;
  accentColor: string | null;
  discordId: string | null;
  username: string | null;
  globalName: string | null;
  serverNick: string | null;
  joinedServerAt: string | null;
  accountCreatedAt: string | null;
  discordServerRoles: { id: string; name: string; color: string }[];
}

interface SyndicateIdCardModalProps {
  member: Member | null;
  onClose: () => void;
  isOnline: boolean;
  warnsCount: number;
  roles: string[];
  getRoleBadgeMeta: (roleName: string) => {
    order: number;
    symbol: string;
    className: string;
    isLiveDot?: boolean;
  };
}

function formatArabicDate(iso: string | null): string {
  if (!iso) return "غير متوفر";
  try {
    return new Date(iso).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "غير متوفر";
  }
}

export default function SyndicateIdCardModal({
  member,
  onClose,
  isOnline,
  warnsCount,
  roles,
  getRoleBadgeMeta,
}: SyndicateIdCardModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [profile, setProfile] = useState<DiscordProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!member) {
      setProfile(null);
      return;
    }

    let cancelled = false;
    setLoadingProfile(true);
    setProfile(null);

    const rawDiscordId = (member as any).discord_id || null;

    fetch("/api/discord-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        discordId: rawDiscordId,
        username: member.discord_username || null,
        icName: member.ic_name || null,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setProfile(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [member]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 12,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const sortedWebsiteRoles = [...roles].sort(
    (a, b) => getRoleBadgeMeta(a).order - getRoleBadgeMeta(b).order
  );

  const resolvedDiscordId =
    profile?.discordId || (member as any)?.discord_id || null;
  const serialCode = member ? `ANC-${member.id.slice(0, 8).toUpperCase()}` : "";
  const memberBio =
    profile?.bio ||
    ((member as any)?.bio ? String((member as any).bio) : null);

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          dir="rtl"
          className="fixed inset-0 bg-black/88 backdrop-blur-lg z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.9, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 18, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl my-auto"
          >
            {/* الحاوية ثلاثية الأبعاد التفاعلية */}
            <div
              ref={cardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                transform: tilt.active
                  ? `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                  : "perspective(1200px) rotateX(0deg) rotateY(0deg)",
                transition: tilt.active
                  ? "transform 0.09s ease-out"
                  : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="relative rounded-[34px] bg-gradient-to-b from-[#1e070c] via-[#0d0305] to-[#050102] border border-[#f5efe6]/30 shadow-[0_35px_95px_rgba(0,0,0,0.96),0_0_50px_rgba(220,38,38,0.22)] overflow-hidden"
            >
              {/* طبقة الانعكاس الهولوجرامي المتغير مع الماوس */}
              <div
                aria-hidden="true"
                style={{
                  opacity: tilt.active ? 0.85 : 0.28,
                  background: `
                    radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.22), rgba(239, 68, 68, 0.16) 35%, rgba(251, 191, 36, 0.1) 58%, transparent 78%),
                    linear-gradient(${115 + (tilt.gx - 50) * 0.8}deg, transparent 20%, rgba(245, 239, 230, 0.12) 48%, rgba(239, 68, 68, 0.14) 52%, transparent 80%)
                  `,
                }}
                className="pointer-events-none absolute inset-0 z-30 mix-blend-screen transition-opacity duration-300"
              />

              {/* شريط علوي مضيء */}
              <div className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent z-30" />

              {/* البانر العلوي للبطاقة (بانر ديسكورد الحقيقي أو تدرج قرمزي فاخر) */}
              <div className="relative h-32 sm:h-36 w-full overflow-hidden border-b border-white/10">
                {profile?.bannerUrl ? (
                  <img
                    src={profile.bannerUrl}
                    alt="Discord Banner"
                    className="w-full h-full object-cover object-center scale-105"
                  />
                ) : (
                  <div
                    style={
                      profile?.accentColor
                        ? {
                            background: `radial-gradient(circle at 25% 20%, ${profile.accentColor}66, transparent 65%), linear-gradient(135deg, #3b070e 0%, #140407 55%, #070203 100%)`,
                          }
                        : undefined
                    }
                    className="w-full h-full bg-gradient-to-br from-[#3b070e] via-[#160407] to-[#070203]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d0305] via-[#0d0305]/35 to-black/30" />

                {/* شريط الهوية العلوي فوق البانر */}
                <div className="absolute top-3.5 inset-x-4 sm:inset-x-6 flex items-center justify-between z-20">
                  <div className="flex items-center gap-2 bg-black/65 backdrop-blur-md border border-[#f5efe6]/20 rounded-full px-3 py-1">
                    <IdCard className="w-3.5 h-3.5 text-red-400" />
                    <span className="text-[10px] font-black tracking-[0.2em] text-[#f5efe6] uppercase">
                      ANARCHY SYNDICATE • VIP ID
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-full bg-black/70 hover:bg-red-600/80 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* علامة مائية للوجو المتحرك */}
                <div className="absolute bottom-2 left-5 opacity-80 scale-75 origin-bottom-left pointer-events-none">
                  <AnarchyAnimatedLogo size="sm" />
                </div>
              </div>

              {/* محتوى البطاقة الرئيسي */}
              <div className="relative z-20 px-5 sm:px-7 pb-6 -mt-12 space-y-4">
                {/* صف الأفاتار والاسم والحالة */}
                <div className="flex items-end justify-between gap-3">
                  <div className="flex items-end gap-3.5 min-w-0">
                    <div className="relative shrink-0">
                      {member.avatar_url ? (
                        <img
                          src={member.avatar_url}
                          alt={member.ic_name}
                          className="w-22 h-22 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-[#f5efe6]/40 shadow-[0_12px_30px_rgba(0,0,0,0.9)] bg-[#120406]"
                        />
                      ) : (
                        <div className="w-22 h-22 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-red-950 to-black border-2 border-red-500/50 flex items-center justify-center text-3xl font-black text-red-400 shadow-xl">
                          {member.ic_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span
                        title={isOnline ? "متصل الآن في ديسكورد" : "غير متصل"}
                        className={`absolute -bottom-1 -left-1 w-4 h-4 rounded-full border-2 border-[#0d0305] ${
                          isOnline
                            ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]"
                            : "bg-zinc-500"
                        }`}
                      />
                    </div>

                    <div className="pb-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xl sm:text-2xl font-black text-[#f5efe6] truncate">
                          {member.ic_name}
                        </h3>
                        <span
                          className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                            isOnline
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
                              : "bg-zinc-900/90 text-zinc-400 border-white/10"
                          }`}
                        >
                          {isOnline ? "● ACTIVE" : "○ STANDBY"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span
                          dir="ltr"
                          className="text-xs font-bold text-red-300/95 bg-red-950/50 border border-red-500/30 px-2.5 py-0.5 rounded-full"
                        >
                          {member.discord_username
                            ? `@${member.discord_username}`
                            : "Discord غير مربوط"}
                        </span>
                        <span className="text-[11px] font-black text-amber-300/90">
                          • {member.rank_name}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* قسم البايو (Discord Bio) */}
                <div className="rounded-2xl bg-black/65 border border-[#f5efe6]/12 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black tracking-wider text-[#d7c7b0]/75 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-red-400" />
                      <span>نبذة العضو (DISCORD BIO)</span>
                    </span>
                    {loadingProfile && (
                      <span className="text-[10px] text-red-400 animate-pulse font-bold">
                        جاري المزامنة...
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#f5efe6]/90 leading-relaxed whitespace-pre-line">
                    {memberBio
                      ? memberBio
                      : loadingProfile
                      ? "يتم جلب بيانات البروفايل من ديسكورد..."
                      : `عضو رسمي في منظمة ANARCHY SYNDICATE برتبة ${member.rank_name}.`}
                  </p>
                </div>

                {/* كل رولات الموقع */}
                <div className="rounded-2xl bg-black/60 border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-[#d7c7b0]/80 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-red-400" />
                      <span>رولات الموقع والصلاحيات ({sortedWebsiteRoles.length})</span>
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400/70" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sortedWebsiteRoles.map((rl) => {
                      const meta = getRoleBadgeMeta(rl);
                      return (
                        <span
                          key={rl}
                          className={`inline-flex items-center gap-1 text-[11px] font-black tracking-wide px-2.5 py-1 rounded-lg ${meta.className}`}
                        >
                          <span className="text-[10px] leading-none">{meta.symbol}</span>
                          <span>{rl}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* رولات سيرفر ديسكورد الحقيقية (إن وجدت) */}
                {profile?.discordServerRoles && profile.discordServerRoles.length > 0 && (
                  <div className="rounded-2xl bg-black/55 border border-white/10 p-3.5 space-y-2">
                    <span className="text-[10px] font-black text-[#d7c7b0]/80 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-indigo-400" />
                      <span>رولات سيرفر ديسكورد ({profile.discordServerRoles.length})</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.discordServerRoles.map((dr) => (
                        <span
                          key={dr.id}
                          style={{
                            borderColor: `${dr.color}55`,
                            color: dr.color,
                            backgroundColor: `${dr.color}14`,
                          }}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border"
                        >
                          <span
                            style={{ backgroundColor: dr.color }}
                            className="w-1.5 h-1.5 rounded-full"
                          />
                          <span>{dr.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* شبكة الإحصائيات */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded-2xl bg-gradient-to-b from-white/[0.06] to-black/75 border border-[#f5efe6]/15">
                    <Trophy className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                    <span className="text-lg font-black text-[#f5efe6] block leading-none">
                      {member.points}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-bold mt-1 block">
                      النقاط (PTS)
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-gradient-to-b from-white/[0.06] to-black/75 border border-[#f5efe6]/15">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                    <span className="text-lg font-black text-emerald-400 block leading-none">
                      {member.tasks_completed_count || 0}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-bold mt-1 block">
                      التاسكات المكتملة
                    </span>
                  </div>

                  <div className="p-3 rounded-2xl bg-gradient-to-b from-white/[0.06] to-black/75 border border-[#f5efe6]/15">
                    <AlertTriangle className="w-4 h-4 text-red-400 mx-auto mb-1" />
                    <span className="text-lg font-black text-amber-300 block leading-none">
                      {warnsCount}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-bold mt-1 block">
                      التحذيرات النشطة
                    </span>
                  </div>
                </div>

                {/* التواريخ وأكواد التعريف ونسخ البيانات */}
                <div className="rounded-2xl bg-black/70 border border-white/10 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div className="flex items-center justify-between bg-white/[0.03] rounded-xl px-3 py-2">
                    <span className="text-zinc-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-red-400" />
                      <span>دخول السيرفر:</span>
                    </span>
                    <span className="font-bold text-[#f5efe6]">
                      {formatArabicDate(profile?.joinedServerAt || null)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white/[0.03] rounded-xl px-3 py-2">
                    <span className="text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-red-400" />
                      <span>إنشاء الحساب:</span>
                    </span>
                    <span className="font-bold text-[#f5efe6]">
                      {formatArabicDate(profile?.accountCreatedAt || null)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy("serial", serialCode)}
                    className="flex items-center justify-between bg-white/[0.03] hover:bg-white/[0.08] rounded-xl px-3 py-2 transition-colors cursor-pointer"
                  >
                    <span className="text-zinc-400 flex items-center gap-1.5">
                      <Hash className="w-3.5 h-3.5 text-red-400" />
                      <span>Serial:</span>
                    </span>
                    <span dir="ltr" className="font-mono font-bold text-red-300 flex items-center gap-1.5">
                      <span>{serialCode}</span>
                      {copiedKey === "serial" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3 text-zinc-400" />
                      )}
                    </span>
                  </button>

                  {resolvedDiscordId ? (
                    <button
                      type="button"
                      onClick={() => handleCopy("did", resolvedDiscordId)}
                      className="flex items-center justify-between bg-white/[0.03] hover:bg-white/[0.08] rounded-xl px-3 py-2 transition-colors cursor-pointer"
                    >
                      <span className="text-zinc-400 flex items-center gap-1.5">
                        <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                        <span>Discord ID:</span>
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-white flex items-center gap-1.5">
                        <span className="truncate max-w-[110px]">{resolvedDiscordId}</span>
                        {copiedKey === "did" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-zinc-400" />
                        )}
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-white/[0.03] rounded-xl px-3 py-2">
                      <span className="text-zinc-400">Discord ID:</span>
                      <span className="text-zinc-500 font-bold">غير متوفر</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}