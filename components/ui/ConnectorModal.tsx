"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Link2, Zap, ExternalLink } from "lucide-react";

interface Connector {
  id: string;
  name: string;
  description: string;
  model: string;
  color: string;
  glowColor: string;
  logo: string;
  badge?: string;
}

const connectors: Connector[] = [
  {
    id: "groq",
    name: "Groq",
    description: "Ultra-fast inference — default engine",
    model: "llama-3.3-70b-versatile",
    color: "#F97316",
    glowColor: "rgba(249,115,22,0.3)",
    logo: "⚡",
    badge: "Active",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    description: "Google's multimodal AI — Gemini Pro",
    model: "gemini-pro",
    color: "#4285F4",
    glowColor: "rgba(66,133,244,0.3)",
    logo: "✦",
    badge: "Connect",
  },
  {
    id: "openai",
    name: "ChatGPT (OpenAI)",
    description: "GPT-4o — OpenAI's flagship model",
    model: "gpt-4o",
    color: "#10A37F",
    glowColor: "rgba(16,163,127,0.3)",
    logo: "◎",
    badge: "Connect",
  },
  {
    id: "claude",
    name: "Claude (Anthropic)",
    description: "Constitutional AI — Claude 3.5 Sonnet",
    model: "claude-3-5-sonnet",
    color: "#CC785C",
    glowColor: "rgba(204,120,92,0.3)",
    logo: "◈",
    badge: "Connect",
  },
  {
    id: "mistral",
    name: "Mistral AI",
    description: "European open-source leader",
    model: "mistral-large",
    color: "#7B68EE",
    glowColor: "rgba(123,104,238,0.3)",
    logo: "▲",
    badge: "Connect",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    description: "Real-time web search AI",
    model: "pplx-70b-online",
    color: "#20B2AA",
    glowColor: "rgba(32,178,170,0.3)",
    logo: "◉",
    badge: "Connect",
  },
];

interface ConnectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeConnector: string;
  onSelectConnector: (id: string, apiKey: string) => void;
}

export default function ConnectorModal({
  isOpen,
  onClose,
  activeConnector,
  onSelectConnector,
}: ConnectorModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState("");
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set(["groq"]));

  const handleConnect = (connector: Connector) => {
    if (connector.id === "groq") {
      onSelectConnector("groq", localStorage.getItem("aetheris-api-key") || "");
      onClose();
      return;
    }
    setSelectedId(connector.id);
    setInputKey("");
  };

  const handleSaveKey = () => {
    if (!selectedId || !inputKey.trim()) return;
    localStorage.setItem(`aetheris-key-${selectedId}`, inputKey.trim());
    setConnectedIds((prev) => new Set([...prev, selectedId]));
    onSelectConnector(selectedId, inputKey.trim());
    setSelectedId(null);
    setInputKey("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(12px)" }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
            className="w-full max-w-lg mx-4 rounded-3xl overflow-hidden"
            style={{
              background: "linear-gradient(160deg, rgba(14,12,28,0.98) 0%, rgba(8,8,18,0.99) 100%)",
              border: "1px solid rgba(255,255,255,0.12)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), 0 40px 100px rgba(0,0,0,0.8)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-5"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(124,58,237,0.2))",
                    border: "1px solid rgba(99,102,241,0.3)",
                  }}
                >
                  <Link2 size={15} className="text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">AI Connectors</h2>
                  <p className="text-[11px] text-white/40">Connect multiple AI providers</p>
                </div>
              </div>
              <button onClick={onClose} className="nav-icon">
                <X size={15} />
              </button>
            </div>

            {/* Connector list */}
            <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
              {connectors.map((c) => {
                const isConnected = connectedIds.has(c.id);
                const isActive = activeConnector === c.id;
                const isExpanded = selectedId === c.id;

                return (
                  <motion.div key={c.id} layout>
                    <div
                      className={`connector-card p-4 ${isConnected ? "connected" : ""}`}
                      onClick={() => !isExpanded && handleConnect(c)}
                    >
                      <div className="flex items-center gap-3">
                        {/* Logo */}
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                          style={{
                            background: `${c.color}18`,
                            border: `1px solid ${c.color}30`,
                            color: c.color,
                            boxShadow: isActive ? `0 0 16px ${c.glowColor}` : "none",
                          }}
                        >
                          {c.logo}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-white">{c.name}</span>
                            {isActive && (
                              <span
                                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                                style={{
                                  background: `${c.color}20`,
                                  color: c.color,
                                  border: `1px solid ${c.color}30`,
                                }}
                              >
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-white/40 truncate">{c.description}</p>
                          <p className="text-[10px] text-white/25 mt-0.5 font-mono">{c.model}</p>
                        </div>

                        <div className="flex-shrink-0">
                          {isConnected ? (
                            <CheckCircle size={16} style={{ color: "#34D399" }} />
                          ) : (
                            <div
                              className="text-[11px] px-2.5 py-1 rounded-lg font-medium"
                              style={{
                                background: `${c.color}15`,
                                color: c.color,
                                border: `1px solid ${c.color}25`,
                              }}
                            >
                              + Add
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expandable key input */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div
                            className="mx-1 mb-1 p-4 rounded-b-xl"
                            style={{
                              background: `${c.color}08`,
                              border: `1px solid ${c.color}20`,
                              borderTop: "none",
                            }}
                          >
                            <p className="text-[11px] text-white/50 mb-3">
                              Enter your {c.name} API key to connect
                            </p>
                            <div className="flex gap-2">
                              <input
                                type="password"
                                value={inputKey}
                                onChange={(e) => setInputKey(e.target.value)}
                                placeholder={`${c.name} API key...`}
                                autoFocus
                                className="flex-1 px-3 py-2 rounded-lg text-xs text-white placeholder-white/30 outline-none"
                                style={{
                                  background: "rgba(255,255,255,0.06)",
                                  border: "1px solid rgba(255,255,255,0.12)",
                                }}
                                onKeyDown={(e) => e.key === "Enter" && handleSaveKey()}
                              />
                              <button
                                onClick={handleSaveKey}
                                disabled={!inputKey.trim()}
                                className="px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-40"
                                style={{
                                  background: `${c.color}25`,
                                  border: `1px solid ${c.color}35`,
                                  color: c.color,
                                }}
                              >
                                Connect
                              </button>
                              <button
                                onClick={() => setSelectedId(null)}
                                className="px-3 py-2 rounded-lg text-xs text-white/40 hover:text-white/70 transition-colors"
                                style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>

            {/* Footer */}
            <div
              className="px-6 py-4 flex items-center justify-between"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <p className="text-[11px] text-white/30">
                API keys stored locally, never sent to our servers
              </p>
              <div className="flex items-center gap-1 text-[11px] text-white/25">
                <Zap size={10} />
                <span>{connectedIds.size} connected</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
