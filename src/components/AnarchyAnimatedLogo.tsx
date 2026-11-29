"use client";

import { useId } from "react";
import { motion } from "framer-motion";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const glowId = `crimsonGlow-${uid}`;
  const gradId = `anarchyRed-${uid}`;

  const dimensions =
    size === "sm"
      ? "w-11 h-11 rounded-2xl p-1.5"
      : size === "lg"
      ? "w-28 h-28 rounded-[30px] p-3"
      : "w-16 h-16 rounded-2xl p-2";

  const loopTransition = {
    duration: 4.8,
    repeat: Infinity,
    repeatDelay: 0.6,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <motion.div
      whileHover={{ scale: 1.07 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={`${dimensions} bg-gradient-to-b from-[#160a0c] to-[#050304] border border-red-500/45 shadow-[0_0_38px_rgba(220,38,38,0.45)] flex items-center justify-center relative overflow-hidden shrink-0`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.24),transparent_70%)] pointer-events-none" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="50%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>

        {/* 1. نقطة ارتكاز القمة */}
        <motion.circle
          cx="60"
          cy="14"
          r="3.2"
          fill="#ff5c5c"
          filter={`url(#${glowId})`}
          animate={{
            scale: [0, 1.4, 1, 1, 0],
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{
            ...loopTransition,
            times: [0, 0.08, 0.16, 0.86, 1],
          }}
        />

        {/* 2. الضلع الأيسر (سحبة قلم من الأعلى للأسفل) */}
        <motion.path
          d="M 60 14 L 28 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            ...loopTransition,
            times: [0.05, 0.24, 0.86, 1],
          }}
        />

        {/* 3. الضلع الأيمن (يرتفع من القمة للأسفل بانسيابية) */}
        <motion.path
          d="M 60 14 L 92 104"
          stroke={`url(#${gradId})`}
          strokeWidth="6.5"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            ...loopTransition,
            times: [0.18, 0.36, 0.86, 1],
          }}
        />

        {/* 4. الدائرة المحيطة */}
        <motion.path
          d="M 60 22 C 84 22, 100 40, 100 62 C 100 85, 82 101, 60 101 C 37 101, 20 84, 20 62 C 20 43, 33 27, 51 23"
          stroke={`url(#${gradId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 0.95, 0.95, 0],
          }}
          transition={{
            ...loopTransition,
            times: [0.32, 0.56, 0.86, 1],
          }}
        />

        {/* 5. الشرطة العرضية الحادة (ضربة سيف سريعة) */}
        <motion.path
          d="M 12 72 L 109 55"
          stroke="#ff2a2a"
          strokeWidth="6.2"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            ...loopTransition,
            times: [0.54, 0.68, 0.86, 1],
          }}
        />
      </svg>
    </motion.div>
  );
}