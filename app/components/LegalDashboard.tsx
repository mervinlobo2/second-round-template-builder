"use client";


import { useState } from "react";
import { useApp } from "../store";
import StatusBadge from "./StatusBadge";

const STATUS_PRIORITY = ["In Review", "Draft", "Approved", "Rejected"];

export default function LegalDashboard() {
  const { templates, navigate } = useApp();
  const [filterState, setFilterState] = useState("");
  const [filterType,  setFilterType]  = useState("");
  const [search,      setSearch]      = useState("");

  // Legal sees all templates — they pick one to open in the Compliance Editor
  const filtered = templates.filter((t) => {
    if (filterState && t.state !== filterState) return false;
    if (filterType  && t.type  !== filterType)  return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) =>
    STATUS_PRIORITY.indexOf(a.status) - STATUS_PRIORITY.indexOf(b.status)
  );

  const allStates = [...new Set(templates.map((t) => t.state))].sort();

  const stats = [
    { label: "Pending Compliance",  count: templates.filter((t) => t.status === "In Review").length,  color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" },
    { label: "Approved",            count: templates.filter((t) => t.status === "Approved").length,   color: "text-green-700",  bg: "bg-green-50 border-green-200"  },
    { label: "Needs Revision",      count: templates.filter((t) => t.status === "Rejected").length,   color: "text-red-700",    bg: "bg-red-50 border-red-200"      },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-900">Compliance Queue</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Select a skeleton template to open in the Compliance Editor and apply regulatory rules.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`border rounded-xl p-4 ${s.bg}`}>
            <p className="text-2xl font-bold text-gray-900">{s.count}</p>
            <p className={`text-sm font-medium ${s.color}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates…"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <select value={filterState} onChange={(e) => setFilterState(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">All States</option>
          {allStates.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">All Types</option>
          <option value="Letter">Letter</option>
          <option value="Email">Email</option>
        </select>
      </div>

      {/* Template cards */}
      <div className="grid grid-cols-1 gap-3">
        {sorted.length === 0 ? (
          <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-200">
            <p className="text-sm">No templates match your filters.</p>
          </div>
        ) : (
          sorted.map((t) => (
            <div key={t.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all p-4 flex items-center gap-4 group">
              {/* Icon */}
              <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                  <StatusBadge status={t.status} />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {t.state}{t.city ? ` · ${t.city}` : ""} · {t.type} · v{t.version} · Created by {t.createdBy}
                </p>
              </div>

              {/* CTA */}
              <button
                onClick={() => navigate("review", t.id)}
                className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 px-3 py-2 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Open in Compliance Editor
              </button>
              <button
                onClick={() => navigate("review", t.id)}
                className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 px-3 py-2 rounded-lg transition-colors flex-shrink-0 group-hover:hidden"
              >
                Open
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
