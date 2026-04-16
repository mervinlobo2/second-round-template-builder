"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export type Role = "designer" | "legal" | "validator";

export type TemplateStatus = "Draft" | "In Review" | "Approved" | "Rejected";

export interface VersionEntry {
  version: number;
  actor: string;
  action: string;
  timestamp: string; // ISO string
  note: string;
}

export interface Template {
  id: string;
  name: string;
  state: string;
  city?: string;
  type: "Letter" | "Email";
  status: TemplateStatus;
  header: string;
  body: string;
  footer: string;
  rejectionComment?: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  approvedAt?: string;
  version: number;
}

export interface User {
  name: string;
  email: string;
  role: Role;
}

export type Screen =
  | "login"
  | "dashboard"
  | "template-builder"
  | "template-edit"
  | "review"
  | "validation"
  | "output";

interface AppState {
  user: User | null;
  screen: Screen;
  templates: Template[];
  selectedTemplateId: string | null;
  generatedLetter: string | null;
  versionHistory: Record<string, VersionEntry[]>;
  login: (user: User) => void;
  logout: () => void;
  navigate: (screen: Screen, templateId?: string) => void;
  addTemplate: (t: Template) => void;
  updateTemplate: (id: string, updates: Partial<Template>) => void;
  setGeneratedLetter: (letter: string) => void;
}

const defaultTemplates: Template[] = [
  {
    id: "t1",
    name: "Payment Reminder – California",
    state: "California",
    city: "Los Angeles",
    type: "Letter",
    status: "In Review",
    header: "IMPORTANT NOTICE – PAYMENT REMINDER",
    body: `Dear {{Customer Name}},\n\nThis is a formal reminder that your account has an outstanding balance of {{Amount}} which was due on {{Due Date}}.\n\nPlease make payment immediately to avoid further action. If you have already made this payment, please disregard this notice.\n\nFailure to respond may result in additional fees and credit reporting.\n\nSincerely,\nDebt Management Services`,
    footer: "This communication is from a debt collector. This is an attempt to collect a debt.",
    createdBy: "Designer User",
    createdAt: "2026-04-01T10:00:00Z",
    version: 2,
  },
  {
    id: "t2",
    name: "Final Notice – New York",
    state: "New York",
    city: "New York City",
    type: "Letter",
    status: "Approved",
    header: "FINAL NOTICE – IMMEDIATE ACTION REQUIRED",
    body: `Dear {{Customer Name}},\n\nDespite previous communications, your account remains past due in the amount of {{Amount}}. This is your final notice before we proceed with legal action.\n\nPayment was due on {{Due Date}}. Please contact us immediately at 1-800-555-0100 to resolve this matter.\n\nSincerely,\nDebt Management Services`,
    footer: "This communication is from a debt collector. This is an attempt to collect a debt.",
    createdBy: "Designer User",
    approvedBy: "Approver User",
    createdAt: "2026-03-15T09:00:00Z",
    approvedAt: "2026-03-20T14:30:00Z",
    version: 1,
  },
  {
    id: "t3",
    name: "Settlement Offer – Texas",
    state: "Texas",
    type: "Email",
    status: "Draft",
    header: "Special Settlement Offer",
    body: `Dear {{Customer Name}},\n\nWe are pleased to offer you a settlement opportunity on your outstanding balance of {{Amount}}.\n\nThis offer expires on {{Due Date}}. Please call us to discuss your options.\n\nSincerely,\nDebt Management Services`,
    footer: "This is an attempt to collect a debt.",
    createdBy: "Designer User",
    createdAt: "2026-04-10T11:00:00Z",
    version: 1,
  },
  {
    id: "t4",
    name: "Account Past Due – Florida",
    state: "Florida",
    type: "Letter",
    status: "Rejected",
    header: "ACCOUNT PAST DUE NOTICE",
    body: `Dear {{Customer Name}},\n\nYour account is past due in the amount of {{Amount}}. Payment was due on {{Due Date}}.\n\nPlease remit payment at your earliest convenience.\n\nSincerely,\nDebt Management Services`,
    footer: "This communication is from a debt collector.",
    createdBy: "Designer User",
    createdAt: "2026-04-05T08:00:00Z",
    rejectionComment: "Missing required FDCPA disclosure language for Florida. Please add the mini-Miranda warning and the 30-day validation notice.",
    version: 1,
  },
];

const AppContext = createContext<AppState | null>(null);

const defaultVersionHistory: Record<string, VersionEntry[]> = {
  t1: [
    { version: 2, actor: "Designer User", action: "Edited by", timestamp: "2026-04-10T08:00:00Z", note: "Updated body language per legal feedback" },
    { version: 1, actor: "Designer User", action: "Created by", timestamp: "2026-04-01T10:00:00Z", note: "Initial draft submitted for review" },
  ],
  t2: [
    { version: 1, actor: "Approver User", action: "Approved by", timestamp: "2026-03-20T14:30:00Z", note: "Approved after compliance review" },
  ],
  t3: [
    { version: 1, actor: "Designer User", action: "Created by", timestamp: "2026-04-10T11:00:00Z", note: "Initial draft saved" },
  ],
  t4: [
    { version: 1, actor: "Approver User", action: "Rejected by", timestamp: "2026-04-07T09:15:00Z", note: "Missing FDCPA disclosure for Florida" },
    { version: 1, actor: "Designer User", action: "Created by", timestamp: "2026-04-05T08:00:00Z", note: "Initial draft submitted" },
  ],
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [screen, setScreen] = useState<Screen>("login");
  const [templates, setTemplates] = useState<Template[]>(defaultTemplates);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [generatedLetter, setGeneratedLetterState] = useState<string | null>(null);
  const [versionHistory, setVersionHistory] = useState<Record<string, VersionEntry[]>>(defaultVersionHistory);

  const login = (u: User) => {
    setUser(u);
    setScreen("dashboard");
  };

  const logout = () => {
    setUser(null);
    setScreen("login");
    setSelectedTemplateId(null);
  };

  const navigate = (s: Screen, templateId?: string) => {
    if (templateId !== undefined) setSelectedTemplateId(templateId);
    setScreen(s);
  };

  const addTemplate = (t: Template) => {
    setTemplates((prev) => [t, ...prev]);
    setVersionHistory((prev) => ({
      ...prev,
      [t.id]: [{ version: 1, actor: t.createdBy, action: "Created by", timestamp: t.createdAt, note: "Initial draft" }],
    }));
  };

  const updateTemplate = (id: string, updates: Partial<Template>) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const setGeneratedLetter = (letter: string) => {
    setGeneratedLetterState(letter);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        screen,
        templates,
        selectedTemplateId,
        generatedLetter,
        versionHistory,
        login,
        logout,
        navigate,
        addTemplate,
        updateTemplate,
        setGeneratedLetter,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
