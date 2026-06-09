"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, SquarePen, MessageSquare, Bell, Settings,
  TrendingUp, Target, Zap, BarChart3, Trash2, X, AlertCircle, LogOut,
} from "lucide-react";
import { useAetherisStore } from "@/lib/store";
import { formatDate, cn } from "@/lib/utils";

const navItems = [
  { id: "home", icon: MessageSquare, label: "Home" },
  { id: "beasts", icon: Zap, label: "Beast Modes" },
  { id: "goals", icon: Target, label: "Goals" },
  { id: "insights", icon: BarChart3, label: "Insights" },
  { id: "simulator", icon: TrendingUp, label: "Simulator" },
  { id: "settings", icon: Settings, label: "Settings" },
];

interface SidebarProps {
  onLogout?: () => void;
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const {
    conversations, activePage, activeConversationId,
    setActivePage, setActiveConversation, createConversation,
    activeBeast,
  } = useAetherisStore();

  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Group conversations by date label
  const groups: Record<string, typeof conversations> = {};
  conversations.forEach((c) => {
    const label = formatDate(new Date(c.updatedAt));
    if (!groups[label]) groups[label] = [];
    groups[label].push(c);
  });

  const handleNewChat = () => {
    const id = createConversation(activeBeast);
    setActivePage("home");
    setActiveConversation(id);
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    useAetherisStore.setState((s) => ({
      conversations: s.conversations.filter((c) => c.id !== id),
      activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
    }));
  };

  const deleteAllConversations = () => {
    useAetherisStore.setState({ conversations: [], activeConversationId: null });
    setShowDeleteAll(false);
  };

  const handleLogout = () => {
    try { sessionStorage.removeItem("aetheris-session"); } catch { /* ignore */ }
    onLogout?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex h-full"
      style={{ width: 260 }}
    >
      {/* ── Icon nav strip ── */}
      <div
        className="flex flex-col items-center py-3 gap-1 flex-shrink-0"
        style={{
          width: 48,
          background: "linear-gradient(180deg, rgba(6,5,14,0.92) 0%, rgba(4,4,10,0.96) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
          boxShadow: "inset -1px 0 0 rgba(255,255,255,0.03)",
        }}
      >
        {/* Logo */}
        <div className="mb-3 mt-1">
          <motion.div
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="w-7 h-7 rounded-xl flex items-center justify-center cursor-pointer relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
              boxShadow: "0 0 16px rgba(124,58,237,0.4), inset 0 1px 0 rgba(255,255,255,0.25)",
            }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 60%)" }}
            />
            <span className="text-white font-bold text-xs relative z-10">A</span>
          </motion.div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              title={item.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn("nav-icon", isActive && "active")}
            >
              <Icon size={15} />
            </motion.button>
          );
        })}

        {/* Push logout to bottom */}
        <div className="flex-1" />

        {/* Logout */}
        <motion.button
          onClick={() => setShowLogoutConfirm(true)}
          title="Sign Out"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="nav-icon mb-2"
          style={{ color: "rgba(252,165,165,0.45)" }}
        >
          <LogOut size={14} />
        </motion.button>
      </div>

      {/* ── Conversation list panel ── */}
      <div
        className="flex flex-col flex-1 overflow-hidden"
        style={{
          background: "linear-gradient(180deg, rgba(8,7,18,0.88) 0%, rgba(5,5,14,0.92) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(40px)",
          WebkitBackdropFilter: "blur(40px)",
          boxShadow: "inset -1px 0 0 rgba(255,255,255,0.03), inset 1px 0 0 rgba(255,255,255,0.02)",
        }}
      >
        {/* Top toolbar */}
        <div
          className="flex items-center justify-between px-3 py-2.5 flex-shrink-0"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex items-center gap-0.5">
            <button className="nav-icon" title="Search"><Search size={12} /></button>
            <button className="nav-icon" title="Notifications"><Bell size={12} /></button>
          </div>
          <div className="flex items-center gap-0.5">
            <button onClick={() => setShowDeleteAll(true)} className="nav-icon" title="Clear history">
              <Trash2 size={12} />
            </button>
            <button onClick={handleNewChat} className="nav-icon" title="New Chat">
              <SquarePen size={12} />
            </button>
          </div>
        </div>

        {/* ── Logout confirm ── */}
        <AnimatePresence>
          {showLogoutConfirm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden flex-shrink-0"
              style={{ borderBottom: "1px solid rgba(239,68,68,0.18)" }}
            >
              <div className="p-3" style={{ background: "rgba(239,68,68,0.06)" }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <LogOut size={12} className="text-red-400 flex-shrink-0" />
                  <p className="text-[11px] text-white/60">Sign out of Aetheris?</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-1.5 rounded-lg text-[11px] text-white/40 hover:text-white/70 transition-colors"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-1.5 rounded-lg text-[11px] font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                    style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Delete all confirm ── */}
        <AnimatePresence>
          {showDeleteAll && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden flex-shrink-0"
              style={{ borderBottom: "1px solid rgba(239,68,68,0.18)" }}
            >
              <div className="p-3" style={{ background: "rgba(239,68,68,0.06)" }}>
                <div className="flex items-start gap-2 mb-2.5">
                  <AlertCircle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-[11px] text-white/60 leading-tight">
                    Delete all chat history? Cannot be undone.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowDeleteAll(false)}
                    className="flex-1 py-1.5 rounded-lg text-[11px] text-white/40 hover:text-white/70 transition-colors"
                    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={deleteAllConversations}
                    className="flex-1 py-1.5 rounded-lg text-[11px] font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                    style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)" }}
                  >
                    Delete All
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Conversation list ── */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
          {Object.entries(groups).map(([label, convos]) => (
            <div key={label}>
              <p
                className="px-2 mb-1 text-[10px] font-medium uppercase tracking-widest"
                style={{ color: "rgba(255,255,255,0.22)" }}
              >
                {label}
              </p>
              {convos.map((c) => (
                <div
                  key={c.id}
                  className="relative"
                  onMouseEnter={() => setHoveredId(c.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <button
                    onClick={() => { setActiveConversation(c.id); setActivePage("home"); }}
                    className={cn(
                      "sidebar-item w-full text-left pr-7",
                      activeConversationId === c.id && "active"
                    )}
                  >
                    {c.title}
                  </button>

                  <AnimatePresence>
                    {hoveredId === c.id && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={(e) => deleteConversation(c.id, e)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md flex items-center justify-center"
                        style={{
                          background: "rgba(239,68,68,0.12)",
                          border: "1px solid rgba(239,68,68,0.2)",
                          color: "rgba(252,165,165,0.7)",
                        }}
                        title="Delete chat"
                      >
                        <X size={9} />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          ))}

          {conversations.length === 0 && (
            <div className="text-center py-8 text-white/20 text-xs">
              No conversations yet
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
