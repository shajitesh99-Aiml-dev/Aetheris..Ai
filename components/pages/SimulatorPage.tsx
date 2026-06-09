"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Play, TrendingUp, Wallet, Briefcase, Car } from "lucide-react";

type ScenarioType = "savings" | "investment" | "emi" | "career";

const scenarios = [
  { id: "savings" as ScenarioType, label: "Monthly Savings", icon: Wallet, color: "#7C3AED" },
  { id: "investment" as ScenarioType, label: "Investment Return", icon: TrendingUp, color: "#2563EB" },
  { id: "emi" as ScenarioType, label: "EMI Calculator", icon: Car, color: "#059669" },
  { id: "career" as ScenarioType, label: "Career Salary", icon: Briefcase, color: "#0891B2" },
];

function generateSavingsData(monthly: number, months: number, rate: number) {
  const data = [];
  let total = 0;
  for (let m = 1; m <= months; m++) {
    total = total * (1 + rate / 12) + monthly;
    if (m % 3 === 0 || m === 1) {
      data.push({
        month: m,
        label: m < 12 ? `${m}m` : `${Math.round(m / 12)}y`,
        value: Math.round(total),
        invested: monthly * m,
        returns: Math.round(total - monthly * m),
      });
    }
  }
  return data;
}

function generateEMIData(principal: number, rate: number, months: number) {
  const monthlyRate = rate / 12 / 100;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
    (Math.pow(1 + monthlyRate, months) - 1);

  const data = [];
  let balance = principal;
  for (let m = 1; m <= months; m++) {
    const interest = balance * monthlyRate;
    const principalPaid = emi - interest;
    balance -= principalPaid;
    if (m % 3 === 0 || m === 1 || m === months) {
      data.push({
        month: m,
        label: m < 12 ? `${m}m` : `${Math.round(m / 12)}y`,
        balance: Math.max(0, Math.round(balance)),
        paid: Math.round(principal - Math.max(0, balance)),
      });
    }
  }
  return { emi: Math.round(emi), data };
}

export default function SimulatorPage() {
  const [active, setActive] = useState<ScenarioType>("savings");
  const [monthly, setMonthly] = useState(5000);
  const [rate, setRate] = useState(12);
  const [months, setMonths] = useState(36);
  const [principal, setPrincipal] = useState(100000);

  const savingsData = generateSavingsData(monthly, months, rate / 100);
  const emiResult = generateEMIData(principal, rate, months);

  const finalSavings = savingsData[savingsData.length - 1]?.value || 0;
  const totalInvested = savingsData[savingsData.length - 1]?.invested || 0;
  const totalReturns = savingsData[savingsData.length - 1]?.returns || 0;

  const activeConfig = scenarios.find((s) => s.id === active)!;

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-6 page-enter space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-white mb-1">Future Simulator</h1>
        <p className="text-sm text-white/40">Simulate financial decisions and see future outcomes</p>
      </motion.div>

      {/* Scenario tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {scenarios.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap"
              style={{
                background: active === s.id ? `${s.color}25` : "rgba(255,255,255,0.04)",
                border: `1px solid ${active === s.id ? s.color + "40" : "rgba(255,255,255,0.08)"}`,
                color: active === s.id ? s.color === "#7C3AED" ? "#A78BFA" : s.color === "#2563EB" ? "#60A5FA" : s.color === "#059669" ? "#34D399" : "#38BDF8" : "rgba(255,255,255,0.4)",
              }}
            >
              <Icon size={12} />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <motion.div
        key={active}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-4 space-y-4"
      >
        {active === "savings" && (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Monthly Savings</span>
                <span className="text-white font-medium">₹{monthly.toLocaleString()}</span>
              </div>
              <input
                type="range" min="500" max="50000" step="500"
                value={monthly} onChange={(e) => setMonthly(+e.target.value)}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Annual Return Rate</span>
                <span className="text-white font-medium">{rate}%</span>
              </div>
              <input
                type="range" min="4" max="20" step="0.5"
                value={rate} onChange={(e) => setRate(+e.target.value)}
                className="w-full accent-purple-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Duration</span>
                <span className="text-white font-medium">{months < 12 ? `${months}m` : `${(months / 12).toFixed(1)}y`}</span>
              </div>
              <input
                type="range" min="6" max="120" step="6"
                value={months} onChange={(e) => setMonths(+e.target.value)}
                className="w-full accent-purple-500"
              />
            </div>
          </>
        )}

        {active === "emi" && (
          <>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Loan Amount</span>
                <span className="text-white font-medium">₹{principal.toLocaleString()}</span>
              </div>
              <input
                type="range" min="10000" max="2000000" step="10000"
                value={principal} onChange={(e) => setPrincipal(+e.target.value)}
                className="w-full accent-emerald-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Annual Interest Rate</span>
                <span className="text-white font-medium">{rate}%</span>
              </div>
              <input
                type="range" min="6" max="24" step="0.5"
                value={rate} onChange={(e) => setRate(+e.target.value)}
                className="w-full accent-emerald-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-white/50">Loan Tenure</span>
                <span className="text-white font-medium">{months < 12 ? `${months}m` : `${(months / 12).toFixed(1)}y`}</span>
              </div>
              <input
                type="range" min="6" max="84" step="6"
                value={months} onChange={(e) => setMonths(+e.target.value)}
                className="w-full accent-emerald-500"
              />
            </div>
          </>
        )}

        {(active === "investment" || active === "career") && (
          <div className="text-center py-6 text-white/30 text-sm">
            Select Savings or EMI for interactive simulation
          </div>
        )}
      </motion.div>

      {/* Results */}
      {active === "savings" && (
        <>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Final Value", value: `₹${(finalSavings / 1000).toFixed(0)}K`, color: "#7C3AED" },
              { label: "Invested", value: `₹${(totalInvested / 1000).toFixed(0)}K`, color: "#6366F1" },
              { label: "Returns", value: `₹${(totalReturns / 1000).toFixed(0)}K`, color: "#A78BFA" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-3 text-center"
                style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                <p className="text-base font-bold text-white">{s.value}</p>
                <p className="text-[10px] text-white/40 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="glass rounded-2xl p-4">
            <h3 className="text-xs text-white/40 mb-3">Wealth Growth Projection</h3>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={savingsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} width={45} />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toLocaleString()}`, ""]}
                  contentStyle={{ background: "rgba(10,10,20,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }}
                />
                <Line type="monotone" dataKey="value" stroke="#7C3AED" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="invested" stroke="#6366F1" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {active === "emi" && (
        <>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Monthly EMI", value: `₹${emiResult.emi.toLocaleString()}`, color: "#059669" },
              { label: "Total Amount", value: `₹${(emiResult.emi * months / 1000).toFixed(0)}K`, color: "#10B981" },
              { label: "Total Interest", value: `₹${((emiResult.emi * months - principal) / 1000).toFixed(0)}K`, color: "#34D399" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-3 text-center"
                style={{ background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
                <p className="text-sm font-bold text-white">{s.value}</p>
                <p className="text-[10px] text-white/40 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="glass rounded-2xl p-4">
            <h3 className="text-xs text-white/40 mb-3">Loan Balance Over Time</h3>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={emiResult.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="label" tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 9 }} axisLine={false} tickLine={false} width={45} />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toLocaleString()}`, ""]}
                  contentStyle={{ background: "rgba(10,10,20,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }}
                />
                <Line type="monotone" dataKey="balance" stroke="#059669" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="paid" stroke="#34D399" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
