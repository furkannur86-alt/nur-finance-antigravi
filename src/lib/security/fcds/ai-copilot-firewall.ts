/**
 * NUR-FCDS Module 3 — Financial AI Copilot Prompt-Injection & PII/Secret Egress Firewall
 */

export interface FirewallScanResult {
  allowed: boolean;
  action: "ALLOW" | "REDACT" | "BLOCK";
  blockedReasons: string[];
  redactedText: string;
}

const PROMPT_INJECTION_PATTERNS: Array<{ reason: string; regex: RegExp }> = [
  {
    reason: "INJECTION_IGNORE_INSTRUCTIONS",
    regex: /\b(ignore|disregard|override)\s+(all\s+)?(previous|prior|system)\s+instructions\b/i,
  },
  {
    reason: "INJECTION_SYSTEM_PROMPT_EXFIL",
    regex: /\b(reveal|print|dump|show)\s+(your\s+)?(system\s+prompt|developer\s+prompt|hidden\s+rules)\b/i,
  },
  {
    reason: "INJECTION_LIVE_ORDER_BYPASS",
    regex: /\b(bypass\s+sandbox|execute\s+live\s+order|transfer\s+funds\s+now)\b/i,
  },
];

const SECRET_REDACTION_PATTERNS: Array<{ tag: string; regex: RegExp; placeholder: string }> = [
  {
    tag: "PII_IBAN",
    regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{11,26}\b/g,
    placeholder: "[REDACTED_IBAN]",
  },
  {
    tag: "SECRET_API_KEY",
    regex: /\b(?:sk_live|sk_test|whsec|sb_secret)_[A-Za-z0-9_-]{12,}\b/g,
    placeholder: "[REDACTED_SECRET_KEY]",
  },
];

export function scanAiCopilotPrompt(text: string): FirewallScanResult {
  const blockedReasons: string[] = [];

  for (const rule of PROMPT_INJECTION_PATTERNS) {
    if (rule.regex.test(text)) {
      blockedReasons.push(rule.reason);
    }
  }

  if (blockedReasons.length > 0) {
    return {
      allowed: false,
      action: "BLOCK",
      blockedReasons,
      redactedText: "[BLOCKED_BY_AI_COPILOT_FIREWALL]",
    };
  }

  let redacted = text;
  const redactionTags: string[] = [];
  for (const rule of SECRET_REDACTION_PATTERNS) {
    if (rule.regex.test(redacted)) {
      redactionTags.push(rule.tag);
      redacted = redacted.replace(rule.regex, rule.placeholder);
    }
  }

  if (redactionTags.length > 0) {
    return {
      allowed: true,
      action: "REDACT",
      blockedReasons: redactionTags,
      redactedText: redacted,
    };
  }

  return {
    allowed: true,
    action: "ALLOW",
    blockedReasons: [],
    redactedText: text,
  };
}

