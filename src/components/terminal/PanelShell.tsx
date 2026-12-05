"use client";

import React from "react";

interface PanelErrorBoundaryProps {
  panelName: string;
  children: React.ReactNode;
}

interface PanelErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Isolates runtime errors per panel so a single widget exception never crashes
 * the entire NUR Finance terminal workspace.
 */
export class PanelErrorBoundary extends React.Component<
  PanelErrorBoundaryProps,
  PanelErrorBoundaryState
> {
  constructor(props: PanelErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): PanelErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "Unexpected panel render error",
    };
  }

  componentDidUpdate(prevProps: PanelErrorBoundaryProps) {
    if (prevProps.panelName !== this.props.panelName && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="h-full min-h-[260px] flex items-center justify-center p-6 font-mono"
          style={{ background: "var(--ag-bg)", color: "var(--ag-text)" }}
        >
          <div
            className="max-w-md w-full rounded-xl border p-5 space-y-3 text-center"
            style={{ background: "var(--ag-surface)", borderColor: "var(--ag-danger)" }}
          >
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--ag-danger)" }}>
              Panel Isolation Guard · {this.props.panelName}
            </div>
            <p className="text-[11px]" style={{ color: "var(--ag-muted)" }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: "" })}
              className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
              style={{ background: "var(--ag-accent)", color: "#030712" }}
            >
              ↻ Reload Panel
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface PanelShellProps {
  title: string;
  subtitle?: string;
  badge?: string;
  sourceLabel?: string;
  loading?: boolean;
  onRefresh?: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Reusable institutional panel chrome (Panel SDK) using unified CSS design tokens.
 */
export function PanelShell({
  title,
  subtitle,
  badge,
  sourceLabel,
  loading,
  onRefresh,
  actions,
  children,
}: PanelShellProps) {
  return (
    <div
      className="flex flex-col h-full min-h-0 overflow-hidden"
      style={{ background: "var(--ag-bg)", color: "var(--ag-text)" }}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-2.5 border-b shrink-0 flex-wrap"
        style={{ background: "var(--ag-surface)", borderColor: "var(--ag-border)" }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase" style={{ color: "var(--ag-text)" }}>
              {title}
            </h2>
            {badge && (
              <span
                className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded"
                style={{ background: "rgba(16,185,129,0.14)", color: "var(--ag-accent)" }}
              >
                {badge}
              </span>
            )}
            {sourceLabel && (
              <span className="text-[9px] font-mono" style={{ color: "var(--ag-muted)" }}>
                ● {sourceLabel}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[10px] truncate mt-0.5" style={{ color: "var(--ag-muted)" }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {actions}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="px-2 py-1 rounded border text-[10px] font-mono hover:opacity-85 transition-opacity cursor-pointer disabled:opacity-40"
              style={{
                background: "var(--ag-surface2)",
                borderColor: "var(--ag-border)",
                color: "var(--ag-accent)",
              }}
            >
              {loading ? "SYNC…" : "↻ REFRESH"}
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
    </div>
  );
}
