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
      ? "w-9 h-9 rounded-xl p-1"
      : size === "lg"
      ? "w-28 h-28 rounded-[30px] p-3"
      : "w-16 h-16 rounded-2xl p-2";

  return (
    <div
      className={`${dimensions} bg-gradient-to-b from-[#1a0a0d] to-[#060203] border border-red-500/45 shadow-[0_0_40px_rgba(220,38,38,0.48)] flex items-center justify-center relative overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      <style>{`
        @keyframes anarchyLegL {
          0%, 4% { stroke-dashoffset: 100; }
          24%, 86% { stroke-dashoffset: 0; }
          98%, 100% { stroke-dashoffset: 100; }
        }
        @keyframes anarchyLegR {
          0%, 16% { stroke-dashoffset: 100; }
          36%, 86% { stroke-dashoffset: 0; }
          98%, 100% { stroke-dashoffset: 100; }
        }
        @keyframes anarchyRing {
          0%, 30% { stroke-dashoffset: 255; }
          56%, 86% { stroke-dashoffset: 0; }
          98%, 100% { stroke-dashoffset: 255; }
        }
        @keyframes anarchyCut {
          0%, 52% { stroke-dashoffset: 105; }
          68%, 86% { stroke-dashoffset: 0; }
          98%, 100% { stroke-dashoffset: 105; }
        }
        @keyframes anarchyOrbitSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      <div
        style={{ animation: "anarchyOrbitSpin 9s linear infinite" }}
        className="absolute -inset-6 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(239,68,68,0.22)_90deg,transparent_180deg,rgba(245,239,230,0.12)_270deg,transparent_360deg)] pointer-events-none"
      />
      <div className="absolute inset-[1px] rounded-[inherit] bg-gradient-to-b from-[#18080b]/95 to-[#050203]/98 pointer-events-none" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full drop-shadow-[0_0_10px_rgba(239,68,68,0.9)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff9a9a" />
            <stop offset="48%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>

        <g opacity="0.24">
          <path d="M 60 14 L 28 104" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M 60 14 L 92 104" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M 60 22 C 84 22, 100 40, 100 62 C 100 85, 82 101, 60 101 C 37 101, 20 84, 20 62 C 20 43, 33 27, 51 23" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
          <path d="M 12 72 L 109 55" stroke="#ef4444" strokeWidth="5.8" strokeLinecap="round" />
        </g>

        <path
          d="M 60 14 L 28 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="100"
          style={{ animation: "anarchyLegL 4.4s cubic-bezier(0.22, 1, 0.36, 1) infinite" }}
        />
        <path
          d="M 60 14 L 92 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray="100"
          style={{ animation: "anarchyLegR 4.4s cubic-bezier(0.22, 1, 0.36, 1) infinite" }}
        />
        <path
          d="M 60 22 C 84 22, 100 40, 100 62 C 100 85, 82 101, 60 101 C 37 101, 20 84, 20 62 C 20 43, 33 27, 51 23"
          stroke={`url(#${gradId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeDasharray="255"
          style={{ animation: "anarchyRing 4.4s cubic-bezier(0.22, 1, 0.36, 1) infinite" }}
        />
        <path
          d="M 12 72 L 109 55"
          stroke="#ff2e2e"
          strokeWidth="6.2"
          strokeLinecap="round"
          strokeDasharray="105"
          style={{ animation: "anarchyCut 4.4s cubic-bezier(0.22, 1, 0.36, 1) infinite" }}
        />
      </svg>
    </div>
  );
}