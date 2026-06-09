"use client";

import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar,
} from "recharts";
import { useAetherisStore } from "@/lib/store";

const weeklyData = [
  { day: "Mon", wealth: 58, career: 70, health: 62 },
  { day: "Tue", wealth: 62, career: 72, health: 65 },
  { day: "Wed", wealth: 60, career: 75, health: 68 },
  { day: "Thu", wealth: 65, career: 73, health: 64 },
  { day: "Fri", wealth: 68, career: 78, health: 70 },
  { day: "Sat", wealth: 64, career: 76, health: 75 },
  { day: "Sun", wealth: 62, career: 74, health: 68 },
];

const scoreConfig = [
  { key: "wealth", label: "Wealth Score", color: "#7C3AED", icon: "💜" },
  { key: "career", label: "Career Score", color: "#2563EB", icon: "💙" },
  { key: "learning", label: "Learning Score", color: "#0891B2", icon: "🩵" },
  { key: "humanCapital", label: "Human Capital", color: "#059669", icon: "💚" },
];

function ScoreRing({
  score,
  color,
  label,
  icon,
}: {
  score: number;
  color: string;
  label: string;
  icon: string;
}) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl"
      style={{
        background: `${color}10`,
        border: `1px solid ${color}25`,
      }}
    >
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg width="64" height="64" className="score-ring absolute">
          <circle
            cx="32" cy="32" r={r}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="4"
          />
          <motion.circle
            cx="32" cy="32" r={r}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
            strokeLinecap="round"
          />
        </svg>
        <span className="text-base font-bold text-white relative z-10">{score}</span>
      </div>
      <p className="text-[11px] text-white/50 text-center">{label}</p>
    </motion.div>
  );
}

export default function InsightsPage() {
  const { lifeScores } = useAetherisStore();

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-6 page-enter space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Insights</h1>
        <p className="text-sm text-white/40">Your life performance at a glance</p>
      </motion.div>

      {/* Life Scores Grid */}
      <div>
        <h2 className="text-xs font-medium text-white/30 uppercase tracking-widest mb-3">
          Life Scores
        </h2>
        <div className="grid grid-cols-4 gap-3">
          {scoreConfig.map((s, i) => (
            <ScoreRing
              key={s.key}
              score={lifeScores[s.key as keyof typeof lifeScores]}
              color={s.color}
              label={s.label}
              icon={s.icon}
            />
          ))}
        </div>
      </div>

      {/* Trend Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl p-4"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <h3 className="text-sm font-medium text-white/70 mb-4">7-Day Score Trends</h3>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={weeklyData}>
            <defs>
              <linearGradient id="wealthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="careerGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="day"
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[40, 90]}
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(10,10,20,0.9)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Area type="monotone" dataKey="wealth" stroke="#7C3AED" fill="url(#wealthGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="career" stroke="#2563EB" fill="url(#careerGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="health" stroke="#059669" fill="url(#healthGrad)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-3 justify-center">
          {[
            { color: "#7C3AED", label: "Wealth" },
            { color: "#2563EB", label: "Career" },
            { color: "#059669", label: "Health" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              <span className="text-[10px] text-white/40">{l.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Conversations", value: "24", sub: "this week", color: "#7C3AED" },
          { label: "Goals Active", value: "3", sub: "in progress", color: "#2563EB" },
          { label: "Insights Generated", value: "12", sub: "this month", color: "#059669" },
          { label: "Memory Items", value: "8", sub: "stored", color: "#0891B2" },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="p-4 rounded-2xl"
            style={{
              background: `${stat.color}08`,
              border: `1px solid ${stat.color}20`,
            }}
          >
            <p className="text-2xl font-bold text-white mb-0.5">{stat.value}</p>
            <p className="text-xs font-medium" style={{ color: stat.color }}>{stat.label}</p>
            <p className="text-[10px] text-white/30">{stat.sub}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
