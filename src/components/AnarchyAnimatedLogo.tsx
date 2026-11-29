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
      className={`${dimensions} bg-gradient-to-b from-[#17090b] to-[#050203] border border-red-500/45 shadow-[0_0_40px_rgba(220,38,38,0.45)] flex items-center justify-center relative overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        @keyframes anarchyDrawLeft {
          0%, 5% { stroke-dashoffset: 100; opacity: 0; }
          7% { opacity: 1; }
          25%, 85% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyDrawRight {
          0%, 17% { stroke-dashoffset: 100; opacity: 0; }
          19% { opacity: 1; }
          37%, 85% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyDrawCircle {
          0%, 31% { stroke-dashoffset: 100; opacity: 0; }
          33% { opacity: 0.96; }
          57%, 85% { stroke-dashoffset: 0; opacity: 0.96; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyDrawSlash {
          0%, 53% { stroke-dashoffset: 100; opacity: 0; }
          55% { opacity: 1; }
          69%, 85% { stroke-dashoffset: 0; opacity: 1; }
          96%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes anarchyApexPulse {
          0%, 3% { transform: scale(0); opacity: 0; }
          11% { transform: scale(1.45); opacity: 1; }
          19%, 85% { transform: scale(1); opacity: 1; }
          96%, 100% { transform: scale(0); opacity: 0; }
        }
      `}</style>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.26),transparent_70%)] pointer-events-none" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible drop-shadow-[0_0_9px_rgba(239,68,68,0.85)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff8585" />
            <stop offset="48%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>

        <circle
          cx="60"
          cy="14"
          r="3.4"
          fill="#ff6b6b"
          style={{
            transformOrigin: "60px 14px",
            animation: "anarchyApexPulse 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 14 L 28 104"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="100 200"
          style={{
            animation: "anarchyDrawLeft 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 14 L 92 104"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="100 200"
          style={{
            animation: "anarchyDrawRight 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 60 22 C 84 22, 100 40, 100 62 C 100 85, 82 101, 60 101 C 37 101, 20 84, 20 62 C 20 43, 33 27, 51 23"
          pathLength={100}
          stroke={`url(#${gradId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeDasharray="100 200"
          style={{
            animation: "anarchyDrawCircle 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />

        <path
          d="M 12 72 L 109 55"
          pathLength={100}
          stroke="#ff2e2e"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeDasharray="100 200"
          style={{
            animation: "anarchyDrawSlash 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite",
          }}
        />
      </svg>
    </div>
  );
}