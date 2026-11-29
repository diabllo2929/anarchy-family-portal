"use client";

import { useEffect, useId, useRef } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

// نقاط منحنى بيزيه التربيعي لحساب مكان سن السكين بدقة
function quadPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
    mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
  ];
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradMainId = `anarchyBladeMain-${uid}`;
  const gradCoreId = `anarchyBladeCore-${uid}`;
  const mask1Id = `anarchyMask1-${uid}`;
  const mask2Id = `anarchyMask2-${uid}`;
  const mask3Id = `anarchyMask3-${uid}`;
  const mask4Id = `anarchyMask4-${uid}`;

  const maskPath1Ref = useRef<SVGPathElement | null>(null);
  const maskPath2Ref = useRef<SVGPathElement | null>(null);
  const maskPath3Ref = useRef<SVGPathElement | null>(null);
  const maskPath4Ref = useRef<SVGPathElement | null>(null);
  const carvedGroupRef = useRef<SVGGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const dimensions =
    size === "sm"
      ? "w-9 h-9 rounded-xl p-1"
      : size === "lg"
      ? "w-28 h-28 rounded-[30px] p-2.5"
      : "w-16 h-16 rounded-2xl p-1.5";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const cycleDuration = 3900; // مدة دورة النحت الكاملة بالمللي ثانية
    let startTime = performance.now();

    interface BladeSpark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      size: number;
      isHot: boolean;
    }

    const sparks: BladeSpark[] = [];
    let lastTip: [number, number] | null = null;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const spawnSparks = (
      x: number,
      y: number,
      dirX: number,
      dirY: number,
      count: number
    ) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length > 36) sparks.shift();
        const spread = (Math.random() - 0.5) * 1.4;
        const speed = 0.7 + Math.random() * 1.6;
        sparks.push({
          x,
          y,
          vx: -dirX * speed + spread,
          vy: -dirY * speed + spread - 0.25,
          life: 1,
          size: 0.9 + Math.random() * 1.2,
          isHot: Math.random() > 0.35,
        });
      }
    };

    const tick = (now: number) => {
      const elapsed = (now - startTime) % cycleDuration;
      const t = elapsed / cycleDuration;

      // 1. الضلع الشمال (نحت سريع من القمة للأسفل)
      const p1 =
        t < 0.02
          ? 0
          : t < 0.16
          ? easeOutCubic((t - 0.02) / 0.14)
          : 1;

      // 2. الضلع اليمين (ضربة سكين سريعة من القمة للأسفل)
      const p2 =
        t < 0.17
          ? 0
          : t < 0.31
          ? easeOutCubic((t - 0.17) / 0.14)
          : 1;

      // 3. الدايرة المحفورة بحركة معصم متصلة وتقاطع علوي
      const p3 =
        t < 0.33
          ? 0
          : t < 0.58
          ? easeInOutQuad((t - 0.33) / 0.25)
          : 1;

      // 4. الشرطة القاطعة السريعة من أسفل اليسار لأعلى اليمين
      const p4 =
        t < 0.60
          ? 0
          : t < 0.72
          ? easeOutQuart((t - 0.60) / 0.12)
          : 1;

      // تلاشي ناعم في نهاية الدورة لإعادة النحت
      const groupOpacity =
        t > 0.91 ? Math.max(0, 1 - (t - 0.91) / 0.09) : 1;

      if (maskPath1Ref.current) {
        maskPath1Ref.current.style.strokeDashoffset = `${100 - p1 * 100}`;
      }
      if (maskPath2Ref.current) {
        maskPath2Ref.current.style.strokeDashoffset = `${100 - p2 * 100}`;
      }
      if (maskPath3Ref.current) {
        maskPath3Ref.current.style.strokeDashoffset = `${100 - p3 * 100}`;
      }
      if (maskPath4Ref.current) {
        maskPath4Ref.current.style.strokeDashoffset = `${100 - p4 * 100}`;
      }
      if (carvedGroupRef.current) {
        carvedGroupRef.current.style.opacity = `${groupOpacity}`;
      }

      // حساب إحداثيات سن السكين الحالي (في نطاق 0..120)
      let activeTip: [number, number] | null = null;
      let bladeAngle = -0.6;

      if (t >= 0.02 && t < 0.16) {
        activeTip = quadPoint([60.5, 11], [44.5, 59], [25, 107], p1);
        bladeAngle = 1.92;
      } else if (t >= 0.17 && t < 0.31) {
        activeTip = quadPoint([59.5, 11], [75.5, 58.5], [94.8, 106.5], p2);
        bladeAngle = 1.22;
      } else if (t >= 0.33 && t < 0.58) {
        // دوران عكس عقارب الساعة من أعلى اليمين والعودة بتقاطع علوي
        const startAng = -0.35 * Math.PI;
        const sweepAng = -2.06 * Math.PI * p3;
        const ang = startAng + sweepAng;
        activeTip = [
          60 + Math.cos(ang) * 40.2,
          60.5 + Math.sin(ang) * 40.5,
        ];
        bladeAngle = ang - Math.PI * 0.5;
      } else if (t >= 0.60 && t < 0.72) {
        activeTip = quadPoint([10.5, 76.5], [61, 61], [111.5, 48.5], p4);
        bladeAngle = -0.26;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const scaleX = w / 120;
      const scaleY = h / 120;

      if (activeTip) {
        const tx = activeTip[0] * scaleX;
        const ty = activeTip[1] * scaleY;

        if (lastTip) {
          const dx = tx - lastTip[0];
          const dy = ty - lastTip[1];
          const dist = Math.hypot(dx, dy);
          if (dist > 0.3 && Math.random() < 0.75) {
            spawnSparks(tx, ty, dx / dist, dy / dist, size === "lg" ? 2 : 1);
          }
        }
        lastTip = [tx, ty];

        // رسم لمعة سن السكين الحاد أثناء النحت
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(bladeAngle);

        const glintGrad = ctx.createLinearGradient(-10 * scaleX, 0, 6 * scaleX, 0);
        glintGrad.addColorStop(0, "rgba(255, 60, 60, 0)");
        glintGrad.addColorStop(0.65, "rgba(255, 220, 220, 0.95)");
        glintGrad.addColorStop(1, "rgba(255, 255, 255, 1)");

        ctx.strokeStyle = glintGrad;
        ctx.shadowColor = "rgba(255, 80, 80, 0.95)";
        ctx.shadowBlur = 8 * scaleX;
        ctx.lineWidth = Math.max(1.4, 2.2 * scaleX);
        ctx.beginPath();
        ctx.moveTo(-9 * scaleX, 0);
        ctx.lineTo(4 * scaleX, 0);
        ctx.stroke();

        // نقطة ارتكاز نصل السكين
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1.2, 1.8 * scaleX), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        lastTip = null;
      }

      // تحديث ورسم الشرر المعدني المتطاير من النحت
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.vy += 0.08;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.055;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.fillStyle = sp.isHot
          ? `rgba(255, 225, 195, ${sp.life})`
          : `rgba(255, 55, 55, ${sp.life})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * Math.max(0.7, scaleX * 0.7), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [size]);

  // أشكال الحرف والدايرة المنحوتة بسكين (نهايات مدببة وسُمك متغير طبيعي)
  const leftLegBladePath =
    "M 60.5 11 C 54.5 33, 44.5 59, 34.0 85 C 30.2 94.5, 27.5 101.5, 25.0 107 C 29.5 101.8, 35.0 94.2, 40.5 84.5 C 51.2 60.5, 58.5 34.5, 60.5 11 Z";
  const rightLegBladePath =
    "M 59.5 11 C 61.8 34.5, 69.2 60.5, 79.8 84.5 C 85.2 94.2, 90.5 101.5, 94.8 106.5 C 92.2 101.0, 89.2 93.8, 85.5 84.2 C 75.5 58.5, 65.5 33, 59.5 11 Z";
  const ringBladePath =
    "M 75.5 22.8 C 69 19.2, 64.5 17.5, 60 17.2 C 44 16.5, 31 23, 24.5 33.5 C 18.5 43.2, 16.8 54, 17.8 64 C 19 76.5, 24.5 88, 34 95.8 C 42 102.2, 51 104.5, 60 104.2 C 70.5 103.8, 80.5 100.5, 88.8 93.2 C 97.5 85.5, 102.5 73.5, 102.5 60.5 C 102.5 46.5, 97.2 34.2, 87.5 26.2 C 80.5 20.5, 73 17.4, 66.5 16.2 C 71.8 19.2, 78.2 23.2, 84.2 28.8 C 92.5 36.5, 96.8 47.8, 96.8 60.5 C 96.8 72.2, 92.4 82.6, 84.8 89.4 C 77.5 95.8, 68.8 98.6, 60 98.8 C 51.8 99, 44.2 96.8, 37.5 91.2 C 29.2 84.2, 24.5 74.2, 23.4 63.4 C 22.4 54.4, 24 44.8, 29.4 36.2 C 35.2 27, 46.2 21.8, 60 22.4 C 65.2 22.6, 70.5 23.2, 75.5 22.8 Z";
  const slashBladePath =
    "M 10.5 76.5 C 32 69.5, 61 60.5, 89 53.2 C 98.5 50.8, 106 49.2, 111.5 48.5 C 105.8 50.6, 98.2 53.2, 88.8 56.4 C 60.8 65.5, 32.2 73.5, 10.5 76.5 Z";

  return (
    <div
      className={`${dimensions} bg-gradient-to-b from-[#17070a] via-[#0b0305] to-[#040102] border border-red-500/40 shadow-[0_0_32px_rgba(220,38,38,0.38),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center relative overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      {/* إضاءة جمر خفيفة أسفل اللوجو */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(220,38,38,0.22),transparent_70%)]" />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full"
      >
        <defs>
          <linearGradient id={gradMainId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ff7a7a" />
            <stop offset="38%" stopColor="#ef4444" />
            <stop offset="78%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>

          <linearGradient id={gradCoreId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff3e6" />
            <stop offset="50%" stopColor="#ff9e9e" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>

          {/* أقنعة كشف الحفر التدريجي لحركة السكين */}
          <mask id={mask1Id}>
            <path
              ref={maskPath1Ref}
              d="M 60.5 11 Q 44.5 59 25 107"
              stroke="white"
              strokeWidth="16"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask2Id}>
            <path
              ref={maskPath2Ref}
              d="M 59.5 11 Q 75.5 58.5 94.8 106.5"
              stroke="white"
              strokeWidth="16"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask3Id}>
            <path
              ref={maskPath3Ref}
              d="M 75.5 22.8 C 48 13, 19 32, 20.5 62 C 22 92, 50 105, 76 98 C 101 91, 107 58, 92 33 C 85 22, 74 17, 66.5 16.2"
              stroke="white"
              strokeWidth="18"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask4Id}>
            <path
              ref={maskPath4Ref}
              d="M 10.5 76.5 Q 61 61 111.5 48.5"
              stroke="white"
              strokeWidth="16"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>
        </defs>

        {/* خدوش سكين دقيقة في خلفية المعدن */}
        <g opacity="0.22" stroke="#f5efe6" strokeWidth="0.6" strokeLinecap="round">
          <path d="M 18 24 L 34 31" />
          <path d="M 88 86 L 104 93" />
          <path d="M 22 94 L 33 88" />
          <path d="M 86 22 L 98 18" />
        </g>

        {/* أثر الحفر الغائر الدائم في المعدن */}
        <g opacity="0.22">
          <path d={leftLegBladePath} fill="#3f090e" />
          <path d={rightLegBladePath} fill="#3f090e" />
          <path d={ringBladePath} fill="#3f090e" />
          <path d={slashBladePath} fill="#3f090e" />
        </g>

        {/* الحفر القرمزي الحيّ أثناء مرور السكين */}
        <g ref={carvedGroupRef}>
          {/* 1. الضلع الشمال */}
          <g mask={`url(#${mask1Id})`}>
            <path d={leftLegBladePath} fill="#180204" transform="translate(0.9, 1.4)" />
            <path d={leftLegBladePath} fill={`url(#${gradMainId})`} />
            <path
              d="M 60.5 11.5 Q 44.8 59 25.5 106.5"
              stroke={`url(#${gradCoreId})`}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* 2. الضلع اليمين */}
          <g mask={`url(#${mask2Id})`}>
            <path d={rightLegBladePath} fill="#180204" transform="translate(0.9, 1.4)" />
            <path d={rightLegBladePath} fill={`url(#${gradMainId})`} />
            <path
              d="M 59.5 11.5 Q 75.2 58.5 94.3 106"
              stroke={`url(#${gradCoreId})`}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* 3. الدايرة المحفورة */}
          <g mask={`url(#${mask3Id})`}>
            <path d={ringBladePath} fill="#180204" transform="translate(0.8, 1.3)" />
            <path d={ringBladePath} fill={`url(#${gradMainId})`} />
          </g>

          {/* 4. الشرطة القاطعة */}
          <g mask={`url(#${mask4Id})`}>
            <path d={slashBladePath} fill="#180204" transform="translate(0.8, 1.5)" />
            <path d={slashBladePath} fill={`url(#${gradMainId})`} />
            <path
              d="M 11 76.3 Q 61 61 111 48.6"
              stroke={`url(#${gradCoreId})`}
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.9"
            />
          </g>
        </g>
      </svg>

      {/* طبقة Canvas للمعة سن السكين والشرر المعدني 60fps */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
    </div>
  );
}