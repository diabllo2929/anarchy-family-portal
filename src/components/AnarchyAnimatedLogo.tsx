"use client";

import React, { useEffect, useId, useRef, useState } from "react";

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
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const crimsonBodyId = `ancBody-${uid}`;
  const moltenCoreId = `ancMolten-${uid}`;
  const rimLightId = `ancRim-${uid}`;
  const glowFilterId = `ancGlow-${uid}`;
  const organicFilterId = `ancOrganic-${uid}`;

  const maskRingId = `ancMRing-${uid}`;
  const maskLeftId = `ancMLeft-${uid}`;
  const maskRightId = `ancMRight-${uid}`;
  const maskBarId = `ancMBar-${uid}`;

  const ringGuideRef = useRef<SVGPathElement | null>(null);
  const leftGuideRef = useRef<SVGPathElement | null>(null);
  const rightGuideRef = useRef<SVGPathElement | null>(null);
  const barGuideRef = useRef<SVGPathElement | null>(null);

  const ringMaskRef = useRef<SVGPathElement | null>(null);
  const leftMaskRef = useRef<SVGPathElement | null>(null);
  const rightMaskRef = useRef<SVGPathElement | null>(null);
  const barMaskRef = useRef<SVGPathElement | null>(null);

  const emberPulseRef = useRef<SVGGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isSmall = size === "sm";
  const isLarge = size === "lg";

  const wrapperClasses = isSmall
    ? "w-9 h-9 rounded-xl p-0.5"
    : isLarge
    ? "w-40 h-40 sm:w-48 sm:h-48 rounded-[36px] p-2.5"
    : "w-16 h-16 rounded-2xl p-1";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const cycleMs = 5400; // دورة كاملة: رسم ناري -> توهج حي -> مسح احتراقي -> إعادة
    const startTime = performance.now();

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      decay: number;
      r: number;
      type: "spark" | "smoke";
      hot: boolean;
    }

    const particles: Particle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnTipParticles = (
      x: number,
      y: number,
      scale: number,
      intensity = 1
    ) => {
      const count = isSmall ? 1 : Math.ceil(2 * intensity);
      for (let i = 0; i < count; i++) {
        if (particles.length > 75) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.4 + Math.random() * 1.6) * scale;
        particles.push({
          x: x + (Math.random() - 0.5) * 3 * scale,
          y: y + (Math.random() - 0.5) * 3 * scale,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.45 * scale,
          life: 1,
          decay: 0.035 + Math.random() * 0.035,
          r: (0.9 + Math.random() * 1.5) * scale,
          type: "spark",
          hot: Math.random() > 0.35,
        });
      }

      if (!isSmall && Math.random() < 0.45) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.35 * scale,
          vy: -(0.35 + Math.random() * 0.65) * scale,
          life: 0.85,
          decay: 0.018 + Math.random() * 0.012,
          r: (3.5 + Math.random() * 4.5) * scale,
          type: "smoke",
          hot: false,
        });
      }
    };

    const drawGlowingTip = (
      x: number,
      y: number,
      scale: number,
      isErasing: boolean
    ) => {
      ctx.save();
      const outerR = (isErasing ? 11 : 14) * scale;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, outerR);
      grad.addColorStop(0, "rgba(255, 250, 240, 1)");
      grad.addColorStop(0.25, "rgba(255, 110, 90, 0.92)");
      grad.addColorStop(0.6, "rgba(220, 38, 38, 0.45)");
      grad.addColorStop(1, "rgba(220, 38, 38, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, outerR, 0, Math.PI * 2);
      ctx.fill();

      // نواة بيضاء-كريمية ساطعة في مركز الرأس
      ctx.fillStyle = "#fffaf0";
      ctx.beginPath();
      ctx.arc(x, y, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const getStrokeState = (
      t: number,
      drawStart: number,
      drawEnd: number,
      eraseStart: number,
      eraseEnd: number
    ): { dashOffset: number; activeFrac: number | null; erasing: boolean } => {
      if (t < drawStart) {
        return { dashOffset: 100, activeFrac: null, erasing: false };
      }
      if (t <= drawEnd) {
        const p = easeOutCubic((t - drawStart) / (drawEnd - drawStart));
        return { dashOffset: 100 * (1 - p), activeFrac: p, erasing: false };
      }
      if (t < eraseStart) {
        return { dashOffset: 0, activeFrac: null, erasing: false };
      }
      if (t <= eraseEnd) {
        const e = easeInOutCubic((t - eraseStart) / (eraseEnd - eraseStart));
        return { dashOffset: -100 * e, activeFrac: e, erasing: true };
      }
      return { dashOffset: -100, activeFrac: null, erasing: true };
    };

    const render = (now: number) => {
      const elapsed = (now - startTime) % cycleMs;
      const t = elapsed / cycleMs;

      // توقيتات متداخلة ناعمة للرسم والمسح بدون أي تقطيع
      const ringSt = getStrokeState(t, 0.02, 0.24, 0.64, 0.82);
      const leftSt = getStrokeState(t, 0.14, 0.32, 0.70, 0.86);
      const rightSt = getStrokeState(t, 0.23, 0.40, 0.75, 0.90);
      const barSt = getStrokeState(t, 0.32, 0.48, 0.80, 0.95);

      if (ringMaskRef.current)
        ringMaskRef.current.style.strokeDashoffset = `${ringSt.dashOffset}`;
      if (leftMaskRef.current)
        leftMaskRef.current.style.strokeDashoffset = `${leftSt.dashOffset}`;
      if (rightMaskRef.current)
        rightMaskRef.current.style.strokeDashoffset = `${rightSt.dashOffset}`;
      if (barMaskRef.current)
        barMaskRef.current.style.strokeDashoffset = `${barSt.dashOffset}`;

      // نبض حراري حيّ أثناء اكتمال الشعار
      if (emberPulseRef.current) {
        const wave = 0.88 + 0.12 * Math.sin(now * 0.005);
        emberPulseRef.current.style.opacity = `${wave}`;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const scale = w / 200;

      // جمر خفيف يتصاعد باستمرار في الخلفية
      if (!isSmall && Math.random() < 0.25) {
        if (particles.length < 75) {
          particles.push({
            x: (30 + Math.random() * 140) * scale,
            y: (155 + Math.random() * 35) * scale,
            vx: (Math.random() - 0.5) * 0.35 * scale,
            vy: -(0.4 + Math.random() * 0.8) * scale,
            life: 1,
            decay: 0.015 + Math.random() * 0.015,
            r: (0.8 + Math.random() * 1.2) * scale,
            type: "spark",
            hot: Math.random() > 0.5,
          });
        }
      }

      const activeTips: {
        guide: SVGPathElement | null;
        frac: number | null;
        erasing: boolean;
      }[] = [
        { guide: ringGuideRef.current, frac: ringSt.activeFrac, erasing: ringSt.erasing },
        { guide: leftGuideRef.current, frac: leftSt.activeFrac, erasing: leftSt.erasing },
        { guide: rightGuideRef.current, frac: rightSt.activeFrac, erasing: rightSt.erasing },
        { guide: barGuideRef.current, frac: barSt.activeFrac, erasing: barSt.erasing },
      ];

      for (const item of activeTips) {
        if (item.guide && item.frac !== null && item.frac > 0.01 && item.frac < 0.995) {
          try {
            const totalLen = item.guide.getTotalLength();
            const pt = item.guide.getPointAtLength(totalLen * item.frac);
            const px = pt.x * scale;
            const py = pt.y * scale;
            drawGlowingTip(px, py, scale, item.erasing);
            spawnTipParticles(px, py, scale, item.erasing ? 0.7 : 1.2);
          } catch {
            // تجاهل آمن أثناء التحميل الأولي
          }
        }
      }

      // رسم وتحديث الشرر والدخان
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + Math.sin(now * 0.004 + i) * 0.12 * scale;
        p.y += p.vy;
        if (p.type === "spark") {
          p.vy += 0.03 * scale;
        } else {
          p.r += 0.08 * scale;
        }
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        if (p.type === "smoke") {
          const sGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          sGrad.addColorStop(0, `rgba(185, 28, 28, ${p.life * 0.22})`);
          sGrad.addColorStop(1, "rgba(127, 29, 29, 0)");
          ctx.fillStyle = sGrad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.hot
            ? `rgba(255, 240, 215, ${p.life})`
            : `rgba(255, 65, 50, ${p.life})`;
          ctx.shadowColor = "rgba(239, 68, 68, 0.9)";
          ctx.shadowBlur = 6 * scale;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSmall) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 16, ry: px * 18, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  // 1. الدايرة العضوية المسحوبة بفرشاة ونصل (سُمك متغير وانسيابي بدون سنون هندسية)
  const organicRingPath = `
    M 102 46
    C 122 46, 139 54, 150 67
    C 161 80, 166 96, 164 113
    C 162 131, 152 147, 137 157
    C 123 167, 106 171, 89 169
    C 71 167, 54 157, 44 142
    C 34 127, 31 108, 35 90
    C 39 71, 51 55, 68 47
    C 81 41, 96 40, 112 43
    C 96 43, 82 46, 70 53
    C 56 61, 46 75, 43 91
    C 39 107, 43 124, 52 137
    C 61 150, 75 158, 91 160
    C 106 161, 121 157, 133 148
    C 145 139, 153 126, 155 111
    C 157 96, 152 82, 142 70
    C 132 58, 118 49, 102 46 Z
  `;

  // 2. الضلع الأيسر لحرف A (قمة إبرية حادة وانحناءة فرشاة حية مع ذيل مشقوق طبيعي)
  const organicLeftLeg = `
    M 100 8
    C 93 34, 82 65, 70 98
    C 58 131, 46 162, 34 191
    C 39 182, 44 173, 48 165
    C 48 172, 47 179, 46 186
    C 54 167, 63 144, 73 118
    C 84 87, 94 53, 102 18
    Z
  `;

  // 3. الضلع الأيمن لحرف A (انسيابي وموازٍ بقوة وذيل حاد مسحوب)
  const organicRightLeg = `
    M 100 8
    C 98 18, 108 53, 119 87
    C 129 118, 139 144, 148 167
    C 147 174, 147 181, 147 188
    C 151 179, 155 170, 159 161
    C 161 171, 163 181, 166 191
    C 154 162, 142 131, 130 98
    C 118 65, 107 34, 100 8 Z
  `;

  // 4. القاطعة العرضية المقوسة (ضربة سيف/فرشاة مقوسة خارجة برؤوس إبرية)
  const organicCrossbar = `
    M 8 135
    C 34 123, 68 111, 104 102
    C 138 93, 169 88, 193 86
    C 178 91, 162 96, 147 101
    C 154 101, 161 101, 168 101
    C 143 106, 114 113, 84 121
    C 56 128, 30 134, 8 135 Z
  `;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.active
          ? `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.05)`
          : "perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)",
        transition: tilt.active
          ? "transform 0.1s ease-out"
          : "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`${wrapperClasses} relative flex items-center justify-center shrink-0 overflow-hidden select-none bg-gradient-to-b from-[#1a0508]/90 via-[#090203]/95 to-[#040102] border border-red-500/25 shadow-[0_18px_48px_rgba(0,0,0,0.92),0_0_40px_rgba(220,38,38,0.28),inset_0_0_28px_rgba(220,38,38,0.16)]`}
    >
      {/* توهج ضبابي قرمزي في الخلفية */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_54%,rgba(239,68,68,0.34)_0%,rgba(153,27,27,0.14)_50%,transparent_75%)]" />

      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full overflow-visible"
      >
        <defs>
          {/* تدرج قرمزي-ناري عميق وحي */}
          <linearGradient id={crimsonBodyId} x1="20%" y1="5%" x2="80%" y2="95%">
            <stop offset="0%" stopColor="#ff5e4d" />
            <stop offset="30%" stopColor="#ef4444" />
            <stop offset="68%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* قلب حراري عاجي-ناري يجري داخل الحرف */}
          <linearGradient id={moltenCoreId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7e8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ff8a75" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0.2" />
          </linearGradient>

          {/* إضاءة حافة معدنية حية */}
          <linearGradient id={rimLightId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe8c8" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#ff4d4d" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.2" />
          </linearGradient>

          {/* تليين عضوي خفيف للحواف لمنع أي مظهر هندسي ناشف */}
          {!isSmall && (
            <filter id={organicFilterId} x="-15%" y="-15%" width="130%" height="130%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.065"
                numOctaves="2"
                seed="3"
                result="turb"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="turb"
                scale="1.6"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          )}

          {/* توهج ناري ناعم حول الشعار */}
          <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* مسارات التتبع الخفية لحساب مكان رأس الشرر بدقة */}
          <path
            ref={ringGuideRef}
            d="M 102 43 A 61 61 0 1 1 101.9 43"
            fill="none"
          />
          <path
            ref={leftGuideRef}
            d="M 100 9 Q 72 95 36 189"
            fill="none"
          />
          <path
            ref={rightGuideRef}
            d="M 100 9 Q 128 95 164 189"
            fill="none"
          />
          <path
            ref={barGuideRef}
            d="M 9 135 Q 100 106 192 86"
            fill="none"
          />

          {/* أقنعة الرسم والمسح المتزامنة */}
          <mask id={maskRingId}>
            <path
              ref={ringMaskRef}
              d="M 102 43 A 61 61 0 1 1 101.9 43"
              stroke="white"
              strokeWidth="28"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskLeftId}>
            <path
              ref={leftMaskRef}
              d="M 100 9 Q 72 95 36 189"
              stroke="white"
              strokeWidth="32"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskRightId}>
            <path
              ref={rightMaskRef}
              d="M 100 9 Q 128 95 164 189"
              stroke="white"
              strokeWidth="32"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>

          <mask id={maskBarId}>
            <path
              ref={barMaskRef}
              d="M 9 135 Q 100 106 192 86"
              stroke="white"
              strokeWidth="32"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100}
            />
          </mask>
        </defs>

        <g ref={emberPulseRef} filter={isSmall ? undefined : `url(#${glowFilterId})`}>
          <g filter={isSmall ? undefined : `url(#${organicFilterId})`}>
            {/* 1. الدايرة العضوية */}
            <g mask={`url(#${maskRingId})`}>
              <path
                d={organicRingPath}
                fill="#070001"
                transform="translate(2, 3.5)"
              />
              <path
                d={organicRingPath}
                fill={`url(#${crimsonBodyId})`}
                stroke={`url(#${rimLightId})`}
                strokeWidth="0.9"
              />
              {/* عروق داخليّة ناعمة */}
              <path
                d="M 55 62 C 42 78, 39 104, 46 126 M 148 76 C 158 94, 156 120, 142 138"
                stroke="#140103"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.72"
              />
            </g>

            {/* 2. الضلع الأيسر لحرف A */}
            <g mask={`url(#${maskLeftId})`}>
              <path
                d={organicLeftLeg}
                fill="#040001"
                transform="translate(3, 4.5)"
                opacity="0.92"
              />
              <path
                d={organicLeftLeg}
                fill={`url(#${crimsonBodyId})`}
                stroke={`url(#${rimLightId})`}
                strokeWidth="1"
              />
              {/* عرق ناري داخلي يجعل الحرف يلمع كالجمر */}
              <path
                d="M 99 16 Q 74 92 43 174"
                stroke={`url(#${moltenCoreId})`}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M 93 34 Q 76 85 56 142"
                stroke="#160103"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>

            {/* 3. الضلع الأيمن لحرف A */}
            <g mask={`url(#${maskRightId})`}>
              <path
                d={organicRightLeg}
                fill="#040001"
                transform="translate(3, 4.5)"
                opacity="0.92"
              />
              <path
                d={organicRightLeg}
                fill={`url(#${crimsonBodyId})`}
                stroke={`url(#${rimLightId})`}
                strokeWidth="1"
              />
              <path
                d="M 101 16 Q 126 92 157 174"
                stroke={`url(#${moltenCoreId})`}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M 107 34 Q 124 85 144 142"
                stroke="#160103"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>

            {/* 4. القاطعة المقوسة */}
            <g mask={`url(#${maskBarId})`}>
              <path
                d={organicCrossbar}
                fill="#040001"
                transform="translate(2.5, 5)"
                opacity="0.95"
              />
              <path
                d={organicCrossbar}
                fill={`url(#${crimsonBodyId})`}
                stroke={`url(#${rimLightId})`}
                strokeWidth="1.05"
              />
              <path
                d="M 16 133 Q 100 106 184 88"
                stroke={`url(#${moltenCoreId})`}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          </g>
        </g>
      </svg>

      {/* طبقة Canvas لرأس الرسم الناري والشرر والدخان 60fps */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
    </div>
  );
}