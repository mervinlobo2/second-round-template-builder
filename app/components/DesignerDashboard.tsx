"use client";

import { useState } from "react";
import { useApp, Template, VersionEntry } from "../store";
import StatusBadge from "./StatusBadge";

// ── helpers ──────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days  < 30)  return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

const ACTION_COLOR: Record<string, string> = {
  "Approved by":  "text-green-600",
  "Rejected by":  "text-red-500",
  "Edited by":    "text-blue-600",
  "Created by":   "text-gray-500",
};

// ── sub-component: version timeline ──────────────────────────────────────────

function VersionTimeline({ entries }: { entries: VersionEntry[] }) {
  return (
    <div className="animate-slide-down bg-slate-50 px-4 py-4 border-t border-slate-200">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 pl-7">
        Version History
      </p>
      <ol className="relative ml-7 border-l-2 border-slate-200 space-y-0">
        {entries.map((entry, i) => {
          const isLatest = i === 0;
          return (
            <li
              key={`${entry.version}-${i}`}
              className={`
                group relative pl-5 pb-4 last:pb-0
                transition-opacity duration-150
                ${isLatest ? "opacity-100" : "opacity-60 hover:opacity-100"}
              `}
            >
              {/* Timeline dot */}
              <span
                className={`
                  absolute -left-[9px] top-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center
                  ${isLatest
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white border-slate-300 group-hover:border-blue-400 transition-colors"}
                `}
              >
                {isLatest && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </span>

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  {/* Version badge + actor */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`
                        text-xs font-bold px-1.5 py-0.5 rounded
                        ${isLatest ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"}
                      `}
                    >
                      v{entry.version}
                    </span>
                    <span className={`text-xs font-medium ${ACTION_COLOR[entry.action] ?? "text-gray-500"}`}>
                      {entry.action}
                    </span>
                    <span className={`text-xs ${isLatest ? "text-gray-700 font-medium" : "text-gray-400"}`}>
                      {entry.actor}
                    </span>
                  </div>

                  {/* Note */}
                  <p className={`text-xs ${isLatest ? "text-gray-600" : "text-gray-400"}`}>
                    {entry.note}
                  </p>

                  {/* Timestamp */}
                  <p className="text-xs text-slate-400">{relativeTime(entry.timestamp)}</p>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
                  <button className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline transition-colors">
                    View
                  </button>
                  {!isLatest && (
                    <button className="text-xs text-slate-500 hover:text-slate-800 font-medium hover:underline transition-colors">
                      Restore
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ── sub-component: expandable table row ──────────────────────────────────────

function TemplateRow({ t, expanded, onToggle, navigate }: {
  t: Template;
  expanded: boolean;
  onToggle: () => void;
  navigate: (screen: "template-edit" | "template-builder", id?: string) => void;
}) {
  const { versionHistory } = useApp();
  const entries = versionHistory[t.id] ?? [];

  return (
    <>
      <tr className={`transition-colors ${expanded ? "bg-blue-50/40" : "hover:bg-gray-50"}`}>
        {/* Expand toggle */}
        <td className="pl-3 pr-1 py-3 w-8">
          <button
            onClick={onToggle}
            aria-label={expanded ? "Collapse versions" : "Expand versions"}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-200 transition-colors text-slate-400 hover:text-slate-700"
          >
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? "rotate-90" : "rotate-0"}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </td>

        <td className="px-3 py-3">
          <div>
            <p className="font-medium text-gray-900">{t.name}</p>
            <p className="text-xs text-gray-400">
              v{t.version} · {new Date(t.createdAt).toLocaleDateString()}
              {entries.length > 1 && (
                <span className="ml-1.5 text-blue-500 font-medium">{entries.length} versions</span>
              )}
            </p>
          </div>
        </td>
        <td className="px-3 py-3 text-gray-600 text-sm">{t.state}</td>
        <td className="px-3 py-3 text-gray-600 text-sm">{t.type}</td>
        <td className="px-3 py-3">
          <StatusBadge status={t.status} />
          {t.status === "Rejected" && t.rejectionComment && (
            <p className="text-xs text-red-600 mt-1 max-w-xs truncate" title={t.rejectionComment}>
              ↳ {t.rejectionComment}
            </p>
          )}
        </td>
        <td className="px-3 py-3">
          <div className="flex items-center gap-2">
            {(t.status === "Draft" || t.status === "Rejected") && (
              <button
                onClick={() => navigate("template-edit", t.id)}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Edit
              </button>
            )}
            {t.status === "Draft" && (
              <button
                onClick={() => navigate("template-edit", t.id)}
                className="text-xs text-green-600 hover:text-green-800 font-medium"
              >
                Submit
              </button>
            )}
            {t.status === "In Review" && (
              <span className="text-xs text-gray-400 italic">Pending review</span>
            )}
            {t.status === "Approved" && (
              <span className="text-xs text-green-600 font-medium">✓ Approved</span>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded timeline row */}
      {expanded && (
        <tr>
          <td colSpan={6} className="p-0">
            <VersionTimeline entries={entries} />
          </td>
        </tr>
      )}
    </>
  );
}

// ── main component ────────────────────────────────────────────────────────────

export default function DesignerDashboard() {
  const { templates, navigate, user } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const myTemplates = templates.filter((t) => t.createdBy === user?.name || true);
  const drafts   = myTemplates.filter((t) => t.status === "Draft");
  const rejected = myTemplates.filter((t) => t.status === "Rejected");
  const inReview = myTemplates.filter((t) => t.status === "In Review");

  const toggle = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Drafts",    count: drafts.length,   color: "text-gray-700",   bg: "bg-gray-50 border-gray-200"   },
          { label: "In Review", count: inReview.length, color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" },
          { label: "Rejected",  count: rejected.length, color: "text-red-700",    bg: "bg-red-50 border-red-200"     },
        ].map((s) => (
          <div key={s.label} className={`border rounded-xl p-4 ${s.bg}`}>
            <p className="text-2xl font-bold text-gray-900">{s.count}</p>
            <p className={`text-sm font-medium ${s.color}`}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Heading + CTA */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">My Templates</h3>
        <button
          onClick={() => navigate("template-builder")}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create New Template
        </button>
      </div>

      {/* Templates table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="w-8 pl-3" />
              <th className="text-left px-3 py-3 font-medium text-gray-600">Template Name</th>
              <th className="text-left px-3 py-3 font-medium text-gray-600">State</th>
              <th className="text-left px-3 py-3 font-medium text-gray-600">Type</th>
              <th className="text-left px-3 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-3 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {myTemplates.map((t) => (
              <TemplateRow
                key={t.id}
                t={t}
                expanded={expandedId === t.id}
                onToggle={() => toggle(t.id)}
                navigate={navigate as (screen: "template-edit" | "template-builder", id?: string) => void}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
