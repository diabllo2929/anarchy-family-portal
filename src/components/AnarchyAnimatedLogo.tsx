"use client";

import { useId } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");

  const crimsonGradId = `ancGrittyCrim-${uid}`;
  const edgeHighlightId = `ancGrittyEdge-${uid}`;
  const gritFilterId = `ancGrittyFilter-${uid}`;
  const glowFilterId = `ancGrittyGlow-${uid}`;

  const maskRingId = `ancMaskRing-${uid}`;
  const maskLeftId = `ancMaskLeft-${uid}`;
  const maskRightId = `ancMaskRight-${uid}`;
  const maskBarId = `ancMaskBar-${uid}`;

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const wrapperClasses = isSmall
    ? "w-9 h-9 rounded-xl p-0.5"
    : isLarge
    ? "w-36 h-36 sm:w-44 sm:h-44 rounded-[32px] p-2"
    : "w-16 h-16 rounded-2xl p-1";

  // 1. الدائرة المخدوشة ذات الحواف الحادة والنتوءات الجانبية
  const ringSilhouette = `
    M 80 37
    C 94 37, 107 42, 116 51
    L 122 47 L 119 54
    C 127 63, 131 74, 131 86
    L 135 90 L 130 93
    C 128 106, 121 118, 111 126
    L 114 131 L 107 129
    C 99 134, 90 137, 80 137
    C 69 137, 59 134, 51 128
    L 45 131 L 48 125
    C 38 117, 31 105, 29 92
    L 25 89 L 29 85
    C 29 73, 34 61, 42 52
    L 38 47 L 45 49
    C 54 41, 66 37, 80 37 Z
    M 80 45
    C 68 45, 57 50, 49 58
    C 41 66, 37 76, 37 86
    C 37 97, 42 108, 50 116
    C 58 124, 69 129, 80 129
    C 91 129, 102 124, 110 116
    C 118 108, 123 97, 123 86
    C 123 75, 118 65, 110 57
    C 102 49, 91 45, 80 45 Z
  `;

  // 2. الضلع الأيسر لحرف A (قمة إبرية حادة + ذيل مشقوق + شظايا جانبية)
  const leftLegSilhouette = `
    M 80 5
    L 74 26 L 71 23 L 72 32
    L 59 68 L 54 66 L 57 74
    L 44 110 L 39 108 L 42 116
    L 30 153
    L 37 143 L 38 149 L 44 136
    L 56 104 L 60 106 L 58 98
    L 72 60 L 75 62 L 74 54
    L 82 28
    Z
  `;

  // 3. الضلع الأيمن لحرف A (قمة إبرية حادة + ذيل مشقوق + شظايا جانبية)
  const rightLegSilhouette = `
    M 80 5
    L 78 28
    L 86 54 L 85 62 L 88 60
    L 102 98 L 100 106 L 104 104
    L 116 136 L 122 149 L 123 143
    L 130 153
    L 118 116 L 121 108 L 116 110
    L 103 74 L 106 66 L 101 68
    L 88 32 L 89 23 L 86 26
    Z
  `;

  // 4. القاطعة العرضية المائلة (خارجة عن الدايرة من الجنبين برؤوس حادة وشظايا)
  const crossbarSilhouette = `
    M 6 107
    L 26 98 L 23 95 L 33 96
    L 68 87 L 66 84 L 76 85
    L 112 78 L 110 75 L 121 76
    L 155 73
    L 136 80 L 139 83 L 128 82
    L 94 90 L 96 93 L 86 92
    L 50 99 L 52 102 L 41 101
    L 18 106
    Z
  `;

  return (
    <div
      className={`${wrapperClasses} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#160407]/95 via-[#090203]/98 to-[#040102] border border-red-500/30 shadow-[0_14px_42px_rgba(0,0,0,0.92),0_0_36px_rgba(220,38,38,0.34),inset_0_0_24px_rgba(185,28,28,0.18)] transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        /* دورة لا نهائية: رسم متتابع -> ثبات متوهج -> مسح متتابع -> إعادة */
        @keyframes ancLoopRing {
          0%, 2%   { stroke-dashoffset: 100; }
          15%, 83% { stroke-dashoffset: 0; }
          95%, 100%{ stroke-dashoffset: -100; }
        }
        @keyframes ancLoopLeft {
          0%, 11%  { stroke-dashoffset: 100; }
          24%, 76% { stroke-dashoffset: 0; }
          88%, 100%{ stroke-dashoffset: -100; }
        }
        @keyframes ancLoopRight {
          0%, 20%  { stroke-dashoffset: 100; }
          33%, 69% { stroke-dashoffset: 0; }
          81%, 100%{ stroke-dashoffset: -100; }
        }
        @keyframes ancLoopBar {
          0%, 29%  { stroke-dashoffset: 100; }
          42%, 61% { stroke-dashoffset: 0; }
          73%, 100%{ stroke-dashoffset: -100; }
        }
        @keyframes ancEmberGlow {
          0%, 100% { opacity: 0.45; transform: scale(0.96); }
          50%      { opacity: 0.92; transform: scale(1.05); }
        }
      `}</style>

      {/* هالة جمر قرمزية خلفية تتنفس مع دورة الرسم */}
      <div
        style={{ animation: "ancEmberGlow 5.6s ease-in-out infinite" }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(239,68,68,0.38)_0%,rgba(153,27,27,0.16)_48%,transparent_74%)]"
      />

      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          {/* تدرج قرمزي ناري داكن وحاد */}
          <linearGradient id={crimsonGradId} x1="20%" y1="5%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#ff4d4d" />
            <stop offset="32%" stopColor="#dc2626" />
            <stop offset="72%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* لمعة حافة القطع النارية */}
          <linearGradient id={edgeHighlightId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9a9a" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#ef4444" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.35" />
          </linearGradient>

          {/* فلتر تخشين الحواف لتظهر كأنها مرسومة بفرشاة خشنة / خدش */}
          {!isSmall && (
            <filter id={gritFilterId} x="-12%" y="-12%" width="124%" height="124%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.11"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="2.1"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          )}

          {/* توهج قرمزي محيط بالشعار */}
          <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* أقنعة الرسم والمسح المستمر */}
          <mask id={maskRingId}>
            <path
              d="M 80 41 A 45 45 0 1 1 79.9 41"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{ animation: "ancLoopRing 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
            />
          </mask>

          <mask id={maskLeftId}>
            <path
              d="M 80 4 L 30 154"
              stroke="white"
              strokeWidth="26"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{ animation: "ancLoopLeft 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
            />
          </mask>

          <mask id={maskRightId}>
            <path
              d="M 80 4 L 130 154"
              stroke="white"
              strokeWidth="26"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{ animation: "ancLoopRight 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
            />
          </mask>

          <mask id={maskBarId}>
            <path
              d="M 5 107 L 156 73"
              stroke="white"
              strokeWidth="26"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{ animation: "ancLoopBar 5.6s cubic-bezier(0.4, 0, 0.2, 1) infinite" }}
            />
          </mask>
        </defs>

        <g filter={isSmall ? undefined : `url(#${glowFilterId})`}>
          <g filter={isSmall ? undefined : `url(#${gritFilterId})`}>
            {/* 1. الدايرة الخلفية المخدوشة */}
            <g mask={`url(#${maskRingId})`}>
              <path
                d={ringSilhouette}
                fill="#090102"
                transform="translate(1.5, 2.5)"
              />
              <path
                d={ringSilhouette}
                fill={`url(#${crimsonGradId})`}
                stroke={`url(#${edgeHighlightId})`}
                strokeWidth="0.9"
              />
              {/* خدوش سوداء داخل الدايرة */}
              <g stroke="#0d0103" strokeWidth="1.2" strokeLinecap="round" opacity="0.8">
                <path d="M 46 54 L 38 69" />
                <path d="M 115 58 L 123 74" />
                <path d="M 48 118 L 63 128" />
                <path d="M 108 120 L 94 129" />
              </g>
            </g>

            {/* 2. الضلع الأيسر لحرف A (فوق الدايرة بظل 3D قوي) */}
            <g mask={`url(#${maskLeftId})`}>
              <path
                d={leftLegSilhouette}
                fill="#050001"
                transform="translate(2.5, 3.5)"
                opacity="0.92"
              />
              <path
                d={leftLegSilhouette}
                fill={`url(#${crimsonGradId})`}
                stroke={`url(#${edgeHighlightId})`}
                strokeWidth="1"
              />
              {/* عروق وخدوش داخلية */}
              <g stroke="#120103" strokeWidth="1.35" strokeLinecap="round" opacity="0.85">
                <path d="M 76 24 L 64 58" />
                <path d="M 60 72 L 47 109" />
                <path d="M 45 116 L 36 140" />
              </g>
            </g>

            {/* 3. الضلع الأيمن لحرف A */}
            <g mask={`url(#${maskRightId})`}>
              <path
                d={rightLegSilhouette}
                fill="#050001"
                transform="translate(2.5, 3.5)"
                opacity="0.92"
              />
              <path
                d={rightLegSilhouette}
                fill={`url(#${crimsonGradId})`}
                stroke={`url(#${edgeHighlightId})`}
                strokeWidth="1"
              />
              {/* عروق وخدوش داخلية */}
              <g stroke="#120103" strokeWidth="1.35" strokeLinecap="round" opacity="0.85">
                <path d="M 84 24 L 96 58" />
                <path d="M 100 72 L 113 109" />
                <path d="M 115 116 L 124 140" />
              </g>
            </g>

            {/* 4. القاطعة العرضية المائلة */}
            <g mask={`url(#${maskBarId})`}>
              <path
                d={crossbarSilhouette}
                fill="#050001"
                transform="translate(2, 4)"
                opacity="0.95"
              />
              <path
                d={crossbarSilhouette}
                fill={`url(#${crimsonGradId})`}
                stroke={`url(#${edgeHighlightId})`}
                strokeWidth="1"
              />
              {/* خدوش داخلية بطول القاطعة */}
              <g stroke="#120103" strokeWidth="1.3" strokeLinecap="round" opacity="0.85">
                <path d="M 26 99 L 62 91" />
                <path d="M 78 88 L 118 80" />
              </g>
            </g>
          </g>
        </g>

        {/* شظايا وجمر متطاير حول الشعار */}
        {!isSmall && (
          <g fill="#ef4444" opacity="0.65">
            <polygon points="24,42 27,40 25,44" />
            <polygon points="136,44 139,42 137,46" />
            <polygon points="18,124 21,122 19,126" />
            <polygon points="141,118 144,116 142,120" />
            <circle cx="80" cy="2.5" r="1.2" fill="#ff9a9a" />
          </g>
        )}
      </svg>
    </div>
  );
}