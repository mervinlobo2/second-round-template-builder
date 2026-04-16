"use client";

import { useState } from "react";
import { useApp, Role } from "../store";

const DEMO_USERS: { name: string; email: string; password: string; role: Role }[] = [
  { name: "Designer User",  email: "designer@dmcs.com",  password: "demo1234", role: "designer"  },
  { name: "Legal User",     email: "legal@dmcs.com",     password: "demo1234", role: "legal"     },
  { name: "Ops User",       email: "ops@dmcs.com",       password: "demo1234", role: "validator" },
];

const ROLE_LABELS: Record<Role, string> = {
  designer:  "Template Designer",
  legal:     "Legal",
  validator: "Operations Validator",
};

export default function LoginScreen() {
  const { login } = useApp();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    const match = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!match) {
      setError("Invalid email or password. Please try again.");
      return;
    }
    login({ name: match.name, email: match.email, role: match.role });
  };

  const fillDemo = (u: typeof DEMO_USERS[0]) => {
    setEmail(u.email);
    setPassword(u.password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-[#0a0a0a] rounded-xl px-8 py-4 mb-4 w-full">
            <img src="/second-round-logo.svg" alt="Second Round" className="h-11 w-auto" />
          </div>
          <p className="text-slate-400 text-sm mt-1">Debt Management Communication System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Sign in to your account</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="you@dmcs.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
            >
              Sign In
            </button>
          </form>

          {/* Demo quick-login */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3 text-center">Quick demo login</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.role}
                  onClick={() => fillDemo(u)}
                  className="text-xs px-2 py-2.5 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 border border-gray-200 rounded-lg transition-colors text-gray-600 text-center leading-tight"
                >
                  <span className="font-medium block">{ROLE_LABELS[u.role].split(" / ")[0]}</span>
                  <span className="text-gray-400 block mt-0.5">{u.email.split("@")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
