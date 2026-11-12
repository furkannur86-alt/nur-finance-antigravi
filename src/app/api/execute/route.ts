import { NextRequest, NextResponse } from "next/server";

const MAX_CODE_BYTES = 16 * 1024; // 16 KB cap
const ALLOWED_LANGUAGES = new Set(["javascript", "typescript", "python"]);
const ALLOWED_MODES = new Set(["simulate", "execute"]);

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "JSON body must be an object" }, { status: 400 });
  }

  const { code, language, mode } = rawBody as Record<string, unknown>;

  if (typeof code !== "string" || code.trim().length === 0) {
    return NextResponse.json({ error: "code must be a non-empty string" }, { status: 400 });
  }

  if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
    return NextResponse.json(
      { error: "Code exceeds 16KB maximum limit" },
      { status: 413 }
    );
  }

  if (language !== undefined && (typeof language !== "string" || !ALLOWED_LANGUAGES.has(language))) {
    return NextResponse.json(
      { error: "Invalid language. Allowed: javascript, typescript, python" },
      { status: 400 }
    );
  }

  if (mode !== undefined && (typeof mode !== "string" || !ALLOWED_MODES.has(mode))) {
    return NextResponse.json(
      { error: "Invalid mode. Allowed: simulate" },
      { status: 400 }
    );
  }

  const lang = typeof language === "string" ? language : "javascript";

  if (mode === "simulate") {
    const startTime = Date.now();
    if (lang === "python") {
      const output = simulatePython(code);
      return NextResponse.json({
        language: lang,
        mode: "simulate",
        output: output.lines,
        errors: output.errors,
        executionTime: Date.now() - startTime,
        status: output.errors.length > 0 ? "error" : "success",
      });
    }
    if (lang === "javascript" || lang === "typescript") {
      const output = simulateJS(code);
      return NextResponse.json({
        language: lang,
        mode: "simulate",
        output: output.lines,
        errors: output.errors,
        executionTime: Date.now() - startTime,
        status: output.errors.length > 0 ? "error" : "success",
      });
    }
  }

  return NextResponse.json(
    {
      error: "Sandbox execution is not available",
      message:
        "Server-side code execution is disabled in production for security. " +
        "Use mode: \"simulate\" for output-pattern simulation, or run code in the browser console.",
      supportedSimulation: ["javascript", "typescript", "python"],
    },
    { status: 501 },
  );
}

function simulatePython(code: string): { lines: string[]; errors: string[] } {
  const lines: string[] = [];
  const errors: string[] = [];
  const codeLines = code.split("\n");

  for (const line of codeLines) {
    const trimmed = line.trim();

    const printMatch = trimmed.match(/^print\s*\(\s*(?:f?["'](.+?)["']|(.+?))\s*\)$/);
    if (printMatch) {
      let output = printMatch[1] || printMatch[2] || "";
      output = output.replace(/\{([^}]+)\}/g, (_, expr) => {
        if (expr.includes("*")) {
          try {
            const parts = expr.split("*").map((p: string) => parseFloat(p.trim()));
            if (parts.every((p: number) => !isNaN(p))) return String(parts.reduce((a: number, b: number) => a * b, 1));
          } catch { /* no-op */ }
        }
        if (expr.includes("+")) {
          try {
            const parts = expr.split("+").map((p: string) => parseFloat(p.trim()));
            if (parts.every((p: number) => !isNaN(p))) return String(parts.reduce((a: number, b: number) => a + b, 0));
          } catch { /* no-op */ }
        }
        return `{${expr}}`;
      });
      lines.push(output);
      continue;
    }

    if (trimmed.startsWith("import ") || trimmed.startsWith("from ")) {
      const mod = trimmed.split(/\s+/)[1];
      lines.push(`[import] ${mod} loaded`);
      continue;
    }

    if (trimmed.startsWith("raise ")) {
      errors.push(trimmed.substring(6));
      continue;
    }
  }

  if (lines.length === 0 && errors.length === 0) {
    lines.push("[NUR-SANDBOX] Code parsed successfully (no output detected).");
  }

  return { lines, errors };
}

function simulateJS(code: string): { lines: string[]; errors: string[] } {
  const lines: string[] = [];
  const errors: string[] = [];
  const codeLines = code.split("\n");

  for (const line of codeLines) {
    const trimmed = line.trim();
    const logMatch = trimmed.match(/console\.log\s*\(\s*(?:["'`](.+?)["'`]|(.+?))\s*\)/);
    if (logMatch) {
      lines.push(logMatch[1] || logMatch[2] || "");
    }
    if (trimmed.startsWith("throw ")) {
      errors.push(trimmed.substring(6));
    }
  }

  if (lines.length === 0 && errors.length === 0) {
    lines.push("[NUR-SANDBOX] Code parsed successfully (no output detected).");
  }

  return { lines, errors };
}
