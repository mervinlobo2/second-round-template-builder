"use client";

import { TemplateStatus } from "../store";

const STATUS_STYLES: Record<TemplateStatus, string> = {
  Draft: "bg-gray-100 text-gray-600",
  "In Review": "bg-yellow-100 text-yellow-700",
  Approved: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

export default function StatusBadge({ status }: { status: TemplateStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
