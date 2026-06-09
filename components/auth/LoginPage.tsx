"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LoginPageProps {
  onLogin: (name: string) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [lampOn, setLampOn] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"lamp" | "login">("lamp");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  // Background canvas for login page
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();
    window.addEventListener("resize", setSize);

    let t = 0;
    const particles: { x: number; y: number; r: number; vx: number; vy: number; alpha: number }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -Math.random() * 0.4 - 0.1,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    function draw() {
      if (!ctx || !canvas) return;
      t += 0.005;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep dark background
      const bg = ctx.createRadialGradient(
        canvas.width / 2, canvas.height * 0.3, 0,
        canvas.width / 2, canvas.height * 0.3,
        canvas.width * 0.8
      );
      bg.addColorStop(0, "rgb(10,8,20)");
      bg.addColorStop(0.5, "rgb(6,5,14)");
      bg.addColorStop(1, "rgb(2,2,6)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Lamp glow when on
      if (lampOn) {
        const lampX = canvas.width / 2;
        const lampY = canvas.height * 0.18;

        // Lamp beam cone
        ctx.save();
        const beamGrad = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY + 200, 350);
        beamGrad.addColorStop(0, `rgba(255, 240, 180, ${0.18 + Math.sin(t * 2) * 0.02})`);
        beamGrad.addColorStop(0.3, `rgba(220, 180, 100, ${0.10 + Math.sin(t * 2) * 0.01})`);
        beamGrad.addColorStop(1, "rgba(180, 120, 60, 0)");
        ctx.fillStyle = beamGrad;

        ctx.beginPath();
        ctx.moveTo(lampX, lampY);
        ctx.lineTo(lampX - 280, canvas.height);
        ctx.lineTo(lampX + 280, canvas.height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Ambient floor glow
        const floorGlow = ctx.createRadialGradient(lampX, canvas.height, 0, lampX, canvas.height, 320);
        floorGlow.addColorStop(0, "rgba(255,200,80,0.12)");
        floorGlow.addColorStop(1, "rgba(255,200,80,0)");
        ctx.fillStyle = floorGlow;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Floating particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
        if (p.x < 0 || p.x > canvas.width) { p.x = Math.random() * canvas.width; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = lampOn
          ? `rgba(255,220,120,${p.alpha * 0.7})`
          : `rgba(139,92,246,${p.alpha})`;
        ctx.fill();
      }

      frameRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", setSize);
    };
  }, [lampOn]);

  const handleLampToggle = () => {
    if (!lampOn) {
      setLampOn(true);
      setTimeout(() => setShowForm(true), 900);
    } else {
      setShowForm(false);
      setTimeout(() => setLampOn(false), 400);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onLogin(name.trim());
  };

  return (
    <div className="absolute inset-0 overflow-hidden select-none" style={{ background: "rgb(4,4,10)" }}>
      <canvas ref={canvasRef} className="absolute inset-0" style={{ width: "100%", height: "100%" }} />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-start h-full pt-12">

        {/* Lamp SVG + interaction area */}
        <div className="flex flex-col items-center">
          {/* Wire from ceiling */}
          <motion.div
            animate={{ scaleY: lampOn ? 1.02 : 1 }}
            transition={{ duration: 0.3 }}
            className="w-px bg-gradient-to-b from-transparent via-white/20 to-white/30"
            style={{ height: 60 }}
          />

          {/* Lamp fixture */}
          <motion.button
            onClick={handleLampToggle}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="relative focus:outline-none group"
            title={lampOn ? "Turn off lamp" : "Click to turn on"}
            style={{ filter: lampOn ? "drop-shadow(0 0 20px rgba(255,200,80,0.8))" : "drop-shadow(0 0 6px rgba(255,255,255,0.15))" }}
          >
            <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
              {/* Lamp shade outer */}
              <path
                d="M20 30 L10 85 L110 85 L100 30 Z"
                fill={lampOn
                  ? "url(#lampShadeOn)"
                  : "url(#lampShadeOff)"}
                stroke={lampOn ? "rgba(255,200,100,0.6)" : "rgba(255,255,255,0.2)"}
                strokeWidth="1"
              />
              {/* Lamp shade inner highlight */}
              <path
                d="M28 32 L20 80 L100 80 L92 32 Z"
                fill={lampOn ? "rgba(255,230,150,0.15)" : "rgba(255,255,255,0.03)"}
              />
              {/* Top cap */}
              <rect x="45" y="24" width="30" height="8" rx="3"
                fill={lampOn ? "#c8860a" : "#2a2a3a"}
                stroke={lampOn ? "rgba(255,200,80,0.5)" : "rgba(255,255,255,0.15)"}
                strokeWidth="0.5"
              />
              {/* Bulb glow */}
              {lampOn && (
                <>
                  <ellipse cx="60" cy="58" rx="18" ry="14"
                    fill="rgba(255,240,180,0.9)"
                    filter="url(#bulbBlur)"
                    className="lamp-glow-pulse"
                  />
                  <ellipse cx="60" cy="58" rx="10" ry="8"
                    fill="rgba(255,255,240,1)"
                  />
                </>
              )}
              {/* Shade edge bottom */}
              <line x1="10" y1="85" x2="110" y2="85"
                stroke={lampOn ? "rgba(255,180,60,0.5)" : "rgba(255,255,255,0.12)"}
                strokeWidth="1.5"
              />
              <defs>
                <linearGradient id="lampShadeOn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(200,120,20,0.9)" />
                  <stop offset="100%" stopColor="rgba(160,90,10,0.7)" />
                </linearGradient>
                <linearGradient id="lampShadeOff" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(30,30,50,0.95)" />
                  <stop offset="100%" stopColor="rgba(20,20,38,0.9)" />
                </linearGradient>
                <filter id="bulbBlur" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" />
                </filter>
              </defs>
            </svg>

            {/* Tooltip hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: lampOn ? 0 : 1 }}
              className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[11px] text-white/35 whitespace-nowrap pointer-events-none"
            >
              Click lamp to enter
            </motion.div>
          </motion.button>
        </div>

        {/* Login form — appears after lamp turns on */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="mt-12 w-full max-w-sm mx-auto px-4"
            >
              <div
                className="rounded-3xl p-8 relative overflow-hidden"
                style={{
                  background: "linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 50%, rgba(255,255,255,0.06) 100%)",
                  backdropFilter: "blur(48px) saturate(180%)",
                  WebkitBackdropFilter: "blur(48px) saturate(180%)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.2), 0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(255,180,60,0.08)",
                }}
              >
                {/* Glass top reflection */}
                <div
                  className="absolute inset-x-0 top-0 h-px"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)" }}
                />

                {/* Logo */}
                <div className="flex flex-col items-center mb-8">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 relative"
                    style={{
                      background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
                      boxShadow: "0 0 30px rgba(124,58,237,0.5), inset 0 1px 0 rgba(255,255,255,0.3)",
                    }}
                  >
                    <span className="text-white font-bold text-xl">A</span>
                    <div className="absolute inset-0 rounded-2xl"
                      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 60%)" }} />
                  </motion.div>
                  <h1 className="text-2xl font-semibold text-white tracking-tight">Aetheris</h1>
                  <p className="text-sm text-white/40 mt-1">AI Board of Directors For Your Life</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      autoFocus
                      required
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.10)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "rgba(139,92,246,0.5)";
                        e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.12), inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(255,255,255,0.10)";
                        e.target.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.10)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "rgba(139,92,246,0.5)";
                        e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.12), inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(255,255,255,0.10)";
                        e.target.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                    />
                  </div>
                  <div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.10)",
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "rgba(139,92,246,0.5)";
                        e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.12), inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(255,255,255,0.10)";
                        e.target.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.07)";
                      }}
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={!name.trim()}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 relative overflow-hidden mt-2"
                    style={{
                      background: "linear-gradient(135deg, #7C3AED, #4F46E5, #6366F1)",
                      boxShadow: "0 0 30px rgba(124,58,237,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
                    }}
                  >
                    <div className="absolute inset-0"
                      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%)" }} />
                    <span className="relative">Enter Aetheris →</span>
                  </motion.button>
                </form>

                <p className="text-center text-[11px] text-white/25 mt-6">
                  Your personal AI Board of Directors
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Aetheris branding when lamp off */}
        <AnimatePresence>
          {!lampOn && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-16 text-center"
            >
              <h1 className="text-4xl font-light text-white/20 tracking-widest uppercase">
                AETHERIS
              </h1>
              <p className="text-sm text-white/15 mt-2 tracking-wider">
                AI Board of Directors For Your Life
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
