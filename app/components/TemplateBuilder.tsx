"use client";

// ─── Template Designer — Free-form 2D canvas ─────────────────────────────────
// SCOPE: This file only. ReviewScreen and CanvasShared are NOT modified.

import { useState, useRef, useCallback, useEffect } from "react";
import { useApp, Template } from "../store";
import { CHANNELS, TEMPLATE_TYPES, Channel, TemplateType } from "../data/templateConfig";
import { BlockType, BLOCK_LIBRARY, PLACEHOLDERS, PreviewModal } from "./CanvasShared";

// ─── Designer-only block model (has x/y/width/height) ────────────────────────

interface FreeBlock {
  id: string;
  type: BlockType;
  content: string;
  x: number;       // px from canvas left
  y: number;       // px from canvas top
  width: number;   // px
  height: number;  // px (min — grows with content)
}

// Default sizes per block type
const DEFAULT_SIZE: Record<BlockType, { width: number; height: number }> = {
  header:     { width: 720, height: 60  },
  footer:     { width: 720, height: 72  },
  text:       { width: 340, height: 140 },
  table:      { width: 460, height: 120 },
  divider:    { width: 720, height: 32  },
  button:     { width: 200, height: 48  },
  disclosure: { width: 460, height: 100 },
  address:    { width: 240, height: 100 },
};

// Snap to 20px grid
const SNAP = 20;
function snap(v: number) { return Math.round(v / SNAP) * SNAP; }

// Canvas dimensions
const CANVAS_W = 800;
const CANVAS_H = 1100;

// Minimum block sizes per type (px)
const MIN_SIZE: Record<BlockType, { w: number; h: number }> = {
  header:     { w: 200, h: 40  },
  footer:     { w: 200, h: 40  },
  text:       { w: 120, h: 60  },
  table:      { w: 160, h: 60  },
  divider:    { w: 80,  h: 20  },
  button:     { w: 80,  h: 32  },
  disclosure: { w: 160, h: 60  },
  address:    { w: 120, h: 60  },
};

// Resize handle positions
type ResizeHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire",
  "New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio",
  "Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota",
  "Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia",
  "Wisconsin","Wyoming",
];

// ─── Settings slide-out ───────────────────────────────────────────────────────

function SettingsModal({
  state, channel, templateType, city,
  onState, onChannel, onTemplateType, onCity, onClose,
}: {
  state: string; channel: Channel | ""; templateType: TemplateType | ""; city: string;
  onState: (v: string) => void; onChannel: (v: Channel | "") => void;
  onTemplateType: (v: TemplateType | "") => void; onCity: (v: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/30 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="h-full w-80 bg-white shadow-2xl flex flex-col animate-slide-down">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Template Settings</h2>
            <p className="text-xs text-gray-400 mt-0.5">Configure context for this template</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {[
            { label: "State", required: true, el: (
              <select value={state} onChange={(e) => onState(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select state…</option>
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )},
            { label: "Channel", required: true, el: (
              <select value={channel} onChange={(e) => onChannel(e.target.value as Channel | "")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select channel…</option>
                {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )},
            { label: "Template Type", required: true, el: (
              <select value={templateType} onChange={(e) => onTemplateType(e.target.value as TemplateType | "")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select type…</option>
                {TEMPLATE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            )},
            { label: "City", required: false, el: (
              <input value={city} onChange={(e) => onCity(e.target.value)} placeholder="e.g. Los Angeles"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            )},
          ].map(({ label, required, el }) => (
            <div key={label}>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
              </label>
              {el}
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-gray-100">
          <button onClick={onClose} className="w-full bg-gray-900 hover:bg-gray-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">Done</button>
        </div>
      </div>
    </div>
  );
}

// ─── Free-form block on canvas ────────────────────────────────────────────────

function FreeBlockCard({
  block,
  onEdit,
  onDelete,
  onMoveStart,
  onResizeStart,
  onInsertPlaceholder,
  isSelected,
  onSelect,
}: {
  block: FreeBlock;
  onEdit: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  onMoveStart: (id: string, e: React.MouseEvent) => void;
  onResizeStart: (id: string, handle: ResizeHandle, e: React.MouseEvent) => void;
  onInsertPlaceholder: (id: string, ph: string) => void;
  isSelected: boolean;
  onSelect: (id: string | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const BG: Record<BlockType, string> = {
    header:     "bg-slate-50 border-slate-300",
    text:       "bg-white border-gray-200",
    divider:    "bg-white border-gray-300",
    table:      "bg-white border-gray-200",
    button:     "bg-blue-50 border-blue-200",
    footer:     "bg-amber-50 border-amber-200",
    disclosure: "bg-purple-50 border-purple-300",
    address:    "bg-teal-50 border-teal-200",
  };

  const startEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (block.type === "divider") return;
    setEditing(true);
    setTimeout(() => textareaRef.current?.focus(), 40);
  };

  return (
    <div
      className={`absolute rounded-xl border-2 shadow-sm group transition-shadow
        ${BG[block.type]}
        ${isSelected ? "ring-2 ring-blue-500 shadow-lg" : "hover:shadow-md"}
      `}
      style={{ left: block.x, top: block.y, width: block.width, height: block.height }}
      onClick={(e) => { e.stopPropagation(); onSelect(isSelected ? null : block.id); }}
    >
      {/* Drag handle — top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-6 cursor-grab active:cursor-grabbing flex items-center justify-between px-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
        onMouseDown={(e) => { e.stopPropagation(); onMoveStart(block.id, e); }}
      >
        <svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="8" cy="8" r="1.5"/><circle cx="16" cy="8" r="1.5"/>
          <circle cx="8" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/>
          <circle cx="8" cy="16" r="1.5"/><circle cx="16" cy="16" r="1.5"/>
        </svg>
        {/* Delete */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
          className="w-5 h-5 bg-white border border-red-200 rounded-full flex items-center justify-center text-red-400 hover:text-red-600 shadow-sm transition-colors"
        >
          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Placeholder inserter — appears when selected */}
      {isSelected && (block.type === "text" || block.type === "header" || block.type === "disclosure") && (
        <div className="absolute -top-7 left-0 flex items-center gap-0.5 bg-white border border-gray-200 rounded-full px-2 py-0.5 shadow-sm z-20 whitespace-nowrap">
          <span className="text-xs text-gray-400 mr-1">Insert:</span>
          {PLACEHOLDERS.slice(0, 4).map((ph) => (
            <button key={ph} onClick={(e) => { e.stopPropagation(); onInsertPlaceholder(block.id, ph); }}
              className="text-xs text-blue-600 hover:text-blue-800 font-mono px-1 hover:bg-blue-50 rounded transition-colors">
              {ph.replace(/[{}]/g, "").replace(/_/g, " ")}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      <div className="px-3 pt-6 pb-3" onClick={startEdit}>
        {block.type === "divider" ? (
          <div className="flex items-center gap-2 py-1">
            <hr className="flex-1 border-gray-400" />
            <span className="text-xs text-gray-300 select-none">divider</span>
            <hr className="flex-1 border-gray-400" />
          </div>
        ) : block.type === "header" ? (
          editing ? (
            <input autoFocus value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              className="w-full text-center text-sm font-bold uppercase tracking-wide bg-transparent border-none outline-none text-gray-900" />
          ) : (
            <p className="text-center text-sm font-bold uppercase tracking-wide text-gray-900 cursor-text min-h-[1.5rem]">
              {block.content || <span className="text-gray-300 font-normal normal-case tracking-normal">Click to edit header…</span>}
            </p>
          )
        ) : block.type === "footer" ? (
          <div>
            <p className="text-xs font-semibold text-amber-600 mb-1">© Footer</p>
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
        ) : block.type === "disclosure" ? (
          <div>
            <p className="text-xs font-bold text-purple-700 mb-1">§ Disclosure</p>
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
            <p className="text-xs font-bold text-teal-700 mb-1">📍 Address</p>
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
          // text
          editing ? (
            <textarea ref={textareaRef} value={block.content}
              onChange={(e) => onEdit(block.id, e.target.value)}
              onBlur={() => setEditing(false)}
              rows={Math.max(3, block.content.split("\n").length + 1)}
              className="w-full text-sm text-gray-800 bg-transparent border-none outline-none resize-none font-sans leading-relaxed" />
          ) : (
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed cursor-text">
              {block.content || <span className="text-gray-300 italic">Click to edit…</span>}
            </p>
          )
        )}
      </div>

      {/* Block type label */}
      <div className="absolute bottom-1 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs text-gray-300 capitalize">{block.type}</span>
      </div>

      {/* ── Resize handles (visible only when selected) ── */}
      {isSelected && (
        <>
          {/* Size readout */}
          <div className="absolute -bottom-6 left-0 text-xs text-blue-500 font-mono whitespace-nowrap pointer-events-none select-none">
            {block.width} × {block.height}
          </div>

          {(
            [
              { handle: "nw" as ResizeHandle, style: "top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nw-resize" },
              { handle: "n"  as ResizeHandle, style: "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-n-resize"  },
              { handle: "ne" as ResizeHandle, style: "top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-ne-resize"   },
              { handle: "e"  as ResizeHandle, style: "top-1/2 right-0 translate-x-1/2 -translate-y-1/2 cursor-e-resize"  },
              { handle: "se" as ResizeHandle, style: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-se-resize" },
              { handle: "s"  as ResizeHandle, style: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-s-resize"},
              { handle: "sw" as ResizeHandle, style: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-sw-resize" },
              { handle: "w"  as ResizeHandle, style: "top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 cursor-w-resize"  },
            ] as { handle: ResizeHandle; style: string }[]
          ).map(({ handle, style }) => (
            <div
              key={handle}
              className={`absolute w-3 h-3 bg-white border-2 border-blue-500 rounded-sm z-30 hover:bg-blue-100 transition-colors ${style}`}
              onMouseDown={(e) => { e.stopPropagation(); onResizeStart(block.id, handle, e); }}
            />
          ))}
        </>
      )}
    </div>
  );
}

// ─── Main TemplateBuilder ─────────────────────────────────────────────────────

interface Props { editId?: string | null; }

export default function TemplateBuilder({ editId }: Props) {
  const { navigate, addTemplate, updateTemplate, templates, user } = useApp();
  const existing = editId ? templates.find((t) => t.id === editId) : null;

  // ── Template meta ──────────────────────────────────────────────────────────
  const [templateName, setTemplateName] = useState(existing?.name ?? "Untitled Template");
  const [editingName,  setEditingName]  = useState(false);
  const [state,        setState]        = useState(existing?.state ?? "");
  const [channel,      setChannel]      = useState<Channel | "">(existing ? (existing.type as Channel) : "");
  const [templateType, setTemplateType] = useState<TemplateType | "">(existing ? "Initial Contact" : "");
  const [city,         setCity]         = useState(existing?.city ?? "");
  const [showSettings, setShowSettings] = useState(false);
  const [showPreview,  setShowPreview]  = useState(false);
  const [saved,        setSaved]        = useState(false);

  // ── Free-form blocks (designer-only model) ─────────────────────────────────
  const [blocks, setBlocks] = useState<FreeBlock[]>(() => {
    if (!existing) return [];
    const out: FreeBlock[] = [];
    if (existing.header) out.push({ id: "b-hdr", type: "header", content: existing.header, x: 40, y: 40,  ...DEFAULT_SIZE.header });
    if (existing.body)   out.push({ id: "b-bdy", type: "text",   content: existing.body,   x: 40, y: 120, ...DEFAULT_SIZE.text   });
    if (existing.footer) out.push({ id: "b-ftr", type: "footer", content: existing.footer, x: 40, y: 300, ...DEFAULT_SIZE.footer });
    return out;
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // ── Canvas ref for coordinate math ────────────────────────────────────────
  const canvasRef = useRef<HTMLDivElement>(null);

  // ── Drag-from-library state ────────────────────────────────────────────────
  const dragType = useRef<BlockType | null>(null);

  // ── Drag-to-move state ────────────────────────────────────────────────────
  const moveState = useRef<{
    id: string;
    startMouseX: number;
    startMouseY: number;
    startBlockX: number;
    startBlockY: number;
  } | null>(null);

  // ── Resize state ──────────────────────────────────────────────────────────
  const resizeState = useRef<{
    id: string;
    handle: ResizeHandle;
    startMouseX: number;
    startMouseY: number;
    startX: number;
    startY: number;
    startW: number;
    startH: number;
  } | null>(null);

  // ── Block operations ───────────────────────────────────────────────────────
  const addBlockAt = useCallback((type: BlockType, x: number, y: number) => {
    const sz = DEFAULT_SIZE[type];
    const nb: FreeBlock = {
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      content: BLOCK_LIBRARY.find((b) => b.type === type)?.defaultContent ?? "",
      x: snap(x), y: snap(y),
      width: sz.width, height: sz.height,
    };
    setBlocks((prev) => [...prev, nb]);
    setSelectedId(nb.id);
  }, []);

  const editBlock = useCallback((id: string, content: string) => {
    setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, content } : b));
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setSelectedId(null);
  }, []);

  const insertPlaceholder = useCallback((id: string, ph: string) => {
    setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, content: b.content + ` ${ph}` } : b));
  }, []);

  const updatePos = useCallback((id: string, x: number, y: number) => {
    setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, x: snap(Math.max(0, x)), y: snap(Math.max(0, y)) } : b));
  }, []);

  const updateSize = useCallback((id: string, x: number, y: number, w: number, h: number) => {
    setBlocks((prev) => prev.map((b) => {
      if (b.id !== id) return b;
      const min = MIN_SIZE[b.type];
      const newW = snap(Math.max(min.w, Math.min(w, CANVAS_W - x)));
      const newH = snap(Math.max(min.h, Math.min(h, CANVAS_H - y)));
      const newX = snap(Math.max(0, Math.min(x, b.x + b.width  - min.w)));
      const newY = snap(Math.max(0, Math.min(y, b.y + b.height - min.h)));
      return { ...b, x: newX, y: newY, width: newW, height: newH };
    }));
  }, []);

  const onBlockResizeStart = useCallback((id: string, handle: ResizeHandle, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    resizeState.current = {
      id, handle,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startX: block.x,
      startY: block.y,
      startW: block.width,
      startH: block.height,
    };
  }, [blocks]);

  // ── Drop from library ──────────────────────────────────────────────────────
  const onCanvasDragOver = (e: React.DragEvent) => { e.preventDefault(); };

  const onCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!dragType.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - DEFAULT_SIZE[dragType.current].width / 2;
    const y = e.clientY - rect.top  - DEFAULT_SIZE[dragType.current].height / 2;
    addBlockAt(dragType.current, x, y);
    dragType.current = null;
  };

  // ── Drag to move (mouse events on canvas) ─────────────────────────────────
  const onBlockMoveStart = useCallback((id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    moveState.current = {
      id,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startBlockX: block.x,
      startBlockY: block.y,
    };
  }, [blocks]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      // ── Move ──
      if (moveState.current) {
        const dx = e.clientX - moveState.current.startMouseX;
        const dy = e.clientY - moveState.current.startMouseY;
        updatePos(
          moveState.current.id,
          moveState.current.startBlockX + dx,
          moveState.current.startBlockY + dy,
        );
        return;
      }

      // ── Resize ──
      if (resizeState.current) {
        const { id, handle, startMouseX, startMouseY, startX, startY, startW, startH } = resizeState.current;
        const dx = e.clientX - startMouseX;
        const dy = e.clientY - startMouseY;

        let newX = startX, newY = startY, newW = startW, newH = startH;

        // Horizontal
        if (handle === "e" || handle === "ne" || handle === "se") {
          newW = startW + dx;
        }
        if (handle === "w" || handle === "nw" || handle === "sw") {
          newW = startW - dx;
          newX = startX + dx;
        }
        // Vertical
        if (handle === "s" || handle === "se" || handle === "sw") {
          newH = startH + dy;
        }
        if (handle === "n" || handle === "nw" || handle === "ne") {
          newH = startH - dy;
          newY = startY + dy;
        }

        updateSize(id, newX, newY, newW, newH);
      }
    };

    const onMouseUp = () => {
      moveState.current   = null;
      resizeState.current = null;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup",   onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup",   onMouseUp);
    };
  }, [updatePos, updateSize]);

  // ── Save — flatten FreeBlocks → header/body/footer (unchanged API) ─────────
  const handleSave = (submit: boolean) => {
    if (!templateName.trim()) { alert("Please enter a template name."); return; }

    // Sort blocks top-to-bottom for logical reading order
    const sorted = [...blocks].sort((a, b) => a.y - b.y);
    const headerBlock = sorted.find((b) => b.type === "header");
    const footerBlock = sorted.find((b) => b.type === "footer");
    const bodyBlocks  = sorted.filter((b) => b.type !== "header" && b.type !== "footer" && b.type !== "divider");
    const body        = bodyBlocks.map((b) => b.content).join("\n\n");
    const legacyType: "Letter" | "Email" = channel === "Email" || channel === "SMS" ? "Email" : "Letter";

    if (existing) {
      updateTemplate(existing.id, {
        name: templateName, state, city, type: legacyType,
        header: headerBlock?.content ?? "",
        body,
        footer: footerBlock?.content ?? "",
        status: submit ? "In Review" : "Draft",
        version: existing.version + (submit ? 1 : 0),
      });
    } else {
      const newT: Template = {
        id: `t${Date.now()}`,
        name: templateName, state, city, type: legacyType,
        header: headerBlock?.content ?? "",
        body,
        footer: footerBlock?.content ?? "",
        status: submit ? "In Review" : "Draft",
        createdBy: user?.name ?? "Designer User",
        createdAt: new Date().toISOString(),
        version: 1,
      };
      addTemplate(newT);
    }
    setSaved(true);
    setTimeout(() => navigate("dashboard"), 900);
  };

  // Flatten blocks for PreviewModal (which uses CanvasBlock[])
  const previewBlocks = [...blocks]
    .sort((a, b) => a.y - b.y)
    .map((b) => ({ id: b.id, type: b.type, content: b.content, locked: false as const }));

  const contextSet = !!(state && channel && templateType);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {showSettings && (
        <SettingsModal
          state={state} channel={channel} templateType={templateType} city={city}
          onState={setState} onChannel={setChannel}
          onTemplateType={setTemplateType} onCity={setCity}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showPreview && (
        <PreviewModal name={templateName} blocks={previewBlocks} onClose={() => setShowPreview(false)} />
      )}

      <div className="flex flex-col h-full -m-6">

        {/* ── Toolbar ── */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-200 flex-shrink-0">
          <button onClick={() => navigate("dashboard")}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="w-px h-5 bg-gray-200 flex-shrink-0" />

          {/* Template name */}
          <div className="flex-1 min-w-0">
            {editingName ? (
              <input autoFocus value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                className="text-sm font-semibold text-gray-900 bg-transparent border-none outline-none w-full max-w-sm" />
            ) : (
              <button onClick={() => setEditingName(true)} className="flex items-center gap-1.5 group text-left">
                <span className="text-sm font-semibold text-gray-900 truncate max-w-xs">{templateName}</span>
                <svg className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
          </div>

          {/* Context badge */}
          {contextSet ? (
            <button onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full hover:bg-green-100 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              {state} · {channel} · {templateType}
            </button>
          ) : (
            <button onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full hover:bg-amber-100 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Set context
            </button>
          )}

          <div className="w-px h-5 bg-gray-200 flex-shrink-0" />

          <button onClick={() => setShowPreview(true)}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 hover:border-gray-400 px-3 py-1.5 rounded-lg transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Preview
          </button>

          <button onClick={() => handleSave(false)}
            className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-3 py-1.5 rounded-lg transition-colors font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Save
          </button>

          <button onClick={() => handleSave(true)}
            className="flex items-center gap-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Submit to Compliance
          </button>

          <button onClick={() => setShowSettings(true)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>

          {saved && <span className="text-sm text-green-600 font-medium flex-shrink-0">✓ Saved!</span>}
        </div>

        {/* ── Body ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* ── Free-form canvas ── */}
          <div className="flex-1 overflow-auto bg-gray-200 p-8">
            {/* Paper */}
            <div
              ref={canvasRef}
              className="relative bg-white shadow-xl mx-auto select-none"
              style={{ width: CANVAS_W, height: CANVAS_H }}
              onDragOver={onCanvasDragOver}
              onDrop={onCanvasDrop}
              onClick={() => setSelectedId(null)}
            >
              {/* Subtle grid */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width={SNAP} height={SNAP} patternUnits="userSpaceOnUse">
                    <path d={`M ${SNAP} 0 L 0 0 0 ${SNAP}`} fill="none" stroke="#d1d5db" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>

              {/* Empty state */}
              {blocks.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                    <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-gray-400">Drag blocks onto the canvas</p>
                  <p className="text-xs text-gray-300 mt-1">Place them anywhere — multi-column layouts supported</p>
                </div>
              )}

              {/* Blocks */}
              {blocks.map((block) => (
                <FreeBlockCard
                  key={block.id}
                  block={block}
                  onEdit={editBlock}
                  onDelete={deleteBlock}
                  onMoveStart={onBlockMoveStart}
                  onResizeStart={onBlockResizeStart}
                  onInsertPlaceholder={insertPlaceholder}
                  isSelected={selectedId === block.id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          </div>

          {/* ── Right panel: Block Library ── */}
          <div className="w-56 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Block Library</p>
              <p className="text-xs text-gray-400 mt-0.5">Drag onto canvas or click to add</p>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {BLOCK_LIBRARY.map((item) => (
                <div
                  key={item.type}
                  draggable
                  onDragStart={() => { dragType.current = item.type; }}
                  onDragEnd={() => { dragType.current = null; }}
                  onClick={() => {
                    // Click-to-add: place near top-left with slight cascade
                    const offset = blocks.length * 20;
                    addBlockAt(item.type, 40 + offset, 40 + offset);
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg cursor-grab active:cursor-grabbing transition-colors group select-none"
                >
                  <span className="w-7 h-7 flex items-center justify-center bg-white border border-gray-200 group-hover:border-blue-300 rounded-md text-sm font-bold text-gray-500 group-hover:text-blue-600 transition-colors flex-shrink-0">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-gray-700 group-hover:text-blue-700 transition-colors block">{item.label}</span>
                    <span className="text-xs text-gray-400">{DEFAULT_SIZE[item.type].width}×{DEFAULT_SIZE[item.type].height}</span>
                  </div>
                </div>
              ))}

              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Placeholders</p>
                <div className="space-y-1">
                  {PLACEHOLDERS.map((ph) => (
                    <div key={ph} className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded select-all cursor-text">
                      {ph}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
