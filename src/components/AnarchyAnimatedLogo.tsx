"use client";

import { useEffect, useId, useRef } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");

  const bloodGradId = `ancBloodGrad-${uid}`;
  const wetSpecularId = `ancWetSpec-${uid}`;
  const maskRingId = `ancBloodMRing-${uid}`;
  const maskLeftId = `ancBloodMLeft-${uid}`;
  const maskRightId = `ancBloodMRight-${uid}`;
  const maskBarId = `ancBloodMBar-${uid}`;

  const ringMaskRef = useRef<SVGPathElement | null>(null);
  const leftMaskRef = useRef<SVGPathElement | null>(null);
  const rightMaskRef = useRef<SVGPathElement | null>(null);
  const barMaskRef = useRef<SVGPathElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  // تصغير مقاس اللوجو في المنتصف والهيدر ليكون متناسقاً وأنيقاً
  const wrapperClasses = isSmall
    ? "w-8 h-8 rounded-xl p-0.5"
    : isLarge
    ? "w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-1.5"
    : "w-12 h-12 rounded-xl p-1";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const cycleMs = 5200; // رسم دموي -> ثبات وتقطير -> مسح انسيابي -> إعادة بلا نهاية
    const startTime = performance.now();

    interface LogoDrip {
      anchorX: number;
      anchorY: number;
      len: number;
      maxLen: number;
      speed: number;
      r: number;
      snapped: boolean;
      dropY: number;
      dropVy: number;
      alpha: number;
    }

    const drips: LogoDrip[] = [];
    let lastCycleIndex = -1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const getStrokeDash = (
      t: number,
      drawStart: number,
      drawEnd: number,
      eraseStart: number,
      eraseEnd: number
    ): number => {
      if (t < drawStart) return 100;
      if (t <= drawEnd) {
        const p = easeOutCubic((t - drawStart) / (drawEnd - drawStart));
        return 100 * (1 - p);
      }
      if (t < eraseStart) return 0;
      if (t <= eraseEnd) {
        const e = easeInOutCubic((t - eraseStart) / (eraseEnd - eraseStart));
        return -100 * e;
      }
      return -100;
    };

    const render = (now: number) => {
      const totalElapsed = now - startTime;
      const cycleIndex = Math.floor(totalElapsed / cycleMs);
      const t = (totalElapsed % cycleMs) / cycleMs;

      // إطلاق قطرات دم لزجة جديدة في كل دورة رسم
      if (cycleIndex !== lastCycleIndex) {
        lastCycleIndex = cycleIndex;
        if (!isSmall) {
          drips.push(
            {
              anchorX: 43,
              anchorY: 168,
              len: 2,
              maxLen: 20,
              speed: 0.34,
              r: 3.4,
              snapped: false,
              dropY: 168,
              dropVy: 0.6,
              alpha: 1,
            },
            {
              anchorX: 157,
              anchorY: 168,
              len: 2,
              maxLen: 18,
              speed: 0.3,
              r: 3.2,
              snapped: false,
              dropY: 168,
              dropVy: 0.55,
              alpha: 1,
            },
            {
              anchorX: 100,
              anchorY: 154,
              len: 1,
              maxLen: 16,
              speed: 0.28,
              r: 3.0,
              snapped: false,
              dropY: 154,
              dropVy: 0.5,
              alpha: 1,
            }
          );
        }
      }

      if (ringMaskRef.current) {
        ringMaskRef.current.style.strokeDashoffset = `${getStrokeDash(t, 0.02, 0.24, 0.64, 0.82)}`;
      }
      if (leftMaskRef.current) {
        leftMaskRef.current.style.strokeDashoffset = `${getStrokeDash(t, 0.14, 0.32, 0.70, 0.86)}`;
      }
      if (rightMaskRef.current) {
        rightMaskRef.current.style.strokeDashoffset = `${getStrokeDash(t, 0.23, 0.40, 0.75, 0.90)}`;
      }
      if (barMaskRef.current) {
        barMaskRef.current.style.strokeDashoffset = `${getStrokeDash(t, 0.32, 0.48, 0.80, 0.95)}`;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const scale = w / 200;

      // رسم وتحديث قطرات الدم اللزجة المتساقطة من اللوجو
      const canDrip = t > 0.34 && t < 0.84;
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        if (!canDrip && !d.snapped) {
          d.alpha -= 0.06;
        }

        if (!d.snapped) {
          if (canDrip) {
            d.len += d.speed;
            if (d.len >= d.maxLen) {
              d.snapped = true;
              d.dropY = d.anchorY + d.len;
            }
          }
        } else {
          d.len *= 0.86;
          d.dropVy += 0.14;
          d.dropY += d.dropVy;
          if (d.dropY > 210) {
            d.alpha -= 0.08;
          }
        }

        if (d.alpha <= 0) {
          drips.splice(i, 1);
          continue;
        }

        const ax = d.anchorX * scale;
        const ay = d.anchorY * scale;
        const drawLen = d.len * scale;
        const rad = d.r * scale;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, d.alpha));

        // خيط الدم الملتصق بالحرف
        if (drawLen > 1.2) {
          const tipY = ay + drawLen;
          const bGrad = ctx.createLinearGradient(ax, ay, ax, tipY);
          bGrad.addColorStop(0, "#6b070e");
          bGrad.addColorStop(0.6, "#dc2626");
          bGrad.addColorStop(1, "#ff2e2e");

          ctx.fillStyle = bGrad;
          ctx.beginPath();
          ctx.moveTo(ax - rad * 0.85, ay);
          ctx.quadraticCurveTo(ax - rad * 0.3, ay + drawLen * 0.55, ax - rad * 0.72, tipY);
          ctx.arc(ax, tipY, rad * 0.72, Math.PI, 0, true);
          ctx.quadraticCurveTo(ax + rad * 0.3, ay + drawLen * 0.55, ax + rad * 0.85, ay);
          ctx.closePath();
          ctx.fill();

          // لمعة رطبة على خيط الدم
          ctx.fillStyle = "rgba(255, 225, 225, 0.72)";
          ctx.beginPath();
          ctx.arc(ax - rad * 0.22, tipY - rad * 0.15, rad * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }

        // القطرة المنفصلة الساقطة
        if (d.snapped) {
          const dy = d.dropY * scale;
          ctx.fillStyle = "#e11d2a";
          ctx.beginPath();
          ctx.moveTo(ax, dy - rad * 1.45);
          ctx.bezierCurveTo(ax + rad, dy - rad * 0.3, ax + rad * 0.9, dy + rad, ax, dy + rad);
          ctx.bezierCurveTo(ax - rad * 0.9, dy + rad, ax - rad, dy - rad * 0.3, ax, dy - rad * 1.45);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 235, 235, 0.8)";
          ctx.beginPath();
          ctx.arc(ax - rad * 0.25, dy + rad * 0.1, rad * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isSmall]);

  return (
    <div
      className={`${wrapperClasses} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#1a0407]/95 via-[#0a0203]/98 to-[#040102] border border-red-500/35 shadow-[0_12px_34px_rgba(0,0,0,0.92),0_0_26px_rgba(220,38,38,0.34),inset_0_1px_0_rgba(255,220,220,0.14)] transition-transform duration-300 hover:scale-105`}
    >
      {/* توهج دموي خلفي ناعم */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(220,38,38,0.32)_0%,rgba(127,29,29,0.12)_55%,transparent_78%)]" />

      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          {/* تدرج لون الدم الشرياني الداكن والغني */}
          <linearGradient id={bloodGradId} x1="25%" y1="10%" x2="75%" y2="95%">
            <stop offset="0%" stopColor="#ef233c" />
            <stop offset="42%" stopColor="#b91c1c" />
            <stop offset="82%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* فلتر الإضاءة الانعكاسية ثلاثية الأبعاد لإعطاء مظهر الدم السائل الرطب اللامع */}
          <filter id={wetSpecularId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blurAlpha" />
            <feSpecularLighting
              in="blurAlpha"
              surfaceScale="5.5"
              specularConstant="1.25"
              specularExponent="26"
              lightingColor="#ffd8d8"
              result="specHighlight"
            >
              <fePointLight x="-50" y="-60" z="150" />
            </feSpecularLighting>
            <feComposite
              in="specHighlight"
              in2="SourceAlpha"
              operator="in"
              result="clippedSpec"
            />
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="2.8"
              floodColor="#140002"
              floodOpacity="0.9"
              result="bloodShadow"
            />
            <feMerge>
              <feMergeNode in="bloodShadow" />
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="clippedSpec" />
            </feMerge>
          </filter>

          {/* أقنعة الرسم والمسح اللانهائي */}
          <mask id={maskRingId}>
            <path
              ref={ringMaskRef}
              d="M 100 44 A 56 56 0 1 1 99.9 44"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskLeftId}>
            <path
              ref={leftMaskRef}
              d="M 100 18 Q 73 92 43 172"
              stroke="white"
              strokeWidth="24"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskRightId}>
            <path
              ref={rightMaskRef}
              d="M 100 18 Q 127 92 157 172"
              stroke="white"
              strokeWidth="24"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskBarId}>
            <path
              ref={barMaskRef}
              d="M 18 128 Q 100 104 182 88"
              stroke="white"
              strokeWidth="24"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>
        </defs>

        {/* جسم الشعار المرسوم بالدم السائل اللامع */}
        <g filter={isSmall ? undefined : `url(#${wetSpecularId})`}>
          {/* 1. حلقة الدم الدائرية */}
          <g mask={`url(#${maskRingId})`}>
            <path
              d="M 100 44 A 56 56 0 1 1 99.9 44"
              stroke={`url(#${bloodGradId})`}
              strokeWidth={isSmall ? "13" : "11.5"}
              strokeLinecap="round"
            />
          </g>

          {/* 2. الضلع الأيسر لحرف A */}
          <g mask={`url(#${maskLeftId})`}>
            <path
              d="M 100 18 Q 73 92 43 172"
              stroke={`url(#${bloodGradId})`}
              strokeWidth={isSmall ? "15" : "13.5"}
              strokeLinecap="round"
            />
          </g>

          {/* 3. الضلع الأيمن لحرف A */}
          <g mask={`url(#${maskRightId})`}>
            <path
              d="M 100 18 Q 127 92 157 172"
              stroke={`url(#${bloodGradId})`}
              strokeWidth={isSmall ? "15" : "13.5"}
              strokeLinecap="round"
            />
          </g>

          {/* 4. القاطعة العرضية الانسيابية */}
          <g mask={`url(#${maskBarId})`}>
            <path
              d="M 18 128 Q 100 104 182 88"
              stroke={`url(#${bloodGradId})`}
              strokeWidth={isSmall ? "14" : "12.5"}
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* لمعة سائلة إضافية للمقاس الصغير */}
        {isSmall && (
          <g stroke="rgba(255,215,215,0.45)" strokeWidth="1.5" strokeLinecap="round">
            <path d="M 98 24 Q 74 90 48 162" />
            <path d="M 24 126 Q 100 103 176 89" />
          </g>
        )}
      </svg>

      {/* طبقة Canvas لقطرات الدم اللزجة المتساقطة 60fps */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
    </div>
  );
}