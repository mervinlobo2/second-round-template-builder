"use client";

// ─── Shared CFPB-format Debt Collection Letter renderer ───────────────────────
// Used by: PreviewModal (CanvasShared), ValidationScreen, OutputScreen
// Matches the CFPB Model Validation Notice format exactly.

export interface LetterData {
  // Sender
  companyName: string;
  companyAddress: string;
  companyCity: string;
  companyPhone: string;
  companyWebsite: string;
  // Recipient
  customerName: string;
  customerAddress: string;
  customerCity: string;
  // Reference
  referenceNumber: string;
  // Creditor
  originalCreditor: string;
  accountType: string;       // e.g. "credit card"
  accountNumber: string;
  // Balance breakdown
  balanceAsOfDate: string;
  balanceAsOf: string;       // dollar amount
  interestCharged: string;
  feesCharged: string;
  paymentsCredits: string;
  totalNow: string;
  // Dates
  disputeDeadline: string;
  letterDate: string;
  // Optional
  header?: string;
  additionalBody?: string;
  footer?: string;
  language?: "EN" | "ES";
}

// Default / sample data matching the CFPB example
export const SAMPLE_LETTER_DATA: LetterData = {
  companyName:      "North South Group",
  companyAddress:   "P.O. Box 123456",
  companyCity:      "Pasadena, CA 91111-2222",
  companyPhone:     "(800) 123-4567 from 8am to 8pm EST, Monday to Saturday",
  companyWebsite:   "www.example.com",
  customerName:     "{{customer_name}}",
  customerAddress:  "{{address_line1}}",
  customerCity:     "{{city}}, {{state}} {{zip}}",
  referenceNumber:  "{{reference_no}}",
  originalCreditor: "{{original_creditor}}",
  accountType:      "credit card",
  accountNumber:    "{{account_no}}",
  balanceAsOfDate:  "{{balance_date}}",
  balanceAsOf:      "{{account_balance}}",
  interestCharged:  "{{interest_amount}}",
  feesCharged:      "{{fees_amount}}",
  paymentsCredits:  "{{payments_amount}}",
  totalNow:         "{{total_balance}}",
  disputeDeadline:  "{{dispute_deadline}}",
  letterDate:       new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
  footer:           "This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose.",
};

// Fill placeholders with actual values
export function fillLetterData(data: LetterData, values: Record<string, string>): LetterData {
  const fill = (s: string) =>
    Object.entries(values).reduce((acc, [k, v]) => acc.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), v), s);
  return {
    companyName:      fill(data.companyName),
    companyAddress:   fill(data.companyAddress),
    companyCity:      fill(data.companyCity),
    companyPhone:     fill(data.companyPhone),
    companyWebsite:   fill(data.companyWebsite),
    customerName:     fill(data.customerName),
    customerAddress:  fill(data.customerAddress),
    customerCity:     fill(data.customerCity),
    referenceNumber:  fill(data.referenceNumber),
    originalCreditor: fill(data.originalCreditor),
    accountType:      fill(data.accountType),
    accountNumber:    fill(data.accountNumber),
    balanceAsOfDate:  fill(data.balanceAsOfDate),
    balanceAsOf:      fill(data.balanceAsOf),
    interestCharged:  fill(data.interestCharged),
    feesCharged:      fill(data.feesCharged),
    paymentsCredits:  fill(data.paymentsCredits),
    totalNow:         fill(data.totalNow),
    disputeDeadline:  fill(data.disputeDeadline),
    letterDate:       fill(data.letterDate),
    header:           data.header ? fill(data.header) : undefined,
    additionalBody:   data.additionalBody ? fill(data.additionalBody) : undefined,
    footer:           data.footer ? fill(data.footer) : undefined,
    language:         data.language,
  };
}

// ─── The letter component ─────────────────────────────────────────────────────

interface Props {
  data: LetterData;
  /** If true, renders a compact version without the response form (for preview panels) */
  compact?: boolean;
  /** If true, applies a green pulse border to the footer to signal compliance verification */
  footerPulse?: boolean;
}

export default function DebtCollectionLetter({ data, compact = false, footerPulse = false }: Props) {
  const isPlaceholder = (v: string) => v.startsWith("{{") && v.endsWith("}}");
  const ph = (v: string) =>
    isPlaceholder(v)
      ? <span className="bg-blue-50 text-blue-500 font-mono text-xs px-1 rounded">{v}</span>
      : <>{v}</>;

  return (
    <div className="font-serif text-gray-900 text-sm leading-relaxed">

      {/* ── Sender + Recipient header ── */}
      <div className="flex justify-between items-start mb-6">
        {/* Sender (top-left) */}
        <div className="text-sm">
          <p className="font-bold text-base">{ph(data.companyName)}</p>
          <p>{ph(data.companyAddress)}</p>
          <p>{ph(data.companyCity)}</p>
          <p>{ph(data.companyPhone)}</p>
          <p className="text-blue-600 underline">{ph(data.companyWebsite)}</p>
        </div>
        {/* Date (top-right) */}
        <div className="text-right text-xs text-gray-500">
          <p>{data.letterDate}</p>
        </div>
      </div>

      {/* Recipient */}
      <div className="mb-4">
        <p className="font-semibold">To:</p>
        <div className="ml-4">
          <p>{ph(data.customerName)}</p>
          <p>{ph(data.customerAddress)}</p>
          <p>{ph(data.customerCity)}</p>
        </div>
      </div>

      {/* Reference */}
      <div className="mb-6">
        <p><span className="font-semibold">Reference:</span> {ph(data.referenceNumber)}</p>
      </div>

      <hr className="border-gray-300 mb-6" />

      {/* Optional custom header */}
      {data.header && (
        <h2 className="text-base font-bold uppercase tracking-wide text-center mb-4">
          {ph(data.header)}
        </h2>
      )}

      {/* Collector identity */}
      <p className="mb-4">
        <strong>{ph(data.companyName)}</strong> is a debt collector. We are trying to collect a debt that you owe to{" "}
        <strong>{ph(data.originalCreditor)}</strong>. We will use any information you give us to help collect the debt.
      </p>

      {/* Our information shows */}
      <p className="font-semibold mb-3">Our information shows:</p>

      <p className="mb-4">
        You had a <strong>{data.accountType}</strong> from <strong>{ph(data.originalCreditor)}</strong> with account number{" "}
        <strong>{ph(data.accountNumber)}</strong>.
      </p>

      {/* Balance breakdown table */}
      <div className="border border-gray-300 rounded mb-6 overflow-hidden">
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-200">
              <td className="px-4 py-2 text-gray-700">
                As of <strong>{ph(data.balanceAsOfDate)}</strong>, you owed:
              </td>
              <td className="px-4 py-2 text-right font-semibold">{ph(data.balanceAsOf)}</td>
            </tr>
            <tr className="border-b border-gray-200 bg-gray-50">
              <td className="px-4 py-2 text-gray-600 pl-8">
                Between {ph(data.balanceAsOfDate)} and today, you were charged this amount in interest:
              </td>
              <td className="px-4 py-2 text-right text-green-700">+ {ph(data.interestCharged)}</td>
            </tr>
            <tr className="border-b border-gray-200 bg-gray-50">
              <td className="px-4 py-2 text-gray-600 pl-8">
                You were charged this amount in fees:
              </td>
              <td className="px-4 py-2 text-right text-green-700">+ {ph(data.feesCharged)}</td>
            </tr>
            <tr className="border-b border-gray-200 bg-gray-50">
              <td className="px-4 py-2 text-gray-600 pl-8">
                You paid or were credited this amount toward the debt:
              </td>
              <td className="px-4 py-2 text-right text-red-600">− {ph(data.paymentsCredits)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="px-4 py-3 font-bold text-gray-900">
                Total amount of the debt now:
              </td>
              <td className="px-4 py-3 text-right font-bold text-gray-900 text-base">{ph(data.totalNow)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Additional body content */}
      {data.additionalBody && (
        <div className="mb-4 whitespace-pre-wrap">{ph(data.additionalBody)}</div>
      )}

      {/* Notice line */}
      <p className="text-xs text-gray-500 italic mb-6 border-t border-gray-200 pt-3">
        Notice: See reverse side for important information.
      </p>

      {/* How to dispute */}
      <div className="mb-6">
        <p className="font-bold mb-2">How can you dispute the debt?</p>
        <ul className="space-y-2 ml-4">
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span>
              Call or write to us by <strong>{ph(data.disputeDeadline)}</strong>, to dispute all or part of the debt.
              If you do not, we will assume that our information is correct.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span>
              If you write to us by <strong>{ph(data.disputeDeadline)}</strong>, we must stop collection on any amount
              you dispute until we send you information that shows you owe the debt. You may use the form below or write
              to us without the form. We accept disputes electronically at{" "}
              <span className="text-blue-600 underline">{ph(data.companyWebsite)}/dispute</span>.
            </span>
          </li>
        </ul>
      </div>

      {/* What else */}
      <div className="mb-6">
        <p className="font-bold mb-2">What else can you do?</p>
        <ul className="space-y-2 ml-4">
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span>
              Write to ask for the name and address of the original creditor, if different from the current creditor.
              If you write by <strong>{ph(data.disputeDeadline)}</strong>, we must stop collection until we send you
              that information. We accept such requests electronically at{" "}
              <span className="text-blue-600 underline">{ph(data.companyWebsite)}/request</span>.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span>
              Go to <span className="text-blue-600 underline">www.cfpb.gov/debt-collection</span> to learn more about
              your rights under federal law. For instance, you have the right to stop or limit how we contact you.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span>Contact us about your payment options.</span>
          </li>
          <li className="flex gap-2">
            <span className="flex-shrink-0">·</span>
            <span className="italic text-gray-600">
              Póngase en contacto con nosotros para solicitar una copia de este formulario en español.
            </span>
          </li>
        </ul>
      </div>

      {/* Footer / legal disclaimer */}
      {data.footer && (
        <p className={`text-xs text-gray-500 italic border-t pt-3 mb-4 transition-all duration-300 ${footerPulse ? "border-green-400 animate-pulse text-green-700" : "border-gray-200"}`}>
          {ph(data.footer)}
        </p>
      )}

      {/* Response form — omitted in compact mode */}
      {!compact && (
        <div className="mt-8 border-t-2 border-dashed border-gray-400 pt-6">
          <p className="font-bold text-center mb-4">How do you want to respond?</p>

          <div className="flex gap-8">
            {/* Mail to */}
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-600 mb-1">Mail this form to:</p>
              <div className="border border-gray-300 rounded p-3 text-sm">
                <p className="font-bold">{ph(data.companyName)}</p>
                <p>{ph(data.companyAddress)}</p>
                <p>{ph(data.companyCity)}</p>
              </div>
            </div>

            {/* Return address */}
            <div className="flex-1">
              <div className="border border-gray-300 rounded p-3 text-sm">
                <p>{ph(data.customerName)}</p>
                <p>{ph(data.customerAddress)}</p>
                <p>{ph(data.customerCity)}</p>
              </div>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="mt-4 space-y-2 text-sm">
            <p className="font-semibold">Check all that apply:</p>
            <div className="ml-4 space-y-1.5">
              {[
                "I want to dispute the debt because I think:",
                "  · This is not my debt.",
                "  · The amount is wrong.",
                "  · Other (please describe on reverse or attach additional information).",
                "I want you to send me the name and address of the original creditor.",
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-2">
                  {!line.startsWith("  ") && (
                    <div className="w-4 h-4 border border-gray-400 rounded-sm flex-shrink-0 mt-0.5" />
                  )}
                  <span className={line.startsWith("  ") ? "ml-6 text-gray-600" : ""}>{line.trim()}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-2">
                <div className="w-4 h-4 border border-gray-400 rounded-sm flex-shrink-0" />
                <span>I enclosed this amount: $</span>
                <div className="border-b border-gray-400 w-24" />
              </div>
            </div>
            <p className="text-xs text-gray-500 ml-4 mt-1">
              Make your check payable to {ph(data.companyName)}. Include the reference number {ph(data.referenceNumber)}.
            </p>
            <div className="flex items-center gap-2 ml-4">
              <div className="w-4 h-4 border border-gray-400 rounded-sm flex-shrink-0" />
              <span className="italic text-gray-600">Quiero este formulario en español.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
