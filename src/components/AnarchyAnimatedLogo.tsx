"use client";

import { useId } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `anarchyRed-${uid}`;

  const dimensions =
    size === "sm"
      ? "w-11 h-11 rounded-2xl p-1.5"
      : size === "lg"
      ? "w-28 h-28 rounded-[30px] p-3"
      : "w-16 h-16 rounded-2xl p-2";

  return (
    <div
      className={`${dimensions} bg-gradient-to-b from-[#160a0c] to-[#050304] border border-red-500/45 shadow-[0_0_38px_rgba(220,38,38,0.45)] flex items-center justify-center relative overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        @keyframes anarchyStrokeLeft {
          0%, 4% { stroke-dashoffset: 110; opacity: 0; }
          6% { opacity: 1; }
          24%, 84% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyStrokeRight {
          0%, 16% { stroke-dashoffset: 110; opacity: 0; }
          18% { opacity: 1; }
          36%, 84% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyStrokeCircle {
          0%, 30% { stroke-dashoffset: 260; opacity: 0; }
          32% { opacity: 0.95; }
          56%, 84% { stroke-dashoffset: 0; opacity: 0.95; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyStrokeSlash {
          0%, 52% { stroke-dashoffset: 115; opacity: 0; }
          54% { opacity: 1; }
          68%, 84% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyApexDot {
          0%, 3% { transform: scale(0); opacity: 0; }
          10% { transform: scale(1.35); opacity: 1; }
          18%, 84% { transform: scale(1); opacity: 1; }
          96%, 100% { transform: scale(0); opacity: 0; }
        }
      `}</style>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.24),transparent_70%)] pointer-events-none" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible drop-shadow-[0_0_8px_rgba(239,68,68,0.85)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff7b7b" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>

        <circle
          cx="60"
          cy="14"
          r="3.3"
          fill="#ff5c5c"
          style={{
            transformOrigin: "60px 14px",
            animation: "anarchyApexDot 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 14 L 28 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="110"
          style={{
            animation: "anarchyStrokeLeft 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 14 L 92 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="110"
          style={{
            animation: "anarchyStrokeRight 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 22 C 84 22, 100 40, 100 62 C 100 85, 82 101, 60 101 C 37 101, 20 84, 20 62 C 20 43, 33 27, 51 23"
          stroke={`url(#${gradId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeDasharray="260"
          style={{
            animation: "anarchyStrokeCircle 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 12 72 L 109 55"
          stroke="#ff2a2a"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeDasharray="115"
          style={{
            animation: "anarchyStrokeSlash 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />
      </svg>
    </div>
  );
}