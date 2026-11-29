"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedStatCounterProps {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function AnimatedStatCounter({
  value,
  duration = 1100,
  className = "",
  prefix = "",
  suffix = "",
}: AnimatedStatCounterProps) {
  const safeTarget = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  const [displayValue, setDisplayValue] = useState<number>(0);
  const [bumping, setBumping] = useState<boolean>(false);
  const currentRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = currentRef.current;
    const diff = safeTarget - startVal;

    if (diff === 0) {
      setDisplayValue(safeTarget);
      return;
    }

    const startTime = performance.now();
    setBumping(true);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);
      const nextVal = Math.round(startVal + diff * eased);

      currentRef.current = nextVal;
      setDisplayValue(nextVal);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = safeTarget;
        setDisplayValue(safeTarget);
        setTimeout(() => setBumping(false), 220);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [safeTarget, duration]);

  return (
    <span
      className={`inline-block tabular-nums transition-transform duration-300 ${
        bumping ? "scale-105 text-red-300" : "scale-100"
      } ${className}`}
    >
      {prefix}
      {displayValue.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}