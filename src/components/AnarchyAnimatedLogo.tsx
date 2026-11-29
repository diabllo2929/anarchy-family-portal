"use client";

import { useId, useState } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const [hovered, setHovered] = useState(false);

  const crimsonGradId = `ancCrim-${uid}`;
  const creamGradId = `ancCream-${uid}`;
  const pulseGradId = `ancPulse-${uid}`;
  const glowFilterId = `ancGlow-${uid}`;

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const wrapperSize = isSmall
    ? "w-9 h-9 rounded-xl p-1"
    : isLarge
    ? "w-32 h-32 sm:w-36 sm:h-36 rounded-[34px] p-3"
    : "w-16 h-16 rounded-2xl p-2";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`${wrapperSize} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#1b070b] via-[#0b0305] to-[#040102] border border-[#f3dfc1]/25 shadow-[0_14px_38px_rgba(0,0,0,0.9),0_0_28px_rgba(220,38,38,0.32),inset_0_1px_0_rgba(255,247,232,0.18)] transition-all duration-500 ease-out ${
        hovered
          ? "scale-105 border-red-500/60 shadow-[0_18px_48px_rgba(0,0,0,0.95),0_0_42px_rgba(239,68,68,0.55)]"
          : ""
      }`}
    >
      <style>{`
        @keyframes ancOrbitCW {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ancOrbitCCW {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes ancEnergyFlow {
          0% { stroke-dashoffset: 240; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes ancCoreBreath {
          0%, 100% { opacity: 0.42; transform: scale(0.95); }
          50% { opacity: 0.85; transform: scale(1.06); }
        }
        @keyframes ancSheenSweep {
          0% { transform: translateX(-140%) rotate(25deg); }
          45%, 100% { transform: translateX(220%) rotate(25deg); }
        }
      `}</style>

      {/* توهج خلفي نابض */}
      <div
        style={{ animation: "ancCoreBreath 3.6s ease-in-out infinite" }}
        className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(239,68,68,0.36)_0%,rgba(243,223,193,0.08)_48%,transparent_72%)]"
      />

      {/* لمعة زجاجية عابرة */}
      <div
        style={{ animation: "ancSheenSweep 5.2s ease-in-out infinite" }}
        className="pointer-events-none absolute -inset-y-6 w-1/3 bg-gradient-to-r from-transparent via-[#fff7e8]/15 to-transparent"
      />

      {/* إطار داخلي رفيع */}
      <div className="pointer-events-none absolute inset-[3px] rounded-[inherit] border border-white/[0.06]" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={crimsonGradId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ff7b7b" />
            <stop offset="45%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>

          <linearGradient id={creamGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff8eb" />
            <stop offset="50%" stopColor="#f3dfc1" />
            <stop offset="100%" stopColor="#c89d66" />
          </linearGradient>

          <linearGradient id={pulseGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff7e8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ff4d4d" stopOpacity="0" />
          </linearGradient>

          <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* الحلقة الخارجية المدرّجة (تظهر في المقاس المتوسط والكبير) */}
        {!isSmall && (
          <g
            style={{
              transformOrigin: "60px 60px",
              animation: `ancOrbitCW ${hovered ? "12s" : "26s"} linear infinite`,
            }}
          >
            <circle
              cx="60"
              cy="60"
              r="53"
              stroke="#f3dfc1"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
            <circle cx="60" cy="7" r="1.6" fill="#f3dfc1" opacity="0.75" />
            <circle cx="60" cy="113" r="1.6" fill="#ef4444" opacity="0.85" />
          </g>
        )}

        {/* حلقة الطاقة الدوارة العكسية */}
        <g
          style={{
            transformOrigin: "60px 60px",
            animation: `ancOrbitCCW ${hovered ? "7s" : "15s"} linear infinite`,
          }}
        >
          <circle
            cx="60"
            cy="60"
            r={isSmall ? "49" : "46"}
            stroke={`url(#${creamGradId})`}
            strokeOpacity={isSmall ? "0.45" : "0.55"}
            strokeWidth={isSmall ? "1.6" : "1.4"}
            strokeLinecap="round"
            strokeDasharray="42 102"
          />
          <circle
            cx="60"
            cy="60"
            r={isSmall ? "49" : "46"}
            stroke={`url(#${crimsonGradId})`}
            strokeOpacity="0.7"
            strokeWidth={isSmall ? "1.6" : "1.4"}
            strokeLinecap="round"
            strokeDasharray="34 110"
            strokeDashoffset="72"
          />
        </g>

        {/* جسم الشعار الأساسي: الدائرة + حرف A الهندسي الحاد */}
        <g filter={isSmall ? undefined : `url(#${glowFilterId})`}>
          {/* ظل عمق خفيف */}
          <g transform="translate(0, 1.5)" opacity="0.55" stroke="#000000" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="60" cy="60" r="35" strokeWidth="5.2" />
            <path d="M 60 15 L 33 98" strokeWidth="6" />
            <path d="M 60 15 L 87 98" strokeWidth="6" />
            <path d="M 19 69 L 101 53" strokeWidth="5.6" />
          </g>

          {/* الدائرة الرئيسية */}
          <circle
            cx="60"
            cy="60"
            r="35"
            stroke={`url(#${crimsonGradId})`}
            strokeWidth={isSmall ? "5.2" : "4.6"}
          />

          {/* ضلعا حرف A */}
          <path
            d="M 60 15 L 33 98"
            stroke={`url(#${crimsonGradId})`}
            strokeWidth={isSmall ? "6" : "5.4"}
            strokeLinecap="round"
          />
          <path
            d="M 60 15 L 87 98"
            stroke={`url(#${crimsonGradId})`}
            strokeWidth={isSmall ? "6" : "5.4"}
            strokeLinecap="round"
          />

          {/* القاطعة العرضية */}
          <path
            d="M 19 69 L 101 53"
            stroke={`url(#${crimsonGradId})`}
            strokeWidth={isSmall ? "5.6" : "5"}
            strokeLinecap="round"
          />

          {/* لمعة معدنية كريمية داخلية تعطي فخامة ووضوح عالي */}
          <circle
            cx="60"
            cy="60"
            r="35"
            stroke={`url(#${creamGradId})`}
            strokeOpacity="0.38"
            strokeWidth="1.1"
          />
          <path
            d="M 60 16 L 33.5 97 M 60 16 L 86.5 97 M 20 68.8 L 100 53.2"
            stroke={`url(#${creamGradId})`}
            strokeOpacity="0.65"
            strokeWidth="1.25"
            strokeLinecap="round"
          />

          {/* نبض طاقة ضوئي يجري باستمرار على الدائرة والقاطعة */}
          <circle
            cx="60"
            cy="60"
            r="35"
            stroke={`url(#${pulseGradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="48 192"
            style={{ animation: "ancEnergyFlow 3.2s linear infinite" }}
          />
          <path
            d="M 19 69 L 101 53"
            stroke="#fff7e8"
            strokeOpacity="0.85"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="24 96"
            style={{ animation: "ancEnergyFlow 2.6s linear infinite" }}
          />
        </g>

        {/* جوهرة قمة الحرف */}
        <polygon
          points="60,10.5 63.5,15 60,19.5 56.5,15"
          fill={`url(#${creamGradId})`}
        />
      </svg>
    </div>
  );
}