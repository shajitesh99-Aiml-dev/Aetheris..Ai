"use client";

import { motion } from "framer-motion";
import { TrendingUp, Briefcase, Heart, ChevronRight } from "lucide-react";
import AetherisOrb from "@/components/ui/AetherisOrb";
import { useAetherisStore } from "@/lib/store";
import { getBeastDescription, type BeastMode } from "@/lib/utils";

const beasts = [
  {
    id: "cfo" as BeastMode,
    name: "CFO Beast",
    description: "Personal Financial Intelligence Engine",
    icon: TrendingUp,
    color: "#7C3AED",
    lightColor: "#A78BFA",
    bgColor: "rgba(124,58,237,0.1)",
    borderColor: "rgba(124,58,237,0.25)",
    capabilities: [
      "Budget planning & expense tracking",
      "Savings recommendations",
      "EMI & affordability analysis",
      "Wealth optimization",
      "Financial health score",
    ],
    prompt: "I want to understand my finances",
  },
  {
    id: "opportunity" as BeastMode,
    name: "Opportunity Beast",
    description: "Income Growth & Career Engine",
    icon: Briefcase,
    color: "#2563EB",
    lightColor: "#60A5FA",
    bgColor: "rgba(37,99,235,0.1)",
    borderColor: "rgba(37,99,235,0.25)",
    capabilities: [
      "Internship & job matching",
      "Hackathon discovery",
      "Freelancing opportunities",
      "Skill monetization",
      "Career development",
    ],
    prompt: "Help me find opportunities",
  },
  {
    id: "doctor" as BeastMode,
    name: "Doctor Beast",
    description: "Human Capital Optimization Engine",
    icon: Heart,
    color: "#059669",
    lightColor: "#34D399",
    bgColor: "rgba(5,150,105,0.1)",
    borderColor: "rgba(5,150,105,0.25)",
    capabilities: [
      "Burnout detection & prevention",
      "Productivity optimization",
      "Habit analysis",
      "Energy management",
      "Wellbeing guidance",
    ],
    prompt: "Help me optimize my wellbeing",
  },
];

export default function BeastsPage() {
  const { setActiveBeast, setActivePage, createConversation, setActiveConversation, addMessage } =
    useAetherisStore();

  const activateBeast = (beast: (typeof beasts)[0]) => {
    setActiveBeast(beast.id);
    const id = createConversation(beast.id, beast.prompt);
    setActiveConversation(id);
    addMessage(id, { role: "user", content: beast.prompt, beast: beast.id });
    setActivePage("home");
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-6 page-enter">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-xl font-semibold text-white mb-1">Beast Modes</h1>
        <p className="text-sm text-white/40">
          Specialized AI advisors for every dimension of your life
        </p>
      </motion.div>

      <div className="grid gap-4">
        {beasts.map((beast, i) => {
          const Icon = beast.icon;
          return (
            <motion.div
              key={beast.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl p-5 cursor-pointer group hover:scale-[1.01] transition-transform duration-200"
              style={{
                background: beast.bgColor,
                border: `1px solid ${beast.borderColor}`,
              }}
              onClick={() => activateBeast(beast)}
            >
              <div className="flex items-start gap-4">
                <AetherisOrb beast={beast.id} size={52} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-base font-semibold text-white">{beast.name}</h3>
                    <ChevronRight
                      size={16}
                      className="text-white/30 group-hover:text-white/60 transition-colors"
                    />
                  </div>
                  <p className="text-xs mb-3" style={{ color: beast.lightColor }}>
                    {beast.description}
                  </p>
                  <ul className="space-y-1">
                    {beast.capabilities.map((cap) => (
                      <li key={cap} className="flex items-center gap-2 text-xs text-white/50">
                        <div
                          className="w-1 h-1 rounded-full flex-shrink-0"
                          style={{ background: beast.lightColor }}
                        />
                        {cap}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/5">
                <button
                  className="w-full py-2 rounded-xl text-xs font-medium transition-all duration-200 hover:opacity-90"
                  style={{
                    background: `linear-gradient(135deg, ${beast.color}40, ${beast.color}20)`,
                    border: `1px solid ${beast.borderColor}`,
                    color: beast.lightColor,
                  }}
                >
                  Activate {beast.name} →
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
