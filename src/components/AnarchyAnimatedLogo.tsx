"use client";

import { useEffect, useId, useRef } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

type Pt = [number, number];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

// حساب نقطة على منحنى بيزيه التكعيبي
function cubicPoint(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return [
    mt2 * mt * p0[0] + 3 * mt2 * t * p1[0] + 3 * mt * t2 * p2[0] + t2 * t * p3[0],
    mt2 * mt * p0[1] + 3 * mt2 * t * p1[1] + 3 * mt * t2 * p2[1] + t2 * t * p3[1],
  ];
}

// حساب زاوية المماس الدقيقة لحركة نصل السكين
function cubicTangent(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (p1[0] - p0[0]) +
    6 * mt * t * (p2[0] - p1[0]) +
    3 * t * t * (p3[0] - p2[0]);
  const dy =
    3 * mt * mt * (p1[1] - p0[1]) +
    6 * mt * t * (p2[1] - p1[1]) +
    3 * t * t * (p3[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

// مسار الدائرة اليدوية متعددة المنحنيات مع التقاطع العلوي الطبيعي
const RING_SEGMENTS: [Pt, Pt, Pt, Pt][] = [
  [
    [104, 30],
    [88, 20],
    [66, 20],
    [48, 30],
  ],
  [
    [48, 30],
    [27, 42],
    [20, 68],
    [26, 94],
  ],
  [
    [26, 94],
    [33, 121],
    [58, 136],
    [86, 134],
  ],
  [
    [86, 134],
    [116, 132],
    [139, 111],
    [138, 81],
  ],
  [
    [138, 81],
    [137, 52],
    [118, 29],
    [87, 23],
  ],
];

function sampleRing(t: number): { pt: Pt; dir: Pt } {
  const total = RING_SEGMENTS.length;
  const scaled = Math.min(total - 0.0001, Math.max(0, t * total));
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  const [p0, p1, p2, p3] = RING_SEGMENTS[idx];
  return {
    pt: cubicPoint(p0, p1, p2, p3, localT),
    dir: cubicTangent(p0, p1, p2, p3, localT),
  };
}

export default function AnarchyAnimatedLogo({ size = "md" }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const crimsonFillId = `ancCrimson-${uid}`;
  const bevelEdgeId = `ancBevel-${uid}`;
  const hotCoreId = `ancCore-${uid}`;
  const mask1Id = `ancM1-${uid}`;
  const mask2Id = `ancM2-${uid}`;
  const mask3Id = `ancM3-${uid}`;
  const mask4Id = `ancM4-${uid}`;

  const mask1Ref = useRef<SVGPathElement | null>(null);
  const mask2Ref = useRef<SVGPathElement | null>(null);
  const mask3Ref = useRef<SVGPathElement | null>(null);
  const mask4Ref = useRef<SVGPathElement | null>(null);
  const groupRef = useRef<SVGGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const dimensions =
    size === "sm"
      ? "w-9 h-9 rounded-xl p-1"
      : size === "lg"
      ? "w-32 h-32 sm:w-36 sm:h-36 rounded-[32px] p-2.5"
      : "w-16 h-16 rounded-2xl p-1.5";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const cycleMs = 4600;
    const startTime = performance.now();

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      r: number;
      cream: boolean;
    }

    const sparks: Spark[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();
    window.addEventListener("resize", resize);

    // إحداثيات الضربات الأربع (160x160)
    const s1: [Pt, Pt, Pt, Pt] = [
      [83, 17],
      [67, 54],
      [50, 96],
      [31, 141],
    ];
    const s2: [Pt, Pt, Pt, Pt] = [
      [77, 18],
      [94, 55],
      [111, 96],
      [129, 140],
    ];
    const s4: [Pt, Pt, Pt, Pt] = [
      [13, 102],
      [55, 87],
      [104, 73],
      [150, 61],
    ];

    const emitSparks = (x: number, y: number, dir: Pt, count: number) => {
      for (let i = 0; i < count; i++) {
        if (sparks.length > 42) sparks.shift();
        const jitter = (Math.random() - 0.5) * 1.5;
        const spd = 0.8 + Math.random() * 1.9;
        sparks.push({
          x,
          y,
          vx: -dir[0] * spd + jitter,
          vy: -dir[1] * spd + jitter - 0.3,
          life: 1,
          r: 0.8 + Math.random() * 1.3,
          cream: Math.random() > 0.42,
        });
      }
    };

    const drawSteelKnife = (
      x: number,
      y: number,
      tangent: Pt,
      liftHeight: number,
      scaleFactor: number
    ) => {
      const moveAngle = Math.atan2(tangent[1], tangent[0]);
      // زاوية مسكة اليد الطبيعية للخنجر فوق اللوح
      const bladeAngle = moveAngle - 0.62;
      const sc = scaleFactor * (1 + liftHeight * 0.22);

      ctx.save();
      ctx.translate(x + liftHeight * 4 * scaleFactor, y - liftHeight * 6 * scaleFactor);

      // ظل النصل على المعدن (يتسع عندما يرتفع الخنجر بين الضربات)
      ctx.save();
      ctx.translate(liftHeight * 5 * scaleFactor, liftHeight * 7 * scaleFactor);
      ctx.rotate(bladeAngle);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.55 - liftHeight * 0.25})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-34 * sc, -6.5 * sc);
      ctx.lineTo(-42 * sc, 0);
      ctx.lineTo(-34 * sc, 6.5 * sc);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.rotate(bladeAngle);

      // النصف العلوي من نصل الخنجر (فولاذ غامق مصقول)
      const spineGrad = ctx.createLinearGradient(-44 * sc, -7 * sc, 0, 0);
      spineGrad.addColorStop(0, "#1c191c");
      spineGrad.addColorStop(0.55, "#52525b");
      spineGrad.addColorStop(1, "#e4e4e7");

      ctx.fillStyle = spineGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-34 * sc, -7.2 * sc);
      ctx.lineTo(-44 * sc, -2.5 * sc);
      ctx.lineTo(-40 * sc, 0);
      ctx.closePath();
      ctx.fill();

      // النصف السفلي من النصل (الحد القاطع اللامع بلمسة عاجية وقرمزية)
      const edgeGrad = ctx.createLinearGradient(-40 * sc, 0, 0, 0);
      edgeGrad.addColorStop(0, "#71717a");
      edgeGrad.addColorStop(0.55, "#f3dfc1");
      edgeGrad.addColorStop(0.88, "#ffffff");
      edgeGrad.addColorStop(1, "#ff4d4d");

      ctx.fillStyle = edgeGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-40 * sc, 0);
      ctx.lineTo(-44 * sc, 2.5 * sc);
      ctx.lineTo(-33 * sc, 6.8 * sc);
      ctx.closePath();
      ctx.fill();

      // خط المنتصف الحاد للنصل (Fuller / Ridge)
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = Math.max(0.8, 1.1 * sc);
      ctx.beginPath();
      ctx.moveTo(-1.5 * sc, 0);
      ctx.lineTo(-39 * sc, 0);
      ctx.stroke();

      // توهج الاحتكاك عند ملامسة سن السكين للمعدن
      if (liftHeight < 0.08) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(255, 50, 50, 1)";
        ctx.shadowBlur = 10 * sc;
        ctx.beginPath();
        ctx.arc(0, 0, 2.1 * sc, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = (now - startTime) % cycleMs;
      const t = elapsed / cycleMs;

      // الجدول الزمني للنحت الواقعي مع فترات رفع النصل بين الضربات:
      // 0.03 -> 0.16 : الضلع الشمال
      // 0.16 -> 0.21 : رفع السكين والانتقال للقمة
      // 0.21 -> 0.34 : الضلع اليمين
      // 0.34 -> 0.39 : رفع السكين والانتقال لبداية الدائرة
      // 0.39 -> 0.63 : رسم الدائرة اليدوية مع التقاطع
      // 0.63 -> 0.68 : رفع السكين والانتقال لليسار للضربة القاطعة
      // 0.68 -> 0.79 : الضربة القاطعة السريعة
      // 0.79 -> 0.92 : ثبات الشعار محفوراً متوهجاً
      // 0.92 -> 1.00 : تلاشي لإعادة النحت

      const p1 =
        t < 0.03 ? 0 : t < 0.16 ? easeOutCubic((t - 0.03) / 0.13) : 1;
      const p2 =
        t < 0.21 ? 0 : t < 0.34 ? easeOutCubic((t - 0.21) / 0.13) : 1;
      const p3 =
        t < 0.39 ? 0 : t < 0.63 ? easeInOutCubic((t - 0.39) / 0.24) : 1;
      const p4 =
        t < 0.68 ? 0 : t < 0.79 ? easeOutQuint((t - 0.68) / 0.11) : 1;

      const opacity = t > 0.92 ? Math.max(0, 1 - (t - 0.92) / 0.08) : 1;

      if (mask1Ref.current) mask1Ref.current.style.strokeDashoffset = `${100 - p1 * 100}`;
      if (mask2Ref.current) mask2Ref.current.style.strokeDashoffset = `${100 - p2 * 100}`;
      if (mask3Ref.current) mask3Ref.current.style.strokeDashoffset = `${100 - p3 * 100}`;
      if (mask4Ref.current) mask4Ref.current.style.strokeDashoffset = `${100 - p4 * 100}`;
      if (groupRef.current) groupRef.current.style.opacity = `${opacity}`;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const sx = w / 160;
      const sy = h / 160;

      let knifePt: Pt | null = null;
      let knifeDir: Pt = [1, 0];
      let lift = 0;
      let carving = false;

      if (t >= 0.03 && t < 0.16) {
        knifePt = cubicPoint(s1[0], s1[1], s1[2], s1[3], p1);
        knifeDir = cubicTangent(s1[0], s1[1], s1[2], s1[3], p1);
        carving = true;
      } else if (t >= 0.16 && t < 0.21) {
        const lt = (t - 0.16) / 0.05;
        const e = easeInOutCubic(lt);
        knifePt = [31 + (77 - 31) * e, 141 + (18 - 141) * e];
        knifeDir = [0.4, -0.9];
        lift = Math.sin(lt * Math.PI);
      } else if (t >= 0.21 && t < 0.34) {
        knifePt = cubicPoint(s2[0], s2[1], s2[2], s2[3], p2);
        knifeDir = cubicTangent(s2[0], s2[1], s2[2], s2[3], p2);
        carving = true;
      } else if (t >= 0.34 && t < 0.39) {
        const lt = (t - 0.34) / 0.05;
        const e = easeInOutCubic(lt);
        knifePt = [129 + (104 - 129) * e, 140 + (30 - 140) * e];
        knifeDir = [-0.3, -0.95];
        lift = Math.sin(lt * Math.PI);
      } else if (t >= 0.39 && t < 0.63) {
        const sampled = sampleRing(p3);
        knifePt = sampled.pt;
        knifeDir = sampled.dir;
        carving = true;
      } else if (t >= 0.63 && t < 0.68) {
        const lt = (t - 0.63) / 0.05;
        const e = easeInOutCubic(lt);
        knifePt = [87 + (13 - 87) * e, 23 + (102 - 23) * e];
        knifeDir = [-0.68, 0.73];
        lift = Math.sin(lt * Math.PI);
      } else if (t >= 0.68 && t < 0.79) {
        knifePt = cubicPoint(s4[0], s4[1], s4[2], s4[3], p4);
        knifeDir = cubicTangent(s4[0], s4[1], s4[2], s4[3], p4);
        carving = true;
      }

      if (knifePt) {
        const kx = knifePt[0] * sx;
        const ky = knifePt[1] * sy;

        if (carving && Math.random() < 0.82) {
          emitSparks(kx, ky, knifeDir, size === "lg" ? 2 : 1);
        }

        drawSteelKnife(kx, ky, knifeDir, lift, sx);
      }

      // تحديث ورسم الشرر المعدني المتطاير
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.vy += 0.09;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.055;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.fillStyle = sp.cream
          ? `rgba(255, 238, 210, ${sp.life})`
          : `rgba(255, 50, 50, ${sp.life})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * Math.max(0.65, sx * 0.75), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [size]);

  // أشكال الحفر العضوية بسمك متغير وحواف إبرية حادة (160x160)
  const legLeftShape =
    "M 83.5 16.5 C 74.5 44, 61.5 76, 47.0 109 C 40.5 123.5, 35.0 134.5, 30.5 142.5 C 36.8 134.8, 44.5 123.0, 52.8 108.5 C 67.8 77.5, 79.2 45.5, 83.5 16.5 Z";
  const legRightShape =
    "M 76.5 17.5 C 80.8 45.5, 92.2 77.5, 107.2 108.5 C 115.5 123.0, 123.2 134.5, 129.5 141.5 C 125.0 133.5, 119.5 122.5, 113.0 108.0 C 98.5 75.5, 85.5 44.0, 76.5 17.5 Z";
  const ringHandCarvedShape =
    "M 104 30 C 88 20, 66 20, 48 30 C 27 42, 20 68, 26 94 C 33 121, 58 136, 86 134 C 116 132, 139 111, 138 81 C 137 52, 118 29, 86 22.5 C 113 31.5, 130 53.5, 131 81 C 132 106.5, 112 125, 86 127 C 61 128.5, 39 115, 33 92 C 27.5 69.5, 33.5 46.5, 51.5 35.5 C 68 25.5, 87.5 25.5, 104 30 Z";
  const slashCrossShape =
    "M 12.5 102.5 C 43 91.5, 83 78.5, 122 68.0 C 134.5 64.8, 144.0 62.5, 150.5 61.0 C 143.5 63.8, 134.0 67.2, 121.5 71.5 C 82.5 84.0, 43.5 96.5, 12.5 102.5 Z";

  return (
    <div
      className={`${dimensions} bg-gradient-to-b from-[#1a070b] via-[#0c0305] to-[#040102] border border-[#f3dfc1]/25 shadow-[0_14px_40px_rgba(0,0,0,0.9),0_0_32px_rgba(220,38,38,0.34),inset_0_1px_0_rgba(255,247,232,0.16)] flex items-center justify-center relative overflow-hidden shrink-0 transition-transform duration-300 hover:scale-105`}
    >
      {/* إضاءة خلفية دافئة خلف الحفر */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(220,38,38,0.24),transparent_68%)]" />

      {/* إطار زخرفي خفيف في الزوايا */}
      <div className="pointer-events-none absolute inset-1.5 rounded-[inherit] border border-white/[0.06]" />

      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full"
      >
        <defs>
          <linearGradient id={crimsonFillId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="40%" stopColor="#ef4444" />
            <stop offset="80%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>

          <linearGradient id={bevelEdgeId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7e8" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#f3dfc1" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.4" />
          </linearGradient>

          <linearGradient id={hotCoreId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7e8" />
            <stop offset="50%" stopColor="#ff9e9e" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>

          <mask id={mask1Id}>
            <path
              ref={mask1Ref}
              d="M 83 17 C 67 54, 50 96, 31 141"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask2Id}>
            <path
              ref={mask2Ref}
              d="M 77 18 C 94 55, 111 96, 129 140"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask3Id}>
            <path
              ref={mask3Ref}
              d="M 104 30 C 88 20, 66 20, 48 30 C 27 42, 20 68, 26 94 C 33 121, 58 136, 86 134 C 116 132, 139 111, 138 81 C 137 52, 118 29, 87 23"
              stroke="white"
              strokeWidth="24"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>

          <mask id={mask4Id}>
            <path
              ref={mask4Ref}
              d="M 13 102 C 55 87, 104 73, 150 61"
              stroke="white"
              strokeWidth="22"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100}
            />
          </mask>
        </defs>

        {/* خدوش معدنية دقيقة في الخلفية */}
        <g opacity="0.24" stroke="#f3dfc1" strokeWidth="0.7" strokeLinecap="round">
          <path d="M 22 28 L 41 36" />
          <path d="M 118 122 L 138 130" />
          <path d="M 26 128 L 40 120" />
          <path d="M 116 26 L 132 21" />
        </g>

        {/* أثر الحفر الغائر في المعدن قبل مرور النصل */}
        <g opacity="0.25">
          <path d={legLeftShape} fill="#38070c" />
          <path d={legRightShape} fill="#38070c" />
          <path d={ringHandCarvedShape} fill="#38070c" />
          <path d={slashCrossShape} fill="#38070c" />
        </g>

        {/* النحت ثلاثي الأبعاد الحيّ */}
        <g ref={groupRef}>
          {/* 1. الضلع الشمال */}
          <g mask={`url(#${mask1Id})`}>
            <path d={legLeftShape} fill="#140204" transform="translate(1.2, 1.8)" />
            <path d={legLeftShape} stroke={`url(#${bevelEdgeId})`} strokeWidth="0.9" />
            <path d={legLeftShape} fill={`url(#${crimsonFillId})`} />
            <path
              d="M 83 18 C 67.5 54.5, 50.5 96, 32 139.5"
              stroke={`url(#${hotCoreId})`}
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* 2. الضلع اليمين */}
          <g mask={`url(#${mask2Id})`}>
            <path d={legRightShape} fill="#140204" transform="translate(1.2, 1.8)" />
            <path d={legRightShape} stroke={`url(#${bevelEdgeId})`} strokeWidth="0.9" />
            <path d={legRightShape} fill={`url(#${crimsonFillId})`} />
            <path
              d="M 77 19 C 93.5 55.5, 110.5 96, 128 139"
              stroke={`url(#${hotCoreId})`}
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>

          {/* 3. الدائرة المنحوتة */}
          <g mask={`url(#${mask3Id})`}>
            <path d={ringHandCarvedShape} fill="#140204" transform="translate(1.1, 1.7)" />
            <path d={ringHandCarvedShape} stroke={`url(#${bevelEdgeId})`} strokeWidth="0.85" />
            <path d={ringHandCarvedShape} fill={`url(#${crimsonFillId})`} />
          </g>

          {/* 4. الضربة القاطعة */}
          <g mask={`url(#${mask4Id})`}>
            <path d={slashCrossShape} fill="#140204" transform="translate(1.1, 2.0)" />
            <path d={slashCrossShape} stroke={`url(#${bevelEdgeId})`} strokeWidth="0.95" />
            <path d={slashCrossShape} fill={`url(#${crimsonFillId})`} />
            <path
              d="M 14 102 C 55.5 87.2, 104 73.2, 149 61.3"
              stroke={`url(#${hotCoreId})`}
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.92"
            />
          </g>
        </g>
      </svg>

      {/* طبقة Canvas للخنجر الفولاذي المتحرك والشرر 60fps */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />
    </div>
  );
}