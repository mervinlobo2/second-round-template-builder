"use client";

import { useApp } from "../store";
import StatusBadge from "./StatusBadge";

export default function ValidatorDashboard() {
  const { templates, navigate } = useApp();
  const approved = templates.filter((t) => t.status === "Approved");

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-2xl font-bold text-gray-900">{approved.length}</p>
          <p className="text-sm font-medium text-green-700">Approved Templates</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
          <p className="text-sm font-medium text-blue-700">Total Templates</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">Approved Templates – Ready for Generation</h3>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {approved.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-sm">No approved templates available yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Template Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">State</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Approved By</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {approved.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-400">v{t.version}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{t.state}</td>
                  <td className="px-4 py-3 text-gray-600">{t.type}</td>
                  <td className="px-4 py-3 text-gray-600">{t.approvedBy ?? "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate("validation", t.id)}
                      className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
                    >
                      Validate & Generate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
