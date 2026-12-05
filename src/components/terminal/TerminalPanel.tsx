"use client";

import { useEffect, useRef, useState } from "react";
import { useIDEStore } from "@/stores/useIDEStore";
import {
  executeTerminalCommand,
  getAllAutocompleteCodes,
  type TerminalLineType,
} from "@/lib/terminal/command-executor";

function mapToConsoleType(t: TerminalLineType): "info" | "error" | "success" | "warning" | "output" {
  if (t === "error") return "error";
  if (t === "success") return "success";
  if (t === "warning") return "warning";
  if (t === "info" || t === "cmd") return "info";
  return "output";
}

export default function TerminalPanel() {
  const {
    consoleMessages,
    addConsoleMessage,
    clearConsole,
    executeOmniCommand,
    activeSymbol,
    setActiveSymbol,
    selectedBrain,
    orders,
    positions,
  } = useIDEStore();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [consoleMessages]);

  const handleCommand = async (cmd: string) => {
    setBusy(true);
    try {
      const res = await executeTerminalCommand(cmd, {
        activeSymbol,
        selectedBrain,
        orders,
        positions,
        executeOmniCommand,
        setActiveSymbol,
      });

      if (res.clear) {
        clearConsole();
        return;
      }

      for (const l of res.lines) {
        addConsoleMessage({
          type: mapToConsoleType(l.type),
          text: l.text,
        });
      }
    } catch {
      addConsoleMessage({ type: "error", text: "Command execution failed." });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    addConsoleMessage({ type: "info", text: `$ ${input}` });
    setHistory((h) => [input, ...h].slice(0, 50));
    setHistoryIndex(-1);
    handleCommand(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const up = input.trim().toUpperCase();
      if (up && !up.includes(" ")) {
        const match = getAllAutocompleteCodes().find((c) => c.startsWith(up) && c !== up);
        if (match) setInput(match);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      clearConsole();
    }
  };

  const colorMap: Record<string, string> = {
    info: "var(--ag-accent)",
    error: "var(--ag-danger)",
    success: "var(--ag-success)",
    warning: "var(--ag-warning)",
    output: "var(--ag-text)",
  };

  return (
    <div className="flex flex-col h-full border-t" style={{ background: "var(--ag-bg)", borderColor: "var(--ag-border)" }}>
      <div
        className="flex items-center h-7 px-3 border-b"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--ag-muted)" }}>
          Terminal
        </span>
        <span
          className="text-[9px] ml-2 px-1.5 py-0.5 rounded font-mono"
          style={{ background: "rgba(16,185,129,0.12)", color: "var(--ag-accent)" }}
        >
          v3.1 · BBG⟺LSEG
        </span>
        {busy && (
          <span className="text-[9px] ml-2 font-mono animate-pulse" style={{ color: "var(--ag-warning)" }}>
            LIVE FETCH…
          </span>
        )}
        <div className="flex-1" />
        <button onClick={clearConsole} className="text-[10px] hover:underline cursor-pointer" style={{ color: "var(--ag-muted)" }}>
          Clear
        </button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 font-mono text-xs leading-5">
        {consoleMessages.map((msg) => (
          <div key={msg.id} className="flex gap-2">
            <span style={{ color: "var(--ag-muted)" }}>
              {msg.timestamp.toLocaleTimeString("en-US", { hour12: false })}
            </span>
            <span className="whitespace-pre" style={{ color: colorMap[msg.type] }}>
              {msg.text}
            </span>
          </div>
        ))}
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex items-center h-7 px-2 border-t"
        style={{ borderColor: "var(--ag-border)" }}
      >
        <span className="text-xs mr-1" style={{ color: "var(--ag-accent)" }}>
          $
        </span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent outline-none text-xs font-mono"
          style={{ color: "var(--ag-text)" }}
          placeholder="QT AAPL.O | RSI THYAO TI Equity | CURVE | MRKT | CODES | HELP"
          spellCheck={false}
        />
      </form>
    </div>
  );
}
