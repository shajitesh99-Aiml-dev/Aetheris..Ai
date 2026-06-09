"use client";

import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "./Sidebar";
import HomePage from "@/components/pages/HomePage";
import BeastsPage from "@/components/pages/BeastsPage";
import InsightsPage from "@/components/pages/InsightsPage";
import GoalsPage from "@/components/pages/GoalsPage";
import SimulatorPage from "@/components/pages/SimulatorPage";
import SettingsPage from "@/components/pages/SettingsPage";
import BackgroundStreaks from "@/components/ui/BackgroundStreaks";
import { useAetherisStore } from "@/lib/store";
import { getBeastName } from "@/lib/utils";

function PageContent({ page }: { page: string }) {
  switch (page) {
    case "home":      return <HomePage />;
    case "beasts":    return <BeastsPage />;
    case "insights":  return <InsightsPage />;
    case "goals":     return <GoalsPage />;
    case "simulator": return <SimulatorPage />;
    case "settings":  return <SettingsPage />;
    default:          return <HomePage />;
  }
}

interface AppShellProps {
  onLogout?: () => void;
}

export default function AppShell({ onLogout }: AppShellProps) {
  const { activePage, activeBeast } = useAetherisStore();

  const beastAccent =
    activeBeast === "cfo" ? "rgba(124,58,237,0.12)"
    : activeBeast === "opportunity" ? "rgba(37,99,235,0.1)"
    : activeBeast === "doctor" ? "rgba(5,150,105,0.1)"
    : "rgba(99,102,241,0.07)";

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: "rgb(4,4,10)" }}
    >
      {/* Animated background streaks — absolute so it stays inside this div */}
      <div className="absolute inset-0" style={{ zIndex: 0 }}>
        <BackgroundStreaks beast={activeBeast} />
      </div>

      {/* macOS-style floating window */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative flex flex-col overflow-hidden glass-window"
        style={{
          width: "min(920px, 96vw)",
          height: "min(620px, 91vh)",
          borderRadius: 18,
          zIndex: 10,
          // Dynamic beast-colored ambient on window
          boxShadow: `
            0 0 0 0.5px rgba(255,255,255,0.06),
            0 40px 100px rgba(0,0,0,0.82),
            0 20px 40px rgba(0,0,0,0.65),
            inset 0 1px 0 rgba(255,255,255,0.14),
            inset 0 0 0 0.5px rgba(255,255,255,0.05),
            0 0 140px ${beastAccent}
          `,
        }}
      >
        {/* Realistic glass top sheen */}
        <div
          className="absolute inset-x-0 top-0 h-px pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent 5%, rgba(255,255,255,0.22) 30%, rgba(255,255,255,0.28) 50%, rgba(255,255,255,0.22) 70%, transparent 95%)",
          }}
        />
        {/* Subtle inner vignette */}
        <div
          className="absolute inset-0 pointer-events-none rounded-[18px] overflow-hidden"
          style={{
            background: "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.03) 0%, transparent 65%)",
          }}
        />

        {/* Title bar */}
        <div
          className="flex items-center gap-0 px-4 py-3 flex-shrink-0 select-none relative"
          style={{
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)",
          }}
        >
          {/* Traffic lights */}
          <div className="flex items-center gap-2 group">
            <div className="traffic-red" />
            <div className="traffic-yellow" />
            <div className="traffic-green" />
          </div>

          {/* Title */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
            <span
              className="text-[11px] font-medium"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              Aetheris
              {activeBeast && (
                <span
                  className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full"
                  style={{
                    background:
                      activeBeast === "cfo" ? "rgba(124,58,237,0.2)"
                      : activeBeast === "opportunity" ? "rgba(37,99,235,0.2)"
                      : "rgba(5,150,105,0.2)",
                    color:
                      activeBeast === "cfo" ? "#C4B5FD"
                      : activeBeast === "opportunity" ? "#93C5FD"
                      : "#6EE7B7",
                    border:
                      activeBeast === "cfo" ? "1px solid rgba(124,58,237,0.3)"
                      : activeBeast === "opportunity" ? "1px solid rgba(37,99,235,0.3)"
                      : "1px solid rgba(5,150,105,0.3)",
                  }}
                >
                  {getBeastName(activeBeast)}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          <Sidebar onLogout={onLogout} />

          {/* Main content */}
          <div className="flex-1 overflow-hidden relative">
            {/* Subtle inner top border */}
            <div
              className="absolute inset-x-0 top-0 h-px z-10 pointer-events-none"
              style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)" }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, x: 4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute inset-0 overflow-hidden"
              >
                <PageContent page={activePage} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
