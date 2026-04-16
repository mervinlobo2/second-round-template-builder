"use client";

// ─── Shared canvas primitives used by both TemplateBuilder and ReviewScreen ───

import { useState, useRef } from "react";

export type BlockType =
  | "header" | "text" | "divider" | "footer"
  | "table" | "button" | "disclosure" | "address";

export interface CanvasBlock {
  id: string;
  type: BlockType;
  content: string;
  locked?: boolean;
  /** reviewer-only: linked comment id */
  commentRef?: string;
  /** reviewer-only: conditional rule label */
  rule?: string;
}

// ─── Block library ────────────────────────────────────────────────────────────

export const BLOCK_LIBRARY: {
  type: BlockType; label: string; icon: string; defaultContent: string; reviewerOnly?: boolean;
}[] = [
  { type: "header",      label: "Header",           icon: "H",  defaultContent: "NOTICE HEADING" },
  { type: "text",        label: "Text Block",        icon: "¶",  defaultContent: "Dear {{customer_name}},\n\nYour account has an outstanding balance of {{account_balance}} due on {{due_date}}.\n\nPlease contact us to resolve this matter." },
  { type: "divider",     label: "Divider",           icon: "—",  defaultContent: "" },
  { type: "table",       label: "Table",             icon: "⊞",  defaultContent: "Account Number | Balance | Due Date\n--- | --- | ---\n{{account_no}} | {{account_balance}} | {{due_date}}" },
  { type: "button",      label: "Link / Button",     icon: "↗",  defaultContent: "Pay Now → https://pay.example.com" },
  { type: "footer",      label: "Footer",            icon: "©",  defaultContent: "This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose." },
  { type: "disclosure",  label: "Disclosure Block",  icon: "§",  defaultContent: "REQUIRED DISCLOSURE: Unless you notify this office within 30 days after receiving this notice that you dispute the validity of this debt, this office will assume this debt is valid.", reviewerOnly: true },
  { type: "address",     label: "Address Block",     icon: "📍", defaultContent: "{{customer_name}}\n{{address_line1}}\n{{city}}, {{state}} {{zip}}", reviewerOnly: true },
];

export const PLACEHOLDERS = [
  "{{customer_name}}", "{{account_balance}}", "{{due_date}}",
  "{{account_no}}", "{{address_line1}}", "{{city}}", "{{state}}", "{{zip}}",
];

// ─── Block background styles ──────────────────────────────────────────────────

export const BLOCK_BG: Record<BlockType, string> = {
  header:     "bg-slate-50 border-slate-300",
  text:       "bg-white border-gray-200",
  divider:    "bg-transparent border-transparent",
  table:      "bg-white border-gray-200",
  button:     "bg-blue-50 border-blue-200",
  footer:     "bg-amber-50 border-amber-200",
  disclosure: "bg-purple-50 border-purple-300",
  address:    "bg-teal-50 border-teal-200",
};

// ─── DropZone ─────────────────────────────────────────────────────────────────

export function DropZone({ index, dragOverIndex, setDragOverIndex, onDrop }: {
  index: number;
  dragOverIndex: number | null;
  setDragOverIndex: (i: number | null) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
}) {
  const active = dragOverIndex === index;
  return (
    <div
      className={`rounded-full transition-all duration-150 mx-2 ${active ? "h-8 bg-blue-100 border-2 border-dashed border-blue-400" : "h-2"}`}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragOverIndex(index); }}
      onDragLeave={() => setDragOverIndex(null)}
      onDrop={(e) => onDrop(e, index)}
    />
  );
}

// ─── PreviewModal ─────────────────────────────────────────────────────────────

import DebtCollectionLetter, { SAMPLE_LETTER_DATA, LetterData } from "./DebtCollectionLetter";

/** Build LetterData from flat CanvasBlock[] for preview purposes */
function blocksToLetterData(name: string, blocks: CanvasBlock[]): LetterData {
  const headerBlock     = blocks.find((b) => b.type === "header");
  const footerBlock     = blocks.find((b) => b.type === "footer");
  const bodyBlocks      = blocks.filter((b) => b.type !== "header" && b.type !== "footer" && b.type !== "divider");
  const additionalBody  = bodyBlocks.map((b) => b.content).join("\n\n");
  return {
    ...SAMPLE_LETTER_DATA,
    header:         headerBlock?.content,
    additionalBody: additionalBody || undefined,
    footer:         footerBlock?.content ?? SAMPLE_LETTER_DATA.footer,
    letterDate:     new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
  };
}

export function PreviewModal({ name, blocks, onClose }: {
  name: string; blocks: CanvasBlock[]; onClose: () => void;
}) {
  const letterData = blocksToLetterData(name, blocks);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-slide-down">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Preview — CFPB Format</h2>
            <p className="text-xs text-gray-400">{name || "Untitled Template"}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 bg-gray-100">
          {/* Letter paper */}
          <div className="bg-white shadow-md mx-auto max-w-2xl p-10 border border-gray-200">
            <DebtCollectionLetter data={letterData} compact={false} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CanvasBlockCard ──────────────────────────────────────────────────────────

export function CanvasBlockCard({
  block, index, total,
  onEdit, onDelete, onMove, onInsertPlaceholder,
  highlightCommentRef,
  onSelectBlock,
  isSelected,
}: {
  block: CanvasBlock; index: number; total: number;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onMove: (from: number, to: number) => void;
  onInsertPlaceholder: (id: string, ph: string) => void;
  highlightCommentRef?: string | null;
  onSelectBlock?: (id: string | null) => void;
  isSelected?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [hovered, setHovered] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const startEdit = () => {
    if (block.type === "divider" || block.locked) return;
    setEditing(true);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const isHighlighted = highlightCommentRef && block.commentRef === highlightCommentRef;

  return (
    <div
      className={`group relative rounded-xl border-2 transition-all duration-150
        ${BLOCK_BG[block.type]}
        ${hovered && !editing ? "shadow-md" : "shadow-sm"}
        ${editing ? "ring-2 ring-blue-400 shadow-lg" : ""}
        ${isSelected ? "ring-2 ring-violet-400" : ""}
        ${isHighlighted ? "ring-2 ring-yellow-400 bg-yellow-50" : ""}
      `}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelectBlock?.(isSelected ? null : block.id)}
    >
      {/* Rule badge */}
      {block.rule && (
        <div className="absolute -top-2.5 left-3 flex items-center gap-1 bg-violet-100 border border-violet-300 text-violet-700 text-xs font-medium px-2 py-0.5 rounded-full">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          {block.rule}
        </div>
      )}

      {/* Comment link badge */}
      {block.commentRef && (
        <div className="absolute -top-2.5 right-16 bg-yellow-100 border border-yellow-300 text-yellow-700 text-xs font-medium px-2 py-0.5 rounded-full">
          💬 linked
        </div>
      )}

      {/* Hover controls */}
      <div className={`absolute -top-3 right-2 flex items-center gap-1 transition-opacity z-10 ${hovered || editing ? "opacity-100" : "opacity-0"}`}>
        {(block.type === "text" || block.type === "header" || block.type === "disclosure") && (
          <div className="flex items-center gap-0.5 bg-white border border-gray-200 rounded-full px-1.5 py-0.5 shadow-sm">
            {PLACEHOLDERS.slice(0, 4).map((ph) => (
              <button key={ph} onClick={(e) => { e.stopPropagation(); onInsertPlaceholder(block.id, ph); }}
                className="text-xs text-blue-600 hover:text-blue-800 font-mono px-1 hover:bg-blue-50 rounded transition-colors"
                title={`Insert ${ph}`}>
                {ph.replace(/[{}]/g, "").replace(/_/g, " ")}
              </button>
            ))}
          </div>
        )}
        {index > 0 && (
          <button onClick={(e) => { e.stopPropagation(); onMove(index, index - 1); }}
            className="w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 shadow-sm transition-colors">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
            </svg>
          </button>
        )}
        {index < total - 1 && (
          <button onClick={(e) => { e.stopPropagation(); onMove(index, index + 1); }}
            className="w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 shadow-sm transition-colors">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        )}
        {!block.locked && (
          <button onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
            className="w-6 h-6 bg-white border border-red-200 rounded-full flex items-center justify-center text-red-400 hover:text-red-600 shadow-sm transition-colors">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Drag handle */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-40 hover:!opacity-80 transition-opacity">
        <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="7" r="1.5"/>
          <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
          <circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/>
        </svg>
      </div>

      {/* Content */}
      <div className="px-8 py-4" onClick={(e) => { e.stopPropagation(); startEdit(); }}>
        {block.type === "divider" ? (
          <div className="flex items-center gap-3">
            <hr className="flex-1 border-gray-300" />
            <span className="text-xs text-gray-300 select-none">divider</span>
            <hr className="flex-1 border-gray-300" />
          </div>
        ) : block.type === "header" ? (
          editing ? (
            <input autoFocus value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              className="w-full text-center text-base font-bold uppercase tracking-wide bg-transparent border-none outline-none text-gray-900" />
          ) : (
            <p className="text-center text-base font-bold uppercase tracking-wide text-gray-900 cursor-text">
              {block.content || <span className="text-gray-300 font-normal normal-case tracking-normal">Click to edit header…</span>}
            </p>
          )
        ) : block.type === "disclosure" ? (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">§ Required Disclosure</span>
            </div>
            {editing ? (
              <textarea ref={textareaRef} value={block.content}
                onChange={(e) => onEdit(block.id, e.target.value)}
                onBlur={() => setEditing(false)}
                rows={4}
                className="w-full text-xs text-purple-900 bg-transparent border-none outline-none resize-none font-mono leading-relaxed" />
            ) : (
              <p className="text-xs text-purple-900 leading-relaxed cursor-text whitespace-pre-wrap">{block.content}</p>
            )}
          </div>
        ) : block.type === "address" ? (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded">📍 Address Block</span>
            </div>
            {editing ? (
              <textarea ref={textareaRef} value={block.content}
                onChange={(e) => onEdit(block.id, e.target.value)}
                onBlur={() => setEditing(false)}
                rows={4}
                className="w-full text-sm text-teal-900 bg-transparent border-none outline-none resize-none font-mono leading-relaxed" />
            ) : (
              <p className="text-sm text-teal-900 whitespace-pre-wrap cursor-text">{block.content}</p>
            )}
          </div>
        ) : block.type === "footer" ? (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <svg className="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-xs font-semibold text-amber-700">Footer / Compliance Disclaimer</span>
            </div>
            {editing ? (
              <textarea ref={textareaRef} value={block.content}
                onChange={(e) => onEdit(block.id, e.target.value)}
                onBlur={() => setEditing(false)}
                rows={3}
                className="w-full text-xs text-amber-800 bg-transparent border-none outline-none resize-none font-mono leading-relaxed" />
            ) : (
              <p className="text-xs text-amber-800 italic leading-relaxed cursor-text">{block.content}</p>
            )}
          </div>
        ) : block.type === "button" ? (
          editing ? (
            <input autoFocus value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              className="w-full text-sm font-medium text-blue-700 bg-transparent border-none outline-none" />
          ) : (
            <p className="text-sm font-medium text-blue-700 cursor-text">{block.content}</p>
          )
        ) : block.type === "table" ? (
          editing ? (
            <textarea ref={textareaRef} value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              rows={5}
              className="w-full text-xs font-mono text-gray-700 bg-transparent border-none outline-none resize-none leading-relaxed" />
          ) : (
            <div className="overflow-x-auto cursor-text">
              <table className="w-full text-xs border-collapse">
                {block.content.split("\n").filter(Boolean).map((row, i) => {
                  if (row.startsWith("---")) return null;
                  const cells = row.split("|").map((c) => c.trim());
                  return (
                    <tr key={i} className={i === 0 ? "bg-gray-100" : ""}>
                      {cells.map((cell, j) => (
                        <td key={j} className={`border border-gray-200 px-2 py-1 ${i === 0 ? "font-semibold text-gray-700" : "text-gray-600"}`}>{cell}</td>
                      ))}
                    </tr>
                  );
                })}
              </table>
            </div>
          )
        ) : (
          editing ? (
            <textarea ref={textareaRef} value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              rows={Math.max(4, block.content.split("\n").length + 1)}
              className="w-full text-sm text-gray-800 bg-transparent border-none outline-none resize-none font-sans leading-relaxed" />
          ) : (
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed cursor-text">
              {block.content || <span className="text-gray-300 italic">Click to edit…</span>}
            </p>
          )
        )}
      </div>

      {/* Block type label */}
      <div className="absolute bottom-1.5 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-gray-300 capitalize">{block.type}</span>
      </div>
    </div>
  );
}
