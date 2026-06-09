"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { BeastMode } from "@/lib/utils";

interface AetherisOrbProps {
  beast: BeastMode;
  isActive?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
  size?: number;
}

const beastPalettes: Record<string, { core: string[]; glow: string; rim: string }> = {
  cfo: {
    core: ["#4C1D95", "#7C3AED", "#A78BFA", "#C4B5FD", "#EDE9FE"],
    glow: "rgba(124,58,237,0.7)",
    rim: "rgba(196,181,253,0.4)",
  },
  opportunity: {
    core: ["#1E3A8A", "#2563EB", "#60A5FA", "#93C5FD", "#DBEAFE"],
    glow: "rgba(37,99,235,0.65)",
    rim: "rgba(147,197,253,0.4)",
  },
  doctor: {
    core: ["#064E3B", "#059669", "#34D399", "#6EE7B7", "#D1FAE5"],
    glow: "rgba(5,150,105,0.6)",
    rim: "rgba(110,231,183,0.4)",
  },
  default: {
    core: ["#1E1B4B", "#4F46E5", "#818CF8", "#A5B4FC", "#E0E7FF"],
    glow: "rgba(99,102,241,0.65)",
    rim: "rgba(165,180,252,0.4)",
  },
};

export default function AetherisOrb({
  beast,
  isActive = false,
  isListening = false,
  isThinking = false,
  size = 80,
}: AetherisOrbProps) {
  const palette = beastPalettes[beast || "default"];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 3;

    function hexToRgb(hex: string): [number, number, number] {
      return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16),
      ];
    }

    function lerp(a: number, b: number, t: number) {
      return a + (b - a) * t;
    }

    function lerpColor(c1: string, c2: string, t: number): [number, number, number] {
      const [r1, g1, b1] = hexToRgb(c1);
      const [r2, g2, b2] = hexToRgb(c2);
      return [Math.round(lerp(r1, r2, t)), Math.round(lerp(g1, g2, t)), Math.round(lerp(b1, b2, t))];
    }

    let frame = 0;

    function draw() {
      frame++;
      timeRef.current += isListening ? 0.018 : isThinking ? 0.014 : 0.007;
      const t = timeRef.current;

      ctx.clearRect(0, 0, size, size);

      // ── 1. Outer glow ring ──────────────────────────────
      const [gr, gg, gb] = hexToRgb(palette.core[1]);
      const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.6);
      outerGlow.addColorStop(0, `rgba(${gr},${gg},${gb},0.18)`);
      outerGlow.addColorStop(0.5, `rgba(${gr},${gg},${gb},0.07)`);
      outerGlow.addColorStop(1, `rgba(${gr},${gg},${gb},0)`);
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // ── 2. Animated background color lerp ───────────────
      const cycleLen = palette.core.length - 1;
      const cycleT = ((t * 0.15) % cycleLen);
      const ci = Math.floor(cycleT);
      const ct = cycleT - ci;
      const [br, bg2, bb] = lerpColor(palette.core[ci % palette.core.length], palette.core[(ci + 1) % palette.core.length], ct);
      const [hr, hg, hb] = lerpColor(palette.core[(ci + 2) % palette.core.length], palette.core[(ci + 3) % palette.core.length], ct);

      // ── 3. Main orb body — deep 3D sphere illusion ──────
      // Base dark pole (bottom)
      const baseGrad = ctx.createRadialGradient(
        cx + r * 0.15, cy + r * 0.2, 0,
        cx, cy, r
      );
      baseGrad.addColorStop(0, `rgba(${br + 40},${bg2 + 40},${bb + 40},1)`);
      baseGrad.addColorStop(0.35, `rgba(${br},${bg2},${bb},0.98)`);
      baseGrad.addColorStop(0.75, `rgba(${Math.max(0,br-30)},${Math.max(0,bg2-30)},${Math.max(0,bb-30)},0.97)`);
      baseGrad.addColorStop(1, `rgba(${Math.max(0,br-60)},${Math.max(0,bg2-60)},${Math.max(0,bb-60)},0.95)`);
      ctx.fillStyle = baseGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // ── 4. Subsurface scatter (internal light blobs) ────
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      for (let i = 0; i < 4; i++) {
        const angle = t * (0.3 + i * 0.08) + (i * Math.PI * 2) / 4;
        const dist = r * (0.25 + Math.sin(t * 0.5 + i) * 0.1);
        const bx = cx + Math.cos(angle) * dist;
        const by = cy + Math.sin(angle) * dist;
        const blobR = r * (0.35 + Math.sin(t + i * 1.3) * 0.08);

        const blob = ctx.createRadialGradient(bx, by, 0, bx, by, blobR);
        blob.addColorStop(0, `rgba(${hr},${hg},${hb},${0.45 - i * 0.06})`);
        blob.addColorStop(1, `rgba(${hr},${hg},${hb},0)`);
        ctx.fillStyle = blob;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      ctx.restore();

      // ── 5. Glass rim / edge highlight ───────────────────
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Bottom-right dark edge
      const rimDark = ctx.createRadialGradient(cx + r * 0.5, cy + r * 0.5, r * 0.3, cx, cy, r);
      rimDark.addColorStop(0.8, "rgba(0,0,0,0)");
      rimDark.addColorStop(1, "rgba(0,0,0,0.5)");
      ctx.fillStyle = rimDark;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Top-left bright rim (glass edge)
      const rimLight = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.3, cy + r * 0.3);
      rimLight.addColorStop(0, `rgba(${hr + 60},${hg + 60},${hb + 60},0.15)`);
      rimLight.addColorStop(0.4, "rgba(255,255,255,0.06)");
      rimLight.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rimLight;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      ctx.restore();

      // ── 6. Primary specular highlight (top-left) ────────
      const hi1X = cx - r * 0.32;
      const hi1Y = cy - r * 0.30;
      const hi1 = ctx.createRadialGradient(hi1X, hi1Y, 0, hi1X, hi1Y, r * 0.52);
      hi1.addColorStop(0, "rgba(255,255,255,0.72)");
      hi1.addColorStop(0.25, "rgba(255,255,255,0.30)");
      hi1.addColorStop(0.6, "rgba(255,255,255,0.06)");
      hi1.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = hi1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // ── 7. Secondary micro-specular (tiny bright dot) ───
      const hi2X = cx - r * 0.18;
      const hi2Y = cy - r * 0.22;
      const hi2 = ctx.createRadialGradient(hi2X, hi2Y, 0, hi2X, hi2Y, r * 0.16);
      hi2.addColorStop(0, "rgba(255,255,255,0.95)");
      hi2.addColorStop(0.5, "rgba(255,255,255,0.3)");
      hi2.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = hi2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // ── 8. Bottom reflection / glass floor bounce ───────
      const reflX = cx + r * 0.1;
      const reflY = cy + r * 0.52;
      const refl = ctx.createRadialGradient(reflX, reflY, 0, reflX, reflY, r * 0.38);
      refl.addColorStop(0, `rgba(${hr + 40},${hg + 40},${hb + 40},0.18)`);
      refl.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // ── 9. Listening pulse rings ─────────────────────────
      if (isListening) {
        for (let ring = 0; ring < 4; ring++) {
          const progress = ((frame * 0.025 + ring * 0.25) % 1);
          const ringR = r + progress * r * 1.0;
          const alpha = (1 - progress) * 0.55;
          ctx.strokeStyle = `rgba(${gr},${gg},${gb},${alpha})`;
          ctx.lineWidth = 1.5 - progress;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // ── 10. Thinking orbit particle ──────────────────────
      if (isThinking) {
        const orbitAngle = t * 2.5;
        const px = cx + Math.cos(orbitAngle) * (r * 0.72);
        const py = cy + Math.sin(orbitAngle * 0.7) * (r * 0.55);
        const particleGrad = ctx.createRadialGradient(px, py, 0, px, py, r * 0.18);
        particleGrad.addColorStop(0, "rgba(255,255,255,0.7)");
        particleGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = particleGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── 11. Thin glass border ring ───────────────────────
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,0.12)`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // ── 12. Outer glow border (colored) ──────────────────
      ctx.beginPath();
      ctx.arc(cx, cy, r + 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${gr},${gg},${gb},0.35)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      animRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [beast, size, isListening, isThinking, palette]);

  return (
    <motion.div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
      animate={
        isActive
          ? {
              scale: [1, 1.03, 1],
              filter: [
                `drop-shadow(0 0 ${size * 0.15}px ${palette.glow})`,
                `drop-shadow(0 0 ${size * 0.25}px ${palette.glow})`,
                `drop-shadow(0 0 ${size * 0.15}px ${palette.glow})`,
              ],
            }
          : {
              scale: 1,
              filter: `drop-shadow(0 0 ${size * 0.1}px ${palette.glow})`,
            }
      }
      transition={isActive ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          display: "block",
        }}
      />
    </motion.div>
  );
}
