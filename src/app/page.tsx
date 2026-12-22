"use client";
import { LiquidCopyButton, HoldToDeleteButton, LiquidSpringToggle } from "@/components/LiquidUI";

import { useEffect, useState, useCallback, MouseEvent, useMemo, useRef } from "react";
import {
  createClient,
  Member,
  MemberWarn,
  FamilySetting,
  WeeklyTask,
  TaskSubmission,
  WeaponLog,
  GalleryPhoto,
  Application,
} from "../lib/supabase";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Users,
  Trophy,
  CheckSquare,
  Image as ImageIcon,
  UserPlus,
  Settings,
  LogOut,
  Crown,
  Trash2,
  CheckCircle2,
  XCircle,
  Crosshair,
  ArrowUpRight,
  ArrowDownLeft,
  Flame,
  Shield,
  Tv,
  BookOpen,
  Scale,
  AlertTriangle,
  Upload,
  Plus,
  Minus,
  Loader2,
  UserCheck,
  Scissors,
  ChevronLeft,
  ChevronDown,
  Menu,
  ImagePlus,
  Sparkles,
  FileText,
  Pencil,
  Check,
  X,
  MessageSquareWarning,
  Copy,
  ExternalLink,
  Megaphone,
  IdCard,
  Vault,
  Video,
  Search,
  Play,
  Package,
  Lock,
  ShoppingBag,
  Ticket,
  Send,
} from "lucide-react";
import AnarchyAnimatedLogo from "../components/AnarchyAnimatedLogo";
import AnimatedStatCounter from "../components/AnimatedStatCounter";
import SyndicateIdCardModal from "../components/SyndicateIdCardModal";

/* =========================================================================
   إعدادات الزرار العايم (بيانات سيرفر العيلة وحساب الدعم)
   ========================================================================= */
const FAMILY_DISCORD_INVITE = "https://discord.gg/WdwJRJFJF7";
const SUPPORT_DISCORD_TAG = "ysaid";
const SUPPORT_DISCORD_USER_ID = "1190354045387428000";

type TabType =
  | "home"
  | "roster"
  | "gallery"
  | "streamers"
  | "about"
  | "rules"
  | "apply"
  | "leaderboard"
  | "tasks"
  | "shop"
  | "tickets"
  | "vault"
  | "weapons"
  | "attendance"
  | "admin";

type AdminSubTab =
  | "members"
  | "apps"
  | "armory"
  | "vault"
  | "tasks"
  | "shop"
  | "tickets"
  | "announce"
  | "content";

interface VaultItem {
  id: string;
  item_name: string;
  category: "weapon" | "resource" | "ammo_armor" | "other";
  quantity: number;
  notes?: string | null;
  image_url?: string | null;
  updated_by?: string | null;
  updated_at?: string;
}

/* قائمة التشانلز المتاحة لإرسال الـ Announcement */
const ANNOUNCEMENT_CHANNELS = [
  {
    id: "gang_ann",
    label: "Gang Announcement",
    badge: "Gang Ann",
  },
  {
    id: "server_ann",
    label: "Announcement كل السيرفر",
    badge: "Server Ann",
  },
  {
    id: "family_chat",
    label: "شات العيلة",
    badge: "شات العيلة",
  },
  {
    id: "admin_chat",
    label: "شات الأدمن",
    badge: "شات الأدمن",
  },
  {
    id: "task_system",
    label: "التاسك سيستم",
    badge: "التاسك سيستم",
  },
];

/* القائمة الرسمية لرولات العيلة (يدعم تعدد الرولات لنفس العضو) */
const AVAILABLE_ROLES: { label: string; order: number; isAdminRole?: boolean }[] = [
  { label: "Boss", order: 1, isAdminRole: true },
  { label: "Co-Boss", order: 2, isAdminRole: true },
  { label: "Dev", order: 3, isAdminRole: true },
  { label: "Leader", order: 4 },
  { label: "Manager", order: 5 },
  { label: "Gang", order: 6 },
  { label: "Attendance Manager", order: 6 },
  { label: "Streamer", order: 7 },
  { label: "زائر", order: 99 },
];

/* إعدادات مؤشر نشاط وحالة العيلة (Syndicate Heat / Alert Level) */
type AlertModeType = "farm" | "alert" | "war";

const ALERT_MODES: Record<
  AlertModeType,
  {
    label: string;
    en: string;
    badgeBg: string;
    borderColor: string;
    glowClass: string;
    dotColor: string;
    defaultMsg: string;
  }
> = {
  farm: {
    label: "وضع التجميع والهدوء",
    en: "FARM & BUSINESS",
    badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-400/50",
    borderColor: "border-emerald-500/40",
    glowClass: "shadow-[0_0_30px_rgba(16,185,129,0.2)]",
    dotColor: "bg-emerald-400",
    defaultMsg: "الوضع مستقر — التركيز على التجميع وتأمين الخزنة.",
  },
  alert: {
    label: "وضع التأهب القصوى",
    en: "HIGH ALERT",
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-400/50",
    borderColor: "border-amber-500/45",
    glowClass: "shadow-[0_0_35px_rgba(245,158,11,0.28)]",
    dotColor: "bg-amber-400",
    defaultMsg: "جميع الأعضاء في حالة استعداد تام والتواجد في الراديو والديسكورد.",
  },
  war: {
    label: "وضع الحرب والاشتباك",
    en: "WAR MODE ACTIVE",
    badgeBg: "bg-red-600/30 text-red-200 border-red-500/70",
    borderColor: "border-red-500/70",
    glowClass: "shadow-[0_0_45px_rgba(239,68,68,0.5)]",
    dotColor: "bg-red-500",
    defaultMsg: "حالة حرب معلنة — التجهيز الكامل بالأسلحة والدروع والتجمع الفوري!",
  },
};

/* القوالب الجاهزة للإعلانات (Announcements) */
const ANNOUNCEMENT_TEMPLATES = [
  {
    name: "إعلان اجتماع مهم",
    title: "إعلان اجتماع مهم",
    mention: "@everyone",
    message:
      "يا شباب، في اجتماع مهم النهارده الساعة 10 مساءً. الاجتماع ده مهم جدًا، وهنناقش فيه أمور تخص العيلة ومستقبلها والفترة الجاية، فمطلوب من الكل الالتزام بالحضور.\nمحدش يتأخر عن الميعاد، ونتمنى من الجميع يكونوا موجودين.\nإن شاء الله اللي جاي أحسن، ونبدأ مرحلة جديدة أقوى من الأول.\n\nالكل يكون موجود في المعاد، مستنيينكم يا شباب!",
    location: "VC 1",
    time: "النهارده الساعة 10 مساءً",
  },
  {
    name: "تجمع فايت / حرب",
    title: "تجمع عاجل — حالة تأهب",
    mention: "@everyone",
    message:
      "يا رجالة مطلوب تواجد الجميع فوراً بكامل التجهيز (أسلحة + دروع + هيل) في الراديو والرومات الصوتية.\nالالتزام بالتعليمات وعدم التحرك الفردي نهائياً.",
    location: "راديو العيلة + VC 1",
    time: "الآن فوراً",
  },
  {
    name: "قالب فارغ",
    title: "",
    mention: "@everyone",
    message: "",
    location: "",
    time: "",
  },
];

/* استخراج صورة مصغرة تلقائياً من روابط YouTube إن وجدت */
function extractVideoThumbnail(url?: string | null): string | null {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  }
  return null;
}

/* شكل كلمة ANARCHY FAMILY المتحرك حرف بحرف مع نقط دم طبيعية عند الوقوف على الحرف */
function AnarchyHeroTitle() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [droplets, setDroplets] = useState<
    { id: number; letterIdx: number; offsetX: number; duration: number }[]
  >([]);
  const [ripples, setRipples] = useState<
    { id: number; letterIdx: number; offsetX: number }[]
  >([]);

  const nextIdRef = useRef(1);
  const lastHoverDropRef = useRef<number[]>([0, 0, 0, 0, 0, 0, 0]);

  const mainWord = "ANARCHY".split("");
  const subWord = "FAMILY".split("");

  const spawnMicroDrop = (letterIdx: number) => {
    const tipOffsets: Record<number, number[]> = {
      0: [-15, 15], // A
      1: [-14, 14], // N
      2: [-15, 15], // A
      3: [-13, 14], // R
      4: [-2, 6],   // C
      5: [-14, 14], // H
      6: [0],       // Y
    };
    const choices = tipOffsets[letterIdx] || [0];
    const offsetX = choices[Math.floor(Math.random() * choices.length)];
    const id = nextIdRef.current++;
    const duration = 1350 + Math.floor(Math.random() * 300);

    setDroplets((prev) => [...prev.slice(-4), { id, letterIdx, offsetX, duration }]);

    setTimeout(() => {
      const rippleId = nextIdRef.current++;
      setRipples((prev) => [...prev.slice(-4), { id: rippleId, letterIdx, offsetX }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== rippleId));
      }, 480);
    }, Math.round(duration * 0.85));

    setTimeout(() => {
      setDroplets((prev) => prev.filter((d) => d.id !== id));
    }, duration + 60);
  };

  // تنقيط عشوائي هادئ ومستمر من الحروف السبعة
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let active = true;
    let lastIdx = -1;

    const tick = () => {
      const delay = 520 + Math.random() * 580;
      timer = setTimeout(() => {
        if (!active) return;
        let idx = Math.floor(Math.random() * 7);
        if (idx === lastIdx) idx = (idx + 2) % 7;
        lastIdx = idx;
        spawnMicroDrop(idx);
        tick();
      }, delay);
    };

    tick();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const handleLetterEnter = (index: number) => {
    setHoveredIndex(index);
    const now = Date.now();
    if (now - (lastHoverDropRef.current[index] || 0) > 850) {
      lastHoverDropRef.current[index] = now;
      spawnMicroDrop(index);
    }
  };

  return (
    <div
      dir="ltr"
      className="relative flex flex-col items-center justify-center select-none py-6 group mb-5 overflow-visible"
    >
      <style>{`
        @keyframes ancSilkDrop {
          0% {
            opacity: 0;
            transform: translate(-50%, 0px) scale(0.4, 0.4);
          }
          22% {
            opacity: 0.95;
            transform: translate(-50%, 4px) scale(1, 1);
          }
          84% {
            opacity: 0.92;
            transform: translate(-50%, 54px) scale(0.85, 1.35);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, 62px) scale(1.6, 0.25);
          }
        }
        @keyframes ancSilkRipple {
          0% {
            opacity: 0.85;
            transform: translate(-50%, 0px) scaleX(0.35);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, 0px) scaleX(1.9);
          }
        }
      `}</style>

      {/* هالة خلفية سينمائية تتبع حالة التفاعل */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className={`h-32 w-96 rounded-full blur-3xl transition-all duration-500 ${
            hoveredIndex !== null
              ? "bg-red-600/32 scale-115"
              : "bg-[#f3dfc1]/[0.11] group-hover:bg-red-700/18"
          }`}
        />
      </div>

      {/* حروف ANARCHY مع حركة Spring انسيابية + تحوّل لوني ناعم + نقط دم دقيقة */}
      <h1
        onMouseLeave={() => setHoveredIndex(null)}
        className="relative z-10 flex items-center justify-center gap-2 sm:gap-4 text-5xl sm:text-7xl md:text-8xl font-black tracking-tight"
      >
        {mainWord.map((char, index) => {
          const isHovered = hoveredIndex === index;
          const dist = hoveredIndex !== null ? Math.abs(index - hoveredIndex) : 99;
          const isNeighbor1 = dist === 1;
          const isNeighbor2 = dist === 2;

          const targetY = isHovered ? -15 : isNeighbor1 ? -6.5 : isNeighbor2 ? -2 : 0;
          const targetScale = isHovered ? 1.15 : isNeighbor1 ? 1.06 : isNeighbor2 ? 1.02 : 1;
          const targetRotate = isHovered
            ? index % 2 === 0
              ? -2.2
              : 2.2
            : isNeighbor1 && hoveredIndex !== null
            ? index < hoveredIndex
              ? -1.2
              : 1.2
            : 0;

          const crimsonOverlayOpacity = isHovered
            ? 1
            : isNeighbor1
            ? 0.42
            : isNeighbor2
            ? 0.14
            : 0;

          const letterDrops = droplets.filter((d) => d.letterIdx === index);
          const letterRipples = ripples.filter((r) => r.letterIdx === index);

          return (
            <motion.span
              key={index}
              onMouseEnter={() => handleLetterEnter(index)}
              animate={{
                y: targetY,
                scale: targetScale,
                rotateZ: targetRotate,
              }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 20,
                mass: 0.72,
              }}
              className="relative inline-flex flex-col items-center cursor-pointer will-change-transform"
            >
              {/* الطبقة الأساسية: اللون الكريمي الملكي */}
              <span className="anarchy-cream-letter relative inline-block">
                {char}
              </span>

              {/* الطبقة العلوية المتدرجة بالشفافية: تحوّل لوني ناعم كالحرير بدون أي تقطيع */}
              <span
                aria-hidden="true"
                style={{
                  opacity: crimsonOverlayOpacity,
                  backgroundImage:
                    "linear-gradient(180deg, #fff5f5 0%, #ff4d4d 48%, #b91c1c 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  color: "transparent",
                  filter: isHovered
                    ? "drop-shadow(0 0 20px rgba(239, 68, 68, 0.85))"
                    : "none",
                }}
                className="pointer-events-none absolute inset-0 inline-block transition-opacity duration-250 ease-out"
              >
                {char}
              </span>

              {/* ومضة سيف مائلة خاطفة لحظة لمس الحرف */}
              {isHovered && (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, scaleX: 0.2, rotate: -24 }}
                  animate={{ opacity: [0, 0.95, 0], scaleX: [0.2, 1.2, 0.7], rotate: -24 }}
                  transition={{ duration: 0.42, ease: "easeOut" }}
                  className="pointer-events-none absolute top-1/2 -inset-x-2 h-[2px] bg-gradient-to-r from-transparent via-[#fff7e8] to-transparent shadow-[0_0_12px_rgba(239,68,68,1)]"
                />
              )}

              {/* شريط الضوء السفلي المتزحلق بنعومة من حرف لآخر */}
              {isHovered && (
                <motion.span
                  layoutId="heroActiveLetterBeam"
                  transition={{ type: "spring", stiffness: 460, damping: 30 }}
                  className="pointer-events-none absolute -bottom-2 inset-x-1 h-[3px] rounded-full bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_14px_rgba(239,68,68,0.95)]"
                />
              )}

              {/* نقط الدم الدقيقة والشيك المتساقطة من طرف الحرف */}
              {letterDrops.map((drop) => (
                <span
                  key={drop.id}
                  style={{
                    left: `calc(50% + ${drop.offsetX}px)`,
                    borderRadius: "50% 50% 50% 50% / 68% 68% 32% 32%",
                    background:
                      "radial-gradient(circle at 35% 65%, #ff5c6c 0%, #dc2626 52%, #5c060c 100%)",
                    boxShadow:
                      "0 2px 6px rgba(0,0,0,0.85), 0 0 8px rgba(239,68,68,0.55)",
                    animation: `ancSilkDrop ${drop.duration}ms cubic-bezier(0.36, 0, 0.66, 0.45) forwards`,
                  }}
                  className="pointer-events-none absolute bottom-1 z-20 w-[4.5px] h-[9px]"
                >
                  <span className="block w-[1.5px] h-[2.5px] rounded-full bg-white/85 mt-[4.5px] ml-[1px]" />
                </span>
              ))}

              {/* موجة ارتطام ضوئية ناعمة على خط FAMILY */}
              {letterRipples.map((rp) => (
                <span
                  key={rp.id}
                  style={{
                    left: `calc(50% + ${rp.offsetX}px)`,
                    animation: "ancSilkRipple 460ms ease-out forwards",
                  }}
                  className="pointer-events-none absolute -bottom-[54px] z-20 w-3.5 h-[2px] rounded-full bg-red-500/85 shadow-[0_0_8px_rgba(239,68,68,0.9)]"
                />
              ))}
            </motion.span>
          );
        })}
      </h1>

      {/* شريط FAMILY */}
      <div className="relative z-10 mt-4 flex items-center gap-4">
        <span className="h-[1.5px] w-14 sm:w-24 bg-gradient-to-l from-red-500/80 via-[#f3dfc1]/65 to-transparent" />
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm md:text-base font-bold uppercase text-[#f3dfc1]">
          {subWord.map((char, idx) => (
            <span
              key={idx}
              className="inline-block cursor-default tracking-[0.25em] hover:text-red-400 hover:scale-120 transition-all duration-150"
            >
              {char}
            </span>
          ))}
        </div>
        <span className="h-[1.5px] w-14 sm:w-24 bg-gradient-to-r from-red-500/80 via-[#f3dfc1]/65 to-transparent" />
      </div>

      <p className="relative z-10 mt-2.5 text-[11px] sm:text-xs font-medium text-[#dab888]/90 tracking-[0.16em]">
        عائلة الأناركي • منظمة الظل
      </p>
    </div>
  );
}
function SpotlightCard({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpot({
      x: px * 100,
      y: py * 100,
      rx: (0.5 - py) * 5.5,
      ry: (px - 0.5) * 5.5,
      active: true,
    });
    props.onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setSpot((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
    props.onMouseLeave?.(e);
  };

  return (
    <div
      {...props}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...props.style,
        transform: spot.active
          ? `perspective(900px) rotateX(${spot.rx}deg) rotateY(${spot.ry}deg) translateY(-2px)`
          : "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: spot.active
          ? "transform 0.12s ease-out"
          : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(239, 68, 68, 0.18), rgba(245, 239, 230, 0.06) 45%, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
export default function AnarchyPortal() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const [liveDiscordPerms, setLiveDiscordPerms] = useState<{ isDev: boolean; isGang: boolean }>({ isDev: false, isGang: false });

  const [members, setMembers] = useState<Member[]>([]);

  const getRoleOrderFromRoles = (roles: string[], fallbackOrder = 99): number => {
    if (!Array.isArray(roles) || roles.length === 0) return fallbackOrder;
    let best = 99;
    for (const r of roles) {
      const found = AVAILABLE_ROLES.find(
        (ar) => ar.label.toLowerCase() === String(r).toLowerCase()
      );
      if (found && found.order < best) best = found.order;
    }
    return best < 99 ? best : fallbackOrder;
  };

  const ensureMemberInDb = async (member: Member): Promise<Member | null> => {
    if (!member) return null;
    if (!String(member.id).startsWith("discord-")) {
      return member;
    }
    const dId = member.discord_id || String(member.id).replace(/^discord-/, "");
    if (dId) {
      const { data: existingByDiscord } = await supabase
        .from("members")
        .select("*")
        .eq("discord_id", dId)
        .maybeSingle();
      if (existingByDiscord) {
        const realExisting = existingByDiscord as Member;
        setMembers((prev: Member[]) =>
          prev.map((m) => (m.id === member.id ? realExisting : m))
        );
        return realExisting;
      }
    }

    const roles = getMemberRoles(member);
    const computedOrder = getRoleOrderFromRoles(roles, Number(member.rank_order || 6));
    const highestRole =
      AVAILABLE_ROLES.find((r) => r.order === computedOrder)?.label ||
      roles[0] ||
      "Gang";
    const safeEmail = (
      member.email || `${dId || Date.now()}@anarchy.discord`
    ).toLowerCase();

    const { data: created, error } = await supabase
      .from("members")
      .upsert(
        {
          email: safeEmail,
          ic_name: member.ic_name || member.discord_username || "Anarchy Member",
          discord_username: member.discord_username || null,
          discord_id: dId || null,
          avatar_url: member.avatar_url || null,
          rank_name: highestRole,
          rank_order: computedOrder,
          roles_list: roles,
          role:
            roles.includes("Dev") || roles.includes("Boss")
              ? "super_admin"
              : ["Co-Boss", "Leader", "Manager"].some((r) => roles.includes(r))
              ? "admin"
              : "member",
          points: Number(member.points || 0),
          tasks_completed_count: Number(member.tasks_completed_count || 0),
        },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (error || !created) {
      pushTacticalToast("تعذر حفظ العضو في قاعدة البيانات: " + (error?.message || "خطأ غير معروف"));
      return null;
    }

    const realMember = created as Member;
    setMembers((prev: Member[]) =>
      prev.map((m) => (m.id === member.id ? realMember : m))
    );
    return realMember;
  };

  const applyLiveDiscordMembers = async (dbList: any[]) => {
    const cleanDb = (Array.isArray(dbList) ? dbList : []).filter(
      (m: any) => !(m.email && String(m.email).toLowerCase().endsWith("@gmail.com") && !m.discord_id)
    );
    let liveList: any[] = [];
    try {
      const res = await fetch("/api/discord-gang-members", { cache: "no-store" });
      if (res.ok) {
        const payload = await res.json();
        if (Array.isArray(payload.members)) liveList = payload.members;
      }
    } catch {}

    setMembers((prevMembers: Member[]) => {
      const merged: any[] = [];
      const usedDbIds = new Set<any>();

      for (const dm of liveList) {
        const match = cleanDb.find(
          (m: any) =>
            (dm.discord_id && m.discord_id === dm.discord_id) ||
            (dm.discord_username &&
              m.discord_username &&
              String(m.discord_username).toLowerCase() === String(dm.discord_username).toLowerCase())
        );
        if (match) {
          usedDbIds.add(match.id);
          const existingRoles = Array.isArray(match.roles_list)
            ? match.roles_list.filter((r: string) => r !== "Dev" && r !== "Gang" && r !== "زائر")
            : [];
          const finalRoles = [
            ...(dm.isDev ? ["Dev"] : []),
            ...(dm.isGang && !dm.isDev ? ["Gang"] : []),
            ...existingRoles,
          ];
          merged.push({
            ...match,
            ic_name: dm.ic_name,
            discord_username: dm.discord_username,
            discord_id: dm.discord_id,
            avatar_url: dm.avatar_url,
            roles_list: finalRoles.length > 0 ? finalRoles : dm.roles_list,
            rank_name: AVAILABLE_ROLES.find((r) => r.order === getRoleOrderFromRoles(finalRoles, dm.isDev ? 3 : 6))?.label || (dm.isDev ? "Dev" : "Gang"),
            rank_order: getRoleOrderFromRoles(finalRoles, dm.isDev ? 3 : 6),
            role: dm.isDev ? "admin" : match.role || "member",
          });
        } else {
          merged.push({
            id: `discord-${dm.discord_id}`,
            email: `${dm.discord_id}@anarchy.discord`,
            ic_name: dm.ic_name,
            discord_username: dm.discord_username,
            discord_id: dm.discord_id,
            avatar_url: dm.avatar_url,
            roles_list: dm.roles_list,
            rank_name: dm.rank_name,
            rank_order: dm.rank_order,
            role: dm.role,
            points: 0,
            tasks_completed_count: 0,
          });
        }
      }

      for (const rem of cleanDb) {
        if (!usedDbIds.has(rem.id) && (rem.discord_id || getMemberRoles(rem).includes("زائر"))) {
          merged.push(rem);
        }
      }

      // الحفاظ على أي عضو حي مضاف من الجلسة الحالية حتى لا يختفي أبداً
      for (const existingItem of prevMembers) {
        const alreadyIn = merged.some(
          (m: any) =>
            m.id === existingItem.id ||
            (existingItem.discord_id && m.discord_id === existingItem.discord_id)
        );
        if (!alreadyIn && existingItem.discord_id) {
          merged.push(existingItem);
        }
      }

      const stabilityKey = (m: any) =>
        String(m.discord_id || m.discord_username || m.email || m.id || "").toLowerCase();

      merged.sort((a: any, b: any) => {
        const oa = getRoleOrderFromRoles(getMemberRoles(a), Number(a.rank_order || 99));
        const ob = getRoleOrderFromRoles(getMemberRoles(b), Number(b.rank_order || 99));
        if (oa !== ob) return oa - ob;
        const nameCmp = String(a.ic_name || "").localeCompare(String(b.ic_name || ""), "ar");
        if (nameCmp !== 0) return nameCmp;
        return stabilityKey(a).localeCompare(stabilityKey(b));
      });

      const fingerprint = (list: any[]) =>
        list
          .map(
            (m) =>
              `${m.id}|${m.ic_name}|${m.rank_name}|${m.rank_order}|${m.points}|${(m.roles_list || []).join(",")}|${m.avatar_url || ""}`
          )
          .join(";;");

      if (prevMembers.length > 0 && fingerprint(prevMembers) === fingerprint(merged)) {
        return prevMembers;
      }
      return merged as Member[];
    });
  };

  useEffect(() => {
    if (!currentMember) return;
    if (!liveDiscordPerms.isDev && !liveDiscordPerms.isGang) return;
    setMembers((prev: Member[]) => {
      const idx = prev.findIndex(
        (m: Member) =>
          m.id === currentMember.id ||
          (currentMember.discord_id && m.discord_id === currentMember.discord_id)
      );
      if (idx >= 0) {
        const existing = prev[idx];
        const sameRoles =
          JSON.stringify(existing.roles_list || []) ===
          JSON.stringify(currentMember.roles_list || []);
        if (
          existing.rank_name === currentMember.rank_name &&
          existing.role === currentMember.role &&
          existing.avatar_url === currentMember.avatar_url &&
          existing.ic_name === currentMember.ic_name &&
          sameRoles
        ) {
          return prev;
        }
        const copy = [...prev];
        copy[idx] = { ...existing, ...currentMember };
        return copy;
      }
      return [currentMember, ...prev];
    });
  }, [currentMember, liveDiscordPerms.isDev, liveDiscordPerms.isGang]);
  const [warns, setWarns] = useState<MemberWarn[]>([]);
  const [settingsMap, setSettingsMap] = useState<Record<string, FamilySetting>>({});
  const [tasks, setTasks] = useState<WeeklyTask[]>([]);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [weaponLogs, setWeaponLogs] = useState<WeaponLog[]>([]);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [onlineDiscordUsers, setOnlineDiscordUsers] = useState<
    { id: string; username: string; status: string; game: string | null }[]
  >([]);

  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [adminSubTab, setAdminSubTab] = useState<AdminSubTab>("members");
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [dossierMember, setDossierMember] = useState<Member | null>(null);
  const [lockedToast, setLockedToast] = useState<string | null>(null);
  const [tacticalToasts, setTacticalToasts] = useState<
    { id: number; title: string; message: string; type: "success" | "error" | "warn" }[]
  >([]);
  const [buyingShopItemId, setBuyingShopItemId] = useState<string | null>(null);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<"all" | "weapons" | "passes" | "supplies">("all");
const [confirmShopItemId, setConfirmShopItemId] = useState<string | null>(null);
const [tickets, setTickets] = useState<any[]>([]);
  const [ticketReplyDrafts, setTicketReplyDrafts] = useState<Record<string, string>>({});
  const [ticketActionLoadingId, setTicketActionLoadingId] = useState<string | null>(null);
  const [confirmCloseTicketId, setConfirmCloseTicketId] = useState<string | null>(null);
  const [adminTicketFilter, setAdminTicketFilter] = useState<"all" | "open" | "accepted" | "rejected">("all");
  const [navSectionSearch, setNavSectionSearch] = useState("");
  const [navSearchOpen, setNavSearchOpen] = useState(false);
  const [rosterSearchQuery, setRosterSearchQuery] = useState("");
  const [ticketCategory, setTicketCategory] = useState<string>("complaint_report");
  const [ticketPriority, setTicketPriority] = useState<"normal" | "urgent" | "critical">("normal");
  const [ticketSubject, setTicketSubject] = useState<string>("");
  const [ticketDetails, setTicketDetails] = useState<string>("");
  const [ticketProofUrl, setTicketProofUrl] = useState<string>("");
  const [sendingTicket, setSendingTicket] = useState<boolean>(false);
  const [lastSubmittedTicket, setLastSubmittedTicket] = useState<{
    code: string;
    categoryLabel: string;
    subject: string;
    time: string;
  } | null>(null);

  const playNotificationSound = useCallback((type: "success" | "error" | "warn" = "success") => {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq: number, start: number, dur: number, wave: OscillatorType, gainVal: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (type === "error") {
        playTone(230, 0, 0.14, "sawtooth", 0.07);
        playTone(165, 0.12, 0.2, "sawtooth", 0.07);
      } else if (type === "warn") {
        playTone(520, 0, 0.11, "triangle", 0.08);
        playTone(390, 0.11, 0.18, "triangle", 0.08);
      } else {
        playTone(587.33, 0, 0.11, "sine", 0.08);
        playTone(880, 0.09, 0.14, "sine", 0.08);
        playTone(1174.66, 0.18, 0.24, "triangle", 0.065);
      }
    } catch {}
  }, []);

  const pushTacticalToast = useCallback(
    (
      rawMessage: string,
      forcedType?: "success" | "error" | "warn",
      customTitle?: string
    ) => {
      const msg = String(rawMessage || "").trim();
      if (!msg) return;

      let resolvedType: "success" | "error" | "warn" = forcedType || "success";
      if (!forcedType) {
        if (
          /خطأ|فشل|تعذر|لا يمكنك|معكش|مقفول|غير معروف|فشلت|أولاً/.test(msg)
        ) {
          resolvedType = "error";
        } else if (/Warn|تحذير|إنذار/.test(msg)) {
          resolvedType = "warn";
        }
      }

      const resolvedTitle =
        customTitle ||
        (resolvedType === "error"
          ? "تنبيه النظام • تعذر التنفيذ"
          : resolvedType === "warn"
          ? "ANARCHY DISCIPLINE • إشعار تحذير"
          : "ANARCHY SYNDICATE • إشعار نظام");

      const id = Date.now() + Math.floor(Math.random() * 10000);
      setTacticalToasts((prev) => [...prev.slice(-3), { id, title: resolvedTitle, message: msg, type: resolvedType }]);
      playNotificationSound(resolvedType);

      setTimeout(() => {
        setTacticalToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
    },
    [playNotificationSound]
  );

  // حالة النافبار المنسدلة والموبايل
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // حالة الزرار الثابت أسفل اليمين
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [copiedContact, setCopiedContact] = useState(false);

  // مؤشر حالة وتأهب العيلة
  const [alertMode, setAlertMode] = useState<AlertModeType>("farm");
  const [alertMessage, setAlertMessage] = useState(
    "الوضع مستقر — التركيز على التجميع وتأمين الخزنة."
  );
  const [savingAlert, setSavingAlert] = useState(false);

  // قسم إرسال Announcement للديسكورد (اختيار تشانل أو أكثر)
  const [annTitle, setAnnTitle] = useState(ANNOUNCEMENT_TEMPLATES[0].title);
  const [annMention, setAnnMention] = useState(ANNOUNCEMENT_TEMPLATES[0].mention);
  const [annMessage, setAnnMessage] = useState(ANNOUNCEMENT_TEMPLATES[0].message);
  const [annLocation, setAnnLocation] = useState(ANNOUNCEMENT_TEMPLATES[0].location);
  const [annTime, setAnnTime] = useState(ANNOUNCEMENT_TEMPLATES[0].time);
  const [annChannels, setAnnChannels] = useState<string[]>(["gang_ann"]);
  const [annDropdownOpen, setAnnDropdownOpen] = useState(false);
  const [sendingAnn, setSendingAnn] = useState(false);

  // وضع الرسالة الخاصة (DM) + تيمبل التحذير الرسمي الجاهز
  const [annMode, setAnnMode] = useState<"channels" | "dm">("channels");
  const [dmTemplateType, setDmTemplateType] = useState<"warning" | "plain">("warning");
  const [dmWarningLevel, setDmWarningLevel] = useState("Warn #1");
  const [dmDeductedPoints, setDmDeductedPoints] = useState("3");
  const [dmExpiryDate, setDmExpiryDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(
      d.getDate()
    ).padStart(2, "0")}`;
  });
  const [dmTargetDiscordId, setDmTargetDiscordId] = useState("");
  const [dmDropdownOpen, setDmDropdownOpen] = useState(false);
  const [dmMemberSearch, setDmMemberSearch] = useState("");
  const [dmMessage, setDmMessage] = useState("");
  const [sendingDm, setSendingDm] = useState(false);

  const handleSendDirectMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dmTargetDiscordId.trim()) {
      pushTacticalToast("اختر الشخص من القائمة أولاً.", "warn");
      return;
    }
    if (!dmMessage.trim()) {
      pushTacticalToast(
        dmTemplateType === "warning"
          ? "اكتب سبب التحذير أولاً."
          : "اكتب نص الرسالة أولاً.",
        "warn"
      );
      return;
    }

    const targetObj = members.find(
      (m) => String(m.discord_id) === String(dmTargetDiscordId.trim())
    );

    setSendingDm(true);
    try {
      const res = await fetch("/api/discord-dm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientDiscordId: dmTargetDiscordId.trim(),
          recipientIcName: targetObj?.ic_name || "عضو العيلة",
          recipientAvatarUrl: targetObj?.avatar_url || "",
          templateType: dmTemplateType,
          warningLevel: dmWarningLevel,
          deductedPoints: dmDeductedPoints.trim(),
          expiryDate: dmExpiryDate.trim(),
          message: dmMessage.trim(),
          actorName: currentMember?.ic_name || currentUserEmail || "قيادة ANARCHY",
          actorDiscordId: currentMember?.discord_id || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushTacticalToast(data.error || "فشل الإرسال في الخاص", "error");
      } else {
        setDmMessage("");
        pushTacticalToast(
          dmTemplateType === "warning"
            ? `تم إرسال التحذير الرسمي (${dmWarningLevel}) في الخاص بنجاح ✓`
            : "تم إرسال الرسالة الخاصة بنجاح ✓",
          "success"
        );
      }
    } catch {
      pushTacticalToast("تعذر الاتصال بالسيرفر لإرسال الرسالة الخاصة", "error");
    } finally {
      setSendingDm(false);
    }
  };

  // صورة الخلفية الديناميكية
  const [siteBgUrl, setSiteBgUrl] = useState<string>("/bg-anarchy.png");

  // نظام الحضور والغياب اليومي (يتجدد التاريخ تلقائياً كل يوم)
  const getTodayCairoKey = () => {
    try {
      return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  };
  const [todayAttendanceKey, setTodayAttendanceKey] = useState<string>(() => getTodayCairoKey());
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState<string>(() => getTodayCairoKey());
  const [attendanceSearch, setAttendanceSearch] = useState<string>("");
  const [attendanceFilter, setAttendanceFilter] = useState<"all" | "present" | "absent" | "unmarked">("all");
  const [absentDraftMemberId, setAbsentDraftMemberId] = useState<string | null>(null);
  const [absentReasonInput, setAbsentReasonInput] = useState<string>("");
  const [savingAttendanceId, setSavingAttendanceId] = useState<string | null>(null);
  const [expandedSummaryDates, setExpandedSummaryDates] = useState<Record<string, boolean>>({});
  const [showFullRosterInSummary, setShowFullRosterInSummary] = useState<boolean>(false);
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [uploadingBg, setUploadingBg] = useState(false);

  // التقديم
  const [applyCategory, setApplyCategory] = useState<"family" | "clippers">("family");
  const [appRealName, setAppRealName] = useState("");
  const [appIcName, setAppIcName] = useState("");
  const [appDiscord, setAppDiscord] = useState("");
  const [appHours, setAppHours] = useState("");
  const [appPrevGangs, setAppPrevGangs] = useState("");
  const [appWhy, setAppWhy] = useState("");
  const [appSubmitting, setAppSubmitting] = useState(false);

  // إضافة عضو
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberIcName, setNewMemberIcName] = useState("");
  const [newMemberRank, setNewMemberRank] = useState("Gang");

  // لوجات الخزنة (إضافة + دروب منيو شيك لاختيار العضو + تعديل)
  const [newLogType, setNewLogType] = useState<"withdraw" | "deposit">("withdraw");
  const [newLogMember, setNewLogMember] = useState("");
  const [memberDropdownOpen, setMemberDropdownOpen] = useState(false);
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  const [newLogWeapon, setNewLogWeapon] = useState("");
  const [newLogQty, setNewLogQty] = useState(1);
  const [newLogNotes, setNewLogNotes] = useState("");

  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editLogType, setEditLogType] = useState<"withdraw" | "deposit">("withdraw");
  const [editLogMember, setEditLogMember] = useState("");
  const [editLogWeapon, setEditLogWeapon] = useState("");
  const [editLogQty, setEditLogQty] = useState(1);
  const [editLogNotes, setEditLogNotes] = useState("");

  // قسم الخزنة الفعلي (موارد + أسلحة + رفع صور)
  const [vaultItemName, setVaultItemName] = useState("");
  const [vaultCategory, setVaultCategory] = useState<
    "weapon" | "resource" | "ammo_armor" | "other"
  >("weapon");
  const [vaultQty, setVaultQty] = useState(1);
  const [vaultNotes, setVaultNotes] = useState("");
  const [vaultPhotoFile, setVaultPhotoFile] = useState<File | null>(null);
  const [savingVaultItem, setSavingVaultItem] = useState(false);

  // رفع صورة أو لينك فيديو في معرض العيلة (مفتوح للعيلة ولرول Gang)
  const [mediaKind, setMediaKind] = useState<"image" | "video">("image");
  const [photoTitle, setPhotoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoThumbUrl, setVideoThumbUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // تعديل النبذة والقوانين
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutContent, setAboutContent] = useState("");
  const [rulesTitle, setRulesTitle] = useState("");
  const [rulesContent, setRulesContent] = useState("");
  const [savingContent, setSavingContent] = useState(false);

  // التاسكات
  const [newTaskTitle, setNewTaskTitle] = useState("");

  // تعديل عضو + Multi-Roles + Warn
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editIcName, setEditIcName] = useState("");
  const [editRolesList, setEditRolesList] = useState<string[]>(["Gang"]);
  const [editRole, setEditRole] = useState<"member" | "admin" | "super_admin">("member");
  const [editDiscordUser, setEditDiscordUser] = useState("");
  const [editKickUrl, setEditKickUrl] = useState("");
  const [editYoutubeUrl, setEditYoutubeUrl] = useState("");
  const [editTiktokUrl, setEditTiktokUrl] = useState("");
  const [editPoints, setEditPoints] = useState(0);

  const [warnMemberId, setWarnMemberId] = useState<string | null>(null);
  const [warnReason, setWarnReason] = useState("");

  const getMemberRoles = (m: Member | null): string[] => {
    if (!m) return ["زائر"];
    if (Array.isArray((m as any).roles_list) && (m as any).roles_list.length > 0) {
      return (m as any).roles_list;
    }
    return m.rank_name ? [m.rank_name] : ["زائر"];
  };

  const getRoleBadgeMeta = (roleLabel: string) => {
    const key = String(roleLabel || "").trim().toLowerCase();
    switch (key) {
      case "boss":
        return {
          order: 1,
          symbol: "\u265B",
          className:
            "bg-gradient-to-r from-amber-500/30 via-yellow-400/25 to-amber-600/30 text-amber-300 border border-amber-400/65 shadow-[0_0_14px_rgba(251,191,36,0.35)]",
        };
      case "co-boss":
        return {
          order: 2,
          symbol: "\u269C",
          className:
            "bg-gradient-to-r from-orange-500/25 to-amber-500/20 text-orange-300 border border-orange-400/55 shadow-[0_0_12px_rgba(249,115,22,0.28)]",
        };
      case "dev":
        return {
          order: 3,
          symbol: "\u26A1",
          className:
            "bg-gradient-to-r from-cyan-500/25 via-sky-500/20 to-blue-600/25 text-cyan-300 border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.3)]",
        };
      case "leader":
        return {
          order: 4,
          symbol: "\u25C6",
          className:
            "bg-gradient-to-r from-red-600/35 to-rose-700/25 text-red-300 border border-red-500/60 shadow-[0_0_12px_rgba(239,68,68,0.3)]",
        };
      case "manager":
        return {
          order: 5,
          symbol: "\u25C8",
          className:
            "bg-gradient-to-r from-purple-600/30 to-violet-600/25 text-purple-300 border border-purple-400/55 shadow-[0_0_10px_rgba(168,85,247,0.25)]",
        };
      case "gang":
        return {
          order: 6,
          symbol: "\u2694",
          className:
            "bg-gradient-to-r from-zinc-800/95 to-stone-900/95 text-[#f5efe6] border border-[#f5efe6]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
        };
      case "attendance manager":
        return {
          order: 6,
          symbol: "\u2713",
          className:
            "bg-gradient-to-r from-[#f5efe6]/20 via-[#dab888]/20 to-red-500/20 text-[#f5efe6] border border-[#f5efe6]/50 shadow-[0_0_12px_rgba(245,239,230,0.25)]",
        };
      case "streamer":
        return {
          order: 7,
          symbol: "\u25CF",
          isLiveDot: true,
          className:
            "bg-gradient-to-r from-[#53FC18]/20 to-emerald-500/20 text-[#53FC18] border border-[#53FC18]/55 shadow-[0_0_12px_rgba(83,252,24,0.25)]",
        };
      case "زائر":
      case "visitor":
        return {
          order: 99,
          symbol: "\u25C7",
          className:
            "bg-gradient-to-r from-slate-800/90 to-zinc-900/90 text-slate-300 border border-slate-500/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]",
        };
      default:
        return {
          order: 99,
          symbol: "\u25CB",
          className:
            "bg-zinc-900/85 text-zinc-400 border border-zinc-700/50",
        };
    }
  };

const TAB_ORDER: TabType[] = [
    "home",
    "apply",
    "roster",
    "tasks",
    "leaderboard",
    "shop",
    "vault",
    "weapons",
    "tickets",
    "rules",
    "gallery",
    "streamers",
    "about",
    "admin",
  ];

  const prevTabRef = useRef<TabType>(activeTab);
  const tabDirectionRef = useRef<number>(0);
  const mainMotionRef = useRef<HTMLDivElement | null>(null);

  if (prevTabRef.current !== activeTab) {
    const prevIdx = TAB_ORDER.indexOf(prevTabRef.current);
    const nextIdx = TAB_ORDER.indexOf(activeTab);
    tabDirectionRef.current = nextIdx > prevIdx ? -1 : 1;
    prevTabRef.current = activeTab;
  }

  const tabDirection = tabDirectionRef.current;

  const linearSlideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir === 0 ? 0 : dir * 44,
      scale: 0.992,
      filter: "blur(6px)",
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        x: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
        opacity: { duration: 0.22, ease: "easeOut" as const },
        scale: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
        filter: { duration: 0.24, ease: "easeOut" as const },
      },
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir === 0 ? 0 : dir * -32,
      scale: 0.994,
      filter: "blur(4px)",
      transition: {
        x: { duration: 0.17, ease: [0.4, 0, 1, 1] as const },
        opacity: { duration: 0.14, ease: "easeIn" as const },
        scale: { duration: 0.17, ease: "easeIn" as const },
        filter: { duration: 0.14, ease: "easeIn" as const },
      },
    }),
  };

  const currentMemberRoles = getMemberRoles(currentMember);

  const isOwnerEmail = ["ysaid558855@gmail.com", "ysaid20006000@gmail.com"].includes(
    currentUserEmail.toLowerCase()
  );
  const isDevOnly =
    liveDiscordPerms.isDev ||
    currentMemberRoles.some((r: string) => String(r).toLowerCase() === "dev");

  const isAdmin =
    liveDiscordPerms.isDev ||
    currentMemberRoles.some((r: string) =>
      ["Boss", "Co-Boss", "Dev"].includes(String(r))
    );

  const isAttendanceManager =
    Boolean((liveDiscordPerms as any).isAttendanceManager) ||
    currentMemberRoles.some(
      (r: string) => String(r).trim().toLowerCase() === "attendance manager"
    ) ||
    String(currentMember?.rank_name || "").trim().toLowerCase() === "attendance manager" ||
    members.some((m: any) => {
      const sameUser =
        (currentMember?.discord_id &&
          String(m.discord_id || "").trim() === String(currentMember.discord_id).trim()) ||
        (currentMember?.discord_username &&
          m.discord_username &&
          String(m.discord_username).toLowerCase().trim() ===
            String(currentMember.discord_username).toLowerCase().trim()) ||
        (currentUserEmail &&
          m.email &&
          String(m.email).toLowerCase().trim() === currentUserEmail.toLowerCase().trim());
      if (!sameUser) return false;
      return getMemberRoles(m).some(
        (r: string) => String(r).trim().toLowerCase() === "attendance manager"
      );
    });
  const canManageAttendance = isDevOnly || isAttendanceManager;

  const isFamilyMember =
    isAdmin ||
    isAttendanceManager ||
    liveDiscordPerms.isGang || currentMemberRoles.some((r: string) => ["Boss", "Co-Boss", "Dev", "Leader", "Manager", "Gang", "Attendance Manager", "Streamer"].includes(r)) ||
    (currentMember !== null &&
      Number(currentMember.rank_order) < 90 &&
      !(currentMemberRoles.length === 1 && currentMemberRoles[0] === "زائر"));

  // تجديد تاريخ الحضور تلقائياً عند دخول يوم جديد
  useEffect(() => {
    const timer = setInterval(() => {
      const latestKey = getTodayCairoKey();
      setTodayAttendanceKey((prevToday) => {
        if (prevToday !== latestKey) {
          setSelectedAttendanceDate((prevSel) => (prevSel === prevToday ? latestKey : prevSel));
          return latestKey;
        }
        return prevToday;
      });
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const canUploadGalleryMedia =
    isAdmin || isFamilyMember || currentMemberRoles.includes("Gang");

  const showLockedNotice = (tabLabel: string, scope: "admin" | "family" | "attendance" = "admin") => { if (scope === "attendance") { pushTacticalToast("هذا القسم مخصص فقط لـ Dev ومسؤول الحضور (Attendance Manager).", "warn", "قسم مقفول"); return; }
    const msg =
      scope === "family"
        ? `قسم "${tabLabel}" مقفول 🔒 — متاح لأعضاء العيلة (Gang) والقيادة فقط`
        : `قسم "${tabLabel}" مقفول 🔒 — متاح للإدارة والقيادة فقط`;
    pushTacticalToast(msg, "error", "صلاحيات مقيدة");
  };

  const fetchDiscordPresence = useCallback(async () => {
    try {
      const res = await fetch("/api/discord-online");
      if (res.ok) {
        const json = await res.json();
        setOnlineDiscordUsers(json.onlineUsers || []);
      }
    } catch {}
  }, []);

  const sendDiscordEvent = async (payload: {
    category?: "log" | "warn" | "warn_sync";
    title: string;
    description?: string;
    color?: number;
    fields?: { name: string; value: string; inline?: boolean }[];
    targetDiscordId?: string | null;
    targetDiscordUsername?: string | null;
    targetIcName?: string | null;
    warnNumber?: number;
    warnReason?: string;
    expiresAt?: string;
  }) => {
    try {
      const res = await fetch("/api/discord-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          actor: currentMember?.ic_name || currentUserEmail,
        }),
      });
      return await res.json();
    } catch {
      return null;
    }
  };

  const fetchAllData = useCallback(async () => {
    try {
      let {
        data: { session: activeSession },
      } = await supabase.auth.getSession();

      let user = activeSession?.user || null;
      if (!user) {
        const { data: userRes } = await supabase.auth.getUser();
        user = userRes?.user || null;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      setCurrentUserId(user.id);
      const sessionDiscordUser =
        user.user_metadata?.user_name ||
        user.user_metadata?.preferred_username ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email ||
        "";
      setCurrentUserEmail(sessionDiscordUser);

      const nowIso = new Date().toISOString();

      const [
        { data: membersData },
        { data: warnsData },
        { data: settingsData },
        { data: tasksData },
        { data: subsData },
        { data: logsData },
        { data: photosData },
        { data: appsData },
        { data: vaultData },
        ticketsRes,
      ] = await Promise.all([
        supabase.from("members").select("*").order("rank_order", { ascending: true }),
        supabase
          .from("member_warns")
          .select("*")
          .gt("expires_at", nowIso)
          .order("created_at", { ascending: true }),
        supabase.from("family_settings").select("*"),
        supabase
          .from("weekly_tasks")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase.from("task_submissions").select("*"),
        supabase
          .from("weapon_logs")
          .select("*")
          .order("logged_at", { ascending: false })
          .limit(80),
        supabase.from("gallery_photos").select("*").order("created_at", { ascending: false }),
        supabase.from("applications").select("*").order("created_at", { ascending: false }),
        supabase.from("vault_items").select("*").order("updated_at", { ascending: false }),
        supabase
          .from("member_tickets")
          .select("*")
          .order("created_at", { ascending: false })
          .then(
            (r: any) => r,
            () => ({ data: [] })
          ),
      ]);

      const allMembers = membersData || [];

      const me =
        allMembers.find(
          (m: any) =>
            m.user_id === user.id ||
            (m.email && m.email.toLowerCase() === (user.email || "").toLowerCase())
        ) || null;

      setMembers((prev) => (prev.length === 0 ? allMembers : prev));

      if (me) {
        setCurrentMember((prev: Member | null) =>
          prev
            ? {
                ...prev,
                id: me.id,
                points: me.points,
                tasks_completed_count: me.tasks_completed_count,
                roles_list: me.roles_list || prev.roles_list,
                rank_name: me.rank_name || prev.rank_name,
                rank_order: me.rank_order ?? prev.rank_order,
              }
            : me
        );
      }

      if (me?.discord_username) {
        setAppDiscord((prev) => prev || me.discord_username || "");
      }

      setWarns(warnsData || []);
      setTickets((ticketsRes as any)?.data || []);

      const sMap: Record<string, FamilySetting> = {};
      (settingsData || []).forEach((s: any) => {
        sMap[s.key] = s;
      });
      setSettingsMap(sMap);
      setAboutTitle(sMap["about"]?.title || "من نحن — عائلة ANARCHY");
      setAboutContent(sMap["about"]?.content || "");
      setRulesTitle(sMap["rules"]?.title || "قوانين عائلة ANARCHY");
      setRulesContent(sMap["rules"]?.content || "");
      if (sMap["site_bg"]?.content) {
        const savedBg = String(sMap["site_bg"].content).trim();
        setSiteBgUrl(savedBg.endsWith("/bg-anarchy.jpg") ? "/bg-anarchy.png" : savedBg);
      }
      if (sMap["alert_level"]) {
        const savedMode = (sMap["alert_level"].title as AlertModeType) || "farm";
        const validMode = ["farm", "alert", "war"].includes(savedMode) ? savedMode : "farm";
        setAlertMode(validMode);
        setAlertMessage(
          sMap["alert_level"].content || ALERT_MODES[validMode].defaultMsg
        );
      }

      if (vaultData && vaultData.length > 0) {
        setVaultItems(vaultData as VaultItem[]);
      } else if (sMap["vault_inventory"]?.content) {
        try {
          const parsed = JSON.parse(sMap["vault_inventory"].content);
          if (Array.isArray(parsed)) setVaultItems(parsed);
        } catch {}
      }

      setTasks(tasksData || []);
      setSubmissions(subsData || []);
      setWeaponLogs(logsData || []);
      setPhotos(photosData || []);
      setApplications(appsData || []);

      // إظهار البوابة فوراً بعد تحميل بيانات Supabase بدون انتظار بطء API الديسكورد
      setLoading(false);

      // تشغيل مزامنة أعضاء وصلاحيات الديسكورد في الخلفية بسلاسة
      void (async () => {
        try {
          await applyLiveDiscordMembers(allMembers);
        } catch {}

        const discordIdentity = Array.isArray(user.identities)
          ? user.identities.find((idn: any) => idn.provider === "discord")
          : null;
        const dId =
          me?.discord_id ||
          discordIdentity?.id ||
          discordIdentity?.identity_data?.provider_id ||
          discordIdentity?.identity_data?.sub ||
          user.user_metadata?.provider_id ||
          user.user_metadata?.sub ||
          "";
        const dName =
          me?.discord_username ||
          user.user_metadata?.user_name ||
          user.user_metadata?.name ||
          user.user_metadata?.full_name ||
          "";

        if (dId || dName) {
          try {
            const oauthAvatar =
              user.user_metadata?.avatar_url || user.user_metadata?.picture || null;
            const oauthName =
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              user.user_metadata?.user_name ||
              null;

            const permRes = await fetch("/api/check-discord-perms", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: user.id,
                email: user.email || "",
                discordId: String(dId),
                username: String(dName),
                oauthAvatar,
                oauthName,
              }),
            });
            if (permRes.ok) {
              const perms = await permRes.json();
              setLiveDiscordPerms({
                isDev: Boolean(perms.isDev),
                isGang: Boolean(perms.isGang),
              });
              let resolvedSelf: Member | null = perms.member || me;
              if (!resolvedSelf && (perms.isDev || perms.isGang || dId || user.email)) {
                const autoRoleLabel = perms.isDev ? "Dev" : perms.isGang ? "Gang" : "زائر";
                const tempSelf: any = {
                  id: `discord-${perms.resolvedDiscordId || dId || user.id}`,
                  email: `${perms.resolvedDiscordId || dId || Date.now()}@anarchy.discord`,
                  ic_name: perms.displayName || oauthName || dName || "زائر",
                  discord_username: perms.discordUsername || dName || "",
                  discord_id: perms.resolvedDiscordId || (dId ? String(dId) : null),
                  avatar_url: perms.discordAvatar || oauthAvatar || null,
                  rank_name: autoRoleLabel,
                  rank_order: perms.isDev ? 3 : perms.isGang ? 6 : 99,
                  roles_list: [autoRoleLabel],
                  role: perms.isDev ? "super_admin" : "member",
                  points: 0,
                  tasks_completed_count: 0,
                };
                resolvedSelf = (await ensureMemberInDb(tempSelf)) || tempSelf;
              }
              if (resolvedSelf) {
                const liveDiscordId = String(perms.resolvedDiscordId || resolvedSelf.discord_id || dId || "").trim() || null;
                const liveDisplayName = perms.displayName || resolvedSelf.ic_name;
                const liveUsername = perms.discordUsername || resolvedSelf.discord_username;
                const liveAvatar = perms.discordAvatar || resolvedSelf.avatar_url;

                const baseRoles = getMemberRoles(resolvedSelf).filter(
                  (r) => r !== "Dev" && r !== "Gang" && r !== "زائر"
                );
                const mergedSelfRoles = Array.from(
                  new Set([
                    ...(perms.isDev ? ["Dev"] : []),
                    ...(perms.isGang && !perms.isDev ? ["Gang"] : []),
                    ...baseRoles,
                  ])
                );
                const finalSelfRoles =
                  mergedSelfRoles.length > 0 ? mergedSelfRoles : getMemberRoles(resolvedSelf);
                const finalSelfOrder = getRoleOrderFromRoles(
                  finalSelfRoles,
                  perms.isDev ? 3 : perms.isGang ? 6 : Number(resolvedSelf.rank_order || 99)
                );
                const finalSelfRankName =
                  AVAILABLE_ROLES.find((r) => r.order === finalSelfOrder)?.label ||
                  resolvedSelf.rank_name ||
                  (perms.isDev ? "Dev" : perms.isGang ? "Gang" : "زائر");

                const normalizedSelf: Member = {
                  ...resolvedSelf,
                  ic_name: liveDisplayName,
                  discord_username: liveUsername,
                  discord_id: liveDiscordId,
                  avatar_url: liveAvatar,
                  roles_list: finalSelfRoles,
                  rank_name: finalSelfRankName,
                  rank_order: finalSelfOrder,
                };

                // تحديث الصف القديم في قاعدة البيانات مرة واحدة لو اسمه أو يوزر الديسكورد فيه قديم
                if (
                  !String(resolvedSelf.id).startsWith("discord-") &&
                  (resolvedSelf.ic_name !== liveDisplayName ||
                    resolvedSelf.discord_username !== liveUsername ||
                    (liveDiscordId && resolvedSelf.discord_id !== liveDiscordId))
                ) {
                  void supabase
                    .from("members")
                    .update({
                      ic_name: liveDisplayName,
                      discord_username: liveUsername,
                      discord_id: liveDiscordId,
                      avatar_url: liveAvatar,
                      roles_list: finalSelfRoles,
                      rank_name: finalSelfRankName,
                      rank_order: finalSelfOrder,
                    })
                    .eq("id", resolvedSelf.id);
                }

                setCurrentMember(normalizedSelf);
                setMembers((prev: Member[]) => {
                  const matchIdx = prev.findIndex(
                    (item: Member) =>
                      item.id === normalizedSelf.id ||
                      (normalizedSelf.discord_id && item.discord_id === normalizedSelf.discord_id)
                  );
                  if (matchIdx >= 0) {
                    const existing = prev[matchIdx];
                    const nextSelf = {
                      ...existing,
                      ...normalizedSelf,
                      ic_name: existing.ic_name || normalizedSelf.ic_name,
                      discord_username: existing.discord_username || normalizedSelf.discord_username,
                      avatar_url: existing.avatar_url || normalizedSelf.avatar_url,
                    };
                    if (
                      existing.id === nextSelf.id &&
                      existing.ic_name === nextSelf.ic_name &&
                      existing.discord_username === nextSelf.discord_username &&
                      existing.rank_order === nextSelf.rank_order &&
                      JSON.stringify(existing.roles_list || []) === JSON.stringify(nextSelf.roles_list || [])
                    ) {
                      return prev;
                    }
                    const copy = [...prev];
                    copy[matchIdx] = nextSelf;
                    return copy;
                  }
                  return [...prev, normalizedSelf];
                });
              }
              setActiveTab((prev) => {
                if (["admin", "vault", "weapons"].includes(prev) && !perms.isDev) return "home";
                if (["tasks", "shop", "tickets"].includes(prev) && !perms.isDev && !perms.isGang) return "home";
                return prev;
              });
            }
          } catch {}
        } else {
          setLiveDiscordPerms({ isDev: false, isGang: false });
        }
      })();
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  const initialLoadDoneRef = useRef(false);
  useEffect(() => {
    if (!initialLoadDoneRef.current) {
      initialLoadDoneRef.current = true;
      fetchAllData();
      fetchDiscordPresence();
    }
    const interval = setInterval(fetchDiscordPresence, 30000);
    return () => clearInterval(interval);
  }, [fetchDiscordPresence]);

  // مزامنة لحظية (Realtime WebSocket) لكل التغييرات عند كل المتصلين بدون Refresh
  useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerLiveSync = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        fetchAllData();
      }, 2500);
    };

    const channel = supabase
      .channel("anarchy-global-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public" },
        () => {
          triggerLiveSync();
        }
      )
      .subscribe();

    const handleVisibilitySync = () => {
      if (document.visibilityState === "visible") {
        triggerLiveSync();
      }
    };

    window.addEventListener("focus", handleVisibilitySync);
    document.addEventListener("visibilitychange", handleVisibilitySync);

    const backupSync = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchAllData();
      }
    }, 60000);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      clearInterval(backupSync);
      window.removeEventListener("focus", handleVisibilitySync);
      document.removeEventListener("visibilitychange", handleVisibilitySync);
      supabase.removeChannel(channel);
    };
  }, []);

  const isMemberOnlineDiscord = (m: Member) => {
    if (!onlineDiscordUsers.length) return false;
    const uname = (m.discord_username || "").toLowerCase().trim();
    const ic = (m.ic_name || "").toLowerCase().trim();
    return onlineDiscordUsers.some(
      (u) =>
        (m.discord_id && u.id === m.discord_id) ||
        (uname && (u.username === uname || u.username.includes(uname))) ||
        (ic && u.username.includes(ic))
    );
  };

  const goToApply = (category: "family" | "clippers") => {
    setApplyCategory(category);
    setActiveTab("apply");
    setMoreMenuOpen(false);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopySupportDiscord = () => {
    navigator.clipboard.writeText(SUPPORT_DISCORD_TAG);
    setCopiedContact(true);
    setTimeout(() => setCopiedContact(false), 2500);
  };

  const handleApplyAnnouncementTemplate = (tpl: (typeof ANNOUNCEMENT_TEMPLATES)[0]) => {
    setAnnTitle(tpl.title);
    setAnnMention(tpl.mention);
    setAnnMessage(tpl.message);
    setAnnLocation(tpl.location);
    setAnnTime(tpl.time);
  };

  const toggleAnnChannel = (channelId: string) => {
    setAnnChannels((prev) => {
      if (prev.includes(channelId)) {
        return prev.length > 1 ? prev.filter((id) => id !== channelId) : prev;
      }
      return [...prev, channelId];
    });
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    if (annChannels.length === 0) {
      pushTacticalToast("اختر تشانل واحدة على الأقل للإرسال");
      return;
    }
    setSendingAnn(true);
    try {
      const res = await fetch("/api/discord-announce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle.trim(),
          mention: annMention,
          message: annMessage.trim(),
          location: annLocation.trim(),
          time: annTime.trim(),
          channels: annChannels,
          actor: currentMember?.ic_name || currentUserEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushTacticalToast("فشل الإرسال: " + (data.error || "خطأ غير معروف"));
      } else {
        const sentNames = (data.succeeded || [])
          .map((s: any) => s.label)
          .join("\n• ");
        const failedNames = (data.failed || [])
          .map((f: any) => `${f.label} (${f.error})`)
          .join("\n• ");
        pushTacticalToast(
          `تم إرسال الإعلان بنجاح إلى:\n• ${sentNames}` +
            (failedNames ? `\n\nفشل في:\n• ${failedNames}` : "")
        );
      }
    } catch (err: any) {
      pushTacticalToast("حدث خطأ: " + err.message);
    } finally {
      setSendingAnn(false);
    }
  };

  const handleUpdateAlertLevel = async (
    newMode: AlertModeType,
    customMsg?: string
  ) => {
    setSavingAlert(true);
    const finalMsg =
      customMsg !== undefined ? customMsg : ALERT_MODES[newMode].defaultMsg;

    setAlertMode(newMode);
    setAlertMessage(finalMsg);

    await supabase.from("family_settings").upsert({
      key: "alert_level",
      title: newMode,
      content: finalMsg,
      updated_at: new Date().toISOString(),
    });

    const colorMap: Record<AlertModeType, number> = {
      farm: 0x10b981,
      alert: 0xf59e0b,
      war: 0xdc2626,
    };

    await sendDiscordEvent({
      title: `🚨 تحديث حالة التأهب لعيلة ANARCHY: ${ALERT_MODES[newMode].label}`,
      description: finalMsg,
      color: colorMap[newMode],
    });

    setSavingAlert(false);
  };

  const handleUploadBackgroundFromDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bgFile) {
      pushTacticalToast("اختر صورة الخلفية من جهازك أولاً");
      return;
    }
    setUploadingBg(true);
    try {
      const ext = bgFile.name.split(".").pop() || "jpg";
      const fileName = `site-bg-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("gallery")
        .upload(fileName, bgFile, { cacheControl: "3600", upsert: true });
      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from("gallery").getPublicUrl(fileName);
      const newUrl = pub.publicUrl;

      await supabase.from("family_settings").upsert({
        key: "site_bg",
        title: "خلفية الموقع",
        content: newUrl,
        updated_at: new Date().toISOString(),
      });

      setSiteBgUrl(newUrl);
      setBgFile(null);

      await sendDiscordEvent({
        title: "🖼️ تم تغيير خلفية الموقع الرسمية",
        description: "تم تحديث خلفية البوابة والصفحة الرئيسية بصورة جديدة.",
        color: 0xa855f7,
      });

      pushTacticalToast("تم تحديث خلفية الموقع والهوم بنجاح! 🎉");
    } catch (err: any) {
      pushTacticalToast("خطأ في رفع الخلفية: " + err.message);
    } finally {
      setUploadingBg(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) return;
    setAppSubmitting(true);

    const tagPrefix =
      applyCategory === "clippers"
        ? "[تقديم قسم الكليبرز 🎬] "
        : "[تقديم دخول العيلة 🛡️] ";

    const { data, error } = await supabase
      .from("applications")
      .insert({
        applicant_user_id: currentUserId,
        email: currentUserEmail,
        real_name_age: appRealName,
        ic_name: appIcName,
        discord_username: appDiscord,
        fivem_hours: appHours,
        previous_gangs: appPrevGangs || null,
        why_anarchy: tagPrefix + appWhy,
      })
      .select()
      .single();

    if (error) {
      setAppSubmitting(false);
      pushTacticalToast("حدث خطأ أثناء إرسال الطلب: " + error.message);
      return;
    }

    try {
      await fetch("/api/discord-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: applyCategory,
          realNameAge: appRealName,
          icName: appIcName,
          discordUsername: appDiscord,
          fivemHours: appHours,
          previousGangs: appPrevGangs,
          whyAnarchy: appWhy,
          email: currentUserEmail,
        }),
      });
    } catch (discordErr) {
      console.error("Discord apply webhook error:", discordErr);
    }

    setAppSubmitting(false);
    if (data) {
      setApplications([data, ...applications]);
    }

    setAppRealName("");
    setAppIcName("");
    setAppHours("");
    setAppPrevGangs("");
    setAppWhy("");
    pushTacticalToast("تم إرسال طلبك بنجاح! سيظهر الآن في صفحة الأدمن وتم إرساله إلى الديسكورد.");
  };

  const handleAddDirectMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim() || !newMemberIcName.trim()) return;
    const preset = AVAILABLE_ROLES.find((r) => r.label === newMemberRank);

    const { error } = await supabase.from("members").upsert(
      {
        email: newMemberEmail.trim().toLowerCase(),
        ic_name: newMemberIcName.trim(),
        rank_name: newMemberRank,
        rank_order: preset ? preset.order : 6,
        roles_list: [newMemberRank],
        role: preset?.isAdminRole ? "admin" : "member",
      },
      { onConflict: "email" }
    );

    if (!error) {
      await sendDiscordEvent({
        title: "🎖️ ضم عضو جديد للعيلة مباشرة",
        color: 0x10b981,
        fields: [
          { name: "العضو", value: newMemberIcName.trim(), inline: true },
          { name: "الرتبة", value: newMemberRank, inline: true },
          { name: "الإيميل", value: newMemberEmail.trim().toLowerCase(), inline: true },
        ],
      });

      setNewMemberEmail("");
      setNewMemberIcName("");
      fetchAllData();
      pushTacticalToast("تم ضم العضو للعيلة بنجاح!");
    }
  };

  const handleQuickPoints = async (rawMember: Member, delta: number) => { const member = await ensureMemberInDb(rawMember); if (!member) return;
    const newPts = Number(member.points || 0) + delta;
    const { error } = await supabase
      .from("members")
      .update({ points: newPts })
      .eq("id", member.id);

    if (!error) {
      await applyLiveDiscordMembers(
        members.map((m) => (m.id === member.id ? { ...m, points: newPts } : m))
      );
      if (dossierMember?.id === member.id) {
        setDossierMember({ ...dossierMember, points: newPts });
      }
      if (currentMember?.id === member.id || (member.discord_id && currentMember?.discord_id === member.discord_id)) {
        setCurrentMember((prev: Member | null) => (prev ? { ...prev, id: member.id, points: newPts } : prev));
      }

      await sendDiscordEvent({
        title: delta > 0 ? "⬆️ إضافة نقاط لعضو" : "⬇️ خصم نقاط من عضو",
        color: delta > 0 ? 0x10b981 : 0xf59e0b,
        fields: [
          { name: "العضو", value: member.ic_name, inline: true },
          { name: "التغيير", value: `${delta > 0 ? `+${delta}` : delta} PTS`, inline: true },
          { name: "الرصيد الجديد", value: `${newPts} PTS`, inline: true },
        ],
      });
    }
  };

const BLACK_MARKET_ITEMS = [
    {
      id: "remove_warn",
      category: "passes" as const,
      code: "CLR-01",
      title: "إزالة Warn واحد",
      subtitle: "مسح أقدم تحذير نشط مسجل عليك وتخفيض رول التحذير في الديسكورد تلقائياً",
      cost: 10,
      badge: "DISCIPLINE CLEAR",
      accent: "amber" as const,
      instant: true,
    },
    {
      id: "emergency_leave",
      category: "passes" as const,
      code: "PAS-02",
      title: "إجازة ضرورية",
      subtitle: "تصريح إجازة طارئة معتمد من القيادة مع إرسال إشعار رسمي في غرفة الإدارة",
      cost: 10,
      badge: "URGENT LEAVE",
      accent: "cyan" as const,
      instant: false,
    },
    {
      id: "weekly_task_exemption",
      category: "passes" as const,
      code: "PAS-03",
      title: "إعفاء من تاسك الأسبوع",
      subtitle: "تصريح إعفاء رسمي معتمد من القيادة لتخطي تاسك الأسبوع الحالي بدون خصم نقاط أو تسجيل Warn",
      cost: 25,
      badge: "TASK EXEMPTION • 25 PTS",
      accent: "amber" as const,
      instant: false,
    },
    {
      id: "gang_vest",
      category: "weapons" as const,
      code: "ARM-03",
      title: "شراء فيست عصابات",
      subtitle: "درع حماية ثقيل مخصص لأعضاء العيلة في الاشتباكات والعمليات الميدانية",
      cost: 15,
      badge: "HEAVY ARMOR",
      accent: "crimson" as const,
      instant: false,
    },
    {
      id: "desert_glock",
      category: "weapons" as const,
      code: "WPN-04",
      title: "شراء جلوك صحراوي",
      subtitle: "مسدس Desert Glock تكتيكي جاهز للاستلام الفوري من مخزن السلاح",
      cost: 15,
      badge: "SIDEARM • 15 PTS",
      accent: "crimson" as const,
      instant: false,
    },
    {
      id: "weapon_sen",
      category: "weapons" as const,
      code: "WPN-05",
      title: "شراء سلاح SEN",
      subtitle: "قطعة سلاح SEN هجومية معتمدة من ترسانة ANARCHY للعمليات",
      cost: 20,
      badge: "ASSAULT • 20 PTS",
      accent: "crimson" as const,
      instant: false,
    },
    {
      id: "meth_100",
      category: "supplies" as const,
      code: "SUP-06",
      title: "شراء 100 حبة ميث",
      subtitle: "شحنة 100x Meth مغلفة وجاهزة للتسليم السري عبر مسؤول الخزنة",
      cost: 20,
      badge: "CONTRABAND • 100X",
      accent: "emerald" as const,
      instant: false,
    },
    {
      id: "free_leave",
      category: "passes" as const,
      code: "PAS-07",
      title: "إجازة من غير سبب",
      subtitle: "تصريح غياب حر بدون إبداء أسباب مع الحفاظ الكامل على نقاطك ورتبتك",
      cost: 20,
      badge: "VIP PASS",
      accent: "purple" as const,
      instant: false,
    },
    {
      id: "weapon_p2011",
      category: "weapons" as const,
      code: "WPN-08",
      title: "شراء سلاح P2011",
      subtitle: "مسدس P2011 عالي الدقة من الفئة النادرة في ترسانة العيلة",
      cost: 30,
      badge: "ELITE SIDEARM",
      accent: "gold" as const,
      instant: false,
    },
  ];

const activeShopMember = useMemo(() => {
    if (!currentMember) return null;
    return (
      members.find(
        (m) =>
          m.id === currentMember.id ||
          (currentMember.discord_id && m.discord_id === currentMember.discord_id) ||
          (currentMember.discord_username &&
            m.discord_username &&
            m.discord_username.toLowerCase() === currentMember.discord_username.toLowerCase()) ||
          (currentMember.email &&
            m.email &&
            m.email.toLowerCase() === currentMember.email.toLowerCase())
      ) || currentMember
    );
  }, [currentMember, members]);

  const activeShopWarns = useMemo(() => {
    if (!activeShopMember) return [];
    const matchingIds = new Set<string>([activeShopMember.id]);
    if (currentMember?.id) matchingIds.add(currentMember.id);
    for (const m of members) {
      if (
        (activeShopMember.discord_id && m.discord_id === activeShopMember.discord_id) ||
        (activeShopMember.discord_username &&
          m.discord_username &&
          m.discord_username.toLowerCase() === activeShopMember.discord_username.toLowerCase())
      ) {
        matchingIds.add(m.id);
      }
    }
    return warns
      .filter((w) => matchingIds.has(w.member_id))
      .sort(
        (a, b) =>
          new Date(a.created_at || 0).getTime() -
          new Date(b.created_at || 0).getTime()
      );
  }, [activeShopMember, currentMember, members, warns]);

  const handlePurchaseShopItem = async (item: (typeof BLACK_MARKET_ITEMS)[number]) => {
    const targetShopUser = activeShopMember || currentMember;
    if (!targetShopUser) {
      pushTacticalToast("يجب تسجيل الدخول بحساب عضو في العيلة أولاً.", "error");
      return;
    }

    setBuyingShopItemId(item.id);
    try {
      const dbMember = await ensureMemberInDb(targetShopUser);
      if (!dbMember) return;

      // جلب أحدث رصيد وأحدث تحذيرات مباشرة من قاعدة البيانات
      const { data: freshMemberRow } = await supabase
        .from("members")
        .select("points")
        .eq("id", dbMember.id)
        .maybeSingle();

      const livePoints = Number(freshMemberRow?.points ?? targetShopUser.points ?? dbMember.points ?? 0);

      if (livePoints < item.cost) {
        setMembers((prev: Member[]) =>
          prev.map((m) => (m.id === dbMember.id ? { ...m, points: livePoints } : m))
        );
        setCurrentMember((prev: Member | null) =>
          prev ? { ...prev, id: dbMember.id, points: livePoints } : prev
        );
        pushTacticalToast(
          `معكش نقط كفاية للشراء! رصيدك الحالي (${livePoints}) نقطة والمطلوب (${item.cost}) نقطة.`,
          "error",
          "رصيد غير كافٍ"
        );
        return;
      }

      let dbActiveWarns = activeShopWarns;
      if (item.id === "remove_warn") {
        const { data: freshWarnsData } = await supabase
          .from("member_warns")
          .select("*")
          .eq("member_id", dbMember.id)
          .order("created_at", { ascending: true });

        if (Array.isArray(freshWarnsData) && freshWarnsData.length > 0) {
          dbActiveWarns = freshWarnsData;
        }

        if (dbActiveWarns.length === 0) {
          pushTacticalToast(
            "معندكش أي Warn نشط حالياً عشان تشيله!",
            "warn",
            "لا توجد تحذيرات"
          );
          return;
        }
      }

      const updatedPoints = livePoints - item.cost;
      const { error: ptsErr } = await supabase
        .from("members")
        .update({ points: updatedPoints })
        .eq("id", dbMember.id);

      if (ptsErr) {
        pushTacticalToast("تعذر خصم النقط: " + ptsErr.message, "error");
        return;
      }

      const nextMembersList = members.map((m) =>
        m.id === dbMember.id ||
        (dbMember.discord_id && m.discord_id === dbMember.discord_id)
          ? { ...m, id: dbMember.id, points: updatedPoints }
          : m
      );
      setMembers(nextMembersList);
      setCurrentMember((prev: Member | null) =>
        prev ? { ...prev, id: dbMember.id, points: updatedPoints } : { ...dbMember, points: updatedPoints }
      );
      await applyLiveDiscordMembers(nextMembersList);

      const sendStoreChannelOrder = async () => {
          try {
            await fetch("/api/discord-store", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                itemId: item.id,
                itemCode: item.code,
                itemTitle: item.title,
                itemSubtitle: item.subtitle,
                itemBadge: item.badge,
                category: item.category,
                cost: item.cost,
                instant: Boolean(item.instant),
                memberIcName: dbMember.ic_name,
                memberDiscordId: dbMember.discord_id || "",
                memberDiscordUsername: dbMember.discord_username || "",
                memberRank: dbMember.rank_name || "Gang",
                memberAvatarUrl: dbMember.avatar_url || "",
                previousPoints: livePoints,
                remainingPoints: updatedPoints,
              }),
            });
          } catch {}
        };

        if (item.id === "remove_warn") {
          const oldestWarn = dbActiveWarns[0];
          const { error: delWarnErr } = await supabase
            .from("member_warns")
            .delete()
            .eq("id", oldestWarn.id);

          if (delWarnErr) {
            pushTacticalToast("تعذر إزالة الـ Warn: " + delWarnErr.message, "error");
            return;
          }

          const remainingAll = warns.filter((w) => w.id !== oldestWarn.id);
          const memberRemaining = remainingAll
            .filter((w) => w.member_id === dbMember.id)
            .sort(
              (a, b) =>
                new Date(a.created_at || 0).getTime() -
                new Date(b.created_at || 0).getTime()
            );

          for (let i = 0; i < memberRemaining.length; i++) {
            const expectedNum = i + 1;
            if (Number(memberRemaining[i].warn_number) !== expectedNum) {
              memberRemaining[i] = { ...memberRemaining[i], warn_number: expectedNum };
              await supabase
                .from("member_warns")
                .update({ warn_number: expectedNum })
                .eq("id", memberRemaining[i].id);
            }
          }

          const renumberedMap = new Map(memberRemaining.map((w) => [w.id, w]));
          setWarns(remainingAll.map((w) => renumberedMap.get(w.id) || w));

          if (dbMember.discord_id) {
            void fetch("/api/sync-discord-roles", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "warn",
                discordId: dbMember.discord_id,
                warnCount: memberRemaining.length,
              }),
            }).catch(() => {});
          }

          await sendStoreChannelOrder();

          pushTacticalToast(
            `تم شراء "${item.title}" بنجاح! اتخصم ${item.cost} نقط واتشال منك الـ Warn ووصل الطلب لتشنال الستور.`,
            "success",
            "تمت عملية الشراء ✓"
          );
        } else {
          await sendStoreChannelOrder();

          pushTacticalToast(
            `تم شراء "${item.title}" بنجاح! اتخصم ${item.cost} نقط ووصل طلبك لتشنال الستور لتسليمك فوراً.`,
            "success",
            "تمت عملية الشراء ✓"
          );
        }
      } finally {
      setBuyingShopItemId(null);
    }
  };

const TICKET_CATEGORIES = [
    {
      id: "complaint_report",
      label: "شكوى أو بلاغ داخلي",
      tag: "INTERNAL REPORT",
      desc: "الإبلاغ عن مخالفة، موقف، أو مشكلة داخل العيلة تحتاج تدخل القيادة",
      placeholder: "اشرح تفاصيل الموقف أو الشكوى بوضوح مع ذكر الأسماء والتوقيت إن وجد...",
      accent: "crimson",
    },
    {
      id: "leave_excuse",
      label: "طلب إجازة",
      tag: "LEAVE REQUEST",
      desc: "تقديم طلب إجازة أو عذر رسمي عن الغياب وعدم تسليم التاسك لفترة محددة",
      placeholder: "اكتب مدة الإجازة المطلوبة (من يوم كذا ليوم كذا) وسبب الإجازة...",
      accent: "cyan",
    },
    {
      id: "tech_support",
      label: "مشكلة تقنية في الموقع أو الديسكورد",
      tag: "TECH & DISCORD",
      desc: "مشكلة في النقاط، الرولات، البوابة، أو صلاحيات سيرفر الديسكورد",
      placeholder: "اوصف المشكلة التقنية اللي واجهتك في الموقع أو الديسكورد بالتفصيل...",
      accent: "purple",
    },
    {
      id: "general_inquiry",
      label: "استفسار أو اقتراح لتطوير الموقع",
      tag: "SUGGESTION & INQUIRY",
      desc: "سؤال للإدارة أو فكرة وميزة جديدة لتطوير الموقع والعيلة",
      placeholder: "اكتب استفسارك أو اقتراحك لتطوير الموقع هنا...",
      accent: "emerald",
    },
  ];

const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const sender = activeShopMember || currentMember;
    if (!sender) {
      pushTacticalToast("يجب تسجيل الدخول بحساب عضو في العيلة أولاً.", "error");
      return;
    }
    if (!ticketDetails.trim()) {
      pushTacticalToast("اكتب تفاصيل التيكت واللي محتاجه أولاً.", "error", "بيانات ناقصة");
      return;
    }

    setSendingTicket(true);
    try {
      const dbSender = (await ensureMemberInDb(sender)) || sender;
      const catMeta =
        TICKET_CATEGORIES.find((c) => c.id === ticketCategory) || TICKET_CATEGORIES[0];
      const generatedCode = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
      const rankLabel =
        getMemberRoles(dbSender).join(" + ") || dbSender.rank_name || "Gang";

      const { data: insertedRow, error: dbErr } = await supabase
        .from("member_tickets")
        .insert({
          ticket_code: generatedCode,
          member_id: String(dbSender.id),
          member_ic_name: dbSender.ic_name,
          member_discord_id: dbSender.discord_id || null,
          member_discord_username: dbSender.discord_username || null,
          member_rank: rankLabel,
          category: ticketCategory,
          category_label: catMeta.label,
          priority: ticketPriority,
          subject: ticketSubject.trim() || null,
          details: ticketDetails.trim(),
          proof_url: ticketProofUrl.trim() || null,
          status: "open",
        })
        .select("*")
        .single();

      if (dbErr) {
        pushTacticalToast(
          "تعذر حفظ التيكت في قاعدة البيانات (تأكد من تشغيل كود SQL): " + dbErr.message,
          "error"
        );
        return;
      }

      if (insertedRow) {
        setTickets((prev) => [insertedRow, ...prev]);
      }

      await fetch("/api/discord-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "created",
          ticketCode: generatedCode,
          category: ticketCategory,
          priority: ticketPriority,
          subject: ticketSubject.trim(),
          details: ticketDetails.trim(),
          proofUrl: ticketProofUrl.trim(),
          memberIcName: dbSender.ic_name,
          memberDiscordId: dbSender.discord_id || "",
          memberDiscordUsername: dbSender.discord_username || "",
          memberRank: rankLabel,
        }),
      });

      setLastSubmittedTicket({
        code: generatedCode,
        categoryLabel: catMeta.label,
        subject: ticketSubject.trim() || catMeta.label,
        time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
      });
      setTicketSubject("");
      setTicketDetails("");
      setTicketProofUrl("");
      setTicketPriority("normal");

      pushTacticalToast(
        `تم فتح التيكت (#${generatedCode}) وإرساله لروم التيكتات في الديسكورد!`,
        "success",
        "تم فتح التيكت ✓"
      );
    } catch (err: any) {
      pushTacticalToast("حدث خطأ أثناء إرسال التيكت: " + (err?.message || "خطأ غير معروف"), "error");
    } finally {
      setSendingTicket(false);
    }
  };

  const handleClaimTicket = async (ticket: any) => {
    if (!isDevOnly) {
      pushTacticalToast("استلام التيكتات متاح لمسؤولي التذاكر فقط.", "error", "صلاحية مسؤول التذاكر");
      return;
    }
    const actor = activeShopMember || currentMember;
    const devDisplayName = actor?.discord_username
      ? `${actor.ic_name} (@${actor.discord_username})`
      : actor?.ic_name || "Dev";

    setTicketActionLoadingId(ticket.id);
    try {
      const { error } = await supabase
        .from("member_tickets")
        .update({
          claimed_by: devDisplayName,
          claimed_by_discord_id: actor?.discord_id || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ticket.id);

      if (error) {
        pushTacticalToast("تعذر استلام التيكت: " + error.message, "error");
        return;
      }

      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticket.id
            ? {
                ...t,
                claimed_by: devDisplayName,
                claimed_by_discord_id: actor?.discord_id || null,
              }
            : t
        )
      );

      await fetch("/api/discord-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "claimed",
          ticketCode: ticket.ticket_code,
          category: ticket.category,
          memberIcName: ticket.member_ic_name,
          memberDiscordId: ticket.member_discord_id || "",
          actorName: devDisplayName,
          actorDiscordId: actor?.discord_id || "",
        }),
      });

      pushTacticalToast(
        `تم استلام التيكت #${ticket.ticket_code} باسمك (${devDisplayName})`,
        "success",
        "تم استلام التيكت ✋"
      );
    } finally {
      setTicketActionLoadingId(null);
    }
  };

  const handleDecideTicket = async (ticket: any, decision: "accepted" | "rejected") => {
    if (!isDevOnly) {
      pushTacticalToast("قبول أو رفض التيكتات متاح لمسؤولي التذاكر فقط.", "error", "صلاحية مسؤول التذاكر");
      return;
    }
    const actor = activeShopMember || currentMember;
    const devDisplayName = actor?.discord_username
      ? `${actor.ic_name} (@${actor.discord_username})`
      : actor?.ic_name || "Dev";
    const replyText = (ticketReplyDrafts[ticket.id] || "").trim();
    const finalClaimedBy = ticket.claimed_by || devDisplayName;

    setTicketActionLoadingId(ticket.id);
    try {
      const { error } = await supabase
        .from("member_tickets")
        .update({
          status: decision,
          claimed_by: finalClaimedBy,
          claimed_by_discord_id: ticket.claimed_by_discord_id || actor?.discord_id || null,
          decided_by: devDisplayName,
          admin_reply: replyText || ticket.admin_reply || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ticket.id);

      if (error) {
        pushTacticalToast("تعذر تحديث حالة التيكت: " + error.message, "error");
        return;
      }

      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticket.id
            ? {
                ...t,
                status: decision,
                claimed_by: finalClaimedBy,
                decided_by: devDisplayName,
                admin_reply: replyText || t.admin_reply || null,
              }
            : t
        )
      );

      await fetch("/api/discord-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "decided",
          ticketCode: ticket.ticket_code,
          category: ticket.category,
          subject: ticket.subject || "",
          memberIcName: ticket.member_ic_name,
          memberDiscordId: ticket.member_discord_id || "",
          actorName: devDisplayName,
          actorDiscordId: actor?.discord_id || "",
          decision,
          adminReply: replyText,
        }),
      });

      pushTacticalToast(
        decision === "accepted"
          ? `تمت الموافقة على التيكت #${ticket.ticket_code} وإرسال إشعار للديسكورد`
          : `تم رفض التيكت #${ticket.ticket_code} وإرسال إشعار للديسكورد`,
        decision === "accepted" ? "success" : "warn",
        decision === "accepted" ? "تم القبول ✓" : "تم الرفض ✕"
      );
    } finally {
      setTicketActionLoadingId(null);
    }
  };

  const handleCloseTicket = async (ticket: any) => {
    const actor = activeShopMember || currentMember;
    const cleanCloserName = actor?.ic_name || ticket.member_ic_name;

    setTicketActionLoadingId(ticket.id);
    try {
      await fetch("/api/discord-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "closed",
          ticketId: ticket.id,
          discordMessageId: ticket.discord_message_id || "",
          ticketCode: ticket.ticket_code,
          category: ticket.category,
          priority: ticket.priority || "normal",
          subject: ticket.subject || "",
          details: ticket.details || "",
          proofUrl: ticket.proof_url || "",
          memberIcName: ticket.member_ic_name,
          memberDiscordId: ticket.member_discord_id || "",
          memberDiscordUsername: ticket.member_discord_username || "",
          memberRank: ticket.member_rank || "Gang",
          claimedByName: ticket.claimed_by || "",
          claimedByDiscordId: ticket.claimed_by_discord_id || "",
          decidedByName: ticket.decided_by || "",
          previousStatus: ticket.status || "open",
          adminReply: ticket.admin_reply || "",
          actorName: cleanCloserName,
          actorDiscordId: actor?.discord_id || "",
        }),
      });

      const { error } = await supabase
        .from("member_tickets")
        .delete()
        .eq("id", ticket.id);

      if (error) {
        pushTacticalToast("تعذر إغلاق وحذف التيكت: " + error.message, "error");
        return;
      }

      setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
      setConfirmCloseTicketId(null);

      pushTacticalToast(
        `تم إغلاق وحذف التيكت #${ticket.ticket_code} وتحديث نفس الرسالة في الديسكورد.`,
        "success",
        "تم إغلاق التيكت 🔒"
      );
    } finally {
      setTicketActionLoadingId(null);
    }
  };
  const handleIssueWarn = async (rawMember: Member) => { const member = await ensureMemberInDb(rawMember); if (!member) return;
    if (!warnReason.trim()) {
      pushTacticalToast("اكتب سبب الـ Warn أولاً");
      return;
    }

    const activeMemberWarns = warns.filter((w) => w.member_id === member.id);
    const nextWarnNumber = activeMemberWarns.length + 1;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: warnData, error: warnErr } = await supabase
      .from("member_warns")
      .insert({
        member_id: member.id,
        reason: warnReason.trim(),
        warn_number: nextWarnNumber,
        issued_by: currentMember?.ic_name || currentUserEmail,
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (warnErr) {
      pushTacticalToast("خطأ في تسجيل الـ Warn: " + warnErr.message);
      return;
    }

    const warnPenalty = nextWarnNumber === 1 ? 5 : nextWarnNumber === 2 ? 10 : 15;
    const { data: freshMemberRow } = await supabase
      .from("members")
      .select("points")
      .eq("id", member.id)
      .maybeSingle();
    const basePoints = Number(freshMemberRow?.points ?? member.points ?? 0);
    const deductedPoints = basePoints - warnPenalty;

    const { error: ptsUpdateErr } = await supabase
      .from("members")
      .update({ points: deductedPoints })
      .eq("id", member.id);

    if (ptsUpdateErr) {
      pushTacticalToast("خطأ في خصم نقاط الـ Warn: " + ptsUpdateErr.message, "error");
      return;
    }

    setMembers((prev: Member[]) =>
      prev.map((m) => (m.id === member.id ? { ...m, points: deductedPoints } : m))
    );
    if (currentMember?.id === member.id) {
      setCurrentMember((prev: Member | null) => (prev ? { ...prev, points: deductedPoints } : prev));
    }
    if (editingMemberId === member.id) {
      setEditPoints(deductedPoints);
    }

    if (warnData) {
      setWarns((prev) => [...prev, warnData]);
    }

    await applyLiveDiscordMembers(
      members.map((m) => (m.id === member.id ? { ...m, points: deductedPoints } : m))
    );

    const discordResult = await sendDiscordEvent({
      category: "warn",
      title: `Warn #${nextWarnNumber} - ${member.ic_name}`,
      targetDiscordId: member.discord_id,
      targetDiscordUsername: member.discord_username,
      targetIcName: member.ic_name,
      warnNumber: nextWarnNumber,
      warnReason: warnReason.trim(),
      expiresAt,
    });

    setWarnMemberId(null);
    setWarnReason("");
    pushTacticalToast(
      `تم تسجيل Warn #${nextWarnNumber} على ${member.ic_name}!\n` +
        `• رسالة الديسكورد: ${
          discordResult?.webhookOk ? "وصلت ✓" : discordResult?.webhookError || "فشلت"
        }\n` +
        `• رول الـ Warn: ${
          discordResult?.roleApplied
            ? "تم إضافته ✓"
            : discordResult?.roleError || discordResult?.lookupDebug || "لم يُضف"
        }`
    );
  };

  const handleRemoveWarn = async (warnId: string) => {
    const targetWarn = warns.find((w) => w.id === warnId);
    const targetMember = members.find((m) => m.id === targetWarn?.member_id);

    await supabase.from("member_warns").delete().eq("id", warnId);

    const remainingAll = warns.filter((w) => w.id !== warnId);
    if (targetWarn) {
      const memberRemaining = remainingAll
        .filter((w) => w.member_id === targetWarn.member_id)
        .sort(
          (a, b) =>
            new Date(a.created_at || 0).getTime() -
            new Date(b.created_at || 0).getTime()
        );

      for (let i = 0; i < memberRemaining.length; i++) {
        const expectedNum = i + 1;
        if (Number(memberRemaining[i].warn_number) !== expectedNum) {
          memberRemaining[i] = { ...memberRemaining[i], warn_number: expectedNum };
          await supabase
            .from("member_warns")
            .update({ warn_number: expectedNum })
            .eq("id", memberRemaining[i].id);
        }
      }

      const renumberedMap = new Map(memberRemaining.map((w) => [w.id, w]));
      setWarns(remainingAll.map((w) => renumberedMap.get(w.id) || w));

      const remainingCount = memberRemaining.length;
      await sendDiscordEvent({
        category: "warn_sync",
        title: "\uD83E\uDDF9 \u0625\u0632\u0627\u0644\u0629 \u062A\u062D\u0630\u064A\u0631 (Warn Removed)",
        color: 0x3b82f6,
        targetDiscordId: targetMember?.discord_id,
        targetDiscordUsername: targetMember?.discord_username,
        targetIcName: targetMember?.ic_name,
        warnNumber: remainingCount,
        fields: [
          {
            name: "\u0627\u0644\u0639\u0636\u0648",
            value: targetMember?.ic_name || "\u0639\u0636\u0648",
            inline: true,
          },
          {
            name: "\u0627\u0644\u0631\u0648\u0644 \u0627\u0644\u062D\u0627\u0644\u064A \u0628\u0639\u062F \u0627\u0644\u062A\u062D\u062F\u064A\u062B",
            value:
              remainingCount > 0
                ? `Warn ${remainingCount}`
                : "\u0628\u062F\u0648\u0646 \u062A\u062D\u0630\u064A\u0631\u0627\u062A",
            inline: true,
          },
          {
            name: "\u0627\u0644\u0633\u0628\u0628 \u0627\u0644\u0633\u0627\u0628\u0642",
            value: targetWarn.reason,
            inline: false,
          },
        ],
      });

      pushTacticalToast(
        `تم إزالة Warn #${targetWarn.warn_number} عن ${targetMember?.ic_name || "العضو"} دون استرجاع النقط المخصومة.`,
        "success"
      );
    } else {
      setWarns(remainingAll);
    }
  };

  const handleDeleteMember = async (member: Member) => {
    if (
      member.id === currentMember?.id ||
      member.email.toLowerCase() === currentUserEmail.toLowerCase()
    ) {
      pushTacticalToast("لا يمكنك حذف حسابك الشخصي من البوابة.");
      return;
    }

await Promise.all([
      supabase.from("member_warns").delete().eq("member_id", member.id),
      supabase.from("task_submissions").delete().eq("member_id", member.id),
    ]);

    const { error } = await supabase.from("members").delete().eq("id", member.id);
    if (error) {
      pushTacticalToast("حدث خطأ أثناء حذف العضو: " + error.message);
      return;
    }

    await applyLiveDiscordMembers(members.filter((m) => m.id !== member.id));
    setWarns(warns.filter((w) => w.member_id !== member.id));
    setSubmissions(submissions.filter((s) => s.member_id !== member.id));
    if (editingMemberId === member.id) setEditingMemberId(null);
    if (warnMemberId === member.id) setWarnMemberId(null);
    if (dossierMember?.id === member.id) setDossierMember(null);

    await sendDiscordEvent({
      title: "🗑️ طرد / حذف عضو من البوابة",
      color: 0xef4444,
      fields: [
        { name: "العضو المحذوف", value: member.ic_name, inline: true },
        { name: "الرتبة السابقة", value: member.rank_name || "عضو", inline: true },
        { name: "الإيميل", value: member.email, inline: true },
      ],
    });

    pushTacticalToast(`تم حذف "${member.ic_name}" من البوابة بنجاح.`);
  };

  const handleAddWeaponLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogMember.trim() || !newLogWeapon.trim()) return;

    const { data, error } = await supabase
      .from("weapon_logs")
      .insert({
        member_name: newLogMember.trim(),
        action_type: newLogType,
        weapon_name: newLogWeapon.trim(),
        quantity: Number(newLogQty) || 1,
        serial_or_notes: newLogNotes.trim() || null,
        logged_by: currentMember?.ic_name || currentUserEmail,
      })
      .select()
      .single();

    if (error) {
      pushTacticalToast("حدث خطأ أثناء التسجيل: " + error.message);
      return;
    }
    if (data) {
      setWeaponLogs([data, ...weaponLogs]);

      await sendDiscordEvent({
        title:
          newLogType === "withdraw"
            ? "📤 سحب من الخزنة / المخزن"
            : "📥 تسليم للخزنة / المخزن",
        color: newLogType === "withdraw" ? 0xdc2626 : 0x10b981,
        fields: [
          { name: "العضو", value: newLogMember.trim(), inline: true },
          { name: "الصنف والكمية", value: `${newLogQty}x ${newLogWeapon.trim()}`, inline: true },
          { name: "ملاحظات", value: newLogNotes.trim() || "لا يوجد", inline: false },
        ],
      });

      setNewLogMember("");
      setMemberSearchQuery("");
      setNewLogWeapon("");
      setNewLogQty(1);
      setNewLogNotes("");
      pushTacticalToast("تم تسجيل الحركة في Logs الخزنة والسلاح والديسكورد!");
    }
  };

  const startEditingLog = (log: WeaponLog) => {
    setEditingLogId(log.id);
    setEditLogType(log.action_type);
    setEditLogMember(log.member_name);
    setEditLogWeapon(log.weapon_name);
    setEditLogQty(Number(log.quantity) || 1);
    setEditLogNotes(log.serial_or_notes || "");
  };

  const handleSaveLogEdit = async (logId: string) => {
    if (!editLogMember.trim() || !editLogWeapon.trim()) return;

    const updates = {
      action_type: editLogType,
      member_name: editLogMember.trim(),
      weapon_name: editLogWeapon.trim(),
      quantity: Number(editLogQty) || 1,
      serial_or_notes: editLogNotes.trim() || null,
    };

    const { error } = await supabase.from("weapon_logs").update(updates).eq("id", logId);
    if (error) {
      pushTacticalToast("خطأ في تعديل اللوج: " + error.message);
      return;
    }

    setWeaponLogs(
      weaponLogs.map((l) => (l.id === logId ? ({ ...l, ...updates } as WeaponLog) : l))
    );
    setEditingLogId(null);

    await sendDiscordEvent({
      title: "✏️ تعديل سجل في الخزنة / المخزن",
      color: 0x3b82f6,
      fields: [
        { name: "العضو", value: updates.member_name, inline: true },
        {
          name: "النوع",
          value: updates.action_type === "withdraw" ? "سحب" : "تسليم",
          inline: true,
        },
        {
          name: "الصنف والكمية",
          value: `${updates.quantity}x ${updates.weapon_name}`,
          inline: true,
        },
      ],
    });
  };

  const handleDeleteWeaponLog = async (log: WeaponLog) => {
const { error } = await supabase.from("weapon_logs").delete().eq("id", log.id);
    if (error) {
      pushTacticalToast("خطأ في حذف اللوج: " + error.message);
      return;
    }

    setWeaponLogs(weaponLogs.filter((l) => l.id !== log.id));

    await sendDiscordEvent({
      title: "🗑️ حذف سجل من الخزنة / المخزن",
      color: 0xef4444,
      fields: [
        { name: "العضو", value: log.member_name, inline: true },
        {
          name: "الصنف المحذوف",
          value: `${log.quantity}x ${log.weapon_name}`,
          inline: true,
        },
      ],
    });
  };

  const persistVaultFallback = async (nextItems: VaultItem[]) => {
    await supabase.from("family_settings").upsert({
      key: "vault_inventory",
      title: "مخزون الخزنة",
      content: JSON.stringify(nextItems),
      updated_at: new Date().toISOString(),
    });
  };

  const handleAddVaultItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaultItemName.trim()) return;
    setSavingVaultItem(true);

    try {
      let uploadedImageUrl: string | null = null;
      if (vaultPhotoFile) {
        const ext = vaultPhotoFile.name.split(".").pop() || "png";
        const fileName = `vault-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("gallery")
          .upload(fileName, vaultPhotoFile, { cacheControl: "3600", upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("gallery").getPublicUrl(fileName);
        uploadedImageUrl = pub.publicUrl;
      }

      const payload = {
        item_name: vaultItemName.trim(),
        category: vaultCategory,
        quantity: Number(vaultQty) || 1,
        notes: vaultNotes.trim() || null,
        image_url: uploadedImageUrl,
        updated_by: currentMember?.ic_name || currentUserEmail,
        updated_at: new Date().toISOString(),
      };

      const { data: inserted, error: dbErr } = await supabase
        .from("vault_items")
        .insert(payload)
        .select()
        .single();

      const itemObj: VaultItem = inserted
        ? (inserted as VaultItem)
        : ({ id: `vault-${Date.now()}`, ...payload } as VaultItem);

      const nextList = [itemObj, ...vaultItems];
      setVaultItems(nextList);

      if (dbErr) {
        await persistVaultFallback(nextList);
      }

      await sendDiscordEvent({
        title: "🗄️ تحديث مخزون الخزنة (ANARCHY VAULT)",
        color: 0xf59e0b,
        fields: [
          { name: "الصنف / السلاح", value: payload.item_name, inline: true },
          {
            name: "النوع",
            value:
              payload.category === "weapon"
                ? "سلاح"
                : payload.category === "resource"
                ? "مورد"
                : payload.category === "ammo_armor"
                ? "ذخيرة / دروع"
                : "أخرى",
            inline: true,
          },
          { name: "الكمية", value: `${payload.quantity}`, inline: true },
          ...(payload.notes
            ? [{ name: "ملاحظات", value: payload.notes, inline: false }]
            : []),
        ],
      });

      setVaultItemName("");
      setVaultQty(1);
      setVaultNotes("");
      setVaultPhotoFile(null);
      pushTacticalToast("تم إضافة الصنف/السلاح وصورته إلى الخزنة بنجاح!");
    } catch (err: any) {
      pushTacticalToast("خطأ أثناء حفظ عنصر الخزنة: " + err.message);
    } finally {
      setSavingVaultItem(false);
    }
  };

  const handleAdjustVaultQty = async (item: VaultItem, delta: number) => {
    const nextQty = Math.max(0, Number(item.quantity || 0) + delta);
    const updatedList = vaultItems.map((v) =>
      v.id === item.id
        ? {
            ...v,
            quantity: nextQty,
            updated_by: currentMember?.ic_name || currentUserEmail,
            updated_at: new Date().toISOString(),
          }
        : v
    );
    setVaultItems(updatedList);

    const { error } = await supabase
      .from("vault_items")
      .update({
        quantity: nextQty,
        updated_by: currentMember?.ic_name || currentUserEmail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      await persistVaultFallback(updatedList);
    }
  };

  const handleDeleteVaultItem = async (item: VaultItem) => {
const updatedList = vaultItems.filter((v) => v.id !== item.id);
    setVaultItems(updatedList);

    const { error } = await supabase.from("vault_items").delete().eq("id", item.id);
    if (error) {
      await persistVaultFallback(updatedList);
    }
  };

  const handleUploadPhotoFromDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canUploadGalleryMedia) {
      pushTacticalToast("النشر في معرض العيلة متاح لأعضاء العيلة أو من يملك رول Gang");
      return;
    }

    if (mediaKind === "image" && !photoFile) {
      pushTacticalToast("اختر صورة من جهازك أولاً");
      return;
    }

    if (mediaKind === "video" && !videoUrl.trim()) {
      pushTacticalToast("ضع رابط الفيديو أولاً");
      return;
    }

    setUploadingPhoto(true);
    try {
      let finalImageUrl = "";

      if (photoFile) {
        const fileExt = photoFile.name.split(".").pop() || "png";
        const fileName = `anarchy-${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("gallery")
          .upload(fileName, photoFile, { cacheControl: "3600", upsert: false });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("gallery")
          .getPublicUrl(fileName);

        finalImageUrl = publicUrlData.publicUrl;
      }

      if (mediaKind === "video") {
        const autoThumb =
          videoThumbUrl.trim() ||
          finalImageUrl ||
          extractVideoThumbnail(videoUrl.trim()) ||
          "/bg-anarchy.png";
        finalImageUrl = `${autoThumb}#video=${encodeURIComponent(videoUrl.trim())}`;
      }

      const { data: insertedPhoto, error: dbError } = await supabase
        .from("gallery_photos")
        .insert({
          title:
            photoTitle.trim() ||
            (mediaKind === "video" ? "فيديو من عيلة ANARCHY" : "لقطة من عيلة ANARCHY"),
          image_url: finalImageUrl,
          uploaded_by: currentMember?.ic_name || currentUserEmail,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      if (insertedPhoto) {
        setPhotos([insertedPhoto, ...photos]);

        await sendDiscordEvent({
          title:
            mediaKind === "video"
              ? "🎬 تم نشر فيديو جديد في معرض العيلة"
              : "📸 تم رفع صورة جديدة لألبوم العيلة",
          description:
            mediaKind === "video"
              ? `${photoTitle.trim() || "فيديو"} — ${videoUrl.trim()}`
              : photoTitle.trim() || "لقطة جديدة في ألبوم العيلة",
          color: mediaKind === "video" ? 0xef4444 : 0x8b5cf6,
        });

        setPhotoTitle("");
        setVideoUrl("");
        setVideoThumbUrl("");
        setPhotoFile(null);
        pushTacticalToast(
          mediaKind === "video"
            ? "تم نشر الفيديو بصورته والرابط المباشر في معرض العيلة! 🎬"
            : "تم رفع الصورة ونشرها في قسم صور العيلة بنجاح!"
        );
      }
    } catch (err: any) {
      pushTacticalToast("فشل النشر: " + err.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    const target = photos.find((p) => p.id === id);
    setPhotos(photos.filter((p) => p.id !== id));
    await supabase.from("gallery_photos").delete().eq("id", id);

    await sendDiscordEvent({
      title: "🗑️ حذف عنصر من معرض العيلة",
      description: target?.title || "تم حذف عنصر من المعرض",
      color: 0xef4444,
    });
  };

  const handleSaveFamilyContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContent(true);
    await Promise.all([
      supabase.from("family_settings").upsert({
        key: "about",
        title: aboutTitle,
        content: aboutContent,
        updated_at: new Date().toISOString(),
      }),
      supabase.from("family_settings").upsert({
        key: "rules",
        title: rulesTitle,
        content: rulesContent,
        updated_at: new Date().toISOString(),
      }),
    ]);
    setSavingContent(false);

    await sendDiscordEvent({
      title: "📜 تحديث نبذة وقوانين العيلة",
      description: "تم تعديل محتوى صفحة (عن العيلة) أو (القوانين) من لوحة الإدارة.",
      color: 0xf59e0b,
    });

    fetchAllData();
    pushTacticalToast("تم حفظ النبذة والقوانين بنجاح!");
  };

  const handleAddWeeklyTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const { data, error } = await supabase
      .from("weekly_tasks")
      .insert({
        title: newTaskTitle.trim(),
        points_reward: 0,
        is_active: true,
      })
      .select()
      .single();

    if (!error && data) {
      setTasks([data, ...tasks]);

      await sendDiscordEvent({
        title: "📋 إضافة تاسك أسبوعي جديد",
        description: newTaskTitle.trim(),
        color: 0x06b6d4,
      });

      setNewTaskTitle("");
    }
  };

  const handleDeleteWeeklyTask = async (task: WeeklyTask) => {
await supabase.from("task_submissions").delete().eq("task_id", task.id);
    const { error } = await supabase.from("weekly_tasks").delete().eq("id", task.id);

    if (error) {
      pushTacticalToast("حدث خطأ أثناء حذف التاسك: " + error.message);
      return;
    }

    setSubmissions(submissions.filter((s) => s.task_id !== task.id));
    setTasks(tasks.filter((t) => t.id !== task.id));

    await sendDiscordEvent({
      title: "🗑️ حذف تاسك أسبوعي",
      description: task.title,
      color: 0xef4444,
    });
  };

  const handleToggleTaskSubmission = async (task: WeeklyTask, rawMember: Member) => { const member = await ensureMemberInDb(rawMember); if (!member) return;
    const existing = submissions.find(
      (s) => s.task_id === task.id && s.member_id === member.id
    );

    if (existing) {
      await supabase.from("task_submissions").delete().eq("id", existing.id);
      setSubmissions(submissions.filter((s) => s.id !== existing.id));
      const newCount = Math.max(0, (member.tasks_completed_count || 1) - 1);
      await supabase
        .from("members")
        .update({ tasks_completed_count: newCount })
        .eq("id", member.id);
      await applyLiveDiscordMembers(
        members.map((m) =>
          m.id === member.id ? { ...m, tasks_completed_count: newCount } : m
        )
      );

      await sendDiscordEvent({
        title: "↩️ إزالة عضو من تسليم تاسك",
        color: 0xf59e0b,
        fields: [
          { name: "العضو", value: member.ic_name, inline: true },
          { name: "التاسك", value: task.title, inline: true },
        ],
      });
    } else {
      const { data: subData, error } = await supabase
        .from("task_submissions")
        .insert({
          task_id: task.id,
          member_id: member.id,
          verified_by: currentMember?.ic_name || currentUserEmail,
        })
        .select()
        .single();

      if (!error && subData) {
        setSubmissions([...submissions, subData]);
        const newCount = (member.tasks_completed_count || 0) + 1;
        await supabase
          .from("members")
          .update({ tasks_completed_count: newCount })
          .eq("id", member.id);
        await applyLiveDiscordMembers(
          members.map((m) =>
            m.id === member.id ? { ...m, tasks_completed_count: newCount } : m
          )
        );

        await sendDiscordEvent({
          title: "✅ تأكيد تسليم تاسك أسبوعي",
          color: 0x10b981,
          fields: [
            { name: "العضو", value: member.ic_name, inline: true },
            { name: "التاسك", value: task.title, inline: true },
          ],
        });
      }
    }
  };

  const handleApplicationDecision = async (
    app: Application,
    decision: "accepted" | "rejected"
  ) => {
    await supabase
      .from("applications")
      .update({
        status: decision,
        reviewed_by: currentMember?.ic_name || currentUserEmail,
      })
      .eq("id", app.id);

    setApplications(
      applications.map((a) => (a.id === app.id ? { ...a, status: decision } : a))
    );

    let roleGrantStatus = "";

    if (decision === "accepted") {
      const isClipperApp = app.why_anarchy.includes("الكليبرز");
      const assignedRoles = isClipperApp ? ["Gang", "Streamer"] : ["Gang"];
      const matchedMember = members.find(
        (m) =>
          (m.email && m.email.toLowerCase() === app.email.toLowerCase()) ||
          (m.discord_username &&
            m.discord_username.toLowerCase().replace(/^@/, "") ===
              app.discord_username.toLowerCase().replace(/^@/, ""))
      );

      await supabase.from("members").upsert(
        {
          email: app.email.toLowerCase(),
          ic_name: app.ic_name,
          discord_username: app.discord_username,
          ...(matchedMember?.discord_id ? { discord_id: matchedMember.discord_id } : {}),
          rank_name: "Gang",
          rank_order: 6,
          roles_list: assignedRoles,
          role: "member",
        },
        { onConflict: "email" }
      );

      try {
        const roleRes = await fetch("/api/sync-discord-roles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "assign_role",
            roleId: "1577858719411343510",
            discordId: matchedMember?.discord_id || "",
            discordUsername: app.discord_username,
            email: app.email,
            applicantUserId: (app as any).applicant_user_id || "",
          }),
        });
        const roleData = await roleRes.json().catch(() => ({}));
        if (roleData?.assigned) {
          roleGrantStatus = "تم منح الرول في الديسكورد تلقائياً ✓";
          pushTacticalToast(
            `تم قبول "${app.ic_name}" وإعطاؤه الرول في الديسكورد تلقائياً ✓`,
            "success",
            "تم القبول ومنح الرول 🎉"
          );
        } else {
          roleGrantStatus = `تعذر منح الرول (${roleData?.reason || "غير موجود بالسيرفر"})`;
          pushTacticalToast(
            `تم قبول "${app.ic_name}" في الموقع، لكن تعذر إعطاء رول الديسكورد: ${
              roleData?.reason || "العضو غير موجود في السيرفر"
            }`,
            "warn",
            "تنبيه رول الديسكورد"
          );
        }
      } catch {
        roleGrantStatus = "تعذر الاتصال ببوت الديسكورد";
        pushTacticalToast(
          `تم قبول "${app.ic_name}" في الموقع، لكن تعذر الاتصال ببوت الديسكورد لإعطاء الرول.`,
          "warn"
        );
      }

      fetchAllData();
    } else {
      pushTacticalToast(`تم رفض طلب "${app.ic_name}".`, "warn");
    }

    await sendDiscordEvent({
      title: decision === "accepted" ? "✅ قبول متقدم جديد" : "❌ رفض طلب انضمام",
      color: decision === "accepted" ? 0x10b981 : 0xef4444,
      fields: [
        { name: "المتقدم", value: app.ic_name, inline: true },
        { name: "الديسكورد", value: app.discord_username, inline: true },
        { name: "القسم", value: app.why_anarchy.slice(0, 80), inline: false },
        ...(roleGrantStatus
          ? [{ name: "حالة رول الديسكورد", value: roleGrantStatus, inline: false }]
          : []),
      ],
    });
  };

  const startEditingMember = (m: Member) => {
    setEditingMemberId(m.id);
    setEditIcName(m.ic_name);
    setEditRolesList(getMemberRoles(m));
    setEditRole(m.role);
    setEditDiscordUser(m.discord_username || "");
    setEditKickUrl(m.kick_or_twitch_url || "");
    setEditYoutubeUrl(m.youtube_url || "");
    setEditTiktokUrl(m.tiktok_url || "");
    setEditPoints(Number(m.points));
  };

  const toggleMemberRoleChip = (roleLabel: string) => {
    setEditRolesList((prev) => {
      if (roleLabel === "زائر") return ["زائر"];
      const withoutVisitor = prev.filter((r) => r !== "زائر");
      if (withoutVisitor.includes(roleLabel)) {
        const next = withoutVisitor.filter((r) => r !== roleLabel);
        return next.length > 0 ? next : ["زائر"];
      }
      return [...withoutVisitor, roleLabel];
    });
  };

  const saveMemberEdits = async (memberId: string) => {
    const finalRoles = editRolesList.length > 0 ? editRolesList : ["زائر"];
    const matchedConfigs = AVAILABLE_ROLES.filter((r) => finalRoles.includes(r.label));
    const highestConfig =
      [...matchedConfigs].sort((a, b) => a.order - b.order)[0] ||
      AVAILABLE_ROLES[AVAILABLE_ROLES.length - 1];


    const hasAdminRole = matchedConfigs.some((r) => r.isAdminRole);
    const computedSiteRole: "super_admin" | "admin" | "member" =
      finalRoles.includes("Dev") || finalRoles.includes("Boss")
        ? "super_admin"
        : hasAdminRole
        ? "admin"
        : editRole === "super_admin" || editRole === "admin"
        ? editRole
        : "member";

    const rawTarget = members.find((item) => item.id === (editingMemberId || memberId));
    if (!rawTarget) return;

    const dbTarget = await ensureMemberInDb(rawTarget);
    if (!dbTarget) return;

    await fetch("/api/save-member-roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: dbTarget.id,
        discordId: dbTarget.discord_id || rawTarget.discord_id || "",
        discordUsername: dbTarget.discord_username || rawTarget.discord_username || "",
        icName: editIcName.trim() || dbTarget.ic_name,
        rolesList: finalRoles,
        rankName: highestConfig.label,
        rankOrder: highestConfig.order,
      }),
    }).catch(() => null);

    const updates = {
      ic_name: editIcName.trim() || dbTarget.ic_name,
      discord_username: editDiscordUser.trim() || dbTarget.discord_username || null,
      kick_or_twitch_url: editKickUrl.trim() || null,
      youtube_url: editYoutubeUrl.trim() || null,
      tiktok_url: editTiktokUrl.trim() || null,
      points: Number(editPoints || 0),
      rank_name: highestConfig.label,
      rank_order: highestConfig.order,
      roles_list: finalRoles,
      role: computedSiteRole,
    };

    const { error } = await supabase
      .from("members")
      .update(updates)
      .eq("id", dbTarget.id);

    if (error) {
      pushTacticalToast("خطأ في حفظ التعديلات: " + error.message);
      return;
    }

    if (dbTarget.discord_id) {
      try {
        await fetch("/api/sync-discord-roles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "push",
            discordId: dbTarget.discord_id,
            rolesList: finalRoles.filter((r) => r.toLowerCase() !== "attendance manager"),
          }),
        });
      } catch {}
    }

    const updatedMembers = members
      .map((m) =>
        m.id === rawTarget.id || m.id === dbTarget.id
          ? ({ ...dbTarget, ...updates } as Member)
          : m
      )
      .sort(
        (a, b) =>
          getRoleOrderFromRoles(getMemberRoles(a), Number(a.rank_order || 99)) -
          getRoleOrderFromRoles(getMemberRoles(b), Number(b.rank_order || 99))
      );

    setMembers(updatedMembers);
    if (currentMember && (currentMember.id === rawTarget.id || currentMember.id === dbTarget.id)) {
      setCurrentMember({ ...dbTarget, ...updates } as Member);
    }

    await sendDiscordEvent({
      title: "✏️ تحديث رولات وبيانات عضو",
      color: 0x3b82f6,
      fields: [
        { name: "العضو", value: updates.ic_name, inline: true },
        { name: "الرولات الحالية", value: finalRoles.join(" + "), inline: true },
        { name: "النقاط", value: `${updates.points} PTS`, inline: true },
      ],
    });

    setEditingMemberId(null);
  };

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      (window as any).__anarchyExplicitSignOut = true;
      try {
        window.localStorage.removeItem("anarchy_sb_cookies_v1");
      } catch {}
    }
    await supabase.auth.signOut();
    router.push("/login");
  };

  const familyMembersOnly = useMemo(() => {
    const seenKeys = new Set<string>();
    return members
      .filter((m) => {
        const rList = getMemberRoles(m);
        if (!(m.rank_order < 90 && !(rList.length === 1 && rList[0] === "زائر"))) return false;
        const uniqueKey = m.discord_id
          ? `d:${m.discord_id}`
          : m.discord_username
          ? `u:${String(m.discord_username).toLowerCase()}`
          : `id:${m.id}`;
        if (seenKeys.has(uniqueKey)) return false;
        seenKeys.add(uniqueKey);
        return true;
      })
      .sort((a, b) => {
        const oa = getRoleOrderFromRoles(getMemberRoles(a), Number(a.rank_order || 99));
        const ob = getRoleOrderFromRoles(getMemberRoles(b), Number(b.rank_order || 99));
        if (oa !== ob) return oa - ob;
        const nameCmp = String(a.ic_name || "").localeCompare(String(b.ic_name || ""));
        if (nameCmp !== 0) return nameCmp;
        return String(a.discord_id || a.id).localeCompare(String(b.discord_id || b.id));
      });
  }, [members]);

  const visitorMembersOnly = useMemo(
    () =>
      members
        .filter((m) => {
          const rList = getMemberRoles(m);
          return (
            Number(m.rank_order || 99) >= 90 ||
            (rList.length === 1 && rList[0] === "زائر") ||
            rList.length === 0
          );
        })
        .sort((a, b) =>
          String(a.ic_name || "").localeCompare(String(b.ic_name || ""))
        ),
    [members]
  );

  const filteredRosterFamily = useMemo(() => {
    const q = rosterSearchQuery.trim().toLowerCase();
    if (!q) return familyMembersOnly;
    return familyMembersOnly.filter(
      (m) =>
        String(m.ic_name || "").toLowerCase().includes(q) ||
        String(m.discord_username || "").toLowerCase().includes(q) ||
        getMemberRoles(m).some((r) => String(r).toLowerCase().includes(q))
    );
  }, [familyMembersOnly, rosterSearchQuery]);

  const filteredRosterVisitors = useMemo(() => {
    const q = rosterSearchQuery.trim().toLowerCase();
    if (!q) return visitorMembersOnly;
    return visitorMembersOnly.filter(
      (v) =>
        String(v.ic_name || "").toLowerCase().includes(q) ||
        String(v.discord_username || "").toLowerCase().includes(q) ||
        "زائر".includes(q) ||
        "visitor".includes(q)
    );
  }, [visitorMembersOnly, rosterSearchQuery]);

  const filteredDropdownMembers = useMemo(() => {
    const q = memberSearchQuery.trim().toLowerCase();
    if (!q) return familyMembersOnly;
    return familyMembersOnly.filter(
      (m) =>
        m.ic_name.toLowerCase().includes(q) ||
        (m.discord_username || "").toLowerCase().includes(q) ||
        getMemberRoles(m).some((r) => r.toLowerCase().includes(q))
    );
  }, [familyMembersOnly, memberSearchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050304] flex flex-col items-center justify-center gap-5">
        <AnarchyAnimatedLogo size="lg" />
        <p className="text-xs font-black tracking-[0.28em] text-[#f5efe6] uppercase">
          ANARCHY SYNDICATE...
        </p>
      </div>
    );
  }

  const streamersList = members.filter((m) => getMemberRoles(m).includes("Streamer"));

  const sortedLeaderboard = [...familyMembersOnly].sort(
    (a, b) => Number(b.points) - Number(a.points)
  );

  const onlineCount = familyMembersOnly.filter(isMemberOnlineDiscord).length;
  const pendingAppsCount = applications.filter((a) => a.status === "pending").length;

  const navItems: {
    id: TabType;
    label: string;
    icon: any;
    familyOnly?: boolean;
    adminOnly?: boolean;
    attendanceOnly?: boolean;
  }[] = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "apply", label: "التقديم", icon: UserPlus },
    { id: "roster", label: "الأعضاء", icon: Users },
    { id: "tasks", label: "التاسك", icon: CheckSquare, familyOnly: true },
    { id: "leaderboard", label: "الليدربورد", icon: Trophy },
    { id: "shop", label: "المتجر", icon: ShoppingBag, familyOnly: true },
    { id: "vault", label: "الخزنة", icon: Vault, adminOnly: true },
    { id: "weapons", label: "لوج السلاح", icon: Crosshair, adminOnly: true },
    { id: "attendance", label: "الحضور", icon: UserCheck, attendanceOnly: true },
    { id: "tickets", label: "التيكت", icon: Ticket, familyOnly: true },
    { id: "rules", label: "القوانين", icon: Scale },
    { id: "gallery", label: "المعرض", icon: ImageIcon },
    { id: "streamers", label: "الاستريمرز", icon: Tv },
    { id: "about", label: "عن العيلة", icon: BookOpen },
  ];

  const visibleNavItems = navItems.map((item: any) => {
    const lockedForAttendance = Boolean(item.attendanceOnly && !canManageAttendance);
    const lockedForAdmin = Boolean(item.adminOnly && !isAdmin);
    const lockedForFamily = Boolean(item.familyOnly && !isFamilyMember && !isAdmin);
    return {
      ...item,
      isLocked: lockedForAttendance || lockedForAdmin || lockedForFamily,
    };
  });

  useEffect(() => {
    if (activeTab === "admin" && !isAdmin) {
      setActiveTab("home");
    } else if ((activeTab === "vault" || activeTab === "weapons") && !isAdmin) {
      setActiveTab("home");
    } else if (activeTab === "attendance" && !canManageAttendance) {
      setActiveTab("home");
    }
  }, [activeTab, isAdmin, canManageAttendance]);

  const searchableSections = [
    ...visibleNavItems,
    ...(isAdmin
      ? [
          {
            id: "admin" as TabType,
            label: "لوحة القيادة / الأدمن",
            icon: Settings,
            isLocked: false,
            lockScope: "admin" as const,
          },
        ]
      : []),
  ];

  const matchingNavSections = useMemo(() => {
    const q = navSectionSearch.trim().toLowerCase();
    if (!q) return searchableSections;
    return searchableSections.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        String(s.id).toLowerCase().includes(q)
    );
  }, [navSectionSearch, visibleNavItems, isAdmin]);

  const selectedLogMemberObj = familyMembersOnly.find(
    (m) => m.ic_name.toLowerCase() === newLogMember.trim().toLowerCase()
  );

  const getMemberAttendanceKey = (m: Member) => String(m.discord_id || m.id);

  const activeAttendancePayload = useMemo(() => {
    const settingRow = settingsMap[`attendance_${selectedAttendanceDate}`];
    if (!settingRow?.content) {
      return {
        date: selectedAttendanceDate,
        updatedAt: null as string | null,
        records: {} as Record<
          string,
          {
            status: "present" | "absent";
            reason?: string;
            memberName: string;
            discordUsername?: string;
            markedBy: string;
            updatedAt: string;
          }
        >,
      };
    }
    try {
      const parsed = JSON.parse(settingRow.content);
      return {
        date: parsed.date || selectedAttendanceDate,
        updatedAt: parsed.updatedAt || settingRow.updated_at || null,
        records: parsed.records || {},
      };
    } catch {
      return { date: selectedAttendanceDate, updatedAt: null, records: {} };
    }
  }, [settingsMap, selectedAttendanceDate]);

  const handleSaveMemberAttendance = async (
    member: Member,
    status: "present" | "absent" | "clear",
    reasonText?: string
  ) => {
    if (!canManageAttendance) return;
    const cleanReason = (reasonText || "").trim();
    if (status === "absent" && !cleanReason) {
      pushTacticalToast("خانة سبب الغياب إجبارية! اكتب سبب عدم حضور الشخص أولاً.", "error", "سبب الغياب مطلوب");
      return;
    }

    const mKey = getMemberAttendanceKey(member);
    setSavingAttendanceId(mKey);
    try {
      const actorName =
        currentMember?.ic_name ||
        currentMember?.discord_username ||
        currentUserEmail ||
        "Attendance Manager";
      const nowIso = new Date().toISOString();

      const nextRecords = { ...activeAttendancePayload.records };
      if (status === "clear") {
        delete nextRecords[mKey];
      } else {
        nextRecords[mKey] = {
          status,
          ...(status === "absent" ? { reason: cleanReason } : {}),
          memberName: member.ic_name || member.discord_username || "عضو",
          discordUsername: member.discord_username || "",
          markedBy: actorName,
          updatedAt: nowIso,
        };
      }

      const nextPayload = {
        date: selectedAttendanceDate,
        updatedAt: nowIso,
        records: nextRecords,
      };

      const settingKey = `attendance_${selectedAttendanceDate}`;
      const settingTitle = `سجل الحضور اليومي — ${selectedAttendanceDate}`;
      const serialized = JSON.stringify(nextPayload);

      const { error } = await supabase.from("family_settings").upsert({
        key: settingKey,
        title: settingTitle,
        content: serialized,
        updated_at: nowIso,
      });

      if (error) {
        pushTacticalToast("تعذر حفظ الحالة: " + error.message, "error");
        return;
      }

      setSettingsMap((prev) => ({
        ...prev,
        [settingKey]: {
          ...(prev[settingKey] || {}),
          key: settingKey,
          title: settingTitle,
          content: serialized,
          updated_at: nowIso,
        },
      }));

      if (status === "clear") {
        if (absentDraftMemberId === mKey) {
          setAbsentDraftMemberId(null);
          setAbsentReasonInput("");
        }
        pushTacticalToast(`تم إلغاء تسجيل (${member.ic_name}) وإعادته إلى لم يُسجل.`, "warn");
      } else if (status === "absent") {
        setAbsentDraftMemberId(null);
        setAbsentReasonInput("");
        pushTacticalToast(`تم تسجيل غياب (${member.ic_name}) مع السبب.`, "warn");
      } else {
        if (absentDraftMemberId === mKey) {
          setAbsentDraftMemberId(null);
          setAbsentReasonInput("");
        }
        pushTacticalToast(`تم تسجيل حضور (${member.ic_name}) ✓`);
      }
    } finally {
      setSavingAttendanceId(null);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen text-[#f5efe6] relative overflow-x-clip">
      {/* 1. الخلفية السينمائية */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,#3b070a_0%,#120406_45%,#050203_100%)]" />
      <img
        src={siteBgUrl}
        alt=""
        fetchPriority="high"
        decoding="async"
        onError={() => {
          if (siteBgUrl !== "/bg-anarchy.png") {
            setSiteBgUrl("/bg-anarchy.png");
          }
        }}
        className="fixed inset-0 w-full h-full object-cover object-center z-0 pointer-events-none opacity-90"
      />
      <div
        className={`fixed inset-0 z-0 pointer-events-none transition-all duration-700 ${
          false
            ? "bg-gradient-to-b from-red-950/60 via-black/50 to-black/90"
            : activeTab === "home"
            ? "bg-gradient-to-b from-black/45 via-black/35 to-black/88"
            : "bg-[#070304]/80 backdrop-blur-[8px]"
        }`}
      />

      {/* نظام إشعارات Dynamic Island منبثق من شريط لوحة القيادة */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 w-[calc(100vw-1.5rem)] max-w-md pointer-events-none">
        <AnimatePresence>
          {tacticalToasts.map((toast) => {
            const isErr = toast.type === "error";
            const isWarn = toast.type === "warn";
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: -24, scaleX: 0.48, scaleY: 0.55 }}
                animate={{ opacity: 1, y: 0, scaleX: 1, scaleY: 1 }}
                exit={{ opacity: 0, y: -20, scaleX: 0.45, scaleY: 0.5 }}
                transition={{ type: "spring", stiffness: 440, damping: 28, mass: 0.72 }}
                className={`pointer-events-auto anarchy-dynamic-island relative w-full overflow-hidden rounded-[28px] px-4 py-3.5 ${
                  isErr
                    ? "border-red-500/65 text-red-100"
                    : isWarn
                    ? "border-amber-500/65 text-amber-100"
                    : "border-emerald-500/55 text-emerald-50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-1/3 rounded-full ${
                    isErr ? "bg-red-500" : isWarn ? "bg-amber-400" : "bg-emerald-400"
                  }`}
                />
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isErr
                        ? "bg-red-500/20 border-red-500/40 text-red-400"
                        : isWarn
                        ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                        : "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                    }`}
                  >
                    {isErr ? (
                      <XCircle className="w-5 h-5" />
                    ) : isWarn ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[10px] font-black tracking-wider uppercase ${
                        isErr
                          ? "text-red-400"
                          : isWarn
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {toast.title}
                    </p>
                    <p className="text-xs font-bold text-white/95 leading-relaxed whitespace-pre-line mt-0.5">
                      {toast.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTacticalToasts((prev) => prev.filter((t) => t.id !== toast.id))
                    }
                    className="text-white/40 hover:text-white cursor-pointer p-0.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 4.8, ease: "linear" }}
                  style={{ transformOrigin: "right" }}
                  className={`absolute bottom-0 left-0 right-0 h-[2px] ${
                    isErr
                      ? "bg-red-500"
                      : isWarn
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                  }`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* 2. الهيدر العلوي الجبار */}

<header className="sticky top-2.5 z-40 max-w-[1640px] mx-auto px-3 sm:px-6 space-y-2.5 overflow-visible">
        {/* المستوى العلوي: البراند يمين + زر لوحة القيادة الفخم في المنتصف + حساب العضو يسار */}
        <div className="relative isolate rounded-full bg-[#090203]/95 backdrop-blur-2xl border border-red-500/30 shadow-[0_18px_45px_rgba(0,0,0,0.9),0_0_30px_rgba(220,38,38,0.2),inset_0_1px_0_rgba(255,255,255,0.16)] px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3 overflow-visible">
          {/* خلفية البانر مدمجة داخل شريط لوحة القيادة */}
          <div className="pointer-events-none absolute inset-0 z-0 rounded-full overflow-hidden">
            <img
              src="/anarchy-banner.png"
              alt=""
              draggable={false}
              className="w-full h-full object-cover object-center opacity-85 scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090203]/80 via-[#090203]/45 to-[#090203]/80" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/50" />
          </div>
          <div className="pointer-events-none absolute z-20 top-0 left-1/2 -translate-x-1/2 w-2/3 h-[1.5px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />

          {/* يمين: اللوجو الدموي واسم العيلة */}
          <button
            onClick={() => {
              setActiveTab("home");
              setMoreMenuOpen(false);
            }}
            className="relative z-10 flex items-center gap-3 shrink-0 cursor-pointer group"
          >
            <div className="relative">
              <div className="absolute -inset-1 rounded-full bg-red-600/35 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
              <AnarchyAnimatedLogo size="sm" />
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-sm sm:text-base tracking-[0.14em] anarchy-cream-letter group-hover:text-red-400 transition-colors leading-none">
                  ANARCHY
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              </div>
              <span className="text-[8px] font-black tracking-[0.24em] text-[#d7c7b0]/75 uppercase block mt-0.5">
                KAYAN • SYNDICATE
              </span>
            </div>
          </button>

          {/* منتصف: زر داش الأدمن الملكي (Command Center) */}
          {isAdmin ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setActiveTab("admin");
                setMoreMenuOpen(false);
              }}
              className={`group relative z-10 overflow-hidden px-5 sm:px-7 py-2 rounded-full flex items-center gap-2.5 cursor-pointer transition-all shrink-0 border ${
                activeTab === "admin"
                  ? "bg-gradient-to-r from-[#fff7e8] via-[#f3dfc1] to-[#dab888] text-[#140709] border-white shadow-[0_0_32px_rgba(243,223,193,0.55)]"
                  : "bg-gradient-to-r from-[#2b080e] via-[#4a0d16] to-[#23060b] hover:from-[#3d0b14] hover:via-[#63111d] hover:to-[#32080f] text-[#fff7e8] border-amber-400/45 shadow-[0_8px_28px_rgba(220,38,38,0.42),inset_0_1px_0_rgba(255,247,232,0.22)]"
              }`}
            >
              {/* لمعة ضوئية عابرة على زر الأدمن */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              <span
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${
                  activeTab === "admin"
                    ? "bg-red-600 text-white"
                    : "bg-gradient-to-br from-amber-400 to-red-600 text-[#120406] shadow-[0_0_12px_rgba(251,191,36,0.6)]"
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
              </span>

              <div className="relative z-10 text-right leading-none">
                <span className="text-xs sm:text-[13px] font-black tracking-wide block">
                  لوحة القيادة
                </span>
                <span
                  className={`text-[8px] font-black tracking-[0.2em] uppercase block mt-0.5 ${
                    activeTab === "admin" ? "text-red-700" : "text-amber-300/85"
                  }`}
                >
                  COMMAND CENTER
                </span>
              </div>

              {pendingAppsCount > 0 && (
                <span className="relative z-10 bg-amber-400 text-[#140709] text-[10px] font-black px-2 py-0.5 rounded-full shadow-[0_0_12px_rgba(251,191,36,0.8)] animate-pulse">
                  {pendingAppsCount}
                </span>
              )}
            </motion.button>
          ) : (
            <div className="relative z-10 hidden md:flex items-center gap-2 px-4 py-1 rounded-full bg-white/[0.03] border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-black tracking-[0.22em] text-[#d7c7b0]/75 uppercase">
                ANARCHY OFFICIAL PORTAL
              </span>
            </div>
          )}

          {/* يسار: بطاقة الهوية + زر الخروج */}
          <div className="relative z-10 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => currentMember && setDossierMember(currentMember)}
              title="عرض بطاقة هويتك (Syndicate ID)"
              className="hidden sm:flex items-center gap-2.5 bg-black/75 hover:bg-black/95 border border-[#f5efe6]/18 hover:border-red-400/60 pl-3.5 pr-1.5 py-1 rounded-full cursor-pointer transition-all shrink-0"
            >
              {currentMember?.avatar_url ? (
                <img
                  src={currentMember.avatar_url}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover border border-red-500/70"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-red-950 border border-red-500/50 flex items-center justify-center text-[11px] font-black text-red-400">
                  {(currentMember?.ic_name || currentUserEmail).charAt(0).toUpperCase()}
                </div>
              )}
              <div className="text-right leading-tight">
                <span className="text-[11px] font-black text-white block max-w-[105px] truncate">
                  {currentMember?.discord_username || currentMember?.ic_name || currentUserEmail.split("@")[0]}
                </span>
                <span className="text-[9px] font-black text-red-400 block max-w-[105px] truncate">
                  {currentMemberRoles.join(" • ")}
                </span>
              </div>
            </button>

            <button
              onClick={handleLogout}
              title="تسجيل الخروج"
              className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-black/65 border border-white/12 hover:border-red-500/50 text-zinc-300 hover:text-red-400 transition-all cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full bg-[#f5efe6] text-[#120809] font-black cursor-pointer shrink-0"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* المستوى السفلي: شريط الأقسام المكبّر والمُلوّن مع أنيميشن عند الوقوف على أي قسم */}
        <nav className="hidden lg:flex items-center justify-between gap-1.5 rounded-[24px] bg-gradient-to-b from-[#130508]/95 to-[#080203]/98 backdrop-blur-2xl border border-[#f3dfc1]/18 shadow-[0_18px_42px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,247,232,0.1)] px-3 py-2">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id && !item.isLocked;

            const palette: Record<
              string,
              {
                chip: string;
                hoverBg: string;
                hoverBorder: string;
                hoverGlow: string;
                underline: string;
                activeBg: string;
                activeText: string;
              }
            > = {
              home: {
                chip: "bg-red-500/20 text-red-400",
                hoverBg: "hover:bg-red-950/40",
                hoverBorder: "hover:border-red-500/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(239,68,68,0.28)]",
                underline: "via-red-400",
                activeBg:
                  "from-[#fff7e8] via-[#f3dfc1] to-[#dab888] border-white shadow-[0_6px_22px_rgba(243,223,193,0.42)]",
                activeText: "text-[#140709]",
              },
              apply: {
                chip: "bg-rose-500/20 text-rose-400",
                hoverBg: "hover:bg-rose-950/40",
                hoverBorder: "hover:border-rose-500/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(244,63,94,0.28)]",
                underline: "via-rose-400",
                activeBg:
                  "from-rose-500 via-red-600 to-red-800 border-rose-300/60 shadow-[0_6px_22px_rgba(225,29,72,0.5)]",
                activeText: "text-white",
              },
              roster: {
                chip: "bg-amber-500/20 text-amber-300",
                hoverBg: "hover:bg-amber-950/35",
                hoverBorder: "hover:border-amber-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(245,158,11,0.28)]",
                underline: "via-amber-300",
                activeBg:
                  "from-amber-300 via-amber-500 to-amber-700 border-amber-200/70 shadow-[0_6px_22px_rgba(245,158,11,0.45)]",
                activeText: "text-[#140902]",
              },
              tasks: {
                chip: "bg-emerald-500/20 text-emerald-400",
                hoverBg: "hover:bg-emerald-950/35",
                hoverBorder: "hover:border-emerald-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(16,185,129,0.28)]",
                underline: "via-emerald-400",
                activeBg:
                  "from-emerald-400 via-emerald-600 to-emerald-800 border-emerald-200/60 shadow-[0_6px_22px_rgba(16,185,129,0.45)]",
                activeText: "text-white",
              },
              leaderboard: {
                chip: "bg-yellow-400/20 text-yellow-300",
                hoverBg: "hover:bg-yellow-950/35",
                hoverBorder: "hover:border-yellow-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(250,204,21,0.28)]",
                underline: "via-yellow-300",
                activeBg:
                  "from-yellow-300 via-amber-400 to-orange-600 border-yellow-200/70 shadow-[0_6px_22px_rgba(250,204,21,0.45)]",
                activeText: "text-[#160a02]",
              },
              shop: {
                chip: "bg-violet-500/20 text-violet-300",
                hoverBg: "hover:bg-violet-950/40",
                hoverBorder: "hover:border-violet-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(139,92,246,0.28)]",
                underline: "via-violet-400",
                activeBg:
                  "from-violet-500 via-purple-600 to-indigo-800 border-violet-300/60 shadow-[0_6px_22px_rgba(139,92,246,0.48)]",
                activeText: "text-white",
              },
              vault: {
                chip: "bg-orange-400/20 text-orange-300",
                hoverBg: "hover:bg-orange-950/35",
                hoverBorder: "hover:border-orange-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(251,146,60,0.28)]",
                underline: "via-orange-300",
                activeBg:
                  "from-amber-200 via-yellow-500 to-amber-700 border-amber-100/70 shadow-[0_6px_22px_rgba(217,119,6,0.48)]",
                activeText: "text-[#140802]",
              },
              weapons: {
                chip: "bg-orange-500/20 text-orange-400",
                hoverBg: "hover:bg-orange-950/40",
                hoverBorder: "hover:border-orange-500/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(249,115,22,0.28)]",
                underline: "via-orange-400",
                activeBg:
                  "from-orange-500 via-red-600 to-red-900 border-orange-300/60 shadow-[0_6px_22px_rgba(234,88,12,0.5)]",
                activeText: "text-white",
              },
              attendance: {
                chip: "bg-[#f5efe6]/15 text-[#f5efe6]",
                hoverBg: "hover:bg-red-950/45",
                hoverBorder: "hover:border-[#f5efe6]/45",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(245,239,230,0.25)]",
                underline: "via-[#f5efe6]",
                activeBg:
                  "from-[#fffdf9] via-[#f5efe6] to-[#dfd0b8] border-white/80 shadow-[0_6px_22px_rgba(245,239,230,0.45)]",
                activeText: "text-[#120809]",
              },
              tickets: {
                chip: "bg-cyan-500/20 text-cyan-300",
                hoverBg: "hover:bg-cyan-950/40",
                hoverBorder: "hover:border-cyan-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(6,182,212,0.28)]",
                underline: "via-cyan-300",
                activeBg:
                  "from-cyan-400 via-sky-500 to-blue-700 border-cyan-200/60 shadow-[0_6px_22px_rgba(6,182,212,0.45)]",
                activeText: "text-white",
              },
              rules: {
                chip: "bg-sky-500/20 text-sky-300",
                hoverBg: "hover:bg-sky-950/40",
                hoverBorder: "hover:border-sky-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(56,189,248,0.28)]",
                underline: "via-sky-300",
                activeBg:
                  "from-sky-400 via-blue-600 to-indigo-800 border-sky-200/60 shadow-[0_6px_22px_rgba(59,130,246,0.45)]",
                activeText: "text-white",
              },
              gallery: {
                chip: "bg-pink-500/20 text-pink-300",
                hoverBg: "hover:bg-pink-950/40",
                hoverBorder: "hover:border-pink-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(236,72,153,0.28)]",
                underline: "via-pink-300",
                activeBg:
                  "from-pink-500 via-rose-600 to-rose-800 border-pink-200/60 shadow-[0_6px_22px_rgba(236,72,153,0.48)]",
                activeText: "text-white",
              },
              streamers: {
                chip: "bg-fuchsia-500/20 text-fuchsia-300",
                hoverBg: "hover:bg-fuchsia-950/40",
                hoverBorder: "hover:border-fuchsia-400/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(217,70,239,0.28)]",
                underline: "via-fuchsia-300",
                activeBg:
                  "from-fuchsia-500 via-purple-600 to-purple-900 border-fuchsia-200/60 shadow-[0_6px_22px_rgba(192,38,211,0.48)]",
                activeText: "text-white",
              },
              about: {
                chip: "bg-[#f3dfc1]/20 text-[#f3dfc1]",
                hoverBg: "hover:bg-[#f3dfc1]/12",
                hoverBorder: "hover:border-[#f3dfc1]/40",
                hoverGlow: "group-hover:shadow-[0_0_20px_rgba(243,223,193,0.25)]",
                underline: "via-[#f3dfc1]",
                activeBg:
                  "from-[#f3dfc1] via-[#dab888] to-[#b88c54] border-[#fff7e8]/80 shadow-[0_6px_22px_rgba(218,184,136,0.45)]",
                activeText: "text-[#140804]",
              },
            };

            const tone = palette[item.id] || palette.home;

            return (
              <motion.button
                key={item.id}
                whileHover={{ y: -2.5, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={() => {
                  if (item.isLocked) {
                    showLockedNotice(item.label, item.lockScope);
                    return;
                  }
                  setActiveTab(item.id);
                  setMoreMenuOpen(false);
                }}
                title={
                  item.isLocked
                    ? item.lockScope === "family"
                      ? `${item.label} (مقفول — لأعضاء العيلة فقط)`
                      : `${item.label} (مقفول — للإدارة فقط)`
                    : item.label
                }
                className={`group relative overflow-hidden flex-1 justify-center px-2 py-2.5 rounded-2xl text-xs xl:text-[12.5px] font-black flex items-center gap-1.5 whitespace-nowrap border transition-colors duration-200 cursor-pointer ${
                  item.isLocked
                    ? "border-transparent text-zinc-400/80 hover:text-amber-300 hover:bg-red-950/30 hover:border-amber-500/30"
                    : active
                    ? `border-transparent ${tone.activeText}`
                    : `border-transparent text-[#f5efe6]/90 hover:text-white ${tone.hoverBg} ${tone.hoverBorder} ${tone.hoverGlow}`
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="topNavPill"
                    transition={{ type: "spring", stiffness: 360, damping: 25, mass: 0.72 }}
                    className={`absolute inset-0 rounded-full bg-gradient-to-b border overflow-hidden shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.55)] ${tone.activeBg}`}
                  >
                    <span className="pointer-events-none absolute inset-x-2 top-0 h-[45%] rounded-full bg-gradient-to-b from-white/35 to-transparent" />
                  </motion.div>
                )}

                {/* خط إضاءة سفلي يظهر بنعومة عند الوقوف بالماوس على القسم */}
                {!active && !item.isLocked && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-0 inset-x-2 h-[2px] bg-gradient-to-r from-transparent ${tone.underline} to-transparent opacity-0 scale-x-50 group-hover:opacity-100 group-hover:scale-x-100 transition-all duration-300`}
                  />
                )}

                <span
                  className={`relative z-10 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                    item.isLocked
                      ? "bg-white/5 text-zinc-500"
                      : active
                      ? "bg-black/20 text-current"
                      : tone.chip
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                </span>
                <span className="relative z-10 transition-transform duration-200 group-hover:-translate-x-0.5">
                  {item.label}
                </span>
                {item.isLocked && (
                  <Lock className="relative z-10 w-3 h-3 text-amber-400/90 shrink-0" />
                )}
              </motion.button>
            );
          })}
        </nav>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden mt-2 rounded-3xl bg-[#110507]/98 backdrop-blur-2xl border border-[#f5efe6]/20 shadow-[0_25px_60px_rgba(0,0,0,0.92)] p-4 space-y-3"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id && !item.isLocked;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.isLocked) {
                          showLockedNotice(item.label, item.lockScope);
                          return;
                        }
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`px-3.5 py-3 rounded-2xl text-xs font-black flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        item.isLocked
                          ? "bg-black/40 border border-white/10 text-zinc-400"
                          : active
                          ? "btn-cream-ivory"
                          : "bg-white/[0.04] border border-white/10 text-[#f5efe6]/85 hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? "text-red-600" : "text-red-400"}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.isLocked && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    if (currentMember) setDossierMember(currentMember);
                  }}
                  className="text-xs font-bold text-[#f5efe6] hover:text-red-400 transition-colors cursor-pointer"
                >
                  {currentMember?.ic_name || currentUserEmail}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-xl bg-red-950/70 border border-red-500/40 text-xs font-black text-red-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* =================================================================== */}
      {/* زرار الديسكورد والدعم الثابت أسفل اليمين                            */}
      {/* =================================================================== */}
      <div
        onMouseEnter={() => setFloatingOpen(true)}
        onMouseLeave={() => setFloatingOpen(false)}
        className="fixed bottom-6 right-6 z-50 flex flex-col items-start gap-2.5"
      >
        <AnimatePresence>
          {floatingOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="w-72 anarchy-glass rounded-[26px] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-[#f5efe6]/25 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-black text-white">ANARCHY QUICK HUB</span>
                </div>
                <span className="text-[10px] font-bold text-red-400">بوابة التواصل</span>
              </div>

              <a
                href={FAMILY_DISCORD_INVITE}
                target="_blank"
                rel="noreferrer"
                className="w-full btn-cream-ivory py-3 px-3.5 rounded-2xl text-xs font-black flex items-center justify-between gap-2 transition-transform hover:scale-[1.02]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#5865F2] text-white flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="text-right">
                    <span className="block text-[#120809] font-black">
                      سيرفر ديسكورد العيلة
                    </span>
                    <span className="block text-[10px] text-[#120809]/70 font-bold">
                      اضغط للدخول إلى السيرفر الرسمي
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#120809] shrink-0" />
              </a>

              <div className="p-3 rounded-2xl bg-black/70 border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <MessageSquareWarning className="w-4 h-4 text-red-400 shrink-0" />
                  <span>واجهتك مشكلة؟ تواصل معي</span>
                </div>
                <p className="text-[11px] text-[#e6dccb]/85 leading-relaxed">
                  حسابي على ديسكورد:{" "}
                  <strong dir="ltr" className="text-white font-black">
                    @{SUPPORT_DISCORD_TAG}
                  </strong>
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopySupportDiscord}
                    className="flex-1 btn-cream-crimson py-2 px-3 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedContact ? "تم نسخ اليوزر ✓" : "انسخ اليوزر"}</span>
                  </button>

                  {SUPPORT_DISCORD_USER_ID && (
                    <a
                      href={`https://discord.com/users/${SUPPORT_DISCORD_USER_ID}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-cream-ghost py-2 px-3 rounded-xl text-[11px] font-black"
                    >
                      فتح الشات
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={() => setFloatingOpen((prev) => !prev)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          animate={{
            boxShadow: [
              "0 10px 28px rgba(220, 38, 38, 0.30)",
              "0 12px 38px rgba(239, 68, 68, 0.65)",
              "0 10px 28px rgba(220, 38, 38, 0.30)",
            ],
          }}
          transition={{
            boxShadow: { duration: 2.8, repeat: Infinity, ease: "easeInOut" },
          }}
          className="group relative overflow-hidden flex items-center gap-2.5 pl-4 pr-2.5 py-2 rounded-full bg-gradient-to-l from-[#1c070a]/95 to-[#0b0405]/95 border border-[#f5efe6]/35 hover:border-red-400 cursor-pointer backdrop-blur-xl transition-colors"
        >
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-140%", "240%"] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              repeatDelay: 1.8,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12"
          />

          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-red-500 animate-ping" />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-red-500" />

          <AnarchyAnimatedLogo size="sm" />
          <div className="text-right relative z-10">
            <span className="block text-[11px] font-black text-[#fbf7f0] leading-tight">
              ديسكورد & الدعم
            </span>
            <span className="block text-[9px] font-bold text-red-400">ANARCHY HUB</span>
          </div>
        </motion.button>
      </div>

      {/* 3. محتوى الصفحات */}
      <main className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 pb-24 overflow-x-clip">
        <AnimatePresence initial={false} custom={tabDirection}>
          <motion.div
            ref={mainMotionRef}
            key={activeTab}
            custom={tabDirection}
            variants={linearSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {/* ============================================================= */}
            {/* 0. صفحة HOME                                                   */}
            {/* ============================================================= */}
            {activeTab === "home" && (
              <section className="min-h-[calc(100vh-7.5rem)] flex flex-col items-center justify-center text-center px-4 py-6">
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 max-w-3xl w-full rounded-full bg-[#090405]/85 backdrop-blur-2xl border border-red-500/35 shadow-[0_10px_35px_rgba(220,38,38,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] p-1.5 flex items-center gap-2 overflow-hidden"
                >
                  <style>{`
                    @keyframes anarchySeamlessMarquee {
                      0% { transform: translate3d(0%, 0, 0); }
                      100% { transform: translate3d(-50%, 0, 0); }
                    }
                    .anarchy-seamless-track {
                      display: flex;
                      width: max-content;
                      will-change: transform;
                      animation: anarchySeamlessMarquee 26s linear infinite;
                    }
                  `}</style>

                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-l from-red-600 to-red-800 text-white shadow-[0_0_18px_rgba(220,38,38,0.55)] shrink-0 z-10">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                    </span>
                    <span className="text-[11px] font-black tracking-wide">
                      آخر الأخبار
                    </span>
                  </div>

                  <div
                    dir="ltr"
                    style={{
                      maskImage:
                        "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)",
                    }}
                    className="relative flex-1 overflow-hidden anarchy-ticker-fade py-1"
                  >
                    <div className="anarchy-seamless-track">
                      {[0, 1].map((loopIdx) => (
                        <div
                          key={loopIdx}
                          dir="rtl"
                          className="flex items-center shrink-0"
                        >
                          {Array.from({ length: 4 }).map((_, repIdx) =>
                            (
                              alertMessage ||
                              "مرحباً بكم في البوابة الرسمية لعيلة ANARCHY SYNDICATE"
                            )
                              .split("|")
                              .filter((s) => s.trim().length > 0)
                              .map((item, idx) => (
                                <span
                                  key={`${loopIdx}-${repIdx}-${idx}`}
                                  className="inline-flex items-center gap-3 px-4 text-xs font-bold text-[#f5efe6] whitespace-nowrap"
                                >
                                  <span>{item.trim()}</span>
                                  <span className="text-red-500 text-[10px]">◆</span>
                                </span>
                              ))
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    dir="ltr"
                    className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[9px] font-black tracking-[0.22em] text-red-300/85 uppercase shrink-0"
                  >
                    <Flame className="w-3 h-3 text-red-500" />
                    <span>ANARCHY LIVE</span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.65 }}
                  className="mb-3"
                >
                  <AnarchyAnimatedLogo size="lg" />
                </motion.div>

                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-[#f5efe6]/25 text-[11px] font-black tracking-[0.26em] text-[#f5efe6] uppercase mb-4">
                  <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  <span>KAYAN CFW • OFFICIAL SYNDICATE</span>
                </div>

                {/* شكل ANARCHY FAMILY المتحرك حرف بحرف مع نقط الدم عند الوقوف على الحرف */}
                <AnarchyHeroTitle />

                <p className="max-w-2xl text-sm sm:text-lg text-[#f5efe6] font-bold leading-relaxed mt-2 mb-9 drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] relative z-30">
                  القوة، الولاء، والسيطرة الكاملة في المدينة. انضم إلى صفوف عيلة{" "}
                  <span className="text-white font-black">ANARCHY</span> أو انضم لفريق{" "}
                  <span className="text-red-400 font-black">الكليبرز وصنّاع المحتوى</span> لتوثيق أقوى لحظاتنا.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-5 w-full max-w-2xl relative z-30">
                  <motion.button
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => goToApply("family")}
                    className="w-full sm:w-1/2 btn-cream-ivory animate-sheen py-5 px-7 rounded-[26px] flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 text-right">
                      <div className="w-12 h-12 rounded-2xl bg-[#120809] text-[#fbf7f0] flex items-center justify-center shrink-0 shadow-lg">
                        <Shield className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <span className="block text-base sm:text-lg font-black text-[#120809]">
                          قدّم على دخول العيلة
                        </span>
                        <span className="block text-[11px] font-bold text-[#120809]/75">
                          انضم لصفوف مقاتلي ANARCHY
                        </span>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-[#120809] group-hover:-translate-x-1 transition-transform shrink-0" />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03, y: -4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => goToApply("clippers")}
                    className="w-full sm:w-1/2 btn-cream-crimson animate-sheen py-5 px-7 rounded-[26px] flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5 text-right">
                      <div className="w-12 h-12 rounded-2xl bg-[#fbf7f0] text-[#120809] flex items-center justify-center shrink-0 shadow-lg">
                        <Scissors className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <span className="block text-base sm:text-lg font-black text-[#fbf7f0]">
                          قدّم على قسم الكليبرز
                        </span>
                        <span className="block text-[11px] font-bold text-[#fbf7f0]/85">
                          مونتاج، لقطات، وصناعة محتوى
                        </span>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-[#fbf7f0] group-hover:-translate-x-1 transition-transform shrink-0" />
                  </motion.button>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 sm:gap-8 px-6 py-4 rounded-3xl anarchy-glass max-w-xl w-full relative z-30">
                  <div>
                    <span className="text-xl sm:text-2xl font-black text-white block">
                      {familyMembersOnly.length}
                    </span>
                    <span className="text-[11px] font-bold text-[#e6dccb]/80">أعضاء العيلة</span>
                  </div>
                  <div className="border-x border-white/15">
                    <span className="text-xl sm:text-2xl font-black text-emerald-400 block">
                      {onlineCount}
                    </span>
                    <span className="text-[11px] font-bold text-[#e6dccb]/80">أونلاين الآن</span>
                  </div>
                  <div>
                    <span className="text-xl sm:text-2xl font-black text-red-400 block">
                      {photos.length}
                    </span>
                    <span className="text-[11px] font-bold text-[#e6dccb]/80">لقطة موثقة</span>
                  </div>
                </div>
              </section>
            )}

            {/* ============================================================= */}
            {/* 1. أعضاء العيلة + زر بطاقة الهوية (Syndicate ID)              */}
            {/* ============================================================= */}
            {activeTab === "roster" && (
              <div className="space-y-6">
                <div className="anarchy-glass rounded-[34px] p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div>
                    <span className="text-[11px] font-black text-red-400 tracking-[0.25em] uppercase">
                      HIERARCHY & ROSTER
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-black text-white mt-1">
                      قيادات وأعضاء عيلة <span className="text-red-500">ANARCHY</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-[#e6dccb]/80 mt-1">
                      مرتبين حسب الرتبة الرسمية، مع عرض كافة رولات كل عضو وبطاقة هويته العسكرية/الإجرامية
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-4 py-3 rounded-2xl bg-black/55 border border-white/15 text-center">
                      <span className="text-lg font-black text-emerald-400 block">
                        {onlineCount}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-300">Online Discord</span>
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-black/55 border border-red-500/30 text-center">
                      <span className="text-lg font-black text-[#f5efe6] block">
                        {familyMembersOnly.length}
                      </span>
                      <span className="text-[10px] font-bold text-red-300">أعضاء العيلة</span>
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-black/55 border border-slate-500/30 text-center">
                      <span className="text-lg font-black text-slate-200 block">
                        {visitorMembersOnly.length}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">الزوار</span>
                    </div>
                  </div>
                </div>

                {/* شريط البحث عن اسم العضو أو الزائر أو الرول */}
                <div className="anarchy-glass rounded-[24px] p-3.5 flex items-center gap-3 border border-white/15">
                  <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400 shrink-0">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={rosterSearchQuery}
                    onChange={(e) => setRosterSearchQuery(e.target.value)}
                    placeholder="ابحث باسم العضو، يوزر الديسكورد، أو الرول (مثال: Sultan, Dev, Gang, زائر)..."
                    className="flex-1 bg-transparent text-xs sm:text-sm font-bold text-white placeholder:text-zinc-400 outline-none"
                  />
                  {rosterSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setRosterSearchQuery("")}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-black text-zinc-200 cursor-pointer shrink-0"
                    >
                      مسح ✕
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredRosterFamily.map((member) => {
                    const memberRoles = getMemberRoles(member);
                    const isBoss =
                      member.rank_order === 1 || memberRoles.includes("Boss");
                    const isOnline = isMemberOnlineDiscord(member);
                    const activeWarns = warns.filter((w) => w.member_id === member.id);

                    return (
                      <SpotlightCard
                        key={member.id}
                        className={`rounded-[30px] p-6 ${
                          isBoss ? "boss-glass" : "anarchy-glass"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="flex items-center gap-3.5">
                            <div className="relative shrink-0">
                              {member.avatar_url ? (
                                <img
                                  src={member.avatar_url}
                                  alt={member.ic_name}
                                  className={`w-14 h-14 rounded-2xl object-cover border-2 ${
                                    isBoss ? "border-amber-400" : "border-[#f5efe6]/40"
                                  }`}
                                />
                              ) : (
                                <div
                                  className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl ${
                                    isBoss
                                      ? "bg-amber-500/20 text-amber-300 border border-amber-400/50"
                                      : "bg-red-950/70 border border-red-500/35 text-red-400"
                                  }`}
                                >
                                  {member.ic_name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span
                                className={`absolute -bottom-1 -left-1 w-4 h-4 rounded-full border-2 border-[#090506] ${
                                  isOnline
                                    ? "bg-emerald-500 shadow-[0_0_10px_#10b981]"
                                    : "bg-zinc-600"
                                }`}
                              />
                            </div>

                            <div>
                              <div className="flex items-center gap-1.5">
                                <h3 className="font-black text-base text-white">
                                  {member.ic_name}
                                </h3>
                                {isBoss && <Crown className="w-4 h-4 text-amber-400" />}
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {[...memberRoles]
  .sort((a, b) => getRoleBadgeMeta(a).order - getRoleBadgeMeta(b).order)
  .map((roleBadge) => {
    const badgeMeta = getRoleBadgeMeta(roleBadge);
    return (
      <span
        key={roleBadge}
        className={`inline-flex items-center gap-1 text-[10px] font-black tracking-wide px-2.5 py-0.5 rounded-lg backdrop-blur-md transition-transform hover:scale-105 ${badgeMeta.className}`}
      >
        {badgeMeta.isLiveDot ? (
          <span className="w-1.5 h-1.5 rounded-full bg-[#53FC18] animate-pulse" />
        ) : (
          <span className="text-[9px] leading-none opacity-90">
            {badgeMeta.symbol}
          </span>
        )}
        <span>{roleBadge}</span>
      </span>
    );
  })}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setDossierMember(member)}
                            title="عرض بطاقة الهوية (Syndicate ID)"
                            className="btn-cream-ghost px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 text-[#f5efe6] hover:border-red-400/60 cursor-pointer shrink-0"
                          >
                            <IdCard className="w-3.5 h-3.5 text-red-400" />
                            <span>ID Card</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs py-3 px-4 rounded-2xl bg-black/55 border border-white/10">
                          <span className="text-[#e6dccb]/85">
                            النقاط:{" "}
                            <strong className="text-[#f5efe6] font-black">
                              {member.points} PTS
                            </strong>
                          </span>
                          {activeWarns.length > 0 ? (
                            <span className="text-[11px] font-black text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>{activeWarns.length} Warn</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-zinc-400">
                              {isOnline ? "● Online Discord" : member.discord_username || "Anarchy Member"}
                            </span>
                          )}
                        </div>
                      </SpotlightCard>
                    );
                  })}
                </div>

                {/* قسم الزوار المنفصل برول زائر */}
                <div className="pt-4 space-y-4">
                  <div className="anarchy-glass rounded-[26px] px-6 py-4 flex flex-wrap items-center justify-between gap-3 border border-slate-500/25">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-800/80 border border-slate-500/35 flex items-center justify-center text-slate-300 font-black">
                        ◇
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-white flex items-center gap-2">
                          <span>قسم الزوار</span>
                          <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-500/40">
                            {visitorMembersOnly.length} زائر
                          </span>
                        </h3>
                        <p className="text-[11px] text-zinc-400">
                          الأعضاء المسجلون في البوابة برول الزائر (Visitor)
                        </p>
                      </div>
                    </div>
                  </div>

                  {filteredRosterVisitors.length === 0 ? (
                    <div className="anarchy-glass rounded-[24px] p-6 text-center text-xs text-zinc-400">
                      لا يوجد زوار مسجلون حالياً.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredRosterVisitors.map((visitor) => {
                        const isOnline = isMemberOnlineDiscord(visitor);
                        const visitorBadge = getRoleBadgeMeta("زائر");

                        return (
                          <SpotlightCard
                            key={visitor.id}
                            className="anarchy-glass rounded-[24px] p-4 border border-slate-500/20"
                          >
                            <div className="flex items-center gap-3">
                              <div className="relative shrink-0">
                                {visitor.avatar_url ? (
                                  <img
                                    src={visitor.avatar_url}
                                    alt={visitor.ic_name}
                                    className="w-12 h-12 rounded-2xl object-cover border border-slate-500/40"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-600/40 flex items-center justify-center font-black text-base text-slate-300">
                                    {visitor.ic_name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span
                                  className={`absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-full border-2 border-[#090506] ${
                                    isOnline
                                      ? "bg-emerald-500 shadow-[0_0_8px_#10b981]"
                                      : "bg-zinc-600"
                                  }`}
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h4 className="font-black text-sm text-white truncate">
                                  {visitor.ic_name}
                                </h4>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] font-black tracking-wide px-2.5 py-0.5 rounded-lg ${visitorBadge.className}`}
                                  >
                                    <span className="text-[9px] leading-none opacity-90">
                                      {visitorBadge.symbol}
                                    </span>
                                    <span>زائر</span>
                                  </span>
                                  {visitor.discord_username && (
                                    <span
                                      dir="ltr"
                                      className="text-[10px] text-zinc-400 truncate"
                                    >
                                      @{visitor.discord_username}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </SpotlightCard>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 2. معرض العيلة (صور + لينكات فيديوهات مع صورة ورابط مباشر)   */}
            {/* ============================================================= */}
            {activeTab === "gallery" && (
              <div className="space-y-6">
                <div className="anarchy-glass rounded-[32px] p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">
                      معرض صور وفيديوهات <span className="text-red-500">ANARCHY</span>
                    </h2>
                    <p className="text-xs text-[#e6dccb]/80 mt-1">
                      مفتوح لأعضاء العيلة وحاملي رول <strong className="text-white">Gang</strong> لرفع الصور أو مشاركة روابط الفيديوهات بصورة ورابط مباشر
                    </p>
                  </div>
                  <span className="text-[11px] font-black px-3.5 py-1.5 rounded-full bg-red-500/15 border border-red-500/35 text-red-300 shrink-0">
                    {photos.length} عنصر منشور
                  </span>
                </div>

                {canUploadGalleryMedia && (
                  <form
                    onSubmit={handleUploadPhotoFromDevice}
                    className="anarchy-glass rounded-[30px] p-6 sm:p-7 space-y-4 border border-[#f5efe6]/15"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-base font-black text-white">
                        إضافة منشور جديد في المعرض
                      </h3>
                      <div className="grid grid-cols-2 gap-1.5 bg-black/65 p-1 rounded-xl border border-white/15">
                        <button
                          type="button"
                          onClick={() => setMediaKind("image")}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                            mediaKind === "image"
                              ? "btn-cream-ivory"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-red-600" />
                          <span>رفع صورة</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMediaKind("video")}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                            mediaKind === "video"
                              ? "btn-cream-crimson"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>لينك فيديو</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                          عنوان أو وصف المنشور
                        </label>
                        <input
                          type="text"
                          value={photoTitle}
                          onChange={(e) => setPhotoTitle(e.target.value)}
                          placeholder={
                            mediaKind === "video"
                              ? "مثال: كليب فايت العيلة في المدينة..."
                              : "اكتب تعليق أو وصف للصورة..."
                          }
                          className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                        />
                      </div>

                      {mediaKind === "video" ? (
                        <div>
                          <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                            رابط الفيديو المباشر (YouTube / TikTok / Kick / Streamable)
                          </label>
                          <input
                            type="url"
                            required
                            dir="ltr"
                            value={videoUrl}
                            onChange={(e) => setVideoUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none text-left"
                          />
                        </div>
                      ) : (
                        <label className="border-2 border-dashed border-[#f5efe6]/30 hover:border-[#f5efe6] rounded-2xl px-4 py-3 text-center cursor-pointer bg-black/45 flex items-center justify-center gap-2 transition-all">
                          <Upload className="w-4 h-4 text-[#f5efe6] shrink-0" />
                          <span className="text-xs font-black text-white truncate">
                            {photoFile ? `تم اختيار: ${photoFile.name}` : "اختر صورة من جهازك"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                          />
                        </label>
                      )}
                    </div>

                    {mediaKind === "video" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                            رابط صورة غلاف الفيديو (اختياري — يُستخرج تلقائياً لليوتيوب)
                          </label>
                          <input
                            type="url"
                            dir="ltr"
                            value={videoThumbUrl}
                            onChange={(e) => setVideoThumbUrl(e.target.value)}
                            placeholder="https://example.com/cover.jpg"
                            className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none text-left"
                          />
                        </div>
                        <label className="border-2 border-dashed border-white/20 hover:border-red-400 rounded-2xl px-4 py-3 text-center cursor-pointer bg-black/45 flex items-center justify-center gap-2 transition-all">
                          <ImagePlus className="w-4 h-4 text-red-400 shrink-0" />
                          <span className="text-xs font-bold text-zinc-200 truncate">
                            {photoFile
                              ? `غلاف مرفوع: ${photoFile.name}`
                              : "أو ارفع صورة غلاف من جهازك للفيديو"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={uploadingPhoto}
                      className="w-full sm:w-auto btn-cream-ivory px-7 py-3.5 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {uploadingPhoto ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>جاري النشر...</span>
                        </>
                      ) : (
                        <span>
                          {mediaKind === "video"
                            ? "نشر الفيديو بصورته والرابط المباشر"
                            : "رفع ونشر الصورة في المعرض"}
                        </span>
                      )}
                    </button>
                  </form>
                )}

                {photos.length === 0 ? (
                  <div className="anarchy-glass rounded-3xl p-14 text-center text-zinc-300 text-sm">
                    لم يتم نشر صور أو فيديوهات بعد.. ابدأ بإضافة أول منشور للعيلة.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {photos.map((photo) => {
                      const videoHashIndex = photo.image_url.indexOf("#video=");
                      const isVideoItem = videoHashIndex !== -1;
                      const displayThumb = isVideoItem
                        ? photo.image_url.slice(0, videoHashIndex)
                        : photo.image_url;
                      const directVideoLink = isVideoItem
                        ? decodeURIComponent(photo.image_url.slice(videoHashIndex + 7))
                        : null;

                      const canDeleteItem =
                        isAdmin ||
                        photo.uploaded_by === (currentMember?.ic_name || currentUserEmail);

                      return (
                        <SpotlightCard
                          key={photo.id}
                          className="anarchy-glass rounded-3xl flex flex-col justify-between group"
                        >
                          <div>
                            <div
                              onClick={() => {
                                if (directVideoLink) {
                                  window.open(directVideoLink, "_blank", "noopener,noreferrer");
                                } else {
                                  setSelectedPhoto(photo);
                                }
                              }}
                              className="relative aspect-video bg-black overflow-hidden cursor-pointer"
                            >
                              <img
                                src={displayThumb || "/bg-anarchy.png"}
                                alt={photo.title || "Anarchy"}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              {isVideoItem && (
                                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                                  <span className="w-14 h-14 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-[0_0_25px_rgba(220,38,38,0.8)] group-hover:scale-110 transition-transform">
                                    <Play className="w-6 h-6 fill-current ml-0.5" />
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-black text-sm text-white line-clamp-1">
                                  {photo.title || "Anarchy Moment"}
                                </span>
                                <span
                                  className={`text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${
                                    isVideoItem
                                      ? "bg-red-500/20 text-red-300 border border-red-500/35"
                                      : "bg-[#f5efe6]/15 text-[#f5efe6]"
                                  }`}
                                >
                                  {isVideoItem ? "VIDEO" : "PHOTO"}
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400">
                                بواسطة: {photo.uploaded_by}
                              </div>
                            </div>
                          </div>

                          <div className="px-4 pb-4 flex items-center justify-between gap-2">
                            {directVideoLink ? (
                              <a
                                href={directVideoLink}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 btn-cream-crimson py-2 px-3 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>فتح رابط الفيديو المباشر</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedPhoto(photo)}
                                className="flex-1 btn-cream-ghost py-2 px-3 rounded-xl text-[11px] font-black cursor-pointer"
                              >
                                عرض الصورة كاملة
                              </button>
                            )}

                            {canDeleteItem && (
                              <button
                                type="button"
                                onClick={() => handleDeletePhoto(photo.id)}
                                title="حذف المنشور"
                                className="p-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </SpotlightCard>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================= */}
            {/* 3. الاستريمرز                                                  */}
            {/* ============================================================= */}
            {activeTab === "streamers" && (
              <div className="space-y-8">
                <div className="relative rounded-[36px] bg-gradient-to-l from-[#25070c]/95 via-[#120407]/95 to-[#080304]/95 border border-[#f5efe6]/20 p-7 sm:p-9 overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.9)]">
                  <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-red-600/20 blur-3xl" />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-red-600/25 to-amber-500/20 border border-red-400/40 text-[10px] font-black tracking-[0.25em] text-[#f5efe6] uppercase mb-2.5">
                        <span className="w-2 h-2 rounded-full bg-[#53FC18] animate-ping" />
                        <span>ANARCHY BROADCAST ELITE</span>
                      </div>
                      <h2 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-3">
                        <Tv className="w-8 h-8 text-red-500" />
                        <span>
                          ستريمرز وصنّاع محتوى <span className="text-red-500">ANARCHY</span>
                        </span>
                      </h2>
                      <p className="text-xs sm:text-sm text-[#e6dccb]/85 mt-1.5">
                        نخبة صنّاع المحتوى الحاصلين على رول <strong className="text-white">Streamer</strong> — ادخل مباشرة على البث أو القنوات الرسمية
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="px-5 py-3.5 rounded-2xl bg-black/70 border border-[#f5efe6]/15 text-center backdrop-blur-md">
                        <span className="text-2xl font-black text-white block">
                          {streamersList.length}
                        </span>
                        <span className="text-[10px] font-bold text-[#e6dccb]/75">Streamer Roster</span>
                      </div>
                    </div>
                  </div>
                </div>

                {streamersList.length === 0 ? (
                  <div className="anarchy-glass rounded-3xl p-16 text-center text-zinc-300 text-sm">
                    لا يوجد أعضاء برول Streamer حالياً.. يمكن للأدمن إعطاء رول Streamer لأي عضو من لوحة القيادة.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {streamersList.map((st) => {
                      const isOnline = isMemberOnlineDiscord(st);
                      const hasAnyChannel =
                        st.kick_or_twitch_url || st.youtube_url || st.tiktok_url;
                      const primaryChannel =
                        st.kick_or_twitch_url || st.youtube_url || st.tiktok_url;

                      return (
                        <motion.div
                          key={st.id}
                          whileHover={{ y: -8 }}
                          transition={{ type: "spring", stiffness: 280, damping: 22 }}
                          className="group relative rounded-[36px] bg-gradient-to-b from-[#1a060a]/95 via-[#0d0305]/98 to-black border border-[#f5efe6]/20 hover:border-red-400/60 overflow-hidden flex flex-col justify-between shadow-[0_28px_70px_rgba(0,0,0,0.92)]"
                        >
                          <div className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/80 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

                          <div>
                            <div className="relative h-72 w-full bg-[#090405] overflow-hidden">
                              {st.avatar_url ? (
                                <>
                                  <img
                                    src={st.avatar_url}
                                    alt=""
                                    aria-hidden="true"
                                    className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-40"
                                  />
                                  <img
                                    src={st.avatar_url}
                                    alt={st.ic_name}
                                    className="relative z-10 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                                  />
                                </>
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-red-950 via-[#190509] to-black flex items-center justify-center">
                                  <span className="text-7xl font-black text-red-500/80 select-none">
                                    {st.ic_name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              )}

                              <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0b0406] via-[#0b0406]/30 to-black/30" />

                              <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
                                <span
                                  className={`px-3 py-1 rounded-full text-[10px] font-black backdrop-blur-md border flex items-center gap-1.5 ${
                                    isOnline
                                      ? "bg-[#53FC18]/20 text-[#53FC18] border-[#53FC18]/60 shadow-[0_0_18px_rgba(83,252,24,0.45)]"
                                      : "bg-black/70 text-zinc-200 border-white/20"
                                  }`}
                                >
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      isOnline
                                        ? "bg-[#53FC18] animate-ping"
                                        : "bg-red-500"
                                    }`}
                                  />
                                  <span>{isOnline ? "LIVE / ONLINE" : "STREAMER"}</span>
                                </span>
                              </div>

                              <div className="absolute top-4 left-4 z-30 flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setDossierMember(st)}
                                  className="px-2.5 py-1 rounded-full text-[10px] font-black bg-black/75 hover:bg-[#f5efe6] text-[#f5efe6] hover:text-[#120809] border border-white/20 transition-colors cursor-pointer"
                                >
                                  ID Card
                                </button>
                                <span className="px-3 py-1 rounded-full text-[10px] font-black bg-gradient-to-r from-[#fffcf7] to-[#dfd3c0] text-[#120809] shadow-lg">
                                  {st.rank_name}
                                </span>
                              </div>

                              <div className="absolute bottom-4 right-5 left-5 z-30">
                                <div className="flex items-end justify-between gap-2">
                                  <div>
                                    <h3 className="text-2xl sm:text-3xl font-black text-white tracking-wide drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)]">
                                      {st.ic_name}
                                    </h3>
                                    {st.discord_username && (
                                      <p
                                        dir="ltr"
                                        className="text-xs font-bold text-[#e6dccb]/80 text-right mt-0.5"
                                      >
                                        @{st.discord_username}
                                      </p>
                                    )}
                                  </div>
                                  {primaryChannel && (
                                    <a
                                      href={primaryChannel}
                                      target="_blank"
                                      rel="noreferrer"
                                      title="دخول القناة مباشرة"
                                      className="w-11 h-11 rounded-2xl bg-[#f5efe6] hover:bg-red-600 text-[#120809] hover:text-white flex items-center justify-center shadow-xl transition-colors shrink-0"
                                    >
                                      <ArrowUpRight className="w-5 h-5" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="p-5 pt-4 space-y-2.5 bg-gradient-to-b from-[#0b0406] to-black/95">
                              <span className="block text-[10px] font-black tracking-[0.22em] text-[#e6dccb]/55 uppercase">
                                OFFICIAL STREAMING HUBS
                              </span>

                              {!hasAnyChannel && (
                                <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-center text-xs text-zinc-400">
                                  لم يتم ربط روابط القنوات لهذا الاستريمر بعد
                                </div>
                              )}

                              {st.kick_or_twitch_url && (
                                <a
                                  href={st.kick_or_twitch_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group/btn w-full p-3.5 rounded-2xl bg-gradient-to-l from-[#53FC18]/20 via-[#53FC18]/10 to-black/80 hover:from-[#53FC18]/35 hover:to-[#53FC18]/15 border border-[#53FC18]/45 hover:border-[#53FC18] transition-all flex items-center justify-between"
                                >
                                  <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#53FC18] text-black flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(83,252,24,0.45)] group-hover/btn:scale-105 transition-transform">
                                      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                        <path d="M3 3h6v6h3V6h3V3h6v6h-3v3h-3v3h3v3h3v6h-6v-3h-3v-3H9v6H3V3z" />
                                      </svg>
                                    </div>
                                    <div className="text-right">
                                      <span className="block text-sm font-black text-white group-hover/btn:text-[#53FC18] transition-colors">
                                        KICK LIVE
                                      </span>
                                      <span className="block text-[10px] font-bold text-[#53FC18]/85">
                                        مشاهدة البث المباشر
                                      </span>
                                    </div>
                                  </div>
                                  <ArrowUpRight className="w-4 h-4 text-[#53FC18]" />
                                </a>
                              )}

                              {st.youtube_url && (
                                <a
                                  href={st.youtube_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group/btn w-full p-3.5 rounded-2xl bg-gradient-to-l from-[#FF0000]/22 via-[#FF0000]/10 to-black/80 hover:from-[#FF0000]/35 hover:to-[#FF0000]/15 border border-[#FF0000]/45 hover:border-[#FF0000] transition-all flex items-center justify-between"
                                >
                                  <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-[#FF0000] text-white flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(255,0,0,0.45)] group-hover/btn:scale-105 transition-transform">
                                      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                      </svg>
                                    </div>
                                    <div className="text-right">
                                      <span className="block text-sm font-black text-white group-hover/btn:text-[#FF4D4D] transition-colors">
                                        YOUTUBE
                                      </span>
                                      <span className="block text-[10px] font-bold text-[#FF6B6B]">
                                        المقاطع والفيديوهات الحصرية
                                      </span>
                                    </div>
                                  </div>
                                  <ArrowUpRight className="w-4 h-4 text-[#FF4D4D]" />
                                </a>
                              )}

                              {st.tiktok_url && (
                                <a
                                  href={st.tiktok_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group/btn w-full p-3.5 rounded-2xl bg-gradient-to-l from-[#00F2FE]/18 via-[#FE2C55]/12 to-black/80 hover:from-[#00F2FE]/30 hover:via-[#FE2C55]/25 border border-cyan-400/45 hover:border-[#00F2FE] transition-all flex items-center justify-between"
                                >
                                  <div className="flex items-center gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-black border border-cyan-400/60 text-white flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(0,242,254,0.35)] group-hover/btn:scale-105 transition-transform">
                                      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
                                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                                      </svg>
                                    </div>
                                    <div className="text-right">
                                      <span className="block text-sm font-black text-white group-hover/btn:text-cyan-300 transition-colors">
                                        TIKTOK CLIPS
                                      </span>
                                      <span className="block text-[10px] font-bold text-cyan-300/85">
                                        أقوى الكليبات واللقطات السريعة
                                      </span>
                                    </div>
                                  </div>
                                  <ArrowUpRight className="w-4 h-4 text-cyan-300" />
                                </a>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================= */}
            {/* 4. نبذة عن العيلة                                             */}
            {/* ============================================================= */}
            {activeTab === "about" && (
              <div className="anarchy-glass rounded-[34px] p-8 sm:p-10 space-y-6">
                <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                  <AnarchyAnimatedLogo size="md" />
                  <div>
                    <span className="text-[11px] font-black text-red-400 tracking-widest uppercase">
                      ANARCHY SYNDICATE HISTORY
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      {settingsMap["about"]?.title || "من نحن — عيلة ANARCHY"}
                    </h2>
                  </div>
                </div>

                <div className="text-sm sm:text-base text-[#f5efe6]/95 leading-loose whitespace-pre-line font-medium">
                  {settingsMap["about"]?.content ||
                    "عيلة الأناركي حالياً، الأولد سكول سابقاً، ومنظمة الظل؛ من أقدم العائلات المترسمة ومن أقوى عائلات المدينة."}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 5. قوانين العيلة                                              */}
            {/* ============================================================= */}
            {activeTab === "rules" && (
              <div className="anarchy-glass rounded-[34px] p-8 sm:p-10 space-y-6">
                <div className="flex items-center gap-3.5 border-b border-white/10 pb-6">
                  <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
                    <Scale className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-black text-red-400 tracking-widest uppercase">
                      CODE OF CONDUCT
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                      {settingsMap["rules"]?.title || "قوانين عيلة ANARCHY"}
                    </h2>
                  </div>
                </div>

                <div className="space-y-3">
                  {(settingsMap["rules"]?.content || "")
                    .split("\n")
                    .filter((line: string) => line.trim())
                    .map((ruleLine: string, i: number) => (
                      <div
                        key={i}
                        className="p-4 rounded-2xl bg-black/60 border border-white/15 text-sm text-[#f5efe6] font-bold leading-relaxed"
                      >
                        {ruleLine}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 6. التقديم للعيلة / الكليبرز                                   */}
            {/* ============================================================= */}
            {activeTab === "apply" && (
              <div className="max-w-2xl mx-auto anarchy-glass rounded-[34px] p-8 sm:p-10">
                <div className="flex flex-col items-center text-center mb-6">
                  <AnarchyAnimatedLogo size="md" />
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-3">
                    بوابة التقديم الرسمية
                  </h2>
                  <p className="text-xs text-[#e6dccb]/80 mt-1">
                    اختر القسم اللي بتقدم عليه واملى بياناتك بدقة
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6 p-1.5 rounded-2xl bg-black/65 border border-white/15">
                  <button
                    type="button"
                    onClick={() => setApplyCategory("family")}
                    className={`py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      applyCategory === "family"
                        ? "btn-cream-ivory"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Shield className="w-4 h-4 text-red-600" />
                    <span>تقديم دخول العيلة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setApplyCategory("clippers")}
                    className={`py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      applyCategory === "clippers"
                        ? "btn-cream-crimson"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Scissors className="w-4 h-4" />
                    <span>تقديم قسم الكليبرز</span>
                  </button>
                </div>

                {applications
                  .filter((a) => a.email.toLowerCase() === currentUserEmail.toLowerCase())
                  .map((myApp) => (
                    <div
                      key={myApp.id}
                      className="mb-6 p-4 rounded-2xl bg-black/65 border border-white/15 flex items-center justify-between text-xs"
                    >
                      <span>
                        حالة طلبك باسم <strong>{myApp.ic_name}</strong>:
                      </span>
                      <span
                        className={`font-black px-3 py-1 rounded-lg ${
                          myApp.status === "accepted"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : myApp.status === "rejected"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {myApp.status === "accepted"
                          ? "تم قبولك 🎉"
                          : myApp.status === "rejected"
                          ? "مرفوض"
                          : "قيد المراجعة ⏳"}
                      </span>
                    </div>
                  ))}

                <form onSubmit={handleSubmitApplication} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                        اسمك الحقيقي والسن
                      </label>
                      <input
                        type="text"
                        required
                        value={appRealName}
                        onChange={(e) => setAppRealName(e.target.value)}
                        placeholder="مثال: أحمد - 20 سنة"
                        className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                        {applyCategory === "clippers"
                          ? "اسمك / لقبك كـ Clipper"
                          : "اسم شخصيتك داخل اللعبة (IC Name)"}
                      </label>
                      <input
                        type="text"
                        required
                        value={appIcName}
                        onChange={(e) => setAppIcName(e.target.value)}
                        placeholder="مثال: Ghost Anarchy"
                        className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                        يوزر الديسكورد (Discord Username)
                      </label>
                      <input
                        type="text"
                        required
                        value={appDiscord}
                        onChange={(e) => setAppDiscord(e.target.value)}
                        placeholder="username"
                        dir="ltr"
                        className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none text-left"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                        {applyCategory === "clippers"
                          ? "برامج المونتاج اللي بتشتغل عليها"
                          : "عدد ساعاتك في FiveM"}
                      </label>
                      <input
                        type="text"
                        required
                        value={appHours}
                        onChange={(e) => setAppHours(e.target.value)}
                        placeholder={
                          applyCategory === "clippers"
                            ? "مثال: CapCut / Premiere / After Effects"
                            : "مثال: 850 ساعة"
                        }
                        className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                      {applyCategory === "clippers"
                        ? "لينك لأعمالك السابقة أو حسابك (TikTok / YouTube)"
                        : "العائلات السابقة وسبب الخروج منها"}
                    </label>
                    <input
                      type="text"
                      value={appPrevGangs}
                      onChange={(e) => setAppPrevGangs(e.target.value)}
                      placeholder={
                        applyCategory === "clippers"
                          ? "ضع رابط قناتك أو أمثلة لأعمالك..."
                          : "اذكر العائلات السابقة إن وجدت..."
                      }
                      className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                      {applyCategory === "clippers"
                        ? "إيه اللي تقدر تقدمه لقسم الكليبرز في Anarchy؟"
                        : "ليه اخترت عيلة Anarchy وإيه اللي تقدر تقدمه للعيلة؟"}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={appWhy}
                      onChange={(e) => setAppWhy(e.target.value)}
                      placeholder="اكتب إجابتك هنا..."
                      className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-2xl px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={appSubmitting}
                    className={`w-full py-4 rounded-2xl text-sm font-black cursor-pointer animate-sheen ${
                      applyCategory === "clippers"
                        ? "btn-cream-crimson"
                        : "btn-cream-ivory"
                    }`}
                  >
                    {appSubmitting
                      ? "جاري الإرسال..."
                      : applyCategory === "clippers"
                      ? "إرسال طلب الانضمام لقسم الكليبرز"
                      : "إرسال طلب الانضمام للعيلة"}
                  </button>
                </form>
              </div>
            )}

            {/* ============================================================= */}
            {/* 7. الليدربورد                                                 */}
            {/* ============================================================= */}
            {activeTab === "leaderboard" && (
              <div className="anarchy-glass rounded-[34px] p-7 sm:p-9">
                <div className="mb-7">
                  <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
                    <Trophy className="w-7 h-7 text-amber-400" />
                    <span>الليدربورد وترتيب النقاط</span>
                  </h2>
                  <p className="text-xs text-[#e6dccb]/80 mt-1.5">
                    الترتيب مبني على النقاط المكتسبة — اضغط على أي عضو لفتح بطاقة هويته
                  </p>
                </div>

                <div className="space-y-3.5">
                  {sortedLeaderboard.map((member, index) => {
                    const rank = index + 1;
                    return (
                      <div
                        key={member.id}
                        className={`p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-4 border ${
                          rank === 1
                            ? "bg-gradient-to-l from-amber-500/25 via-red-950/30 to-black/75 border-amber-400/50"
                            : rank === 2
                            ? "bg-zinc-900/80 border-zinc-400/35"
                            : rank === 3
                            ? "bg-orange-950/40 border-orange-500/35"
                            : "bg-black/55 border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-11 h-11 rounded-2xl font-black flex items-center justify-center text-sm shrink-0 ${
                              rank === 1
                                ? "btn-cream-ivory text-black"
                                : rank === 2
                                ? "bg-zinc-300 text-black"
                                : rank === 3
                                ? "bg-amber-700 text-white"
                                : "bg-zinc-900 text-zinc-300 border border-white/10"
                            }`}
                          >
                            #{rank}
                          </div>

                          {member.avatar_url ? (
                            <img
                              src={member.avatar_url}
                              alt={member.ic_name}
                              className="w-11 h-11 rounded-xl object-cover border border-white/20"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-red-950/70 flex items-center justify-center font-black text-red-400">
                              {member.ic_name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setDossierMember(member)}
                                className="font-black text-base text-white hover:text-red-400 transition-colors cursor-pointer"
                              >
                                {member.ic_name}
                              </button>
                              <span className="text-[10px] font-black bg-[#f5efe6] text-[#120809] px-2.5 py-0.5 rounded-lg">
                                {member.rank_name}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-400 mt-1">
                              تاسكات منجزة:{" "}
                              <strong className="text-zinc-200">
                                {member.tasks_completed_count || 0}
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => setDossierMember(member)}
                            className="hidden sm:flex btn-cream-ghost px-3 py-2 rounded-xl text-xs font-black items-center gap-1.5 cursor-pointer"
                          >
                            <IdCard className="w-3.5 h-3.5 text-red-400" />
                            <span>الهوية</span>
                          </button>
                          <div className="text-left">
                            <span className="text-2xl sm:text-3xl font-black text-[#f5efe6]">
                              {member.points}
                            </span>
                            <span className="block text-[10px] font-black tracking-widest text-red-400">
                              POINTS
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 8. المهمات والتاسك                                             */}
            {/* ============================================================= */}
            {activeTab === "tasks" && isFamilyMember && (
              <div className="space-y-6">
                <div className="anarchy-glass rounded-[32px] p-7">
                  <h2 className="text-2xl font-black text-white">المهمات والتاسك الأسبوعي</h2>
                  <p className="text-xs text-[#e6dccb]/80 mt-1">
                    قائمة الأعضاء الذين قاموا بتسليم تاسك الأسبوع بنجاح
                  </p>
                </div>

                {tasks.length === 0 ? (
                  <div className="anarchy-glass rounded-3xl p-14 text-center text-zinc-300 text-sm">
                    لا توجد تاسكات أسبوعية مضافة حالياً.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {tasks.map((task) => {
                      const taskSubs = submissions.filter((s) => s.task_id === task.id);
                      const completedMemberIds = new Set(taskSubs.map((s) => s.member_id));

                      return (
                        <div key={task.id} className="anarchy-glass rounded-[30px] p-6 space-y-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[10px] font-black bg-[#f5efe6] text-[#120809] px-3 py-1 rounded-lg">
                                {task.week_label || "Weekly Task"}
                              </span>
                              <h3 className="text-lg font-black text-white mt-2.5">{task.title}</h3>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/10">
                            <p className="text-xs font-bold text-[#e6dccb]/85 mb-3">
                              الأعضاء المسلمون ({completedMemberIds.size} /{" "}
                              {familyMembersOnly.length}):
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {familyMembersOnly.map((m) => {
                                const done = completedMemberIds.has(m.id);
                                return (
                                  <div
                                    key={m.id}
                                    className={`p-2.5 rounded-2xl flex items-center justify-between border ${
                                      done
                                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                                        : "bg-black/55 border-white/10 text-zinc-400"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      {m.avatar_url ? (
                                        <img
                                          src={m.avatar_url}
                                          alt={m.ic_name}
                                          className="w-8 h-8 rounded-xl object-cover shrink-0"
                                        />
                                      ) : (
                                        <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center font-black text-xs shrink-0">
                                          {m.ic_name.charAt(0).toUpperCase()}
                                        </div>
                                      )}
                                      <span className="text-xs font-extrabold truncate">
                                        {m.ic_name}
                                      </span>
                                    </div>
                                    {done ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    ) : (
                                      <XCircle className="w-4 h-4 text-zinc-600 shrink-0" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================= */}
            {/* 8A. متجر النقاط (SYNDICATE BLACK MARKET - للجانج والديف)       */}
            {/* ============================================================= */}
            {activeTab === "shop" && isFamilyMember && (
              <div className="space-y-6">
                <div className="anarchy-glass rounded-[34px] p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
                  <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-red-600/15 blur-3xl" />
                  <div>
                    <span className="text-[11px] font-black text-red-400 tracking-[0.25em] uppercase">
                      ANARCHY SYNDICATE • BLACK MARKET
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-black text-white mt-1 flex items-center gap-3">
                      <ShoppingBag className="w-8 h-8 text-amber-400" />
                      <span>متجر النقاط والمكافآت</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-[#e6dccb]/75 mt-1.5">
                      استبدل نقط نشاطك في العيلة بمكافآت فورية أو إزالة تحذيراتك
                    </p>
                  </div>

                  <div className="flex items-center gap-4 px-5 py-3.5 rounded-2xl bg-black/75 border border-amber-400/40 shadow-[0_0_25px_rgba(251,191,36,0.15)] shrink-0">
                    <div>
                      <span className="block text-[10px] font-black text-amber-300/80 uppercase tracking-wider">
                        رصيدك الحالي
                      </span>
                      <span className="text-2xl sm:text-3xl font-black text-amber-400">
                        {Number(activeShopMember?.points || 0)}{" "}
                        <span className="text-xs text-[#f5efe6]/70">نقطة</span>
                      </span>
                    </div>
                    <div className="h-9 w-[1px] bg-white/10" />
                    <div>
                      <span className="block text-[10px] font-black text-red-400/80 uppercase tracking-wider">
                        تحذيراتك
                      </span>
                      <span className="text-xl font-black text-white">
                        {activeShopWarns.length}{" "}
                        <span className="text-xs text-zinc-400">Warn</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {BLACK_MARKET_ITEMS.map((item) => {
                    const userPts = Number(activeShopMember?.points || 0);
                    const canAfford = userPts >= item.cost;
                    const myWarnsCount = activeShopWarns.length;
                    const noWarnsToClear = item.id === "remove_warn" && myWarnsCount === 0;
                    const isBuying = buyingShopItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        className="anarchy-glass rounded-[28px] p-6 flex flex-col justify-between border border-white/12 hover:border-red-500/45 transition-all relative overflow-hidden group"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black tracking-[0.2em] px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[#e6dccb]">
                              {item.badge}
                            </span>
                            <span className="px-3.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/45 text-amber-300 text-xs font-black">
                              {item.cost} Points
                            </span>
                          </div>

                          <div className="pt-1">
                            <h3 className="text-xl font-black text-white group-hover:text-amber-300 transition-colors">
                              {item.title}
                            </h3>
                            <p className="text-xs text-[#e6dccb]/75 leading-relaxed mt-2">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pt-6 mt-6 border-t border-white/10">
                          <button
                            type="button"
                            disabled={isBuying}
                            onClick={() => handlePurchaseShopItem(item)}
                            className={`w-full py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              !canAfford || noWarnsToClear
                                ? "bg-zinc-900/90 border border-white/15 text-zinc-400 hover:border-red-500/40 hover:text-red-300"
                                : "btn-cream-crimson shadow-[0_10px_28px_rgba(220,38,38,0.35)] hover:scale-[1.01]"
                            }`}
                          >
                            {isBuying ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <ShoppingBag className="w-4 h-4" />
                            )}
                            <span>
                              {noWarnsToClear
                                ? "لا يوجد Warn لإزالته"
                                : !canAfford
                                ? `تحتاج ${item.cost - userPts} نقطة إضافية`
                                : `شراء الآن (${item.cost} نقطة)`}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 8A-2. قسم التيكتات (SYNDICATE TICKETS - للجانج والديف)         */}
            {/* ============================================================= */}
            {/* ============================================================= */}
            {/* قسم الحضور والغياب اليومي (هوية ANARCHY الكريمي والقرمزي)      */}
            {/* ============================================================= */}
            {activeTab === "attendance" && canManageAttendance && (() => {
              const recordsMap = activeAttendancePayload.records;
              const formattedArabicDate = (() => {
                try {
                  const [y, m, d] = selectedAttendanceDate.split("-").map(Number);
                  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
                  return dt.toLocaleDateString("ar-EG", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "Africa/Cairo",
                  });
                } catch {
                  return selectedAttendanceDate;
                }
              })();

              const presentMembers = familyMembersOnly.filter(
                (m) => recordsMap[getMemberAttendanceKey(m)]?.status === "present"
              );
              const absentMembers = familyMembersOnly.filter(
                (m) => recordsMap[getMemberAttendanceKey(m)]?.status === "absent"
              );
              const unmarkedMembers = familyMembersOnly.filter(
                (m) => !recordsMap[getMemberAttendanceKey(m)]
              );

              const filteredAttendanceMembers = familyMembersOnly.filter((m) => {
                const rec = recordsMap[getMemberAttendanceKey(m)];
                if (attendanceFilter === "present" && rec?.status !== "present") return false;
                if (attendanceFilter === "absent" && rec?.status !== "absent") return false;
                if (attendanceFilter === "unmarked" && rec) return false;

                const q = attendanceSearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  String(m.ic_name || "").toLowerCase().includes(q) ||
                  String(m.discord_username || "").toLowerCase().includes(q)
                );
              });

              const handleCopyDailyReport = () => {
                const lines: string[] = [
                  `📋 تقرير حضور وغياب عيلة ANARCHY`,
                  `📅 التاريخ: ${formattedArabicDate} (${selectedAttendanceDate})`,
                  `✅ الحضور (${presentMembers.length}) | ❌ الغياب (${absentMembers.length}) | ⏳ لم يُسجل (${unmarkedMembers.length})`,
                  ``,
                  `✅ قائمة الحضور:`,
                  ...(presentMembers.length > 0
                    ? presentMembers.map((m, idx) => `${idx + 1}. ${m.ic_name}`)
                    : ["لا يوجد حضور مسجل بعد"]),
                  ``,
                  `❌ قائمة الغياب والأسباب:`,
                  ...(absentMembers.length > 0
                    ? absentMembers.map((m, idx) => {
                        const r = recordsMap[getMemberAttendanceKey(m)]?.reason || "بدون سبب";
                        return `${idx + 1}. ${m.ic_name} — السبب: ${r}`;
                      })
                    : ["لا يوجد غياب مسجل"]),
                ];
                navigator.clipboard.writeText(lines.join("\n"));
                pushTacticalToast("تم نسخ التقرير اليومي للحضور والغياب بنجاح!");
              };

              return (
                <div className="space-y-6">
                  {/* هيدر القسم بهوية ANARCHY الكريمي والقرمزي */}
                  <div className="anarchy-glass rounded-[34px] p-7 sm:p-9 relative overflow-hidden border border-[#f5efe6]/20">
                    <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#f5efe6]/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-red-600/20 blur-3xl" />

                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      <div>
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f5efe6]/10 border border-[#f5efe6]/25 mb-3">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                          <span className="text-[10px] font-black text-[#f5efe6] tracking-[0.22em] uppercase">
                            SYNDICATE ATTENDANCE • AUTO DAILY RESET
                          </span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-black text-[#f5efe6] flex items-center gap-3">
                          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f5efe6]/20 to-red-950/60 border border-[#f5efe6]/30 flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
                            <UserCheck className="w-6 h-6 text-[#f5efe6]" />
                          </span>
                          <span>تسجيل الحضور والغياب اليومي</span>
                        </h2>
                        <p className="text-xs sm:text-sm text-[#e6dccb]/80 mt-2">
                          متابعة حضور وغياب أعضاء العيلة يومياً مع إلزامية كتابة سبب الغياب وتجديد التاريخ تلقائياً كل يوم
                        </p>
                      </div>

                      {/* بطاقة تاريخ اليوم الكريمي */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-black/70 border border-[#f5efe6]/25 rounded-2xl p-4 shadow-[0_12px_32px_rgba(0,0,0,0.65)] shrink-0">
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-[#dab888] uppercase tracking-wider">
                              {selectedAttendanceDate === todayAttendanceKey
                                ? "تاريخ اليوم (يتجدد تلقائياً)"
                                : "سجل يوم سابق"}
                            </span>
                            {selectedAttendanceDate === todayAttendanceKey && (
                              <span className="px-2 py-0.5 rounded-full bg-red-500/20 border border-red-400/45 text-[9px] font-black text-red-200">
                                LIVE TODAY
                              </span>
                            )}
                          </div>
                          <div className="text-base sm:text-lg font-black text-[#f5efe6] mt-0.5">
                            {formattedArabicDate}
                          </div>
                          <div dir="ltr" className="text-[11px] font-mono text-[#e6dccb]/65 text-right">
                            {selectedAttendanceDate}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 sm:pt-0 sm:pr-3 border-t sm:border-t-0 sm:border-r border-[#f5efe6]/15">
                          <input
                            type="date"
                            value={selectedAttendanceDate}
                            max={todayAttendanceKey}
                            onChange={(e) => {
                              if (e.target.value) {
                                setSelectedAttendanceDate(e.target.value);
                                setAbsentDraftMemberId(null);
                                setAbsentReasonInput("");
                              }
                            }}
                            className="bg-black/80 border border-[#f5efe6]/20 rounded-xl px-3 py-2 text-xs font-bold text-[#f5efe6] outline-none focus:border-[#f5efe6]"
                          />
                          {selectedAttendanceDate !== todayAttendanceKey && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAttendanceDate(todayAttendanceKey);
                                setAbsentDraftMemberId(null);
                              }}
                              className="btn-cream-ivory px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer"
                            >
                              اليوم
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* شريط البحث والفلترة السريعة بزراير كريمي */}
                  <div className="anarchy-glass rounded-[26px] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border border-[#f5efe6]/15">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#e6dccb]/60 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={attendanceSearch}
                        onChange={(e) => setAttendanceSearch(e.target.value)}
                        placeholder="ابحث باسم العضو أو يوزر الديسكورد..."
                        className="w-full bg-black/65 border border-[#f5efe6]/15 focus:border-[#f5efe6] rounded-xl pr-10 pl-4 py-2.5 text-xs text-[#f5efe6] placeholder:text-zinc-500 outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        { id: "all", label: `الكل (${familyMembersOnly.length})` },
                        { id: "present", label: `الحضور (${presentMembers.length})` },
                        { id: "absent", label: `الغياب (${absentMembers.length})` },
                        { id: "unmarked", label: `لم يُسجل (${unmarkedMembers.length})` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setAttendanceFilter(tab.id as any)}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            attendanceFilter === tab.id
                              ? "btn-cream-ivory scale-[1.02]"
                              : "btn-cream-ghost"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* كروت الأعضاء بنفس فخامة SpotlightCard وزراير الكريمي والقرمزي */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredAttendanceMembers.map((member) => {
                      const mKey = getMemberAttendanceKey(member);
                      const rec = recordsMap[mKey];
                      const isPresent = rec?.status === "present";
                      const isAbsent = rec?.status === "absent";
                      const isDraftingAbsent = absentDraftMemberId === mKey;
                      const isSavingThis = savingAttendanceId === mKey;
                      const online = isMemberOnlineDiscord(member);

                      return (
                        <SpotlightCard
                          key={mKey}
                          className={`anarchy-glass rounded-[28px] p-5 border transition-all duration-300 ${
                            isPresent
                              ? "border-[#f5efe6]/50 bg-gradient-to-br from-[#f5efe6]/[0.1] via-[#1c090d]/90 to-black/95 shadow-[0_10px_30px_rgba(245,239,230,0.1)]"
                              : isAbsent
                              ? "border-red-500/55 bg-gradient-to-br from-red-950/35 via-[#1c090d]/90 to-black/95 shadow-[0_10px_30px_rgba(239,68,68,0.14)]"
                              : "border-[#f5efe6]/15 hover:border-[#f5efe6]/35"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            {/* بيانات العضو */}
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="relative shrink-0">
                                {member.avatar_url ? (
                                  <img
                                    src={member.avatar_url}
                                    alt={member.ic_name}
                                    className="w-12 h-12 rounded-2xl object-cover border border-[#f5efe6]/25 shadow-md"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-zinc-900 to-black border border-[#f5efe6]/20 flex items-center justify-center font-black text-base text-[#f5efe6]">
                                    {(member.ic_name || "?").charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span
                                  className={`absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-full border-2 border-[#090406] ${
                                    online ? "bg-emerald-500 shadow-[0_0_8px_#10b981]" : "bg-zinc-600"
                                  }`}
                                />
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-black text-sm sm:text-base text-[#f5efe6] truncate">
                                    {member.ic_name}
                                  </h3>
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-lg ${
                                      getRoleBadgeMeta(member.rank_name).className
                                    }`}
                                  >
                                    <span>{getRoleBadgeMeta(member.rank_name).symbol}</span>
                                    <span>{member.rank_name}</span>
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  {member.discord_username && (
                                    <span dir="ltr" className="text-[11px] text-[#e6dccb]/65 truncate">
                                      @{member.discord_username}
                                    </span>
                                  )}
                                  {isPresent && (
                                    <span className="text-[10px] font-black text-[#120809] bg-[#f5efe6] px-2 py-0.5 rounded-full shadow-sm">
                                      ✓ حاضر
                                    </span>
                                  )}
                                  {isAbsent && (
                                    <span className="text-[10px] font-black text-red-200 bg-red-600/35 border border-red-400/45 px-2 py-0.5 rounded-full">
                                      ✕ غائب
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* زرارين حضور و غياب بستايل الكريمي والقرمزي الفخم */}
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={isSavingThis}
                                title={isPresent ? "اضغط مرة أخرى لإلغاء الحضور" : "تسجيل حضور"}
                                onClick={() => handleSaveMemberAttendance(member, isPresent ? "clear" : "present")}
                                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all duration-200 cursor-pointer ${
                                  isPresent
                                    ? "btn-cream-ivory ring-2 ring-emerald-400/75 scale-[1.03]"
                                    : "btn-cream-ghost hover:border-[#f5efe6]/45"
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-4 h-4 ${
                                    isPresent ? "text-emerald-700" : "text-emerald-400"
                                  }`}
                                />
                                <span>حضور</span>
                              </button>

                              <button
                                type="button"
                                disabled={isSavingThis}
                                title={isAbsent ? "اضغط مرة أخرى لإلغاء الغياب" : "تسجيل غياب"}
                                onClick={() => {
                                  if (isDraftingAbsent) {
                                    setAbsentDraftMemberId(null);
                                    setAbsentReasonInput("");
                                  } else if (isAbsent) {
                                    handleSaveMemberAttendance(member, "clear");
                                  } else {
                                    setAbsentDraftMemberId(mKey);
                                    setAbsentReasonInput("");
                                  }
                                }}
                                className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all duration-200 cursor-pointer ${
                                  isAbsent || isDraftingAbsent
                                    ? "btn-cream-crimson ring-2 ring-red-300/60 scale-[1.03]"
                                    : "btn-cream-ghost hover:border-red-400/45 hover:bg-red-950/35"
                                }`}
                              >
                                <XCircle
                                  className={`w-4 h-4 ${
                                    isAbsent || isDraftingAbsent ? "text-white" : "text-red-400"
                                  }`}
                                />
                                <span>غياب</span>
                              </button>
                            </div>
                          </div>

                          {/* عرض سبب الغياب المحفوظ */}
                          {isAbsent && rec?.reason && !isDraftingAbsent && (
                            <div className="mt-3.5 pt-3 border-t border-red-500/25 flex items-center justify-between gap-2 text-xs">
                              <div className="text-[#f5efe6]">
                                <span className="font-black text-red-400">سبب الغياب: </span>
                                <span>{rec.reason}</span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAbsentDraftMemberId(mKey);
                                    setAbsentReasonInput(rec.reason || "");
                                  }}
                                  className="text-[11px] font-bold text-[#e6dccb]/80 hover:text-white underline cursor-pointer"
                                >
                                  تعديل السبب
                                </button>
                                <button
                                  type="button"
                                  disabled={isSavingThis}
                                  onClick={() => handleSaveMemberAttendance(member, "clear")}
                                  className="text-[11px] font-bold text-red-400 hover:text-red-200 underline cursor-pointer"
                                >
                                  إلغاء الغياب
                                </button>
                              </div>
                            </div>
                          )}

                          {/* خانة سبب الغياب الإجبارية عند الضغط على غياب */}
                          <AnimatePresence>
                            {isDraftingAbsent && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="mt-3.5 pt-3.5 border-t border-[#f5efe6]/15 space-y-2.5">
                                  <label className="block text-[11px] font-black text-[#f5efe6]">
                                    سبب عدم حضور <span className="text-red-400">{member.ic_name}</span> (خانة إجبارية *):
                                  </label>
                                  <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                      type="text"
                                      required
                                      autoFocus
                                      value={absentReasonInput}
                                      onChange={(e) => setAbsentReasonInput(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          handleSaveMemberAttendance(member, "absent", absentReasonInput);
                                        }
                                      }}
                                      placeholder="اكتب سبب الغياب بالتفصيل (مثال: ظروف سفر / دراسة / بدون عذر)..."
                                      className="flex-1 bg-black/80 border border-[#f5efe6]/25 focus:border-[#f5efe6] rounded-xl px-3.5 py-2.5 text-xs text-[#f5efe6] outline-none"
                                    />
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        disabled={isSavingThis || !absentReasonInput.trim()}
                                        onClick={() =>
                                          handleSaveMemberAttendance(member, "absent", absentReasonInput)
                                        }
                                        className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                                          absentReasonInput.trim()
                                            ? "btn-cream-crimson"
                                            : "bg-zinc-900 border border-white/10 text-zinc-500 cursor-not-allowed"
                                        }`}
                                      >
                                        {isSavingThis ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Check className="w-3.5 h-3.5" />
                                        )}
                                        <span>تأكيد الغياب</span>
                                      </button>
                                      {isAbsent && (
                                        <button
                                          type="button"
                                          disabled={isSavingThis}
                                          onClick={() => handleSaveMemberAttendance(member, "clear")}
                                          className="btn-cream-ghost px-3 py-2.5 rounded-xl text-xs font-black text-red-300 cursor-pointer"
                                        >
                                          مسح الغياب
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAbsentDraftMemberId(null);
                                          setAbsentReasonInput("");
                                        }}
                                        className="btn-cream-ghost px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                                      >
                                        إغلاق
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </SpotlightCard>
                      );
                    })}
                  </div>

                  {/* التقرير والملخص اليومي المضغوط + أرشيف الأيام السابقة */}
                  {(() => {
                    const isTodaySelected = selectedAttendanceDate === todayAttendanceKey;
                    const isSelectedExpanded =
                      expandedSummaryDates[selectedAttendanceDate] !== undefined
                        ? expandedSummaryDates[selectedAttendanceDate]
                        : isTodaySelected;

                    const toggleDateCard = (dateKey: string, currentOpen: boolean) => {
                      setExpandedSummaryDates((prev) => ({
                        ...prev,
                        [dateKey]: !currentOpen,
                      }));
                    };

                    const formatShortArabicDate = (dateStr: string) => {
                      try {
                        const [y, m, d] = dateStr.split("-").map(Number);
                        const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
                        return dt.toLocaleDateString("ar-EG", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          timeZone: "Africa/Cairo",
                        });
                      } catch {
                        return dateStr;
                      }
                    };

                    const archiveDays = (Object.entries(settingsMap || {}) as [string, any][])
                      .filter(
                        ([key, val]) =>
                          key.startsWith("attendance_") &&
                          key !== `attendance_${selectedAttendanceDate}` &&
                          val?.content
                      )
                      .map(([key, val]) => {
                        const dateKey = key.replace("attendance_", "");
                        let parsedRecs: Record<string, any> = {};
                        try {
                          const p = JSON.parse(val.content);
                          parsedRecs = p?.records || {};
                        } catch {}
                        const recValues = Object.values(parsedRecs) as any[];
                        const pList = recValues.filter((r) => r?.status === "present");
                        const aList = recValues.filter((r) => r?.status === "absent");
                        return {
                          dateKey,
                          arabicDate: formatShortArabicDate(dateKey),
                          records: parsedRecs,
                          presentList: pList,
                          absentList: aList,
                        };
                      })
                      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

                    return (
                      <div className="space-y-3">
                        <div className="anarchy-glass rounded-[26px] border border-[#f5efe6]/20 overflow-hidden">
                          <div
                            onClick={() => toggleDateCard(selectedAttendanceDate, isSelectedExpanded)}
                            className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[#f5efe6]/[0.03] transition-colors select-none"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-[#f5efe6]/10 border border-[#f5efe6]/25 flex items-center justify-center shrink-0">
                                <ChevronDown
                                  className={`w-4 h-4 text-[#f5efe6] transition-transform duration-200 ${
                                    isSelectedExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="text-sm sm:text-base font-black text-[#f5efe6] truncate">
                                    ملخص {formattedArabicDate}
                                  </h3>
                                  <span
                                    dir="ltr"
                                    className="text-[10px] font-mono text-[#e6dccb]/70 bg-black/50 px-2 py-0.5 rounded-md border border-[#f5efe6]/15"
                                  >
                                    {selectedAttendanceDate}
                                  </span>
                                  {!isTodaySelected && (
                                    <span className="text-[10px] font-black text-[#dab888] bg-[#dab888]/15 border border-[#dab888]/35 px-2 py-0.5 rounded-full">
                                      يوم منتهي • اضغط للتكبير/التصغير
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-1 rounded-lg bg-[#f5efe6]/12 border border-[#f5efe6]/30 text-[11px] font-black text-[#f5efe6]">
                                ✓ {presentMembers.length} حضور
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-400/35 text-[11px] font-black text-red-300">
                                ✕ {absentMembers.length} غياب
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-black/50 border border-[#f5efe6]/15 text-[11px] font-black text-[#e6dccb]/75">
                                ⏳ {unmarkedMembers.length} متبقي
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyDailyReport();
                                }}
                                className="btn-cream-ivory px-3.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5 text-red-700" />
                                <span>نسخ التقرير</span>
                              </button>
                            </div>
                          </div>

                          <AnimatePresence initial={false}>
                            {isSelectedExpanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-[#f5efe6]/10 space-y-3.5">
                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                    <div className="rounded-2xl bg-black/50 border border-[#f5efe6]/20 p-3.5 space-y-2">
                                      <h4 className="text-xs font-black text-[#f5efe6] flex items-center gap-1.5">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>الحضور ({presentMembers.length})</span>
                                      </h4>
                                      {presentMembers.length === 0 ? (
                                        <p className="text-[11px] text-zinc-400">لا يوجد حضور مسجل.</p>
                                      ) : (
                                        <div className="flex flex-wrap gap-1.5">
                                          {presentMembers.map((m) => (
                                            <span
                                              key={getMemberAttendanceKey(m)}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5efe6]/12 border border-[#f5efe6]/25 text-[11px] font-black text-[#f5efe6]"
                                            >
                                              <Check className="w-3 h-3 text-emerald-400" />
                                              <span>{m.ic_name}</span>
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>

                                    <div className="rounded-2xl bg-black/50 border border-red-500/25 p-3.5 space-y-2">
                                      <h4 className="text-xs font-black text-red-400 flex items-center gap-1.5">
                                        <XCircle className="w-3.5 h-3.5" />
                                        <span>الغياب والأسباب ({absentMembers.length})</span>
                                      </h4>
                                      {absentMembers.length === 0 ? (
                                        <p className="text-[11px] text-zinc-400">لا يوجد غياب مسجل.</p>
                                      ) : (
                                        <div className="space-y-1.5">
                                          {absentMembers.map((m) => {
                                            const r = recordsMap[getMemberAttendanceKey(m)]?.reason || "—";
                                            return (
                                              <div
                                                key={getMemberAttendanceKey(m)}
                                                className="px-2.5 py-1.5 rounded-lg bg-red-950/35 border border-red-500/30 flex items-center justify-between gap-2 text-[11px]"
                                              >
                                                <span className="font-black text-[#f5efe6] shrink-0">✕ {m.ic_name}</span>
                                                <span className="text-red-200/90 truncate">السبب: {r}</span>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="rounded-2xl bg-black/45 border border-[#f5efe6]/15 overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => setShowFullRosterInSummary((prev) => !prev)}
                                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-black text-[#f5efe6] hover:bg-[#f5efe6]/[0.03] cursor-pointer"
                                    >
                                      <span>
                                        الكشف الكامل الموحد لجميع أعضاء العيلة ({familyMembersOnly.length})
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-[11px] text-[#dab888]">
                                        <span>{showFullRosterInSummary ? "تصغير القائمة" : "عرض الكل"}</span>
                                        <ChevronDown
                                          className={`w-3.5 h-3.5 transition-transform ${
                                            showFullRosterInSummary ? "rotate-180" : ""
                                          }`}
                                        />
                                      </span>
                                    </button>

                                    {showFullRosterInSummary && (
                                      <div className="p-3 pt-1 border-t border-[#f5efe6]/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                                        {familyMembersOnly.map((m) => {
                                          const rec = recordsMap[getMemberAttendanceKey(m)];
                                          return (
                                            <div
                                              key={getMemberAttendanceKey(m)}
                                              className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${
                                                rec?.status === "present"
                                                  ? "bg-[#f5efe6]/10 border-[#f5efe6]/30 text-[#f5efe6]"
                                                  : rec?.status === "absent"
                                                  ? "bg-red-950/30 border-red-500/35 text-red-200"
                                                  : "bg-white/[0.02] border-white/10 text-zinc-400"
                                              }`}
                                            >
                                              <span className="font-bold truncate">{m.ic_name}</span>
                                              <span className="text-[10px] font-black shrink-0">
                                                {rec?.status === "present"
                                                  ? "✓ حضر"
                                                  : rec?.status === "absent"
                                                  ? "✕ غائب"
                                                  : "• لم يُسجل"}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {archiveDays.length > 0 && (
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between px-1">
                              <span className="text-[11px] font-black text-[#e6dccb]/65">
                                سجل الأيام السابقة ({archiveDays.length}) — اضغط على أي يوم لتكبيره
                              </span>
                            </div>

                            {archiveDays.map((day) => {
                              const isDayOpen = Boolean(expandedSummaryDates[day.dateKey]);
                              return (
                                <div
                                  key={day.dateKey}
                                  className="anarchy-glass rounded-2xl border border-[#f5efe6]/15 overflow-hidden"
                                >
                                  <div
                                    onClick={() => toggleDateCard(day.dateKey, isDayOpen)}
                                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 cursor-pointer hover:bg-[#f5efe6]/[0.03] transition-colors select-none"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <ChevronDown
                                        className={`w-4 h-4 text-[#dab888] transition-transform duration-200 shrink-0 ${
                                          isDayOpen ? "rotate-180" : ""
                                        }`}
                                      />
                                      <span className="text-xs font-black text-[#f5efe6] truncate">
                                        {day.arabicDate}
                                      </span>
                                      <span
                                        dir="ltr"
                                        className="text-[10px] font-mono text-[#e6dccb]/65 bg-black/50 px-2 py-0.5 rounded border border-[#f5efe6]/15"
                                      >
                                        {day.dateKey}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded-md bg-[#f5efe6]/12 border border-[#f5efe6]/25 text-[10px] font-black text-[#f5efe6]">
                                        ✓ {day.presentList.length} حضور
                                      </span>
                                      <span className="px-2 py-0.5 rounded-md bg-red-500/15 border border-red-400/30 text-[10px] font-black text-red-300">
                                        ✕ {day.absentList.length} غياب
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedAttendanceDate(day.dateKey);
                                          setAbsentDraftMemberId(null);
                                        }}
                                        className="btn-cream-ghost px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer"
                                      >
                                        تعديل اليوم
                                      </button>
                                    </div>
                                  </div>

                                  <AnimatePresence initial={false}>
                                    {isDayOpen && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="overflow-hidden"
                                      >
                                        <div className="px-4 pb-3.5 pt-2 border-t border-[#f5efe6]/10 grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                                          <div className="rounded-xl bg-black/50 border border-[#f5efe6]/20 p-3 space-y-1.5">
                                            <div className="text-[11px] font-black text-[#f5efe6]">
                                              ✓ الحضور ({day.presentList.length})
                                            </div>
                                            {day.presentList.length === 0 ? (
                                              <p className="text-[11px] text-zinc-400">لا يوجد</p>
                                            ) : (
                                              <div className="flex flex-wrap gap-1.5">
                                                {day.presentList.map((r: any, i: number) => (
                                                  <span
                                                    key={i}
                                                    className="px-2 py-0.5 rounded-md bg-[#f5efe6]/12 border border-[#f5efe6]/25 text-[11px] font-bold text-[#f5efe6]"
                                                  >
                                                    {r.memberName}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>

                                          <div className="rounded-xl bg-black/50 border border-red-500/25 p-3 space-y-1.5">
                                            <div className="text-[11px] font-black text-red-400">
                                              ✕ الغياب والأسباب ({day.absentList.length})
                                            </div>
                                            {day.absentList.length === 0 ? (
                                              <p className="text-[11px] text-zinc-400">لا يوجد</p>
                                            ) : (
                                              <div className="space-y-1">
                                                {day.absentList.map((r: any, i: number) => (
                                                  <div
                                                    key={i}
                                                    className="px-2.5 py-1 rounded-md bg-red-950/35 border border-red-500/25 flex items-center justify-between gap-2 text-[11px]"
                                                  >
                                                    <span className="font-black text-[#f5efe6]">✕ {r.memberName}</span>
                                                    <span className="text-red-200/90 truncate">
                                                      السبب: {r.reason || "—"}
                                                    </span>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {activeTab === "tickets" && (isFamilyMember || isAdmin) && (
              <div className="space-y-6">
                {/* الهيدر */}
                <div className="anarchy-glass rounded-[34px] p-7 sm:p-9 relative overflow-hidden border border-white/15">
                  <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-red-600/20 blur-3xl" />
                  <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" />

                  <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/35 mb-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[10px] font-black text-red-300 tracking-[0.25em] uppercase">
                          ANARCHY SUPPORT • DIRECT COMMAND CHANNEL
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-4xl font-black text-white flex items-center gap-3">
                        <Ticket className="w-8 h-8 text-red-400 shrink-0" />
                        <span>مركز التيكتات والدعم</span>
                      </h2>
                      <p className="text-xs sm:text-sm text-[#e6dccb]/75 mt-1.5 max-w-2xl">
                        اختر نوع التيكت واكتب طلبك أو مشكلتك بالتفصيل — هيوصل فوراً في رسالة منظمة باسمك ومنشنك في روم القيادة بالديسكورد
                      </p>
                    </div>

                    <div className="px-4 py-3 rounded-2xl bg-black/75 border border-white/15 flex items-center gap-3 shrink-0">
                      <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/35 flex items-center justify-center text-red-400">
                        <IdCard className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-[10px] font-black text-zinc-400 uppercase">
                          مقدم التيكت
                        </span>
                        <span className="text-sm font-black text-white">
                          {(activeShopMember || currentMember)?.ic_name || "عضو العيلة"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* إشعار تأكيد آخر تيكت تم إرساله */}
                {lastSubmittedTicket && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl p-5 bg-emerald-950/50 border border-emerald-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-emerald-200">
                          تم استلام التيكت بنجاح — رقم المرجع{" "}
                          <span className="font-mono text-white bg-black/60 px-2 py-0.5 rounded-lg border border-emerald-400/30">
                            #{lastSubmittedTicket.code}
                          </span>
                        </p>
                        <p className="text-xs text-emerald-100/75 mt-0.5">
                          القسم: {lastSubmittedTicket.categoryLabel} • تم الإرسال الساعة {lastSubmittedTicket.time}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLastSubmittedTicket(null)}
                      className="px-4 py-2 rounded-xl bg-black/60 border border-white/15 text-xs font-black text-zinc-300 hover:text-white cursor-pointer self-end sm:self-auto"
                    >
                      إخفاء
                    </button>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* العمود الأيمن: اختيار نوع التيكت */}
                  <div className="lg:col-span-5 space-y-3">
                    <h3 className="text-xs font-black text-[#e6dccb]/80 uppercase tracking-wider px-1">
                      1. اختر نوع التيكت
                    </h3>
                    {TICKET_CATEGORIES.map((cat) => {
                      const selected = ticketCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setTicketCategory(cat.id)}
                          className={`w-full text-right p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                            selected
                              ? "bg-gradient-to-l from-red-950/70 via-[#19070a]/95 to-black/90 border-red-500 shadow-[0_10px_30px_rgba(220,38,38,0.22)]"
                              : "anarchy-glass border-white/12 hover:border-white/30"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-[9px] font-black tracking-[0.2em] text-red-400/90 uppercase block">
                                {cat.tag}
                              </span>
                              <p className="text-sm sm:text-base font-black text-white mt-0.5">
                                {cat.label}
                              </p>
                              <p className="text-xs text-[#e6dccb]/70 mt-1 leading-relaxed">
                                {cat.desc}
                              </p>
                            </div>
                            <div
                              className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                                selected
                                  ? "bg-red-500 border-red-400 text-white"
                                  : "border-white/20 bg-black/50"
                              }`}
                            >
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* العمود الأيسر: نموذج كتابة التيكت */}
                  <div className="lg:col-span-7">
                    <form
                      onSubmit={handleSubmitTicket}
                      className="anarchy-glass rounded-[30px] p-6 sm:p-8 border border-white/15 space-y-5"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <div>
                          <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">
                            2. تفاصيل الرسالة
                          </span>
                          <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                            {TICKET_CATEGORIES.find((c) => c.id === ticketCategory)?.label}
                          </h3>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[10px] font-black text-zinc-300 font-mono">
                          DISCORD DISPATCH
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-[#e6dccb] mb-2">
                          درجة الأهمية
                        </label>
                        <div className="grid grid-cols-3 gap-2.5">
                          {[
                            { id: "normal" as const, label: "عادي", activeClass: "bg-emerald-500/20 border-emerald-400 text-emerald-200" },
                            { id: "urgent" as const, label: "عاجل", activeClass: "bg-amber-500/20 border-amber-400 text-amber-200" },
                            { id: "critical" as const, label: "طارئ جداً", activeClass: "bg-red-500/25 border-red-500 text-red-200" },
                          ].map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setTicketPriority(p.id)}
                              className={`py-2.5 px-3 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                                ticketPriority === p.id
                                  ? p.activeClass
                                  : "bg-black/60 border-white/12 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black text-[#e6dccb] mb-2">
                          عنوان الموضوع <span className="text-zinc-500">(اختياري)</span>
                        </label>
                        <input
                          type="text"
                          value={ticketSubject}
                          onChange={(e) => setTicketSubject(e.target.value)}
                          placeholder="مثال: طلب إجازة 3 أيام / اقتراح ميزة جديدة..."
                          className="w-full rounded-2xl bg-black/75 border border-white/15 focus:border-red-500 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-[#e6dccb] mb-2">
                          اكتب كل اللي محتاجه بالتفصيل <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          rows={5}
                          required
                          value={ticketDetails}
                          onChange={(e) => setTicketDetails(e.target.value)}
                          placeholder={
                            TICKET_CATEGORIES.find((c) => c.id === ticketCategory)?.placeholder
                          }
                          className="w-full rounded-2xl bg-black/75 border border-white/15 focus:border-red-500 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-colors resize-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-black text-[#e6dccb] mb-2">
                          رابط صورة أو فيديو دليل <span className="text-zinc-500">(اختياري)</span>
                        </label>
                        <input
                          type="url"
                          value={ticketProofUrl}
                          onChange={(e) => setTicketProofUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-2xl bg-black/75 border border-white/15 focus:border-red-500 px-4 py-3 text-xs text-white placeholder:text-zinc-500 outline-none transition-colors"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={sendingTicket}
                        className="w-full py-3.5 rounded-2xl btn-cream-crimson text-sm font-black flex items-center justify-center gap-2.5 shadow-[0_12px_32px_rgba(220,38,38,0.35)] hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-60"
                      >
                        {sendingTicket ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>{sendingTicket ? "جاري إرسال التيكت..." : "إرسال التيكت الآن للديسكورد"}</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* قائمة التيكتات المفتوحة والمتابعة */}
                {(() => {
                  const selfUser = activeShopMember || currentMember;
                  const visibleTickets = isDevOnly
                    ? tickets
                    : tickets.filter(
                        (t) =>
                          (selfUser?.id && String(t.member_id) === String(selfUser.id)) ||
                          (selfUser?.discord_id &&
                            t.member_discord_id &&
                            String(t.member_discord_id) === String(selfUser.discord_id))
                      );

                  return (
                    <div className="anarchy-glass rounded-[32px] p-6 sm:p-8 border border-white/15 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                        <div>
                          <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">
                            LIVE TICKET TRACKER
                          </span>
                          <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                            {isDevOnly
                              ? `جميع التيكتات الواردة (${visibleTickets.length})`
                              : `تيكتاتي وحالة المراجعة (${visibleTickets.length})`}
                          </h3>
                        </div>
                        {isDevOnly && (
                          <span className="px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-[11px] font-black text-sky-200 self-start sm:self-auto">
                            صلاحية مسؤول التذاكر مفعّلة للاستلام والرد
                          </span>
                        )}
                      </div>

                      {visibleTickets.length === 0 ? (
                        <div className="py-10 text-center text-xs text-zinc-400">
                          لا توجد تيكتات مفتوحة حالياً.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {visibleTickets.map((t) => {
                            const isOwnerOfTicket =
                              (selfUser?.id && String(t.member_id) === String(selfUser.id)) ||
                              (selfUser?.discord_id &&
                                t.member_discord_id &&
                                String(t.member_discord_id) === String(selfUser.discord_id));
                            const isBusy = ticketActionLoadingId === t.id;

                            return (
                              <div
                                key={t.id}
                                className="rounded-2xl bg-black/70 border border-white/12 p-5 flex flex-col justify-between gap-4"
                              >
                                <div className="space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/35 text-red-300">
                                        #{t.ticket_code}
                                      </span>
                                      <span className="text-xs font-black text-white">
                                        {t.category_label}
                                      </span>
                                    </div>

                                    {t.status === "accepted" ? (
                                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-black">
                                        مقبولة ✓
                                      </span>
                                    ) : t.status === "rejected" ? (
                                      <span className="px-2.5 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-[11px] font-black">
                                        مرفوضة ✕
                                      </span>
                                    ) : (
                                      <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-black">
                                        قيد المراجعة ⏳
                                      </span>
                                    )}
                                  </div>

                                  <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-2">
                                    <span>
                                      مقدم التيكت:{" "}
                                      <strong className="text-white">{t.member_ic_name}</strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                      {t.created_at
                                        ? new Date(t.created_at).toLocaleString("ar-EG", {
                                            dateStyle: "short",
                                            timeStyle: "short",
                                          })
                                        : ""}
                                    </span>
                                  </div>

                                  {t.subject && (
                                    <p className="text-sm font-black text-amber-200">
                                      {t.subject}
                                    </p>
                                  )}

                                  <p className="text-xs text-[#e6dccb]/85 leading-relaxed bg-white/[0.03] border border-white/10 rounded-xl p-3">
                                    {t.details}
                                  </p>

                                  {t.proof_url && (
                                    <a
                                      href={t.proof_url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-block text-[11px] font-black text-sky-400 hover:underline"
                                    >
                                      🔗 فتح الرابط / الدليل المرفق
                                    </a>
                                  )}

                                  {/* حالة الاستلام */}
                                  <div className="rounded-xl px-3.5 py-2.5 bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2 text-xs">
                                    {t.claimed_by ? (
                                      <span className="text-sky-300 font-black">
                                        ✋ تم استلام التيكت بواسطة: {t.claimed_by}
                                      </span>
                                    ) : (
                                      <span className="text-zinc-400 font-bold">
                                        ⏳ في انتظار استلام مسؤول التذاكر
                                      </span>
                                    )}
                                  </div>

                                  {/* رد الإدارة والقرار */}
                                  {(t.decided_by || t.admin_reply) && (
                                    <div
                                      className={`rounded-xl p-3 border text-xs space-y-1 ${
                                        t.status === "accepted"
                                          ? "bg-emerald-950/40 border-emerald-500/35 text-emerald-100"
                                          : t.status === "rejected"
                                          ? "bg-red-950/40 border-red-500/35 text-red-100"
                                          : "bg-zinc-900/70 border-white/15 text-zinc-200"
                                      }`}
                                    >
                                      {t.decided_by && (
                                        <p className="font-black">
                                          {t.status === "accepted"
                                            ? `✅ تمت الموافقة بواسطة: ${t.decided_by}`
                                            : `❌ تم الرفض بواسطة: ${t.decided_by}`}
                                        </p>
                                      )}
                                      {t.admin_reply && (
                                        <p className="opacity-90 leading-relaxed">
                                          الرد: {t.admin_reply}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>

                                {/* أزرار التحكم (استلام للـ Dev / طلب إغلاق لصاحب التيكت) */}
                                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                                  {isDevOnly && !t.claimed_by && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => handleClaimTicket(t)}
                                      className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs font-black cursor-pointer transition-all disabled:opacity-50"
                                    >
                                      {isBusy ? "جاري الاستلام..." : "✋ استلام التيكت"}
                                    </button>
                                  )}

                                  {(isOwnerOfTicket || isDevOnly) && (
                                    <div className="mr-auto">
                                      {confirmCloseTicketId === t.id ? (
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleCloseTicket(t)}
                                            className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer"
                                          >
                                            تأكيد الإغلاق والحذف
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmCloseTicketId(null)}
                                            className="px-2.5 py-2 rounded-xl bg-white/10 text-zinc-300 text-xs font-black cursor-pointer"
                                          >
                                            تراجع
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmCloseTicketId(t.id)}
                                          className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-black cursor-pointer transition-all"
                                        >
                                          🔒 طلب إغلاق
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ============================================================= */}
            {/* 8B. قسم الخزنة (تبع الأدمن فقط — مقفول للجانج ومخفي للزائر)   */}
            {/* ============================================================= */}
            {activeTab === "vault" && isAdmin && (
              <div className="space-y-6">
                <div className="anarchy-glass rounded-[34px] p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-black text-red-400 tracking-[0.25em] uppercase">
                      ANARCHY ARMORY & RESOURCES • ADMIN ONLY
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-black text-white mt-1 flex items-center gap-3">
                      <Vault className="w-7 h-7 text-amber-400" />
                      <span>خزنة العيلة والموارد والأسلحة</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-[#e6dccb]/80 mt-1">
                      سجل الموارد الموجودة، أنواع وكميات الأسلحة، وصور المخزون الفعلية (خاص بالإدارة)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-4 py-3 rounded-2xl bg-black/60 border border-white/15 text-center">
                      <span className="text-lg font-black text-red-400 block">
                        {vaultItems
                          .filter((i) => i.category === "weapon")
                          .reduce((acc, i) => acc + Number(i.quantity || 0), 0)}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-300">إجمالي الأسلحة</span>
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-black/60 border border-white/15 text-center">
                      <span className="text-lg font-black text-emerald-400 block">
                        {vaultItems.length}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-300">أصناف مسجلة</span>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleAddVaultItem}
                  className="anarchy-glass rounded-[30px] p-6 sm:p-7 space-y-4 border border-[#f5efe6]/15"
                >
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-red-400" />
                    <span>تسجيل سلاح أو مورد جديد في الخزنة</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                        نوع السلاح أو اسم المورد
                      </label>
                      <input
                        type="text"
                        required
                        value={vaultItemName}
                        onChange={(e) => setVaultItemName(e.target.value)}
                        placeholder="مثال: AK-47 / Micro SMG / معادن / بلاستيك"
                        className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                        التصنيف
                      </label>
                      <select
                        value={vaultCategory}
                        onChange={(e) => setVaultCategory(e.target.value as any)}
                        className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                      >
                        <option value="weapon">سلاح (Weapon)</option>
                        <option value="resource">مورد (Resource)</option>
                        <option value="ammo_armor">ذخيرة / دروع</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                        العدد / الكمية
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={vaultQty}
                        onChange={(e) => setVaultQty(Number(e.target.value))}
                        className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                        تفاصيل إضافية / حالة المخزون
                      </label>
                      <input
                        type="text"
                        value={vaultNotes}
                        onChange={(e) => setVaultNotes(e.target.value)}
                        placeholder="مثال: داخل الخزنة الرئيسية — جاهز للتوزيع"
                        className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                      />
                    </div>

                    <label className="border-2 border-dashed border-[#f5efe6]/25 hover:border-red-400 rounded-2xl px-4 py-3 text-center cursor-pointer bg-black/45 flex items-center justify-center gap-2 transition-all">
                      <ImagePlus className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="text-xs font-bold text-white truncate">
                        {vaultPhotoFile
                          ? `صورة الخزنة: ${vaultPhotoFile.name}`
                          : "ارفع صورة للسلاح أو المورد في الخزنة"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setVaultPhotoFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingVaultItem}
                    className="btn-cream-ivory px-7 py-3 rounded-xl text-xs font-black cursor-pointer"
                  >
                    {savingVaultItem ? "جاري الحفظ..." : "+ إضافة للخزنة"}
                  </button>
                </form>

                {vaultItems.length === 0 ? (
                  <div className="anarchy-glass rounded-3xl p-14 text-center text-zinc-300 text-sm">
                    لا توجد أسلحة أو موارد مسجلة في الخزنة حالياً.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {vaultItems.map((item) => (
                      <SpotlightCard
                        key={item.id}
                        className="anarchy-glass rounded-[30px] overflow-hidden border border-white/15 flex flex-col justify-between"
                      >
                        <div>
                          {item.image_url && (
                            <div
                              onClick={() =>
                                setSelectedPhoto({
                                  id: item.id,
                                  title: `${item.item_name} (${item.quantity})`,
                                  image_url: item.image_url!,
                                  uploaded_by: item.updated_by || "ANARCHY VAULT",
                                  created_at: item.updated_at || new Date().toISOString(),
                                })
                              }
                              className="aspect-video bg-black overflow-hidden cursor-pointer border-b border-white/10"
                            >
                              <img
                                src={item.image_url}
                                alt={item.item_name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                          )}

                          <div className="p-5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-black px-2.5 py-0.5 rounded-lg ${
                                  item.category === "weapon"
                                    ? "bg-red-500/20 text-red-300 border border-red-500/40"
                                    : item.category === "resource"
                                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                    : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                                }`}
                              >
                                {item.category === "weapon"
                                  ? "سلاح"
                                  : item.category === "resource"
                                  ? "مورد"
                                  : item.category === "ammo_armor"
                                  ? "ذخيرة / دروع"
                                  : "أخرى"}
                              </span>
                              <span className="text-lg font-black text-white">
                                {item.quantity}{" "}
                                <span className="text-xs text-zinc-400">قطعة</span>
                              </span>
                            </div>

                            <h3 className="text-base font-black text-white">{item.item_name}</h3>
                            {item.notes && (
                              <p className="text-xs text-[#e6dccb]/80 leading-relaxed">
                                {item.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-white/10">
                          <span className="text-[10px] text-zinc-400">
                            بواسطة: {item.updated_by || "الإدارة"}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustVaultQty(item, -1)}
                              className="p-1.5 rounded-lg bg-black/70 border border-white/15 text-red-400 hover:bg-red-500/20 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustVaultQty(item, 1)}
                              className="p-1.5 rounded-lg bg-black/70 border border-white/15 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVaultItem(item)}
                              className="p-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </SpotlightCard>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================= */}
            {/* 9. Logs الخزنة والسلاح (تعديل + حذف + عرض للأدمن فقط)         */}
            {/* ============================================================= */}
            {activeTab === "weapons" && isAdmin && (
              <div className="anarchy-glass rounded-[34px] p-7 sm:p-9">
                <div className="mb-6">
                  <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
                    <Crosshair className="w-6 h-6 text-red-500" />
                    <span>Logs الخزنة والسلاح (سري للإدارة)</span>
                  </h2>
                  <p className="text-xs text-[#e6dccb]/80 mt-1">
                    سجل كامل بكل حركات السحب والتسليم في الخزنة — يمكنك تعديل أو حذف أي سجل مباشرة
                  </p>
                </div>

                <div className="space-y-3">
                  {weaponLogs.length === 0 ? (
                    <div className="text-center py-14 text-zinc-300 text-sm">
                      لا توجد حركات مسجلة في الخزنة حتى الآن.
                    </div>
                  ) : (
                    weaponLogs.map((log) => {
                      const isWithdraw = log.action_type === "withdraw";
                      const isEditing = editingLogId === log.id;

                      return (
                        <div
                          key={log.id}
                          className="p-4 rounded-2xl bg-black/60 border border-white/15 space-y-3"
                        >
                          {isEditing ? (
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-xs">
                              <select
                                value={editLogType}
                                onChange={(e) => setEditLogType(e.target.value as any)}
                                className="sm:col-span-2 bg-black border border-white/20 rounded-xl px-3 py-2 text-white outline-none"
                              >
                                <option value="deposit">تسليم</option>
                                <option value="withdraw">سحب</option>
                              </select>

                              <input
                                type="text"
                                value={editLogMember}
                                onChange={(e) => setEditLogMember(e.target.value)}
                                placeholder="اسم العضو"
                                className="sm:col-span-3 bg-black border border-white/20 rounded-xl px-3 py-2 text-white outline-none"
                              />

                              <input
                                type="text"
                                value={editLogWeapon}
                                onChange={(e) => setEditLogWeapon(e.target.value)}
                                placeholder="الصنف"
                                className="sm:col-span-3 bg-black border border-white/20 rounded-xl px-3 py-2 text-white outline-none"
                              />

                              <input
                                type="number"
                                min={1}
                                value={editLogQty}
                                onChange={(e) => setEditLogQty(Number(e.target.value))}
                                className="sm:col-span-1 bg-black border border-white/20 rounded-xl px-2.5 py-2 text-white outline-none text-center"
                              />

                              <input
                                type="text"
                                value={editLogNotes}
                                onChange={(e) => setEditLogNotes(e.target.value)}
                                placeholder="ملاحظات"
                                className="sm:col-span-3 bg-black border border-white/20 rounded-xl px-3 py-2 text-white outline-none"
                              />

                              <div className="sm:col-span-12 flex justify-end gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleSaveLogEdit(log.id)}
                                  className="btn-cream-ivory px-4 py-1.5 rounded-xl font-black flex items-center gap-1 cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>حفظ التعديل</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingLogId(null)}
                                  className="btn-cream-ghost px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>إلغاء</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3.5">
                                <div
                                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                    isWithdraw
                                      ? "bg-red-500/20 text-red-400 border border-red-500/35"
                                      : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                                  }`}
                                >
                                  {isWithdraw ? (
                                    <ArrowUpRight className="w-5 h-5" />
                                  ) : (
                                    <ArrowDownLeft className="w-5 h-5" />
                                  )}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-black text-sm text-white">
                                      {log.member_name}
                                    </span>
                                    <span
                                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-md ${
                                        isWithdraw
                                          ? "bg-red-500/20 text-red-300"
                                          : "bg-emerald-500/20 text-emerald-300"
                                      }`}
                                    >
                                      {isWithdraw ? "سحب" : "تسليم"}
                                    </span>
                                    <span className="text-sm font-black text-[#f5efe6]">
                                      {log.quantity}x {log.weapon_name}
                                    </span>
                                  </div>
                                  {log.serial_or_notes && (
                                    <p className="text-xs text-zinc-300 mt-0.5">
                                      ملاحظات: {log.serial_or_notes}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-4">
                                <div className="text-right sm:text-left text-[11px] text-zinc-400">
                                  <div>
                                    {new Date(log.logged_at).toLocaleString("ar-EG", {
                                      dateStyle: "medium",
                                      timeStyle: "short",
                                    })}
                                  </div>
                                  <div>سجّلها: {log.logged_by}</div>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => startEditingLog(log)}
                                    title="تعديل اللوج"
                                    className="btn-cream-ghost p-2 rounded-xl text-amber-300 hover:text-amber-200 cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWeaponLog(log)}
                                    title="حذف اللوج"
                                    className="p-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ============================================================= */}
            {/* 10. داشبورد الأدمن الفخم                                      */}
            {/* ============================================================= */}
            {activeTab === "admin" && isAdmin && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="anarchy-glass rounded-[26px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#e6dccb]/75">أعضاء العيلة</span>
                      <span className="text-2xl font-black text-white block mt-1">
                        {familyMembersOnly.length}
                      </span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-[#f5efe6]/15 border border-[#f5efe6]/25 flex items-center justify-center text-[#f5efe6]">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="anarchy-glass rounded-[26px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#e6dccb]/75">طلبات معلقة</span>
                      <span className="text-2xl font-black text-amber-400 block mt-1">
                        {pendingAppsCount}
                      </span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="anarchy-glass rounded-[26px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#e6dccb]/75">عناصر الخزنة</span>
                      <span className="text-2xl font-black text-red-400 block mt-1">
                        {vaultItems.length}
                      </span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
                      <Vault className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="anarchy-glass rounded-[26px] p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold text-[#e6dccb]/75">منشورات المعرض</span>
                      <span className="text-2xl font-black text-emerald-400 block mt-1">
                        {photos.length}
                      </span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <aside className="lg:col-span-3 anarchy-glass rounded-[28px] p-3 space-y-1.5">
                    {[
                      { id: "members", label: "الأعضاء والرولات والنقاط", icon: Users },
                      {
                        id: "apps",
                        label: `طلبات التقديم (${pendingAppsCount})`,
                        icon: UserPlus,
                      },
                      {
                        id: "tickets",
                        label: `إدارة التيكتات (${tickets.filter((t) => t.status === "open").length})`,
                        icon: Ticket,
                      },
                      { id: "armory", label: "حركات لوج السلاح والخزنة", icon: Crosshair },
                      { id: "vault", label: "إدارة مخزون الخزنة", icon: Vault },
                      { id: "tasks", label: "إدارة التاسك الأسبوعي", icon: CheckSquare },
                      { id: "announce", label: "إرسال Announcement 📢", icon: Megaphone },
                      { id: "content", label: "حالة العيلة والصور والقوانين", icon: Sparkles },
                    ].map((st) => {
                      const Icon = st.icon;
                      const isSelected = adminSubTab === st.id;
                      return (
                        <button
                          key={st.id}
                          onClick={() => setAdminSubTab(st.id as AdminSubTab)}
                          className={`w-full px-4 py-3.5 rounded-2xl text-xs font-black flex items-center gap-3 transition-all cursor-pointer text-right ${
                            isSelected
                              ? "btn-cream-ivory"
                              : "text-[#f5efe6]/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? "text-red-600" : "text-red-400"
                            }`}
                          />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </aside>

                  <div className="lg:col-span-9 space-y-6">
                    {adminSubTab === "members" && (
                      <div className="space-y-6">
                        <div className="anarchy-glass rounded-[30px] p-6">
                          <h3 className="text-base font-black text-white mb-3">
                            ضم عضو جديد للعيلة مباشرة
                          </h3>
                          <form
                            onSubmit={handleAddDirectMember}
                            className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                          >
                            <input
                              type="email"
                              required
                              value={newMemberEmail}
                              onChange={(e) => setNewMemberEmail(e.target.value)}
                              placeholder="إيميل الديسكورد للعضو"
                              dir="ltr"
                              className="bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none text-left"
                            />
                            <input
                              type="text"
                              required
                              value={newMemberIcName}
                              onChange={(e) => setNewMemberIcName(e.target.value)}
                              placeholder="اسم الشخصية (IC Name)"
                              className="bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                            />
                            <select
                              value={newMemberRank}
                              onChange={(e) => setNewMemberRank(e.target.value)}
                              className="bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                            >
                              {AVAILABLE_ROLES.map((r) => (
                                <option key={r.label} value={r.label}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              className="btn-cream-ivory py-3 rounded-xl text-xs font-black cursor-pointer"
                            >
                              + ضم العضو للعيلة
                            </button>
                          </form>
                          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] text-zinc-400">
                              لو ضفت عضو يدوي وصورته لسه مش ظاهرة، اسحب صورهم من سيرفر الديسكورد مباشرة:
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch("/api/sync-discord-avatars", { method: "POST" });
                                const data = await res.json();
                                if (res.ok) {
                                  await fetchAllData();
                                  pushTacticalToast(`تم تحديث صور الديسكورد لـ (${data.updatedCount}) عضو بنجاح! 🎉`);
                                } else {
                                  pushTacticalToast("فشل المزامنة: " + (data.error || "تأكد من صلاحية البوت"));
                                }
                              }}
                              className="btn-cream-ghost px-4 py-2 rounded-xl text-xs font-black text-amber-300 hover:text-white cursor-pointer"
                            >
                              🔄 مزامنة صور الديسكورد من السيرفر
                            </button>
                          </div>
                        </div>

                        <div className="anarchy-glass rounded-[30px] p-6 space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-black text-white">
                              أعضاء العيلة برولاتهم ({familyMembersOnly.length})
                            </h3>
                            <span className="text-[11px] text-zinc-400">
                              التحكم في الرولات، النقط، والتحذيرات (Warns)
                            </span>
                          </div>

                          {familyMembersOnly.map((m) => {
                            const memberWarns = warns.filter((w) => w.member_id === m.id);
                            const mRoles = getMemberRoles(m);

                            return (
                              <div
                                key={m.id}
                                className="p-4 rounded-2xl bg-black/60 border border-white/15 space-y-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    {m.avatar_url ? (
                                      <img
                                        src={m.avatar_url}
                                        alt={m.ic_name}
                                        className="w-10 h-10 rounded-xl object-cover"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-xl bg-red-950/70 flex items-center justify-center font-black text-red-400">
                                        {m.ic_name.charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <div className="font-black text-sm text-white flex items-center gap-1.5 flex-wrap">
                                        <span>{m.ic_name}</span>
                                        {mRoles.map((rl) => (
                                          <span
                                            key={rl}
                                            className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/35 px-2 py-0.5 rounded-md"
                                          >
                                            {rl}
                                          </span>
                                        ))}
                                      </div>
                                      <div className="text-[11px] text-zinc-400">{m.discord_username ? <span dir="ltr">@{m.discord_username}</span> : ""}</div>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setDossierMember(m)}
                                      className="btn-cream-ghost px-2.5 py-2 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer"
                                    >
                                      <IdCard className="w-3.5 h-3.5 text-red-400" />
                                      <span>ID</span>
                                    </button>

                                    <div className="flex items-center gap-1 bg-black border border-white/15 rounded-xl px-2 py-1">
                                      <button
                                        onClick={() => handleQuickPoints(m, -1)}
                                        title="خصم نقطة"
                                        className="p-1 text-red-400 hover:bg-red-500/20 rounded-lg cursor-pointer"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <span className="text-xs font-black px-2 text-[#f5efe6]">
                                        {m.points} PTS
                                      </span>
                                      <button
                                        onClick={() => handleQuickPoints(m, 1)}
                                        title="إضافة نقطة"
                                        className="p-1 text-emerald-400 hover:bg-emerald-500/20 rounded-lg cursor-pointer"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <button
                                      onClick={() =>
                                        warnMemberId === m.id
                                          ? setWarnMemberId(null)
                                          : setWarnMemberId(m.id)
                                      }
                                      className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center gap-1 cursor-pointer"
                                    >
                                      <AlertTriangle className="w-3.5 h-3.5" />
                                      <span>Warn ({memberWarns.length})</span>
                                    </button>

                                    <button
                                      onClick={() =>
                                        editingMemberId === m.id
                                          ? setEditingMemberId(null)
                                          : startEditingMember(m)
                                      }
                                      className="btn-cream-ghost px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                                    >
                                      {editingMemberId === m.id
                                        ? "إغلاق"
                                        : "تعديل الرولات والروابط"}
                                    </button>

                                                                        {m.id !== currentMember?.id &&
                                      m.email.toLowerCase() !==
                                        currentUserEmail.toLowerCase() && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteMember(m)}
                                          title="حذف / طرد العضو من الموقع نهائياً"
                                          className="px-3 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/35 border border-red-500/45 text-red-400 hover:text-red-300 text-xs font-black flex items-center gap-1 cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                          <span>حذف</span>
                                        </button>
                                      )}
</div>
                                </div>

                                {memberWarns.length > 0 && (
                                  <div className="flex flex-wrap gap-2 pt-1">
                                    {memberWarns.map((w) => (
                                      <div
                                        key={w.id}
                                        className="text-[11px] bg-amber-950/50 border border-amber-500/35 text-amber-200 px-3 py-1.5 rounded-xl flex items-center gap-2"
                                      >
                                        <span className="font-black text-amber-400">
                                          Warn #{w.warn_number}:
                                        </span>
                                        <span>{w.reason}</span>
                                        <span className="text-zinc-400">
                                          (ينتهي{" "}
                                          {new Date(w.expires_at).toLocaleDateString("ar-EG")})
                                        </span>
                                        <button
                                          onClick={() => handleRemoveWarn(w.id)}
                                          className="text-red-400 hover:text-red-300 font-black cursor-pointer"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {warnMemberId === m.id && (
                                  <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex flex-col sm:flex-row gap-2.5">
                                    <input
                                      type="text"
                                      value={warnReason}
                                      onChange={(e) => setWarnReason(e.target.value)}
                                      placeholder={`سبب الـ Warn رقم #${memberWarns.length + 1} (سيخصم ${(memberWarns.length + 1) === 1 ? 5 : (memberWarns.length + 1) === 2 ? 10 : 15} نقط ويبعت Warn)...`}
                                      className="flex-1 bg-black/75 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
                                    />
                                    <button
                                      onClick={() => handleIssueWarn(m)}
                                      className="btn-cream-crimson px-4 py-2 rounded-xl text-xs font-black cursor-pointer shrink-0"
                                    >
                                      تأكيد Warn (-{(memberWarns.length + 1) === 1 ? 5 : (memberWarns.length + 1) === 2 ? 10 : 15} نقط + Discord)
                                    </button>
                                  </div>
                                )}

                                {editingMemberId === m.id && (
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs">
                                    <div className="sm:col-span-3 bg-black/70 border border-white/15 rounded-2xl p-3.5">
                                      <label className="text-zinc-300 font-bold block mb-2">
                                        اختر الرولات للعضو (تقدر تختار أكثر من رول مع بعض):
                                      </label>
                                      <div className="flex flex-wrap gap-2">
                                        {AVAILABLE_ROLES.map((r) => {
                                          const active = editRolesList.includes(r.label);
                                          return (
                                            <button
                                              key={r.label}
                                              type="button"
                                              onClick={() => toggleMemberRoleChip(r.label)}
                                              className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                                                active
                                                  ? "btn-cream-ivory ring-2 ring-red-500"
                                                  : "bg-zinc-900 border border-white/15 text-zinc-400 hover:text-white"
                                              }`}
                                            >
                                              {active ? `✓ ${r.label}` : `+ ${r.label}`}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">
                                        اسم الشخصية IC
                                      </label>
                                      <input
                                        value={editIcName}
                                        onChange={(e) => setEditIcName(e.target.value)}
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">
                                        صلاحية الموقع
                                      </label>
                                      <select
                                        value={editRole}
                                        onChange={(e) => setEditRole(e.target.value as any)}
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
                                      >
                                        <option value="member">Member (عضو)</option>
                                        <option value="admin">Admin (إدارة)</option>
                                        <option value="super_admin">Super Admin (قيادة)</option>
                                      </select>
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">
                                        النقاط الحالية
                                      </label>
                                      <input
                                        type="number"
                                        value={editPoints}
                                        onChange={(e) => setEditPoints(Number(e.target.value))}
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">رابط Kick</label>
                                      <input
                                        value={editKickUrl}
                                        onChange={(e) => setEditKickUrl(e.target.value)}
                                        placeholder="https://kick.com/..."
                                        dir="ltr"
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white text-left"
                                      />
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">
                                        رابط YouTube
                                      </label>
                                      <input
                                        value={editYoutubeUrl}
                                        onChange={(e) => setEditYoutubeUrl(e.target.value)}
                                        placeholder="https://youtube.com/..."
                                        dir="ltr"
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white text-left"
                                      />
                                    </div>

                                    <div>
                                      <label className="text-zinc-300 block mb-1">رابط TikTok</label>
                                      <input
                                        value={editTiktokUrl}
                                        onChange={(e) => setEditTiktokUrl(e.target.value)}
                                        placeholder="https://tiktok.com/@..."
                                        dir="ltr"
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white text-left"
                                      />
                                    </div>

                                    <div className="sm:col-span-2">
                                      <label className="text-zinc-300 block mb-1">
                                        Discord Username
                                      </label>
                                      <input
                                        value={editDiscordUser}
                                        onChange={(e) => setEditDiscordUser(e.target.value)}
                                        className="w-full bg-black border border-white/15 rounded-xl px-3 py-2 text-white"
                                      />
                                    </div>

                                    <div className="flex items-end">
                                      <button
                                        onClick={() => saveMemberEdits(m.id)}
                                        className="w-full btn-cream-ivory py-2.5 rounded-xl font-black cursor-pointer"
                                      >
                                        حفظ التعديلات
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {adminSubTab === "apps" && (
                      <div className="anarchy-glass rounded-[30px] p-7 space-y-4">
                        <h3 className="text-lg font-black text-white">
                          طلبات الانضمام للعيلة والكليبرز ({applications.length})
                        </h3>
                        {applications.length === 0 ? (
                          <p className="text-xs text-zinc-300 py-8 text-center">
                            لا توجد طلبات تقديم حتى الآن.
                          </p>
                        ) : (
                          applications.map((app) => (
                            <div
                              key={app.id}
                              className="p-5 rounded-2xl bg-black/60 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                            >
                              <div className="space-y-1.5 text-xs">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-base text-white">
                                    {app.ic_name}
                                  </span>
                                  <span className="text-zinc-300">({app.real_name_age})</span>
                                  <span className="text-red-400 font-bold">
                                    - Discord: {app.discord_username}
                                  </span>
                                  <span className="text-amber-300 font-bold">
                                    - {app.fivem_hours}
                                  </span>
                                </div>
                                <p className="text-[#f5efe6]">
                                  <strong>التفاصيل:</strong> {app.why_anarchy}
                                </p>
                                {app.previous_gangs && (
                                  <p className="text-zinc-300">
                                    <strong>روابط / عائلات سابقة:</strong> {app.previous_gangs}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {app.status === "pending" ? (
                                  <>
                                    <button
                                      onClick={() => handleApplicationDecision(app, "accepted")}
                                      className="btn-cream-ivory px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer"
                                    >
                                      قبول ✓
                                    </button>
                                    <button
                                      onClick={() => handleApplicationDecision(app, "rejected")}
                                      className="btn-cream-crimson px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer"
                                    >
                                      رفض ✕
                                    </button>
                                  </>
                                ) : (
                                  <span
                                    className={`text-xs font-black px-3 py-1.5 rounded-xl ${
                                      app.status === "accepted"
                                        ? "bg-emerald-500/20 text-emerald-400"
                                        : "bg-red-500/20 text-red-400"
                                    }`}
                                  >
                                    {app.status === "accepted" ? "تم القبول ✓" : "مرفوض ✕"}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {adminSubTab === "armory" && (
                      <div className="space-y-6">
                        <div className="anarchy-glass rounded-[30px] p-7">
                          <h3 className="text-lg font-black text-white mb-1">
                            تسجيل حركة في Logs الخزنة والسلاح
                          </h3>
                          <p className="text-xs text-[#e6dccb]/80 mb-5">
                            اختر العضو من القائمة المنسدلة المخصصة وسجّل السحب أو التسليم
                          </p>

                          <form onSubmit={handleAddWeaponLog} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  نوع الحركة
                                </label>
                                <select
                                  value={newLogType}
                                  onChange={(e) => setNewLogType(e.target.value as any)}
                                  className="w-full bg-black/75 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                >
                                  <option value="deposit">تسليم للخزنة (Deposit)</option>
                                  <option value="withdraw">سحب من الخزنة (Withdraw)</option>
                                </select>
                              </div>

                              <div className="relative">
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  مين العضو؟
                                </label>
                                <button
                                  type="button"
                                  onClick={() => setMemberDropdownOpen((prev) => !prev)}
                                  className="w-full bg-black/75 hover:bg-black/90 border border-white/15 hover:border-red-400/50 rounded-xl px-4 py-3 text-xs text-white flex items-center justify-between gap-2 cursor-pointer transition-all"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {selectedLogMemberObj ? (
                                      <>
                                        {selectedLogMemberObj.avatar_url ? (
                                          <img
                                            src={selectedLogMemberObj.avatar_url}
                                            alt=""
                                            className="w-6 h-6 rounded-lg object-cover shrink-0"
                                          />
                                        ) : (
                                          <span className="w-6 h-6 rounded-lg bg-red-950 text-red-400 font-black flex items-center justify-center shrink-0">
                                            {selectedLogMemberObj.ic_name.charAt(0).toUpperCase()}
                                          </span>
                                        )}
                                        <span className="font-black text-white truncate">
                                          {selectedLogMemberObj.ic_name}
                                        </span>
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-[#f5efe6] text-[#120809] font-black shrink-0">
                                          {selectedLogMemberObj.rank_name}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="text-zinc-400">
                                        {newLogMember || "اختر عضو العيلة من القائمة..."}
                                      </span>
                                    )}
                                  </div>
                                  <ChevronDown
                                    className={`w-4 h-4 text-red-400 shrink-0 transition-transform ${
                                      memberDropdownOpen ? "rotate-180" : ""
                                    }`}
                                  />
                                </button>

                                <AnimatePresence>
                                  {memberDropdownOpen && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                      transition={{ duration: 0.15 }}
                                      className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#110507]/98 backdrop-blur-2xl border border-[#f5efe6]/20 shadow-[0_20px_50px_rgba(0,0,0,0.95)] p-2 z-40"
                                    >
                                      <div className="flex items-center gap-2 px-3 py-2 mb-1.5 rounded-xl bg-black/75 border border-white/10">
                                        <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                        <input
                                          type="text"
                                          value={memberSearchQuery}
                                          onChange={(e) => setMemberSearchQuery(e.target.value)}
                                          placeholder="ابحث باسم العضو أو رتبته..."
                                          className="w-full bg-transparent text-xs text-white outline-none"
                                        />
                                      </div>

                                      <div className="max-h-56 overflow-y-auto space-y-1">
                                        {filteredDropdownMembers.map((m) => {
                                          const isSelected = newLogMember === m.ic_name;
                                          const online = isMemberOnlineDiscord(m);
                                          return (
                                            <button
                                              key={m.id}
                                              type="button"
                                              onClick={() => {
                                                setNewLogMember(m.ic_name);
                                                setMemberDropdownOpen(false);
                                                setMemberSearchQuery("");
                                              }}
                                              className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                                isSelected
                                                  ? "bg-red-600/25 border border-red-500/50 text-white"
                                                  : "hover:bg-white/10 text-[#f5efe6]"
                                              }`}
                                            >
                                              <div className="flex items-center gap-2.5 min-w-0">
                                                <span
                                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                                    online ? "bg-emerald-400" : "bg-zinc-600"
                                                  }`}
                                                />
                                                <span className="font-black truncate">
                                                  {m.ic_name}
                                                </span>
                                              </div>
                                              <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${getRoleBadgeMeta(m.rank_name).className}`}>
  <span className="text-[9px]">{getRoleBadgeMeta(m.rank_name).symbol}</span>
  <span>{m.rank_name}</span>
</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  سلّم إيه أو سحب إيه؟
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={newLogWeapon}
                                  onChange={(e) => setNewLogWeapon(e.target.value)}
                                  placeholder="مثال: AK-47 / دروع / فلوس خزنة..."
                                  className="w-full bg-black/75 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  كام قطعة؟
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  required
                                  value={newLogQty}
                                  onChange={(e) => setNewLogQty(Number(e.target.value))}
                                  className="w-full bg-black/75 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                ملاحظات (اختياري)
                              </label>
                              <input
                                type="text"
                                value={newLogNotes}
                                onChange={(e) => setNewLogNotes(e.target.value)}
                                placeholder="أي تفاصيل إضافية..."
                                className="w-full bg-black/75 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                              />
                            </div>

                            <button
                              type="submit"
                              className="w-full btn-cream-crimson py-3.5 rounded-xl text-xs font-black cursor-pointer"
                            >
                              تسجيل في Logs الخزنة والسلاح
                            </button>
                          </form>
                        </div>

                        <div className="anarchy-glass rounded-[30px] p-7 space-y-3">
                          <h4 className="text-base font-black text-white mb-2">
                            آخر الحركات المسجلة (تعديل / حذف)
                          </h4>
                          {weaponLogs.slice(0, 15).map((log) => (
                            <div
                              key={log.id}
                              className="p-3.5 rounded-2xl bg-black/60 border border-white/15 flex items-center justify-between gap-3 text-xs"
                            >
                              <div>
                                <span className="font-black text-white">{log.member_name}</span>{" "}
                                <span
                                  className={
                                    log.action_type === "withdraw"
                                      ? "text-red-400 font-bold"
                                      : "text-emerald-400 font-bold"
                                  }
                                >
                                  ({log.action_type === "withdraw" ? "سحب" : "تسليم"})
                                </span>{" "}
                                <span className="text-[#f5efe6] font-black">
                                  {log.quantity}x {log.weapon_name}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTab("weapons");
                                    startEditingLog(log);
                                  }}
                                  className="btn-cream-ghost px-2.5 py-1.5 rounded-lg text-amber-300 font-bold cursor-pointer"
                                >
                                  تعديل
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWeaponLog(log)}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-400 font-bold cursor-pointer"
                                >
                                  حذف
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {adminSubTab === "vault" && (
                      <div className="anarchy-glass rounded-[30px] p-7 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-black text-white">
                              إدارة مخزون الخزنة والموارد والأسلحة
                            </h3>
                            <p className="text-xs text-[#e6dccb]/80 mt-1">
                              أنت الآن تملك صلاحية إضافة الأصناف ورفع الصور وتعديل الكميات من تبويب الخزنة الكامل
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("vault")}
                            className="btn-cream-ivory px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer shrink-0"
                          >
                            فتح صفحة الخزنة الكاملة
                          </button>
                        </div>
                      </div>
                    )}

                    {adminSubTab === "tasks" && (
                      <div className="anarchy-glass rounded-[30px] p-7 space-y-5">
                        <div>
                          <h3 className="text-lg font-black text-white">
                            إدارة التاسك الأسبوعي (إضافة، حذف، وتعديل المسلّمين)
                          </h3>
                          <p className="text-xs text-[#e6dccb]/75 mt-1">
                            اضغط على اسم أي عضو لتأكيد تسليمه أو إلغاء تسليمه حتى بعد الحفظ، أو احذف التاسك بالكامل
                          </p>
                        </div>

                        <form
                          onSubmit={handleAddWeeklyTask}
                          className="flex flex-col sm:flex-row gap-3"
                        >
                          <input
                            type="text"
                            required
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="عنوان تاسك الأسبوع..."
                            className="flex-1 bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                          />
                          <button
                            type="submit"
                            className="btn-cream-ivory px-6 py-3 rounded-xl text-xs font-black cursor-pointer"
                          >
                            + إضافة تاسك جديد
                          </button>
                        </form>

                        <div className="space-y-4">
                          {tasks.map((task) => {
                            const taskSubs = submissions.filter((s) => s.task_id === task.id);
                            return (
                              <div
                                key={task.id}
                                className="p-5 rounded-2xl bg-black/60 border border-white/15 space-y-3.5"
                              >
                                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                                  <div>
                                    <span className="font-black text-sm text-white block">
                                      {task.title}
                                    </span>
                                    <span className="text-[11px] text-emerald-400 font-bold">
                                      سلّم التاسك: {taskSubs.length} من {familyMembersOnly.length} عضو
                                    </span>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteWeeklyTask(task)}
                                    title="حذف التاسك بالكامل"
                                    className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-red-400 text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>حذف التاسك</span>
                                  </button>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {familyMembersOnly.map((m) => {
                                    const done = taskSubs.some((s) => s.member_id === m.id);
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => handleToggleTaskSubmission(task, m)}
                                        title={
                                          done
                                            ? "اضغط لإزالة العضو من قائمة المسلّمين"
                                            : "اضغط لتأكيد تسليم العضو"
                                        }
                                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                                          done
                                            ? "bg-emerald-600/30 border border-emerald-500/50 text-emerald-200 hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-200"
                                            : "btn-cream-ghost"
                                        }`}
                                      >
                                        <UserCheck className="w-3.5 h-3.5" />
                                        <span>
                                          {done ? `✓ ${m.ic_name} (اضغط للإزالة)` : m.ic_name}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {adminSubTab === "tickets" && (
                      <div className="anarchy-glass rounded-[30px] p-7 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-black text-white flex items-center gap-2">
                              <Ticket className="w-5 h-5 text-red-500" />
                              <span>إدارة تيكتات العيلة ({tickets.length})</span>
                            </h3>
                            <p className="text-xs text-[#e6dccb]/80 mt-1">
                              عرض كل تيكت بالشخص المستلم وحالته — الاستلام والقبول والرفض متاح لمسؤول التذاكر فقط
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {[
                              { id: "all" as const, label: `الكل (${tickets.length})` },
                              {
                                id: "open" as const,
                                label: `قيد المراجعة (${tickets.filter((t) => t.status === "open").length})`,
                              },
                              {
                                id: "accepted" as const,
                                label: `مقبولة (${tickets.filter((t) => t.status === "accepted").length})`,
                              },
                              {
                                id: "rejected" as const,
                                label: `مرفوضة (${tickets.filter((t) => t.status === "rejected").length})`,
                              },
                            ].map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setAdminTicketFilter(f.id)}
                                className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-all ${
                                  adminTicketFilter === f.id
                                    ? "btn-cream-ivory"
                                    : "bg-black/60 border border-white/12 text-zinc-300 hover:text-white"
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {(() => {
                          const filteredAdminTickets = tickets.filter((t) =>
                            adminTicketFilter === "all" ? true : t.status === adminTicketFilter
                          );

                          if (filteredAdminTickets.length === 0) {
                            return (
                              <p className="text-xs text-zinc-300 py-10 text-center">
                                لا توجد تيكتات في هذا التصنيف حالياً.
                              </p>
                            );
                          }

                          return (
                            <div className="space-y-4">
                              {filteredAdminTickets.map((t) => {
                                const isBusy = ticketActionLoadingId === t.id;
                                return (
                                  <div
                                    key={t.id}
                                    className="rounded-2xl bg-black/75 border border-white/15 p-5 space-y-4"
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                      <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/35 text-red-300">
                                            #{t.ticket_code}
                                          </span>
                                          <span className="text-sm font-black text-white">
                                            {t.category_label}
                                          </span>
                                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300">
                                            {t.priority === "critical"
                                              ? "🔴 طارئ جداً"
                                              : t.priority === "urgent"
                                              ? "🟠 عاجل"
                                              : "🟢 عادي"}
                                          </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 mt-1.5">
                                          مقدم التيكت:{" "}
                                          <strong className="text-white">{t.member_ic_name}</strong>
                                          {t.member_discord_username
                                            ? ` (@${t.member_discord_username})`
                                            : ""}{" "}
                                          • {t.member_rank || "Gang"}
                                        </p>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2">
                                        {t.claimed_by ? (
                                          <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-200 text-xs font-black">
                                            ✋ مستلم بواسطة: {t.claimed_by}
                                          </span>
                                        ) : (
                                          <span className="px-3 py-1 rounded-full bg-zinc-800 border border-white/15 text-zinc-300 text-xs font-black">
                                            غير مستلم بعد
                                          </span>
                                        )}

                                        {t.status === "accepted" ? (
                                          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
                                            مقبولة ✓
                                          </span>
                                        ) : t.status === "rejected" ? (
                                          <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-black">
                                            مرفوضة ✕
                                          </span>
                                        ) : (
                                          <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black">
                                            قيد المراجعة ⏳
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {t.subject && (
                                      <p className="text-sm font-black text-amber-200">
                                        📌 {t.subject}
                                      </p>
                                    )}

                                    <p className="text-xs text-[#f5efe6]/90 leading-relaxed bg-white/[0.03] border border-white/10 rounded-xl p-3.5">
                                      {t.details}
                                    </p>

                                    {t.proof_url && (
                                      <a
                                        href={t.proof_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-block text-xs font-black text-sky-400 hover:underline"
                                      >
                                        🔗 فتح الدليل المرفق
                                      </a>
                                    )}

                                    {t.decided_by && (
                                      <p className="text-xs font-black text-zinc-300">
                                        {t.status === "accepted"
                                          ? `✅ تمت الموافقة بواسطة: ${t.decided_by}`
                                          : `❌ تم الرفض بواسطة: ${t.decided_by}`}
                                        {t.admin_reply ? ` — الرد: ${t.admin_reply}` : ""}
                                      </p>
                                    )}

                                    {isDevOnly ? (
                                      <div className="pt-3 border-t border-white/10 space-y-3">
                                        <input
                                          type="text"
                                          value={ticketReplyDrafts[t.id] ?? t.admin_reply ?? ""}
                                          onChange={(e) =>
                                            setTicketReplyDrafts((prev) => ({
                                              ...prev,
                                              [t.id]: e.target.value,
                                            }))
                                          }
                                          placeholder="اكتب ردك أو سبب القبول / الرفض (سيظهر للعضو وفي الديسكورد)..."
                                          className="w-full rounded-xl bg-black border border-white/15 focus:border-red-500 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 outline-none"
                                        />

                                        <div className="flex flex-wrap items-center gap-2">
                                          {!t.claimed_by && (
                                            <button
                                              type="button"
                                              disabled={isBusy}
                                              onClick={() => handleClaimTicket(t)}
                                              className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs font-black cursor-pointer"
                                            >
                                              ✋ استلام التيكت
                                            </button>
                                          )}

                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleDecideTicket(t, "accepted")}
                                            className="px-4 py-2 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                                          >
                                            ✅ قبول التيكت
                                          </button>

                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleDecideTicket(t, "rejected")}
                                            className="px-4 py-2 rounded-xl bg-red-600/85 hover:bg-red-500 text-white text-xs font-black cursor-pointer"
                                          >
                                            ❌ رفض التيكت
                                          </button>

                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleCloseTicket(t)}
                                            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-black cursor-pointer mr-auto"
                                          >
                                            🔒 إغلاق وحذف
                                          </button>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="pt-2 border-t border-white/10 text-[11px] text-amber-300/80 font-bold">
                                        🔒 استلام التيكت أو قبول/رفض الطلبات مقتصر على مسؤول التذاكر فقط.
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {adminSubTab === "announce" && (() => {
                      const dmCandidates = members
                        .filter((m) => Boolean(m.discord_id && String(m.discord_id).trim()))
                        .sort(
                          (a, b) =>
                            Number(a.rank_order ?? 99) - Number(b.rank_order ?? 99) ||
                            String(a.ic_name || "").localeCompare(String(b.ic_name || ""))
                        );

                      const filteredDmMembers = dmCandidates.filter((m) => {
                        const q = dmMemberSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          String(m.ic_name || "").toLowerCase().includes(q) ||
                          String(m.discord_username || "").toLowerCase().includes(q) ||
                          String(m.discord_id || "").includes(q)
                        );
                      });

                      const selectedDmMember =
                        dmCandidates.find(
                          (m) => String(m.discord_id) === String(dmTargetDiscordId)
                        ) || null;

                      const senderDisplayPreview =
                        currentMember?.ic_name || currentUserEmail || "قيادة ANARCHY";

                      return (
                        <div className="space-y-5">
                          <div className="anarchy-glass rounded-2xl p-2 inline-flex flex-wrap items-center gap-2 border border-[#f5efe6]/15">
                            <button
                              type="button"
                              onClick={() => setAnnMode("channels")}
                              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                annMode === "channels"
                                  ? "btn-cream-crimson"
                                  : "btn-cream-ghost"
                              }`}
                            >
                              📢 إرسال إعلان للتشانلات
                            </button>
                            <button
                              type="button"
                              onClick={() => setAnnMode("dm")}
                              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                annMode === "dm"
                                  ? "btn-cream-ivory"
                                  : "btn-cream-ghost"
                              }`}
                            >
                              ⚠️ تحذير / رسالة خاصة لشخص (DM)
                            </button>
                          </div>

                          {annMode === "dm" ? (
                            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                              <div className="xl:col-span-7 anarchy-glass rounded-[30px] p-7 space-y-5 border border-[#f5efe6]/15">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div>
                                    <h3 className="text-lg font-black text-[#f5efe6] flex items-center gap-2">
                                      <span>{dmTemplateType === "warning" ? "⚠️" : "✉️"}</span>
                                      <span>
                                        {dmTemplateType === "warning"
                                          ? "إرسال تيمبل تحذير رسمي في الخاص"
                                          : "إرسال رسالة خاصة بسيطة في الخاص"}
                                      </span>
                                    </h3>
                                    <p className="text-xs text-[#e6dccb]/75 mt-1">
                                      اختر الشخص من القائمة واكتب السبب وهيبعتله البوت التيمبل منظم وبخط كبير فوراً
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5 bg-black/70 p-1.5 rounded-xl border border-white/10">
                                    <button
                                      type="button"
                                      onClick={() => setDmTemplateType("warning")}
                                      className={`px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                                        dmTemplateType === "warning"
                                          ? "bg-amber-500/25 border border-amber-400/50 text-amber-200"
                                          : "text-zinc-400 hover:text-white"
                                      }`}
                                    >
                                      ⚠️ تيمبل تحذير رسمي
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDmTemplateType("plain")}
                                      className={`px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                                        dmTemplateType === "plain"
                                          ? "bg-[#f5efe6]/20 border border-[#f5efe6]/45 text-[#f5efe6]"
                                          : "text-zinc-400 hover:text-white"
                                      }`}
                                    >
                                      ✉️ رسالة عادية
                                    </button>
                                  </div>
                                </div>

                                <form onSubmit={handleSendDirectMessage} className="space-y-4">
                                  <div className="relative">
                                    <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                      اختر الشخص المستلم
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => setDmDropdownOpen((prev) => !prev)}
                                      className="w-full bg-black/75 hover:bg-black/90 border border-[#f5efe6]/20 hover:border-[#f5efe6]/50 rounded-xl px-4 py-3 text-xs text-white flex items-center justify-between gap-2 cursor-pointer transition-all"
                                    >
                                      {selectedDmMember ? (
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          {selectedDmMember.avatar_url ? (
                                            <img
                                              src={selectedDmMember.avatar_url}
                                              alt={selectedDmMember.ic_name}
                                              className="w-6 h-6 rounded-lg object-cover border border-[#f5efe6]/25 shrink-0"
                                            />
                                          ) : (
                                            <span className="w-6 h-6 rounded-lg bg-zinc-900 border border-white/15 flex items-center justify-center text-[10px] font-black text-[#f5efe6] shrink-0">
                                              {(selectedDmMember.ic_name || "?").charAt(0).toUpperCase()}
                                            </span>
                                          )}
                                          <span className="font-black text-[#f5efe6] truncate">
                                            {selectedDmMember.ic_name}
                                          </span>
                                          {selectedDmMember.discord_username && (
                                            <span dir="ltr" className="text-[11px] text-zinc-400 truncate">
                                              @{selectedDmMember.discord_username}
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-zinc-400 font-bold">
                                          -- اضغط لفتح قائمة الأعضاء واختيار الشخص --
                                        </span>
                                      )}

                                      <ChevronDown
                                        className={`w-4 h-4 text-[#f5efe6] shrink-0 transition-transform ${
                                          dmDropdownOpen ? "rotate-180" : ""
                                        }`}
                                      />
                                    </button>

                                    <AnimatePresence>
                                      {dmDropdownOpen && (
                                        <motion.div
                                          initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                          animate={{ opacity: 1, y: 0, scale: 1 }}
                                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                          transition={{ duration: 0.15 }}
                                          className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#110507]/98 backdrop-blur-2xl border border-[#f5efe6]/25 shadow-[0_20px_50px_rgba(0,0,0,0.95)] p-2.5 space-y-2 z-40"
                                        >
                                          <div className="relative">
                                            <span className="text-zinc-400 text-xs absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                              🔍
                                            </span>
                                            <input
                                              type="text"
                                              value={dmMemberSearch}
                                              onChange={(e) => setDmMemberSearch(e.target.value)}
                                              placeholder="ابحث بالاسم أو يوزر الديسكورد..."
                                              className="w-full bg-black/75 border border-white/15 focus:border-[#f5efe6] rounded-xl pr-9 pl-3 py-2 text-xs text-white outline-none"
                                            />
                                          </div>

                                          <div className="max-h-60 overflow-y-auto space-y-1 pr-0.5">
                                            {filteredDmMembers.length === 0 ? (
                                              <div className="text-center py-4 text-xs text-zinc-400">
                                                لا يوجد أعضاء مطابقين للبحث
                                              </div>
                                            ) : (
                                              filteredDmMembers.map((m) => {
                                                const isSelected =
                                                  String(m.discord_id) === String(dmTargetDiscordId);
                                                return (
                                                  <button
                                                    key={m.discord_id || m.id}
                                                    type="button"
                                                    onClick={() => {
                                                      setDmTargetDiscordId(String(m.discord_id));
                                                      setDmDropdownOpen(false);
                                                    }}
                                                    className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                                      isSelected
                                                        ? "bg-[#f5efe6]/15 border border-[#f5efe6]/45 text-white"
                                                        : "hover:bg-white/10 text-[#f5efe6]/90"
                                                    }`}
                                                  >
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                      {m.avatar_url ? (
                                                        <img
                                                          src={m.avatar_url}
                                                          alt={m.ic_name}
                                                          className="w-7 h-7 rounded-lg object-cover border border-white/15 shrink-0"
                                                        />
                                                      ) : (
                                                        <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-white/15 flex items-center justify-center text-[11px] font-black text-[#f5efe6] shrink-0">
                                                          {(m.ic_name || "?").charAt(0).toUpperCase()}
                                                        </span>
                                                      )}
                                                      <div className="text-right min-w-0">
                                                        <div className="font-black truncate">
                                                          {m.ic_name}
                                                        </div>
                                                        {m.discord_username && (
                                                          <div
                                                            dir="ltr"
                                                            className="text-[10px] text-zinc-400 truncate text-right"
                                                          >
                                                            @{m.discord_username}
                                                          </div>
                                                        )}
                                                      </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 shrink-0">
                                                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[#e6dccb]">
                                                        {m.rank_name}
                                                      </span>
                                                      {isSelected && (
                                                        <span className="text-xs font-black text-[#f5efe6]">
                                                          ✓
                                                        </span>
                                                      )}
                                                    </div>
                                                  </button>
                                                );
                                              })
                                            )}
                                          </div>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>

                                  {dmTemplateType === "warning" && (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                      <div>
                                        <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                          درجة التحذير
                                        </label>
                                        <select
                                          value={dmWarningLevel}
                                          onChange={(e) => setDmWarningLevel(e.target.value)}
                                          className="w-full bg-black/65 border border-white/15 rounded-xl px-3.5 py-3 text-xs text-white outline-none"
                                        >
                                          <option value="Warn #1">Warn #1 (تحذير أول)</option>
                                          <option value="Warn #2">Warn #2 (تحذير ثاني)</option>
                                          <option value="Warn #3 • أخير">Warn #3 (تحذير أخير)</option>
                                          <option value="تنبيه إداري رسمي">تنبيه إداري رسمي</option>
                                        </select>
                                      </div>

                                      <div>
                                        <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                          خصم النقاط (اختياري)
                                        </label>
                                        <input
                                          type="number"
                                          min={0}
                                          value={dmDeductedPoints}
                                          onChange={(e) => setDmDeductedPoints(e.target.value)}
                                          placeholder="مثال: 3 (أو 0)"
                                          className="w-full bg-black/65 border border-white/15 rounded-xl px-3.5 py-3 text-xs text-white outline-none"
                                        />
                                      </div>

                                      <div>
                                        <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                          تاريخ الانتهاء
                                        </label>
                                        <input
                                          type="text"
                                          value={dmExpiryDate}
                                          onChange={(e) => setDmExpiryDate(e.target.value)}
                                          placeholder="مثال: 2026/12/09"
                                          className="w-full bg-black/65 border border-white/15 rounded-xl px-3.5 py-3 text-xs text-white outline-none"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  <div>
                                    <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                      {dmTemplateType === "warning"
                                        ? "سبب التحذير (هيظهر بخط كبير وواضح جوه التيمبل)"
                                        : "نص الرسالة"}
                                    </label>
                                    <textarea
                                      required
                                      rows={5}
                                      value={dmMessage}
                                      onChange={(e) => setDmMessage(e.target.value)}
                                      placeholder={
                                        dmTemplateType === "warning"
                                          ? "اكتب سبب التحذير بوضوح هنا..."
                                          : "اكتب رسالتك هنا..."
                                      }
                                      className="w-full bg-black/65 border border-white/15 focus:border-[#f5efe6] rounded-xl px-4 py-3 text-xs text-white leading-relaxed outline-none"
                                    />
                                  </div>

                                  <button
                                    type="submit"
                                    disabled={sendingDm || !dmTargetDiscordId || !dmMessage.trim()}
                                    className={`w-full py-4 rounded-2xl text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                      dmTemplateType === "warning"
                                        ? "btn-cream-crimson animate-sheen"
                                        : "btn-cream-ivory"
                                    }`}
                                  >
                                    {sendingDm ? (
                                      <>
                                        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                        <span>جاري الإرسال في الخاص...</span>
                                      </>
                                    ) : (
                                      <span>
                                        {dmTemplateType === "warning"
                                          ? `⚠️ إرسال التحذير الرسمي الآن${
                                              selectedDmMember ? ` إلى ${selectedDmMember.ic_name}` : ""
                                            }`
                                          : `✉️ إرسال الرسالة الخاصة${
                                              selectedDmMember ? ` إلى ${selectedDmMember.ic_name}` : ""
                                            }`}
                                      </span>
                                    )}
                                  </button>
                                </form>
                              </div>

                              <div className="xl:col-span-5 anarchy-glass rounded-[30px] p-7 space-y-4 border border-[#f5efe6]/15">
                                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                  <span className="text-xs font-black text-[#f5efe6]">
                                    معاينة شكل الرسالة في الخاص (DM)
                                  </span>
                                  <span className="text-[10px] font-bold text-amber-300">
                                    {dmTemplateType === "warning"
                                      ? "OFFICIAL WARN EMBED"
                                      : "PLAIN DM PREVIEW"}
                                  </span>
                                </div>

                                {dmTemplateType === "warning" ? (
                                  <div className="rounded-2xl bg-[#1e1f22] border border-white/10 p-4 space-y-3">
                                    <div className="flex items-center gap-2">
                                      <span className="font-black text-xs text-white">
                                        anarchy
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-[#5865F2] text-[9px] font-black text-white">
                                        APP
                                      </span>
                                      <span className="text-[10px] text-zinc-400">الآن</span>
                                    </div>

                                    <div
                                      className={`rounded-xl bg-[#2b2d31] border-r-4 ${
                                        /#3|أخير|نهائي/i.test(dmWarningLevel)
                                          ? "border-red-500"
                                          : "border-amber-400"
                                      } p-4 space-y-3 text-right`}
                                    >
                                      <div>
                                        <div className="text-base sm:text-lg font-black text-white leading-snug">
                                          ⚠️ تحذير رسمي من قيادة ANARCHY
                                        </div>
                                        <div className="text-xs font-black text-amber-300 mt-0.5">
                                          ({dmWarningLevel})
                                        </div>
                                      </div>

                                      <div className="text-[11px] text-zinc-300 border-y border-white/10 py-2 space-y-1">
                                        <div>
                                          <strong className="text-white">👤 العضو:</strong>{" "}
                                          {selectedDmMember?.ic_name || "اسم العضو المختار"}
                                        </div>
                                        <div>
                                          {Number(dmDeductedPoints) > 0
                                            ? `تم تسجيل تحذير عليك في سيرفر العيلة وخصم ${dmDeductedPoints} نقاط من رصيدك.`
                                            : "تم تسجيل هذا التنبيه الإداري في ملفك الرسمي داخل سيرفر العيلة."}
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <div className="text-xs font-black text-white">
                                          📝 السبب:
                                        </div>
                                        <div className="rounded-lg bg-black/35 border-r-2 border-white/25 px-3 py-2 text-xs font-bold text-zinc-100 whitespace-pre-line">
                                          {dmMessage.trim() || "سبب التحذير هيظهر هنا بخط كبير وواضح..."}
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                                        <div>
                                          <div className="text-zinc-400 font-bold">
                                            ⏳ تاريخ الانتهاء
                                          </div>
                                          <div className="text-white font-black mt-0.5">
                                            {dmExpiryDate || "2026/12/09"}
                                          </div>
                                        </div>
                                        <div>
                                          <div className="text-zinc-400 font-bold">✍️ بواسطة</div>
                                          <div className="text-white font-black mt-0.5">
                                            {senderDisplayPreview}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="rounded-2xl bg-[#1e1f22] border border-white/10 p-4 space-y-2">
                                    <div className="flex items-center gap-2">
                                      <span className="font-black text-xs text-white">
                                        Anarchy Manager
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded bg-[#5865F2] text-[9px] font-black text-white">
                                        APP
                                      </span>
                                      <span className="text-[10px] text-zinc-400">الآن</span>
                                    </div>
                                    <div className="text-xs text-zinc-100 leading-relaxed whitespace-pre-line font-normal">
                                      {dmMessage.trim() || "نص رسالتك هيظهر هنا بنفس الشكل الهادي والبسيط..."}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        <div className="xl:col-span-7 anarchy-glass rounded-[30px] p-7 space-y-5">
                          <div>
                            <h3 className="text-lg font-black text-white flex items-center gap-2">
                              <Megaphone className="w-5 h-5 text-red-500" />
                              <span>إرسال إعلان رسمي لتشانلات الديسكورد</span>
                            </h3>
                            <p className="text-xs text-[#e6dccb]/80 mt-1">
                              اختر تشانل واحدة أو أكثر من القائمة المنسدلة وابعت الإعلان ليهم كلهم في نفس اللحظة
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {ANNOUNCEMENT_TEMPLATES.map((tpl) => (
                              <button
                                key={tpl.name}
                                type="button"
                                onClick={() => handleApplyAnnouncementTemplate(tpl)}
                                className="px-3.5 py-2 rounded-xl bg-black/65 hover:bg-red-500/20 border border-white/15 hover:border-red-500/50 text-xs font-black text-[#f5efe6] cursor-pointer transition-all"
                              >
                                📋 {tpl.name}
                              </button>
                            ))}
                          </div>

                          <form onSubmit={handleSendAnnouncement} className="space-y-4">
                            <div className="relative">
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                إرسال إلى أي تشانل؟ (يمكن اختيار أكثر من تشانل مع بعض)
                              </label>
                              <button
                                type="button"
                                onClick={() => setAnnDropdownOpen((prev) => !prev)}
                                className="w-full bg-black/75 hover:bg-black/90 border border-white/15 hover:border-red-400/60 rounded-xl px-4 py-3 text-xs text-white flex items-center justify-between gap-2 cursor-pointer transition-all"
                              >
                                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                  {annChannels.map((chId) => {
                                    const chObj = ANNOUNCEMENT_CHANNELS.find(
                                      (c) => c.id === chId
                                    );
                                    return (
                                      <span
                                        key={chId}
                                        className="px-2.5 py-1 rounded-lg bg-red-600/25 border border-red-500/50 text-[#f5efe6] font-black text-[11px]"
                                      >
                                        ✓ {chObj?.label || chId}
                                      </span>
                                    );
                                  })}
                                </div>
                                <ChevronDown
                                  className={`w-4 h-4 text-red-400 shrink-0 transition-transform ${
                                    annDropdownOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>

                              <AnimatePresence>
                                {annDropdownOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#110507]/98 backdrop-blur-2xl border border-[#f5efe6]/20 shadow-[0_20px_50px_rgba(0,0,0,0.95)] p-2 space-y-1 z-40"
                                  >
                                    <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-white/10 text-[11px]">
                                      <span className="text-zinc-400 font-bold">
                                        حدّد التشانلز المستهدفة ({annChannels.length} مختارة)
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setAnnChannels(
                                              ANNOUNCEMENT_CHANNELS.map((c) => c.id)
                                            )
                                          }
                                          className="text-emerald-400 hover:underline font-black cursor-pointer"
                                        >
                                          تحديد الكل
                                        </button>
                                        <span className="text-zinc-600">|</span>
                                        <button
                                          type="button"
                                          onClick={() => setAnnChannels(["gang_ann"])}
                                          className="text-red-400 hover:underline font-black cursor-pointer"
                                        >
                                          إعادة ضبط
                                        </button>
                                      </div>
                                    </div>

                                    {ANNOUNCEMENT_CHANNELS.map((ch) => {
                                      const checked = annChannels.includes(ch.id);
                                      return (
                                        <button
                                          key={ch.id}
                                          type="button"
                                          onClick={() => toggleAnnChannel(ch.id)}
                                          className={`w-full px-3 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                            checked
                                              ? "bg-red-600/25 border border-red-500/50 text-white"
                                              : "hover:bg-white/10 text-[#f5efe6]/85"
                                          }`}
                                        >
                                          <div className="flex items-center gap-2.5">
                                            <span
                                              className={`w-4 h-4 rounded-md flex items-center justify-center border text-[10px] font-black ${
                                                checked
                                                  ? "bg-[#f5efe6] border-white text-[#120809]"
                                                  : "border-white/25 bg-black/60"
                                              }`}
                                            >
                                              {checked ? "✓" : ""}
                                            </span>
                                            <span className="font-black">{ch.label}</span>
                                          </div>
                                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-black/70 border border-white/10 text-[#e6dccb]">
                                            {ch.badge}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2">
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  عنوان الإعلان
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={annTitle}
                                  onChange={(e) => setAnnTitle(e.target.value)}
                                  placeholder="مثال: إعلان اجتماع مهم"
                                  className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  المنشن (Mention)
                                </label>
                                <select
                                  value={annMention}
                                  onChange={(e) => setAnnMention(e.target.value)}
                                  dir="ltr"
                                  className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                >
                                  <option value="@everyone">@everyone</option>
                                  <option value="@here">@here</option>
                                  <option value="none">بدون منشن</option>
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                نص الرسالة
                              </label>
                              <textarea
                                required
                                rows={6}
                                value={annMessage}
                                onChange={(e) => setAnnMessage(e.target.value)}
                                placeholder="اكتب تفاصيل الإعلان هنا..."
                                className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white leading-relaxed outline-none"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  المكان (اختياري)
                                </label>
                                <input
                                  type="text"
                                  value={annLocation}
                                  onChange={(e) => setAnnLocation(e.target.value)}
                                  placeholder="مثال: VC 1"
                                  className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#e6dccb] mb-1.5">
                                  الميعاد (اختياري)
                                </label>
                                <input
                                  type="text"
                                  value={annTime}
                                  onChange={(e) => setAnnTime(e.target.value)}
                                  placeholder="مثال: النهارده الساعة 10 مساءً"
                                  className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={sendingAnn}
                              className="w-full btn-cream-crimson py-4 rounded-2xl text-xs font-black cursor-pointer animate-sheen"
                            >
                              {sendingAnn
                                ? "جاري الإرسال للديسكورد..."
                                : `📢 إرسال الإعلان الآن إلى (${annChannels.length}) تشانل`}
                            </button>
                          </form>
                        </div>

                        <div className="xl:col-span-5 anarchy-glass rounded-[30px] p-7 space-y-4">
                          <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <span className="text-xs font-black text-white">
                              معاينة شكل الرسالة في الديسكورد
                            </span>
                            <span className="text-[10px] font-bold text-emerald-400">
                              LIVE PREVIEW
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {annChannels.map((chId) => {
                              const chObj = ANNOUNCEMENT_CHANNELS.find((c) => c.id === chId);
                              return (
                                <span
                                  key={chId}
                                  className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-200"
                                >
                                  #{chObj?.badge || chId}
                                </span>
                              );
                            })}
                          </div>

                          <div className="rounded-2xl bg-[#1e1f22] border border-white/10 p-4 space-y-2.5 text-xs text-zinc-100 leading-relaxed whitespace-pre-line font-medium">
                            {annMention !== "none" && (
                              <span className="inline-block bg-[#5865F2]/30 text-[#c9cdfb] font-bold px-1.5 py-0.5 rounded">
                                {annMention}
                              </span>
                            )}
                            <div className="text-base font-black text-white">
                              📢 {annTitle || "عنوان الإعلان"}
                            </div>
                            <div className="text-zinc-500 select-none">
                              ━━━━━━━━━━━━━━━━━━
                            </div>
                            <div>{annMessage || "نص الرسالة سيظهر هنا..."}</div>
                            {(annLocation || annTime) && (
                              <>
                                <div className="text-zinc-500 select-none">
                                  ━━━━━━━━━━━━━━━━━━
                                </div>
                                {annLocation && (
                                  <div>
                                    📍 <strong>المكان:</strong> {annLocation}
                                  </div>
                                )}
                                {annTime && (
                                  <div>
                                    ⏰ <strong>الميعاد:</strong> {annTime}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                          )}
                        </div>
                      );
                    })()}

                    {adminSubTab === "content" && (
                      <div className="space-y-6">
                        <div className="anarchy-glass rounded-[30px] p-7 space-y-4 border border-red-500/25">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-black text-white flex items-center gap-2">
                                <Flame className="w-5 h-5 text-red-500" />
                                <span>مؤشر نشاط وحالة العيلة (Alert Level)</span>
                              </h3>
                              <p className="text-xs text-[#e6dccb]/80 mt-0.5">
                                اختر وضع العيلة الحالي وسيظهر فوراً في الصفحة الرئيسية ويُرسل إشعار للديسكورد
                              </p>
                            </div>
                            {savingAlert && (
                              <span className="text-xs text-amber-300 font-bold">
                                جاري التحديث...
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {(["farm", "alert", "war"] as AlertModeType[]).map((modeKey) => {
                              const cfg = ALERT_MODES[modeKey];
                              const active = alertMode === modeKey;
                              return (
                                <button
                                  key={modeKey}
                                  type="button"
                                  onClick={() => handleUpdateAlertLevel(modeKey)}
                                  className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between ${
                                    active
                                      ? `${cfg.badgeBg} ring-2 ring-white/40 scale-[1.02]`
                                      : "bg-black/60 border-white/10 text-zinc-400 hover:text-white"
                                  }`}
                                >
                                  <div>
                                    <span className="block text-xs font-black">
                                      {cfg.label}
                                    </span>
                                    <span className="block text-[10px] opacity-75 mt-0.5">
                                      {cfg.en}
                                    </span>
                                  </div>
                                  <span className={`w-3 h-3 rounded-full ${cfg.dotColor}`} />
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3 pt-1">
                            <input
                              type="text"
                              value={alertMessage}
                              onChange={(e) => setAlertMessage(e.target.value)}
                              placeholder="اكتب رسالة توجيهية للأعضاء تظهر في الشريط..."
                              className="flex-1 bg-black/65 border border-white/15 rounded-xl px-4 py-3 text-xs text-white outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateAlertLevel(alertMode, alertMessage)
                              }
                              className="btn-cream-ivory px-6 py-3 rounded-xl text-xs font-black cursor-pointer shrink-0"
                            >
                              تحديث الرسالة وإرسال تنبيه
                            </button>
                          </div>
                        </div>

                        <div className="anarchy-glass rounded-[30px] p-7">
                          <h3 className="text-lg font-black text-white flex items-center gap-2 mb-1">
                            <ImagePlus className="w-5 h-5 text-red-400" />
                            <span>تغيير خلفية الموقع وصفحة Home من جهازك</span>
                          </h3>
                          <p className="text-xs text-[#e6dccb]/80 mb-4">
                            ارفع أي صورة من جهازك وهتتطبق فوراً كخلفية للهوم والموقع كله
                          </p>

                          <form
                            onSubmit={handleUploadBackgroundFromDevice}
                            className="flex flex-col sm:flex-row items-center gap-4"
                          >
                            <label className="flex-1 w-full border-2 border-dashed border-red-500/45 hover:border-red-400 rounded-2xl px-5 py-4 text-center cursor-pointer bg-black/50 transition-all">
                              <span className="text-xs font-black text-white">
                                {bgFile
                                  ? `تم اختيار الخلفية: ${bgFile.name}`
                                  : "اضغط لاختيار صورة الخلفية من جهازك"}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => setBgFile(e.target.files?.[0] || null)}
                              />
                            </label>

                            <button
                              type="submit"
                              disabled={uploadingBg}
                              className="w-full sm:w-auto btn-cream-crimson px-7 py-4 rounded-2xl text-xs font-black cursor-pointer shrink-0"
                            >
                              {uploadingBg ? "جاري الرفع..." : "تطبيق كخلفية للموقع"}
                            </button>
                          </form>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="anarchy-glass rounded-[30px] p-7 space-y-4">
                            <h3 className="text-lg font-black text-white">
                              إدارة صور وفيديوهات المعرض
                            </h3>
                            <div className="space-y-2 max-h-72 overflow-y-auto">
                              {photos.map((p) => {
                                const vIdx = p.image_url.indexOf("#video=");
                                const thumb =
                                  vIdx !== -1 ? p.image_url.slice(0, vIdx) : p.image_url;
                                return (
                                  <div
                                    key={p.id}
                                    className="flex items-center justify-between bg-black/60 px-3 py-2 rounded-xl text-xs"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <img
                                        src={thumb}
                                        alt=""
                                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                                      />
                                      <span className="truncate font-bold">{p.title}</span>
                                    </div>
                                    <button
                                      onClick={() => handleDeletePhoto(p.id)}
                                      className="text-red-400 hover:text-red-300 p-1.5 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <form
                            onSubmit={handleSaveFamilyContent}
                            className="anarchy-glass rounded-[30px] p-7 space-y-4"
                          >
                            <h3 className="text-lg font-black text-white">
                              تعديل "نبذة عن العيلة" و "القوانين"
                            </h3>

                            <div>
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                                عنوان النبذة
                              </label>
                              <input
                                value={aboutTitle}
                                onChange={(e) => setAboutTitle(e.target.value)}
                                className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                                نص نبذة عن العيلة وإنجازاتها
                              </label>
                              <textarea
                                rows={4}
                                value={aboutContent}
                                onChange={(e) => setAboutContent(e.target.value)}
                                className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[#e6dccb] mb-1">
                                قوانين العيلة (كل قانون في سطر جديد)
                              </label>
                              <textarea
                                rows={5}
                                value={rulesContent}
                                onChange={(e) => setRulesContent(e.target.value)}
                                className="w-full bg-black/65 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={savingContent}
                              className="w-full btn-cream-crimson py-3.5 rounded-xl text-xs font-black cursor-pointer"
                            >
                              {savingContent ? "جاري الحفظ..." : "حفظ النبذة والقوانين"}
                            </button>
                          </form>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* =================================================================== */}
      {/* Modal بطاقة الهوية العسكرية / الإجرامية (Syndicate ID Card)        */}
      {/* =================================================================== */}
      <SyndicateIdCardModal
        member={dossierMember}
        onClose={() => setDossierMember(null)}
        isOnline={dossierMember ? isMemberOnlineDiscord(dossierMember) : false}
        warnsCount={
          dossierMember
            ? warns.filter((w) => w.member_id === dossierMember.id).length
            : 0
        }
        roles={dossierMember ? getMemberRoles(dossierMember) : []}
        getRoleBadgeMeta={getRoleBadgeMeta}
      />

      {/* Modal تكبير الصورة */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full anarchy-glass rounded-3xl overflow-hidden">
            <img
              src={selectedPhoto.image_url}
              alt={selectedPhoto.title || ""}
              className="w-full max-h-[80vh] object-contain bg-black"
            />
            <div className="p-4 flex justify-between items-center text-xs">
              <span className="font-bold text-white">{selectedPhoto.title}</span>
              <span className="text-zinc-300">اضغط في أي مكان للإغلاق</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}