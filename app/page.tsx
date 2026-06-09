"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import LoginPage from "@/components/auth/LoginPage";
import { useAetherisStore } from "@/lib/store";

export default function Home() {
  const { setUserName } = useAetherisStore();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    useAetherisStore.persist.rehydrate();
    try {
      const loggedIn = sessionStorage.getItem("aetheris-session");
      if (loggedIn === "1") setIsLoggedIn(true);
    } catch { /* ignore */ }
    setMounted(true);
  }, []);

  const handleLogin = (name: string) => {
    setUserName(name);
    try { sessionStorage.setItem("aetheris-session", "1"); } catch { /* ignore */ }
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    try { sessionStorage.removeItem("aetheris-session"); } catch { /* ignore */ }
    setIsLoggedIn(false);
  };

  if (!mounted) {
    return (
      <div style={{ position: "fixed", inset: 0, background: "rgb(4,4,10)" }} />
    );
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgb(4,4,10)" }}>
      <AnimatePresence mode="wait" initial={false}>
        {!isLoggedIn ? (
          <motion.div
            key="login"
            style={{ position: "absolute", inset: 0 }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <LoginPage onLogin={handleLogin} />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            style={{ position: "absolute", inset: 0 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <AppShell onLogout={handleLogout} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
