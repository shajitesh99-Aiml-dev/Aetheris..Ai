"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateId, type BeastMode } from "./utils";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  beast?: BeastMode;
  isStreaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  beast: BeastMode;
  createdAt: Date;
  updatedAt: Date;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: "financial" | "career" | "health" | "learning";
  progress: number;
  target: number;
  unit: string;
  deadline?: Date;
  createdAt: Date;
}

export interface UserMemory {
  skills: string[];
  interests: string[];
  goals: string[];
  monthlyIncome?: number;
  currentSavings?: number;
  existingEMIs?: number;
  monthlyExpenses?: number;
  education?: string;
  availableHours?: number;
  sleepHours?: number;
  exerciseFrequency?: string;
  stressLevel?: number;
  [key: string]: unknown;
}

export interface LifeScores {
  wealth: number;
  career: number;
  learning: number;
  humanCapital: number;
}

export interface AetherisStore {
  // UI State
  activePage: string;
  activeBeast: BeastMode;
  sidebarCollapsed: boolean;
  voiceActive: boolean;
  isTyping: boolean;

  // Data
  conversations: Conversation[];
  activeConversationId: string | null;
  goals: Goal[];
  memory: UserMemory;
  lifeScores: LifeScores;
  userName: string;

  // Actions
  setActivePage: (page: string) => void;
  setActiveBeast: (beast: BeastMode) => void;
  toggleSidebar: () => void;
  setVoiceActive: (active: boolean) => void;
  setIsTyping: (typing: boolean) => void;
  setUserName: (name: string) => void;

  // Conversation Actions
  createConversation: (beast: BeastMode, firstMessage?: string) => string;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Omit<Message, "id" | "timestamp">) => void;
  updateLastMessage: (conversationId: string, content: string, isStreaming: boolean) => void;
  getActiveConversation: () => Conversation | null;

  // Goal Actions
  addGoal: (goal: Omit<Goal, "id" | "createdAt">) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  deleteGoal: (id: string) => void;

  // Memory Actions
  updateMemory: (updates: Partial<UserMemory>) => void;

  // Score Actions
  updateLifeScores: (scores: Partial<LifeScores>) => void;
}

const mockConversations: Conversation[] = [
  {
    id: "1",
    title: "Analyze Feature Impact",
    beast: "cfo",
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    title: "Thinking Deep Search",
    beast: "opportunity",
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    title: "Compare Feature Ideas",
    beast: null,
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    title: "Prioritize Roadmap Items",
    beast: "doctor",
    messages: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "5",
    title: "Brainstorm Feature Concept",
    beast: "cfo",
    messages: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "6",
    title: "Generate MVP Scope",
    beast: "opportunity",
    messages: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "7",
    title: "Map Feature Dependencies",
    beast: null,
    messages: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "8",
    title: "Identify User Needs",
    beast: "doctor",
    messages: [],
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
  {
    id: "9",
    title: "Score Feature Requests",
    beast: "cfo",
    messages: [],
    createdAt: new Date(Date.now() - 7 * 86400000),
    updatedAt: new Date(Date.now() - 7 * 86400000),
  },
  {
    id: "10",
    title: "Refine Q4 Roadmap",
    beast: "opportunity",
    messages: [],
    createdAt: new Date(Date.now() - 7 * 86400000),
    updatedAt: new Date(Date.now() - 7 * 86400000),
  },
  {
    id: "11",
    title: "Prioritize Roadmap Items",
    beast: null,
    messages: [],
    createdAt: new Date(Date.now() - 7 * 86400000),
    updatedAt: new Date(Date.now() - 7 * 86400000),
  },
];

const mockGoals: Goal[] = [
  {
    id: "g1",
    title: "Buy a Bike",
    description: "Save enough for a Honda CB350",
    category: "financial",
    progress: 45000,
    target: 180000,
    unit: "₹",
    createdAt: new Date(),
  },
  {
    id: "g2",
    title: "Get an Internship",
    description: "Land a software engineering internship",
    category: "career",
    progress: 60,
    target: 100,
    unit: "%",
    createdAt: new Date(),
  },
  {
    id: "g3",
    title: "Improve Sleep",
    description: "Sleep 7-8 hours consistently",
    category: "health",
    progress: 5,
    target: 8,
    unit: "hrs/day",
    createdAt: new Date(),
  },
];

export const useAetherisStore = create<AetherisStore>()(
  persist(
    (set, get) => ({
      activePage: "home",
      activeBeast: null,
      sidebarCollapsed: false,
      voiceActive: false,
      isTyping: false,
      conversations: mockConversations,
      activeConversationId: null,
      goals: mockGoals,
      userName: "Alex",
      memory: {
        skills: [],
        interests: [],
        goals: [],
      },
      lifeScores: {
        wealth: 62,
        career: 74,
        learning: 81,
        humanCapital: 68,
      },

      setActivePage: (page) => set({ activePage: page }),
      setActiveBeast: (beast) => set({ activeBeast: beast }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setVoiceActive: (active) => set({ voiceActive: active }),
      setIsTyping: (typing) => set({ isTyping: typing }),
      setUserName: (name) => set({ userName: name }),

      createConversation: (beast, firstMessage) => {
        const id = generateId();
        const title = firstMessage
          ? firstMessage.slice(0, 40) + (firstMessage.length > 40 ? "..." : "")
          : "New Conversation";
        const conversation: Conversation = {
          id,
          title,
          beast,
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((s) => ({
          conversations: [conversation, ...s.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      setActiveConversation: (id) => set({ activeConversationId: id }),

      addMessage: (conversationId, message) => {
        const msg: Message = {
          ...message,
          id: generateId(),
          timestamp: new Date(),
        };
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, msg], updatedAt: new Date() }
              : c
          ),
        }));
      },

      updateLastMessage: (conversationId, content, isStreaming) => {
        set((s) => ({
          conversations: s.conversations.map((c) => {
            if (c.id !== conversationId) return c;
            const messages = [...c.messages];
            const last = messages[messages.length - 1];
            if (last && last.role === "assistant") {
              messages[messages.length - 1] = { ...last, content, isStreaming };
            }
            return { ...c, messages };
          }),
        }));
      },

      getActiveConversation: () => {
        const { conversations, activeConversationId } = get();
        return conversations.find((c) => c.id === activeConversationId) || null;
      },

      addGoal: (goal) => {
        const newGoal: Goal = { ...goal, id: generateId(), createdAt: new Date() };
        set((s) => ({ goals: [...s.goals, newGoal] }));
      },

      updateGoalProgress: (id, progress) => {
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, progress } : g)),
        }));
      },

      deleteGoal: (id) => {
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }));
      },

      updateMemory: (updates) => {
        set((s) => ({ memory: { ...s.memory, ...updates } }));
      },

      updateLifeScores: (scores) => {
        set((s) => ({ lifeScores: { ...s.lifeScores, ...scores } }));
      },
    }),
    {
      name: "aetheris-store",
      skipHydration: true,
      partialize: (state) => ({
        conversations: state.conversations,
        goals: state.goals,
        memory: state.memory,
        lifeScores: state.lifeScores,
        userName: state.userName,
      }),
    }
  )
);
