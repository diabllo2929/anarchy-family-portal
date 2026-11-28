"use client";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const dimensions =
    size === "sm"
      ? "w-10 h-10 rounded-xl p-1"
      : size === "lg"
      ? "w-20 h-20 rounded-2xl p-2"
      : "w-14 h-14 rounded-2xl p-1.5";

  return (
    <div
      className={`${dimensions} bg-[#120608] border border-red-500/40 flex items-center justify-center relative overflow-hidden shrink-0`}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <path
          d="M60 14 L28 104"
          stroke="#ef4444"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M60 14 L92 104"
          stroke="#dc2626"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M16 70 L104 62"
          stroke="#ff3b3b"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}