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
    ? "w-36 h-36 sm:w-44 sm:h-44"
    : "w-16 h-16";

  return (
    <div
      className={`${sizeClasses} relative inline-flex items-center justify-center shrink-0 select-none bg-transparent border-0 shadow-none group`}
    >
      <style>{`
        @keyframes anarchyPureLogoFloat {
          0%, 100% {
            transform: translateY(0px) scale(1);
            filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 12px rgba(220, 38, 38, 0.55));
          }
          50% {
            transform: translateY(-5px) scale(1.045);
            filter: drop-shadow(0 12px 20px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 24px rgba(239, 68, 68, 0.9));
          }
        }
      `}</style>

      <img
        src="/anarchy-logo.png?v=2"
        alt="ANARCHY"
        draggable={false}
        style={{ animation: "anarchyPureLogoFloat 3.6s ease-in-out infinite" }}
        className="w-full h-full object-contain bg-transparent transition-transform duration-300 group-hover:scale-110"
      />
    </div>
  );
}