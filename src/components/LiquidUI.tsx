"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Trash2 } from "lucide-react";

interface LiquidCopyButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}

export function LiquidCopyButton({
  textToCopy,
  label = "نسخ",
  copiedLabel = "تم النسخ",
  className = "",
  compact = false,
}: LiquidCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = textToCopy;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* الكبسولة السائلة المنفصلة للأعلى */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.65 }}
            animate={{ opacity: 1, y: -38, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.75 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            className="pointer-events-none absolute z-50 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-indigo-300/30 bg-[#141624]/90 px-3 py-1 text-[11px] font-bold text-indigo-200 shadow-[0_8px_20px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.25)] backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
            <span>{copiedLabel}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileTap={{ scale: 0.93 }}
        onClick={handleCopy}
        className={`anarchy-glass-btn anarchy-glass-copy inline-flex items-center justify-center gap-2 font-bold text-white cursor-pointer ${
          compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
        } ${className}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-300" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-indigo-100" />
        )}
        {label && <span>{copied ? copiedLabel : label}</span>}
      </motion.button>
    </div>
  );
}

interface HoldToDeleteButtonProps {
  onConfirm: () => void | Promise<void>;
  label?: string;
  holdDurationMs?: number;
  className?: string;
  compact?: boolean;
}

export function HoldToDeleteButton({
  onConfirm,
  label = "اضغط مطولاً للحذف",
  holdDurationMs = 950,
  className = "",
  compact = false,
}: HoldToDeleteButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const triggeredRef = useRef(false);

  const stopHold = () => {
    setHolding(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!triggeredRef.current) {
      setProgress(0);
    }
  };

  const startHold = (e: React.PointerEvent) => {
    e.stopPropagation();
    triggeredRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / holdDurationMs);
      setProgress(pct);

      if (pct >= 1 && !triggeredRef.current) {
        triggeredRef.current = true;
        setHolding(false);
        Promise.resolve(onConfirm()).finally(() => {
          setTimeout(() => {
            setProgress(0);
            triggeredRef.current = false;
          }, 250);
        });
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onContextMenu={(e) => e.preventDefault()}
      title="استمر بالضغط للتأكيد والحذف"
      className={`anarchy-glass-ruby select-none inline-flex items-center justify-center gap-2 font-bold text-red-100 cursor-pointer transition-transform ${
        holding && progress > 0.45 ? "animate-micro-tremor" : ""
      } ${compact ? "px-3.5 py-1.5 text-xs" : "px-5 py-2.5 text-sm"} ${className}`}
    >
      {/* موجة السائل الياقوتي المتحركة */}
      <span
        aria-hidden="true"
        style={{
          transform: `translateX(${(progress - 1) * 100}%)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-red-600/80 via-rose-500/90 to-red-400/95 transition-transform duration-75 ease-out"
      />

      {/* حلقة المؤشر الداخلية */}
      <span className="relative z-10 flex items-center gap-2">
        <span className="relative flex h-4 w-4 items-center justify-center rounded-full border border-red-200/40 bg-red-950/50">
          {holding ? (
            <span
              style={{ transform: `scale(${0.4 + progress * 0.6})` }}
              className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_#fff]"
            />
          ) : (
            <Trash2 className="h-2.5 w-2.5 text-red-200" />
          )}
        </span>
        <span>{holding ? `${Math.round(progress * 100)}%` : label}</span>
      </span>
    </button>
  );
}
interface LiquidSpringToggleProps {
  checked: boolean;
  onChange: () => void;
  activeLabel?: string;
  inactiveLabel?: string;
  activeColor?: "emerald" | "crimson" | "amber";
  disabled?: boolean;
}

export function LiquidSpringToggle({
  checked,
  onChange,
  activeLabel,
  inactiveLabel,
  activeColor = "emerald",
  disabled = false,
}: LiquidSpringToggleProps) {
  const palette = {
    emerald: {
      track: "bg-emerald-500/25 border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.28),inset_0_1px_1px_rgba(255,255,255,0.2)]",
      knob: "bg-gradient-to-b from-emerald-300 to-emerald-500 shadow-[0_0_12px_rgba(52,211,153,0.85)]",
      text: "text-emerald-300",
    },
    crimson: {
      track: "bg-red-500/25 border-red-400/45 shadow-[0_0_16px_rgba(239,68,68,0.28),inset_0_1px_1px_rgba(255,255,255,0.2)]",
      knob: "bg-gradient-to-b from-red-300 to-red-600 shadow-[0_0_12px_rgba(248,113,113,0.85)]",
      text: "text-red-300",
    },
    amber: {
      track: "bg-amber-500/25 border-amber-400/45 shadow-[0_0_16px_rgba(245,158,11,0.28),inset_0_1px_1px_rgba(255,255,255,0.2)]",
      knob: "bg-gradient-to-b from-amber-200 to-amber-500 shadow-[0_0_12px_rgba(251,191,36,0.85)]",
      text: "text-amber-300",
    },
  }[activeColor];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange();
      }}
      className={`inline-flex items-center gap-2 select-none cursor-pointer disabled:opacity-50 ${
        checked ? palette.text : "text-zinc-400"
      }`}
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 backdrop-blur-md transition-colors duration-200 ${
          checked
            ? palette.track
            : "bg-white/5 border-white/15 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 28, mass: 0.8 }}
          className={`h-4.5 w-4.5 rounded-full ${
            checked ? `mr-auto ${palette.knob}` : "ml-auto bg-zinc-400/80"
          }`}
        />
      </span>
      {(activeLabel || inactiveLabel) && (
        <span className="text-[11px] font-black tracking-wide">
          {checked ? activeLabel : inactiveLabel}
        </span>
      )}
    </button>
  );
}