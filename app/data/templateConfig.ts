// Central template configuration.
// Structure: state → channel → templateType → TemplateConfig
// Add new entries here to extend coverage — no UI changes needed.

export type Channel = "SMS" | "Email" | "Letter";
export type TemplateType = "Initial Contact" | "Follow-up";

export interface ContentBlock {
  id: string;
  label: string;
  content: string;
  locked: boolean; // true = compliance block (read-only)
}

export interface TemplateConfig {
  name: string;
  header: string;
  blocks: ContentBlock[];
  footer: string; // always locked compliance footer
}

// ─── Compliance footers by state ─────────────────────────────────────────────

const FOOTERS: Record<string, string> = {
  California:
    "This communication is from a debt collector attempting to collect a debt. Any information obtained will be used for that purpose. This notice is provided pursuant to the Rosenthal Fair Debt Collection Practices Act (Cal. Civ. Code §1788 et seq.).",
  "New York":
    "This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose. NYC DCA License #2345678.",
  Texas:
    "This communication is from a debt collector. This is an attempt to collect a debt. Texas Finance Code Chapter 392 applies to this communication.",
  Florida:
    "This communication is from a debt collector attempting to collect a debt. Any information obtained will be used for that purpose. Florida Consumer Collection Practices Act (Fla. Stat. §559.55) applies.",
  _default:
    "This communication is from a debt collector. This is an attempt to collect a debt and any information obtained will be used for that purpose.",
};

function footer(state: string) {
  return FOOTERS[state] ?? FOOTERS["_default"];
}

// ─── Compliance blocks by state ───────────────────────────────────────────────

function complianceBlock(state: string): ContentBlock {
  const notices: Record<string, string> = {
    California:
      "NOTICE REQUIRED BY CALIFORNIA LAW: You have the right to request verification of this debt within 30 days of receiving this notice. Upon written request, collection activity will cease until verification is provided. You may also request the name and address of the original creditor.",
    "New York":
      "NOTICE REQUIRED BY NEW YORK LAW: Unless you notify this office within 30 days after receiving this notice that you dispute the validity of this debt or any portion thereof, this office will assume this debt is valid. If you notify this office in writing within 30 days, this office will obtain verification of the debt.",
    Texas:
      "NOTICE REQUIRED BY TEXAS LAW: You have the right to request in writing that this office provide you with the name and address of the original creditor, if different from the current creditor. You have 30 days from receipt of this notice to make such a request.",
    Florida:
      "NOTICE REQUIRED BY FLORIDA LAW: You have the right to dispute this debt. If you dispute this debt within 30 days of receiving this notice, we will cease collection activity until we provide verification. You also have the right to request the name and address of the original creditor.",
    _default:
      "FEDERAL NOTICE: Unless you dispute the validity of this debt, or any portion thereof, within 30 days after receipt of this notice, we will assume the debt is valid. If you notify us in writing within 30 days, we will provide verification of the debt.",
  };
  return {
    id: "compliance",
    label: "Compliance Notice (Required – Read Only)",
    content: notices[state] ?? notices["_default"],
    locked: true,
  };
}

// ─── Template map ─────────────────────────────────────────────────────────────

type TemplateMap = Partial<
  Record<string, Partial<Record<Channel, Partial<Record<TemplateType, TemplateConfig>>>>>
>;

export const TEMPLATE_MAP: TemplateMap = {
  // ── CALIFORNIA ──────────────────────────────────────────────────────────────
  California: {
    Letter: {
      "Initial Contact": {
        name: "Initial Contact Letter – California",
        header: "IMPORTANT NOTICE – OUTSTANDING BALANCE",
        blocks: [
          complianceBlock("California"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "We are writing to inform you that your account currently has an outstanding balance of {{Amount}}, which became due on {{Due Date}}.\n\nPlease contact our office at your earliest convenience to discuss payment arrangements. You may reach us at 1-800-555-0100, Monday through Friday, 8:00 AM – 5:00 PM Pacific Time.\n\nIf you have already made this payment, please disregard this notice.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services\nAccounts Receivable Department",
            locked: false,
          },
        ],
        footer: footer("California"),
      },
      "Follow-up": {
        name: "Follow-up Letter – California",
        header: "SECOND NOTICE – PAYMENT REQUIRED",
        blocks: [
          complianceBlock("California"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "Despite our previous communication, your account remains past due in the amount of {{Amount}}. The original due date was {{Due Date}}.\n\nWe urge you to contact us immediately to resolve this matter and avoid further collection activity. Please call 1-800-555-0100 or visit our website to make a payment.\n\nIf you are experiencing financial hardship, we may be able to offer a payment plan.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services\nAccounts Receivable Department",
            locked: false,
          },
        ],
        footer: footer("California"),
      },
    },
    Email: {
      "Initial Contact": {
        name: "Initial Contact Email – California",
        header: "Action Required: Outstanding Balance on Your Account",
        blocks: [
          complianceBlock("California"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "We are reaching out regarding an outstanding balance of {{Amount}} on your account, which was due on {{Due Date}}.\n\nTo resolve this matter quickly, please click the link below or call us at 1-800-555-0100.\n\nIf you believe this is an error, please contact us so we can investigate.",
            locked: false,
          },
          {
            id: "cta",
            label: "Call to Action",
            content: "➤ Make a Payment: https://pay.example.com\n➤ Contact Us: 1-800-555-0100",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("California"),
      },
      "Follow-up": {
        name: "Follow-up Email – California",
        header: "Reminder: Your Account Requires Immediate Attention",
        blocks: [
          complianceBlock("California"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "This is a follow-up regarding your outstanding balance of {{Amount}}, originally due on {{Due Date}}. We have not yet received payment or a response to our previous communication.\n\nPlease take action today to avoid further collection steps.",
            locked: false,
          },
          {
            id: "cta",
            label: "Call to Action",
            content: "➤ Pay Now: https://pay.example.com\n➤ Call Us: 1-800-555-0100",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("California"),
      },
    },
    SMS: {
      "Initial Contact": {
        name: "Initial Contact SMS – California",
        header: "SMS – Initial Contact",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message (160 chars recommended)",
            content:
              "Debt Mgmt Svcs: Hi {{Customer Name}}, your acct has a balance of {{Amount}} due {{Due Date}}. Call 1-800-555-0100 or visit pay.example.com. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("California"),
        ],
        footer: footer("California"),
      },
      "Follow-up": {
        name: "Follow-up SMS – California",
        header: "SMS – Follow-up",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message (160 chars recommended)",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, this is a reminder. Balance of {{Amount}} (due {{Due Date}}) remains unpaid. Call 1-800-555-0100. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("California"),
        ],
        footer: footer("California"),
      },
    },
  },

  // ── NEW YORK ─────────────────────────────────────────────────────────────────
  "New York": {
    Letter: {
      "Initial Contact": {
        name: "Initial Contact Letter – New York",
        header: "NOTICE OF OUTSTANDING DEBT",
        blocks: [
          complianceBlock("New York"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "Please be advised that your account has an outstanding balance of {{Amount}}, which was due on {{Due Date}}.\n\nTo avoid further action, please remit payment or contact our office at 1-800-555-0100 within 30 days of receiving this notice.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("New York"),
      },
      "Follow-up": {
        name: "Follow-up Letter – New York",
        header: "FINAL NOTICE – IMMEDIATE ACTION REQUIRED",
        blocks: [
          complianceBlock("New York"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "Despite our previous notice, your account remains past due in the amount of {{Amount}}. The original due date was {{Due Date}}.\n\nThis is your final notice before we proceed with further collection action. Please contact us immediately at 1-800-555-0100.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("New York"),
      },
    },
    Email: {
      "Initial Contact": {
        name: "Initial Contact Email – New York",
        header: "Notice: Outstanding Balance on Your Account",
        blocks: [
          complianceBlock("New York"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "We are contacting you regarding an outstanding balance of {{Amount}} due on {{Due Date}}. Please log in to your account or call 1-800-555-0100 to make a payment.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("New York"),
      },
      "Follow-up": {
        name: "Follow-up Email – New York",
        header: "Final Reminder: Immediate Payment Required",
        blocks: [
          complianceBlock("New York"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "Your account balance of {{Amount}} (due {{Due Date}}) remains unpaid. This is our final email reminder before escalation. Please pay immediately at pay.example.com or call 1-800-555-0100.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("New York"),
      },
    },
    SMS: {
      "Initial Contact": {
        name: "Initial Contact SMS – New York",
        header: "SMS – Initial Contact",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, you have a balance of {{Amount}} due {{Due Date}}. Pay at pay.example.com or call 1-800-555-0100. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("New York"),
        ],
        footer: footer("New York"),
      },
      "Follow-up": {
        name: "Follow-up SMS – New York",
        header: "SMS – Follow-up",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, balance of {{Amount}} (due {{Due Date}}) still unpaid. Call 1-800-555-0100 now. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("New York"),
        ],
        footer: footer("New York"),
      },
    },
  },

  // ── TEXAS ────────────────────────────────────────────────────────────────────
  Texas: {
    Letter: {
      "Initial Contact": {
        name: "Initial Contact Letter – Texas",
        header: "NOTICE OF OUTSTANDING BALANCE",
        blocks: [
          complianceBlock("Texas"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "This letter is to inform you that your account has an outstanding balance of {{Amount}}, which was due on {{Due Date}}.\n\nPlease contact our office at 1-800-555-0100 to arrange payment. We are available Monday–Friday, 8 AM–6 PM Central Time.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Texas"),
      },
      "Follow-up": {
        name: "Follow-up Letter – Texas",
        header: "SECOND NOTICE – PAYMENT OVERDUE",
        blocks: [
          complianceBlock("Texas"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "Your account balance of {{Amount}} (due {{Due Date}}) remains unpaid. We previously contacted you regarding this matter and have not received a response.\n\nPlease call 1-800-555-0100 immediately to avoid further collection action.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Texas"),
      },
    },
    Email: {
      "Initial Contact": {
        name: "Initial Contact Email – Texas",
        header: "Outstanding Balance – Action Required",
        blocks: [
          complianceBlock("Texas"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "Your account has an outstanding balance of {{Amount}} due on {{Due Date}}. Please visit pay.example.com or call 1-800-555-0100 to resolve this.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Texas"),
      },
      "Follow-up": {
        name: "Follow-up Email – Texas",
        header: "Urgent: Overdue Balance on Your Account",
        blocks: [
          complianceBlock("Texas"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "This is a follow-up regarding your overdue balance of {{Amount}} (due {{Due Date}}). Please take action today to avoid escalation.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Texas"),
      },
    },
    SMS: {
      "Initial Contact": {
        name: "Initial Contact SMS – Texas",
        header: "SMS – Initial Contact",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, balance of {{Amount}} due {{Due Date}}. Pay at pay.example.com or call 1-800-555-0100. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("Texas"),
        ],
        footer: footer("Texas"),
      },
      "Follow-up": {
        name: "Follow-up SMS – Texas",
        header: "SMS – Follow-up",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, your {{Amount}} balance (due {{Due Date}}) is overdue. Call 1-800-555-0100. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("Texas"),
        ],
        footer: footer("Texas"),
      },
    },
  },

  // ── FLORIDA ──────────────────────────────────────────────────────────────────
  Florida: {
    Letter: {
      "Initial Contact": {
        name: "Initial Contact Letter – Florida",
        header: "NOTICE OF DEBT – PLEASE READ CAREFULLY",
        blocks: [
          complianceBlock("Florida"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "We are writing to notify you of an outstanding balance of {{Amount}} on your account, which was due on {{Due Date}}.\n\nPlease contact us at 1-800-555-0100 within 30 days to dispute this debt or arrange payment.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Florida"),
      },
      "Follow-up": {
        name: "Follow-up Letter – Florida",
        header: "FINAL NOTICE – OUTSTANDING DEBT",
        blocks: [
          complianceBlock("Florida"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Message Body",
            content:
              "This is a final notice regarding your outstanding balance of {{Amount}} (due {{Due Date}}). We have not received payment or a dispute from you.\n\nFailure to respond may result in further collection action. Please call 1-800-555-0100 immediately.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Sincerely,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Florida"),
      },
    },
    Email: {
      "Initial Contact": {
        name: "Initial Contact Email – Florida",
        header: "Important: Outstanding Balance on Your Account",
        blocks: [
          complianceBlock("Florida"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "Your account has an outstanding balance of {{Amount}} due on {{Due Date}}. Please pay at pay.example.com or call 1-800-555-0100.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Florida"),
      },
      "Follow-up": {
        name: "Follow-up Email – Florida",
        header: "Final Notice: Overdue Balance",
        blocks: [
          complianceBlock("Florida"),
          {
            id: "salutation",
            label: "Salutation",
            content: "Dear {{Customer Name}},",
            locked: false,
          },
          {
            id: "body",
            label: "Email Body",
            content:
              "Your balance of {{Amount}} (due {{Due Date}}) remains unpaid. This is our final email before escalation. Please act now at pay.example.com.",
            locked: false,
          },
          {
            id: "closing",
            label: "Closing",
            content: "Best regards,\nDebt Management Services",
            locked: false,
          },
        ],
        footer: footer("Florida"),
      },
    },
    SMS: {
      "Initial Contact": {
        name: "Initial Contact SMS – Florida",
        header: "SMS – Initial Contact",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: {{Customer Name}}, balance of {{Amount}} due {{Due Date}}. Pay at pay.example.com or call 1-800-555-0100. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("Florida"),
        ],
        footer: footer("Florida"),
      },
      "Follow-up": {
        name: "Follow-up SMS – Florida",
        header: "SMS – Follow-up",
        blocks: [
          {
            id: "sms-body",
            label: "SMS Message",
            content:
              "Debt Mgmt Svcs: Final notice. {{Customer Name}}, {{Amount}} overdue since {{Due Date}}. Call 1-800-555-0100 now. Reply STOP to opt out.",
            locked: false,
          },
          complianceBlock("Florida"),
        ],
        footer: footer("Florida"),
      },
    },
  },
};

// ─── Lookup helper ────────────────────────────────────────────────────────────

export function lookupTemplate(
  state: string,
  channel: Channel,
  templateType: TemplateType
): TemplateConfig | null {
  return TEMPLATE_MAP[state]?.[channel]?.[templateType] ?? null;
}

// States that have configured templates
export const CONFIGURED_STATES = Object.keys(TEMPLATE_MAP).sort();

export const CHANNELS: Channel[] = ["Letter", "Email", "SMS"];
export const TEMPLATE_TYPES: TemplateType[] = ["Initial Contact", "Follow-up"];
