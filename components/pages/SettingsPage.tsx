"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Key, User, Brain, Trash2, ChevronRight, CheckCircle } from "lucide-react";
import { useAetherisStore } from "@/lib/store";

export default function SettingsPage() {
  const { userName, setUserName, memory, updateMemory } = useAetherisStore();
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [localName, setLocalName] = useState(userName);

  useEffect(() => {
    const k = localStorage.getItem("aetheris-api-key") || "";
    setApiKey(k ? k.slice(0, 8) + "..." + k.slice(-4) : "");
  }, []);

  const saveApiKey = (key: string) => {
    localStorage.setItem("aetheris-api-key", key);
    setApiKey(key ? key.slice(0, 8) + "..." + key.slice(-4) : "");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const [newKey, setNewKey] = useState("");

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-6 page-enter space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Settings</h1>
        <p className="text-sm text-white/40">Configure your Aetheris experience</p>
      </motion.div>

      {/* Profile */}
      <section className="glass rounded-2xl p-4 space-y-3">
        <h2 className="text-xs font-semibold text-white/40 uppercase tracking-widest flex items-center gap-2">
          <User size={12} /> Profile
        </h2>
        <div>
          <label className="text-xs text-white/50 mb-1.5 block">Your Name</label>
          <div className="flex gap-2">
            <input
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-purple-500/50"
            />
            <button
              onClick={() => { setUserName(localName); setSaved(true); setTimeout(() => setSaved(false), 2000); }}
              className="px-3 py-2 rounded-lg text-xs bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </section>

      {/* API Key */}
      <section className="glass rounded-2xl p-4 space-y-3">
        <h2 className="text-xs font-semibold text-white/40 uppercase tracking-widest flex items-center gap-2">
          <Key size={12} /> Groq API Key
        </h2>
        {apiKey && (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle size={12} />
            Key saved: {apiKey}
          </div>
        )}
        <div>
          <label className="text-xs text-white/50 mb-1.5 block">
            New API Key{" "}
            <a
              href="https://console.groq.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:underline"
            >
              (get one free)
            </a>
          </label>
          <div className="flex gap-2">
            <input
              type="password"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="gsk_..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-purple-500/50"
            />
            <button
              onClick={() => { saveApiKey(newKey); setNewKey(""); }}
              disabled={!newKey}
              className="px-3 py-2 rounded-lg text-xs bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 transition-colors disabled:opacity-40"
            >
              Save
            </button>
          </div>
        </div>
      </section>

      {/* Memory */}
      <section className="glass rounded-2xl p-4 space-y-3">
        <h2 className="text-xs font-semibold text-white/40 uppercase tracking-widest flex items-center gap-2">
          <Brain size={12} /> Memory Context
        </h2>
        <p className="text-xs text-white/30">
          Aetheris remembers this to personalize responses
        </p>
        <div className="space-y-2">
          {[
            { key: "skills", label: "Skills", placeholder: "React, Python, Design..." },
            { key: "interests", label: "Interests", placeholder: "Startups, Finance, Music..." },
            { key: "goals", label: "Goals", placeholder: "Get internship, Save money..." },
          ].map((field) => (
            <div key={field.key}>
              <label className="text-[11px] text-white/40 mb-1 block">{field.label}</label>
              <input
                value={(memory[field.key] as string[] | undefined)?.join(", ") || ""}
                onChange={(e) =>
                  updateMemory({
                    [field.key]: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                placeholder={field.placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 outline-none focus:border-purple-500/50"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl p-4 space-y-3"
        style={{ background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)" }}>
        <h2 className="text-xs font-semibold text-red-400/60 uppercase tracking-widest flex items-center gap-2">
          <Trash2 size={12} /> Danger Zone
        </h2>
        <button
          onClick={() => {
            localStorage.removeItem("aetheris-api-key");
            localStorage.removeItem("aetheris-store");
            window.location.reload();
          }}
          className="text-xs text-red-400/60 hover:text-red-400 transition-colors"
        >
          Clear all data and reset Aetheris
        </button>
      </section>

      {saved && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs"
        >
          <CheckCircle size={12} /> Saved successfully
        </motion.div>
      )}
    </div>
  );
}
