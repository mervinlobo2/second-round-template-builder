"use client";

// ─── Legal Persona – Compliance Editor ───────────────────────────────────────
// Scope: Legal user opens a skeleton template and applies compliance rules.
// Does NOT replace the designer canvas. Structural blocks are locked.

import { useState, useCallback } from "react";
import { useApp } from "../store";
import StatusBadge from "./StatusBadge";
import { PreviewModal } from "./CanvasShared";

// ─── Types ────────────────────────────────────────────────────────────────────

type Language = "EN" | "ES";

interface ComplianceContext {
  state: string;
  city: string;
  templateType: string;
  language: Language;
}

interface ComplianceRule {
  id: string;
  blockId: string;
  type: "conditional" | "structural" | "regulatory";
  condition: string;   // e.g. "state = NY"
  action: string;      // e.g. "Show Disclosure Block"
  label: string;       // display label
}

interface DisclosureBlock {
  id: string;
  title: string;
  content: string;
  state?: string;      // state-specific or universal
  language: Language;
  required: boolean;
}

// ─── Static disclosure library ────────────────────────────────────────────────

const DISCLOSURE_LIBRARY: DisclosureBlock[] = [
  {
    id: "d-fdcpa",
    title: "FDCPA Mini-Miranda",
    content: "This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose.",
    language: "EN",
    required: true,
  },
  {
    id: "d-30day",
    title: "30-Day Validation Notice",
    content: "Unless you notify this office within 30 days after receiving this notice that you dispute the validity of this debt or any portion thereof, this office will assume this debt is valid.",
    language: "EN",
    required: true,
  },
  {
    id: "d-ca-rfdcpa",
    title: "CA: Rosenthal FDCPA",
    content: "This communication is subject to the Rosenthal Fair Debt Collection Practices Act (Cal. Civ. Code §1788 et seq.). You have the right to request verification of this debt.",
    state: "California",
    language: "EN",
    required: true,
  },
  {
    id: "d-ny-dca",
    title: "NY: DCA License Disclosure",
    content: "New York City Department of Consumer Affairs License #2345678. This collector is licensed to collect debts in New York City.",
    state: "New York",
    language: "EN",
    required: true,
  },
  {
    id: "d-fl-ccpa",
    title: "FL: Consumer Collection Practices",
    content: "This communication is subject to the Florida Consumer Collection Practices Act (Fla. Stat. §559.55). You have the right to dispute this debt within 30 days.",
    state: "Florida",
    language: "EN",
    required: true,
  },
  {
    id: "d-tx-finance",
    title: "TX: Finance Code Disclosure",
    content: "This communication is subject to the Texas Finance Code Chapter 392. You have the right to request in writing the name and address of the original creditor.",
    state: "Texas",
    language: "EN",
    required: true,
  },
  {
    id: "d-fdcpa-es",
    title: "FDCPA Mini-Miranda (ES)",
    content: "Esta comunicación es de un cobrador de deudas. Este es un intento de cobrar una deuda y cualquier información obtenida será utilizada para ese propósito.",
    language: "ES",
    required: true,
  },
  {
    id: "d-30day-es",
    title: "Aviso de Validación 30 Días (ES)",
    content: "A menos que notifique a esta oficina dentro de los 30 días posteriores a recibir este aviso que disputa la validez de esta deuda, esta oficina asumirá que la deuda es válida.",
    language: "ES",
    required: true,
  },
];

const RULE_PRESETS = [
  { condition: "state = NY",        action: "Show NY DCA Disclosure",       type: "regulatory"  as const },
  { condition: "state = CA",        action: "Show CA RFDCPA Disclosure",     type: "regulatory"  as const },
  { condition: "state = FL",        action: "Show FL CCPA Disclosure",       type: "regulatory"  as const },
  { condition: "state = TX",        action: "Show TX Finance Code Notice",   type: "regulatory"  as const },
  { condition: "amount > 10000",    action: "Highlight amount in red",       type: "conditional" as const },
  { condition: "language = ES",     action: "Show Spanish disclosures",      type: "regulatory"  as const },
  { condition: "type = Follow-up",  action: "Show escalation language",      type: "conditional" as const },
  { condition: "address lines > 3", action: "Flag address block violation",  type: "structural"  as const },
];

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

// ─── Compliance check engine ──────────────────────────────────────────────────

interface Check { id: string; label: string; pass: boolean; detail: string; severity: "error" | "warning" | "ok"; }

function runChecks(ctx: ComplianceContext, disclosures: DisclosureBlock[], rules: ComplianceRule[]): Check[] {
  const checks: Check[] = [];
  const hasDisc = (id: string) => disclosures.some((d) => d.id === id);

  checks.push({ id: "miranda", label: "FDCPA Mini-Miranda",     pass: hasDisc("d-fdcpa")  || hasDisc("d-fdcpa-es"), detail: hasDisc("d-fdcpa") || hasDisc("d-fdcpa-es") ? "Present" : "Add FDCPA Mini-Miranda disclosure",     severity: hasDisc("d-fdcpa") || hasDisc("d-fdcpa-es") ? "ok" : "error"   });
  checks.push({ id: "30day",   label: "30-Day Validation Notice", pass: hasDisc("d-30day") || hasDisc("d-30day-es"), detail: hasDisc("d-30day") || hasDisc("d-30day-es") ? "Present" : "Add 30-day validation notice",           severity: hasDisc("d-30day") || hasDisc("d-30day-es") ? "ok" : "error"   });

  if (ctx.state === "California") {
    checks.push({ id: "ca", label: "CA: RFDCPA Disclosure", pass: hasDisc("d-ca-rfdcpa"), detail: hasDisc("d-ca-rfdcpa") ? "Present" : "Required for California — add CA RFDCPA block", severity: hasDisc("d-ca-rfdcpa") ? "ok" : "error" });
  }
  if (ctx.state === "New York") {
    checks.push({ id: "ny", label: "NY: DCA License Number", pass: hasDisc("d-ny-dca"), detail: hasDisc("d-ny-dca") ? "Present" : "Required for New York — add NY DCA disclosure", severity: hasDisc("d-ny-dca") ? "ok" : "error" });
  }
  if (ctx.state === "Florida") {
    checks.push({ id: "fl", label: "FL: CCPA Disclosure", pass: hasDisc("d-fl-ccpa"), detail: hasDisc("d-fl-ccpa") ? "Present" : "Required for Florida — add FL CCPA block", severity: hasDisc("d-fl-ccpa") ? "ok" : "error" });
  }
  if (ctx.state === "Texas") {
    checks.push({ id: "tx", label: "TX: Finance Code Notice", pass: hasDisc("d-tx-finance"), detail: hasDisc("d-tx-finance") ? "Present" : "Required for Texas — add TX Finance Code block", severity: hasDisc("d-tx-finance") ? "ok" : "error" });
  }
  if (ctx.language === "ES") {
    checks.push({ id: "es", label: "Spanish Disclosures", pass: hasDisc("d-fdcpa-es") && hasDisc("d-30day-es"), detail: hasDisc("d-fdcpa-es") && hasDisc("d-30day-es") ? "Spanish disclosures present" : "Add Spanish versions of required disclosures", severity: hasDisc("d-fdcpa-es") && hasDisc("d-30day-es") ? "ok" : "warning" });
  }

  const hasConditionalRule = rules.some((r) => r.type === "conditional");
  checks.push({ id: "rules", label: "Conditional Rules Defined", pass: hasConditionalRule, detail: hasConditionalRule ? `${rules.filter((r) => r.type === "conditional").length} rule(s) active` : "No conditional rules defined — consider adding state/amount rules", severity: hasConditionalRule ? "ok" : "warning" });

  return checks;
}

// ─── Context Config Modal ─────────────────────────────────────────────────────

function ContextModal({ ctx, onChange, onClose }: {
  ctx: ComplianceContext;
  onChange: (c: ComplianceContext) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState(ctx);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-down">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Compliance Context</h2>
            <p className="text-xs text-gray-400 mt-0.5">Required before applying rules</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">State <span className="text-red-500">*</span></label>
            <select value={local.state} onChange={(e) => setLocal({ ...local, state: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Select state…</option>
              {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">City <span className="text-gray-400 font-normal">(optional)</span></label>
            <input value={local.city} onChange={(e) => setLocal({ ...local, city: e.target.value })}
              placeholder="e.g. Los Angeles"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Template Type <span className="text-red-500">*</span></label>
            <select value={local.templateType} onChange={(e) => setLocal({ ...local, templateType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Select type…</option>
              <option value="Initial Contact">Initial Contact</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Final Notice">Final Notice</option>
              <option value="Settlement Offer">Settlement Offer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Language</label>
            <div className="flex gap-3">
              {(["EN", "ES"] as Language[]).map((lang) => (
                <button key={lang} onClick={() => setLocal({ ...local, language: lang })}
                  className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${local.language === lang ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"}`}>
                  {lang === "EN" ? "🇺🇸 English" : "🇪🇸 Español"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
          <button
            onClick={() => { onChange(local); onClose(); }}
            disabled={!local.state || !local.templateType}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
            Apply Context
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Rule Builder row ─────────────────────────────────────────────────────────

function RuleRow({ rule, onDelete }: { rule: ComplianceRule; onDelete: (id: string) => void }) {
  const TYPE_STYLE = {
    conditional: "bg-blue-100 text-blue-700",
    structural:  "bg-orange-100 text-orange-700",
    regulatory:  "bg-purple-100 text-purple-700",
  };
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 group">
      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 mt-0.5 ${TYPE_STYLE[rule.type]}`}>
        {rule.type}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-gray-700">IF {rule.condition}</p>
        <p className="text-xs text-gray-500 mt-0.5">→ {rule.action}</p>
      </div>
      <button onClick={() => onDelete(rule.id)}
        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all flex-shrink-0">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Main Compliance Editor ───────────────────────────────────────────────────

export default function ReviewScreen() {
  const { templates, selectedTemplateId, updateTemplate, versionHistory, navigate, user } = useApp();
  const template = templates.find((t) => t.id === selectedTemplateId);

  // ── Compliance context ────────────────────────────────────────────────────
  const [ctx, setCtx] = useState<ComplianceContext>({
    state: template?.state ?? "",
    city:  template?.city  ?? "",
    templateType: "",
    language: "EN",
  });
  const [showCtxModal, setShowCtxModal] = useState(!template?.state);
  const ctxSet = !!(ctx.state && ctx.templateType);

  // ── Disclosures added by Legal ────────────────────────────────────────────
  const [disclosures, setDisclosures] = useState<DisclosureBlock[]>([]);

  const addDisclosure = useCallback((d: DisclosureBlock) => {
    setDisclosures((prev) => prev.some((x) => x.id === d.id) ? prev : [...prev, d]);
  }, []);

  const removeDisclosure = useCallback((id: string) => {
    setDisclosures((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // ── Rules ─────────────────────────────────────────────────────────────────
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [ruleCondition, setRuleCondition] = useState("");
  const [ruleAction,    setRuleAction]    = useState("");
  const [ruleType,      setRuleType]      = useState<ComplianceRule["type"]>("conditional");

  const addRule = () => {
    if (!ruleCondition.trim() || !ruleAction.trim()) return;
    const r: ComplianceRule = {
      id: `r-${Date.now()}`,
      blockId: "global",
      type: ruleType,
      condition: ruleCondition,
      action: ruleAction,
      label: `${ruleCondition} → ${ruleAction}`,
    };
    setRules((prev) => [...prev, r]);
    setRuleCondition("");
    setRuleAction("");
  };

  const deleteRule = useCallback((id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // ── Compliance checks ─────────────────────────────────────────────────────
  const checks = runChecks(ctx, disclosures, rules);
  const errors   = checks.filter((c) => c.severity === "error");
  const warnings = checks.filter((c) => c.severity === "warning");
  const passed   = checks.filter((c) => c.severity === "ok");

  // ── Preview ───────────────────────────────────────────────────────────────
  const [showPreview, setShowPreview] = useState(false);

  // ── Submission ────────────────────────────────────────────────────────────
  const [done,   setDone]   = useState(false);
  const [action, setAction] = useState<"approved"|"rejected"|"draft"|null>(null);

  const handleSubmit = (a: "approved"|"rejected"|"draft") => {
    if (!template) return;
    const now = new Date().toISOString();
    const disclosureText = disclosures.map((d) => d.content).join("\n\n");
    const rulesNote = rules.length > 0 ? `\n\n[Compliance Rules: ${rules.map((r) => r.label).join("; ")}]` : "";

    if (a === "approved") {
      updateTemplate(template.id, {
        status: "Approved",
        approvedBy: user?.name,
        approvedAt: now,
        footer: disclosureText || template.footer,
        version: template.version + 1,
        rejectionComment: undefined,
      });
    } else if (a === "rejected") {
      updateTemplate(template.id, {
        status: "Rejected",
        rejectionComment: `Compliance issues: ${errors.map((e) => e.label).join(", ")}${rulesNote}`,
      });
    } else {
      // save draft — store disclosures in footer for now
      updateTemplate(template.id, {
        footer: disclosureText || template.footer,
      });
    }
    setAction(a);
    setDone(true);
    if (a !== "draft") setTimeout(() => navigate("dashboard"), 1500);
  };

  // ── Relevant disclosures for current context ──────────────────────────────
  const relevantDisclosures = DISCLOSURE_LIBRARY.filter((d) => {
    if (d.language !== ctx.language) return false;
    if (d.state && d.state !== ctx.state) return false;
    return true;
  });

  // ── Guard ─────────────────────────────────────────────────────────────────
  if (!template) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p>No template selected.</p>
        <button onClick={() => navigate("dashboard")} className="mt-4 text-indigo-600 text-sm hover:underline">Back to Compliance Queue</button>
      </div>
    );
  }

  // Preview blocks
  const previewBlocks = [
    { id: "ph", type: "header" as const, content: template.header, locked: true },
    { id: "pb", type: "text"   as const, content: template.body,   locked: false },
    ...disclosures.map((d) => ({ id: d.id, type: "disclosure" as const, content: d.content, locked: false })),
    { id: "pf", type: "footer" as const, content: template.footer, locked: true },
  ];

  return (
    <>
      {showCtxModal && (
        <ContextModal ctx={ctx} onChange={setCtx} onClose={() => setShowCtxModal(false)} />
      )}
      {showPreview && (
        <PreviewModal name={template.name} blocks={previewBlocks} onClose={() => setShowPreview(false)} />
      )}

      <div className="flex flex-col h-full -m-6">

        {/* ── Toolbar ── */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-200 flex-shrink-0">
          <button onClick={() => navigate("dashboard")}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="w-px h-5 bg-gray-200" />

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{template.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusBadge status={template.status} />
              <span className="text-xs text-gray-400">{template.state} · {template.type} · v{template.version}</span>
            </div>
          </div>

          {/* Context badge */}
          {ctxSet ? (
            <button onClick={() => setShowCtxModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full hover:bg-indigo-100 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              {ctx.state} · {ctx.templateType} · {ctx.language}
            </button>
          ) : (
            <button onClick={() => setShowCtxModal(true)}
              className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full hover:bg-amber-100 transition-colors animate-pulse">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Set compliance context
            </button>
          )}

          {/* Compliance score */}
          {errors.length > 0 ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
              ❌ {errors.length} violation{errors.length > 1 ? "s" : ""}
            </span>
          ) : warnings.length > 0 ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
              ⚠️ {warnings.length} warning{warnings.length > 1 ? "s" : ""}
            </span>
          ) : ctxSet ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
              ✓ Compliance OK
            </span>
          ) : null}

          <div className="w-px h-5 bg-gray-200" />

          <button onClick={() => setShowPreview(true)}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 hover:border-gray-400 px-3 py-1.5 rounded-lg transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Preview
          </button>

          <button onClick={() => handleSubmit("draft")} disabled={done}
            className="flex items-center gap-1.5 text-sm text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 px-3 py-1.5 rounded-lg transition-colors font-medium">
            Save Draft
          </button>

          <button onClick={() => handleSubmit("approved")} disabled={done || errors.length > 0}
            className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 px-3 py-1.5 rounded-lg transition-colors font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Submit for Approval
          </button>
        </div>

        {/* ── Action banner ── */}
        {done && (
          <div className={`px-6 py-3 text-sm font-medium flex-shrink-0 ${action === "approved" ? "bg-green-50 text-green-700 border-b border-green-200" : action === "rejected" ? "bg-red-50 text-red-700 border-b border-red-200" : "bg-blue-50 text-blue-700 border-b border-blue-200"}`}>
            {action === "approved" && "✓ Compliance version submitted for approval. Redirecting…"}
            {action === "rejected" && "Template flagged with compliance violations."}
            {action === "draft"    && "✓ Draft saved. Continue editing."}
          </div>
        )}

        {/* ── Body ── */}
        <div className="flex flex-1 overflow-hidden">

          {/* ── Center: Template skeleton (read-only structural view) ── */}
          <div className="flex-1 overflow-y-auto bg-gray-100 p-8">
            <div className="max-w-2xl mx-auto space-y-3">

              {/* Locked header */}
              <div className="bg-slate-50 border-2 border-slate-300 rounded-xl p-4 relative">
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-slate-200 text-slate-600 text-xs font-medium px-2 py-0.5 rounded-full">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Locked – Header
                </div>
                <p className="text-center text-sm font-bold uppercase tracking-wide text-gray-900 mt-1">{template.header}</p>
              </div>

              {/* Body — read-only */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 relative">
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-gray-100 text-gray-500 text-xs font-medium px-2 py-0.5 rounded-full">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Locked – Body
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed mt-1">{template.body}</p>
              </div>

              {/* Disclosures added by Legal */}
              {disclosures.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider px-1">Legal Disclosures Added</p>
                  {disclosures.map((d) => (
                    <div key={d.id} className="bg-purple-50 border-2 border-purple-300 rounded-xl p-4 relative group">
                      <div className="absolute top-2 right-2 flex items-center gap-2">
                        <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-0.5 rounded-full">§ Disclosure</span>
                        <button onClick={() => removeDisclosure(d.id)}
                          className="opacity-0 group-hover:opacity-100 w-5 h-5 bg-white border border-red-200 rounded-full flex items-center justify-center text-red-400 hover:text-red-600 transition-all">
                          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <p className="text-xs font-bold text-purple-800 mb-1">{d.title}</p>
                      <p className="text-xs text-purple-900 leading-relaxed">{d.content}</p>
                      {d.required && (
                        <span className="mt-2 inline-flex items-center gap-1 text-xs text-purple-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Required
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Rules applied indicators */}
              {rules.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider px-1">Active Rules</p>
                  {rules.map((r) => {
                    const colors = { conditional: "bg-blue-50 border-blue-200 text-blue-700", structural: "bg-orange-50 border-orange-200 text-orange-700", regulatory: "bg-violet-50 border-violet-200 text-violet-700" };
                    return (
                      <div key={r.id} className={`border rounded-lg px-3 py-2 flex items-center gap-2 text-xs ${colors[r.type]}`}>
                        <span className="font-semibold capitalize">{r.type}</span>
                        <span className="font-mono">IF {r.condition}</span>
                        <span className="text-gray-400">→</span>
                        <span>{r.action}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Locked footer */}
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 relative">
                <div className="absolute top-2 right-2 flex items-center gap-1 bg-amber-100 text-amber-600 text-xs font-medium px-2 py-0.5 rounded-full">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Locked – Footer
                </div>
                <p className="text-xs text-amber-800 italic leading-relaxed mt-1">{template.footer}</p>
              </div>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="w-80 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto">

              {/* Compliance checks */}
              <div className="px-4 py-4 border-b border-gray-100">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Compliance Panel</h4>
                <div className="space-y-2">
                  {checks.map((c) => (
                    <div key={c.id} className="flex items-start gap-2">
                      <span className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-bold ${c.severity === "ok" ? "bg-green-500" : c.severity === "warning" ? "bg-amber-400" : "bg-red-500"}`}>
                        {c.severity === "ok" ? "✓" : c.severity === "warning" ? "!" : "✕"}
                      </span>
                      <div>
                        <p className={`text-xs font-medium ${c.severity === "ok" ? "text-green-700" : c.severity === "warning" ? "text-amber-700" : "text-red-700"}`}>{c.label}</p>
                        <p className={`text-xs ${c.severity === "ok" ? "text-green-600" : c.severity === "warning" ? "text-amber-600" : "text-red-600"}`}>{c.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disclosure library */}
              <div className="px-4 py-4 border-b border-gray-100">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Disclosure Library</h4>
                <p className="text-xs text-gray-400 mb-3">Click to add to template</p>
                <div className="space-y-2">
                  {relevantDisclosures.map((d) => {
                    const added = disclosures.some((x) => x.id === d.id);
                    return (
                      <button key={d.id} onClick={() => added ? removeDisclosure(d.id) : addDisclosure(d)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${added ? "bg-purple-50 border-purple-300" : "bg-gray-50 border-gray-200 hover:bg-purple-50 hover:border-purple-200"}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className={`text-xs font-semibold ${added ? "text-purple-800" : "text-gray-700"}`}>{d.title}</p>
                            {d.state && <p className="text-xs text-gray-400">{d.state}-specific</p>}
                            {d.required && <span className="text-xs text-purple-600">Required</span>}
                          </div>
                          <span className={`text-xs font-medium flex-shrink-0 ${added ? "text-purple-600" : "text-gray-400"}`}>
                            {added ? "✓ Added" : "+ Add"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {relevantDisclosures.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-4">Set compliance context to see relevant disclosures</p>
                  )}
                </div>
              </div>

              {/* Rule builder */}
              <div className="px-4 py-4 border-b border-gray-100">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Rule Builder</h4>

                {/* Presets */}
                <div className="mb-3">
                  <p className="text-xs text-gray-400 mb-2">Quick presets</p>
                  <div className="flex flex-wrap gap-1.5">
                    {RULE_PRESETS.map((p, i) => (
                      <button key={i}
                        onClick={() => { setRuleCondition(p.condition); setRuleAction(p.action); setRuleType(p.type); }}
                        className="text-xs bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 px-2 py-1 rounded-full transition-colors">
                        {p.condition}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <select value={ruleType} onChange={(e) => setRuleType(e.target.value as ComplianceRule["type"])}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400">
                    <option value="conditional">Conditional</option>
                    <option value="structural">Structural</option>
                    <option value="regulatory">Regulatory</option>
                  </select>
                  <input value={ruleCondition} onChange={(e) => setRuleCondition(e.target.value)}
                    placeholder="IF condition (e.g. state = NY)"
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  <input value={ruleAction} onChange={(e) => setRuleAction(e.target.value)}
                    placeholder="THEN action (e.g. Show disclosure)"
                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400" />
                  <button onClick={addRule} disabled={!ruleCondition.trim() || !ruleAction.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-medium py-1.5 rounded-lg transition-colors">
                    Add Rule
                  </button>
                </div>

                {rules.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {rules.map((r) => (
                      <RuleRow key={r.id} rule={r} onDelete={deleteRule} />
                    ))}
                  </div>
                )}
              </div>

              {/* Version info */}
              <div className="px-4 py-4">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Version Info</h4>
                <div className="space-y-1 text-xs text-gray-500">
                  <p><span className="font-medium text-gray-700">Current:</span> v{template.version}</p>
                  <p><span className="font-medium text-gray-700">Created by:</span> {template.createdBy}</p>
                  <p><span className="font-medium text-gray-700">On submit:</span> Compliance v{template.version + 1}</p>
                  {disclosures.length > 0 && <p><span className="font-medium text-gray-700">Disclosures:</span> {disclosures.length} added</p>}
                  {rules.length > 0 && <p><span className="font-medium text-gray-700">Rules:</span> {rules.length} defined</p>}
                  {ctx.state && <p><span className="font-medium text-gray-700">Context:</span> {ctx.state} · {ctx.language}</p>}
                </div>
              </div>
            </div>

            {/* Compliance actions */}
            <div className="p-4 border-t border-gray-100 space-y-2">
              <button onClick={() => handleSubmit("approved")} disabled={done || errors.length > 0}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Submit for Approval
              </button>
              <button onClick={() => handleSubmit("rejected")} disabled={done}
                className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 rounded-lg transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Flag Violations
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
