"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, MicOff, Calendar, Focus, Mail, MessageCircle,
  Share2, Shuffle, ArrowUp, Paperclip, Link2, X, File, Image,
} from "lucide-react";
import AetherisOrb from "@/components/ui/AetherisOrb";
import ConnectorModal from "@/components/ui/ConnectorModal";
import { useAetherisStore } from "@/lib/store";
import { getGreeting, getBeastName, cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

const quickActions = [
  { label: "Plan My Week", icon: Calendar },
  { label: "Get Focused", icon: Focus },
  { label: "Summarize My Inbox", icon: Mail },
  { label: "Summarize My Slack", icon: MessageCircle },
  { label: "Send Update", icon: Share2 },
  { label: "Surprise Me", icon: Shuffle },
];

// ─── Speech recognition types ──────────────────────────────
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    abort(): void;
    onresult: ((e: SpeechRecognitionEvent) => void) | null;
    onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
    onstart: (() => void) | null;
  }
  interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
  }
  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }
  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }
  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }
  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
  }
}

interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
  content?: string;
}

export default function HomePage() {
  const {
    userName, activeBeast, setActiveBeast,
    activeConversationId, setActiveConversation,
    createConversation, addMessage, updateLastMessage,
    getActiveConversation, isTyping, setIsTyping,
    memory, voiceActive, setVoiceActive,
  } = useAetherisStore();

  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [activeConnector, setActiveConnector] = useState("groq");
  const [showConnector, setShowConnector] = useState(false);
  const [showApiKeyPrompt, setShowApiKeyPrompt] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [isListeningLocal, setIsListeningLocal] = useState(false);
  // Voice auto-submit: accumulate final transcript and submit after silence
  const voiceTranscriptRef = useRef("");
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const activeConversation = getActiveConversation();
  const messages = activeConversation?.messages || [];
  const isConversationView = messages.length > 0;

  useEffect(() => {
    const saved = localStorage.getItem("aetheris-api-key");
    if (saved) setApiKey(saved);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ─── Speech Recognition with auto-submit ────────────────
  // sendMessage is defined below — we use a ref so we can call it from inside recognition callbacks
  const sendMessageRef = useRef<((text: string) => Promise<void>) | undefined>(undefined);

  const startListening = useCallback(() => {
    const SpeechRecog =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecog) {
      setMicError("Speech recognition not supported in this browser. Use Chrome.");
      setTimeout(() => setMicError(null), 4000);
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    voiceTranscriptRef.current = "";

    const recognition = new SpeechRecog();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListeningLocal(true);
      setVoiceActive(true);
      setMicError(null);
      voiceTranscriptRef.current = "";
    };

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      // Clear any pending silence timer
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalTranscript += e.results[i][0].transcript;
        } else {
          interimTranscript += e.results[i][0].transcript;
        }
      }

      // Accumulate final transcript
      if (finalTranscript) {
        voiceTranscriptRef.current = finalTranscript;
      }

      // Update display: show final + interim
      const display = (voiceTranscriptRef.current + " " + interimTranscript).trim();
      setInput(display);

      // Auto-submit after 1.8s of silence once we have some final text
      if (voiceTranscriptRef.current.trim()) {
        silenceTimerRef.current = setTimeout(() => {
          const textToSend = voiceTranscriptRef.current.trim();
          if (textToSend && sendMessageRef.current) {
            // Stop listening first
            if (recognitionRef.current) {
              recognitionRef.current.stop();
              recognitionRef.current = null;
            }
            setIsListeningLocal(false);
            setVoiceActive(false);
            setInput("");
            voiceTranscriptRef.current = "";
            // Submit
            sendMessageRef.current(textToSend);
          }
        }, 1800);
      }
    };

    recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      const msg =
        e.error === "not-allowed"
          ? "Microphone access denied. Allow mic permission in browser."
          : e.error === "no-speech"
          ? "No speech detected. Try again."
          : e.error === "aborted"
          ? null  // ignore aborted
          : `Mic error: ${e.error}`;
      if (msg) {
        setMicError(msg);
        setTimeout(() => setMicError(null), 4000);
      }
      stopListening();
    };

    recognition.onend = () => {
      setIsListeningLocal(false);
      setVoiceActive(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setMicError("Could not start microphone. Try again.");
      setTimeout(() => setMicError(null), 3000);
    }
  }, [setVoiceActive]);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListeningLocal(false);
    setVoiceActive(false);
    voiceTranscriptRef.current = "";
    setInput((prev) => prev.replace(/\s*\[interim:.*?\]/g, "").trim());
  }, [setVoiceActive]);

  const toggleMic = () => {
    if (isListeningLocal) stopListening();
    else startListening();
  };

  // ─── File Upload ──────────────────────────────────────────
  const processFile = async (file: File): Promise<UploadedFile> => {
    const id = Math.random().toString(36).slice(2);
    const isImage = file.type.startsWith("image/");
    const isText = file.type.startsWith("text/") || file.name.endsWith(".md") || file.name.endsWith(".txt");

    let content: string | undefined;
    let url: string | undefined;

    if (isImage) {
      url = URL.createObjectURL(file);
    } else if (isText || file.size < 50000) {
      content = await file.text().catch(() => `[Could not read: ${file.name}]`);
    }

    return { id, name: file.name, type: file.type, size: file.size, url, content };
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files) return;
    const processed = await Promise.all(Array.from(files).map(processFile));
    setUploadedFiles((prev) => [...prev, ...processed]);
    // Auto-append file names to input context
    const fileContext = processed
      .map((f) => (f.content ? `\n\n[File: ${f.name}]\n${f.content.slice(0, 2000)}` : `\n\n[Attached: ${f.name}]`))
      .join("");
    if (fileContext) {
      setInput((prev) => prev + fileContext);
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.url) URL.revokeObjectURL(file.url);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  // ─── Send message ─────────────────────────────────────────
  const sendMessage = useCallback(
    async (text: string) => {
      // Clean interim tags
      const cleanText = text.replace(/\s*\[interim:.*?\]/g, "").trim();
      if (!cleanText) return;
      const key = apiKey || localStorage.getItem("aetheris-api-key") || "";
      if (!key) { setShowApiKeyPrompt(true); return; }

      let convId = activeConversationId;
      if (!convId) convId = createConversation(activeBeast, cleanText);

      addMessage(convId, { role: "user", content: cleanText, beast: activeBeast });
      setInput("");
      setUploadedFiles([]);
      setIsTyping(true);

      addMessage(convId, { role: "assistant", content: "", beast: activeBeast, isStreaming: true });

      try {
        const history = messages.map((m) => ({ role: m.role, content: m.content }));
        const connectorKey = activeConnector !== "groq"
          ? localStorage.getItem(`aetheris-key-${activeConnector}`) || key
          : key;

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: cleanText,
            beast: activeBeast,
            history,
            memory,
            apiKey: connectorKey,
          }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({ error: "Unknown error" }));
          updateLastMessage(convId!, `Error: ${err.error}`, false);
          setIsTyping(false);
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) return;

        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === "data: [DONE]") continue;
            if (!trimmed.startsWith("data: ")) continue;
            try {
              const json = JSON.parse(trimmed.slice(6));
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) {
                fullContent += delta;
                updateLastMessage(convId!, fullContent, true);
              }
            } catch { /* skip */ }
          }
        }
        updateLastMessage(convId!, fullContent, false);
      } catch {
        updateLastMessage(convId!, "Connection error. Check your API key.", false);
      } finally {
        setIsTyping(false);
      }
    },
    [apiKey, activeConnector, activeConversationId, activeBeast, messages, memory, createConversation, addMessage, updateLastMessage, setIsTyping]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  // Keep sendMessageRef in sync so voice callbacks can always call the latest version
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  const handleConnectorSelect = (id: string, key: string) => {
    setActiveConnector(id);
    if (id === "groq") setApiKey(key);
  };

  // Display input — clean of any internal tags
  const displayInput = input.replace(/\[interim:.*?\]/g, "").trim();

  const connectorConfig: Record<string, { color: string; label: string }> = {
    groq: { color: "#F97316", label: "Groq" },
    gemini: { color: "#4285F4", label: "Gemini" },
    openai: { color: "#10A37F", label: "GPT-4o" },
    claude: { color: "#CC785C", label: "Claude" },
    mistral: { color: "#7B68EE", label: "Mistral" },
    perplexity: { color: "#20B2AA", label: "Perplexity" },
  };
  const activeConn = connectorConfig[activeConnector] || connectorConfig.groq;

  return (
    <div
      className="flex flex-col h-full relative"
      style={{ zIndex: 1 }}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* Drop overlay */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center rounded-2xl"
            style={{
              background: "rgba(124,58,237,0.08)",
              border: "2px dashed rgba(124,58,237,0.5)",
              backdropFilter: "blur(4px)",
            }}
          >
            <div className="text-center">
              <Paperclip size={32} className="text-purple-400 mx-auto mb-2" />
              <p className="text-sm text-purple-300">Drop files here</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connector modal */}
      <ConnectorModal
        isOpen={showConnector}
        onClose={() => setShowConnector(false)}
        activeConnector={activeConnector}
        onSelectConnector={handleConnectorSelect}
      />

      {/* API Key Modal */}
      <AnimatePresence>
        {showApiKeyPrompt && (
          <ApiKeyModal onSave={(k) => { localStorage.setItem("aetheris-api-key", k); setApiKey(k); setShowApiKeyPrompt(false); }} onClose={() => setShowApiKeyPrompt(false)} />
        )}
      </AnimatePresence>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.txt,.md,.csv,.json,.js,.ts,.py,.html,.css"
        className="hidden"
        onChange={(e) => handleFileSelect(e.target.files)}
      />

      {/* Main content */}
      {!isConversationView ? (
        <div className="flex-1 flex flex-col items-center justify-center px-8 pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center gap-6"
          >
            {/* 3D Orb with glass ring */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
              style={{ perspective: 600 }}
            >
              {/* Glass ring around orb */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  width: 100, height: 100,
                  left: -10, top: -10,
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "50%",
                  transform: "rotateX(65deg)",
                  animation: "orbRing 8s linear infinite",
                  boxShadow: "0 0 20px rgba(124,58,237,0.15)",
                }}
              />
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  width: 116, height: 116,
                  left: -18, top: -18,
                  border: "1px solid rgba(255,255,255,0.04)",
                  borderRadius: "50%",
                  transform: "rotateX(65deg) rotate(45deg)",
                  animation: "orbRing 12s linear infinite reverse",
                }}
              />
              <AetherisOrb beast={activeBeast} isActive isListening={isListeningLocal} size={80} />
            </motion.div>

            {/* Greeting */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <h2 className="text-2xl font-light text-white/80 mb-0.5">
                {getGreeting()}{" "}
                <span className="font-semibold text-white">{userName},</span>
              </h2>
              <p className="text-sm text-white/40">How can I help you today?</p>
            </motion.div>

            {/* Beast pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="flex gap-2"
            >
              {(["cfo", "opportunity", "doctor"] as const).map((b) => (
                <button
                  key={b}
                  onClick={() => setActiveBeast(activeBeast === b ? null : b)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border",
                    activeBeast === b
                      ? b === "cfo"
                        ? "bg-purple-600/25 border-purple-500/40 text-purple-300 shadow-[0_0_16px_rgba(124,58,237,0.25)]"
                        : b === "opportunity"
                        ? "bg-blue-600/25 border-blue-500/40 text-blue-300 shadow-[0_0_16px_rgba(37,99,235,0.25)]"
                        : "bg-emerald-600/25 border-emerald-500/40 text-emerald-300 shadow-[0_0_16px_rgba(5,150,105,0.25)]"
                      : "bg-white/4 border-white/10 text-white/45 hover:bg-white/7 hover:text-white/70"
                  )}
                  style={{
                    backdropFilter: "blur(8px)",
                    boxShadow: activeBeast === b ? undefined : "inset 0 1px 0 rgba(255,255,255,0.07)",
                  }}
                >
                  {b === "cfo" ? "💜 CFO" : b === "opportunity" ? "💙 Opportunity" : "💚 Doctor"}
                </button>
              ))}
            </motion.div>

            {/* Quick action pills */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap justify-center gap-2 max-w-xl"
            >
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button key={action.label} onClick={() => sendMessage(action.label)} className="action-pill">
                    <Icon size={11} />
                    {action.label}
                  </button>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      ) : (
        // Conversation view
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "assistant" && (
                  <div className="flex-shrink-0 mt-0.5">
                    <AetherisOrb beast={msg.beast || activeBeast} size={26} isThinking={msg.isStreaming} />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    msg.role === "user" ? "message-user text-white/90" : "message-ai text-white/85"
                  )}
                >
                  {msg.role === "assistant" && (
                    <p
                      className="text-[10px] font-semibold mb-1.5 uppercase tracking-widest"
                      style={{
                        color: msg.beast === "cfo" ? "#C4B5FD" : msg.beast === "opportunity" ? "#93C5FD" : msg.beast === "doctor" ? "#6EE7B7" : "#A5B4FC",
                      }}
                    >
                      {getBeastName(msg.beast || null)}
                    </p>
                  )}
                  {msg.isStreaming && msg.content === "" ? (
                    <div className="flex gap-1 items-center h-5">
                      <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                    </div>
                  ) : msg.role === "assistant" ? (
                    <div className="prose-invert text-sm">{msg.content && <ReactMarkdown>{msg.content}</ReactMarkdown>}</div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input area */}
      <div className="px-5 pb-4 pt-1">
        {/* Mic error toast */}
        <AnimatePresence>
          {micError && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-[11px] text-red-400 text-center mb-2 px-3 py-1.5 rounded-lg mx-auto w-fit"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              {micError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Uploaded files preview */}
        <AnimatePresence>
          {uploadedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-2 flex-wrap mb-2 max-w-2xl mx-auto overflow-hidden"
            >
              {uploadedFiles.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] text-white/70 relative group"
                  style={{
                    background: "rgba(124,58,237,0.12)",
                    border: "1px solid rgba(124,58,237,0.25)",
                  }}
                >
                  {f.url ? <Image size={12} className="text-purple-400" /> : <File size={12} className="text-purple-400" />}
                  <span className="max-w-[100px] truncate">{f.name}</span>
                  <button
                    onClick={() => removeFile(f.id)}
                    className="ml-0.5 text-white/30 hover:text-white/70 transition-colors"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main input box */}
        <div className={cn("ai-input flex flex-col gap-2 p-3 max-w-2xl mx-auto", isDragging && "drop-zone-active")}>
          <textarea
            ref={inputRef}
            value={displayInput}
            onChange={(e) => {
              // Only update if not from voice interim
              const interimMatch = input.match(/\[interim:(.*?)\]/);
              if (interimMatch) {
                setInput(e.target.value.replace(interimMatch[1], "") + `[interim:${interimMatch[1]}]`);
              } else {
                setInput(e.target.value);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isListeningLocal
                ? "Listening… speak now"
                : activeBeast
                ? `Ask ${getBeastName(activeBeast)}...`
                : "Ask Aetheris anything..."
            }
            rows={1}
            className="w-full bg-transparent text-white/90 text-sm placeholder-white/28 resize-none outline-none leading-relaxed"
            style={{
              maxHeight: 120,
              overflowY: "auto",
              color: isListeningLocal ? "rgba(255,255,255,0.95)" : undefined,
            }}
          />

          <div className="flex items-center justify-between">
            {/* Left actions */}
            <div className="flex items-center gap-0.5">
              {/* File upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="nav-icon"
                title="Attach file"
              >
                <Paperclip size={13} />
              </button>

              {/* Connector */}
              <button
                onClick={() => setShowConnector(true)}
                className="nav-icon relative"
                title="AI Connectors"
              >
                <Link2 size={13} />
                {/* Active indicator dot */}
                <span
                  className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                  style={{ background: activeConn.color }}
                />
              </button>

              {/* Active connector badge */}
              <button
                onClick={() => setShowConnector(true)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] transition-all hover:opacity-80"
                style={{
                  background: `${activeConn.color}12`,
                  border: `1px solid ${activeConn.color}25`,
                  color: activeConn.color,
                }}
              >
                {activeConn.label}
              </button>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1.5">
              {!apiKey && (
                <button
                  onClick={() => setShowApiKeyPrompt(true)}
                  className="text-[10px] px-2 py-1 rounded-full transition-colors"
                  style={{
                    background: "rgba(234,179,8,0.08)",
                    border: "1px solid rgba(234,179,8,0.2)",
                    color: "rgba(253,224,71,0.8)",
                  }}
                >
                  Set API Key
                </button>
              )}

              {/* Microphone */}
              <button
                onClick={toggleMic}
                className={cn("nav-icon", isListeningLocal && "voice-active")}
                title={isListeningLocal ? "Stop (or wait for auto-send)" : "Start voice input — auto-sends after silence"}
              >
                {isListeningLocal ? <MicOff size={14} /> : <Mic size={14} />}
              </button>

              {/* Send */}
              <button
                onClick={() => sendMessage(input)}
                disabled={!displayInput.trim() || isTyping}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200"
                style={{
                  background: displayInput.trim() && !isTyping
                    ? "rgba(255,255,255,0.92)"
                    : "rgba(255,255,255,0.08)",
                  color: displayInput.trim() && !isTyping ? "#000" : "rgba(255,255,255,0.25)",
                  boxShadow: displayInput.trim() && !isTyping
                    ? "0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)"
                    : "none",
                  cursor: displayInput.trim() && !isTyping ? "pointer" : "not-allowed",
                }}
              >
                <ArrowUp size={14} />
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[10px] text-white/15 mt-1.5">
          {isListeningLocal
            ? "🎙 Listening — will auto-send after you stop speaking"
            : "Aetheris · AI Board of Directors For Your Life"}
        </p>
      </div>
    </div>
  );
}

// API Key Modal
function ApiKeyModal({ onSave, onClose }: { onSave: (key: string) => void; onClose: () => void }) {
  const [key, setKey] = useState("");
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(10px)" }}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }}
        className="rounded-3xl p-6 w-full max-w-sm mx-4 relative overflow-hidden"
        style={{
          background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
          border: "1px solid rgba(255,255,255,0.14)",
          backdropFilter: "blur(48px)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), 0 30px 80px rgba(0,0,0,0.6)",
        }}
      >
        <div className="absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)" }} />
        <h3 className="text-white font-semibold text-base mb-1">Enter Groq API Key</h3>
        <p className="text-white/45 text-xs mb-4">
          Free key at{" "}
          <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">
            console.groq.com
          </a>
        </p>
        <input
          type="password" value={key} onChange={(e) => setKey(e.target.value)}
          placeholder="gsk_..."
          className="w-full px-3 py-2.5 text-sm text-white placeholder-white/30 outline-none rounded-xl mb-3 transition-all"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)" }}
          onKeyDown={(e) => e.key === "Enter" && key && onSave(key)}
          autoFocus
        />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 rounded-xl text-sm text-white/45 hover:text-white/70 border border-white/10 hover:border-white/20 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => key && onSave(key)}
            disabled={!key}
            className="flex-1 py-2 rounded-xl text-sm font-medium text-white transition-colors disabled:opacity-40 relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)", boxShadow: "0 0 20px rgba(124,58,237,0.3)" }}
          >
            <span className="relative">Save Key</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
