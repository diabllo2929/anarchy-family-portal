"use client";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const sizeClasses = isSmall
    ? "w-9 h-9"
    : isLarge
    ? "w-32 h-32 sm:w-40 sm:h-40"
    : "w-16 h-16";

  return (
    <div
      className={`${sizeClasses} relative flex items-center justify-center shrink-0 select-none overflow-visible group`}
    >
      <style>{`
        @keyframes anarchyEmblemFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
            filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 12px rgba(220, 38, 38, 0.45));
          }
          50% {
            transform: translateY(-4px) scale(1.045);
            filter: drop-shadow(0 12px 22px rgba(0, 0, 0, 0.95)) drop-shadow(0 0 24px rgba(239, 68, 68, 0.85));
          }
        }
        @keyframes anarchyEmblemAura {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.88);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.12);
          }
        }
        @keyframes anarchyEmblemRing {
          0% {
            transform: rotate(0deg) scale(0.95);
            opacity: 0.25;
          }
          50% {
            transform: rotate(180deg) scale(1.05);
            opacity: 0.55;
          }
          100% {
            transform: rotate(360deg) scale(0.95);
            opacity: 0.25;
          }
        }
      `}</style>

      {/* هالة قرمزية نابضة خلف اللوجو */}
      <div
        style={{ animation: "anarchyEmblemAura 3.6s ease-in-out infinite" }}
        className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.42)_0%,rgba(127,29,29,0.14)_52%,transparent_74%)] blur-md"
      />

      {/* حلقة طاقة خفيفة للأحجام المتوسطة والكبيرة */}
      {!isSmall && (
        <div
          style={{ animation: "anarchyEmblemRing 9s linear infinite" }}
          className="pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-red-500/25"
        />
      )}

      {/* اللوجو المفرغ المتحرك */}
      <img
        src="/anarchy-logo.png"
        alt="ANARCHY LOGO"
        draggable={false}
        style={{ animation: "anarchyEmblemFloat 3.6s ease-in-out infinite" }}
        className="relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
      />
    </div>
  );
}