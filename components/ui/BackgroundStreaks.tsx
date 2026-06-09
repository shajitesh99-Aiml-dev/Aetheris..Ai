"use client";

import { useEffect, useRef } from "react";
import type { BeastMode } from "@/lib/utils";

interface BackgroundStreaksProps {
  beast: BeastMode;
}

const beastStreakColors: Record<string, string[]> = {
  cfo: ["rgba(124,58,237,0.6)", "rgba(167,139,250,0.4)", "rgba(109,40,217,0.5)"],
  opportunity: ["rgba(37,99,235,0.6)", "rgba(96,165,250,0.4)", "rgba(29,78,216,0.5)"],
  doctor: ["rgba(5,150,105,0.5)", "rgba(52,211,153,0.4)", "rgba(4,120,87,0.5)"],
  default: ["rgba(99,102,241,0.5)", "rgba(139,92,246,0.4)", "rgba(59,130,246,0.45)"],
};

export default function BackgroundStreaks({ beast }: BackgroundStreaksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = beastStreakColors[beast || "default"];

    interface Streak {
      x: number;
      y: number;
      length: number;
      speed: number;
      color: string;
      opacity: number;
      width: number;
      angle: number;
      life: number;
      maxLife: number;
    }

    const streaks: Streak[] = [];

    function createStreak(): Streak {
      const colorIdx = Math.floor(Math.random() * colors.length);
      const angle = -Math.PI * 0.35 + (Math.random() - 0.5) * 0.3;
      return {
        x: Math.random() * canvas!.width * 1.5 - canvas!.width * 0.25,
        y: Math.random() * canvas!.height,
        length: 200 + Math.random() * 300,
        speed: 1.5 + Math.random() * 2.5,
        color: colors[colorIdx],
        opacity: 0,
        width: 0.5 + Math.random() * 1.5,
        angle,
        life: 0,
        maxLife: 120 + Math.random() * 180,
      };
    }

    for (let i = 0; i < 6; i++) {
      const s = createStreak();
      s.life = Math.random() * s.maxLife;
      streaks.push(s);
    }

    let frame = 0;

    function draw() {
      if (!ctx || !canvas) return;
      frame++;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bg.addColorStop(0, "rgb(2,2,6)");
      bg.addColorStop(0.5, "rgb(4,4,12)");
      bg.addColorStop(1, "rgb(2,2,8)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ambient glow in corner
      const ambientColor = colors[0];
      const ambient = ctx.createRadialGradient(
        canvas.width * 0.85, canvas.height * 0.15, 0,
        canvas.width * 0.85, canvas.height * 0.15, canvas.width * 0.5
      );
      ambient.addColorStop(0, ambientColor.replace("0.6", "0.12").replace("0.5", "0.12").replace("0.4", "0.08"));
      ambient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Left ambient
      const ambient2 = ctx.createRadialGradient(
        canvas.width * 0.1, canvas.height * 0.7, 0,
        canvas.width * 0.1, canvas.height * 0.7, canvas.width * 0.4
      );
      ambient2.addColorStop(0, colors[1].replace("0.4", "0.08"));
      ambient2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ambient2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw streaks
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.life++;

        // Fade in/out
        const lifeRatio = s.life / s.maxLife;
        if (lifeRatio < 0.1) s.opacity = lifeRatio / 0.1;
        else if (lifeRatio > 0.8) s.opacity = (1 - lifeRatio) / 0.2;
        else s.opacity = 1;

        // Move
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;

        // Draw streak
        const tailX = s.x - Math.cos(s.angle) * s.length;
        const tailY = s.y - Math.sin(s.angle) * s.length;

        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
        grad.addColorStop(0, s.color.replace(/[\d.]+\)$/, "0)"));
        grad.addColorStop(0.6, s.color.replace(/[\d.]+\)$/, `${s.opacity * 0.7})`));
        grad.addColorStop(1, s.color.replace(/[\d.]+\)$/, `${s.opacity})`));

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = s.width;
        ctx.stroke();

        // Replace dead streaks
        if (s.life >= s.maxLife) {
          streaks[i] = createStreak();
        }
      }

      // Add new streaks occasionally
      if (frame % 40 === 0 && streaks.length < 10) {
        streaks.push(createStreak());
      }

      frameRef.current = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [beast]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0, width: "100%", height: "100%" }}
    />
  );
}
