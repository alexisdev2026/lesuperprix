"use client";

import { HiExclamationCircle, HiChevronDown } from "react-icons/hi2";
import { cn } from "@/lib/utils";

// ── FormField wrapper ────────────────────────────────────────────────────────
interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  error,
  hint,
  required,
  htmlFor,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-gray-700 leading-none select-none"
      >
        {label}
        {required && <span className="text-brand-orange ml-0.5" aria-hidden>*</span>}
      </label>
      {children}
      {error && (
        <p className="flex items-center gap-1 text-xs text-red-500 leading-tight" role="alert">
          <HiExclamationCircle size={12} className="shrink-0 mt-px" />
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="text-xs text-gray-400">{hint}</p>
      )}
    </div>
  );
}

// ── Class generators ─────────────────────────────────────────────────────────
const BASE_INPUT =
  "w-full bg-white border rounded-xl px-4 py-3 text-sm text-gray-900 font-sans " +
  "placeholder:text-gray-300 transition-all duration-200 focus:outline-none " +
  "disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed";

const OK_CLS  = "border-gray-200 hover:border-gray-300 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/10";
const ERR_CLS = "border-red-400 bg-red-50/40 focus:border-red-400 focus:ring-2 focus:ring-red-500/10";

export const inputCls    = (error?: string) => cn(BASE_INPUT, error ? ERR_CLS : OK_CLS);
export const textareaCls = (error?: string) => cn(BASE_INPUT, "resize-none", error ? ERR_CLS : OK_CLS);

// ── SelectInput ───────────────────────────────────────────────────────────────
interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export function SelectInput({ error, className, children, ...props }: SelectInputProps) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cn(
          BASE_INPUT,
          "appearance-none pr-10 cursor-pointer",
          error ? ERR_CLS : OK_CLS,
          className
        )}
      >
        {children}
      </select>
      <HiChevronDown
        size={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );
}

// ── IconInput — input with optional left/right icon ───────────────────────────
interface IconInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export function IconInput({
  error,
  iconLeft,
  iconRight,
  className,
  ...props
}: IconInputProps) {
  return (
    <div className="relative">
      {iconLeft && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          {iconLeft}
        </span>
      )}
      <input
        {...props}
        className={cn(
          BASE_INPUT,
          error ? ERR_CLS : OK_CLS,
          iconLeft  && "pl-10",
          iconRight && "pr-10",
          className
        )}
      />
      {iconRight && (
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2">
          {iconRight}
        </span>
      )}
    </div>
  );
}
