"use client";

import React, { useState, useMemo, ReactNode } from "react";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "center" | "right";
  width?: string;
  sortable?: boolean;
  render?: (row: T, index: number) => ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  searchFilter?: (row: T, query: string) => boolean;
  emptyMessage?: string;
  className?: string;
}

export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  keyField = "id",
  searchPlaceholder = "Filter records...",
  searchable = true,
  searchFilter,
  emptyMessage = "No records found matching criteria",
  className = "",
}: DataTableProps<T>) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const processedData = useMemo(() => {
    let result = [...data];

    if (search.trim()) {
      const q = search.toLowerCase();
      if (searchFilter) {
        result = result.filter((row) => searchFilter(row, q));
      } else {
        result = result.filter((row) =>
          Object.values(row).some((val) =>
            String(val).toLowerCase().includes(q)
          )
        );
      }
    }

    if (sortKey) {
      result.sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];
        if (typeof valA === "number" && typeof valB === "number") {
          return sortAsc ? valA - valB : valB - valA;
        }
        const strA = String(valA ?? "");
        const strB = String(valB ?? "");
        return sortAsc ? strA.localeCompare(strB) : strB.localeCompare(strA);
      });
    }

    return result;
  }, [data, search, searchFilter, sortKey, sortAsc]);

  return (
    <div className={`flex flex-col h-full w-full space-y-2 font-mono text-xs ${className}`}>
      {searchable && (
        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full max-w-xs bg-slate-950/80 border border-slate-800 rounded px-2.5 py-1 text-slate-200 placeholder-slate-500 text-[11px] focus:outline-none focus:border-cyan-500/50"
          />
          <div className="text-[10px] text-slate-400">
            {processedData.length} of {data.length} entries
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto border border-slate-800 rounded-lg custom-scroll bg-slate-950/40">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400 select-none z-10">
            <tr>
              {columns.map((col) => {
                const alignClass =
                  col.align === "right"
                    ? "text-right"
                    : col.align === "center"
                    ? "text-center"
                    : "text-left";
                return (
                  <th
                    key={col.key}
                    onClick={() => col.sortable !== false && handleSort(col.key)}
                    style={{ width: col.width }}
                    className={`py-2 px-3 ${alignClass} ${
                      col.sortable !== false ? "cursor-pointer hover:text-white" : ""
                    }`}
                  >
                    <div className={`inline-flex items-center gap-1 ${alignClass === "text-right" ? "justify-end" : ""}`}>
                      <span>{col.header}</span>
                      {col.sortable !== false && sortKey === col.key && (
                        <span className="text-cyan-400 text-[8px]">
                          {sortAsc ? "▲" : "▼"}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/60 text-[11px] text-slate-300">
            {processedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              processedData.map((row, idx) => (
                <tr
                  key={row[keyField] ?? idx}
                  className="hover:bg-slate-900/40 transition-colors"
                >
                  {columns.map((col) => {
                    const alignClass =
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                        ? "text-center"
                        : "text-left";
                    return (
                      <td key={col.key} className={`py-1.5 px-3 ${alignClass}`}>
                        {col.render ? col.render(row, idx) : row[col.key]}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
