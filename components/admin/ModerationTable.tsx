"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  label: string;
  render?: (value: unknown, row: T) => ReactNode;
}

interface ModerationTableProps<T extends object> {
  items: T[];
  columns: Column<T>[];
  actions?: (row: T) => ReactNode;
  emptyMessage?: string;
}

export default function ModerationTable<T extends object>({
  items,
  columns,
  actions,
  emptyMessage = "Aucune donnee",
}: ModerationTableProps<T>) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
        <p className="text-gray-400 font-sans text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop — tableau */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full min-w-max text-sm font-sans">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
              {actions && (
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                className={cn(
                  "border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors"
                )}
              >
                {columns.map((col) => {
                  const rawVal = (row as Record<string, unknown>)[col.key];
                  return (
                    <td key={col.key} className="px-4 py-3 text-gray-700">
                      {col.render
                        ? col.render(rawVal, row)
                        : String(rawVal ?? "")}
                    </td>
                  );
                })}
                {actions && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {actions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile — cards empilees */}
      <div className="md:hidden flex flex-col gap-3">
        {items.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 overflow-hidden"
          >
            {columns.map((col) => {
              const rawVal = (row as Record<string, unknown>)[col.key];
              return (
                <div key={col.key} className="flex items-start justify-between py-1.5 border-b border-gray-50 last:border-0 min-w-0">
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide w-28 flex-shrink-0 pt-0.5">
                    {col.label}
                  </div>
                  <div className="text-sm text-gray-800 text-right flex-1 min-w-0 overflow-hidden">
                    {col.render
                      ? col.render(rawVal, row)
                      : <span className="block truncate">{String(rawVal ?? "")}</span>}
                  </div>
                </div>
              );
            })}
            {actions && (
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 flex-wrap">
                {actions(row)}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
