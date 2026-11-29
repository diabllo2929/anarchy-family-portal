"use client";

import { useId } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");

  const crimGradId = `ancCleanCrim-${uid}`;
  const creamGradId = `ancCleanCream-${uid}`;
  const glowId = `ancCleanGlow-${uid}`;

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const wrapperClasses = isSmall
    ? "w-8 h-8 rounded-xl p-1"
    : isLarge
    ? "w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-2"
    : "w-12 h-12 rounded-xl p-1.5";

  return (
    <div
      className={`${wrapperClasses} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#1a0508] via-[#0b0204] to-[#050102] border border-[#f3dfc1]/25 shadow-[0_10px_30px_rgba(0,0,0,0.9),0_0_24px_rgba(220,38,38,0.28),inset_0_1px_0_rgba(255,247,232,0.14)] transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        @keyframes ancDrawRing {
          0%, 4%    { stroke-dashoffset: 100; }
          22%, 78%  { stroke-dashoffset: 0; }
          94%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancDrawLeft {
          0%, 14%   { stroke-dashoffset: 100; }
          32%, 70%  { stroke-dashoffset: 0; }
          86%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancDrawRight {
          0%, 24%   { stroke-dashoffset: 100; }
          42%, 62%  { stroke-dashoffset: 0; }
          78%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancDrawBar {
          0%, 34%   { stroke-dashoffset: 100; }
          50%, 54%  { stroke-dashoffset: 0; }
          70%, 100% { stroke-dashoffset: -100; }
        }
      `}</style>

      {/* توهج خلفي هادئ */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.28)_0%,transparent_72%)]" />

      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={crimGradId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="45%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>

          <linearGradient id={creamGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff8eb" />
            <stop offset="55%" stopColor="#f3dfc1" />
            <stop offset="100%" stopColor="#dab888" />
          </linearGradient>

          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* أثر خفيف ثابت في الخلفية يعطي عمق للشعار */}
        <g opacity="0.16" stroke="#ef4444" strokeLinecap="round">
          <circle cx="80" cy="82" r="46" strokeWidth="7" />
          <path d="M 80 14 Q 58 76 34 144" strokeWidth="8.5" />
          <path d="M 80 14 Q 102 76 126 144" strokeWidth="8.5" />
          <path d="M 14 104 Q 80 84 146 70" strokeWidth="8" />
        </g>

        {/* الشعار المتحرك: رسم ناعم -> ثبات -> مسح ناعم بدون نهاية */}
        <g filter={isSmall ? undefined : `url(#${glowId})`} strokeLinecap="round" strokeLinejoin="round">
          {/* 1. الدايرة */}
          <path
            d="M 80 36 A 46 46 0 1 1 79.9 36"
            stroke={`url(#${crimGradId})`}
            strokeWidth={isSmall ? "9" : "7.5"}
            pathLength={100}
            strokeDasharray="100 100"
            style={{ animation: "ancDrawRing 4.8s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
          />

          {/* 2. الضلع الأيسر لحرف A */}
          <path
            d="M 80 14 Q 58 76 34 144"
            stroke={`url(#${crimGradId})`}
            strokeWidth={isSmall ? "10.5" : "9"}
            pathLength={100}
            strokeDasharray="100 100"
            style={{ animation: "ancDrawLeft 4.8s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
          />

          {/* 3. الضلع الأيمن لحرف A */}
          <path
            d="M 80 14 Q 102 76 126 144"
            stroke={`url(#${crimGradId})`}
            strokeWidth={isSmall ? "10.5" : "9"}
            pathLength={100}
            strokeDasharray="100 100"
            style={{ animation: "ancDrawRight 4.8s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
          />

          {/* 4. القاطعة العرضية الانسيابية */}
          <path
            d="M 14 104 Q 80 84 146 70"
            stroke={`url(#${creamGradId})`}
            strokeWidth={isSmall ? "9.5" : "8"}
            pathLength={100}
            strokeDasharray="100 100"
            style={{ animation: "ancDrawBar 4.8s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
          />
        </g>
      </svg>
    </div>
  );
}