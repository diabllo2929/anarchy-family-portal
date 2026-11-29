"use client";

import { useId } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");

  const paintGradId = `ancBannerPaint-${uid}`;
  const darkPaintGradId = `ancBannerDark-${uid}`;
  const brushFilterId = `ancBannerBrush-${uid}`;
  const glowFilterId = `ancBannerGlow-${uid}`;

  const maskRingId = `ancBannerMRing-${uid}`;
  const maskLeftId = `ancBannerMLeft-${uid}`;
  const maskRightId = `ancBannerMRight-${uid}`;
  const maskBarId = `ancBannerMBar-${uid}`;

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const wrapperClasses = isSmall
    ? "w-8 h-8 rounded-xl p-0.5"
    : isLarge
    ? "w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-1.5"
    : "w-14 h-14 rounded-xl p-1";

  // 1. الدايرة المرسومة بالفرشاة (سُمك عضوي متغير مع تقاطع علوي خفيف)
  const paintedRingPath = `
    M 82 35
    C 107 35, 127 54, 128 80
    C 129 107, 108 128, 80 128
    C 52 128, 32 108, 32 81
    C 32 55, 51 36, 77 35
    L 84 37
    C 57 39, 41 57, 41 81
    C 41 104, 58 120, 80 120
    C 103 120, 119 103, 119 80
    C 119 58, 103 41, 81 40
    Z
  `;

  // 2. الضلع الأيسر لحرف A (قمة حادة فوق الدايرة وامتداد طويل لتحت بنهاية فرشاة مسحوبة)
  const paintedLeftLegPath = `
    M 80 7
    C 75 24, 65 54, 54 85
    C 44 114, 35 137, 29 152
    C 33 147, 37 141, 41 134
    C 40 139, 39 144, 38 149
    C 46 131, 56 105, 66 76
    C 74 51, 80 28, 83 13
    Z
  `;

  // 3. الضلع الأيمن لحرف A (ينزل من نفس القمة الحادة ويمتد بره الدايرة لتحت)
  const paintedRightLegPath = `
    M 78 9
    C 82 26, 90 52, 100 81
    C 110 109, 119 132, 126 148
    C 125 142, 124 137, 124 132
    C 127 138, 130 143, 133 148
    C 126 131, 117 107, 107 78
    C 97 49, 88 23, 81 7
    Z
  `;

  // 4. القاطعة العرضية (عريضة في النص وممتدة بره الدايرة من الجنبين بنهايات مدببة)
  const paintedCrossbarPath = `
    M 10 97
    C 32 91, 61 85, 92 80
    C 117 76, 137 74, 151 73
    C 142 76, 132 79, 122 82
    C 129 82, 136 82, 143 82
    C 122 86, 96 90, 68 94
    C 44 97, 24 98, 10 97
    Z
  `;

  return (
    <div
      className={`${wrapperClasses} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#170407]/95 via-[#0a0203]/98 to-[#040102] border border-red-500/30 shadow-[0_12px_34px_rgba(0,0,0,0.92),0_0_28px_rgba(220,38,38,0.3),inset_0_1px_0_rgba(255,220,220,0.12)] transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        @keyframes ancBannerRingLoop {
          0%, 3%    { stroke-dashoffset: 100; }
          20%, 80%  { stroke-dashoffset: 0; }
          95%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancBannerLeftLoop {
          0%, 13%   { stroke-dashoffset: 100; }
          30%, 72%  { stroke-dashoffset: 0; }
          87%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancBannerRightLoop {
          0%, 22%   { stroke-dashoffset: 100; }
          39%, 64%  { stroke-dashoffset: 0; }
          79%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancBannerBarLoop {
          0%, 31%   { stroke-dashoffset: 100; }
          47%, 56%  { stroke-dashoffset: 0; }
          71%, 100% { stroke-dashoffset: -100; }
        }
        @keyframes ancBannerAura {
          0%, 100% { opacity: 0.35; transform: scale(0.95); }
          50%      { opacity: 0.78; transform: scale(1.05); }
        }
      `}</style>

      {/* توهج قرمزي خلفي يتنفس مع الرسم */}
      <div
        style={{ animation: "ancBannerAura 5s ease-in-out infinite" }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(220,38,38,0.34)_0%,rgba(127,29,29,0.14)_52%,transparent_76%)]"
      />

      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          {/* تدرج الدهان القرمزي الحي */}
          <linearGradient id={paintGradId} x1="20%" y1="5%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#ff4545" />
            <stop offset="35%" stopColor="#dc2626" />
            <stop offset="75%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#580a0a" />
          </linearGradient>

          <linearGradient id={darkPaintGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="60%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#3b0606" />
          </linearGradient>

          {/* تخشين فرشاة خفيف يحاكي الرسم اليدوي على الراية */}
          {!isSmall && (
            <filter id={brushFilterId} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.09"
                numOctaves="2"
                seed="5"
                result="grain"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="grain"
                scale="1.5"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          )}

          {/* توهج قرمزي ناعم */}
          <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* أقنعة الرسم والمسح اللانهائي */}
          <mask id={maskRingId}>
            <path
              d="M 80 37 A 44 44 0 1 1 79.9 37"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{
                animation: "ancBannerRingLoop 5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              }}
            />
          </mask>

          <mask id={maskLeftId}>
            <path
              d="M 81 6 L 31 153"
              stroke="white"
              strokeWidth="26"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{
                animation: "ancBannerLeftLoop 5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              }}
            />
          </mask>

          <mask id={maskRightId}>
            <path
              d="M 79 6 L 130 151"
              stroke="white"
              strokeWidth="26"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{
                animation: "ancBannerRightLoop 5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              }}
            />
          </mask>

          <mask id={maskBarId}>
            <path
              d="M 9 97 Q 80 83 152 74"
              stroke="white"
              strokeWidth="24"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              style={{
                animation: "ancBannerBarLoop 5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
              }}
            />
          </mask>
        </defs>

        {/* ظل باهت ثابت في الخلفية يوضح مكان الشعار أثناء المسح */}
        <g opacity="0.14">
          <path d={paintedRingPath} fill="#7f1d1d" />
          <path d={paintedLeftLegPath} fill="#7f1d1d" />
          <path d={paintedRightLegPath} fill="#7f1d1d" />
          <path d={paintedCrossbarPath} fill="#7f1d1d" />
        </g>

        <g filter={isSmall ? undefined : `url(#${glowFilterId})`}>
          <g filter={isSmall ? undefined : `url(#${brushFilterId})`}>
            {/* 1. الدايرة */}
            <g mask={`url(#${maskRingId})`}>
              <path
                d={paintedRingPath}
                fill="#070001"
                transform="translate(1.5, 2.5)"
                opacity="0.85"
              />
              <path d={paintedRingPath} fill={`url(#${darkPaintGradId})`} />
              {/* خطوط فرشاة جافة داخل الدايرة */}
              <path
                d="M 48 52 C 37 66, 35 88, 42 106 M 114 55 C 124 70, 123 92, 113 108"
                stroke="#180204"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
            </g>

            {/* 2. الضلع الأيسر لحرف A */}
            <g mask={`url(#${maskLeftId})`}>
              <path
                d={paintedLeftLegPath}
                fill="#050001"
                transform="translate(2, 3)"
                opacity="0.92"
              />
              <path d={paintedLeftLegPath} fill={`url(#${paintGradId})`} />
              {/* أثر شعيرات الفرشاة داخل الضلع */}
              <path
                d="M 78 20 Q 60 72 38 135"
                stroke="#1a0204"
                strokeWidth="1.35"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>

            {/* 3. الضلع الأيمن لحرف A */}
            <g mask={`url(#${maskRightId})`}>
              <path
                d={paintedRightLegPath}
                fill="#050001"
                transform="translate(2, 3)"
                opacity="0.92"
              />
              <path d={paintedRightLegPath} fill={`url(#${paintGradId})`} />
              <path
                d="M 82 20 Q 100 72 122 135"
                stroke="#1a0204"
                strokeWidth="1.35"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>

            {/* 4. القاطعة العرضية */}
            <g mask={`url(#${maskBarId})`}>
              <path
                d={paintedCrossbarPath}
                fill="#050001"
                transform="translate(1.8, 3.2)"
                opacity="0.95"
              />
              <path d={paintedCrossbarPath} fill={`url(#${paintGradId})`} />
              <path
                d="M 24 94 Q 82 84 134 78"
                stroke="#1a0204"
                strokeWidth="1.25"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}