"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, TrendingUp, Briefcase, Heart, BookOpen } from "lucide-react";
import { useAetherisStore, type Goal } from "@/lib/store";
import { cn } from "@/lib/utils";

const categoryConfig = {
  financial: { color: "#7C3AED", light: "#A78BFA", icon: TrendingUp, label: "Financial" },
  career: { color: "#2563EB", light: "#60A5FA", icon: Briefcase, label: "Career" },
  health: { color: "#059669", light: "#34D399", icon: Heart, label: "Health" },
  learning: { color: "#0891B2", light: "#38BDF8", icon: BookOpen, label: "Learning" },
};

function GoalCard({ goal }: { goal: Goal }) {
  const { updateGoalProgress, deleteGoal } = useAetherisStore();
  const config = categoryConfig[goal.category];
  const Icon = config.icon;
  const pct = Math.min(100, Math.round((goal.progress / goal.target) * 100));

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl p-4 group"
      style={{
        background: `${config.color}0a`,
        border: `1px solid ${config.color}20`,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: `${config.color}20` }}
          >
            <Icon size={15} style={{ color: config.light }} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">{goal.title}</h3>
            <p className="text-[10px] text-white/40">{goal.description}</p>
          </div>
        </div>
        <button
          onClick={() => deleteGoal(goal.id)}
          className="opacity-0 group-hover:opacity-100 nav-icon transition-opacity"
        >
          <Trash2 size={12} className="text-red-400/60" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/40">Progress</span>
          <span className="text-xs font-medium" style={{ color: config.light }}>
            {goal.unit === "%" ? `${pct}%` : `${goal.unit}${goal.progress.toLocaleString()} / ${goal.unit}${goal.target.toLocaleString()}`}
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${config.color}, ${config.light})` }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        <p className="text-[10px]" style={{ color: config.light }}>{pct}% complete</p>
      </div>
    </motion.div>
  );
}

export default function GoalsPage() {
  const { goals, addGoal } = useAetherisStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "financial" as Goal["category"],
    target: "",
    unit: "₹",
  });

  const handleAdd = () => {
    if (!form.title || !form.target) return;
    addGoal({
      title: form.title,
      description: form.description,
      category: form.category,
      progress: 0,
      target: parseFloat(form.target),
      unit: form.unit,
    });
    setForm({ title: "", description: "", category: "financial", target: "", unit: "₹" });
    setShowForm(false);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-6 page-enter">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-white mb-1">Goals</h1>
          <p className="text-sm text-white/40">Track and achieve your life goals</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 transition-colors"
        >
          <Plus size={13} />
          Add Goal
        </button>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="glass rounded-2xl p-4 space-y-3">
              <h3 className="text-sm font-medium text-white">New Goal</h3>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Goal title (e.g. Buy a Bike)"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none"
              />
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as Goal["category"] })}
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-xs text-white outline-none"
                >
                  <option value="financial">Financial</option>
                  <option value="career">Career</option>
                  <option value="health">Health</option>
                  <option value="learning">Learning</option>
                </select>
                <input
                  value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })}
                  placeholder="Target"
                  type="number"
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-xs text-white placeholder-white/30 outline-none"
                />
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="Unit (₹, %, hrs)"
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-xs text-white placeholder-white/30 outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2 rounded-lg text-xs text-white/50 border border-white/10 hover:border-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  disabled={!form.title || !form.target}
                  className="flex-1 py-2 rounded-lg text-xs font-medium bg-purple-600 hover:bg-purple-500 text-white transition-colors disabled:opacity-40"
                >
                  Create Goal
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goals list */}
      <div className="space-y-3">
        <AnimatePresence>
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </AnimatePresence>
        {goals.length === 0 && (
          <div className="text-center py-16 text-white/30 text-sm">
            No goals yet. Add your first goal above.
          </div>
        )}
      </div>
    </div>
  );
}
